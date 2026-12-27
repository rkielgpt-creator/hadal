// The novice's veil: heavy drowned wool laid over the head, its front edge sewn to the brow, hanging in lappets to the collarbones and in one long
// wet tail down the back (bones 55 to 58). Under it the coif has grown into the skin (body.mjs); this is the part of it that is still cloth.
import { V, clamp, lerp, noise, smooth } from '../../sdf.mjs';
import { veil } from '../../drape.mjs';
import { B, LAY } from './frame.mjs';
import { dummy } from './cloth.mjs';
const { abs, max, min, sin, cos, sqrt, PI } = Math;

const TOP = [0, 2.086, -0.012], WIDE = 1.02, LONG = 0.92, FWD = -0.375;
// The front edge is sewn to the coif in an arch round the face: `s` metres along the edge from its middle → where that point of it is held
const FRAME = [];
for (let i = 0, l = 0, q = null; i <= 64; i++) {
  const a = (i / 64) * 2.25, x = 0.104 * sin(a), y = 1.9 + 0.148 * cos(a), p = [x, y, -0.012 + 0.118 * sqrt(max(0.05, 1 - (x / 0.116) ** 2 - ((y - 1.935) / 0.148) ** 2)) + 0.008];
  if (q) l += V.len(V.sub(p, q));
  FRAME.push([l, p]);
  q = p;
}
const brow = s => {
  const l = abs(s);
  let i = 0;
  while (i < 63 && FRAME[i + 1][0] < l) i++;
  const p = V.lerp(FRAME[i][1], FRAME[i + 1][1], clamp((l - FRAME[i][0]) / (FRAME[i + 1][0] - FRAME[i][0])));
  return [s < 0 ? -p[0] : p[0], p[1], p[2]];
};
// cut round at the corners behind, ragged all along the hem
const gone = (u, v, s, t) => {
  const back = smooth(0.1, -0.46, t), half = lerp(WIDE / 2, 0.2, back * back) - 0.012 * abs(noise(t * 30, 2, 1, 4)) - 0.03 * smooth(0.4, 0.9, abs(noise(t * 9, 5, 1, 6)));
  return max(abs(s) - half, -t - LONG / 2 + 0.015 * abs(noise(s * 40, 1, 3, 8)));
};
export default () => {
  const g = veil({ body: dummy(), top: TOP, wide: WIDE, long: LONG, forward: FWD, cloth: 'wool', stuff: { bend: 0.028 }, gone, log: false, seed: 5,
    pin: (u, v) => (v > 0.985 && abs(u - 0.5) * WIDE < 0.27 ? brow((u - 0.5) * WIDE) : undefined) });
  const cloth = g.mesh({ tris: 1350, tris2: 270, edge: 0.09, c: [0.07, 0.1, 0.09], rough: 0.9, lay: LAY.cloth, scl: 14, lining: { c: [0.035, 0.05, 0.045], rough: 0.95, lay: LAY.cloth }, wear: 0.5, damp: 0.9, slub: 1,
    salt: { c: [0.6, 0.62, 0.56], at: [0.02, 0.06], amount: 0.5 }, fray: { every: 0.014, long: 0.025, wide: 0.002, c: [0.1, 0.14, 0.12] } });
  return cloth;
};
export const bones = B;
