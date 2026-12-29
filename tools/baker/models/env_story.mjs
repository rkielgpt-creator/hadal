// What the story turns on, and little else: the lead weights, the sleepers in Ondrel's house, and the rope at the Bight with everything Isaude ever tied to it
// (src/story/scene_*.js, src/rooms/bight.js). Things are a little larger than life: they are looked at on a phone.
import { Group, V, TAU, ball, bar, box, cut, drum, fbm, hash, lathe, lerp, limb, noise, plate, ridge, ring, rope, smooth } from '../sdf.mjs';
import { join, make, sheet } from '../mesh.mjs';
import { head, skin as flesh } from '../anatomy.mjs';
import { LAY, M as STUFF, barnacles, laid } from './_parts.mjs';
const { sin, cos, abs, max, min, PI, sqrt } = Math;

const HEMP = { c: [0.5, 0.42, 0.29], rough: 0.92, lay: LAY.rope, scl: 7, tone: (x, y, z) => 0.72 + 0.34 * noise(x * 9, y * 9, z * 9, 3) + 0.2 * noise(x * 31, y * 31, z * 31, 4) };
const TARRED = { ...HEMP, c: [0.13, 0.105, 0.08], rough: 0.6 };
const LEAD = { c: [0.34, 0.36, 0.38], rough: 0.5, metal: 0.55, lay: LAY.iron, scl: 3, bump: (x, y, z) => 0.0035 * fbm(x * 17, y * 17, z * 17, 3, 5), amp: 0.006, tone: (x, y, z) => { const b = smooth(0, 0.35, fbm(x * 9, y * 6, z * 9, 3, 12)); return [0.8 + 0.5 * b, 0.82 + 0.5 * b, 0.86 + 0.52 * b]; } };
const LINEN = {
  c: [0.52, 0.5, 0.44], rough: 0.9, lay: LAY.cloth, scl: 9, soft: 0.25, amp: 0.03,
  // the folds run down from the shoulders and gather between the legs
  bump: (x, y, z) => 0.016 * ridge(x * 5.2 + 0.6 * noise(z * 2.1, x, 1, 8), y * 3, z * 1.5, 2, 5) + 0.006 * ridge(x * 13, y * 8, z * 4, 2, 9) - 0.012,
  tone: (x, y, z) => { const s = smooth(0.16, 0.0, y), k = 0.82 + 0.3 * fbm(x * 4, y * 4, z * 4, 3, 7); return [k * lerp(1, 0.56, s), k * lerp(1, 0.6, s), k * lerp(1, 0.55, s)]; },
};
const M = {};

// ───── a sounding lead: a long pear, hollow underneath for the tallow, an eye at the top with a rope grommet through it. 1 high; the big one stands 0.55 m
M.sty_lead = () => make(new Group([
  limb([0, 0.02, 0], [0, 0.86, 0], [[0, 0.24], [0.1, 0.262], [0.3, 0.25], [0.62, 0.185], [0.9, 0.105], [1, 0.085]], { paint: LEAD }), cut(ball([0, -0.02, 0], [0.15, 0.1, 0.15]), { k: 0.02 }),
  // a band with the marks of the house on it
  ring([0, 0.5, 0], 0.205, 0.02, { k: 0.01, paint: LEAD }), ring([0, 0.41, 0], 0.228, 0.014, { k: 0.01, paint: LEAD }), [0, 1, 2, 3, 4].map(i => { const a = (i / 5) * TAU, r = 0.217; return bar([sin(a) * r, 0.425, cos(a) * r], [sin(a + (i % 2 ? 0.14 : 0)) * r, 0.485, cos(a + (i % 2 ? 0.14 : 0)) * r], 0.012, 0.012, { k: 0.006, paint: LEAD }); }),
  box([0, 0.9, 0], [0.075, 0.09, 0.05], 0.03, { k: 0.05, paint: LEAD }), cut(drum([0, 0.92, 0], 0.036, 0.2, 0.004, { to: [0, 0, 1] })),
  ring([0, 0.99, 0], 0.075, 0.021, { to: [1, 0, 0.25], paint: HEMP }), barnacles(9, (i, h) => { const a = h(1) * TAU, y = 0.08 + 0.4 * h(2), r = 0.25; return [[sin(a) * r, y, cos(a) * r], [sin(a), 0.1, cos(a)]]; }, { r: 0.022, seed: 4 }),
]), { name: 'sty_lead', h: 0.012, tris: 1000, tris2: 220, ao: 0.4 });

