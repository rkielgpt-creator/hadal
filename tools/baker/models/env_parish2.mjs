// More of the Drowned Parish: its organ, its churchyard and the shell it christened people in.
import { Group, V, TAU, ball, bar, box, cut, drum, fbm, lathe, limb, noise, plate, ring, rope, smooth } from '../sdf.mjs';
import { make } from '../mesh.mjs';
import { distant } from '../far.mjs';
const { sin, cos, abs, max, PI } = Math;
const STONE = 0, IRON = 3, WOOD = 10, NACRE = 11, ROPE = 14, WAX = 18, GILT = 20, MOSS = 29, SILVER = 32;
const mottled = s => (x, y, z) => 0.8 + 0.45 * fbm(x * 1.7, y * 1.7, z * 1.7, 3, s);
const OAK = { c: [0.2, 0.13, 0.09], rough: 0.74, lay: WOOD, scl: 2, tone: mottled(3) };
const PALE = { c: [0.34, 0.28, 0.22], rough: 0.82, lay: WOOD, scl: 2.2, tone: mottled(9) };
const TIN = { c: [0.55, 0.58, 0.56], rough: 0.34, metal: 0.85, lay: SILVER, scl: 2.4, tone: (x, y, z) => { const v = smooth(0, 0.35, fbm(x * 2, y * 0.8, z * 2, 3, 11)), k = 1 - 0.45 * smooth(1.6, 0.4, y); return [k * (1 - 0.45 * v), k * (1 - 0.18 * v), k * (1 - 0.22 * v)]; } };
const GOLD = { c: [0.7, 0.48, 0.18], rough: 0.4, metal: 0.8, lay: GILT, scl: 3 };
const SLATE = { c: [0.25, 0.27, 0.27], rough: 0.86, lay: STONE, scl: 2.2, tone: (x, y, z) => { const m = smooth(0.02, 0.35, fbm(x * 2.2, y * 2.2, z * 2.2, 3, 21) + 0.2 * (0.7 - y)); return [1 - 0.12 * m, 1 + 0.03 * m, 1 - 0.25 * m]; }, amp: 0.02, bump: (x, y, z) => 0.012 * fbm(x * 7, y * 7, z * 7, 3, 4) };
const TURF = { c: [0.17, 0.2, 0.11], rough: 0.95, lay: MOSS, scl: 1.6, tone: mottled(13), amp: 0.04, bump: (x, y, z) => 0.035 * fbm(x * 4, y * 4, z * 4, 2, 5) };
const HEMP = { c: [0.42, 0.34, 0.23], rough: 0.92, lay: ROPE, scl: 5 };
const TALLOW = { c: [0.78, 0.7, 0.54], rough: 0.45, soft: 0.5, lay: WAX, scl: 4 };
const M = {};
// The organ. Its case is the after part of a ship and its pipes go up like masts
{
  const pipes = [];
  for (let i = -8; i <= 8; i++) {
    const q = abs(i), tower = q > 5 || q < 2, h = tower ? 5.5 - (q < 2 ? -0.7 : 0.16 * (q - 6)) - 0.16 * (q % 3) : 3.5 - 0.22 * abs(q - 3.5), r = tower ? 0.115 : 0.085, x = i * 0.265, z = tower ? 0.42 : 0.25;
    pipes.push(limb([x, 1.35, z], [x, 1.75, z], [[0, 0.03], [1, r]], { paint: TIN }), bar([x, 1.72, z], [x, h, z], r, r, { k: 0.02, paint: TIN }), cut(drum([x, h + 0.1, z], r * 0.8, 0.22, 0.01, { paint: { ...OAK, c: [0.02, 0.02, 0.02] } })), cut(box([x, 1.86, z + r], [r * 0.5, 0.045, r * 0.6], 0.01, { paint: { ...OAK, c: [0.02, 0.02, 0.02] } })));
  }
  const rib = s => rope([[s * 2.55, 0, -0.5], [s * 2.8, 2, -0.35], [s * 2.6, 4.2, -0.2], [s * 1.7, 5.9, -0.1], [0, 6.8, 0]], [0.17, 0.16, 0.14, 0.11, 0.09], { n: 16, k: 0.04, paint: OAK });
  M.par_organ = () => make(new Group([
    box([0, 0.65, -0.05], [2.35, 0.68, 0.72], 0.05, { paint: OAK }), box([0, 1.3, 0.12], [2.45, 0.09, 0.72], 0.03, { paint: PALE }), box([0, 2.9, -0.35], [2.35, 1.6, 0.1], 0.03, { paint: OAK }),
    [-1.75, -0.95, 0.95, 1.75].map(x => box([x, 0.65, 0.69], [0.3, 0.42, 0.04], 0.03, { paint: PALE })), rib(-1), rib(1), [-1.52, 0, 1.52].map((x, i) => box([x, i === 1 ? 2.2 : 2.35, 0.55], [i === 1 ? 0.42 : 0.55, 0.05, 0.05], 0.02, { paint: GOLD })),
    box([0, 0.98, 0.9], [0.78, 0.05, 0.3], 0.02, { paint: OAK }), box([0, 1.045, 0.94], [0.68, 0.025, 0.17], 0.008, { paint: { c: [0.75, 0.7, 0.58], rough: 0.5, lay: 27, scl: 4 } }), Array.from({ length: 9 }, (_, i) => box([-0.56 + i * 0.14, 1.075, 0.88], [0.028, 0.018, 0.1], 0.006, { paint: { ...OAK, c: [0.03, 0.03, 0.03] } })),
    box([0, 0.5, 1.75], [0.7, 0.045, 0.17], 0.02, { paint: PALE }), [-0.55, 0.55].map(x => box([x, 0.24, 1.75], [0.05, 0.25, 0.14], 0.02, { paint: OAK })), [-0.98, 0.98].map(x => [drum([x, 1.2, 0.85], 0.045, 0.17, 0.01, { paint: TALLOW }), drum([x, 1.02, 0.85], 0.1, 0.02, 0.01, { paint: GOLD })]),
    pipes, ball([0, 6.85, 0.05], [0.24, 0.3, 0.2], { k: 0.05, paint: GOLD }),
  ]), { name: 'par_organ', h: 0.045, tris: 7600, tris2: 1500, ao: 0.7 });
}
// where they were christened: a clam as wide as a cart, on a coil of rope cut in stone
{
  const lip = a => 0.13 * cos(a * 9) , half = (tilt, y, z) => lathe([0, y, z], [[0.06, 0], [0.55, 0.1], [0.92, 0.36], [1.06, 0.62]], 0.05, { to: tilt, side: [1, 0, 0], reach: 0.2, warp: (a, h) => 0.085 * cos(a * 11) * smooth(0, 0.5, h), paint: { c: [0.66, 0.62, 0.56], rough: 0.4, soft: 0.2, lay: NACRE, scl: 1.8, tone: (x, q, w) => 0.85 + 0.25 * noise(x * 3, q * 3, w * 3, 2) } });
  M.par_font = () => make(new Group([
    drum([0, 0.1, 0], 0.95, 0.12, 0.04, { paint: SLATE }), [0.28, 0.42, 0.56].map((y, i) => ring([0, y, 0], 0.42 - i * 0.05, 0.1, { k: 0.02, paint: SLATE })), drum([0, 0.42, 0], 0.36, 0.3, 0.04, { paint: SLATE }),
    half([0, 1, 0.08], 0.66, 0), drum([0, 1.12, 0], 0.88, 0.02, 0.01, { paint: { c: [0.22, 0.62, 0.6], rough: 0.06, glow: 0.35, lay: 16, scl: 2 } }), half([0, 0.45, -1], 1.18, -0.86),
  ]), { name: 'par_font', h: 0.028, tris: 3000, tris2: 680, ao: 0.5 });
}
// graves: a rudder, an anchor and a plain stone, each with a low mound in front
{
  const mound = [ball([0, -0.08, 0.95], [0.48, 0.26, 0.95], { paint: TURF })];
  M.par_rudder = () => make(new Group([mound, plate([0, 0, 0], [[-0.3, -0.2], [0.5, -0.2], [0.56, 0.35], [0.42, 0.85], [0.08, 1.15], [-0.04, 1.3], [-0.06, 1.85], [-0.3, 1.85]], 0.055, { round: 0.02, paint: PALE }), [0.2, 0.6].map(y => box([0.06, y, 0.05], [0.4, 0.035, 0.03], 0.01, { paint: { c: [0.2, 0.16, 0.14], rough: 0.6, metal: 0.7, lay: IRON, scl: 3 } })), rope([[-0.33, 1.5, 0.06], [-0.18, 1.43, 0.09], [-0.03, 1.51, 0.06], [-0.17, 1.57, -0.08], [-0.33, 1.5, 0.02], [-0.36, 1.05, 0.12]], 0.022, { n: 14, paint: HEMP })]), { name: 'par_rudder', h: 0.026, tris: 1100, tris2: 280, ao: 0.4 });
  M.par_stone = () => make(new Group([mound, plate([0, 0, 0], [[-0.36, -0.2], [0.36, -0.2], [0.36, 0.72], [0.24, 0.94], [0, 1.05], [-0.24, 0.94], [-0.36, 0.72]], 0.075, { round: 0.02, paint: SLATE }), cut(ring([0, 0.68, 0.085], 0.14, 0.02, { to: [0, 0, 1], paint: SLATE })), cut(bar([0, 0.55, 0.09], [0, 0.88, 0.09], 0.018, 0.018, { paint: SLATE })), [0.36, 0.27, 0.18].map((y, i) => cut(box([0, y, 0.085], [0.2 - i * 0.04, 0.014, 0.02], 0.005, { paint: SLATE }))), drum([0.22, 0.16, 0.4], 0.035, 0.09, 0.01, { paint: TALLOW })]), { name: 'par_stone', h: 0.024, tris: 900, tris2: 240, ao: 0.4 });
  const flank = Array.from({ length: 5 }, (_, i) => box([-0.72 + i * 0.36, 0.42, 0.66], [0.13, 0.24, 0.03], 0.03, { paint: SLATE }));
  // a captain, and the ship he would not leave, both in stone
  M.par_tomb = () => make(new Group([
    box([0, 0.1, 0], [1.25, 0.12, 0.85], 0.03, { paint: SLATE }), box([0, 0.45, 0], [1.02, 0.34, 0.62], 0.03, { paint: SLATE }), flank, flank.map(s => box([s.around[0], 0.42, -0.66], [0.13, 0.24, 0.03], 0.03, { paint: SLATE })), box([0, 0.83, 0], [1.14, 0.07, 0.74], 0.02, { paint: SLATE }),
    limb([-0.72, 1, 0], [0.86, 0.98, 0], [[0, 0.13, 0.2], [0.18, 0.17, 0.27], [0.5, 0.14, 0.22], [0.85, 0.12, 0.17], [1, 0.14, 0.13]], { side: [0, 1, 0], k: 0.05, paint: SLATE }), ball([-0.83, 1.07, 0], [0.13, 0.13, 0.11], { k: 0.04, paint: SLATE }), box([-0.86, 0.95, 0], [0.18, 0.06, 0.25], 0.04, { k: 0.02, paint: SLATE }),
    limb([-0.5, 1.13, 0.2], [-0.22, 1.18, 0.02], [[0, 0.06], [1, 0.045]], { k: 0.04, paint: SLATE }), limb([-0.5, 1.13, -0.2], [-0.22, 1.18, -0.02], [[0, 0.06], [1, 0.045]], { k: 0.04, paint: SLATE }),
    limb([-0.32, 1.27, 0], [0.42, 1.27, 0], [[0, 0.05], [0.4, 0.11], [1, 0.03]], { k: 0.03, paint: PALE }), bar([0, 1.32, 0], [0, 1.85, 0], 0.014, 0.01, { paint: PALE }), plate([0.02, 1.4, 0], [[0, 0], [0.24, 0.02], [0.2, 0.32], [0, 0.4]], 0.008, { paint: { c: [0.55, 0.5, 0.42], rough: 0.9, lay: 5, scl: 5 } }),
  ]), { name: 'par_tomb', h: 0.03, tris: 2600, tris2: 600, ao: 0.5 });
}
// how far off each of them takes its far version, as its kit has it
const lod = { par_organ: 20, par_font: 14, par_tomb: 14, par_rudder: 11, par_stone: 11 };
export default () => Object.fromEntries(Object.entries(M).map(([k, f]) => [k, distant(f(), { name: k, lod: lod[k] })]));
