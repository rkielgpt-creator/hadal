// What the skirts hide: the fish. All throat, with a little left over to carry it, and narrowing upward into a waist
import { Group, N, V, abs, ball, clamp, cos, cut, limb, mixIn, noise, rope, sin, smooth } from './_rig.mjs';
import { make } from '../../mesh.mjs';
import { GUM, HIDE } from './_maw.mjs';

// down the throat: folds that run inward, and it is a long way before anything can be seen
const THROAT = GUM({ look(t, x, y, z) {
  mixIn(t, [0.012, 0.004, 0.008], smooth(0.02, -0.3, z), 0.35);
  mixIn(t, [0.42, 0.24, 0.23], 0.35 * clamp(t.form) * smooth(-0.25, 0.05, z));
} });
const FLANK = HIDE({ look(t, x, y, z) { mixIn(t, [0.36, 0.33, 0.33], clamp(-t.n[1] * 1.3 - 0.2) * 0.6 * smooth(-0.3, 0.4, noise(x * 14, y * 14, z * 14, 6)), 0.3); } });
export const hull = (paint = FLANK) => [
  limb([0, 0.595, 0.0], [0, 0.6, -0.68], [[0, 0.385, 0.3], [0.32, 0.405, 0.31], [0.68, 0.33, 0.275], [1, 0.21, 0.19]], { paint, bone: [[N.body, 0.25], [N.loins, 0.8]], k: 0.05 }),
  limb([0, 0.76, -0.2], [0, 0.99, -0.158], [[0, 0.28, 0.25], [0.45, 0.158, 0.143], [0.8, 0.112, 0.094], [1, 0.11, 0.092]], { paint, bone: [[N.body, 0.55], [N.waist, 1]], k: 0.07 }),
];
export default () => {
  const L = hull(), folds = (x, y, z) => { const a = Math.atan2(x, y - 0.6); return 0.013 * sin(a * 9 + 1.4 * noise(x * 6, y * 6, z * 6, 3)) * smooth(0.12, -0.02, z); };
  L.push(cut(limb([0, 0.6, 0.34], [0, 0.585, -0.42], [[0, 0.42, 0.24], [0.42, 0.355, 0.2], [0.72, 0.19, 0.125], [1, 0.085, 0.07]], { bump: folds, amp: 0.015 }), { paint: THROAT, bone: [[N.body, 0], [N.loins, 0.9]], k: 0.02 }));
  // the gills, behind the corners of the mouth: three slits, and what is red is on the inside
  for (const s of [1, -1]) for (let i = 0; i < 3; i++) {
    const z = -0.31 - 0.085 * i, r = 0.415 - 0.035 * i, P = [0.84, 0.72, 0.58, 0.45].map((y, k) => { const c = (y - 0.6) / 0.31; return [s * r * Math.sqrt(1 - c * c * 0.9), y, z - 0.035 * sin((k / 3) * Math.PI)]; });
    L.push(cut(rope(P, [0.003, 0.0115, 0.0125, 0.003], { n: 14, k: 0.012 }), { paint: GUM({ c: [0.42, 0.09, 0.1] }) }));
    L.push(rope(P.map(p => V.add(p, [s * 0.004, 0, 0.013])), [0.004, 0.011, 0.011, 0.004], { n: 14, paint: FLANK, bone: N.body, k: 0.016 }));
  }
  return make(new Group(L, { k: 0.004 }), { h: 0.0085, tris: 2200, tris2: 420, name: 'widow, trunk', edge: 0.12, hue: 0, look(t, x, y, z) { t.ao = t.ao; void x; void y; void z; } });
};
void abs; void ball; void cos;
