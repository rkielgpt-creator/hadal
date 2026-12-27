// Where the right hand was, each voice has grown what it fights with. This is the flesh of the forearm swelling into it, and the fold of raw skin
// round its root; the three voices share it.
import { V, ball, limb, ring } from '../../sdf.mjs';
import { P, SKIN, FLESH } from './frame.mjs';

// weapons point along +Z from here
export const HILT = [-0.655, 1.085, 0.02];
export const EL = P(12), WR = P(13);
export function swell(seed, r = 0.03, o = {}) {
  const S = SKIN(seed), a = V.lerp(EL, WR, 0.55), raw = FLESH(seed, { c: [0.3, 0.12, 0.11] });
  return [
    limb(a, WR, [[0, 0.022, 0.024], [0.6, 0.03, 0.032], [1, r * 1.15, r * 1.2]], { paint: S, bone: [[12, 0], [12, 0.6], [13, 1]], k: 0.012 }),
    ball(V.add(WR, [0, -0.012, 0.012]), [r * 1.25, r * 1.3, r * 1.3], { paint: S, bone: 13, k: 0.02 }),
    // the lip of skin it has pushed through
    ring(V.add(HILT, [0, 0, o.z === undefined ? 0.035 : o.z]), r * 1.0, r * 0.22, { to: [0, 0, 1], paint: raw, bone: 13, k: 0.008 }),
  ];
}
