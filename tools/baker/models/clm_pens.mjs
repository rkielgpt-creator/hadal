// The Quill Meadows: sea pens as high as masts, and what the scriveners left who came here to cut them
import { stone, weathered } from './_stone.mjs';
import { TAU, V, Group, L_, PI, ball, boulder, clamp, cos, fbm, hash, hex, join, lathe, lerp, make, max, min, mixc, noise, pack, pow, ramp3, sheet, sheetOn, shifted, sin, smooth, spine, stem, vane } from './_clime.mjs';
import { bar, limb, ring, rope } from '../sdf.mjs';
import { timber, wood, block, turned } from './_laid.mjs';
const PLUM = hex('#2c2240'), ROSE = hex('#8a4f62'), LILAC = hex('#8f86a8'), ICE = hex('#cfe9f2'), IVORY = hex('#d9ccbc'), CYAN = hex('#9fe8ff');
const M = {};
// one pen. h high, wide: its longest leaf, bow: how far its head hangs over, foot: how thick its stalk is where it stands
function pen({ h = 5, wide = 1, n = 16, bow = 0.22, side = 0.08, s = 1, foot = 0.1, lit = 0.9, tone = 0, gone = 0, at = [0, 0, 0], yaw = 0, from = 0.2, nu = 4, free = 0.22, rows = 12, bulb = 1 }) {
  const co = cos(yaw), si = sin(yaw), f = v => {
    const z = h * bow * pow(max(v, 0), 2.1), x = h * side * sin(v * 2.6 + s), y = h * v * (1 - 0.14 * bow * v * v) - 0.25;
    return [at[0] + x * co + z * si, at[1] + y, at[2] - x * si + z * co];
  }, line = spine(f, [co, 0, -si]), L = v => { const t = clamp((v - from) / (1 - from)); return wide * pow(sin(PI * pow(t * 0.93 + 0.05, 0.72)), 0.8) + 0.05 * wide; };
  const k0 = tone ? hex('#43243a') : PLUM, k1 = tone ? hex('#a5838c') : LILAC, k2 = tone ? hex('#f0dcd2') : ICE;
  return [
    stem(line, (v, a) => foot * (1 - 0.72 * v) * (1 + 0.9 * bulb * pow(max(0, 1 - v / 0.16), 1.6)) * (1 + 0.05 * cos(a * 5)), (v, u) => ({ c: V.mul(mixc(ROSE, IVORY, smooth(0.05, 0.3, v)), 0.8 + 0.25 * noise(u * 9, v * 30, s)), rough: 0.42, soft: 0.4, glow: 0.1 * lit * smooth(0.12, 0.5, v), ao: lerp(0.6, 1, smooth(0, 0.12, v)), lay: L_.FLESH, scl: 2 }), { sides: 7, rows }),
    vane(line, { n, from, len: L, s, gone, nu, free: free * wide * 1.2, hue: (v, u) => ramp3(k0, k1, k2, clamp(0.15 + 0.85 * u + 0.12 * sin(v * 20))), glow: (v, u) => lit * (0.35 + 0.65 * smooth(0.25, 0.9, v)) }),
  ];
}
// the greatest of them, as old as the meadow, with her daughters at her foot
M.pen_mother = () => join(pen({ h: 12.5, wide: 3.1, n: 25, bow: 0.2, s: 3, foot: 0.34, nu: 5, rows: 16, free: 0.16 }), pen({ h: 4.6, wide: 1.1, n: 11, bow: 0.34, s: 5, foot: 0.13, at: [1.5, 0, 0.5], yaw: 1.4, nu: 3 }), pen({ h: 3.2, wide: 0.85, n: 9, bow: 0.4, s: 8, foot: 0.1, at: [-1.2, 0, 0.9], yaw: -1.1, nu: 3, tone: 1 }));
M.pen_grey = () => join(pen({ h: 9.4, wide: 2.3, n: 20, bow: 0.42, side: 0.12, s: 11, foot: 0.26, nu: 4, tone: 1, rows: 14 }), pen({ h: 5.6, wide: 1.4, n: 13, bow: 0.3, s: 12, foot: 0.16, at: [-1.4, 0, -0.6], yaw: 2.4, nu: 3 }));
M.pen_tall = () => join(pen({ h: 5.4, wide: 1.25, n: 17, s: 21, bow: 0.24, foot: 0.13 }));
M.pen_tallb = () => join(pen({ h: 4.2, wide: 1.15, n: 14, s: 24, bow: 0.36, foot: 0.12, tone: 1 }), pen({ h: 2.3, wide: 0.62, n: 8, s: 25, bow: 0.3, foot: 0.07, at: [0.6, 0, 0.3], yaw: 1.7, nu: 3, tone: 1 }));
M.pen_trio = () => join([[0, 0, 3.4, 0.9, 0], [0.75, 0.35, 2.5, 0.72, 1.9], [-0.55, 0.6, 1.9, 0.6, -1.5]].map(([x, z, h, w, a], i) => pen({ h, wide: w, n: 10, s: 31 + i, foot: 0.08, at: [x, 0, z], yaw: a, nu: 3, bow: 0.3, tone: i === 1 ? 1 : 0, rows: 8 })));
// one that has come down, or leans across to look: its leaves hang from it like a curtain
M.pen_arch = () => {
  const f = v => { const a = PI * (0.02 + 0.96 * v); return [-cos(a) * 5.6, sin(a) * 5.3 * (1 - 0.1 * v) - 0.3, 0.5 * sin(v * 5)]; }, line = spine(f, [0, 0, 1]);
  return join(stem(line, v => 0.3 * (1 - 0.62 * v) * (1 + 0.8 * pow(max(0, 1 - v / 0.1), 1.5)), (v, u) => ({ c: V.mul(mixc(ROSE, IVORY, smooth(0.03, 0.25, v)), 0.85 + 0.2 * noise(u * 9, v * 40, 2)), rough: 0.42, soft: 0.35, glow: 0.12, lay: L_.FLESH, scl: 2 }), { rows: 20 }),
    vane(line, { n: 24, from: 0.12, len: v => 2 * pow(sin(PI * clamp(v * 0.9 + 0.06)), 0.7), rise: 0.15, curl: 0.3, over: 1.5, free: 0.5, s: 44, hue: (v, u) => ramp3(PLUM, LILAC, ICE, clamp(0.1 + u)), glow: () => 0.95, nu: 4 }));
};
// drawn in: they go back into the ground when they are hurt, and only the bulb is left
M.pen_bulbs = () => make(new Group(Array.from({ length: 7 }, (_, i) => {
  const a = i * 2.4, r = 0.24 * Math.sqrt(i) * 1.5, k = lerp(0.35, 0.8, hash(i, 2, 5)), x = sin(a) * r, z = cos(a) * r;
  return [lathe([x, -0.1, z], [[0.16 * k, 0], [0.27 * k, 0.22 * k], [0.24 * k, 0.52 * k], [0.1 * k, 0.78 * k]], 0.09 * k, { k: 0.05, paint: { c: ROSE, rough: 0.36, soft: 0.5, lay: L_.FLESH, scl: 3, amp: 0.02, bump: (p, y, q) => 0.02 * sin(y * 60 + sin(p * 9 + q * 7) * 1.5), tone: (p, y) => 0.55 + 0.7 * smooth(0, 0.5, y) } }), ball([x, 0.72 * k, z], [0.1 * k, 0.09 * k, 0.1 * k], { k: 0.05, paint: { c: CYAN, rough: 0.3, glow: 0.8, soft: 0.6, lay: L_.MEMBRANE, scl: 3 } })];
})), { h: 0.03, tris: 900, tris2: 220, ao: 0.4 });
// stones the current has polished, veined like the shell of a mussel
const SLATE = { base: [0.33, 0.33, 0.38], pale: [0.58, 0.58, 0.64], dark: [0.1, 0.1, 0.14], damp: [0.19, 0.19, 0.25], fresh: [0.46, 0.46, 0.52], soil: [0.26, 0.24, 0.31], bed: 0.3, ledge: 0.1, cover: { much: 0.42, thick: 0.1, c: [[0.3, 0.24, 0.36], [0.56, 0.49, 0.62]], lay: L_.WOOL, fringe: { n: 22, blades: 3, len: [0.12, 0.32], wide: 0.05, stand: 0.95, hang: 0.05, round: 1, c: [[0.3, 0.2, 0.42], [0.45, 0.86, 0.95]], gleam: 0.35, lay: L_.MEMBRANE } } };
M.pen_rock = () => stone([1.45, 0.95, 1.1], { ...SLATE, s: 5 });
M.pen_rockb = () => stone([0.95, 1.5, 0.85], { ...SLATE, s: 9, bed: 0.42 });
M.pen_tor = () => stone([2.7, 2.3, 1.9], { ...SLATE, s: 23, tris: 2100, masses: 5, tall: 1, breaks: 3, bed: 0.55, ledge: 0.17, joint: 1.5, cover: { ...SLATE.cover, thick: 0.16, fringe: { ...SLATE.cover.fringe, n: 30, len: [0.2, 0.6], wide: 0.09 } } });
// ───── the scriveners
const SHAFT = (x0, y0, z0, x1, y1, z1, s) => { const f = spine(v => [lerp(x0, x1, v), lerp(y0, y1, v), lerp(z0, z1, v) + 0.03 * sin(v * 3 + s)]); return [stem(f, v => 0.016 * (1 - 0.6 * v), () => ({ c: IVORY, rough: 0.4, lay: L_.IVORY, scl: 3 }), { sides: 4, rows: 3 }), vane(f, { n: 6, from: 0.4, len: v => 0.13 * pow(sin(PI * clamp(v * 0.8 + 0.12)), 0.6), over: 2.2, s, nu: 2, nv: 1, free: 0.02, hue: (v, u) => ramp3(hex('#4a3a58'), hex('#a58fb4'), IVORY, u), glow: () => 0.05 })]; };
// a frame of poles with cut quills hung up to dry, heads down
M.pen_rack = () => join(
  [-1.3, 1.3].map(x => [timber([x, -0.15, -0.5], [x * 0.96, 2.1, 0], 0.05, 0.05, wood(3)), timber([x, -0.15, 0.5], [x * 0.96, 2.1, 0], 0.05, 0.05, wood(4))]), timber([-1.6, 2.02, 0], [1.6, 2.06, 0], 0.045, 0.045, wood(5, [1, 0, 0]), { side: [0, 0, 1] }),
  Array.from({ length: 13 }, (_, i) => { const x = -1.2 + i * 0.2, l = lerp(0.9, 1.45, hash(i, 1, 4)); return SHAFT(x, 1.98, 0.03 * sin(i * 5), x + 0.05 * sin(i * 3), 1.98 - l, 0.06 * cos(i * 4), i); }));