// ───── somebody asleep on the floor of the sea, on his back, with a sheet tucked up to his chin. The head at -z, the feet at +z
const sleeper = (name, o) => () => {
  const C = [0.015 * o.turn, 0.125, -0.74], w = o.wide, skin = flesh({ tone: o.skin, dead: 0.45, wet: 0.5, blue: 0.3, red: 0.15, veins: 0, seed: o.seed });
  // the face by itself, fine enough to be somebody's
  const face = make(new Group([
    ...head({ at: C, size: 0.235, face: V.norm([0.28 * o.turn, 1, 0.1]), up: [0, 0, -1], eyes: 'closed', ears: false, teeth: false, old: o.old, gaunt: 0.2, jaw: 0, skin, seed: o.seed }),
    limb([0, 0.09, -0.66], [0, 0.1, -0.5], [[0, 0.052], [1, 0.07]], { k: 0.03, paint: skin }), ball([C[0], 0.085, C[2] - 0.055], [0.098, 0.082, 0.088], { k: 0.012, paint: { c: o.tint, rough: 0.7, lay: LAY.kelp, scl: 9, tone: (x, y, z) => 0.7 + 0.6 * noise(x * 60, y * 12, z * 60, 3) } }),
  ]), { name: name + '.head', h: 0.0075, tris: 1050, tris2: 110, ao: 0.2 });
  // hair, spread out as it came to lie
  const hair = Array.from({ length: o.locks }, (_, i) => { const h = k => hash(i, k, 2, o.seed), a = PI + ((i + 0.5) / o.locks - 0.5) * 3.5 + 0.2 * (h(1) - 0.5), l = o.hair * (0.6 + 0.8 * h(2)), sw = 1.3 * (h(3) - 0.5), k = 0.6 + 0.7 * h(4); return sheet(2, 5, (u, v) => { const b = a + sw * v * v, r = 0.075 + l * v, e = (u - 0.5) * 0.042 * (1 - 0.85 * v); return [C[0] + sin(b) * r + cos(b) * e, 0.1 * (1 - smooth(0, 0.3, v)) + 0.014 + 0.012 * h(5) + 0.01 * (1 - 4 * (u - 0.5) ** 2), C[2] - 0.03 + cos(b) * r - sin(b) * e]; }, () => ({ c: o.tint.map(q => q * k), rough: 0.45, lay: LAY.kelp, scl: 6, soft: 0.3 }), 0.003); });
  const body = make(new Group([
    // the body, as the sheet shows it
    ball([0, 0.09, -0.36], [0.235 * w, 0.145, 0.22], { k: 0.09, paint: LINEN }), ball([0, 0.1, -0.05], [0.2 * w, 0.13, 0.26], { k: 0.1, paint: LINEN }), ball([0, 0.09, 0.2], [0.21 * w, 0.125, 0.2], { k: 0.1, paint: LINEN }),
    [-1, 1].map(s => limb([s * 0.09 * w, 0.09, 0.24], [s * 0.085, 0.075, 0.92], [[0, 0.1], [0.45, 0.075], [0.55, 0.085], [1, 0.05]], { k: 0.1, paint: LINEN })), [-1, 1].map(s => ball([s * 0.085, 0.13, 0.95], [0.05, 0.12, 0.06], { k: 0.07, paint: LINEN })),
    // hands folded under it
    ball([0.02, 0.225, -0.2], [0.09, 0.045, 0.06], { k: 0.06, paint: LINEN }), [-1, 1].map(s => limb([s * 0.235 * w, 0.12, -0.4], [s * 0.05, 0.2, -0.2], [[0, 0.055], [0.5, 0.055], [1, 0.04]], { k: 0.07, paint: LINEN })),
    // where it lies spread on the floor, and the edge turned down under the chin
    box([0, 0.012, 0.18], [0.36 * w, 0.014, 0.82], 0.012, { k: 0.1, paint: LINEN }), rope([[-0.2 * w, 0.03, -0.5], [-0.15 * w, 0.15, -0.53], [0, 0.185, -0.55], [0.15 * w, 0.15, -0.53], [0.2 * w, 0.03, -0.5]], 0.03, { n: 12, k: 0.06, paint: { ...LINEN, c: [0.62, 0.6, 0.54], bump: undefined } }),
  ]), { name, h: 0.016, tris: 820, tris2: 220, ao: 0.35 });
  return [face, ...hair].reduce((a, b) => join(a, b), body);
};
M.sty_sleeperA = sleeper('sty_sleeperA', { hair: 0.3, locks: 26, tint: [0.12, 0.095, 0.065], skin: [0.6, 0.57, 0.52], turn: 0.7, old: 0.2, wide: 0.94, seed: 3 });
M.sty_sleeperB = sleeper('sty_sleeperB', { hair: 0.045, locks: 16, tint: [0.34, 0.33, 0.3], skin: [0.56, 0.52, 0.46], turn: -0.6, old: 0.9, wide: 1.12, seed: 8 });

