// Its tail, which is the rope's other end: laid, served, and beyond that let go. And the line nobody is holding, from the ring at its throat, longer than it is high
import { Group, ball, drum, limb, ring, rope } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { HEMP, HIPS, HOOKS, IRON, LEAD, NECK, SERVED, TAIL, TARRED, TAU, V, at, frame, hash, hawser, lash, lerp, line, noise } from './_rig.mjs';
const { sin, cos, PI } = Math;
export const mm = 1.8;
export default () => {
  const G = [], T = [0, 1, 2, 3, 4, 5].map(i => at(TAIL + i)), along = [[HIPS, 0], [TAIL, 0.16], [TAIL + 1, 0.36], [TAIL + 2, 0.56], [TAIL + 3, 0.78], [TAIL + 4, 1]];
  G.push(hawser([[0, 0.748, -0.445], T[0], T[1], T[2], T[3], V.lerp(T[3], T[4], 0.7)], [0.036, 0.0335, 0.028, 0.0245, 0.0225, 0.0215], along, { turns: 4.4, n: 46 }));
  G.push(lash(V.lerp(T[3], T[4], 0.3), V.lerp(T[3], T[4], 0.85), [[0, 0.0235, 0.0235], [0.5, 0.0255, 0.0255], [1, 0.0235, 0.0235]], [[TAIL + 3, 0], [TAIL + 4, 0.7]]));
  G.push(limb(V.lerp(T[3], T[4], 0.8), V.lerp(T[4], T[5], 0.35), [[0, 0.02, 0.02], [0.4, 0.022, 0.022], [1, 0.012, 0.012]], { paint: HEMP(0.008, { strands: 11, lay: 0.6, dye: false, seed: 151 }), k: 0.006, bone: [[TAIL + 4, 0], [TAIL + 5, 1]] }));
  // ───── the line. An eye was spliced into its end; it has been pulled open, and half a shackle went with it
  const L = Array.from({ length: 10 }, (_, i) => at(LEAD + i)), on = L.map((_, i) => [LEAD + i, i / 9]);
  G.push(rope(L, [0.0118, 0.0112, 0.011, 0.0108, 0.0108, 0.0108, 0.0106, 0.0106, 0.0106, 0.0104], { paint: HEMP(0.011, { seed: 154, tar: 0.3 }), k: 0.002, n: 54, bone: on }));
  G.push(lash(V.add(L[0], [0, 0.004, 0]), V.add(L[0], [0, -0.06, 0]), [[0, 0.0155, 0.0155], [1, 0.013, 0.013]], [[LEAD, 0], [LEAD + 1, 1]], { pitch: 0.0045 }), ring(V.add(L[0], [0, 0.016, 0]), 0.0165, 0.0085, { to: [1, 0, 0], paint: HEMP(0.0085, { seed: 155 }), k: 0.003, bone: LEAD }));
  const e = L[9], X = LEAD + 9, H = { bone: X, k: 0.001, stiff: true };
  G.push(rope([V.add(e, [0, 0.03, 0]), V.add(e, [0.012, 0.0, 0]), V.add(e, [0.03, -0.04, 0.004]), V.add(e, [0.018, -0.082, 0.006]), V.add(e, [-0.012, -0.094, 0.004])], [0.01, 0.0098, 0.0092, 0.0086, 0.006], { paint: HEMP(0.0095, { seed: 156 }), k: 0.003, n: 16, bone: X }));
  G.push(rope([V.add(e, [0, 0.03, 0]), V.add(e, [-0.014, -0.004, 0]), V.add(e, [-0.03, -0.03, -0.004])], [0.01, 0.0095, 0.0055], { paint: HEMP(0.0095, { seed: 157 }), k: 0.003, n: 9, bone: X }));
  const s = V.add(e, [0.012, -0.1, 0.004]);
  G.push(rope([V.add(s, [-0.03, -0.012, 0]), V.add(s, [-0.026, 0.022, 0]), V.add(s, [0, 0.036, 0]), V.add(s, [0.026, 0.02, 0]), V.add(s, [0.025, -0.02, 0]), V.add(s, [0.021, -0.045, 0])], [0.0085, 0.0085, 0.0088, 0.0085, 0.0085, 0.0045], { ...H, paint: IRON, n: 24 }), drum(V.add(s, [-0.031, -0.02, 0]), 0.0135, 0.0065, 0.002, { ...H, to: [1, 0, 0], paint: IRON }));
  return make(new Group(G.flat(9), { k: 0.003 }), { h: 0.0038, tris: 1700, tris2: 260, name: 'hound, tail and line', edge: 0.06, hue: 0, melt: 0.02 });
};
export { bones } from './_rig.mjs';
