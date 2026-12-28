// The Ringing Wood: glass sponges as high as steeples, what is left of those that fell, and the tools of the people who tuned them
import { stone, weathered } from './_stone.mjs';
import { TAU, V, Group, L_, PI, abs, ball, boulder, clamp, cos, fbm, hash, hex, join, lerp, make, max, min, mixc, noise, pack, pow, ramp3, sheet, shifted, sin, smooth, spine, stem } from './_clime.mjs';
import { limb } from '../sdf.mjs';
import { block, timber, turned, wood, lump } from './_laid.mjs';
const DEEP = hex('#3c565c'), MIDG = hex('#8fb0b2'), PALE = hex('#dfeceb'), LIT = hex('#d8fff6'), M = {};
const glassy = (t, k = 1) => ({ c: V.mul(ramp3(DEEP, MIDG, PALE, clamp(t)), k), rough: 0.16, lay: L_.GLASS, scl: 1.4 });
// a basket of glass thread: r(y) how wide at each height, over rings and ribs and two winding strands. h high
function basket({ h, r, ribs = 14, rings = 12, twist = 1.1, thick = 0.05, at = [0, 0, 0], s = 1, lean = [0, 0], skin = 0.9, door = null, glow = 0.5, crown = true, rows = 9 }) {
  const P = (a, y, k = 1) => { const R = r(clamp(y / h)) * k; return [at[0] + sin(a) * R + lean[0] * (y / h) ** 2 * h, at[1] + y, at[2] + cos(a) * R + lean[1] * (y / h) ** 2 * h]; };
  const shut = (a, y) => !door || abs(((a - door[0] + PI * 5) % TAU) - PI) > door[1] * (1 - 0.35 * (y / door[2]) ** 3) || y > door[2];
  const out = [], look = y => ({ ...glassy(0.25 + 0.75 * (y / h)), glow: 0.1 * glow + 0.25 * glow * smooth(0.7, 1, y / h) });
  for (let i = 0; i < ribs; i++) {
    const a = (i / ribs) * TAU + 0.1 * (hash(i, 1, s) - 0.5), y0 = shut(a, 0.1) ? -0.3 : door[2], f = spine(v => P(a + 0.12 * sin(v * 5 + i), lerp(y0, h, v)), [cos(a), 0, -sin(a)]);
    out.push(stem(f, v => thick * (1.25 - 0.5 * v), v => look(lerp(max(y0, 0), h, v)), { sides: 4, rows }));
  }
  for (const q of [-1, 1]) for (let i = 0; i < ribs / 3.5; i++) {
    const a0 = (i / (ribs / 3.5)) * TAU, f = spine(v => P(a0 + q * twist * v * PI, max(0.02, h * v), 1.03));
    let from = 0;
    if (door) for (let k = 0; k <= 40; k++) if (!shut(a0 + q * twist * (k / 40) * PI, (h * k) / 40)) from = (k + 1) / 40;
    out.push(stem(f, v => thick * 0.7, v => look(h * v), { sides: 3, rows: Math.round(rows * 2 * (1 - from)), from }));
  }
  for (let k = 1; k <= rings; k++) {
    const y = h * pow(k / rings, 1.05), n = r(1) < 0.8 ? 12 : 20, open = door && y < door[2], a0 = open ? door[0] + door[1] : 0, a1 = open ? door[0] + TAU - door[1] : TAU, big = k === rings ? 1.9 : k % 3 === 0 ? 1.25 : 0.75;
    out.push(sheet(n, 3, (u, v) => { const a = lerp(a0, a1, u), b = v * TAU, t = thick * big, [x, Y, z] = P(a, y, 1 + (sin(b) * t) / r(clamp(y / h))); return [x, Y + cos(b) * t, z]; }, () => look(y)));
  }
  // the skin inside the threads, thin as a lamp glass, lit from below
  if (skin) out.push(sheet(18, 8, (u, v) => { const a = door ? lerp(door[0] + door[1], door[0] + TAU - door[1], u) : u * TAU, y = lerp(door ? 0 : 0, h * 0.985, v); return P(a, y, skin); }, (u, v) => ({ ...glassy(0.15 + 0.6 * v, 0.7), soft: 0.55, ao: lerp(0.55, 1, v), glow: glow * (0.75 * pow(1 - v, 2) + 0.06) })));
  if (door && skin) out.push(sheet(18, 6, (u, v) => P(u * TAU, lerp(door[2], h * 0.985, v), skin * 0.99), (u, v) => ({ ...glassy(0.3 + 0.5 * v, 0.7), soft: 0.55, glow: glow * 0.12 })));
  if (crown) for (let i = 0; i < 5; i++) { // the sieve that shuts it above
    const a = (i / 5) * PI + 0.2, R = r(1), top = f => [at[0] + lean[0] * h + sin(a) * R * f, at[1] + h + 0.3 * R * (1 - f * f), at[2] + lean[1] * h + cos(a) * R * f];
    out.push(stem(spine(v => top(v * 2 - 1), [cos(a), 0, -sin(a)]), () => thick * 0.7, () => look(h), { sides: 3, rows: 6 }));
  }
  return out;
}
const beard = (n, r, len, s) => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU + hash(i, 1, s), R = r * lerp(0.85, 1.05, hash(i, 2, s)), l = len * lerp(0.6, 1.2, hash(i, 3, s)); return stem(spine(v => [sin(a) * (R + l * 0.8 * v), 0.35 * (1 - v) * (1 - v) - 0.05, cos(a) * (R + l * 0.8 * v)], [cos(a), 0, -sin(a)]), v => 0.02 * (1 - 0.7 * v), () => glassy(0.8), { sides: 3, rows: 3 }); });
// a steeple with a door in it. One can stand inside and hear everything
M.gls_minster = () => join(basket({ h: 15.5, r: t => 1.5 + 0.75 * sin(PI * pow(t, 0.8) * 0.8) + 0.3 * smooth(0.12, 0, t), ribs: 18, rings: 15, thick: 0.075, s: 2, lean: [0.03, 0.015], door: [PI, 0.52, 2.7], glow: 0.8, rows: 12 }), beard(16, 1.75, 0.9, 3));
// many pipes out of one foot, like the front of an organ
M.gls_organ = () => join([[0, 0, 11, 0.62], [1.05, 0.25, 8.4, 0.5], [-0.98, 0.35, 9.2, 0.52], [0.35, -0.95, 6.6, 0.46], [-0.75, -0.75, 5.2, 0.42], [1.5, -0.7, 4.4, 0.36], [-1.6, -0.1, 3.4, 0.36]].map(([x, z, h, r], i) => basket({ h, r: t => r * (0.72 + 0.35 * t + 0.32 * smooth(0.86, 1, t)), ribs: 7, rings: Math.round(h * 0.5), thick: 0.05, at: [x, 0, z], s: 11 + i, lean: [x * 0.016, z * 0.016], glow: 0.6, crown: false, rows: 5, skin: 0.88 })), beard(14, 1.7, 0.8, 7));
M.gls_spire = () => join(basket({ h: 7.6, r: t => 0.34 + 0.42 * sin(PI * pow(t, 0.7) * 0.86), ribs: 12, rings: 10, thick: 0.045, s: 21, lean: [0.05, 0], glow: 0.65 }), beard(9, 0.4, 0.5, 9));
// goblets with a fluted lip
const goblet = (h, R, n, s, at = [0, 0, 0], lean = 0, nu = 26, nv = 9) => shifted(sheet(nu, nv, (u, v) => { const a = u * TAU, y = h * v, r = R * (0.24 + 0.2 * v + 0.62 * pow(v, 2.6)) * (1 + 0.1 * smooth(0.35, 1, v) * cos(a * n) + 0.03 * sin(a * 3 + s)); return [sin(a) * r + lean * y * v, y - 0.12 + 0.05 * R * cos(a * n) * smooth(0.7, 1, v), cos(a) * r]; }, (u, v, k) => ({ ...glassy(0.1 + 0.9 * v, k ? 0.8 : 1), soft: 0.5, glow: 0.5 * smooth(0.9, 1, v) + (k ? 0.45 * smooth(0.6, 0.1, v) : 0), ao: k ? lerp(0.4, 1, v) : 1 }), 0.035), at);
M.gls_vase = () => join(goblet(3.3, 1.35, 11, 1), beard(9, 0.35, 0.5, 13));
M.gls_vases = () => join(goblet(2.1, 0.95, 9, 4), goblet(1.45, 0.7, 8, 6, [1.05, 0, 0.35], 0.12, 20, 7), goblet(1.0, 0.5, 7, 8, [0.2, 0, 1.0], -0.1, 16, 6), beard(7, 0.3, 0.4, 15));
M.gls_fingers = () => join(Array.from({ length: 9 }, (_, i) => { const a = i * 2.4, d = 0.2 * Math.sqrt(i), h = lerp(0.8, 2.3, hash(i, 1, 6)) * (1 - 0.06 * i), r = 0.13 + 0.05 * hash(i, 2, 6), l = 0.2 + 0.2 * hash(i, 3, 6); return sheet(7, 5, (u, v) => { const b = u * TAU, k = r * (0.8 + 0.3 * v + 0.35 * smooth(0.85, 1, v)); return [sin(a) * (d + l * v * v) + sin(b) * k, h * v - 0.1, cos(a) * (d + l * v * v) + cos(b) * k]; }, (u, v, k) => ({ ...glassy(0.15 + 0.85 * v, k ? 0.6 : 1), soft: 0.5, glow: k ? 0.5 * (1 - v) : 0.4 * smooth(0.9, 1, v) }), 0.02); }));
M.gls_cups = () => join(Array.from({ length: 6 }, (_, i) => { const a = i * 2.4, d = 0.24 * Math.sqrt(i); return goblet(lerp(0.3, 0.62, hash(i, 1, 3)), lerp(0.24, 0.4, hash(i, 2, 3)), 7, i, [sin(a) * d, 0, cos(a) * d], 0.2 * (hash(i, 3, 3) - 0.5), 14, 5); }));
// one that fell: the stump with its edge all splinters, and the rest of it round about
M.gls_broken = () => join(
  sheet(22, 5, (u, v) => { const a = u * TAU, top = 1.0 + 0.75 * noise(a * 1.7, 3, 1) + 0.55 * abs(((u * 13) % 1) - 0.5), y = top * v, r = 0.95 + 0.1 * v; return [sin(a) * r, y - 0.1, cos(a) * r]; }, (u, v, k) => ({ ...glassy(0.2 + 0.7 * v, k ? 0.6 : 1), soft: 0.4, glow: k ? 0.5 * (1 - v) : 0.15 * v }), 0.05),
  Array.from({ length: 12 }, (_, i) => { const a = i * 2.4, d = lerp(1.2, 2.5, hash(i, 1, 8)), w = lerp(0.2, 0.55, hash(i, 2, 8)), l = lerp(0.4, 1.1, hash(i, 3, 8)), t = lerp(-0.5, 0.6, hash(i, 4, 8)), b = hash(i, 5, 8) * TAU; return sheet(2, 3, (u, v) => { const x = (u - 0.5) * w * (1 - 0.75 * v), y = (v - 0.3) * l; return [sin(a) * d + cos(b) * x + sin(b) * y * cos(t), max(-0.05, 0.12 + y * sin(t) + 0.12 * (u - 0.5) ** 2), cos(a) * d - sin(b) * x + cos(b) * y * cos(t)]; }, (u, v) => ({ ...glassy(0.6 + 0.4 * v), soft: 0.4, glow: 0.1 }), 0.03); }));