// what they wrote on, washed and pegged out: fish skin, and most of the writing is still there
const page = (u, v, s) => { const line = floorish(v * 15), on = v > 0.12 && v < 0.9 && u > 0.1 && u < 0.88 && hash(line, 3, s) > 0.12 && u < 0.55 + 0.33 * hash(line, 5, s), ink = on && Math.abs(v * 15 - line - 0.5) < 0.2 && noise(u * 60, line * 3, s) > -0.25; return { c: ink ? hex('#2a1c34') : V.mul(hex('#cbb9a2'), 0.82 + 0.25 * fbm(u * 5, v * 5, s, 2)), rough: 0.55, lay: L_.FISHSKIN, scl: 1.6 }; }, floorish = Math.floor;
M.pen_pages = () => {
  const y = 2.5, post = (x, s) => [timber([x, -0.2, 0], [x + 0.06 * s, y + 0.15, 0.02], 0.05, 0.05, wood(7 + s)), timber([x - 0.32 * s, -0.1, 0.02], [x + 0.03, 1.2, 0], 0.03, 0.03, wood(9 + s))], line = u => [lerp(-3, 3, u), y - 0.26 * 4 * u * (1 - u) * 0.8, 0];
  return join(post(-3, 1), post(3, -1), stem(spine(line, [0, 0, 1]), () => 0.012, () => ({ c: [0.4, 0.34, 0.26], rough: 0.9, lay: L_.ROPE, scl: 5 }), { sides: 4, rows: 8 }), [0, 1, 2, 3, 4].map(i => { const a = 0.07 + i * 0.18, w = 0.13 + 0.02 * hash(i, 4, 2); return i === 3 ? null : sheetOn(line(a), line(a + w), 1.25 + 0.3 * hash(i, 1, 9), (u, v) => page(u, v, i + 2), { s: i * 2.1, nu: 9, nv: 15, free: 0.55 }); }));
};
// somebody's desk, cut from one stone, with the last page still on it and ink in the well
const slab = (c, h, k, i, F) => block(c, h, p => ({ c: V.mul([0.36, 0.33, 0.45], k * (0.78 + 0.45 * fbm(p[0] * 3, p[1] * 3, p[2] * 3, 3, i))), rough: 0.72, lay: L_.STONE, scl: 2.2 }), { bev: 0.03, knocked: 0.05, s: i, ...(F ? { F } : {}) });
M.pen_desk = () => { const t = 0.42, F = [[1, 0, 0], [0, cos(t), sin(t)], [0, -sin(t), cos(t)]]; return join(slab([0, 0.02, 0], [0.5, 0.14, 0.42], 0.8, 3), slab([0, 0.5, 0], [0.24, 0.4, 0.2], 1, 4), slab([0, 0.93, -0.02], [0.4, 0.09, 0.3], 0.95, 5), slab([0, 1.13, 0], [0.6, 0.065, 0.44], 1.1, 6, F), slab([0, 0.98, -0.43], [0.58, 0.05, 0.05], 1.15, 7, F),
  sheet(9, 13, (u, v) => { const x = lerp(-0.36, 0.36, u), q = lerp(0.34, -0.36, v); return [x, 1.13 + 0.075 / cos(t) - q * -0.445 + 0.012 * sin(u * 5) + 0.07 * pow(max(0, 0.25 - v) * 4, 2) * u, q * cos(t)]; }, (u, v) => ({ ...page(u, v, 21), soft: 0.1 })),
  shifted(turned([[0, 0.02], [0, 0.06], [0.07, 0.075], [0.12, 0.05], [0.13, 0.035], [0.09, 0.001]], 9, ([x, y]) => ({ c: y > 0.08 ? hex('#6c7aa8') : hex('#1a1028'), rough: 0.12, lay: L_.GLASS, scl: 2 })), [0.46, 1.32, 0.24]), SHAFT(0.46, 1.36, 0.24, 0.62, 2.02, 0.1, 3)); };
