// ───────────────────────── the first kit: ropes, iron, cloth and throats ─────────────────────────
// Everything Hadal could be heard to do up to 0.7 was made with a kit written in C++. This is that kit, number for number, as far as creatures and things
// go (its brass and pipes are not here), so that a new take of an old sound comes out of the same throat. dsp.mjs is the newer kit. Use this one to add
// to what this one made, and for a voice that should belong with the first ones.
// A sound is a Float32Array at SR, or a St when it stands left to right. What is random comes from one generator: call seed(name) first.
export const SR = 44100;
const CT = 64, // what steers a sound changes every 64 samples
  PI = Math.PI,
  TAU = PI * 2,
  { min, max, pow, exp, sin, cos, sqrt, abs, tanh, log } = Math,
  fr = Math.fround;

// ───── numbers
let rs = 1;
export const rn = () => {
  rs ^= rs << 13;
  rs ^= rs >>> 17;
  rs ^= rs << 5;
  return (rs >>> 8) / 16777216;
};
export function seed(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  rs = h || 1;
  for (let i = 0; i < 8; i++) rn();
}
export const wn = () => rn() * 2 - 1,
  rr = (a, b) => a + (b - a) * rn(),
  lr = (a, b) => a * pow(b / a, rn()), // even in octaves
  gs = () => (rn() + rn() + rn() + rn() + rn() + rn() - 3) * 1.414, // about normal, spread 1
  ri = n => min(n - 1, Math.floor(rn() * n)),
  clamp = (x, a, b) => (x < a ? a : x > b ? b : x),
  lerp = (a, b, t) => a + (b - a) * t,
  ss = (a, b, x) => {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  },
  m2f = m => 440 * pow(2, (m - 69) / 12),
  cents = c => pow(2, c / 1200),
  N = s => (s <= 0 ? 0 : Math.trunc(fr(fr(s) * SR)));
// wanders slowly about 0, spread about 1
class Drift {
  constructor(hz = 1) {
    this.k = min(0.4, 1 - exp((-TAU * hz * CT) / SR));
    this.a = this.b = gs();
  }
  t() {
    this.a += gs() * sqrt(2 * this.k) - this.a * this.k;
    this.b += (this.a - this.b) * 2 * this.k;
    return this.b * 1.22;
  }
}

// ───── shapes over time
export const K = v => () => v,
  dec = (d, at = 0.001) => t => ss(0, at, t) * exp((-6.91 * t) / d), // d: seconds to fall 60 dB
  hump = (peak, dur, p = 1) => t => {
    const x = clamp(t / dur, 0, 1),
      y = x < peak ? x / peak : 1 - (x - peak) / (1 - peak);
    return pow(ss(0, 1, y), p);
  },
  sweep = (a, b, d, p = 1) => t => a * pow(b / a, pow(clamp(t / d, 0, 1), p)),
  // a curve through [t, v], eased between them
  pts = (...p) => t => {
    if (t <= p[0][0]) return p[0][1];
    for (let i = 1; i < p.length; i++) if (t < p[i][0]) return lerp(p[i - 1][1], p[i][1], ss(p[i - 1][0], p[i][0], t));
    return p[p.length - 1][1];
  },
  fade = (p = 1) => u => pow(1 - u, p),
  rise = (p = 1) => u => pow(u, p),
  mid = () => u => 0.25 + 0.75 * sin(u * PI),
  arc = (up, top, end, d) => pts([0, -up], [d * 0.28, top], [d * 0.55, top * 0.4], [d, -end]), // a cry: up, over, down
  swell = (a, d, r = 0.4) => t => ss(0, a, t) * (1 - ss(d * (1 - r), d, t));

// ───── buffers
export const buf = s => new Float32Array(N(s)),
  peak = b => {
    let p = 0;
    for (const x of b instanceof St ? [b.l, b.r] : [b]) for (let i = 0; i < x.length; i++) p = max(p, abs(x[i]));
    return p;
  };
// lays x into o, which grows if it must: use what comes back
export function addb(o, x, g = 1, at = 0) {
  const k = N(at);
  if (o.length < k + x.length) {
    const b = new Float32Array(k + x.length);
    b.set(o);
    o = b;
  }
  for (let i = 0; i < x.length; i++) o[k + i] += x[i] * g;
  return o;
}
// many small things in one: room is made for them all at once
function heap(sec, n, one) {
  let o = new Float32Array(N(sec) + SR),
    end = 0;
  for (let i = 0; i < n; i++) {
    const [x, g, at] = one(i),
      k = N(at);
    if (k + x.length > o.length) o = addb(o, new Float32Array(k + x.length));
    for (let j = 0; j < x.length; j++) o[k + j] += x[j] * g;
    end = max(end, k + x.length);
  }
  return o.slice(0, end);
}
export class St {
  constructor(n = 0) {
    this.l = new Float32Array(n);
    this.r = new Float32Array(n);
  }
  fit(k) {
    if (this.l.length < k) for (const c of ['l', 'r']) {
      const b = new Float32Array(k);
      b.set(this[c]);
      this[c] = b;
    }
  }
  // in at a place left to right. The ears are 18 cm apart, so the far one hears it later and duller
  put(b, g = 1, at = 0, pan = 0) {
    const k = N(at);
    if (b instanceof St) {
      this.fit(k + b.l.length);
      for (let i = 0; i < b.l.length; i++) {
        this.l[k + i] += b.l[i] * g;
        this.r[k + i] += b.r[i] * g;
      }
      return this;
    }
    const a = cos((pan + 1) * 0.7854) * g,
      c = sin((pan + 1) * 0.7854) * g,
      d = Math.trunc(abs(pan) * 13),
      kk = 1 - 0.55 * abs(pan),
      gn = pan > 0 ? c : a,
      gf = pan > 0 ? a : c;
    this.fit(k + b.length + 16);
    const near = pan > 0 ? this.r : this.l,
      far = pan > 0 ? this.l : this.r;
    let z = 0;
    for (let i = 0; i < b.length; i++) {
      near[k + i] += b[i] * gn;
      z += (b[i] - z) * kk;
      far[k + d + i] += z * gf;
    }
    return this;
  }
  gain(g) {
    for (const x of [this.l, this.r]) for (let i = 0; i < x.length; i++) x[i] *= g;
    return this;
  }
  mono() {
    return this.l.map((v, i) => (v + this.r[i]) * 0.7071);
  }
}
export const st = (b, pan = 0) => new St().put(b, 1, 0, pan);
export function norm(b, p = 1) {
  const k = p / max(peak(b), 1e-9);
  if (b instanceof St) return st0(b).gain(k);
  return b.map(x => x * k);
}
const st0 = s => new St().put(s);

