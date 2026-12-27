// ───────────────────────── what sounds are made of: struck things, water, air, friction, fire and throats ─────────────────────────
// Every sound in Hadal is computed, never recorded. A sound is a Float32Array at SR. Helpers either make one or lay something into one.
// Everything random comes from rng(seed), so the same recipe always makes the same file.
export const SR = 44100;
const TAU = Math.PI * 2;

export function rng(seed) {
  let s = 2166136261;
  for (const c of String(seed)) s = Math.imul(s ^ c.charCodeAt(0), 16777619);
  const r = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.in = (a, b) => a + (b - a) * r();
  r.log = (a, b) => a * Math.pow(b / a, r());
  r.int = (a, b) => Math.floor(r.in(a, b + 1));
  r.of = a => a[Math.floor(r() * a.length)];
  r.wob = k => 1 + (r() * 2 - 1) * k; // about one, give or take k
  return r;
}
export const make = s => new Float32Array(Math.ceil(s * SR));
export const val = (f, t) => (typeof f === 'function' ? f(t) : f);
// broken line through [t, v] points; `line.exp` bends in proportion, for pitches
export const line = (...p) => t => {
  if (t <= p[0][0]) return p[0][1];
  for (let i = 1; i < p.length; i++)
    if (t < p[i][0]) return p[i - 1][1] + ((p[i][1] - p[i - 1][1]) * (t - p[i - 1][0])) / (p[i][0] - p[i - 1][0]);
  return p[p.length - 1][1];
};
export const bend = (...p) => {
  const f = line(...p.map(([t, v]) => [t, Math.log(v)]));
  return t => Math.exp(f(t));
};
// something that wanders between -1 and 1, `rate` turns a second
export const wander = (r, rate) => {
  const v = Array.from({ length: 64 }, () => r() * 2 - 1);
  return t => {
    const x = t * rate,
      i = Math.floor(x),
      k = x - i,
      a = v[i & 63],
      b = v[(i + 1) & 63];
    return a + (b - a) * k * k * (3 - 2 * k);
  };
};

export function add(d, s, at = 0, g = 1) {
  const o = Math.round(at * SR),
    n = Math.min(s.length, d.length - o);
  for (let i = Math.max(0, -o); i < n; i++) d[i + o] += s[i] * g;
  return d;
}
export function gain(x, g) {
  if (typeof g === 'function') for (let i = 0; i < x.length; i++) x[i] *= g(i / SR);
  else for (let i = 0; i < x.length; i++) x[i] *= g;
  return x;
}
export const mix = (sec, ...parts) => {
  const d = make(sec);
  for (const [s, at = 0, g = 1] of parts) add(d, s, at, g);
  return d;
};
// the same, but each part is first made equally loud, so that the numbers are dB beside each other: [what, when, how loud]
export const blend = (sec, ...parts) => {
  const d = make(sec);
  for (const [x, at, db] of parts) add(d, x, at, 0.1 * Math.pow(10, (db - loudness(x, 0.05)) / 20));
  return d;
};

export function noise(sec, r, colour = 'white') {
  const x = make(sec);
  if (colour === 'white') for (let i = 0; i < x.length; i++) x[i] = r() * 2 - 1;
  else if (colour === 'pink') {
    let a = 0,
      b = 0,
      c = 0;
    for (let i = 0; i < x.length; i++) {
      const w = r() * 2 - 1;
      a = 0.99765 * a + w * 0.099046;
      b = 0.963 * b + w * 0.2965164;
      c = 0.57 * c + w * 1.0526913;
      x[i] = (a + b + c + w * 0.1848) * 0.25;
    }
  } else {
    let a = 0;
    for (let i = 0; i < x.length; i++) x[i] = (a = 0.996 * a + 0.06 * (r() * 2 - 1)) * 1.6;
  }
  return x;
}