// what their paths are laid with: slates that were written full on both sides
M.pen_slate = () => slab([0, 0.0, 0], [0.42, 0.05, 0.3], 1.1, 12);
const STONEP = { c: [0.33, 0.3, 0.42], rough: 0.7, lay: L_.STONE, scl: 2.4, tone: (x, y, z) => 0.8 + 0.4 * fbm(x * 3, y * 3, z * 3, 3, 6) };
// a cask let into the ground, full of what is pressed out of cuttles, with the ladle left in it
M.pen_well = () => join(turned([[-0.1, 0.62], [0.42, 0.7], [0.5, 0.68], [0.5, 0.6], [0.3, 0.57]], 16, ([x, y, z], a) => ({ c: V.mul([0.3, 0.27, 0.36], 0.75 + 0.35 * noise(a * 6, y * 4, 3)), rough: 0.7, lay: L_.STONE, scl: 2 })),
  turned([[0.34, 0.6], [0.345, 0.3], [0.345, 0.001]], 16, () => ({ c: hex('#0c0716'), rough: 0.04, lay: L_.TAR, scl: 1 })), timber([0.2, 0.2, 0.1], [0.75, 1.15, 0.35], 0.022, 0.022, wood(12)), turned([[0.42, 0.75], [0.45, 0.78], [0.42, 0.8]], 14, () => ({ c: [0.2, 0.14, 0.12], rough: 0.8, lay: L_.IRON, metal: 0.4, scl: 2 })));
