// What the wheel turns in, and the chain that goes on up into the dark
import { Group, box, drum } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { DARK, IRON, ball, bar, limb, ring, rope } from './_rig.mjs';

export const fine = 0.3;
export default () => {
  const L = [];
  for (const s of [1, -1]) {
    L.push(limb([s * 0.235, -0.16, 0], [s * 0.235, 1.0, 0], [[0, 0.03, 0.12], [0.14, 0.03, 0.19], [0.5, 0.03, 0.12], [1, 0.034, 0.13]], { side: [1, 0, 0], k: 0.01, paint: IRON }), drum([s * 0.275, 0, 0], 0.1, 0.03, 0.01, { to: [1, 0, 0], k: 0.01, paint: DARK }), limb([s * 0.235, 0.98, 0], [s * 0.05, 1.3, 0], [[0, 0.036, 0.13], [1, 0.05, 0.12]], { side: [1, 0, 0], k: 0.05, paint: IRON }));
    for (const y of [0.35, 0.72]) L.push(ball([s * 0.27, y, 0], 0.03, { k: 0.004, paint: IRON }));
  }
  L.push(box([0, 1.3, 0], [0.15, 0.09, 0.13], 0.02, { k: 0.04, paint: IRON }), bar([0, 1.35, 0], [0, 1.56, 0], 0.075, 0.07, { k: 0.02, paint: DARK }), ring([0, 1.72, 0], 0.17, 0.055, { to: [0, 0, 1], k: 0.02, paint: IRON }));
  for (let i = 0; i < 15; i++) {
    const y = 2.08 + i * 0.5, u = i & 1 ? [0, 0, 1] : [1, 0, 0], p = (a, b) => [u[0] * a, y + b, u[2] * a];
    L.push(rope([p(0.13, -0.18), p(0.13, 0.18), p(0.09, 0.28), p(0, 0.32), p(-0.09, 0.28), p(-0.13, 0.18), p(-0.13, -0.18), p(-0.09, -0.28), p(0, -0.32), p(0.09, -0.28), p(0.13, -0.18)], 0.056, { n: 26, k: 0.002, paint: IRON }));
  }
  return make(new Group(L, { k: 0.008 }), { h: 0.024, tris: 2700, tris2: 500, name: 'the block', edge: 0.3, hue: 0, ao: 0.4 });
};
