// ───────────────────────── how places answer: what a clap would leave hanging in the air of a room ─────────────────────────
// The first echoes are worked out one by one, from how far off each wall, floor and roof is and what it is made of. After that they are
// too many to tell apart, and are a blur that dies at its own pace in the lows and the highs. The clap itself is left out: the game plays that.
import { SR, lp, hp, make, add, ring, tap } from './dsp.mjs';

// what is left of a sound that has met it once: below 180 Hz, to 700, to 2800, above
export const WALL = {
  stone: [0.96, 0.95, 0.92, 0.8],
  brick: [0.95, 0.9, 0.84, 0.66],
  plank: [0.8, 0.9, 0.86, 0.68],
  iron: [0.97, 0.96, 0.95, 0.88],
  bone: [0.93, 0.92, 0.9, 0.74],
  water: [0.98, 0.97, 0.96, 0.9],
  sand: [0.88, 0.62, 0.42, 0.22],
  moss: [0.86, 0.55, 0.32, 0.14],
  weed: [0.84, 0.5, 0.26, 0.1],
  gaps: [0.5, 0.48, 0.44, 0.34], // a row of posts: half of it goes through
  open: [0, 0, 0, 0],
};
const CUT = [180, 700, 2800],
  AIR = [0.0002, 0.0006, 0.002, 0.012], // lost on the way, per metre
  TILT = [1.5, 1.35, 1, 0.42]; // an ear expects a place to be darker than what is said in it

