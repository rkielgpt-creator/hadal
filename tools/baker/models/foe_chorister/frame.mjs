// What the parts of the Brine Choristers share: the skeleton the game moves, and what a novice is made of after years of singing under water.
import { V, clamp, fbm, lerp, noise, ridge, smooth } from '../../sdf.mjs';
import { kept } from '../../old.mjs';
import { skin, nail, bone, DROWNED } from '../../anatomy.mjs';
import { wool, velvet, linen, hemp, over } from '../../matter.mjs';
const { abs, max, min } = Math;

// [x, y, z, parent]: 1 hips, 2 waist, 3 chest, 4 neck, 5 head; left (+X) 6 collarbone, 7 upper arm, 8 forearm, 9 hand, 14 thigh, 15 shin, 16 ankle, 17 toes; the same
// on the right 10 to 13 and 18 to 21; 22 to 29 the left fingers of the face in pairs from the top down, 30 to 37 the right; 38 the bellows; 39 to 54 four chains of
// the skirt; 55 to 58 the veil's tail; 59 the fingers of the left hand
export const B = kept('foe_chorister', 'choirRig');
export const P = i => B[i].slice(0, 3);
export const RIGHT = { 6: 10, 7: 11, 8: 12, 9: 13, 14: 18, 15: 19, 16: 20, 17: 21 };
export const LAY = { stone: 0, bone: 2, iron: 3, brass: 4, cloth: 5, leather: 6, skin: 7, slime: 8, nacre: 11, rope: 14, flesh: 15, wax: 18, barnacle: 21, velvet: 25, wool: 26, ivory: 27, silver: 32, membrane: 33 };

// Drowned skin: waxen grey-green, the blood sunk to whatever faces down, wet in runs. Each limb gets a seed of its own
const run = (p, seed) => over(p, {
  look(t) {
    const [x, y, z] = t.p, r = fbm(x * 38, y * 5, z * 38, 3, 40 + seed), w = smooth(0.12, 0.42, r), g = fbm(x * 9, y * 9, z * 9, 3, 60 + seed);
    // the blood has pooled in patches with soft borders, more on what faces down
    const m = smooth(0.02, 0.5, fbm(x * 5.5, y * 5.5, z * 5.5, 3, 70 + seed) - 0.3 * t.n[1]);
    t.c = V.lerp(t.c, [0.29, 0.25, 0.35], m * 0.45);
    // veins: violet threads that fork, where the skin is thin
    const v = smooth(0.86, 0.97, ridge(x * 12, y * 12, z * 12, 2, 80 + seed) * 1.333) * smooth(-0.25, 0.25, g);
    t.c = V.lerp(t.c, [0.19, 0.19, 0.31], v * 0.6);
    // a wet sheen in runs down it, and where it is stretched over bone it is wax
    t.rough = clamp(lerp(t.rough + 0.16, 0.15, w), 0.12, 1);
    const wax = smooth(0.1, 0.7, t.form + 0.3 * g);
    t.c = V.lerp(t.c, [0.62, 0.6, 0.45], wax * 0.5);
    // green in the hollows, as on anything that stands still under water
    t.c = V.lerp(t.c, [0.12, 0.19, 0.14], smooth(0.15, 0.7, -t.form + 0.25 * g) * 0.5);
  },
});
export const SKIN = (seed = 1, o = {}) => run(skin({ ...DROWNED, tone: [0.31, 0.35, 0.28], dead: 0.8, blue: 0.08, wet: 0.7, veins: 0.95, red: 0.3, wrinkles: 0.6, ...o, seed }), seed);
export const BUILD = (seed = 1, o = {}) => ({ gaunt: 0.92, muscle: 0.12, old: 0.35, skin: SKIN(seed, o.skin), nails: NAIL, seed, ...o });
export const NAIL = nail({ c: [0.6, 0.57, 0.46], dirt: 0.6 });
// the fingers of the face: bone-white, the palest thing on it
export const PALE = (seed = 1) => run(skin({ ...DROWNED, tone: [0.78, 0.76, 0.68], dead: 0.6, wet: 0.5, veins: 0.6, red: 0.35, wrinkles: 0.8, pruned: 1, seed }), seed);
export const BONE = (o = {}) => bone({ c: [0.7, 0.66, 0.54], ...o });
// what is inside it: wet, red-brown going violet
export const FLESH = (seed = 1, o = {}) => ({
  c: o.c || [0.24, 0.075, 0.07], rough: 0.24, soft: 0.6, lay: LAY.flesh, scl: 9, glow: o.glow || 0,
  fine: (x, y, z) => 0.0005 * fbm(x * 110, y * 110, z * 110, 3, seed + 2),
  look(t) {
    const [x, y, z] = t.p, n = fbm(x * 17, y * 17, z * 17, 3, seed), v = smooth(0.05, 0.5, n);
    t.c = V.lerp(t.c, [0.15, 0.06, 0.14], v * 0.7);
    t.c = V.mul(t.c, 1 + 0.5 * min(0, t.edge) + 0.35 * max(0, t.edge));
    t.rough = clamp(0.2 + 0.25 * abs(n), 0.1, 1);
  },
});
// the habit's wool, black-green and wet: the hood, the veil, its tail
export const HOOD = (seed = 1, o = {}) => wool({ c: [0.075, 0.105, 0.095], worn: 0.5, dirt: 0.5, salt: 0.3, damp: 0.8, ...o, seed });
export const HABIT = (seed = 1, o = {}) => wool({ c: [0.36, 0.25, 0.12], worn: 0.6, dirt: 0.6, salt: 0.4, damp: 0.6, ...o, seed });
export const STOLE = (seed = 1, o = {}) => velvet({ c: [0.2, 0.028, 0.032], crushed: 0.7, bald: 0.45, ...o, seed });
export const LINEN = (seed = 1, o = {}) => linen({ c: [0.62, 0.58, 0.47], dirt: 0.55, salt: 0.5, damp: 0.5, ...o, seed });
export const ROPE = (seed = 1, o = {}) => hemp({ fray: 0.6, salt: 0.5, wet: 0.5, c: [0.5, 0.42, 0.28], ...o, seed });
// the light it sings with
export const LIGHT = { c: [0.4, 0.9, 0.82], rough: 0.5, glow: 1, soft: 0.8, lay: LAY.flesh, scl: 6 };
