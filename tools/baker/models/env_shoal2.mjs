// More of the Shoal: what the sounders left when they stopped sounding.
import { Group, V, TAU, ball, bar, box, clamp, cut, drum, fbm, lathe, lerp, limb, noise, plate, ring, rope, smooth } from '../sdf.mjs';
import { make } from '../mesh.mjs';
import { cluster } from './_jars.mjs';
import { distant } from '../far.mjs';
const { sin, cos, abs, exp, PI } = Math;
const STONE = 0, IRON = 3, BRASS = 4, REEF = 9, NACRE = 11, GLASS = 16, BARNACLE = 21, MEMBRANE = 33;

const mottled = s => (x, y, z) => 0.8 + 0.45 * fbm(x * 1.6, y * 1.6, z * 1.6, 3, s);
const VERDIGRIS = {
  c: [0.44, 0.34, 0.17], rough: 0.42, metal: 0.9, lay: BRASS, scl: 2.6,
  tone: (x, y, z) => { const v = smooth(-0.05, 0.32, fbm(x * 2, y * 2, z * 2, 3, 41)); return [1 - v * 0.62, 1 + v * 0.35, 1 + v * 1.5]; },
};
const RUST = { c: [0.24, 0.17, 0.14], rough: 0.7, metal: 0.6, lay: IRON, scl: 3, tone: mottled(7) };
const CRUST = { c: [0.45, 0.45, 0.4], rough: 0.9, lay: BARNACLE, scl: 2.6, tone: mottled(12) };
const ROCK = { c: [0.24, 0.27, 0.27], rough: 0.9, lay: STONE, scl: 1.6, tone: mottled(3), amp: 0.04, bump: (x, y, z) => 0.035 * fbm(x * 3, y * 3, z * 3, 3, 9) };
const M = {};

