// The great bell. It holds up nine hundred yards of sea, and she holds it up. Its lip is at y 0 and the chain takes hold of it at CROWN.
// Round the waist of it people stand in a row on the floor of the deep, with the waves on their hands
import { Group, lathe } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { BRASS, IRON, TAU, abs, atan2, bar, clamp, cos, fbm, floor, hash, hypot, lerp, max, min, noise, ring, rope, sin, smooth, text } from './_rig.mjs';

export const RIM = 2.5, CROWN = 4.42;
const LINE = [[2.5, 0.02], [2.5, 0.12], [2.43, 0.3], [2.27, 0.56], [2.06, 0.9], [1.87, 1.28], [1.72, 1.7], [1.61, 2.2], [1.53, 2.7], [1.47, 3.05], [1.36, 3.3], [1.12, 3.5], [0.7, 3.62], [0.02, 3.66]];
export const radius = y => {
  for (let i = 1; i < 11; i++) if (y < LINE[i][1]) return lerp(LINE[i - 1][0], LINE[i][0], clamp((y - LINE[i - 1][1]) / (LINE[i][1] - LINE[i - 1][1])));
  return 1.2;
};
const seg = (x, y, a, b, r) => {
  const ex = b[0] - a[0], ey = b[1] - a[1], t = clamp(((x - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey));
  return hypot(x - a[0] - ex * t, y - a[1] - ey * t) - r;
};
// somebody one metre high, seen from in front, arms up. How far (u, v) is from them
const person = (u, v, k) => {
  const old = k % 5 === 3, small = k % 5 === 1, h = small ? 0.72 : old ? 0.9 : 1, q = hash(k, 3, 1) - 0.5, lean = 0.05 * q + (old ? 0.07 : 0);
  if (small) v -= hash(k, 9, 1) > 0.5 ? 0.13 : 0; // on a box
  const x = (u - lean * v) / h, y = v / h, up = small ? 1.18 : 1;
  let d = min(hypot(x, y - 0.665) - 0.062, seg(x, y, [0, 0.55], [0, 0.36], 0.068));
  d = min(d, k % 2 ? max(seg(x, y, [0, 0.4], [0, 0.03], 0.05 + 0.12 * smooth(0.42, 0, y)), -y) : min(seg(x, y, [0.034, 0.34], [0.05, 0.02], 0.036), seg(x, y, [-0.034, 0.34], [-0.05 - 0.04 * q, 0.02], 0.036)));
  for (const s of [1, -1]) {
    const e = [s * (0.155 + 0.03 * hash(k, s + 2, 5)), 0.62 + 0.06 * hash(k, s + 3, 5)], w = [s * (0.115 + 0.05 * hash(k, s + 4, 5)), 0.86 * up];
    d = min(d, seg(x, y, [s * 0.06, 0.535], e, 0.03), seg(x, y, e, w, 0.025), hypot(x - w[0], y - w[1]) - 0.034);
  }
  if (old) d = min(d, seg(x, y, [0.2, 0.0], [0.17, 0.6], 0.012));
  if (small && hash(k, 9, 1) > 0.5) d = min(d, max(abs(x) - 0.13, abs(y + 0.09) - 0.075));
  return d * h;
};
const HOLD = text('I HOLD UP THE SEA · I HOLD UP THE SEA · I HOLD UP THE SEA · ', 0.17, TAU * 1.5, 0.02, 0.017), MIND = text('MIND YOUR HEAD · MIND YOUR HEAD · MIND YOUR HEAD · MIND YOUR HEAD · ', 0.16, TAU * 2.36, 0.02, 0.017);
const N = 14;
// everything that stands out of it, in metres
const relief = (x, y, z) => {
  const a = Math.PI + atan2(x, z), r = radius(y);
  let h = 0;
  const line = (at, w, k) => (h = max(h, k * smooth(w, w * 0.45, abs(y - at))));
  if (y > 2.6 && y < 3.0) h = HOLD(a * 1.5, y - 2.72);
  if (y > 0.3 && y < 0.62) h = MIND(a * 2.36, y - 0.38);
  for (const [at, w, k] of [[2.62, 0.018, 0.018], [2.575, 0.01, 0.01], [2.98, 0.018, 0.018], [3.03, 0.01, 0.01], [0.675, 0.02, 0.02], [0.73, 0.011, 0.01], [0.265, 0.02, 0.018], [0.2, 0.01, 0.01], [1.045, 0.018, 0.016]]) line(at, w, k);
  if (y > 1.03 && y < 2.56) {
    const u = (a / TAU) * N, i = floor(u), du = ((u - i - 0.5) * TAU * lerp(1.62, r, 0.5)) / N, v = y - 1.06;
    h = max(h, 0.034 * smooth(0.012, -0.03, person(du, v / 1.02, i) * 1.02));
    // the sea: three waves, each breaking over the one below, all the way round
    for (const [at, amp, n, ph, k] of [[2.03, 0.05, N, 0, 0.03], [2.2, 0.06, N, 2.1, 0.026], [2.39, 0.07, N, 4.0, 0.02]]) {
      const p = a * n + ph, w = at + amp * (sin(p) + 0.45 * sin(2 * p + 0.9)), d = y - w;
      h = max(h, k * smooth(-0.075, -0.012, d) * smooth(0.014, -0.004, d), k * 0.55 * smooth(0.012, 0.004, abs(d + 0.052)));
    }
  }
  return h;
};
const BRONZE = { ...BRASS, c: [0.155, 0.092, 0.044], rough: 0.46, metal: 0.8, fine: (x, y, z) => {
  const o = hypot(x, z) > radius(y) - 0.045;
  return (o ? relief(x, y, z) : 0) + 0.004 * noise(x * 9, y * 9, z * 9, 7) + 0.0022 * noise(x * 40, y * 40, z * 40, 6);
}, look: (t, x, y, z) => {
  const q = atan2(x, z), n = fbm(x * 3, y * 3, z * 3, 4, 5), rr = hypot(x, z), out = rr > radius(y) - 0.06, h = out ? relief(x, y, z) : 0;
  const hi = clamp(smooth(0.04, 0.4, t.edge) * 0.9 + 14 * h + n * 0.3), low = clamp(smooth(0, -0.4, t.edge) * 0.8 + smooth(0.85, 0.4, t.ao) * 0.4 - n * 0.2);
  // green where water stands, and in long streaks down from every ledge
  const run = smooth(0.1, 0.55, fbm(q * 7, y * 0.35, 3, 4, 8) + 0.35 * n + 0.2 * low) * (out ? 1 : 0.35) * smooth(0.02, 0.3, y), soot = clamp(smooth(1.0, 0.1, y + 0.3 * n) * 0.75 + (out ? 0 : 0.7));
  for (let i = 0; i < 3; i++) t.c[i] = lerp(lerp(lerp(lerp(t.c[i], [0.035, 0.026, 0.02][i], low * 0.75), [0.6, 0.38, 0.15][i], hi * 0.55), [0.06, 0.15, 0.12][i] * (0.75 + 0.5 * n), run * (1 - hi * 0.6) * 0.8), [0.017, 0.014, 0.013][i], soot * (1 - 0.6 * hi) * 0.8);
  t.metal = clamp(0.85 - run * 0.6 - low * 0.3 - soot * 0.3);
  t.rough = clamp(0.44 - hi * 0.18 + run * 0.35 + low * 0.2 + soot * 0.15, 0.18, 1);
  // where the tongue has been striking it for nineteen years
  const w = smooth(0.75, 0.3, abs(abs(q) - Math.PI / 2) * 2.2 + abs(y - 0.24) * 2.6) * (out ? 0 : 1);
  for (let i = 0; i < 3; i++) t.c[i] = lerp(t.c[i], [0.66, 0.44, 0.18][i], w * 0.8);
  t.rough = lerp(t.rough, 0.25, w);
} };
export const fine = (p, n) => (n && p[0] * n[0] + p[2] * n[2] < 0 ? 0.3 : 1);
export default () => {
  const L = [lathe([0, 0, 0], LINE, [0.16, 0.11, 0.085, 0.09], { paint: BRONZE })];
  for (const [y, r] of [[0.08, 0.055], [3.12, 0.028]]) L.push(ring([0, y, 0], radius(y) + 0.01, r, { paint: BRONZE, k: 0.03 }));
  // the crown: six loops, and the ring they are gathered into
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU, p = (r, y) => [sin(a) * r, y, cos(a) * r];
    L.push(rope([p(0.98, 3.5), p(1.0, 3.72), p(0.8, 3.98), p(0.45, 4.06), p(0.16, 3.98), p(0.1, 3.6)], [0.1, 0.088, 0.085, 0.085, 0.09, 0.1], { n: 18, k: 0.04, paint: BRONZE }));
  }
  L.push(bar([0, 3.6, 0], [0, 4.12, 0], 0.15, 0.13, { k: 0.05, paint: BRONZE }), ring([0, 4.28, 0], 0.16, 0.062, { to: [0, 0, 1], k: 0.03, paint: IRON }), ring([0, 4.42, 0], 0.11, 0.04, { to: [1, 0, 0], k: 0.005, paint: IRON }));
  return make(new Group(L, { k: 0.01 }), { h: 0.034, tris: 6400, tris2: 1100, name: 'the great bell', edge: 0.5, hue: 0, ao: 0.8 });
};
