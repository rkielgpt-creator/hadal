// The tongue of the great bell. It hangs from the origin
import { Group } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { BRASS, HIDE, IRON, abs, atan2, ball, bar, limb, ring, sin } from './_rig.mjs';

export const fine = 0.35;
export default () => make(new Group([
  ring([0, -0.02, 0], 0.1, 0.045, { to: [0, 0, 1], paint: IRON }),
  limb([0, -0.1, 0], [0, -2.9, 0], [[0, 0.055], [0.5, 0.062], [1, 0.085]], { k: 0.04, paint: IRON }),
  limb([0, -0.35, 0], [0, -0.85, 0], [[0, 0.07], [1, 0.072]], { k: 0.01, paint: HIDE, bump: (x, y, z) => 0.012 * abs(sin(y * 34 + atan2(x, z) * 0.5)), amp: 0.014 }),
  ball([0, -3.02, 0], [0.3, 0.34, 0.3], { k: 0.06, paint: BRASS }),
  ring([0, -2.68, 0], 0.13, 0.04, { k: 0.02, paint: IRON }),
  limb([0, -3.25, 0], [0, -3.62, 0], [[0, 0.13], [0.5, 0.1], [1, 0.12]], { k: 0.05, paint: BRASS }),
  bar([0, -3.62, 0], [0, -3.66, 0], 0.1, 0.09, { k: 0.02, paint: BRASS }),
], { k: 0.01 }), { h: 0.024, tris: 900, tris2: 200, name: 'its tongue', edge: 0.4, hue: 0, ao: 0.4 });