// ───── filters
export class SVF {
  constructor() {
    this.a = this.b = this.lp = this.bp = this.hp = 0;
    this.f = this.q = -1;
  }
  t(x, f, q) {
    if (f !== this.f || q !== this.q) {
      const g = Math.tan((PI * clamp(f, 12, SR * 0.47)) / SR);
      this.f = f;
      this.q = q;
      this.k = 1 / q;
      this.a1 = 1 / (1 + g * (g + this.k));
      this.a2 = g * this.a1;
      this.a3 = g * this.a2;
    }
    const v3 = x - this.b,
      v1 = this.a1 * this.a + this.a2 * v3,
      v2 = this.b + this.a2 * this.a + this.a3 * v3;
    this.a = 2 * v1 - this.a;
    this.b = 2 * v2 - this.b;
    this.lp = v2;
    this.bp = v1 * this.k;
    this.hp = x - this.k * v1 - v2;
  }
}
class OP {
  constructor(f) {
    this.z = 0;
    this.k = 1 - exp((-TAU * f) / SR);
  }
  lp(x) {
    return (this.z += (x - this.z) * this.k);
  }
  hp(x) {
    return x - this.lp(x);
  }
}
const run = (x, [B0, B1, B2, A0, A1, A2]) => {
  if (x instanceof St) {
    run(x.l, [B0, B1, B2, A0, A1, A2]);
    run(x.r, [B0, B1, B2, A0, A1, A2]);
    return x;
  }
  const b0 = B0 / A0,
    b1 = B1 / A0,
    b2 = B2 / A0,
    a1 = A1 / A0,
    a2 = A2 / A0;
  let x1 = 0,
    x2 = 0,
    y1 = 0,
    y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const v = x[i],
      y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1;
    x1 = v;
    y2 = y1;
    y1 = y;
    x[i] = y;
  }
  return x;
};
const wq = (f, q) => [cos((TAU * f) / SR), sin((TAU * f) / SR) / (2 * q)];
export const lpf = (x, f, q = 0.707) => {
    const [c, al] = wq(f, q);
    return run(x, [(1 - c) / 2, 1 - c, (1 - c) / 2, 1 + al, -2 * c, 1 - al]);
  },
  hpf = (x, f, q = 0.707) => {
    const [c, al] = wq(f, q);
    return run(x, [(1 + c) / 2, -(1 + c), (1 + c) / 2, 1 + al, -2 * c, 1 - al]);
  },
  peq = (x, f, q, g) => {
    const [c, al] = wq(f, q),
      A = pow(10, g / 40);
    return run(x, [1 + al * A, -2 * c, 1 - al * A, 1 + al / A, -2 * c, 1 - al / A]);
  },
  shelf = (x, f, g, hi) => {
    const w = (TAU * f) / SR,
      A = pow(10, g / 40),
      c = cos(w),
      s = 2 * sqrt(A) * (sin(w) / 2) * sqrt(2),
      h = hi ? -1 : 1;
    return run(x, [A * (A + 1 - h * (A - 1) * c + s), h * 2 * A * (A - 1 - h * (A + 1) * c), A * (A + 1 - h * (A - 1) * c - s), A + 1 + h * (A - 1) * c + s, h * -2 * (A - 1 + h * (A + 1) * c), A + 1 + h * (A - 1) * c - s]);
  };

// ───── spectra, and one sound heard through another
const FFTS = new Map();
function fft(re, im, inv) {
  const n = re.length;
  let T = FFTS.get(n);
  if (!T) {
    const wr = new Float64Array(n / 2),
      wi = new Float64Array(n / 2),
      rv = new Uint32Array(n),
      lg = Math.log2(n);
    for (let i = 0; i < n / 2; i++) {
      wr[i] = cos((-TAU * i) / n);
      wi[i] = sin((-TAU * i) / n);
    }
    for (let i = 0; i < n; i++) {
      let r = 0;
      for (let b = 0; b < lg; b++) if ((i >> b) & 1) r |= 1 << (lg - 1 - b);
      rv[i] = r;
    }
    FFTS.set(n, (T = { wr, wi, rv }));
  }
  const { wr, wi, rv } = T,
    sg = inv ? -1 : 1;
  for (let i = 0; i < n; i++) {
    const j = rv[i];
    if (i < j) {
      let t = re[i];
      re[i] = re[j];
      re[j] = t;
      t = im[i];
      im[i] = im[j];
      im[j] = t;
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const h = len >> 1,
      step = n / len;
    for (let i = 0; i < n; i += len)
      for (let k = 0; k < h; k++) {
        const a = wr[k * step],
          b = wi[k * step] * sg,
          p = i + k,
          q = p + h,
          yr = re[q] * a - im[q] * b,
          yi = re[q] * b + im[q] * a;
        re[q] = re[p] - yr;
        im[q] = im[p] - yi;
        re[p] += yr;
        im[p] += yi;
      }
  }
  if (inv)
    for (let i = 0; i < n; i++) {
      re[i] /= n;
      im[i] /= n;
    }
}
const pow2 = n => {
  let k = 1;
  while (k < n) k <<= 1;
  return k;
};
function conv(x, h) {
  const n = pow2(x.length + h.length),
    a = new Float64Array(n),
    ai = new Float64Array(n),
    b = new Float64Array(n),
    bi = new Float64Array(n);
  a.set(x);
  b.set(h);
  fft(a, ai);
  fft(b, bi);
  for (let i = 0; i < n; i++) {
    const r = a[i] * b[i] - ai[i] * bi[i];
    ai[i] = a[i] * bi[i] + ai[i] * b[i];
    a[i] = r;
  }
  fft(a, ai, true);
  return Float32Array.from(a.subarray(0, x.length + h.length));
}
// a still, breathing cloud: a sound held in place by throwing its phases away
export function smear(x, dur, win = 0.18) {
  const n = pow2(N(win)),
    hop = n / 4,
    o = new Float32Array(N(dur) + n),
    w = Float64Array.from({ length: n }, (_, i) => pow(sin((PI * (i + 0.5)) / n), 1.25));
  for (let k = 0; k * hop < N(dur); k++) {
    const at = ((k * hop) / N(dur)) * max(0, x.length - n),
      re = new Float64Array(n),
      im = new Float64Array(n);
    for (let i = 0; i < n; i++) re[i] = (x[Math.trunc(at) + i] || 0) * w[i];
    fft(re, im);
    re[0] = im[0] = re[n / 2] = im[n / 2] = 0;
    for (let i = 1; i < n / 2; i++) {
      const m = Math.hypot(re[i], im[i]),
        p = rr(0, TAU);
      re[i] = re[n - i] = m * cos(p);
      im[i] = m * sin(p);
      im[n - i] = -im[i];
    }
    fft(re, im, true);
    for (let i = 0; i < n; i++) o[k * hop + i] += re[i] * w[i] * 0.6;
  }
  return o;
}
// played at a changing speed, 1 as it is
export function varispeed(x, rate) {
  const o = [];
  let p = 0;
  while (p < x.length - 3) {
    const i = Math.trunc(p),
      t = p - i,
      a = i ? x[i - 1] : 0,
      b = x[i],
      c = x[i + 1],
      d = x[i + 2];
    o.push(b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))));
    p += rate(o.length / SR);
  }
  return Float32Array.from(o);
}

// ───── places. How a sound comes back tells you where you are: [seconds in lows, low mids, high mids, highs], first gap, metres, early strength
const PLACE = {
    room: [[0.35, 0.32, 0.26, 0.16], 0.003, 4, 0.9, 1, 0.7],
    hall: [[2.7, 2.5, 1.9, 1], 0.024, 17, 0.7, 0.8, 0.9],
    cathedral: [[4.6, 4.4, 3, 1.4], 0.034, 28, 0.55, 0.8, 1],
  },
  IR = {};
function answer(name) {
  if (IR[name]) return IR[name];
  const [t60, pre, size, first, dens, width] = PLACE[name],
    keep = rs,
    P = N(pre),
    h = new St(N(pre + max(...t60) * 1.05 + 0.1)),
    n = h.l.length;
  seed('place ' + name);
  for (const o of [h.l, h.r])
    for (let b = 0; b < 4; b++) {
      const x = new Float32Array(n);
      for (let i = P; i < n; i++) {
        const t = (i - P) / SR;
        if (t60[b] * 1.2 < t) break;
        const u = rn() < 0.25 + dens * 0.5 ? wn() : 0;
        x[i] = u * pow(10, (-3 * t) / t60[b]) * ss(0, 0.006 + 0.0012 * size, t);
      }
      if (b) hpf(x, [260, 1100, 4200][b - 1]);
      if (b < 3) lpf(x, [260, 1100, 4200][b]);
      const g = [0.8, 1, 0.85, 0.6][b];
      for (let i = 0; i < n; i++) o[i] += x[i] * g;
    }
  // the nearest walls, for one pair of ears
  for (let k = 0; k < 18; k++) {
    const d = size * rr(0.25, 1) * (1 + k * 0.13),
      g = ((first * 1.9) / (1 + k * 0.45)) * (rn() < 0.5 ? -1 : 1),
      pan = wn() * width,
      i = Math.trunc(P / 3) + N((d * 2) / 343),
      a = new OP(lerp(9000, 2200, k / 18));
    for (let j = 0; j < 40 && i + j < n; j++) {
      const z = a.lp(j ? 0 : 1);
      h.l[i + j] += z * g * (1 - pan) * 1.3;
      h.r[i + j] += z * g * (1 + pan) * 1.3;
    }
  }
  hpf(h, 90);
  let e = 0;
  for (let i = 0; i < n; i++) e += h.l[i] ** 2 + h.r[i] ** 2;
  h.gain(1 / sqrt(e / 2));
  rs = keep;
  return (IR[name] = h);
}
export function verb(x, place, wet, dry = 1) {
  const h = answer(place),
    o = new St();
  o.l = conv(x.l, h.l);
  o.r = conv(x.r, h.r);
  o.gain(wet);
  return o.put(x, dry);
}