// a shell as large as a chapel. The mouth is lit from somewhere further in
{
  const turns = 2.35, at = u => { const t = u * turns * TAU, R = 0.16 * exp(2.62 * u); return [R * cos(t + 0.7), R * sin(t + 0.7), 0.05 * sin(t * 2), R]; }, P = Array.from({ length: 45 }, (_, i) => at(i / 44)), end = at(1), back = at(0.972);
  const u = V.norm(V.sub(end.slice(0, 3), back.slice(0, 3))), rad = t => 0.105 * exp(2.62 * t) * 0.93, up = 1.5;
  const lift = p => [p[0], p[1] + up, p[2]], phase = (x, y) => Math.atan2(y - up, x);
  const SHELL = {
    c: [0.7, 0.62, 0.52], rough: 0.34, lay: NACRE, scl: 1.4, soft: 0.25, glow: 0.05, amp: 0.05,
    bump: (x, y) => 0.03 * sin(phase(x, y) * 26) * smooth(0.4, 1.4, Math.hypot(x, y - up)),
    tone: (x, y, z) => { const r = Math.hypot(x, y - up), k = smooth(-0.1, 0.5, sin(phase(x, y) * 9 + r * 1.8 + 1.4 * noise(x, y, z, 4))) * smooth(0.3, 0.8, r); return [1 - 0.42 * k, 1 - 0.62 * k, 1 - 0.66 * k]; },
  };
  const inner = { c: [0.5, 0.86, 0.82], rough: 0.24, lay: NACRE, scl: 1.6, glow: 0.4 };
  M.sho_shell = () => make(new Group([
    rope(P.map(p => lift(p)), rad, { n: 60, k: 0.03, paint: SHELL }),
    cut(limb(lift(V.mad(end.slice(0, 3), u, -0.9)), lift(V.mad(end.slice(0, 3), u, 1.6)), [[0, 0.3], [0.35, 0.98], [1, 1.35]], { k: 0.06, paint: inner })),
    ball([0, -0.1, 0], [2.2, 0.5, 1.1], { k: 0.12, paint: ROCK }), ball([-1.5, 0.1, 0.4], [0.7, 0.45, 0.6], { k: 0.1, paint: CRUST }),
  ]), { name: 'sho_shell', h: 0.045, tris: 5600, tris2: 1200, ao: 0.8 });
}
// the sounders' model of the sea: rings within rings, and one small lamp where the surface should be
{
  const c = [0, 2.9, 0], tilt = [[0.2, 1, 0.1], [1, 0.25, 0.3], [0.15, 0.4, 1], [0.8, 0.8, -0.3]], R = [2.05, 1.72, 1.4, 1.02];
  const list = [
    drum([0, 0.12, 0], 1.35, 0.16, 0.05, { paint: ROCK }), drum([0, 0.36, 0], 0.95, 0.12, 0.04, { k: 0.02, paint: ROCK }),
    lathe([0, 0, 0], [[0.5, 0.45], [0.2, 0.7], [0.15, 0.85]], 0.06, { k: 0.05, paint: VERDIGRIS }),
    [0, 1, 2].map(i => { const a = i * 2.094 + 0.3; return rope([[sin(a) * 0.55, 0.46, cos(a) * 0.55], [sin(a) * 1.25, 0.95, cos(a) * 1.25], [sin(a) * 1.72, 1.85, cos(a) * 1.72]], [0.075, 0.05, 0.06], { n: 9, paint: VERDIGRIS }); }),
    R.map((r, i) => [ring(c, r, 0.045, { to: tilt[i], paint: VERDIGRIS }), ring(c, r + 0.05, 0.02, { to: tilt[i], paint: VERDIGRIS })]),
    ball(c, 0.27, { paint: { c: [0.55, 0.95, 0.92], rough: 0.2, glow: 0.9, lay: GLASS, scl: 3 } }), bar(V.add(c, [0, -1.95, 0]), V.add(c, [0, 1.95, 0]), 0.022, 0.022, { paint: VERDIGRIS }),
    [[1.72, 0.9, 0.15], [1.4, 2.5, 0.12], [1.02, 4.2, 0.1], [2.05, 5.3, 0.17]].map(([r, a, s], i) => { const f = V.norm(tilt[(i + 1) % 4]), x = V.norm(V.cross(f, [0.3, 0.2, 1])), y = V.cross(f, x), p = V.add(c, V.add(V.mul(x, cos(a) * R[(i + 1) % 4]), V.mul(y, sin(a) * R[(i + 1) % 4]))); return ball(p, s, { paint: i % 2 ? CRUST : { ...VERDIGRIS, rough: 0.25, tone: null } }); }),
  ];
  M.sho_orrery = () => make(new Group(list), { name: 'sho_orrery', h: 0.032, tris: 4200, tris2: 950, ao: 0.6 });
}
// a diving bell with its lamp still burning, on its side in the sand
{
  const to = V.norm([0.42, 0.86, 0.1]), F = { to }, at = [0, 0.25, 0], P = d => V.mad(at, to, d), s = V.norm(V.cross(to, [0, 0, 1])), w = V.cross(s, to);
  const port = a => { const d = V.add(V.mul(s, sin(a)), V.mul(w, cos(a))), p = V.mad(P(1.3), d, 1.07); return [ring(p, 0.27, 0.05, { to: d, paint: VERDIGRIS }), drum(p, 0.25, 0.05, 0.01, { to: d, paint: { c: [1, 0.62, 0.24], rough: 0.15, glow: 0.75, lay: GLASS, scl: 3 } }), [0, 1, 2, 3, 4, 5].map(i => { const q = i * 1.047, e = V.cross(d, to); return ball(V.add(p, V.add(V.mul(to, 0.34 * cos(q)), V.mul(e, 0.34 * sin(q)))), 0.032, { paint: VERDIGRIS }); })]; };
  M.sho_bell = () => make(new Group([
    lathe(at, [[1.06, 0], [1.03, 1.2], [0.92, 1.9], [0.6, 2.35], [0.02, 2.5]], 0.07, { ...F, paint: { ...VERDIGRIS, c: [0.36, 0.3, 0.17] } }),
    [0.05, 0.75, 1.9].map((d, i) => ring(P(d), [1.1, 1.08, 0.96][i], 0.055, { ...F, paint: RUST })), [0.4, 2, 3.6, 5.2].map(port),
    ring(P(2.75), 0.24, 0.06, { to: w, paint: RUST }), [0, 1, 2, 3].map(i => { const a = i * 1.571 + 0.8, d = V.add(V.mul(s, sin(a)), V.mul(w, cos(a))); return ball(V.mad(P(-0.25), d, 1.05), [0.22, 0.24, 0.22], { k: 0.03, paint: RUST }); }),
    ball([0.1, -0.05, 0.1], [1.7, 0.32, 1.4], { k: 0.12, paint: ROCK }), ball([0.95, 0.35, 0.55], [0.35, 0.3, 0.35], { k: 0.09, paint: CRUST }),
  ]), { name: 'sho_bell', h: 0.034, tris: 4200, tris2: 950, ao: 0.6 });
}
// table corals, three storeys of them
{
  const T = { c: [0.52, 0.3, 0.38], rough: 0.75, lay: REEF, scl: 2.4, soft: 0.2, tone: (x, y, z) => { const r = Math.hypot(x, z), k = smooth(0.4, 1.2, r); return [0.75 + 0.55 * k, 0.75 + 0.9 * k, 0.8 + 0.7 * k]; }, amp: 0.05, bump: (x, y, z) => 0.04 * fbm(x * 4, y * 4, z * 4, 3, 5) };
  const top = (x, y, z, r) => [limb([x * 0.35, y - 0.95, z * 0.35], [x, y - 0.1, z], [[0, 0.15], [0.55, 0.1], [1, 0.17]], { k: 0.14, paint: T }), lathe([x, y, z], [[0.01, 0], [r * 0.6, 0.01], [r, 0.09]], 0.045, { k: 0.1, reach: 0.3, warp: a => 0.2 * r * noise(cos(a) * 1.7 + x * 5, sin(a) * 1.7, y * 3, 6) + 0.035 * r * cos(a * 17), paint: { ...T, glow: (a, b, c) => 0.12 * smooth(r * 0.75, r, Math.hypot(a - x, c - z)) } })];
  M.sho_table = () => make(new Group([ball([0, 0, 0], [0.7, 0.35, 0.6], { paint: ROCK }), top(0.1, 1.75, 0, 1.25), top(-0.65, 1.1, 0.4, 0.8), top(0.75, 0.8, -0.35, 0.72)]), { name: 'sho_table', h: 0.035, tris: 2600, tris2: 560, ao: 0.6 });
}
// jellies that hang where lamps would. Bell, frill and eight long threads
{
  const J = { c: [0.36, 0.72, 0.86], rough: 0.3, soft: 1, lay: MEMBRANE, scl: 3 }, H = [];
  for (let i = 0; i < 8; i++) { const a = i * 0.785, r = 0.34; H.push(rope([[sin(a) * r, 0, cos(a) * r], [sin(a + 0.3) * r * 0.8, -0.7, cos(a + 0.3) * r * 0.8], [sin(a - 0.2) * r * 1.05, -1.5 - (i % 3) * 0.25, cos(a - 0.2) * r * 1.05]], [0.018, 0.012, 0.005], { n: 6, k: 0.01, paint: { ...J, glow: 0.5 } })); }
  for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.4; H.push(rope([[sin(a) * 0.09, 0.16, cos(a) * 0.09], [sin(a) * 0.17, -0.35, cos(a) * 0.17], [sin(a + 1) * 0.1, -0.85, cos(a + 1) * 0.1]], [0.06, 0.05, 0.012], { n: 6, k: 0.03, paint: { ...J, c: [0.8, 0.5, 0.78], glow: 0.55 } })); }
  M.sho_jelly = () => make(new Group([lathe([0, 0, 0], [[0.43, -0.04], [0.47, 0.08], [0.38, 0.27], [0.2, 0.39], [0.01, 0.43]], 0.022, { warp: (a, y) => 0.03 * cos(a * 8) * smooth(0.25, -0.05, y), reach: 0.04, paint: { ...J, glow: (x, y, z) => 0.3 + 0.45 * smooth(0.55, 1, cos(Math.atan2(x, z) * 8)) } }), ball([0, 0.24, 0], [0.15, 0.1, 0.15], { k: 0.05, paint: { ...J, c: [1, 0.72, 0.5], glow: 0.9 } }), H]), { name: 'sho_jelly', h: 0.014, tris: 2200, tris2: 420, ao: 0.2 });
}
// lamp oil for the saints. They stand where src/game/breaks_kinds.js puts them, and break
M.sho_jars = cluster;
// how far off each of them takes its far version, as its kit has it
const lod = { sho_shell: 20, sho_orrery: 18, sho_bell: 16, sho_table: 13, sho_jelly: 12, sho_jars: 11 };
export default () => Object.fromEntries(Object.entries(M).map(([k, f]) => [k, distant(f(), { name: k, lod: lod[k] })]));