// ───── the rope at the Bight. Each mark is a length of it along x, lying on the floor, with what she tied to it, and what has settled on both since
const R = 0.034;
const piece = (l, s = 0) => laid([[-l, R, 0.03 * sin(s)], [-l * 0.4, R * 1.05, 0.02 * cos(s * 2)], [l * 0.35, R * 1.05, -0.02], [l, R, 0.02 * sin(s * 3)]], R, { paint: HEMP, n: 26, turns: l * 4.2 });
const whip = (x, w = 0.05, p = TARRED, r = R * 1.16) => Array.from({ length: Math.round(w / 0.011) }, (_, i) => ring([x - w / 2 + (i + 0.5) * 0.011, R, 0], r, 0.0072, { to: [1, 0.05, 0.03], k: 0.002, paint: p }));
const crust = (n, l, seed, z = 0) => barnacles(n, (i, h) => { const x = lerp(-l, l, h(1)), a = lerp(-1.3, 1.3, h(2)); return [[x, R + cos(a) * R, sin(a) * R * 1.05 + z], [0.1 * (h(3) - 0.5), cos(a), sin(a)]]; }, { r: 0.021, seed });
const cloth = (c, o = {}) => ({ c, rough: 0.92, lay: LAY.cloth, scl: 10, soft: 0.3, ...o });
const mark = (name, l, seed, things, o = {}) => () => { const L = things(); return [].concat(make(new Group([piece(l, seed), crust(o.crust === undefined ? 16 : o.crust, l, seed), L.g || L]), { name, h: o.h || 0.0075, tris: o.tris || 1300, tris2: 200, ao: 0.25 }), L.m || []).reduce((a, b) => join(a, b)); };
// sixty: a school slate in its frame, written on both sides and still legible
M.sty_m60 = mark('sty_m60', 0.5, 1, () => {
  const T = 0.5, up = [0, cos(T), -sin(T)], at = (x, y, z = 0) => [x, 0.02 + y * cos(T) + z * sin(T), 0.16 - y * sin(T) + z * cos(T)];
  const WOOD = { c: [0.36, 0.26, 0.16], rough: 0.7, lay: LAY.wood, scl: 6, tone: (x, y, z) => 0.8 + 0.4 * noise(x * 20, y * 20, z * 20, 5) }, SLATE = { c: [0.075, 0.085, 0.095], rough: 0.55, lay: LAY.stone, scl: 4 }, CHALK = { c: [0.72, 0.74, 0.7], rough: 0.9, lay: LAY.stone, scl: 6 };
  const y = 0.15, g = [box(at(0, y), [0.2, 0.13, 0.008], 0.003, { to: up, side: [1, 0, 0], paint: SLATE })];
  for (const s of [-1, 1]) g.push(box(at(0, y + s * 0.135), [0.225, 0.017, 0.015], 0.005, { to: up, side: [1, 0, 0], paint: WOOD }), box(at(s * 0.208, y), [0.017, 0.135, 0.014], 0.005, { to: up, side: [1, 0, 0], paint: WOOD }));
  // four lines of small square writing, and a name
  for (let r = 0; r < 5; r++) for (let x = -0.16; x < (r === 4 ? -0.08 : [0.15, 0.12, 0.16, 0.09][r]); ) { const w = 0.012 + 0.03 * hash(r, Math.round(x * 1000), 3, 5); g.push(box(at(x + w / 2, y + 0.085 - r * 0.043, 0.0085), [w / 2, 0.0065, 0.002], 0.001, { to: up, side: [1, 0, 0], paint: CHALK, k: 0.001 })); x += w + 0.011; }
  for (const s of [-0.13, 0.13]) g.push(rope([at(s, y + 0.15, 0.012), [s * 0.95, 0.06, 0.02], [s * 0.9, R * 2.3, 0], [s * 0.9, 0.02, -0.04]], 0.007, { n: 8, paint: TARRED }), whip(s * 0.9, 0.034));
  return g;
}, { h: 0.0065, tris: 1900 });
// fifty: a teaspoon
M.sty_m50 = mark('sty_m50', 0.42, 2, () => {
  const TIN = { c: [0.7, 0.71, 0.7], rough: 0.24, metal: 0.95, lay: LAY.brass, scl: 5, tone: (x, y, z) => 0.62 + 0.5 * smooth(-0.2, 0.3, noise(x * 26, y * 26, z * 26, 3)) }, bowl = [0.02, 0.05, 0.27];
  return [whip(0, 0.06), limb([0, 0.085, -0.055], [0.012, 0.062, 0.2], [[0, 0.02, 0.006], [0.12, 0.015, 0.006], [0.5, 0.0085, 0.006], [1, 0.0095, 0.006]], { side: [1, 0, 0], k: 0.004, paint: TIN }), ball(bowl, [0.036, 0.02, 0.054], { k: 0.006, paint: TIN }), cut(ball([0.02, 0.066, 0.27], [0.031, 0.02, 0.048], { paint: TIN }), { k: 0.002 }), rope([[-0.02, 0.09, -0.02], [0.022, 0.1, 0.012], [-0.012, 0.09, 0.03]], 0.0062, { n: 7, paint: TARRED })];
}, { h: 0.006 });
// a strip of stuff laid over the rope and along the floor: f(u, v) → [x, y, z], u across, v along
const strip = (nu, nv, f, look) => sheet(nu, nv, f, look, 0.004);
// forty: yellow curtain, with swallows
M.sty_m40 = mark('sty_m40', 0.46, 3, () => ({ g: [whip(0, 0.05)], m: [strip(8, 26, (u, v) => { const s = (v - 0.32) * 1.35, a = (u - 0.5) * 0.24 * (1 - 0.35 * Math.exp(-((s / 0.12) ** 2))), hump = R * 2.5 * Math.exp(-((s / 0.075) ** 2)); return [a + 0.07 * sin(s * 4.1) + 0.02 * sin(s * 13), 0.012 + hump + 0.03 * max(0, sin(s * 11 + u * 1.6)) * smooth(0.06, 0.3, abs(s)) + 0.012 * sin(u * 17 + s * 5), s]; },
  (u, v) => { const x = u * 3, y = v * 15, i = Math.floor(x), j = Math.floor(y), a = x - i - 0.5 + 0.1 * (j % 2), b = y - j - 0.5, bird = abs(b + 0.5 * abs(a) - 0.12) < 0.1 - 0.16 * abs(a) && abs(a) < 0.4, k = 0.82 + 0.3 * noise(u * 9, v * 40, 1, 4), f = bird ? [0.09, 0.13, 0.24] : [0.86, 0.63, 0.13]; return { c: f.map(q => q * k), rough: 0.92, lay: LAY.cloth, scl: 9, soft: 0.45, ao: 0.75 + 0.25 * sin(v * 9) ** 2 }; })] }), { h: 0.0085, crust: 11 });
