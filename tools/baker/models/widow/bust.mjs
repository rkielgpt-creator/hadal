// The upper half: a woman in the good black dress of fifty years ago. It was let out once and taken in many times
import { Group, LAY, N, TAU, V, abs, ball, bar, box, clamp, cos, field, hash, hypot, lathe, lerp, limb, max, min, mixIn, noise, ring, rope, sin, smooth, SHOULDER } from './_rig.mjs';
import { make } from '../../mesh.mjs';
import { CRAPE } from './_maw.mjs';
import { brass, glass } from '../../matter.mjs';

const SPINE = [[N.waist, 0.1], [N.waist, 0.32], [N.chest, 0.62]];
export const JET = { c: [0.024, 0.023, 0.028], rough: 0.12, lay: LAY.glass, scl: 6 };
// silk, ribbed, cut in eight panels that meet in seams, whalebone under each
const SEAMS = [0.42, 1.02, 1.75, 2.5];
const seam = (x, y, z) => { const a = Math.atan2(x, z + 0.155), k = 0.75 + 0.55 * smooth(1.0, 1.24, y); let d = 9; for (const q of SEAMS) d = min(d, abs(abs(a) - q * k)); return d * 0.13; };
export const SILK = CRAPE({ c: [0.062, 0.057, 0.07], look(t, x, y, z) {
  const d = seam(x, y, z), n = noise(x * 60, y * 200, z * 60, 4);
  mixIn(t, [0.02, 0.019, 0.024], smooth(0.0035, 0.001, d) * 0.8);
  mixIn(t, [0.17, 0.16, 0.175], smooth(0.012, 0.006, d) * smooth(0.003, 0.005, d) * (0.4 + 0.3 * n), 0.42);
  // it shines where the arms and the years have rubbed it
  mixIn(t, [0.12, 0.11, 0.12], 0.4 * smooth(0.1, 0.17, abs(x)) * smooth(1.05, 1.2, y), 0.36);
} });
const boned = (x, y, z) => 0.0022 * smooth(0.013, 0.006, seam(x, y, z)) * smooth(0.0015, 0.004, seam(x, y, z)) + 0.0025 * noise(x * 12, y * 34, z * 12, 7) * smooth(0.2, 0.0, abs(y - 1.0)) + 0.0014 * sin(y * 190 + 5 * noise(x * 9, y * 7, z * 9, 3)) * smooth(0.09, 0.02, abs(y - 0.985));
export const trunk = (o = {}) => {
  const P = { paint: SILK, bump: boned, amp: 0.007, ...o };
  return [
    limb([0, 0.93, -0.16], [0, 1.3, -0.15], [[0, 0.128, 0.11], [0.12, 0.119, 0.1], [0.45, 0.146, 0.118], [0.72, 0.156, 0.116], [1, 0.105, 0.084]], { ...P, bone: SPINE, k: 0.03 }),
    ...[1, -1].map(s => ball([s * 0.066, 1.165, -0.072], [0.064, 0.06, 0.046], { ...P, bone: N.chest, k: 0.045 })),
    ...[1, -1].map(s => limb([s * 0.03, 1.325, -0.155], V.add(SHOULDER(s), [-s * 0.02, 0.012, 0]), [[0, 0.05, 0.055], [1, 0.052, 0.06]], { ...P, bone: N.chest, k: 0.045 })),
    ...[1, -1].map(s => ball([s * 0.082, 1.2, -0.24], [0.062, 0.095, 0.035], { ...P, bone: N.chest, k: 0.05 })),
  ];
};
export default () => {
  const L = trunk();
  // the point of the bodice, down over the apron, and its cord
  const hem = Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * TAU - Math.PI, f = 0.5 + 0.5 * cos(a); return [sin(a) * (0.13 + 0.012 * f), 0.935 - 0.055 * f ** 6, -0.16 + cos(a) * (0.112 + 0.042 * f ** 6)]; });
  L.push(rope(hem, 0.0052, { n: 64, paint: CRAPE({ c: [0.1, 0.095, 0.108] }), bone: N.waist, k: 0.002 }));
  // thirteen buttons of jet, and one that does not match
  const front = y => { let z = 0.02; for (let k = 0; k < 60; k++) { const d = min(...L.slice(0, 3).map(q => q.d ? q.d(0, y, z) : 1)); if (d < 0.0003) break; z -= max(0.0004, d * 0.7); } return z; };
  for (let i = 0; i < 13; i++) {
    const y = 0.915 + i * 0.0315, z = front(y);
    L.push(ball([0, y, z + 0.003], [0.0078, 0.0078, 0.0056], { paint: i === 8 ? { c: [0.5, 0.46, 0.38], rough: 0.4, lay: LAY.ivory, scl: 9 } : JET, bone: y < 1.02 ? N.waist : N.chest, k: 0.001, stiff: true }));
  }
  // a high collar, a frill above it, and at the throat a brooch with a curl of his hair in it
  const C = [0, 1.312, -0.15];
  L.push(lathe(C, [[0.075, 0], [0.06, 0.02], [0.053, 0.05], [0.0535, 0.078]], 0.004, { to: [0, 1, 0.12], paint: SILK, bone: [[N.chest, 0], [N.neck, 0.7]], k: 0.004 }));
  L.push(lathe(V.add(C, [0, 0.076, 0.009]), [[0.054, 0], [0.062, 0.008], [0.068, 0.016]], 0.0022, { to: [0, 1, 0.12], paint: CRAPE({ c: [0.2, 0.19, 0.19] }), bone: N.neck, k: 0.001, warp: a => 0.0045 * sin(a * 17), lift: a => 0.003 * sin(a * 17 + 1) }));
  const b = [0, 1.333, -0.083], G = brass({ polish: 0.6, brown: 0.5, green: 0.15, wear: 0.7, grime: 0.6, seed: 5 }), bn = V.norm([0, 0.2, 1]);
  L.push(ball(b, [0.021, 0.026, 0.007], { to: V.cross([1, 0, 0], bn), side: [1, 0, 0], paint: G, bone: N.neck, k: 0.002, stiff: true }), ball(V.mad(b, bn, 0.0035), [0.0145, 0.019, 0.006], { to: V.cross([1, 0, 0], bn), side: [1, 0, 0], paint: { c: [0.33, 0.24, 0.13], rough: 0.08, lay: LAY.glass, scl: 6, look(t) { mixIn(t, [0.09, 0.055, 0.03], smooth(0.004, 0.0015, abs(hypot(t.p[0] - b[0] - 0.002, t.p[1] - b[1] + 0.002) - 0.008))); } }, bone: N.neck, k: 0.0006, stiff: true }));
  // a watch chain. It was his
  const W = Array.from({ length: 9 }, (_, i) => { const u = i / 8, x = lerp(0.004, -0.085, u), y = 1.075 - 0.05 * sin(u * Math.PI) - 0.055 * u; return [x, y, front(max(y, 0.96)) + 0.004 - abs(x) * 0.42]; });
  L.push(rope(W, 0.0028, { n: 40, paint: G, bone: [[N.chest, 0.2], [N.waist, 0.7]], k: 0.0008, bump: (x, y) => 0.0008 * sin((x - y) * 900), amp: 0.001 }));
  return make(new Group(L, { k: 0.004 }), { h: 0.0052, tris: 3600, tris2: 620, name: 'widow, bust', edge: 0.035, hue: 0 });
};
export const fine = 1.15;
void bar; void box; void clamp; void field; void hash; void ring; void glass;