M.gls_shards = () => join(Array.from({ length: 15 }, (_, i) => { const a = i * 2.4, d = 0.17 * Math.sqrt(i), l = lerp(0.1, 0.34, hash(i, 3, 5)), t = lerp(0.05, 1.1, hash(i, 4, 5)), b = hash(i, 5, 5) * TAU, w = l * 0.4; return sheet(1, 2, (u, v) => { const x = (u - 0.5) * w * (1 - 0.8 * v), y = v * l; return [sin(a) * d + cos(b) * x + sin(b) * y * cos(t), y * sin(t), cos(a) * d - sin(b) * x + cos(b) * y * cos(t)]; }, (u, v) => ({ ...glassy(0.7), glow: 0.08 }), 0.012); }));
// two that grew together over the road
M.gls_arch = () => join([-1, 1].map(q => { const f = spine(v => [q * 3.3 * cos(v * PI * 0.5) ** 0.8, 4.9 * sin(v * PI * 0.5) - 0.2, 0.25 * q * sin(v * 3)], [0, 0, 1]), R = v => 0.5 - 0.17 * v; return [0, 1, 2, 3, 4, 5, 6].map(i => stem(spine(v => { const [p, , X, Z] = f(v), a = (i / 7) * TAU + v * 2.2; return V.mad(V.mad(p, X, cos(a) * R(v)), Z, sin(a) * R(v)); }, [0, 0, 1]), () => 0.05, v => ({ ...glassy(0.3 + 0.6 * v), glow: 0.15 }), { sides: 4, rows: 10 })).concat(stem(f, v => R(v) * 0.86, v => ({ ...glassy(0.2 + 0.5 * v, 0.7), soft: 0.5, glow: 0.45 * (1 - v) ** 2 + 0.05 }), { sides: 9, rows: 9 }), Array.from({ length: 8 }, (_, k) => { const [p, T, X, Z] = f(0.08 + k * 0.12); return stem(spine(w => { const a = w * TAU * 0.999, r = R(0.08 + k * 0.12) * 1.04; return V.mad(V.mad(p, X, cos(a) * r), Z, sin(a) * r); }, T), () => 0.045, () => glassy(0.6), { sides: 3, rows: 12 }); })); }), beard(8, 0.4, 0.5, 5).map(m => shifted(m, [3.3, 0, 0])), beard(8, 0.4, 0.5, 6).map(m => shifted(m, [-3.3, 0, 0])));
const FELT = { base: [0.4, 0.45, 0.46], pale: [0.66, 0.71, 0.71], dark: [0.14, 0.17, 0.18], damp: [0.25, 0.3, 0.32], fresh: [0.52, 0.57, 0.58], soil: [0.52, 0.56, 0.55], bed: 0.34, cover: { much: 0.5, thick: 0.1, c: [[0.62, 0.69, 0.69], [0.92, 0.96, 0.94]], lay: L_.LIME, rough: 0.8, fringe: { n: 30, blades: 4, len: [0.14, 0.42], wide: 0.028, stand: 0.9, hang: 0, c: [[0.6, 0.72, 0.73], [0.96, 1, 0.99]], gleam: 0.12, soft: 0.35, lay: L_.GLASS, rough: 0.2 } } };
M.gls_rock = () => stone([1.4, 0.9, 1.05], { ...FELT, s: 14 });
M.gls_rockb = () => stone([0.9, 1.4, 0.8], { ...FELT, s: 18, bed: 0.48 });
M.gls_tor = () => stone([2.6, 2.2, 1.9], { ...FELT, s: 27, tris: 2100, masses: 5, tall: 1, breaks: 3, bed: 0.62, ledge: 0.16, joint: 1.4, cover: { ...FELT.cover, thick: 0.15, fringe: { ...FELT.cover.fringe, n: 44, len: [0.25, 0.8], wide: 0.05 } } });
// ───── the tuners
const ASH = { c: [0.4, 0.38, 0.35] };
// lengths of glass on a frame, from long to short. Whoever brushes by hears what the wood is tuned to
M.gls_chime = () => join([-1.45, 1.45].map(x => [timber([x, -0.2, 0.35], [x * 0.94, 2.55, 0], 0.045, 0.045, wood(2, [0, 1, 0], ASH)), timber([x, -0.2, -0.35], [x * 0.94, 2.55, 0], 0.045, 0.045, wood(3, [0, 1, 0], ASH))]), timber([-1.7, 2.5, 0], [1.7, 2.5, 0], 0.05, 0.05, wood(4, [1, 0, 0], ASH), { side: [0, 0, 1] }),
  Array.from({ length: 9 }, (_, i) => { const x = -1.15 + i * 0.29, l = 1.75 - i * 0.14; return [timber([x, 2.46, 0], [x, 2.3, 0], 0.006, 0.006, () => ({ c: [0.6, 0.56, 0.5], lay: L_.ROPE, scl: 5 })), sheet(6, 3, (u, v) => { const a = u * TAU, r = 0.055 + 0.018 * smooth(0.85, 1, v); return [x + sin(a) * r, 2.3 - l * v, cos(a) * r]; }, (u, v) => ({ ...glassy(0.9 - 0.4 * v), soft: 0.3, glow: 0.35 }))]; }), timber([1.0, 0.9, 0.3], [1.35, 1.5, 0.12], 0.014, 0.014, wood(6)), shifted(turned([[0, 0.02], [0.02, 0.07], [0.1, 0.075], [0.13, 0.02]], 8, () => ({ c: [0.66, 0.6, 0.5], rough: 0.95, lay: L_.CLOTH, scl: 5 })), [1.0, 0.82, 0.3]));
