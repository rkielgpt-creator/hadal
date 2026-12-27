// What the parts of Saint Ebb share: his bones, how thick he is, and what he is made of.
// A wooden saint of seven metres. +Z is his front, +X his left, metres; at rest his soles are on the floor and his arms point down and out.
// Two kinds of hands made him. A master carved what the faithful look at, face, hands and feet, in pale limewood, laid chalk on it and painted it like flesh. The
// shipwrights of the Parish built the rest out of old keels, the only way they knew: as a boat.
import { TAU, V, clamp, fbm, lerp, noise, ridge, smooth } from '../../sdf.mjs';
import { kept } from '../../old.mjs';
import { f2, gilt, iron, n3, o3, over, painted, shelter, spot, tar, velvet, wax, wood } from '../../matter.mjs';
const { abs, atan2, cos, floor, hypot, max, min, sin } = Math;

// [x, y, z, parent]
export const B = kept('foe_ebb', 'ebbBones'), WICKS = kept('foe_ebb', 'ebbWicks'), LINKS = kept('foe_ebb', 'ebbChainY');
export const P = i => B[i].slice(0, 3);
export const HIPS = 1, WAIST = 2, CHEST = 3, NECK = 4, HEAD = 5, BOAT = 20, CROWN = 21, DOOR = [22, 23]; // left first in every pair
export const COLLAR = [6, 10], UPPER = [7, 11], FORE = [8, 12], HAND = [9, 13], FINGERS = [24, 38], THUMB = [36, 50]; // four fingers of three bones, the first in front
export const THIGH = [14, 17], SHIN = [15, 18], FOOT = [16, 19];
export const SKIRT = 52, SLEEVE = 102, LINE = 122; // ten chains of five bones from the front round his left side; five of four; the weight's own chain
// where the game takes hold of him and lights him (src/foes/ebb_body.js and ebb.js)
export const HELD = { wrist: [[2.46, 3.27, 0], [-2.46, 3.27, 0]], head: [0, 6.97, 0.33], bow: [0, 8.3, 0.88], stern: [0, 0.42, 0.1] }, FIST = [[2.71, 2.84, 0.03], [-2.71, 2.84, 0.03]], ROPE = [-2.76, 2.86, 0.02], LAMP = [0, 5.84, -0.24];
export const HANDS = [{ d: [0.648, -0.758, 0.07], n: [-0.72, -0.69, 0] }, { d: [-0.648, -0.758, 0.07], n: [0.72, -0.69, 0] }]; // where fingers point, where palms look
// how thick he is, as radii: what the game keeps his hands and clothes clear of was drawn round these
export const THICK = { upper: 0.125, fore: 0.1, thigh: 0.135, shin: 0.12, breast: [0.35, 0.29] };
export const LAY = { stone: 0, bone: 2, iron: 3, brass: 4, cloth: 5, leather: 6, skin: 7, wood: 10, rope: 14, glass: 16, wax: 18, tar: 19, gilt: 20, barnacle: 21, velvet: 25, ivory: 27, silver: 32, membrane: 33 };