// ───── filters. f and q may be functions of time
export function filt(x, type, f, q = 0.707, db = 0) {
  let x1 = 0,
    x2 = 0,
    y1 = 0,
    y2 = 0,
    b0,
    b1,
    b2,
    a1,
    a2;
  const set = t => {
    const F = Math.max(12, Math.min(SR * 0.48, val(f, t))),
      w = (TAU * F) / SR,
      c = Math.cos(w),
      al = Math.sin(w) / (2 * val(q, t)),
      A = Math.pow(10, db / 40);
    let a0 = 1 + al;
    a1 = -2 * c;
    a2 = 1 - al;
    if (type === 'lp') (b1 = 1 - c), (b0 = b2 = b1 / 2);
    else if (type === 'hp') (b1 = -(1 + c)), (b0 = b2 = (1 + c) / 2);
    else if (type === 'bp') (b0 = al), (b1 = 0), (b2 = -al);
    else if (type === 'peak') (b0 = 1 + al * A), (b1 = a1), (b2 = 1 - al * A), (a0 = 1 + al / A), (a2 = 1 - al / A);
    else {
      // shelves
      const s = type === 'hs' ? -1 : 1,
        q2 = 2 * Math.sqrt(A) * al;
      b0 = A * (A + 1 - s * (A - 1) * c + q2);
      b1 = s * 2 * A * (A - 1 - s * (A + 1) * c);
      b2 = A * (A + 1 - s * (A - 1) * c - q2);
      a0 = A + 1 + s * (A - 1) * c + q2;
      a1 = -s * 2 * (A - 1 + s * (A + 1) * c);
      a2 = A + 1 + s * (A - 1) * c - q2;
    }
    b0 /= a0;
    b1 /= a0;
    b2 /= a0;
    a1 /= a0;
    a2 /= a0;
  };
  const move = typeof f === 'function' || typeof q === 'function';
  set(0);
  for (let i = 0; i < x.length; i++) {
    if (move && !(i & 15)) set(i / SR);
    const v = x[i],
      y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1;
    x1 = v;
    y2 = y1;
    y1 = y;
    x[i] = y;
  }
  return x;
}
export const lp = (x, f, q) => filt(x, 'lp', f, q);
export const hp = (x, f, q) => filt(x, 'hp', f, q);
export const bp = (x, f, q) => filt(x, 'bp', f, q);
export const peak = (x, f, q, db) => filt(x, 'peak', f, q, db);
export function sat(x, k = 2) {
  const n = 1 / Math.tanh(k);
  for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * k) * n;
  return x;
}
export function top(x) {
  let m = 0;
  for (let i = 0; i < x.length; i++) m = Math.max(m, Math.abs(x[i]));
  return m;
}
export const norm = (x, to = 0.9) => gain(x, to / (top(x) || 1));
// no thump of its own at the start, nothing cut off at the end
export function trim(x, inS = 0.0015, outS = 0.04) {
  const a = Math.round(inS * SR),
    b = Math.round(outS * SR),
    n = x.length;
  for (let i = 0; i < a && i < n; i++) x[i] *= i / a;
  for (let i = 0; i < b && i < n; i++) x[n - 1 - i] *= 0.5 - 0.5 * Math.cos((Math.PI * i) / b);
  return x;
}
// the few metres round it: a handful of early echoes that thicken and a short blurred tail. The place itself is added by the game
export function near(x, r, k = 0.2, size = 1) {
  const D = [0.0113, 0.0173, 0.0231, 0.0297].map(d => Math.round(d * size * r.wob(0.12) * SR)),
    L = D.map(d => new Float32Array(d)),
    P = [0, 0, 0, 0],
    S = [0, 0, 0, 0],
    o = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) {
    const v = L.map((l, j) => l[P[j]]),
      m = (v[0] + v[1] + v[2] + v[3]) * 0.5;
    for (let j = 0; j < 4; j++) {
      S[j] += (x[i] + (v[j] - m) * 0.74 - S[j]) * 0.55;
      L[j][P[j]] = S[j];
      if (++P[j] >= D[j]) P[j] = 0;
    }
    o[i] = v[0] - v[1] + v[2] - v[3];
  }
  return add(x, o, 0, k);
}