// one band out of four that add up to the whole
const band = (x, b) => {
  for (let k = b; k < CUT.length; k++) x = lp(lp(x, CUT[k]), CUT[k]);
  for (let k = 0; k < b; k++) x = hp(hp(x, CUT[k]), CUT[k]);
  return x;
};
// o: sec    how long it is
//    box    [wide, long, high] in metres, wall: what [left, right, behind, ahead, floor, roof] are made of
//    ear    where in the box it is heard, as parts of it; from: where it is made, metres [right, ahead] of that
//    early  how long echoes are told apart, in seconds; rough: how uneven the walls are, 0..1
//    t60    seconds to nothing in the four bands; late: how loud the blur is beside the first echoes, from60: seconds until it is there
//    tilt   how much of each band there is
//    tones  what the place hums at by itself: [[Hz, how much, seconds]], hum: how much of the whole that is
//    far    walls a long way off: [[seconds later, how loud, how dull (Hz)]]
export function hall(r, o) {
  const [W, L, H] = o.box,
    [ew, el, eh] = o.ear || [0.45, 0.4, 0],
    e = [W * ew, L * el, eh ? H * eh : Math.min(1.7, H * 0.5)],
    s = [Math.min(W * 0.92, e[0] + (o.from || [0.9, 1.6])[0]), Math.min(L * 0.92, e[1] + (o.from || [0.9, 1.6])[1]), Math.min(H * 0.8, 1.1)],
    B = o.wall.map(w => WALL[w]),
    rough = o.rough === undefined ? 0.4 : o.rough,
    end = o.early || 0.08,
    N = [W, L, H].map(d => Math.min(24, Math.ceil((end * 343) / (2 * d)) + 1)),
    side = [0, 1].map(() => CUT.concat(0).map(() => make(o.sec))),
    put = (b, c, t, a) => {
      const x = side[c][b],
        i = t * SR,
        k = Math.floor(i),
        u = i - k;
      if (k < 1 || k + 2 >= x.length) return;
      x[k] += a * (1 - u);
      x[k + 1] += a * u;
    },
    direct = Math.hypot(s[0] - e[0], s[1] - e[1], s[2] - e[2]);
  for (let i = -N[0]; i <= N[0]; i++)
    for (let p = 0; p < 2; p++)
      for (let j = -N[1]; j <= N[1]; j++)
        for (let q = 0; q < 2; q++)
          for (let k = -N[2]; k <= N[2]; k++)
            for (let m = 0; m < 2; m++) {
              const n = [Math.abs(i - p), Math.abs(i), Math.abs(j - q), Math.abs(j), Math.abs(k - m), Math.abs(k)],
                order = n.reduce((a, b) => a + b, 0);
              if (!order || n.some((c, w) => c && !B[w][1])) continue;
              const x = (1 - 2 * p) * s[0] + 2 * i * W - e[0],
                y = (1 - 2 * q) * s[1] + 2 * j * L - e[1],
                z = (1 - 2 * m) * s[2] + 2 * k * H - e[2],
                d = Math.hypot(x, y, z) * (1 + rough * 0.05 * (r() - 0.5) * Math.min(3, order)),
                t = d / 343 - direct / 343;
              if (t > end || t < 0.0004) continue;
              const pan = (x / Math.max(0.5, Math.hypot(x, y))) * 0.8, // -1 left
                fade = Math.min(1, (end - t) / (end * 0.4)),
                parts = order > 1 && rough ? 3 : 1;
              for (let c = 0; c < parts; c++) {
                // an uneven wall gives back a small handful and not one
                const late = parts > 1 ? t + (r() - 0.5) * 0.0012 * rough * order : t,
                  g = ((fade / d) * (parts > 1 ? r.in(0.3, 0.75) * (r() < 0.22 * rough ? -1 : 1) : 1)) * direct * Math.min(1, t / 0.011); // the floor just under him colours, and does not answer
                for (let b = 0; b < 4; b++) {
                  let a = g * Math.exp(-AIR[b] * d);
                  for (let w = 0; w < 6; w++) if (n[w]) a *= Math.pow(B[w][b], n[w]);
                  if (Math.abs(a) < 1e-5) continue;
                  put(b, 0, late + Math.max(0, pan) * 0.0004, a * Math.sqrt(0.5 - pan * 0.5 * (b ? 1 : 0.4)));
                  put(b, 1, late + Math.max(0, -pan) * 0.0004, a * Math.sqrt(0.5 + pan * 0.5 * (b ? 1 : 0.4)));
                }
              }
            }
  // what the first echoes hold, so that the blur can be measured against them
  let first = 0;
  for (const c of side) for (const x of c) for (let i = 0; i < x.length; i++) first += x[i] * x[i];
  const from = o.from60 === undefined ? end * 0.35 : o.from60,
    out = side.map((bands, c) => {
      const d = make(o.sec);
      bands.forEach((x, b) => {
        const T = o.t60[b],
          y = make(o.sec);
        let sum = 0;
        for (let i = 0; i < y.length; i++) {
          const t = i / SR,
            a = Math.min(1, t / Math.max(0.002, from)) ** 1.5 * Math.exp((-6.908 * t) / T);
          y[i] = (r() + r() + r() - 1.5) * a;
          sum += y[i] * y[i];
        }
        const g = Math.sqrt(((first / 8 + 1e-9) * (o.late === undefined ? 1 : o.late) * T) / (o.t60[1] * sum)),
          k = (o.tilt || TILT)[b];
        for (let i = 0; i < x.length; i++) x[i] = (x[i] + y[i] * g) * k;
        add(d, band(x, b));
      });
      // hollow wood, a bell, a shaft: what the place would hum by itself
      if (o.tones) {
        const M = o.tones.map(([f, a, t]) => [f * r.wob(0.004), a * (r() < 0.5 ? -1 : 1), t]),
          k = ring(tap(o.sec, 1.2, r, 0.5, 0.003 + c * 0.0006), M),
          sum = x => x.reduce((a, v) => a + v * v, 0);
        add(d, k, 0, Math.sqrt(((o.hum || 0.12) * sum(d)) / sum(k)));
      }
      return d;
    });
  // a wall a long way off
  for (const [t, a, dull] of o.far || [])
    for (let c = 0; c < 2; c++) {
      const q = lp(out[c].slice(0, Math.round(0.09 * SR)), dull);
      add(out[c], q, t * (1 + (c ? 0.004 : 0)), a);
    }
  for (const d of out) {
    hp(d, 45);
    const n = d.length,
      f = Math.round(n * 0.2);
    for (let i = 0; i < f; i++) d[n - 1 - i] *= 0.5 - 0.5 * Math.cos((Math.PI * i) / f);
  }
  return out;
}
