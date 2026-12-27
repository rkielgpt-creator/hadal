// ───────────────────────── instruments, a hall, and a way to write notes down ─────────────────────────
// A cell is a stereo piece of a few bars with its own ringing tail. The game lays cells end to end on a clock (src/audio/score.js), so the
// music starts PRE seconds into the file and everything after `len` rings on under the next one.
import { SR, rng, make, filt, lp, hp, bp, noise, throat, vow, VOW, line, wander, strike, thump } from './dsp.mjs';
const TAU = Math.PI * 2;
export const PRE = 0.14;
const STEP = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
// 'eb4' → Hz
export const hz = n => {
  const m = /^([a-g])(b|#)?(-?\d)$/.exec(n);
  if (!m) throw Error('No such note: ' + n);
  return 440 * 2 ** ((STEP[m[1]] + (m[2] === 'b' ? -1 : m[2] ? 1 : 0) + (+m[3] + 1) * 12 - 69) / 12);
};
// 'd4:3 -:2 f4+a4:2' → [[beat, beats, [notes]], …]
export const notes = (s, at = 0) => {
  const l = [];
  for (const w of s.trim().split(/\s+/)) {
    if (w === '|') continue;
    const [n, d] = w.split(':');
    if (n !== '-') l.push([at, +d, n.split('+')]);
    at += +d;
  }
  return l;
};
export const beats = s => s.trim().split(/\s+/).reduce((a, w) => a + (w === '|' ? 0 : +w.split(':')[1]), 0);

// a wave with only as many harmonics as fit, read from a table
const T = 2048,
  tables = new Map();
function table(f, tilt, odd) {
  const n = Math.max(1, Math.min(60, Math.floor(11000 / f))),
    k = n + '/' + tilt + '/' + odd;
  if (!tables.has(k)) {
    const w = new Float32Array(T + 1);
    for (let h = 1; h <= n; h++) {
      const a = Math.pow(h, -tilt) * (h % 2 || !odd ? 1 : 1 - odd);
      for (let i = 0; i <= T; i++) w[i] += a * Math.sin((TAU * h * i) / T + h * h * 0.7);
    }
    tables.set(k, w);
  }
  return tables.get(k);
}
export const PLAY = {
  // a gut string plucked and left to ring
  pluck(f, s, r, o) {
    const n = Math.round(Math.min(s + 1.6, o.ring || 3.2) * SR),
      x = new Float32Array(n),
      p = SR / f - 0.5,
      L = Math.floor(p),
      q = p - L,
      d = new Float32Array(L + 2),
      e = lp(noise((L + 2) / SR, r), 900 + 3800 * (o.v || 0.7), 0.5);
    for (let i = 0; i < d.length; i++) d[i] = e[i] - 0.9 * (e[(i + Math.round(L * 0.82)) % (L + 2)] || 0);
    let i = 0;
    const damp = Math.pow(0.001, 1 / (f * (o.t60 || 2.6)));
    for (let k = 0; k < n; k++) {
      const a = d[i],
        b = d[(i + 1) % (L + 1)],
        c = d[(i + 2) % (L + 1)];
      x[k] = a * 1.6;
      d[i] = damp * (0.5 * (a * (1 - q) + b * q) + 0.5 * (b * (1 - q) + c * q));
      i = (i + 1) % (L + 1);
    }
    return x;
  },
  // three bows that lean on each other
  bow(f, s, r, o) {
    const n = Math.round((s + 0.5) * SR),
      x = new Float32Array(n),
      w = table(f, o.tilt || 1.25, 0),
      a = o.a || 0.16,
      vib = wander(r, 0.7),
      rate = r.in(4.6, 5.4);
    for (let v = 0; v < 3; v++) {
      let p = r() * T;
      const det = 1 + (v - 1) * 0.0032 * r.wob(0.3);
      for (let i = 0; i < n; i++) {
        const t = i / SR,
          e = Math.min(1, t / a) * (t > s ? Math.max(0, 1 - (t - s) / 0.45) : 1);
        p += ((f * det * (1 + 0.0032 * Math.min(1, t) * Math.sin(TAU * rate * t + v))) / SR) * T;
        if (p >= T) p -= T;
        const j = p | 0;
        x[i] += (w[j] + (w[j + 1] - w[j]) * (p - j)) * e * (1 + 0.18 * vib(t + v * 3)) * 0.3;
      }
    }
    if (o.trem) for (let i = 0; i < n; i++) x[i] *= 0.45 + 0.55 * Math.abs(Math.sin((Math.PI * o.trem * i) / SR));
    return lp(x, t => (o.cut || 2200) * (0.45 + 0.55 * Math.min(1, t / (a * 2))), 0.6);
  },
  // a reed cut from a kelp stalk: nasal, breathy, a little late to speak
  reed(f, s, r, o) {
    const n = Math.round((s + 0.14) * SR),
      x = new Float32Array(n),
      w = table(f, 0.85, 0.72);
    let p = 0;
    const b = bp(noise(n / SR, r), f * 2, 2),
      rate = r.in(5, 5.7);
    for (let i = 0; i < n; i++) {
      const t = i / SR,
        e = Math.min(1, t / 0.05) ** 1.5 * (t > s - 0.04 ? Math.max(0, 1 - (t - s + 0.04) / 0.16) : 1) * (0.82 + 0.18 * Math.min(1, t * 2));
      p += ((f * (1 - 0.028 * Math.exp(-t / 0.03) + 0.0065 * Math.min(1, Math.max(0, t - 0.25) * 2) * Math.sin(TAU * rate * t))) / SR) * T;
      if (p >= T) p -= T;
      const j = p | 0;
      x[i] = ((w[j] + (w[j + 1] - w[j]) * (p - j)) * 0.42 + b[i] * 0.35) * e;
    }
    return filt(filt(lp(x, 4200, 0.6), 'peak', 1250, 1.2, 7), 'hp', 180, 0.7);
  },
  // drowned singers, on a vowel
  sing(f, s, r, o) {
    const d = make(s + 0.4);
    for (let v = 0; v < (o.voices || 2); v++) {
      const y = throat(s + 0.35, r, { f0: t => f * (1 + (v ? 0.004 : -0.003)) * (1 - 0.03 * Math.exp(-t / 0.05)), form: t => vow(o.from || 'oo', o.to || 'ah', Math.min(1, t / (s * 0.6))), env: line([0, 0], [Math.min(0.22, s * 0.3), 1], [s, 0.85], [s + 0.3, 0]), vib: 0.009, breath: 0.22, tilt: 0.8, n: Math.min(26, Math.floor(6500 / f)) });
      for (let i = 0; i < y.length; i++) d[i] += y[i] * 0.8;
    }
    return d;
  },
  glass: (f, s, r) => strike('glass', f, r, { sec: 3, ring: 3.2, ms: 2.4, tilt: 1.2 }),
  bell: (f, s, r) => lp(strike('bell', f, r, { sec: 4, ring: 0.8, ms: 1.4 }), 3600),
  // brass, or what is left of it: opens as it is blown harder, and splits a little at the top
  horn(f, s, r, o) {
    const n = Math.round((s + 0.25) * SR),
      x = new Float32Array(n),
      w = table(f, 0.7, 0),
      a = o.a || 0.07,
      env = t => Math.min(1, t / a) * (0.72 + 0.28 * Math.exp(-t * 2.2) + (o.swell || 0) * Math.min(1, t / s)) * (t > s ? Math.max(0, 1 - (t - s) / 0.22) : 1),
      wob = wander(r, 3);
    for (let v = 0; v < 2; v++) {
      let p = r() * T;
      for (let i = 0; i < n; i++) {
        const t = i / SR;
        p += ((f * (1 + (v ? 0.0024 : -0.002) - 0.02 * Math.exp(-t / 0.025) + 0.0016 * wob(t + v * 5))) / SR) * T;
        if (p >= T) p -= T;
        const j = p | 0;
        x[i] += (w[j] + (w[j + 1] - w[j]) * (p - j)) * 0.4;
      }
    }
    const y = lp(lp(x, t => Math.min(5200, 180 + f * 1.2 + (o.cut || 1900) * env(t) ** 1.6), 0.8), 5200, 0.5);
    for (let i = 0; i < n; i++) y[i] = Math.tanh(y[i] * 1.5) * env(i / SR) * 0.75;
    return hp(y, 45);
  },
  // a bar of iron struck with iron
  anvil: (f, s, r, o) => lp(strike('beam', f, r, { sec: 1.6, ring: o.ring || 0.55, ms: 0.6, tilt: 0.8 }), 6000),
  drum: (f, s, r) => { const x = thump(1.2, f * 1.7, f, 0.9, 0.03), n = lp(noise(0.05, r), 1200); for (let i = 0; i < n.length; i++) x[i] += n[i] * 0.5 * (1 - i / n.length); return x; },
};

// one piece: o.bpm in the smallest beat, o.beats long; parts: [{ on, pan, v, send, notes, …what the instrument takes }]
export function piece(name, o) {
  const per = 60 / o.bpm,
    len = o.beats * per,
    n = Math.round((PRE + len + (o.tail || 3)) * SR),
    out = [new Float32Array(n), new Float32Array(n)],
    wet = [new Float32Array(n), new Float32Array(n)],
    r = rng(name);
  for (const p of o.parts) {
    const l = typeof p.notes === 'string' ? notes(p.notes) : p.notes;
    for (const [b, d, N, v = 1] of l) {
      // a hand is never exactly on the beat, and leans on the first of the bar
      const at = Math.round((PRE + b * per + (p.loose === undefined ? 0.006 : p.loose) * (r() * 2 - 1)) * SR),
        lean = (o.bar && b % o.bar < 0.01 ? 1.12 : 1) * v * r.wob(0.1);
      N.forEach((q, i) => {
        const x = PLAY[p.on](hz(q), d * per * (p.legato || 0.96), r, p),
          pan = Math.max(-1, Math.min(1, (p.pan || 0) + (i - (N.length - 1) / 2) * 0.18)),
          a = Math.cos(((pan + 1) * Math.PI) / 4) * p.v * lean,
          c = Math.sin(((pan + 1) * Math.PI) / 4) * p.v * lean,
          s = p.send === undefined ? 0.4 : p.send,
          k0 = Math.round((p.strum || 0) * i * SR);
        for (let k = 0; k < x.length && at + k + k0 < n; k++) {
          const j = at + k + k0;
          if (j < 0) continue;
          out[0][j] += x[k] * a;
          out[1][j] += x[k] * c;
          wet[0][j] += x[k] * a * s;
          wet[1][j] += x[k] * c * s;
        }
      });
    }
  }
  hall(wet, out, o.hall || 2.6, r);
  for (const c of out) {
    hp(c, 32);
    const f = Math.round(1.2 * SR);
    for (let i = 0; i < f; i++) c[n - 1 - i] *= Math.sin(((Math.PI / 2) * i) / f) ** 2;
  }
  return { x: out, len, beats: o.beats, bpm: o.bpm };
}
// eight long delays that feed each other, darker each time round
function hall(w, out, t60, r) {
  const N = 8,
    D = [1423, 1777, 2137, 2473, 2879, 3271, 3697, 4159].map(d => Math.round(d * r.wob(0.01))),
    L = D.map(d => new Float32Array(d)),
    P = new Int32Array(N),
    S = new Float32Array(N),
    G = D.map(d => Math.pow(10, (-3 * d) / (t60 * SR))),
    v = new Float32Array(N);
  for (let i = 0; i < w[0].length; i++) {
    let m = 0;
    for (let j = 0; j < N; j++) m += v[j] = L[j][P[j]];
    m *= 2 / N;
    let a = 0,
      b = 0;
    for (let j = 0; j < N; j++) {
      const y = w[j & 1][i] + (v[j] - m) * G[j];
      S[j] += (y - S[j]) * 0.42;
      L[j][P[j]] = S[j];
      if (++P[j] >= D[j]) P[j] = 0;
      if (j & 1) b += j & 2 ? -v[j] : v[j];
      else a += j & 2 ? -v[j] : v[j];
    }
    out[0][i] += a * 0.45;
    out[1][i] += b * 0.45;
  }
}