// ───── struck things: a set of modes, each a pure tone with its own ring
// [ratios, how fast the ring dies with pitch]. T60 = ring / (1 + (f / dull)²)
const BODY = {
  beam: { r: [1, 2.756, 5.404, 8.933, 13.34, 18.64, 24.8], ring: 1.6, dull: 2600, sp: 0.02 },
  plate: { r: [1, 1.59, 2.14, 2.3, 2.65, 2.92, 3.5, 3.6, 4.06, 4.6, 5.13, 5.4, 6.2, 7.1, 8.3, 9.7], ring: 0.55, dull: 3000, sp: 0.06 },
  bell: { r: [0.5, 1, 1.183, 1.506, 2, 2.514, 2.662, 3.011, 4.166, 5.433, 6.796, 8.215], ring: 4, dull: 1500, sp: 0.004, pair: 0.0022 },
  wood: { r: [1, 1.74, 2.42, 3.1, 4.25, 5.6, 7.3, 9.4], ring: 0.16, dull: 1500, sp: 0.09 },
  stone: { r: [1, 1.52, 2.21, 2.9, 3.85, 5.1, 6.7], ring: 0.07, dull: 3800, sp: 0.16 },
  shell: { r: [1, 1.41, 1.93, 2.7, 3.6, 4.7, 6.3], ring: 0.09, dull: 5200, sp: 0.13 },
  glass: { r: [1, 2.32, 2.41, 4.25, 4.4, 6.63, 9.38], ring: 0.62, dull: 7200, sp: 0.03 },
  pot: { r: [1, 1.63, 2.18, 2.8, 3.7, 4.9, 6.4], ring: 0.24, dull: 3400, sp: 0.07 },
};
export function modes(kind, f0, r, o = {}) {
  const K = BODY[kind],
    m = [];
  K.r.forEach((q, i) => {
    const f = f0 * q * r.wob(K.sp);
    if (f > 17000) return;
    const t = ((o.ring || 1) * K.ring) / (1 + (f / K.dull) ** 2) + 0.004,
      a = (r.in(0.45, 1) / Math.pow(i + 1, o.tilt === undefined ? 0.55 : o.tilt)) * (r() < 0.5 ? -1 : 1);
    m.push([f, a, t]);
    if (K.pair) m.push([f * (1 + K.pair * r.in(0.5, 1.5)), a * 0.7, t * 0.9]);
  });
  return m;
}
// what drives it (a tap, a scrape, noise) goes in, the ringing comes out
export function ring(x, M) {
  const d = new Float32Array(x.length);
  for (const [f, a, t] of M) {
    const w = (TAU * f) / SR,
      q = Math.exp(-6.908 / (t * SR)),
      c = 2 * q * Math.cos(w),
      e = q * q,
      g = a * Math.sin(w);
    let y1 = 0,
      y2 = 0;
    for (let i = 0; i < x.length; i++) {
      const y = g * x[i] + c * y1 - e * y2;
      y2 = y1;
      y1 = y;
      d[i] += y;
    }
  }
  return d;
}
// the moment of contact, ms long: long is soft and dull, short is hard and bright. Rough adds the grain of the two surfaces
export function tap(sec, ms, r, rough = 0.3, at = 0) {
  const x = make(sec),
    n = Math.max(2, Math.round((ms / 1000) * SR)),
    o = Math.round(at * SR);
  for (let i = 0; i < n && i + o < x.length; i++) {
    const e = Math.sin((Math.PI * i) / n) ** 2;
    x[i + o] += ((e * 1.6) / Math.sqrt(n)) * (1 - rough + rough * (r() * 2 - 1) * 2.4);
  }
  return x;
}
export const strike = (kind, f0, r, o = {}) => ring(tap(o.sec || 0.5, o.ms || 0.6, r, o.rough), modes(kind, f0, r, o));
// weight: a low tone that falls as it dies
export function thump(sec, f0, f1, t60, k = 0.03) {
  const x = make(sec);
  let p = 0;
  for (let i = 0; i < x.length; i++) {
    const t = i / SR;
    p += (TAU * (f1 + (f0 - f1) * Math.exp(-t / k))) / SR;
    x[i] = Math.sin(p) * Math.exp((-6.908 * t) / t60) * Math.min(1, t / 0.0012);
  }
  return x;
}
export function burst(sec, r, f, q, t60, at = 0.001, colour) {
  return gain(bp(noise(sec, r, colour), f, q), t => Math.min(1, t / at) * Math.exp((-6.908 * t) / t60));
}
// many small things falling and settling, fewer and softer as time goes on
export function litter(sec, r, o) {
  const d = make(sec);
  for (let i = 0; i < o.n; i++) {
    const t = (o.from || 0) + (o.to - (o.from || 0)) * Math.pow(r(), o.lean || 1.8),
      g = r.in(0.15, 1) * Math.pow(1 - (t - (o.from || 0)) / (o.to - (o.from || 0) + 1e-6), 1.2),
      s = strike(o.kind, r.log(o.f[0], o.f[1]), r, { sec: o.each || 0.12, ms: r.in(0.15, 0.5), ring: o.ring || 1, rough: 0.5 });
    add(d, s, t, g);
    // things bounce
    if (o.bounce && r() < o.bounce) {
      let b = r.in(0.04, 0.11),
        q = t + b;
      for (let k = 0; k < 4 && q < sec; k++, b *= 0.62, q += b) add(d, s, q, g * Math.pow(0.5, k + 1));
    }
  }
  return d;
}

