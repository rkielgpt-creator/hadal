// The wheel over the great bell that her chain runs over. Its axle lies along x, and it goes round
import { Group, box, cut, drum } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { DARK, IRON, TAU, ball, bar, cos, ring, sin } from './_rig.mjs';

export const RW = 0.62; // from the axle to the middle of the chain
const X = { to: [1, 0, 0] };
export const fine = 0.35;
export default () => {
  const L = [drum([0, 0, 0], RW + 0.12, 0.13, 0.01, { ...X, paint: IRON })];
  L.push(cut(drum([0, 0, 0], RW - 0.07, 0.3, 0.01, { ...X, paint: IRON }), { k: 0.02 }), cut(ring([0, 0, 0], RW + 0.1, 0.115, { ...X, paint: DARK }), { k: 0.01 }));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + 0.2, d = [0, cos(a), sin(a)];
    L.push(box([0, d[1] * RW * 0.45, d[2] * RW * 0.45], [0.028, RW * 0.5, 0.06], 0.012, { to: d, side: [1, 0, 0], k: 0.03, paint: IRON }), ball([0.13, d[1] * (RW + 0.055), d[2] * (RW + 0.055)], 0.02, { k: 0.004, paint: IRON }));
  }
  L.push(drum([0, 0, 0], 0.15, 0.17, 0.02, { ...X, k: 0.03, paint: IRON }), bar([-0.3, 0, 0], [0.3, 0, 0], 0.065, 0.065, { k: 0.006, paint: DARK }));
  return make(new Group(L, { k: 0.008 }), { h: 0.018, tris: 1700, tris2: 300, name: 'the wheel', edge: 0.3, hue: 0, ao: 0.4 });
};