// thirty: a brass button, sewn on
M.sty_m30 = mark('sty_m30', 0.38, 4, () => {
  const BR = { c: [0.75, 0.52, 0.18], rough: 0.25, metal: 1, lay: LAY.brass, scl: 6 }, c = [0, R * 2.15, 0.012], t = V.norm([0, 0.86, 0.5]);
  return [whip(-0.045, 0.03), whip(0.045, 0.03), drum(c, 0.047, 0.008, 0.004, { to: t, paint: BR }), ring(V.mad(c, t, 0.006), 0.041, 0.0062, { to: t, k: 0.002, paint: BR }), [0, 1, 2, 3].map(i => { const a = (i / 4) * TAU + 0.4, F = [1, 0, 0], G = V.cross(t, F); return ball(V.add(V.mad(c, t, 0.0085), V.add(V.mul(F, cos(a) * 0.015), V.mul(G, sin(a) * 0.015))), 0.0055, { paint: TARRED, k: 0.001 }); })];
}, { h: 0.005, tris: 1300 });
// twenty: red flannel, hemmed
M.sty_m20 = mark('sty_m20', 0.4, 5, () => ({ g: [whip(0, 0.05)], m: [strip(6, 20, (u, v) => { const s = (v - 0.42) * 0.86, w = (u - 0.5) * 0.15 * (1 - 0.3 * Math.exp(-((s / 0.1) ** 2))); return [w - 0.05 * sin(s * 5), 0.011 + R * 2.5 * Math.exp(-((s / 0.07) ** 2)) + 0.022 * max(0, sin(s * 14 + 1 + u)) * smooth(0.05, 0.25, abs(s)) + 0.006 * sin(u * 12), s]; },
  (u, v) => { const hem = min(u, 1 - u) < 0.1 || min(v, 1 - v) < 0.045, k = (hem ? 0.72 : 1) * (0.8 + 0.35 * noise(u * 7, v * 26, 1, 6)); return { c: [0.62 * k, 0.075 * k, 0.06 * k], rough: 0.95, lay: LAY.wool, scl: 9, soft: 0.4 }; })] }), { h: 0.0085, crust: 12 });