// ───── water: bubbles (each a small tone that rises as it shuts) and spray
export function bubble(d, t, f, a, rise = 0.12) {
  const T = Math.min(0.24, 14 / f + 0.004) * 2.2,
    n = Math.round(T * SR),
    o = Math.round(t * SR);
  let p = 0;
  for (let i = 0; i < n && i + o < d.length; i++) {
    const s = i / SR;
    p += (TAU * f * (1 + (rise * s * f) / 100)) / SR;
    d[i + o] += a * Math.sin(p) * Math.exp((-6.9 * s) / T) * Math.min(1, s / 0.0007);
  }
}
export function bubbles(sec, r, o) {
  const d = make(sec);
  for (let i = 0; i < o.n; i++) {
    const t = (o.from || 0) + ((o.to || sec) - (o.from || 0)) * Math.pow(r(), o.lean || 1),
      f = r.log(o.f[0], o.f[1]);
    bubble(d, t, f, r.in(0.2, 1) * Math.pow(o.f[0] / f, 0.45), r.in(0.04, 0.22));
  }
  return d;
}
export function splash(sec, r, k = 1) {
  const f = 1 / Math.sqrt(k),
    d = bubbles(sec, r, { n: Math.round(26 * k + 14), f: [260 * f, 2600 * f], to: sec * 0.8, lean: 2 });
  add(d, burst(sec, r, bend([0, 2600 * f], [sec * 0.5, 900 * f]), 0.5, sec * 0.7, 0.004), 0, 1.3 * Math.min(1, k));
  add(d, burst(sec, r, 6500, 0.6, sec * 0.9, 0.02), 0.01, 0.4 * Math.min(1, k));
  add(d, thump(sec, 200 * f, 82 * f, 0.2 * Math.sqrt(k) + 0.07), 0, 1.5 * Math.min(1.2, Math.sqrt(k)));
  return d;
}