// the light on their paths: a cut quill stood in a stone, and a flask hung from its bow
M.pen_lamp = () => join(make(new Group([limb([0, -0.12, 0], [0, 0.42, 0], [[0, 0.27], [0.6, 0.2], [1, 0.13]], { paint: STONEP })]), { h: 0.05, tris: 240, tris2: 70, ao: 0.4 }),
  stem(spine(v => [0.75 * pow(v, 2.4), 0.3 + 2.25 * v - 0.35 * pow(v, 5), 0]), v => 0.034 * (1 - 0.7 * v), v => ({ c: mixc(ROSE, IVORY, v * 3), rough: 0.35, lay: L_.IVORY, scl: 3 }), { sides: 6, rows: 10 }), timber([0.74, 2.19, 0], [0.74, 1.93, 0], 0.006, 0.006, () => ({ c: [0.3, 0.26, 0.22], lay: L_.ROPE, scl: 5 })),
  shifted(turned([[1.6, 0.001], [1.6, 0.085], [1.68, 0.115], [1.8, 0.085], [1.88, 0.03], [1.94, 0.034]], 10, ([x, y]) => ({ c: y < 1.85 ? CYAN : [0.5, 0.45, 0.5], rough: 0.15, glow: y < 1.84 ? 1 : 0, lay: L_.GLASS, scl: 2 })), [0.74, 0, 0]));
// the queen of the meadow. She is seen from the edge of the forest, and all the others lean towards her
M.pen_queen = () => join(pen({ h: 35, wide: 6.6, n: 34, bow: 0.15, side: 0.03, s: 61, foot: 0.85, nu: 6, rows: 22, free: 0.12, from: 0.24 }), [[2.6, 0.8, 11, 2.5, 1.6], [-2.4, 1.2, 9, 2.1, -1.2], [0.8, -2.6, 8, 1.9, 2.8], [-1.6, -2.1, 6.2, 1.5, -2.4]].map(([x, z, h, w, a], i) => pen({ h, wide: w, n: 15, s: 64 + i, foot: 0.24, at: [x, 0, z], yaw: a, nu: 3, bow: 0.3, tone: i & 1, rows: 10 })));
export default pack(M, { pen_tor: 26, pen_queen: 70, pen_mother: 34, pen_grey: 30, pen_arch: 26, pen_tall: 18, pen_tallb: 16, pen_trio: 14, pen_bulbs: 9, pen_rock: 13, pen_rockb: 13, pen_rack: 11, pen_pages: 13, pen_desk: 11, pen_well: 11, pen_lamp: 13, pen_slate: 9 });