// ───── noise and plain tones
export function nz(dur, env, fc, q, mode = 'bp') {
  const o = buf(dur),
    f = new SVF();
  let e = 0,
    c = 0;
  for (let i = 0; i < o.length; i++) {
    if (!(i & 7)) {
      e = env(i / SR);
      c = fc(i / SR);
    }
    f.t(wn(), c, q);
    o[i] = f[mode] * e;
  }
  return o;
}
export function tone(dur, env, hz, h2 = 0, h3 = 0) {
  const o = buf(dur);
  let p = 0,
    e = 0,
    f = 0;
  for (let i = 0; i < o.length; i++) {
    if (!(i & 7)) {
      e = env(i / SR);
      f = hz(i / SR);
    }
    p += f / SR;
    const a = TAU * p;
    o[i] = (sin(a) + (h2 && h2 * sin(2 * a)) + (h3 && h3 * sin(3 * a))) * e;
  }
  return o;
}
// driven hard at four times the rate, so that what it adds stays in tune with itself
export function drive(x, g, bias = 0) {
  const n = pow2(x.length + 64),
    re = new Float64Array(n),
    im = new Float64Array(n),
    a = new Float64Array(n * 4),
    b = new Float64Array(n * 4),
    b0 = tanh(bias);
  re.set(x);
  fft(re, im);
  for (let i = 0; i < n / 2; i++) {
    a[i] = re[i] * 4;
    b[i] = im[i] * 4;
    if (i) {
      a[n * 4 - i] = re[n - i] * 4;
      b[n * 4 - i] = im[n - i] * 4;
    }
  }
  fft(a, b, true);
  for (let i = 0; i < n * 4; i++) {
    a[i] = tanh(a[i] * g + bias) - b0;
    b[i] = 0;
  }
  fft(a, b);
  re.fill(0);
  im.fill(0);
  for (let i = 0; i < n / 2; i++) {
    re[i] = a[i] * 0.25;
    im[i] = b[i] * 0.25;
    if (i) {
      re[n - i] = a[n * 4 - i] * 0.25;
      im[n - i] = b[n * 4 - i] * 0.25;
    }
  }
  fft(re, im, true);
  return Float32Array.from(re.subarray(0, x.length));
}

// ───── struck things: many small rings, set going by whatever touches them. A ring is [Hz, seconds to fall 60 dB, strength]
export function bank(x, m, dur) {
  const n = N(dur),
    o = new Float32Array(n),
    y = new Float64Array(n + 2);
  for (const [F, d, A] of m) {
    if (F > SR * 0.46) continue;
    const w = (TAU * F) / SR,
      q = exp(-6.91 / (d * SR)),
      c = 2 * q * cos(w),
      r = -q * q,
      g = A * sin(w);
    let a = 0,
      b = 0;
    for (let i = 0; i < n; i++) {
      const v = c * a + r * b + (i < x.length ? g * x[i] : 0);
      b = a;
      a = v;
      y[i] += v;
      if (!(i & 1023) && i > x.length && abs(a) + abs(b) < 1e-12) break;
    }
  }
  for (let i = 0; i < n; i++) o[i] = y[i];
  return o;
}
// hard things touch for a moment, soft things linger and so sound dull. Seconds of contact; rough adds grit
export function blow(contact, rough = 0) {
  const n = max(2, N(contact)),
    b = new Float32Array(n);
  let s = 0;
  for (let i = 0; i < n; i++) s += b[i] = sin((PI * (i + 0.5)) / n) * (1 + rough * wn());
  return b.map(x => x / max(s, 0.5));
}
// nothing cast is perfectly round, so its rings come in close pairs and beat
const pairup = (m, split) =>
  m.flatMap(([f, d, a]) => {
    const s = split * rr(0.4, 1.6);
    return [[f * (1 + s), d, a * 0.55], [f * (1 - s), d * rr(0.85, 1.1), a * 0.5]];
  });
const BELL = [[0.5, 1.7, 0.3], [1, 1.1, 0.36], [1.19, 0.85, 0.5], [1.5, 0.5, 0.2], [2, 0.62, 1], [2.51, 0.36, 0.36], [2.66, 0.33, 0.3], [3.01, 0.27, 0.78], [3.34, 0.24, 0.25], [4.17, 0.17, 0.62], [5.43, 0.12, 0.46], [6.79, 0.085, 0.34], [8.21, 0.06, 0.25], [9.7, 0.045, 0.18], [11.2, 0.035, 0.12]];
export const bellM = (f, d, bright = 1) => BELL.map(([r, t, g], i) => [f * r * cents(rr(-6, 6)), d * t, g * (i > 7 ? bright : 1)]);
export function bell(f, d, hard = 0.00035, split = 0.0009, bright = 1.5) {
  const m = pairup(bellM(f, d, bright), split),
    b = bank(blow(hard, 0.15), m, min(d * 1.5, 9));
  return addb(b, nz(0.04, dec(0.025, 0.0003), K(f * 9), 0.8), peak(b) * 0.25);
}
// plates, sheets, hulls: their rings crowd together upward
export function plateM(f0, n, aspect, d, damp) {
  const m = [];
  for (let i = 0; i < 40 && m.length < n * 3; i++)
    for (let j = 0; j < 40; j++) {
      if (!(i + j)) continue;
      const f = f0 * (i * i * aspect + (j * j) / aspect + 0.6 * i * j * 0.3);
      if (f > 15000 || f < f0 * 0.3) continue;
      m.push([f * (1 + rr(-0.03, 0.03)), d / (1 + pow(f / damp, 1.1)), rr(0.25, 1) / sqrt(1 + f / (f0 * 9))]);
    }
  m.sort((a, b) => a[0] - b[0]);
  while (m.length > n) m.splice(1 + ri(m.length - 1), 1);
  return m;
}
export const glass = (f, d, soft = 0.0016) => {
  const m = pairup([[f, d, 0.8], [f * 2.76, d * 0.5, 0.22], [f * 5.4, d * 0.24, 0.1], [f * 8.93, d * 0.11, 0.05]], 0.0007);
  return bank(blow(soft), m, d * 1.2);
};
// small things by what they are made of: how many rings, from and to what Hz, how long at either end, how much the high ones weigh
const MATTER = {
  stone: [14, 420, 6500, 0.05, 0.012, 0.35],
  wood: [14, 190, 3600, 0.11, 0.016, 0.55],
  hollow: [14, 95, 2200, 0.24, 0.03, 0.6],
  iron: [18, 520, 8800, 0.42, 0.09, 0.18],
  brass: [16, 640, 9000, 0.9, 0.16, 0.3],
  shell: [14, 1500, 9500, 0.045, 0.012, 0.1],
  bone: [14, 480, 5200, 0.085, 0.014, 0.32],
  glass: [14, 1800, 11000, 0.35, 0.05, 0.2],
  slag: [16, 700, 7600, 0.12, 0.03, 0.2],
  flesh: [12, 90, 900, 0.07, 0.02, 0.7],
};
// s: its size, 1 as a fist
export const matter = (what, s) => {
  const [n, f0, f1, d0, d1, tilt] = MATTER[what],
    m = [];
  for (let i = 0; i < n; i++) {
    const f = lr(f0, f1) / s;
    m.push([f, lerp(d0, d1, clamp(log((f * s) / f0) / log(f1 / f0), 0, 1)) * sqrt(s) * rr(0.7, 1.3), rr(0.3, 1) * pow((f * s) / f0, -tilt)]);
  }
  return m;
};
export const knock = (what, s, hard = 0.0008, dur = 0.5) => {
  const m = matter(what, s);
  return bank(blow(hard, 0.4), m, dur);
};
// when, between 0 and 1, by how busy it is then
const when = (dens, tries = 20) => {
  let t = 0;
  for (let k = 0; k < tries; k++) {
    t = rn();
    if (rn() < dens(t)) break;
  }
  return t;
};
// many small knocks: gravel, chain, shells, harness
export const rattle = (what, dur, n, s0, s1, dens, hard = 0.0005) =>
  heap(dur + 0.3, n, () => {
    const t = when(dens, 30),
      g = pow(rn(), 1.6) * 0.9 + 0.1,
      h = hard * rr(0.6, 1.8);
    return [knock(what, lr(s0, s1), h, 0.3), g, t * dur];
  });