// ───── air
// something swung: the air tears where it is fastest. v is speed over time, 0..1
export function whoosh(sec, r, o) {
  const at = o.at || 0.5,
    v = t => {
      const u = t / sec,
        x = u < at ? u / at : (1 - u) / (1 - at);
      return Math.pow(Math.max(0, Math.sin((Math.PI / 2) * x)), o.sharp || 2);
    },
    w = wander(r, 26),
    d = gain(bp(noise(sec, r), t => o.f[0] + (o.f[1] - o.f[0]) * v(t), o.q || 1.1), t => v(t) * (1 + 0.25 * w(t)));
  add(d, gain(bp(noise(sec, r), t => (o.f[0] + (o.f[1] - o.f[0]) * v(t)) * 2.7, 0.8), t => v(t) ** 2.4), 0, o.edge === undefined ? 0.7 : o.edge);
  // the tone a thin thing sings at speed
  if (o.sing) add(d, gain(bp(noise(sec, r), t => o.sing * (0.7 + 0.6 * v(t)), 22), t => v(t) ** 3), 0, 3);
  if (o.low) add(d, gain(hp(lp(noise(sec, r, 'brown'), t => 90 + 260 * v(t)), 85), t => v(t) ** 1.4), 0, o.low);
  return d;
}
export function wind(sec, r, o) {
  const d = make(sec);
  for (const [f, q, g] of o.tones) {
    const a = wander(r, o.rate || 0.5),
      b = wander(r, (o.rate || 0.5) * 1.3);
    add(d, gain(bp(noise(sec, r, 'pink'), t => f * (1 + 0.22 * a(t)), q), t => Math.pow(0.55 + 0.45 * b(t), 1.5)), 0, g * Math.sqrt(q));
  }
  return d;
}

// ───── friction: it sticks, it slips, it sticks. A stream of little releases that drives whatever is rubbed
export function slip(sec, r, o) {
  const x = make(sec);
  let t = o.from || 0;
  while (t < (o.to || sec)) {
    const i = Math.round(t * SR),
      a = val(o.amp === undefined ? 1 : o.amp, t) * r.in(0.55, 1),
      n = o.soft || 6;
    for (let k = 0; k < n && i + k < x.length; k++) x[i + k] += a * (1 - k / n) * (k & 1 ? -0.4 : 1);
    t += r.wob(o.loose === undefined ? 0.12 : o.loose) / val(o.rate, t);
  }
  return x;
}

// ───── fire: a breath of low roar, and wood or oil snapping in it
export function fire(sec, r, o = {}) {
  const w = wander(r, 7),
    w2 = wander(r, 2.3),
    d = gain(hp(hp(lp(noise(sec, r, 'brown'), o.f || 420), 130), 130), t => 1.5 * (0.6 + 0.3 * w(t) + 0.2 * w2(t)));
  add(d, gain(bp(noise(sec, r), 1500, 0.5), t => Math.pow(0.5 + 0.5 * w(t + 9), 2)), 0, 0.05);
  const n = Math.round((o.snap === undefined ? 14 : o.snap) * sec);
  for (let i = 0; i < n; i++) add(d, burst(0.03, r, r.log(1200, 7000), 1.5, r.in(0.004, 0.018), 0.0003), r.in(0, sec - 0.03), r.in(0.1, 1) ** 2 * (o.crack || 0.9) * 0.6);
  return d;
}

