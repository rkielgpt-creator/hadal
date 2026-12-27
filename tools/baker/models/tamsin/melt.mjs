// What is molten of hers: a hand that has been in the fire, for when the ladle is empty
import { Group } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { EMBER, J, V, abs, hash, limb, mix, noise, rope, sin } from './_rig.mjs';
import { fore, mitt, palm } from './arms.mjs';

export const fine = 0.8;
export default () => {
  const wax = (x, y, z) => 0.007 * noise(x * 24, y * 13, z * 24, 3) + 0.0035 * noise(x * 60, y * 34, z * 60, 5), P = { paint: EMBER, bone: J.hanL, bump: wax, amp: 0.012 }, L = mitt(P, 0.0125);
  L.push(limb(fore(0.5, 0, 0), fore(1.02, 0, 0), [[0, 0.105, 0.108], [0.3, 0.098, 0.102], [0.75, 0.076, 0.084], [1, 0.062, 0.076]], { ...P, side: [1, 0.5, 0], k: 0.02, bone: [[J.forL, 0], [J.twiL, 0.4], [J.hanL, 1]] }));
  // it runs, and sets as it runs
  for (let i = 0; i < 15; i++) {
    const up = i < 7, p = up ? fore(0.55 + 0.4 * hash(i, 1, 9), 6.28 * hash(i, 2, 9), 0.085) : palm(0.03 + 0.12 * hash(i, 1, 9), 0.05 * (hash(i, 2, 9) - 0.2), 0.16 * (hash(i, 3, 9) - 0.5)), l = 0.05 + 0.1 * hash(i, 4, 9), r = 0.012 + 0.009 * hash(i, 5, 9);
    L.push(rope([V.add(p, [0, 0.03, 0]), V.add(p, [0, -l * 0.5, 0.004]), V.add(p, [0, -l, 0])], [r * 1.3, r * 0.7, r], { ...P, n: 8, k: 0.016, bone: up ? J.twiL : J.hanL }));
  }
  void abs; void sin; void mix;
  return make(new Group(L, { k: 0.006 }), { h: 0.0056, tris: 2600, tris2: 300, name: 'tamsin, molten hand', edge: 0.045, hue: 0, ao: 0 });
};
