// What the pieces of the Hollow Fathomers share: their skeleton, which is the hero's, and what their gear is made of by now. Fourteen divers wear these
// pieces in turn (src/foes/hollow.js), so any helm must sit on any hull and look as if both had drowned in the same water, years apart.
import { fbm, clamp, smooth, V, lerp } from '../../sdf.mjs';
import { kept } from '../../old.mjs';
import { iron, brass, bronze, leather, lead, linen, wool, hemp, wood, mail, rime, wet, growth } from '../../matter.mjs';
export { hard, limbOf, girth, bent, soft, strap, hinge, forge, distant, blocks, grain } from '../../armour.mjs';
import { buckle as clasp, pair as both } from '../../armour.mjs';

// [x, y, z, parent]: 1 hips, 2 waist, 3 chest, 4 neck, 5 head; left (+X) 6 collarbone, 7 upper arm, 8 forearm, 9 hand, 14 thigh, 15 shin, 16 foot, 17 toes; the same on
// the right 10 to 13 and 18 to 21; 22 23 the doors of the helm; 24 25 26 the lamprey's neck, 27 to 34 its lips from the top round by the left, 35 its tongue;
// 36 to 40 the rope's end at the right hip; 41 to 45 the corks of the net; 46 47 48 what hangs from back, left and right shoulder; 49 the book, 50 the lead;
// 51 52 the shoulder plates; 53 to 56 the long neck of the one who has no helm
export const B = kept('foe_hollow', 'holBones');
export const RIGHT = { 6: 10, 7: 11, 8: 12, 9: 13, 14: 18, 15: 19, 16: 20, 17: 21, 51: 52, 47: 48 };

// They stood in the tide for years: a line of salt at the thigh and another at the shin, boots that never dry, and what the sea builds on whoever stands still.
export const sea = (p, seed = 1, grown = 0.25) => growth(wet(rime(p, { line: [0.72, 0.4], crust: 0.45, band: 0.02, amount: 0.6, seed }), { below: 0.1, up: 0.25 }), { amount: grown, barnacles: 0.4, crust: 0.5, weed: 0.25, size: 0.007, seed });
// Rust that has come off in leaves, down one side more than down the other. No two plates of a pair have aged alike.
const eaten = (p, seed) => ({
  ...p,
  look(t, x, y, z, own) {
    p.look(t, x, y, z, own);
    const [X, Y, Z] = t.p, big = fbm(X * 7 + seed, Y * 7, Z * 7, 3, 191), leaf = fbm(X * 34, Y * 34, Z * 34, 2, 193 + seed), k = clamp((big + 0.1 + (X < 0 ? 0.06 : -0.04)) * 3.2) * smooth(-0.1, 0.25, leaf);
    t.c = V.lerp(t.c, leaf > 0.3 ? [0.46, 0.27, 0.15] : [0.27, 0.15, 0.1], k * 0.55);
    t.rough = lerp(t.rough, 0.9, k * 0.7);
    t.metal = lerp(t.metal, 0.12, k * 0.8);
  },
});
// The hero's six materials after twenty years below. Give each piece its own seed, and change a knob where a piece has its own history.
// (the engine's grain is laid fine: at its usual size the pits of iron would be as large as these rivets)
export const PLATE = (seed, o) => ({ ...eaten(sea(iron({ rust: 0.6, wear: 0.45, pits: 0.75, hammer: 0.45, grime: 0.65, c: [0.3, 0.31, 0.325], ...o, seed }), seed), seed), scl: 15.6 }); // hull, helm, greave
export const EDGE = (seed, o) => PLATE(seed, { rust: 0.4, wear: 0.85, pits: 0.5, c: [0.36, 0.375, 0.39], ...o }); // where plates still rub on one another
export const GREEN = (seed, o) => sea(bronze({ polish: 0.2, green: 0.75, brown: 0.7, wear: 0.45, ...o, seed }), seed, 0.15); // helms, collars: bronze gone green, brown where hands were
export const TRIM = (seed, o) => sea(brass({ polish: 0.35, green: 0.55, brown: 0.6, wear: 0.6, ...o, seed }), seed, 0.1); // keel, rims, rivets: the last warm thing on them
export const LEAD = (seed, o) => lead({ bloom: 0.55, dents: 0.8, ...o, seed });
export const HIDE = (seed, o) => sea(leather({ kind: 'rotten', wear: 0.5, cracks: 0.6, salt: 0.5, ...o, seed }), seed, 0.1); // gloves, boots, straps
export const WOOL = (seed, o) => wool({ c: [0.2, 0.225, 0.22], worn: 0.6, dirt: 0.6, salt: 0.35, moth: 0.2, damp: 0.4, ...o, seed }); // the diver's suit
export const LINEN = (seed, o) => linen({ c: [0.55, 0.51, 0.42], dirt: 0.7, ...o, seed });
export const RINGS = (seed, o) => mail({ rust: 0.6, broken: 0.3, wear: 0.35, ...o, seed });
export const ROPE = (seed, o) => hemp({ fray: 0.6, salt: 0.5, wet: 0.3, ...o, seed });
export const OAK = (seed, o) => wood({ kind: 'oak', worm: 0.5, checks: 0.5, green: 0.3, ...o, seed }); // the planks a hull is lined with
export const buckle = (p, out, run, w, bone, seed, o) => clasp(p, out, run, w, bone, seed, { paint: PLATE(seed, { wear: 0.7, rust: 0.45 }), leather: HIDE(seed + 3), ...o });
export const pair = (one, cast, sides) => both(one, cast, { sides, swap: RIGHT });