export const grains = (dur, n, f0, f1, q, dens, d0 = 0.004, d1 = 0.02) => {
  const o = heap(dur + 0.1, n, () => {
    const t = when(dens),
      f = lr(f0, f1),
      d = rr(d0, d1),
      g = rr(0.2, 1);
    return [nz(d * 3, dec(d * 2, 0.0004), K(f), q), g, t * dur];
  });
  return addb(o, new Float32Array(N(dur + 0.1)));
};

// ───── things under strain: stick, slip, stick. rate: slips a second, chaos: how uneven
export function slip(dur, rate, force, chaos, bite = 0.0006) {
  const o = buf(dur);
  let t = 0,
    m = 1;
  while (t < dur) {
    const r = max(1, rate(t)),
      a = force(t);
    m = lerp(m, exp(gs() * chaos), 0.6);
    if (a > 0) {
      const b = blow(bite * rr(0.6, 1.6), 0.5),
        k = N(t),
        g = a * rr(0.55, 1.1) * (rn() < 0.5 ? 1 : -0.7);
      for (let i = 0; i < b.length && k + i < o.length; i++) o[k + i] += b[i] * g;
    }
    t += m / r;
  }
  return o;
}
export function creak(dur, size, rate, force, chaos = 0.1) {
  const m = matter('wood', size).map(([f, d, a]) => [f, d, a * 0.6]);
  for (let i = 0; i < 9; i++) m.push([lr(210, 2600) / sqrt(size), rr(0.025, 0.1), rr(0.7, 1.6)]);
  const x = slip(dur, rate, force, chaos, 0.00035);
  return hpf(addb(bank(x, m, dur + 0.3), x, 0.7), 150 / sqrt(size));
}
export function rope(dur, rate, force) {
  const m = [];
  for (let i = 0; i < 14; i++) m.push([lr(260, 3800), rr(0.012, 0.04), rr(0.3, 1)]);
  return hpf(bank(slip(dur, rate, force, 0.45, 0.0004), m, dur + 0.15), 240);
}
export function pluck(f, dur, bright = 0.5, pos = 0.18, damp = 0) {
  const n = N(dur),
    per = SR / f - 0.5,
    L = Math.trunc(per),
    fr = per - L,
    a = new OP(1200 + 9000 * bright),
    d = new Float32Array(L),
    o = new Float32Array(n),
    c = max(1, Math.trunc(pos * L)),
    lo = exp(-6.91 / (max(0.05, dur * (1 - damp)) * f)),
    k = (1 - fr) / (1 + fr),
    m = (1 - bright * 0.8 - 0.1) * 0.9;
  for (let i = 0; i < L; i++) d[i] = a.lp(wn());
  const e = d.map((v, i) => v - (i >= c ? d[i - c] : d[i - c + L]));
  d.set(e);
  let z = 0,
    x1 = 0,
    y1 = 0,
    p = 0;
  for (let i = 0; i < n; i++) {
    const x = d[p];
    z = ((x + z * m) / (1 + m)) * lo;
    const y = k * z + x1 - k * y1;
    x1 = z;
    y1 = y;
    d[p] = y;
    p = (p + 1) % L;
    o[i] = x;
  }
  return o;
}

