// Her ruff: three layers one above the other, set with an iron into deep figures of eight as in the seventeenth century, and a gill. Outside and at the edge it is starched
// linen, pale and wet; inside every pleat sit the crimson leaves of a gill, row on row, so that whoever looks into the openings looks under the cap of a mushroom.
import { V, clamp, lerp, noise, smooth } from '../../sdf.mjs';
import { strips } from '../../strips.mjs';
import { B, LAY } from './frame.mjs';
const { abs, cos, floor, hypot, min, sin, PI } = Math;

export const fine = p => (hypot(p[0], p[2] - 0.02) > 0.24 ? 1.15 : 0.6);
// one pleat: height, and how far it swings over its neighbours. Drawn with fewer corners at the back, where hair and veil hang over it
const SIX = [[1, 0], [0.55, 0.9], [-0.55, -0.9], [-1, 0], [-0.55, 0.9], [0.55, -0.9]], FOUR = [[1, -0.62], [0.95, 0.7], [-0.95, -0.7], [-1, 0.62]];
const TIERS = [
  { y: 3.83, R: 0.335, r: 0.1, n: 34, h: 0.029, seed: 1 }, { y: 3.745, R: 0.41, r: 0.12, n: 35, h: 0.033, seed: 2 }, { y: 3.66, R: 0.485, r: 0.15, n: 37, h: 0.036, seed: 3 },
];
for (const T of TIERS) {
  // every corner on the way round: [how far round 0..1, height, swing, which pleat]
  T.way = Array.from({ length: T.n }, (_, p) => { const K = abs((p + 0.5) / T.n - 0.5) < 0.29 ? SIX : FOUR; return K.map(([h, s], j) => [(p + j / K.length) / T.n, h, s, p]); }).flat();
  T.way.push([1, T.way[0][1], T.way[0][2], 0]);
  T.along = u => { const c = u * (T.way.length - 1), i = min(floor(c + 1e-6), T.way.length - 2), f = c - i, a = T.way[i], b = T.way[i + 1]; return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f), a[3]]; };
}
// pleats that have torn and hang by a thread: [tier, pleat, how far down]; and the one that somebody has mended
const TORN = [[0, 8, 0.05], [2, 24, 0.075], [2, 25, 0.045], [1, 28, 0.05]], MENDED = [1, 21];
const tier = (T, k) => {
  const at = (u, v) => {
    const [w, h, sw, pl] = T.along(u), q = noise(pl * 2.7, T.seed, 1, 5), o = smooth(0, 0.6, v), a = -PI + w * 2 * PI + ((sw * 0.155 * o + 0.12 * q * v) * 2 * PI) / T.n, front = 0.5 + 0.5 * cos(a), r = lerp(T.r, T.R * (1 + 0.035 * q * v), v);
    let y = T.y + h * T.h * lerp(0.35, 1.05 + 0.18 * q, o) + v * v * (0.075 * front ** 2 - 0.012) - 0.012 * v + 0.006 * noise(a * 2, 1, T.seed, 6) * v;
    for (const [i, p, d] of TORN) if (i === k && p === pl) y -= d * v * v;
    return [sin(a) * r * 0.985, y, cos(a) * r * (cos(a) > 0 ? 1.03 : 0.94)];
  };
  // how deep in a pleat a place lies: crests seen from outside are linen, what they roof over is gill. side 1 is the face that looks down
  const red = (u, v, side) => smooth(0.35, 0.95, (1 + (side ? 1 : -1) * T.along(u)[1]) / 2 + 0.14) * smooth(0.985, 0.88, v) * smooth(0, 0.1, v), wide = T.R - T.r;
  return {
    nu: T.way.length - 1, nv: 1, vs: [0, 1], at, flat: (u, v) => [T.along(u)[0] * 2 * PI * T.R * 2.2, v * wide], under: 2, thick: 0.0016, seed: T.seed, bones: () => [[3, 1]], soft: 0.5, far: 170,
    paint: { c: [0.68, 0.64, 0.6], rough: 0.5, lay: LAY.cloth, scl: 14 },
    fine(x, y, u, v, side) { return 0.0016 * red(u, v, side) * (0.5 + 0.5 * sin(y * 1250)) + 0.0004 * noise(x * 40, y * 40, T.seed, 7); },
    last(t, u, v, side) {
      const [w, h, , pl] = T.along(u), d = red(u, v, side), e = (1 - v) * wide, row = 0.5 + 0.5 * sin(v * wide * 1250), n = noise(w * 160, v * 7, T.seed, 8), m = noise(w * 34, v * 2, T.seed, 9), f = w * T.n - pl;
      t.c = V.lerp([0.78, 0.75, 0.7], [0.58, 0.54, 0.54], clamp(0.35 + 0.8 * m + 0.3 * n)); // linen, damp in places
      t.c = V.lerp(t.c, [0.62, 0.4, 0.42], 0.5 * smooth(0.8, 0.45, v)); // and what is under it shows through towards the neck
      t.c = V.lerp(t.c, V.lerp([0.24, 0.02, 0.035], [0.72, 0.1, 0.1], row * (0.75 + 0.4 * n)), d);
      t.rough = lerp(0.55 + 0.1 * n, 0.18, d);
      // the lace: a drawn thread, a row of small arches, a pale picot edge
      t.c = V.lerp(t.c, [0.86, 0.84, 0.78], 0.85 * smooth(0.026, 0.02, e));
      t.c = V.lerp(t.c, [0.34, 0.24, 0.24], 0.5 * smooth(0.0035, 0.001, abs(e - 0.0235)) + 0.5 * smooth(0.0062, 0.0035, hypot(e - 0.011, ((f * 7 % 1) - 0.5) * 0.02)));
      // a rent that somebody has drawn together again
      if (k === MENDED[0] && pl === MENDED[1] && !side && abs(h) < 0.98) { const c = abs(f - 0.33 - 0.03 * sin(v * 9)) * 0.14, s = abs(((v * 11) % 1) - 0.5); if (v > 0.35) { t.c = V.lerp(t.c, [0.3, 0.12, 0.12], 0.9 * smooth(0.005, 0.002, c)); t.c = V.lerp(t.c, [0.2, 0.16, 0.15], 0.95 * smooth(0.18, 0.1, s) * smooth(0.016, 0.012, c)); } }
    },
  };
};
export default () => strips(TIERS.map(tier), { cell: 0.012, far: 0.14, floor: 0.2, tris2: 520, contact: false });
export const bones = B;
