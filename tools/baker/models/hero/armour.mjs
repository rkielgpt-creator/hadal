// The armourer's tools (tools/baker/armour.mjs) with the Fathomer's own iron, leather and bones in them.
import * as A from '../../armour.mjs';
import { RIGHT, BLACK, STRAP } from './frame.mjs';
export { limbOf, girth, bent, soft, strap, hinge, forge } from '../../armour.mjs';
export const buckle = (p, out, run, w, bone, seed, o) => A.buckle(p, out, run, w, bone, seed, { paint: BLACK(seed, { wear: 0.9, rust: 0.25 }), leather: STRAP(seed + 3), ...o });
export const pair = (one, cast, sides) => A.pair(one, cast, { sides, swap: RIGHT });