// ───── throats. f0 in Hz over time; form: [[f, width, gain], …] or a function of time giving that; harmonics are summed, so nothing aliases
export const VOW = {
  ah: [[730, 90, 1], [1090, 110, 0.55], [2440, 160, 0.25], [3400, 240, 0.12]],
  oh: [[500, 80, 1], [860, 90, 0.45], [2400, 160, 0.12], [3300, 240, 0.06]],
  oo: [[320, 70, 1], [760, 80, 0.22], [2200, 150, 0.05], [3200, 220, 0.03]],
  ee: [[290, 60, 1], [2250, 140, 0.42], [2950, 180, 0.3], [3700, 260, 0.16]],
  mm: [[250, 60, 1], [1050, 160, 0.08], [2150, 220, 0.04]],
  er: [[480, 80, 1], [1180, 110, 0.5], [1640, 140, 0.3], [3200, 240, 0.08]],
};
export const vow = (a, b, k) => VOW[a].map((p, i) => (VOW[b][i] || p).map((v, j) => p[j] + (v - p[j]) * k));
export function throat(sec, r, o) {
  const d = make(sec),
    j = wander(r, 11),
    j2 = wander(r, 47),
    vib = o.vib || 0,
    rate = (o.vibRate || 5.2) * r.wob(0.06),
    N = o.n || 44,
    ph = Float64Array.from({ length: N + 1 }, () => r() * TAU),
    A = new Float64Array(N + 1),
    B = new Float64Array(N + 1),
    H = 64;
  let p = 0;
  for (let i = 0; i < d.length; i += H) {
    const t = i / SR,
      f = val(o.f0, t) * (1 + (o.jit === undefined ? 0.006 : o.jit) * j(t) + (o.rough || 0) * 0.05 * j2(t) + vib * Math.sin(TAU * rate * t) * Math.min(1, t / 0.5)),
      e = val(o.env === undefined ? 1 : o.env, t),
      F = typeof o.form === 'function' ? o.form(t) : o.form;
    for (let k = 1; k <= N; k++) {
      const h = k * f;
      let g = 0;
      if (h < 15000) for (const [c, w, a] of F) g += a / (1 + ((h - c) / w) ** 2);
      B[k] = e * (g + 0.006) * Math.pow(k, -(o.tilt || 0.6)) * (1 + (o.rough || 0) * j2(t + k * 0.37));
    }
    for (let q = 0; q < H && i + q < d.length; q++) {
      p += (TAU * f) / SR;
      let y = 0;
      const u = q / H;
      for (let k = 1; k <= N; k++) {
        const a = A[k] + (B[k] - A[k]) * u;
        if (a > 1e-5) y += a * Math.sin(k * p + ph[k]);
      }
      // a second, slower fold in the throat: growls
      if (o.fry) y *= 1 - o.fry * (0.5 + 0.5 * Math.sin(p * (o.sub || 0.5) + j(t)));
      d[i + q] = y;
    }
    A.set(B);
  }
  if (o.breath) {
    const n = noise(sec, r),
      F = typeof o.form === 'function' ? o.form(sec * 0.4) : o.form,
      b = make(sec);
    for (const [c, w, a] of F) add(b, bp(n.slice(), c * 1.05, Math.max(0.8, c / (w * 3.2))), 0, a);
    add(b, hp(n, 5000), 0, 0.05);
    add(d, gain(b, t => val(o.env === undefined ? 1 : o.env, t)), 0, o.breath * 2);
  }
  return d;
}