// a stool, a box of felt hammers and a fork as long as an arm
M.gls_bench = () => join([[-0.6, -0.25], [0.6, -0.25], [-0.6, 0.25], [0.6, 0.25]].map(([x, z], i) => timber([x * 1.1, -0.1, z * 1.1], [x, 0.52, z], 0.035, 0.035, wood(i, [0, 1, 0], ASH))), block([0, 0.56, 0], [0.78, 0.04, 0.34], wood(8, [1, 0, 0], ASH), { bev: 0.012 }),
  Array.from({ length: 5 }, (_, i) => { const x = -0.55 + i * 0.17, z = 0.06 * sin(i * 3); return [timber([x, 0.62, z - 0.2], [x + 0.03, 0.62, z + 0.12], 0.012, 0.012, wood(20 + i)), shifted(turned([[-0.05, 0.02], [-0.035, 0.045], [0.035, 0.05], [0.05, 0.02]], 7, () => ({ c: [0.7, 0.64, 0.54], rough: 0.95, lay: L_.CLOTH, scl: 5 })), [x + 0.03, 0.64, z + 0.16])]; }),
  [-1, 1].map(q => timber([0.45 + q * 0.045, 0.62, 0.22], [0.45 + q * 0.05, 1.45, 0.02], 0.014, 0.014, () => ({ c: [0.6, 0.62, 0.62], rough: 0.25, metal: 0.9, lay: L_.SILVER, scl: 2 }))), timber([0.45, 0.6, 0.23], [0.45, 0.4, 0.28], 0.016, 0.016, () => ({ c: [0.6, 0.62, 0.62], rough: 0.25, metal: 0.9, lay: L_.SILVER, scl: 2 })));