// ───── what is sung. 'mf d4/2 ~a3/1 r/2 d4/1=sol': note / beats, ~ joined to the last, ! struck, =word, how loud from pp to ff
const DYN = { pp: 0.18, p: 0.32, mp: 0.44, mf: 0.56, f: 0.74, ff: 0.95 };
export function score(s, bpm, at = 0) {
  const o = [],
    b = 60 / bpm;
  let t = at,
    v = 0.5;
  for (let k of s.split(/[\s|]+/).filter(Boolean)) {
    if (DYN[k]) {
      v = DYN[k];
      continue;
    }
    const n = { t, d: 0, m: 0, v, slur: k[0] === '~', acc: false, w: '' };
    if (n.slur) k = k.slice(1);
    [k, n.w = ''] = k.split('=');
    if (k.endsWith('!')) {
      n.acc = true;
      k = k.slice(0, -1);
    }
    const [name, len = '1'] = k.split('/');
    n.d = len * b;
    if (name[0] !== 'r') {
      const [, p, x, oct] = /^([a-g])([#b]?)(\d)$/.exec(name);
      n.m = 12 * (+oct + 1) + { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }[p] + (x === '#' ? 1 : x === 'b' ? -1 : 0);
      if (n.acc) n.v = min(1, n.v * 1.3);
      o.push(n);
    }
    t += len * b;
  }
  return o;
}
const endOf = l => l.reduce((e, n) => max(e, n.t + n.d), 0);
export const up = (l, semis, dt = 0, dv = 1) => l.map(n => ({ ...n, m: n.m + semis, t: n.t + dt, v: n.v * dv })),
  held = (m, t, d, v, w = '') => [{ t, d, m, v, slur: false, acc: false, w }];
// the pitch of a line, sliding between joined notes, with a little human wander: semitones, one every 64 samples
function pitch(l, dur, glide, vib, vrate, wander, vdelay = 0.25, scoop = 0) {
  const n = Math.trunc(N(dur) / CT) + 2,
    f = new Float64Array(n),
    d = new Drift(0.7),
    d2 = new Drift(4),
    dv = new Drift(1.3),
    da = new Drift(0.6);
  let vp = rn(),
    k = 0,
    cur = l[0].m - scoop,
    off = gs() * wander * 0.5,
    tc = glide * 0.33;
  for (let i = 0; i < n; i++) {
    const t = (i * CT) / SR;
    while (k + 1 < l.length && t >= l[k + 1].t - (l[k + 1].slur ? glide * 0.5 : 0.004)) {
      k++;
      off = gs() * wander * 0.5;
      tc = max(0.004, l[k].slur ? glide * 0.33 : min(glide * 0.33, 0.011));
      if (l[k].t - (l[k - 1].t + l[k - 1].d) > 0.06) cur = l[k].m - scoop;
    }
    cur += (l[k].m - cur) * (1 - exp(-CT / SR / tc));
    vp += (vrate * (1 + 0.07 * dv.t()) * CT) / SR;
    const vd = vib * ss(vdelay * 0.5, vdelay + 0.35, t - l[k].t) * (1 + 0.3 * da.t()),
      far = d.t() * 0.6;
    f[i] = cur + off + vd * sin(TAU * vp) + (far + d2.t() * 0.25) * wander;
  }
  return f;
}
// ───── a bowed string: two waves on it, and a bow that grips, slides and grips again. kind: 0 violin, 1 viola, 2 cello, 3 bass, 4 viol
const BODY = {},
  BOW = { vib: 0.16, vrate: 5.3, press: 0.55, pos: 0.125, bite: 0.5, glide: 0.07, tune: 0.05, air: 0.5, kind: 2 };
function body(kind) {
  if (BODY[kind]) return BODY[kind];
  const keep = rs,
    w1 = [440, 350, 185, 104, 232][kind],
    hill = [2500, 1900, 1450, 900, 1900][kind],
    top = [5200, 4300, 3300, 2300, 4600][kind],
    v = [[[272, 222, 98, 60, 132][kind], 16, 0.75], [w1, 24, 1], [w1 * 1.22, 26, 0.9], [w1 * 1.62, 24, 0.55]],
    h = buf(0.09);
  seed('body' + kind * 16);
  for (let i = 0; i < 46; i++) {
    const f = w1 * pow((top * 1.7) / w1, (i + rn()) / 46) * 1.3;
    v.push([f, rr(20, 46), (0.3 + 0.75 * exp(-((Math.log2(f / hill) / 0.55) ** 2))) * (1 / (1 + (f / top) ** 4)) * rr(0.35, 1.2)]);
  }
  for (const [f0, q, a] of v) {
    const f = f0 * cents(rr(-60, 60)),
      w = (TAU * f) / SR,
      ph = rr(-0.6, 0.6),
      s = rn() < 0.5 ? -1 : 1;
    for (let i = 0; i < h.length; i++) h[i] += s * a * sin(w * i + ph) * exp((-i / SR) * ((PI * f) / q)) * w * 1.6;
  }
  h[0] += 0.22;
  const e = sqrt(h.reduce((m, x) => m + x * x, 0));
  rs = keep;
  return (BODY[kind] = h.map(x => x / e));
}
export function bowed(l, o = {}, tail = 0.5) {
  o = { ...BOW, ...o };
  const OS = 2,
    dur = endOf(l) + tail,
    n = N(dur) * OS,
    P = pitch(l, dur, o.glide, o.vib, o.vrate, o.tune, 0.22),
    sr = SR * OS,
    pole = 0.72,
    dp = new Drift(2.2),
    dv = new Drift(5),
    nl = new OP(5000);
  let M = 1;
  while (M < sr / 25) M <<= 1;
  const nk = new Float64Array(M),
    br = new Float64Array(M),
    out = new Float32Array(n),
    at = (d, w, del) => {
      let p = w - del;
      while (p < 0) p += M;
      const i = Math.trunc(p),
        t = p - i,
        a = d[(i - 1 + M) & (M - 1)],
        b = d[i & (M - 1)],
        c = d[(i + 1) & (M - 1)],
        e = d[(i + 2) & (M - 1)],
        c1 = c - a / 3 - 0.5 * b - e / 6,
        c2 = 0.5 * (a + c) - b,
        c3 = (e - a) / 6 + 0.5 * (b - c);
      return ((c3 * t + c2) * t + c1) * t + b;
    };
  let w = 0,
    lpz = 0,
    vel = 0,
    frc = 0,
    dir = 1,
    k = 0,
    on = false,
    vt = 0,
    ft = 0,
    hold = 0,
    bD = 0,
    nD = 0;
  for (let i = 0; i < n; i++) {
    if (!(i % (CT * OS))) {
      const c = i / (CT * OS),
        t = (c * CT) / SR,
        f0 = m2f(P[min(c, P.length - 1)]);
      while (k + 1 < l.length && t >= l[k + 1].t) {
        k++;
        if (!l[k].slur) {
          dir = -dir;
          hold = l[k].acc ? 0.012 : 0;
        }
      }
      const q = l[k],
        into = t - q.t,
        left = q.t + q.d - t,
        nx = k + 1 < l.length && l[k + 1].slur && l[k + 1].t - (q.t + q.d) < 0.02;
      on = into >= 0 && (left > 0 || nx);
      const e = on ? (q.slur ? 1 : ss(0, lerp(0.11, 0.018, clamp(o.bite + (q.acc ? 0.35 : 0), 0, 1)), into - hold)) * (nx ? 1 : ss(0, min(0.09, q.d * 0.25), left) * 0.9 + 0.1) : 0,
        sw = 0.86 + 0.14 * sin(PI * clamp(into / max(0.05, q.d), 0, 1));
      vt = (0.035 + 0.19 * q.v) * e * dir * sw * (1 + 0.05 * dv.t());
      ft = on ? clamp(o.press * (0.75 + 0.4 * q.v) * (1 + 0.08 * dp.t()) + (into < 0.05 ? 0.16 * o.bite : 0), 0.08, 1) : ft * 0.8;
      const wd = (TAU * f0) / sr,
        D = sr / f0 - Math.atan2(pole * sin(wd), 1 - pole * cos(wd)) / wd;
      bD = max(2.5, D * o.pos);
      nD = max(3, D - bD);
    }
    vel += (vt - vel) * 0.004;
    frc += (ft - frc) * 0.004;
    const fromB = at(br, w, bD);
    lpz = (1 - pole) * fromB + pole * lpz;
    const rb = -0.965 * lpz,
      rn_ = -(on ? 0.995 : 0.985) * at(nk, w, nD),
      d = vel - rb - rn_ + nl.lp(wn()) * o.air * 0.1 * abs(vel);
    let nv = 0;
    if (frc > 0.03) {
      const s = (abs(d * (5 - 4 * min(frc, 0.98))) + 0.75) ** 2;
      nv = d * clamp(1 / (s * s), 0.01, 0.98);
    }
    nk[w] = rb + nv;
    br[w] = rn_ + nv;
    w = (w + 1) & (M - 1);
    out[i] = fromB;
  }
  // back to the normal rate, and through the wood
  lpf(lpf(out, 9500, 0.54), 9500, 1.3);
  const r = new Float32Array(n / OS);
  let y = 0;
  for (let i = 0; i < r.length; i++) {
    y += (out[i * OS] - y) * 0.004;
    r[i] = out[i * OS] - y;
  }
  return hpf(conv(r, body(o.kind)).slice(0, r.length), 30);
}

// a tone built overtone by overtone. spec fills re and im of each, every 64 samples
function harmonics(dur, hz, spec, top, most) {
  const n = N(dur),
    steps = Math.trunc(n / CT) + 1,
    o = new Float32Array(steps * CT),
    H = (most + 7) & ~7,
    a = new Float64Array(H),
    b = new Float64Array(H),
    za = new Float64Array(H),
    zb = new Float64Array(H);
  let ph = rn(),
    live = 0;
  for (let k = 0; k < steps; k++) {
    const f = hz(k),
      h = max(1, min(H, Math.trunc(top / f)));
    a.fill(0);
    b.fill(0);
    spec(k, f, h, a, b);
    const h2 = min((max(h, live) + 7) & ~7, H),
      dp = f / SR;
    live = h;
    for (let i = 0; i < h2; i++) {
      const p = (((i + 1) * ph) % 1) * TAU,
        q = (i + 1) * dp * TAU,
        cr = cos(q),
        sr = sin(q),
        da = (a[i] - za[i]) / CT,
        db = (b[i] - zb[i]) / CT;
      let s = sin(p),
        c = cos(p),
        A = za[i],
        B = zb[i];
      if (A || B || da || db)
        for (let j = 0; j < CT; j++) {
          o[k * CT + j] += s * A + c * B;
          const t = s * cr + c * sr;
          c = c * cr - s * sr;
          s = t;
          A += da;
          B += db;
        }
      za[i] = a[i];
      zb[i] = b[i];
    }
    ph = (ph + dp * CT) % 1;
  }
  return o.slice(0, n);
}

// ───── voices: a throat, a mouth of five resonances, breath, and consonants. type: 0 soprano, 1 alto, 2 tenor, 3 bass
const VOWEL = {
    a: [[800, 1150, 2900, 3900, 4950], [760, 1150, 2800, 3500, 4950], [650, 1080, 2650, 2900, 3250], [600, 1040, 2250, 2450, 2750]],
    e: [[400, 2000, 2800, 3600, 4950], [400, 1700, 2700, 3300, 4950], [400, 1700, 2600, 3200, 3580], [400, 1620, 2400, 2800, 3100]],
    i: [[290, 2140, 2950, 3900, 4950], [330, 1950, 2700, 3700, 4950], [290, 1870, 2800, 3250, 3540], [250, 1750, 2600, 3050, 3340]],
    o: [[450, 800, 2830, 3800, 4950], [450, 800, 2830, 3500, 4950], [400, 800, 2600, 2800, 3000], [400, 750, 2400, 2600, 2900]],
    u: [[325, 700, 2700, 3800, 4950], [325, 700, 2530, 3500, 4950], [350, 600, 2700, 2900, 3300], [350, 600, 2400, 2675, 2950]],
  },
  WIDE = [80, 95, 125, 150, 200];
// each letter: the vowel its mouth is nearest to, how that vowel's resonances shift, voice, breath, hiss, hiss Hz, hiss width, nose
const MOUTH = {
  a: ['a'],
  e: ['e'],
  i: ['i'],
  o: ['o'],
  u: ['u'],
  '@': ['a', [0.72, 1.12]],
  m: ['u', [0.8, 1.45], 0.5, 1, 0, 0, 0, 1],
  n: ['u', [0.8, 2.2], 0.5, 1, 0, 0, 0, 0.9],
  g: ['u', [1, 1.6], 0.12, 1, 0.25, 1700, 1.6],
  d: ['i', [1, 0.85], 0.12, 1, 0.3, 3800, 1],
  b: ['u', [], 0.1, 1, 0.2, 700, 0.8],
  l: ['u', [1, 1.7], 0.7],
  r: ['u', [1, 1.9, 0.62], 0.62],
  w: ['u', [0.9], 0.6],
  y: ['i', [], 0.7],
  v: ['u', [1, 1.7], 0.5, 1, 0.1, 4200, 0.7],
  z: ['i', [1, 0.8], 0.4, 1, 0.3, 5600, 1.4],
  s: ['i', [1, 0.8], 0, 0, 0.5, 5900, 1.5],
  x: ['i', [], 0, 0, 0.6, 2900, 1.5],
  f: ['u', [], 0, 0, 0.2, 5000, 0.5],
  h: ['a', [], 0.1, 5],
  t: ['i', [], 0, 0, 0.6, 4300, 1],
  k: ['e', [], 0, 0, 0.6, 1900, 1.5],
  p: ['u', [], 0, 0, 0.4, 900, 0.7],
};
const mouthOf = (c, type) => {
  const [v, k = [], av = 1, ah = 1, af = 0, fc = 5000, fq = 1, z = 0] = MOUTH[c] || ['a', [], 0, 0];
  return { f: VOWEL[v][type].map((f, i) => f * (k[i] || 1)), b: WIDE.map(b => b * (z > 0 ? 1.8 : 1)), av, ah, af, fc: fc || 5000, fq: fq || 1, z };
};
const isVowel = c => !!c && 'aeiou@'.includes(c);
const VOX = { type: 0, size: 1, vib: 0.22, vrate: 5.5, effort: 0.5, breath: 0.07, glide: 0.09, tune: 0.06, scoop: 0, soft: 0.5, rough: 0, vow: 'a', bend: null }; // size over 1 is a smaller mouth
// the mouth over time, from the words under the notes
function mouths(l, o) {
  const v = [],
    stop = c => 'tkpdgb'.includes(c);
  let last = o.vow[0];
  l.forEach((n, i) => {
    const w = n.w || (i === 0 || !n.slur ? o.vow[i % o.vow.length] : '');
    if (!w) return;
    let p = 0,
      lead = 0;
    while (p < w.length && !isVowel(w[p])) p++;
    for (let j = 0; j < p; j++) lead += stop(w[j]) ? 0.055 : 0.075;
    let t = max(0, n.t - lead * 0.7);
    for (let j = 0; j < p; j++) {
      const q = mouthOf(w[j], o.type);
      if (stop(w[j])) {
        v.push([t, { ...q, av: q.av * 0.4, af: 0, ah: 0 }, 0.008], [t + 0.035, q, 0.003]);
        t += 0.055;
      } else {
        v.push([t, q, 0.016]);
        t += 0.075;
      }
    }
    let e = p;
    while (e < w.length && isVowel(w[e])) e++;
    const nv = max(1, e - p);
    for (let j = 0; j < nv; j++) {
      const c = p < w.length && isVowel(w[p + j]) ? w[p + j] : last;
      v.push([j ? n.t + n.d * (j / nv) : t, mouthOf(c, o.type), j ? 0.07 : 0.022]);
      last = c;
    }
    let at = n.t + n.d - 0.07 * (w.length - e);
    for (let j = e; j < w.length; j++, at += 0.07) v.push([max(t, at), mouthOf(w[j], o.type), 0.02]);
  });
  return v.length ? v : [[0, mouthOf(o.vow[0], o.type), 0.02]];
}
// l: a line (score, held). o: a throat (VOX). loud and rough: over time
export function sing(l, o, tail = 0.5, loud = null, rough = null) {
  o = { ...VOX, ...o };
  const dur = endOf(l) + tail,
    steps = Math.trunc(N(dur) / CT) + 2,
    P = pitch(l, dur, o.glide, o.vib, o.vrate, o.tune, 0.3, o.scoop),
    hz = i => m2f(P[min(i, P.length - 1)]),
    dt = CT / SR,
    ms = mouths(l, o),
    M = [],
    G = new Float64Array(steps),
    V = new Float64Array(steps);
  if (o.bend) for (let i = 0; i < P.length; i++) P[i] += o.bend(i * dt);
  const sh = new Drift(6),
    ef = new Drift(0.8),
    wide = rr(0.96, 1.04) * o.size;
  let c = { ...ms[0][1], f: ms[0][1].f.slice(), b: ms[0][1].b.slice() },
    q = 0,
    k = 0,
    g = 0;
  for (let i = 0; i < steps; i++) {
    const t = i * dt;
    while (q + 1 < ms.length && t >= ms[q + 1][0]) q++;
    const m = ms[q][1],
      a = 1 - exp(-dt / ms[q][2]);
    for (let j = 0; j < 5; j++) {
      c.f[j] += (m.f[j] - c.f[j]) * a;
      c.b[j] += (m.b[j] - c.b[j]) * a;
    }
    for (const w of ['av', 'ah', 'af', 'z']) c[w] += (m[w] - c[w]) * a;
    c.fc = m.fc;
    c.fq = m.fq;
    M.push({ ...c, f: c.f.slice(), b: c.b.slice() });
    while (k + 1 < l.length && t >= l[k + 1].t) k++;
    const n = l[k],
      into = t - n.t,
      left = n.t + n.d - t,
      nx = k + 1 < l.length && l[k + 1].t - (n.t + n.d) < 0.03,
      tg = n.v * (into < 0 ? ss(-0.1, 0, into) : 1) * (nx ? 1 : ss(-0.03, 0.12 + 0.18 * o.soft, left)) * (0.84 + 0.16 * sin(PI * clamp(into / max(0.1, n.d), 0, 1)));
    g += (tg - g) * (1 - exp(-dt / (tg > g ? lerp(0.018, 0.1, o.soft) : 0.05)));
    G[i] = max(0, g * (1 + 0.035 * sh.t()) * (loud ? loud(t) : 1));
    V[i] = clamp(o.effort * (0.55 + 0.75 * G[i]) + 0.04 * ef.t(), 0.02, 1.3);
  }
  const y = harmonics(
    dur,
    hz,
    (i, f0, H, A, B) => {
      i = min(i, steps - 1);
      const m = M[i],
        g = G[i] * m.av,
        e = V[i];
      if (g < 1e-5) return;
      const ft = 700 + 5200 * e * e,
        f1 = max(m.f[0] * wide, f0 * 1.04),
        lift = 1 + (1 - min(1, e)) * 1.2;
      let pw = 0; // a singer leans back on the vowels that ring
      for (let h = 0; h < H; h++) {
        const f = f0 * (h + 1);
        let tr = 1,
          ti = 0;
        for (let j = 0; j < 5; j++) {
          const fj = j ? m.f[j] * wide : f1,
            x = fj * fj - f * f,
            z = f * m.b[j] * (1 + f0 / 900),
            u = (fj * fj) / (x * x + z * z),
            r = (tr * x + ti * z) * u;
          ti = (ti * x - tr * z) * u;
          tr = r;
        }
        if (m.z > 0.01) {
          const nf = 850 * wide,
            d = abs(f - nf) / (nf * 0.35),
            u = lerp(1, min(1, d) * (f > 1200 ? 0.35 : 1), m.z);
          tr *= u;
          ti *= u;
        }
        const src = ((h ? 1 : lift) / (h + 1) / sqrt(1 + (f / ft) ** 2)) * (1 + (f / 5000) ** 2 * 0.4);
        A[h] = tr * src * g;
        B[h] = ti * src * g;
        pw += (tr * tr + ti * ti) * src * src;
      }
      const even = pow(pw + 1e-4, -0.3) * 1.15;
      for (let h = 0; h < H; h++) {
        A[h] *= even;
        B[h] *= even;
      }
    },
    10500,
    80,
  );
  // breath and hiss, let through by the same mouth, stronger while the throat is open
  const s1 = new SVF(),
    s2 = new SVF(),
    s3 = new SVF(),
    hs = new SVF();
  let ph = 0,
    m = M[0],
    ga = 0,
    gf = 0;
  for (let i = 0; i < y.length; i++) {
    const c = Math.trunc(i / CT),
      u = min(c, steps - 1);
    if (!(i % CT)) {
      m = M[u];
      ga = m.ah * G[u] * o.breath * (1.3 - min(1, V[u])) * 1.6;
      gf = m.af * G[u] * 0.5;
    }
    if (ga + gf < 1e-6) continue;
    ph += hz(c) / SR;
    const w = wn();
    if (ga > 1e-6) {
      s1.t(w, m.f[0] * wide, 3);
      s2.t(w, m.f[1] * wide, 6);
      s3.t(w, m.f[2] * wide, 5);
      y[i] += (s1.bp * 0.5 + s2.bp * 0.8 + s3.bp * 0.7 + w * 0.06) * ga * (0.55 + 0.45 * cos(TAU * ph));
    }
    if (gf > 1e-6) {
      hs.t(w, m.fc, m.fq);
      y[i] += hs.bp * gf;
    }
  }
  if (rough || o.rough > 0) {
    let p = 0,
      p2 = rn(),
      r = o.rough,
      gk = 30;
    const dr = new Drift(9),
      dg = new Drift(3);
    for (let i = 0; i < y.length; i++) {
      if (!(i % CT)) {
        if (rough) r = rough(i / SR);
        r = clamp(r * (1 + 0.3 * dr.t()), 0, 1.1);
        gk = 26 + 7 * dg.t();
      }
      p += (hz(Math.trunc(i / CT)) * 0.5) / SR;
      p2 += gk / SR;
      y[i] *= 1 - r * (0.62 * (0.5 + 0.5 * cos(TAU * p)) + 0.38 * (0.5 + 0.5 * sin(TAU * p2)));
    }
  }
  return y;
}
const breath = (dur, g, size, at, env) => {
  const o = buf(dur),
    [a, b, c] = [new SVF(), new SVF(), new SVF()];
  for (let i = 0; i < o.length; i++) {
    const x = i / SR / dur,
      w = wn(),
      [f1, f2, f3, q1, q2, q3, g1, g3, dry] = at;
    if (!(i & 7)) {
      a.x = (f1[0] + f1[1] * x) * size;
      b.x = (f2[0] + f2[1] * x) * size;
      c.x = (f3[0] + f3[1] * x) * size;
    }
    a.t(w, a.x, q1);
    b.t(w, b.x, q2);
    c.t(w, c.x, q3);
    o[i] = (a.bp * g1 + b.bp + c.bp * g3 + w * dry) * env(x) * g;
  }
  return o;
};
export const inhale = (dur, g = 1, size = 1) => breath(dur, g, size, [[560, 260], [1500, 500], [3000, 600], 2.5, 4, 3, 0.5, 0.8, 0.05], x => pow(ss(0, 0.75, x), 1.4) * (1 - ss(0.82, 1, x))),
  exhale = (dur, g = 1, size = 1) => breath(dur, g, size, [[640, -200], [1350, -350], [2600, -400], 2.2, 3.5, 2.5, 0.8, 0.45, 0.04], x => ss(0, 0.12, x) * pow(1 - x, 1.3));

// ───── water, silt, cloth
export function drip(f, d = 0.05, rise = 0.5) {
  const o = buf(d * 3);
  let p = 0;
  for (let i = 0; i < o.length; i++) {
    const t = i / SR;
    p += (f * (1 + (rise * t) / d)) / SR;
    o[i] = sin(TAU * p) * ss(0, 0.0015, t) * exp((-3.2 * t) / d);
  }
  return o;
}
export const bubbles = (dur, n, f0, f1, dens, up = 1.1) => {
  const o = heap(dur + 0.15, n, () => {
    const t = when(dens),
      f = lr(f0, f1),
      g = pow(rn(), 1.7) * 0.9 + 0.1,
      k = up * rr(0.4, 1.3);
    return [drip(f, rr(0.01, 0.045) * sqrt(700 / f), k), g, t * dur];
  });
  return addb(o, new Float32Array(N(dur + 0.15)));
};
// fine wet grains sliding over each other
export function silt(dur, env, fc, fine = 1) {
  const o = buf(dur),
    a = new SVF(),
    b = new SVF();
  let e = 0,
    c = 1000,
    g = 0,
    z = 0;
  for (let i = 0; i < o.length; i++) {
    if (!(i & 15)) {
      e = env(i / SR);
      c = fc(i / SR);
    }
    if (rn() < 0.004 * fine + 0.012 * e) g = rr(0.2, 1);
    g *= 0.9965;
    z += (g - z) * 0.08;
    const w = wn();
    a.t(w, c, 0.9);
    b.t(w, c * 2.7, 1.2);
    o[i] = (a.bp * 0.8 + b.bp * 0.35) * e * (0.35 + 1.1 * z);
  }
  return o;
}
export function cloth(dur, env, wet = 0.3) {
  const o = buf(dur),
    a = new SVF(),
    b = new SVF();
  let e = 0,
    g = 0,
    z = 0,
    u = 0;
  for (let i = 0; i < o.length; i++) {
    if (!(i & 15)) e = env(i / SR);
    if (rn() < 0.0022) g = rn();
    z += (g - z) * 0.012;
    if (!(i & 3)) u = z;
    const w = wn();
    a.t(w, 420 + 900 * u, 0.8);
    b.t(w, 1700 + 1900 * u, 0.9);
    o[i] = (a.bp * (0.7 + wet) + b.bp * 0.5 * (1 - wet * 0.6)) * e * (0.3 + z);
  }
  return o;
}
export const tick = (f, d = 0.02) => nz(d * 2, dec(d, 0.0003), K(f), 1),
  whoosh = (dur, top, low, peakAt = 0.55, q = 1.3, sharp = 2) => nz(dur, hump(peakAt, dur, sharp), t => low + (top - low) * exp(-(((t / dur - peakAt) * 3.3) ** 2)), q);
// a cracked bell: its lip buzzes against itself
export function cracked(f, d, hard, rat) {
  const b = bell(f, d, hard, 0.0032, 1.3),
    m = matter('iron', 2.2),
    r = bank(blow(0.0004, 0.5), m, 1);
  for (let i = 0; i < r.length; i++) r[i] *= 0.5 + 0.5 * (sin((TAU * 43 * i) / SR) > 0.2);
  return addb(b, norm(r, peak(b)), rat);
}
export function thump(f, d, dirt = 0) {
  let b = drive(tone(d * 1.3, dec(d, 0.0015), t => f * (1 + 1.6 * exp(-t * 38)), 0.3, 0.12), 2.4, 0.25);
  if (dirt > 0) {
    b = addb(b, nz(d * 0.8, dec(d * 0.45, 0.001), K(f * 4.2), 1.1), dirt * 0.8);
    b = addb(b, nz(d * 0.5, dec(d * 0.25, 0.001), K(f * 9), 0.8), dirt * 0.3);
  }
  return b;
}

// ───── creatures
// anything can be made to speak: a creak, a roar, a rope through a moving mouth
export function mouthed(x, vow, type = 3, size = 1, q = 1, dry = 0.15) {
  const o = new Float32Array(x.length),
    s = [0, 1, 2, 3].map(() => new SVF()),
    k = max(1, vow.length - 1),
    ff = [],
    bb = [];
  for (let i = 0; i < x.length; i++) {
    if (!(i % CT)) {
      const u = (i / x.length) * k,
        a = min(vow.length - 1, Math.trunc(u)),
        A = mouthOf(vow[a], type),
        B = mouthOf(vow[min(vow.length - 1, a + 1)], type);
      for (let j = 0; j < 4; j++) {
        ff[j] = lerp(A.f[j], B.f[j], ss(0, 1, u - a)) * size;
        bb[j] = (ff[j] / (A.b[j] * 1.4)) * q;
      }
    }
    let y = 0;
    for (let j = 0; j < 4; j++) {
      s[j].t(x[i], ff[j], bb[j]);
      y += s[j].bp * [1, 0.9, 0.55, 0.35][j];
    }
    o[i] = y + x[i] * dry;
  }
  return o;
}
// c: { d seconds, m note, vow, bend in semitones over time, loud, rough, type, size, eff, breath, wet: how much water is in the throat, vib, tune }
export const CRY = { d: 1, m: 48, vow: 'a', bend: null, loud: null, rough: null, type: 3, size: 1, eff: 0.8, breath: 0.2, wet: 0, vib: 0, tune: 0.12 };
export function cry(c) {
  c = { ...CRY, ...c };
  let x = sing(held(c.m, 0, c.d, 0.95, c.vow), { type: c.type, size: c.size, effort: c.eff, breath: c.breath, vib: c.vib, tune: c.tune, soft: 0.25, bend: c.bend }, 0.12, c.loud, c.rough);
  if (c.wet > 0) {
    let g = 0,
      z = 0;
    for (let i = 0; i < x.length; i++) {
      if (rn() < 26 / SR) g = 1;
      g *= 0.9992;
      z += (g - z) * 0.004;
      x[i] *= 1 - c.wet * min(1, z * 1.6);
    }
    const b = mouthed(bubbles(c.d, Math.trunc(c.d * 60 * c.wet), 240, 1300, K(1)), c.vow, c.type, c.size);
    if (c.loud) for (let i = 0; i < b.length; i++) b[i] *= c.loud(i / SR);
    x = addb(x, norm(b, peak(x)), 0.5 * c.wet);
  }
  return norm(x);
}
// many throats in one chest: the same cry at several pitches
export function throats(c, at, spread = 0.35, loose = 0.02) {
  c = { ...CRY, ...c };
  const s = new St(),
    n = at.length;
  at.forEach((a, i) => {
    const q = { ...c, m: c.m + a, size: c.size * rr(0.96, 1.05), d: c.d * rr(0.95, 1.03) },
      w = rr(0, loose);
    s.put(cry(q), 1 / sqrt(n), w, n > 1 ? ((i / (n - 1)) * 2 - 1) * spread : 0);
  });
  return s;
}
export const one = s => norm(s.mono());

// ───── put together from the above
export const rev = b => b.slice().reverse(),
  links = (d, n, dens, s0 = 0.22, s1 = 0.6) => hpf(rattle('iron', d, n, s0, s1, dens, 0.00022), 500), // a chain
  squelch = (d, n, f0 = 260, f1 = 1100) => {
    const g = grains(d, n * 2, 350, 1700, 4, mid(), 0.005, 0.02);
    return addb(bubbles(d, n, f0, f1, mid(), 0.8), g, 0.7);
  },
  clang = (f0, n, d, hard = 0.00025, tilt = 5200, low = 0) => {
    const m = plateM(f0, n, 1.7, d, tilt).map(([f, t, a]) => [f, t, f < low ? a * pow(f / low, 1.6) : a]);
    return bank(blow(hard, 0.4), m, d * 1.1);
  },
  strain = (d, size, r0, r1, p = 0.7, chaos = 0.1) => creak(d, size, sweep(r0, r1, d), hump(p, d), chaos),
  within = (x, f, d, g = 0.5) => addb(norm(x), norm(bank(x, bellM(f, d, 0.8), x.length / SR + d * 0.6)), g), // a voice inside a bell
  slosh = d => addb(nz(d, hump(0.3, d, 1.2), t => 380 + 300 * sin((t * 7) / d), 1.6, 'lp'), bubbles(d, Math.trunc(d * 40), 260, 1200, mid()), 0.5);

// ───── finishing
// a phone cannot move the air of a deep note, but the ear fills in a missing bottom from its overtones: so make those
function small(x, amt) {
  const a = new OP(130),
    b = new OP(130),
    c = new OP(170),
    d = new OP(900),
    e = new OP(1400),
    L = x.map(v => b.lp(a.lp(v))),
    pk = max(1e-6, peak(L));
  return x.map((v, i) => {
    const u = L[i] / pk,
      h = e.lp(d.lp(c.hp(tanh(u * 5) + 0.55 * abs(u))));
    return v - L[i] * 0.4 * amt + h * pk * 1.1 * min(1, abs(u) * 6) * amt;
  });
}
// layers of one sound: each is brought to the same peak first, so the numbers mean what they say.
// lay([sound, gain, seconds in, left to right]…). One that is a St keeps its own places
export function lay(...parts) {
  let b = new Float32Array(0);
  const s = new St();
  let wide = false;
  for (const [x, g = 1, at = 0, pan] of parts) {
    if (x instanceof St) {
      s.put(norm(x), g, at);
      wide = true;
    } else if (!x.length) continue;
    else if (pan === undefined) b = addb(b, norm(x), g, at);
    else {
      s.put(norm(x), g, at, pan);
      wide = true;
    }
  }
  if (!wide) return b;
  if (b.length) s.put(b, 0.7071);
  return s;
}
// a touch of nearness, and out. The echo of the place is added by the game
export function done(x, near = 0.1, lowfix = 0.8, place = 'room') {
  let s = x instanceof St ? x : st(norm(x));
  if (near > 0) s = verb(s, place, near);
  if (lowfix > 0) {
    s.l = small(s.l, lowfix);
    s.r = small(s.r, lowfix);
  }
  return hpf(s, 30).mono();
}