// A throat that is driven rather than drawn. The cords open and slap shut, air hisses through while they are open, and everything above them rings with
// each slap. It is closer to somebody than throat() is: use it for a voice that is to be believed, and throat() for one that is to be sung.
// f0, env and form as there. size: how long the way from the cords to the lips is beside a grown man's; a giant's is 1.3. sharp 0..1: from a sigh to a
// shout. growl 0..1: every other beat is weaker and comes late. wild 0..1: how unlike the beats are. breath: the hiss
export function cords(sec, r, o) {
  const OV = 4,
    n = Math.ceil(sec * SR),
    d = make(sec),
    size = o.size || 1,
    q = o.sharp === undefined ? 0.6 : o.sharp,
    open = 0.72 - 0.26 * q, // of each beat
    shut = 0.16 - 0.1 * q, // how much of it the closing takes
    wild = o.wild === undefined ? 0.2 : o.wild,
    air = o.breath === undefined ? 0.2 : o.breath,
    slow = wander(r, 7),
    fast = wander(r, 23);
  let p = 0,
    k = 0,
    amp = 1,
    len = 1,
    was = 0,
    hiss = 0;
  const y = new Float32Array(OV);
  for (let i = 0; i < n; i++) {
    const t = i / SR,
      f = val(o.f0, t) * (1 + 0.007 * slow(t) + 0.035 * wild * fast(t) + (o.vib || 0) * Math.sin(TAU * (o.vibRate || 5.2) * t)),
      G = typeof o.growl === 'function' ? o.growl(t) : o.growl || 0;
    let v = 0;
    for (let j = 0; j < OV; j++) {
      p += f / (SR * OV * len);
      if (p >= 1) {
        p -= 1;
        k++;
        amp = 1 - 0.55 * wild * r() - (k & 1 ? 0.72 * G : 0);
        len = 1 + (r() - 0.5) * 0.05 * wild + (k & 1 ? 0.09 * G : -0.05 * G);
      }
      const a = open - shut,
        g = p < a ? 0.5 - 0.5 * Math.cos((Math.PI * p) / a) : p < open ? Math.cos((Math.PI / 2) * ((p - a) / shut)) : 0;
      y[j] = g * amp;
      v += y[j];
    }
    v /= OV;
    hiss = r() * 2 - 1;
    // what reaches the air is how fast the flow changes
    d[i] = (v - was) * 14 + hiss * air * (0.05 + 0.5 * v);
    was = v;
  }
  // one after another, as they stand in a neck: the first of them loudest
  const F = typeof o.form === 'function' ? o.form : () => o.form,
    N = 5,
    z1 = new Float64Array(N),
    z2 = new Float64Array(N),
    A = new Float64Array(N),
    B = new Float64Array(N),
    C = new Float64Array(N);
  for (let i = 0; i < n; i++) {
    if (!(i & 63)) {
      const w = F(i / SR);
      for (let j = 0; j < N; j++) {
        const [f, b] = w[j] || [4600 + 900 * (j - w.length), 420],
          R = Math.exp((-Math.PI * b * 1.15) / (size * SR));
        C[j] = -R * R;
        B[j] = 2 * R * Math.cos((TAU * f) / (size * SR));
        A[j] = 1 - B[j] - C[j];
      }
    }
    let x = d[i];
    for (let j = 0; j < N; j++) {
      const u = A[j] * x + B[j] * z1[j] + C[j] * z2[j];
      z2[j] = z1[j];
      z1[j] = u;
      x = u;
    }
    d[i] = x * val(o.env === undefined ? 1 : o.env, i / SR);
  }
  // who shouts, shouts with what the ear is sharpest for
  return filt(d, 'hs', 1500, 0.6, 9 + 15 * q);
}

// ───── a sound that goes on: made to close on itself every L seconds. The game loops from 0.2 s for exactly L
export function loop(x, L) {
  const n = Math.round(L * SR),
    f = x.length - n, // how much there is to blend with
    y = new Float32Array(n + Math.round(0.75 * SR)),
    c = x.slice(0, n);
  for (let i = 0; i < f && i < n; i++) {
    const k = i / f;
    c[i] = x[i] * Math.sqrt(k) + x[n + i] * Math.sqrt(1 - k);
  }
  for (let i = 0; i < y.length; i++) y[i] = c[i % n];
  return y;
}

// ───── how loud it is to an ear: the loudest tenth of a second, weighted as broadcasters do
export function loudness(x, win = 0.1) {
  const k = hp(filt(x.slice(), 'hs', 1500, 0.707, 4), 38, 0.5),
    n = Math.round(win * SR);
  let s = 0,
    m = 0;
  for (let i = 0; i < k.length; i++) {
    s += k[i] * k[i] - (i >= n ? k[i - n] * k[i - n] : 0);
    m = Math.max(m, s);
  }
  return -0.691 + 10 * Math.log10(m / n + 1e-12);
}