// a length of glass on three feet with a wick in it
M.gls_lamp = () => join([0, 1, 2].map(i => { const a = (i / 3) * TAU; return timber([sin(a) * 0.36, -0.12, cos(a) * 0.36], [sin(a) * 0.07, 1.35, cos(a) * 0.07], 0.024, 0.024, wood(i + 3, [0, 1, 0], ASH)); }), sheet(9, 6, (u, v) => { const a = u * TAU, r = 0.09 + 0.05 * sin(v * PI) + 0.06 * smooth(0.8, 1, v); return [sin(a) * r, 1.28 + 0.62 * v, cos(a) * r]; }, (u, v, k) => ({ ...glassy(0.7), soft: 0.6, glow: 0.35 + 0.6 * sin(v * PI) ** 2 }), 0.012));
M.gls_slab = () => block([0, 0, 0], [0.46, 0.045, 0.32], p => ({ c: V.mul([0.62, 0.65, 0.63], 0.8 + 0.4 * fbm(p[0] * 3, p[1] * 9, p[2] * 3, 3, 4)), rough: 0.7, lay: L_.STONE, scl: 2.2 }), { bev: 0.03, knocked: 0.06, s: 6 });
// the tallest of the wood, and the wood grew out of her
M.gls_crown = () => join(basket({ h: 31, r: t => 2.5 + 0.9 * sin(PI * pow(t, 0.8) * 0.85) + 0.7 * smooth(0.1, 0, t), ribs: 16, rings: 17, thick: 0.13, twist: 1.6, s: 71, glow: 1, rows: 14 }), [[3.6, 0.6, 21, 1.25], [1.0, 3.6, 17, 1.1], [-2.9, 2.2, 23, 1.3], [-3.1, -2.0, 15, 1.05], [0.9, -3.5, 19, 1.2]].map(([x, z, h, r], i) => basket({ h, r: t => r * (0.72 + 0.36 * t + 0.3 * smooth(0.88, 1, t)), ribs: 8, rings: Math.round(h * 0.42), thick: 0.08, at: [x, 0, z], s: 73 + i, lean: [x * 0.007, z * 0.007], glow: 0.8, crown: false, rows: 7 })), beard(18, 4.6, 1.6, 9));
export default pack(M, { gls_tor: 26, gls_crown: 70, gls_minster: 40, gls_organ: 34, gls_spire: 24, gls_arch: 24, gls_vase: 17, gls_vases: 14, gls_fingers: 12, gls_cups: 9, gls_broken: 14, gls_shards: 7, gls_rock: 13, gls_rockb: 13, gls_chime: 13, gls_bench: 10, gls_lamp: 12, gls_slab: 9 });
