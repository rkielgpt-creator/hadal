// The gallery that runs round the head of a tower, and has come to stand round Vael's neck: a deck, two rails, one stretch of them torn out. The slips of
// paper that her sister sent across with the lamp are tied to it, and the weed has found it
import { Group, TAU, ball, bar, box, cut, drum, field, limb, ring, rope } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { barnacles } from '../_parts.mjs';
import { CHEST, IRON, PAPER, RUST, V, growth, hash, hemp, kelp, lerp, noise, smooth, clamp } from './_rig.mjs';
const { sin, cos, abs, max, min, atan2, hypot, PI } = Math;

const C = [0, 1.672, -0.022], N = 17, GAP = [2.05, 2.72];
// where the rail stands at an angle (0 in front, + to her left), at height 0..1 between deck and top. It leans out, and down a little in front
export const railAt = (a, h, out = 0) => {
  const r = lerp(0.196, 0.236, h) + out;
  return [C[0] + sin(a) * r * 1.06, C[1] + h * 0.118 - 0.026 * cos(a) * (0.7 + 0.3 * h), C[2] + cos(a) * r];
};
const round = (h, from, to, r, o, n = 40) => rope(Array.from({ length: n + 1 }, (_, i) => railAt(lerp(from, to, i / n), h)), r, { n, ...o });
const R = { paint: RUST, bone: CHEST, stiff: true, k: 0.003 }, I = { ...R, paint: growth(IRON, { amount: 0.35, barnacles: 0.4, crust: 0.6, size: 0.01 }) };
export default () => {
  const G = [];
  // the deck: a ring of iron grating
  G.push(field([...C, 0.24], (x, y, z) => {
    const a = atan2(x / 1.06, z - C[2]), r = hypot(x / 1.06, z - C[2]), h = y - C[1] + 0.02 * cos(a) + 0.008, slot = abs((((a / TAU) * 46) % 1 + 1) % 1 - 0.5) * (TAU / 46) * r;
    return max(abs(h) - 0.0036, abs(r - 0.163) - 0.036, abs(r - 0.163) < 0.026 ? 0.0036 - slot : -1) * 0.7;
  }, I));
  // rails, from one torn end to the other
  const a0 = GAP[1], a1 = GAP[0] + TAU;
  G.push(round(1, a0, a1, 0.0076, I, 52), round(0.52, a0 + 0.02, a1 - 0.05, 0.0046, I, 48), round(0.02, 0, TAU, 0.0058, I, 48));
  // the torn stretch: bent out and down
  const e = railAt(a1, 1), e2 = railAt(a0, 1);
  G.push(rope([e, V.add(e, [0.012, 0.018, -0.022]), V.add(e, [0.052, 0.012, -0.052]), V.add(e, [0.075, -0.026, -0.062])], [0.0076, 0.0074, 0.007, 0.0045], { n: 10, ...R }));
  G.push(rope([e2, V.add(e2, [0.012, 0.006, -0.018]), V.add(e2, [0.022, -0.02, -0.036])], [0.0076, 0.007, 0.004], { n: 6, ...R }));
  for (let i = 0; i < N; i++) {
    const a = a0 + ((a1 - a0) * i) / (N - 1), q = 0.35 * (hash(i, 3, 1, 5) - 0.5) * 0.05;
    G.push(rope([railAt(a, 0), railAt(a + q, 0.52, 0.002), railAt(a, 1)], [0.0052, 0.0046, 0.0052], { n: 4, ...I }), ball(railAt(a, 1.075), 0.0105, I), drum(V.add(railAt(a, 0.0), [0, 0.004, 0]), 0.0095, 0.004, 0.002, I));
  }
  // two straps under it, over her shoulders
  // what Vesper had to say. Tied on with red wool
  const SLIPS = [[-0.62, 0.2, 0], [-0.28, -0.35, 1], [0.12, 0.25, 0], [0.5, -0.15, 1], [0.98, 0.3, 0], [-1.05, -0.2, 0], [-1.6, 0.2, 1], [1.5, -0.3, 0], [3.3, 0.2, 0], [3.7, -0.25, 1], [-2.5, 0.15, 0]];
  SLIPS.forEach(([a, tip, low], i) => {
    const top = railAt(a, low ? 0.52 : 1, 0.009), out = V.norm([sin(a), 0.12, cos(a)]), down = V.norm(V.add([tip * cos(a) * 0.6, -1, -tip * sin(a) * 0.6], V.mul(out, 0.12))), side = V.norm(V.cross(down, out)), long = 0.03 + 0.007 * hash(i, 1, 2), w = 0.0135 + 0.003 * hash(i, 2, 2), c = V.mad(top, down, 0.02 + long);
    G.push(ring(V.mad(top, out, -0.008), low ? 0.0062 : 0.0092, 0.0016, { to: [cos(a), 0.2, -sin(a)], paint: { c: [0.4, 0.05, 0.035], rough: 0.95, lay: 5, scl: 12 }, bone: CHEST, k: 0.001 }), bar(top, V.mad(top, down, 0.022), 0.0012, 0.0012, { paint: { c: [0.4, 0.05, 0.035], rough: 0.95, lay: 5, scl: 12 }, bone: CHEST, k: 0.001 }));
    G.push(field([...c, 0.055], (x, y, z) => {
      const p = V.sub([x, y, z], c), u = V.dot(p, side), v = V.dot(p, down), q = V.dot(p, out) - 0.0035 * sin(v * 70 + i) - 0.002 * sin(u * 160 + i * 2);
      return max(abs(q) - 0.0013, abs(u) - w - 0.001 * noise(v * 190, i, 1, 2), abs(v) - long + 0.6 * max(0, abs(u) - w * 0.45) * (v < 0 ? 1 : 0)) * 0.8;
    }, { paint: slip(c, side, down, w, long, i), bone: CHEST, k: 0.0005 }));
  });
  // weed, blown round to the back
  [[2.3, 0.3, 0.05], [2.75, 0.2, 0.034], [-2.45, 0.34, 0.045], [-1.95, 0.24, 0.035], [1.75, 0.22, 0.03]].forEach(([a, long, w], i) => {
    const t = railAt(a, 1, 0.01), o = [sin(a), 0, cos(a)], S = V.norm([cos(a), 0, -sin(a)]);
    for (let j = 0; j < 3; j++) {
      const l = long * (1 - 0.24 * j), p = V.mad(t, S, (j - 1) * 0.018), P = [V.mad(p, o, -0.012), V.add(V.mad(p, o, 0.012), [0, 0.004, 0]), V.add(V.mad(p, o, 0.02 + 0.006 * j), [0, -l * 0.45, 0]), V.add(V.mad(V.mad(p, o, 0.012), S, 0.02 * sin(i + j * 2)), [0, -l, 0])];
      for (let q = 0; q < 3; q++) G.push(limb(P[q], P[q + 1], [[0, w * [0.22, 0.32, 0.5][q], 0.0028], [1, w * [0.32, 0.5, 0.06][q], 0.0026]], { side: V.norm(V.add(S, V.mul(o, 0.4 * sin(j * 2 + i)))), paint: kelp({ width: w * 0.8, wet: 0.8, c: [0.2, 0.21, 0.06], seed: i * 3 + j }), bone: q > 1 ? [[55, 0], [56, 1]] : CHEST, k: 0.006 }));
    }
  });
  G.push(barnacles(24, (i, q) => {
    const a = GAP[1] + q(1) * 5, h = q(2) > 0.6 ? 1 : 0.02;
    return [railAt(a, h, 0.004), V.norm([sin(a), 0.5, cos(a)]), CHEST];
  }, { r: 0.0095, seed: 12 }));
  return make(new Group(G.flat(9), { k: 0.003 }), { h: 0.0034, tris: 4300, tris2: 620, name: 'vael, gallery', edge: 0.05, hue: 0 });
};
// lines of brown ink across a slip
const slip = (c, side, down, w, long, i) => ({ ...PAPER, look(t, x, y, z) {
  const p = V.sub([x, y, z], c), u = V.dot(p, side), v = V.dot(p, down), n = noise(x * 90, y * 90, z * 90, i), row = Math.floor((v + long) / 0.0115), l = abs((((v + long + 0.0012 * sin(u * 700 + row * 2)) / 0.0115) % 1) - 0.55), ink = smooth(0.3, 0.08, l) * smooth(-0.35, 0.1, noise(u * 210 + row * 9, row * 3.7, i, 5)) * smooth(w * 0.92, w * 0.75, abs(u)) * (row > 0 && row < 5 ? 0.7 : 0), edge = smooth(0.003, 0, min(w - abs(u), long - abs(v)));
  for (let q = 0; q < 3; q++) t.c[q] = lerp(t.c[q] * (0.85 + 0.22 * n) * lerp(1, [0.6, 0.48, 0.32][q], edge), [0.12, 0.07, 0.04][q], ink * 0.85);
  t.rough = 0.85;
} });