// ───── what he is made of
// He is four times a man's size, and so is the grain of what he was cut from: a paint of the library seen k times as large. A picture of him has a point every three or four
// millimetres, and what is finer than that is lost
export const big = (paint, k = 2.6) => ({
  ...paint, scl: paint.scl / Math.sqrt(k),
  fine: paint.fine && ((x, y, z, own) => k * paint.fine(x / k, y / k, z / k, own)),
  look: (t, x, y, z, own) => paint.look(t, x / k, y / k, z / k, own),
});
// the marks of the adze, each a shallow scoop along the grain. size: across one, metres
export const adze = (paint, { size = 0.075, deep = 0.006, seed = 3 } = {}) => over(paint, {
  fine: (x, y, z) => deep * (min(1.2, spot(x / size, y / (size * 2.1), z / size, seed)) ** 2 - 0.4),
  look(t, x, y, z) {
    const d = spot(x / size, y / (size * 2.1), z / size, seed);
    t.c = V.mul(t.c, lerp(0.92, 1.16, smooth(0.35, 0.75, d))); // the ridges between them are what gets rubbed
  },
});
// old keels: nearly black, split along the grain, eaten by the shipworm
export const OAK = (seed = 1, o = {}) => big(wood({ kind: 'black', c: [0.2, 0.15, 0.115], checks: 0.75, worm: 0.3, grime: 0.45, wear: 0.55, ...o, seed }));
// the same where nobody was meant to look: never painted, never tarred, as the adze left it
export const RAW = (seed = 1, o = {}) => adze(big(wood({ kind: 'oak', c: [0.37, 0.27, 0.18], checks: 0.6, worm: 0.25, grime: 0.5, ...o, seed })), { seed });
// limewood: pale, close grained, and polished wherever hands have been
export const LIME = (seed = 1, o = {}) => big(wood({ kind: 'pine', c: [0.63, 0.49, 0.33], checks: 0.35, worm: 0.12, grime: 0.35, wear: 0.7, ...o, seed }), 2);
// flesh, painted on chalk on limewood. gone: how much has come off. red: how much blood the painter gave it here, 0..1, or a function of the place on him
const CHALK = [0.8, 0.765, 0.68], SKIN = [0.77, 0.625, 0.47];
export const FLESH = (seed = 1, { gone = 0.22, red = 0.25, ...o } = {}) => {
  const coat = big(painted(LIME(seed), { c: SKIN, under: CHALK, gone, cracks: 0.75, gloss: 0.55, grime: 0.35, size: 0.011, ...o, seed }), 2.2);
  return over(coat, {
    look(t, x, y, z) {
      // only on the paint itself: where that is gone, chalk and wood keep their own colours
      const on = smooth(0.12, 0.02, hypot(t.c[0] - SKIN[0], t.c[1] - SKIN[1], t.c[2] - SKIN[2])), r = typeof red === 'function' ? red(t.p) : red, s = shelter(t);
      t.c = V.lerp(t.c, [0.66, 0.34, 0.26], on * clamp(r * (0.7 + 0.5 * n3(x * 9, y * 9, z * 9, seed + 5))) * 0.75);
      t.c = V.lerp(t.c, [0.3, 0.2, 0.13], s * 0.55); // three hundred years of varnish and candle smoke lie in every fold
      t.rough = clamp(t.rough + 0.22 * s, 0.12, 1);
    },
  });
};
// leaf on red clay on chalk
export const GOLD = (seed = 1, o = {}) => big(gilt({ worn: 0.55, over: OAK(seed + 40), ...o, seed }), 2.2);
// the blue of heaven, bought with what a year's herring brought in
export const BLUE = (seed = 1, o = {}) => big(painted(OAK(seed), { c: [0.07, 0.145, 0.24], under: CHALK, gone: 0.3, cracks: 0.6, gloss: 0.25, grime: 0.45, size: 0.013, ...o, seed }), 2.4);
// gold stars in staggered rows on any paint. uv(x, y, z): where on the painted face a place is, in metres. each: from star to star. r: their size
export const stars = (paint, uv, { each = 0.2, r = 0.05, points = 6, gone = 0.25, seed = 7 } = {}) => {
  const gold = GOLD(seed), in1 = (x, y, z) => {
    const [u, v] = uv(x, y, z), j = floor(v / each), i = floor(u / each + (j & 1) / 2), a = u / each + (j & 1) / 2 - i - 0.5, b = v / each - j - 0.5, h = noise(i * 7.3, j * 5.1, seed);
    if (h * 0.5 + 0.5 < gone) return 0;
    const q = hypot(a, b) * each, w = atan2(a, b) + h * 2, k = abs((((w / TAU) * points) % 1 + 1) % 1 - 0.5) * 2;
    return smooth(0.004, -0.004, q - r * lerp(0.42, 1, k ** 1.7) * (0.85 + 0.3 * h));
  };
  return over(paint, {
    fine: (x, y, z) => 0.0012 * in1(x, y, z),
    look(t, x, y, z, own) {
      const k = in1(x, y, z);
      if (k <= 0) return;
      const u = { ...t, c: gold.c.slice(), rough: gold.rough, metal: 1 };
      gold.look(u, x, y, z, own);
      const n = k * smooth(-0.35, 0.1, n3(x * 22, y * 22, z * 22, seed + 2)); // the leaf lifts off before the paint does
      t.c = V.lerp(t.c, u.c, n); t.rough = lerp(t.rough, u.rough, n); t.metal = lerp(t.metal || 0, u.metal, n);
    },
  });
};
export const IRON = (seed = 1, o = {}) => big(iron({ rust: 0.5, pits: 0.55, wear: 0.45, ...o, seed }), 2);
export const PITCH = (seed = 1, o = {}) => big(tar({ dust: 0.25, ...o, seed }), 2);
export const WAX = (seed = 1, o = {}) => big(wax({ tallow: 0.4, dust: 0.3, run: 0.6, c: [0.82, 0.73, 0.55], ...o, seed }), 2);
export const VELVET = (seed = 1, o = {}) => big(velvet({ c: [0.27, 0.04, 0.055], crushed: 0.7, bald: 0.45, dirt: 0.45, ...o, seed }), 2);
export { TAU, V, clamp, f2, fbm, lerp, n3, noise, o3, over, ridge, smooth };
