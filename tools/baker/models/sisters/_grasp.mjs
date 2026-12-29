// A hand of either sister, shut round whatever runs forward (z) through the place where the moves hold it: 0.723, 1.01, 0.024 from the middle of her
import { V } from '../../sdf.mjs';
import { hand } from '../../anatomy.mjs';
import { inside } from '../_grasp.mjs';
import { ARM, FINGERS } from './_rig.mjs';
const { sin, cos, hypot } = Math;
export const GRIP = s => [s * 0.723, 1.01, 0.024];
// s: 1 left, -1 right
export function grasp(s, r, o = {}) {
  const size = o.size || 0.2, A = ARM(s), G = GRIP(s), W0 = [s * 0.645, 1.1, 0.01], [a, b] = inside(r, size), l = hypot(a, b) * size;
  // the wrist goes where the bar wants it, on the line from the elbow
  const w = V.norm(V.sub([W0[0], W0[1], 0], [G[0], G[1], 0])), W = [G[0] + w[0] * l, G[1] + w[1] * l, W0[2]], t = Math.atan2(b, a), d = [-w[0], -w[1]], n = [s * d[1], -s * d[0]]; // n: where the palm looks, down and in
  const Y = [d[0] * cos(t) - n[0] * sin(t), d[1] * cos(t) - n[1] * sin(t), 0], Z = [d[0] * sin(t) + n[0] * cos(t), d[1] * sin(t) + n[1] * cos(t), 0];
  return hand({ wrist: W, to: V.add(W, Y), palm: Z, side: s, size, grip: { r }, bones: { hand: A.hand, thumb: s > 0 ? FINGERS : A.hand, fingers: s > 0 ? FINGERS : A.hand }, ...o });
}