// ten: a strip of leather with a hole in it
M.sty_m10 = mark('sty_m10', 0.36, 6, () => {
  const HIDE = { c: [0.21, 0.12, 0.065], rough: 0.5, lay: LAY.leather, scl: 6, tone: (x, y, z) => 0.7 + 0.5 * noise(x * 14, y * 14, z * 14, 5) };
  return [whip(0, 0.045), rope([[0.0, 0.016, -0.2], [0, 0.05, -0.08], [0, R * 2.35, 0], [0.005, 0.05, 0.08], [0.012, 0.02, 0.2], [0.02, 0.024, 0.3]], [0.006, 0.007, 0.008, 0.007, 0.007, 0.004], { n: 16, paint: HIDE }), limb([-0.004, 0.028, -0.2], [0, 0.066, -0.055], [[0, 0.032, 0.006], [1, 0.03, 0.007]], { side: [1, 0, 0], k: 0.012, paint: HIDE }), limb([0, 0.066, 0.055], [0.02, 0.022, 0.29], [[0, 0.03, 0.007], [0.7, 0.032, 0.006], [1, 0.02, 0.005]], { side: [1, 0, 0], k: 0.012, paint: HIDE }), cut(drum([0.014, 0.034, 0.225], 0.0125, 0.06, 0.002, { to: [0, 1, 0.2] }))];
}, { h: 0.0062 });
// the end: what is left of a hundred fathoms, in a low heap, and on top of it the end itself, cut through as clean as a cheese
M.sty_end = () => {
  const coil = [], N = 5;
  for (let k = 0; k < N; k++) { const P = [], r0 = 0.62 - k * 0.085, y = 0.04 + k * 0.058; for (let i = 0; i <= 22; i++) { const a = (i / 20) * TAU + k * 1.9, w = r0 * (1 + 0.1 * sin(a * 2 + k * 2.2) + 0.07 * noise(cos(a) * 2, sin(a) * 2, k, 4)); P.push([cos(a) * w * 1.18 + 0.05 * sin(k * 3), y + 0.022 * sin(a * 3 + k), sin(a) * w * 0.92 + 0.05 * cos(k * 2)]); } coil.push(rope(P, 0.04, { n: 44, k: 0.004, paint: HEMP })); }
  const END = [[0.3, 0.3, 0.32], [0.12, 0.37, 0.33], [-0.1, 0.405, 0.22], [-0.2, 0.42, 0.02], [-0.13, 0.455, -0.17], [0.03, 0.47, -0.24], [0.17, 0.475, -0.2]];
  const cutAt = [0.17, 0.475, -0.2], d = V.norm([0.14, 0.01, 0.045]);
  return make(new Group([
    coil, laid(END, 0.041, { paint: HEMP, n: 30, turns: 5 }), cut(box(V.mad(cutAt, d, 0.06), [0.06, 0.09, 0.09], 0.001, { to: [0, 1, 0], side: d, paint: { c: [0.78, 0.68, 0.48], rough: 0.95, lay: LAY.rope, scl: 9 } })),
    // the knife went through it; since then the sea has begun to close it
    barnacles(15, (i, h) => { const a = h(1) * TAU, r = 0.036 * sqrt(h(2)) + 0.012, F = V.norm(V.cross(d, [0, 1, 0])), G = V.cross(F, d), q = V.add(V.mad(cutAt, d, -0.012), V.add(V.mul(F, cos(a) * r), V.mul(G, sin(a) * r))); return [q, V.norm(V.add(d, V.mul(F, cos(a) * 0.5)))]; }, { r: 0.016, seed: 9 }),
    barnacles(46, (i, h) => { const a = h(1) * TAU, r = 0.66 - 0.4 * h(2), y = 0.09 + 0.3 * h(2); return [[cos(a) * r * 1.16, y, sin(a) * r * 0.92], V.norm([cos(a) * 0.4, 1, sin(a) * 0.4])]; }, { r: 0.026, seed: 11 }),
  ]), { name: 'sty_end', h: 0.011, tris: 3600, tris2: 700, ao: 0.4 });
};
// a rope that moves (class Tether in src/story/things.js): one bone to each ring, laid along z from 0 to 1. Three strands go round it, told by their colour alone
M.sty_line = () => {
  const N = 96, r = 0.021, ring_ = (sides, far) => {
    const m = { pos: [], nrm: [], col: [], mat: [], lay: [], scl: [], bi: [], bw: [], idx: [] };
    for (let j = 0; j < N; j++) for (let i = 0; i <= sides; i++) {
      const a = (i / sides) * TAU, s = (((i / sides) * 3 + j * 0.42) % 1 + 1) % 1, k = far ? 0.85 : 0.52 + 0.62 * sin(PI * s) + 0.16 * (hash(j, i % sides, 2) - 0.5);
      m.pos.push(cos(a) * r, sin(a) * r, j / (N - 1));
      m.nrm.push(cos(a), sin(a), 0);
      m.col.push(...HEMP.c.map(v => v * k), 0.9);
      m.mat.push(0.8 + 0.2 * k, 0, 0, 0.1);
      m.lay.push(LAY.rope);
      m.scl.push(8);
      m.bi.push(j, 0, 0, 0);
      m.bw.push(1, 0, 0, 0);
      if (i < sides && j < N - 1) { const p = j * (sides + 1) + i, q = p + sides + 1; m.idx.push(p, p + 1, q, p + 1, q + 1, q); }
    }
    const o = {}; for (const [k, T] of [['pos', Float32Array], ['nrm', Float32Array], ['col', Float32Array], ['mat', Float32Array], ['lay', Uint8Array], ['scl', Float32Array], ['bi', Uint8Array], ['bw', Float32Array], ['idx', Uint32Array]]) o[k] = T.from(m[k]);
    o.idx2 = far ? o.idx : new Uint32Array(0);
    if (far) o.idx = new Uint32Array(0);
    return o;
  };
  return join(ring_(7, false), ring_(3, true));
};
export default () => {
  const want = (process.env.ONLY || '').split(',').filter(Boolean), out = {};
  for (const k in M) if (!want.length || want.includes(k)) out[k] = M[k]();
  return out;
};
