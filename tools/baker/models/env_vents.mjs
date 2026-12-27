// The Foundry of Black Smokers: a bell works built among vents on the sea floor.
import { Group, V, TAU, ball, bar, box, cells, clamp, cut, drum, fbm, field, lathe, lerp, limb, noise, plate, ridge, ring, rope, smooth } from '../sdf.mjs';
import { make } from '../mesh.mjs';
import { distant } from '../far.mjs';
const { sin, cos, abs, max, min, PI, hypot } = Math;

const IRON = 3, BRASS = 4, WOOD = 10, ROPE = 14, SLAG = 23, SOOT = 24, MEMBRANE = 33, PLASTER = 34, STONE = 0;
// ───── what things are made of
const grey = s => (x, y, z) => 0.82 + 0.4 * fbm(x * 1.7, y * 1.7, z * 1.7, 3, s);
const ORE = {
  c: [0.2, 0.17, 0.17], rough: 0.86, lay: STONE, scl: 2.2, amp: 0.13,
  bump: (x, y, z) => 0.13 * fbm(x * 1.5, y * 0.8, z * 1.5, 4, 3) + 0.045 * ridge(x * 3.1, y * 1.6, z * 3.1, 2, 9),
  // sulphur on the ledges, rust below it
  tone: (x, y, z) => {
    const a = smooth(0.1, 0.45, fbm(x * 1.1, y * 0.7, z * 1.1, 3, 21)), b = smooth(0.05, 0.5, fbm(x * 0.9 + 7, y * 1.3, z * 0.9, 3, 33)), k = 0.8 + 0.5 * noise(x * 2.3, y * 2.3, z * 2.3, 4);
    return [k * (1 + a * 1.9 + b * 1.1), k * (1 + a * 1.35 + b * 0.25), k * (1 + a * 0.2 - b * 0.35)];
  },
};
const CLINKER = { c: [0.13, 0.115, 0.12], rough: 0.7, lay: SLAG, scl: 1.6, amp: 0.1, bump: (x, y, z) => 0.09 * fbm(x * 2, y * 2.6, z * 2, 3, 5), tone: grey(6), glow: 0 };
export const EMBER = { c: [1, 0.36, 0.07], rough: 0.9, glow: 0.85, lay: SLAG, scl: 2.4 };
export const MOLTEN = { c: [1, 0.5, 0.12], rough: 0.35, glow: 1, lay: SLAG, scl: 1.5 };
export const FE = { c: [0.2, 0.19, 0.2], rough: 0.56, metal: 0.75, lay: IRON, scl: 3, tone: (x, y, z) => { const r = smooth(0.05, 0.4, fbm(x * 2.6, y * 2.6, z * 2.6, 3, 12)); return [0.9 + r * 0.95, 0.9 + r * 0.2, 0.9 - r * 0.25]; } };
const EDGE = { c: [0.42, 0.39, 0.37], rough: 0.36, metal: 0.9, lay: IRON, scl: 3 };
export const BELL = {
  c: [0.52, 0.35, 0.16], rough: 0.38, metal: 0.92, lay: BRASS, scl: 2.4,
  tone: (x, y, z) => { const v = smooth(0, 0.42, fbm(x * 1.6, y * 0.6, z * 1.6, 3, 41)), k = 0.9 + 0.25 * noise(x * 5, y * 1.2, z * 5, 2); return [k * (1 - v * 0.55), k * (1 + v * 0.18), k * (1 + v * 1.05)]; },
};
const BRICK = {
  c: [0.36, 0.2, 0.15], rough: 0.88, lay: STONE, scl: 3, amp: 0.02,
  bump: (x, y, z) => { const a = Math.atan2(x, z) * 9, row = Math.floor(y / 0.2), f = abs(((y / 0.2) % 1 + 1) % 1 - 0.5) * 2, q = abs((((a + (row & 1) * 0.5) % 1) + 1) % 1 - 0.5) * 2; return -0.018 * max(smooth(0.8, 0.97, f), smooth(0.9, 0.98, q)); },
  tone: (x, y, z) => { const n = noise(Math.floor(y / 0.2) * 3.7, Math.floor(Math.atan2(x, z) * 9) * 1.9, 3), s = smooth(0.3, 2.8, y); return (0.95 + 0.32 * n) * (1.05 - 0.45 * s); },
};
export const CLAY = { c: [0.5, 0.36, 0.26], rough: 0.93, lay: PLASTER, scl: 2, amp: 0.02, bump: (x, y, z) => 0.018 * fbm(x * 5, y * 5, z * 5, 3, 8), tone: grey(14) };
export const PLANK = { c: [0.25, 0.17, 0.12], rough: 0.8, lay: WOOD, scl: 2.4, tone: grey(17) };
const SOOTY = { c: [0.07, 0.065, 0.07], rough: 0.95, lay: SOOT, scl: 2 };
const HEMP = { c: [0.4, 0.32, 0.22], rough: 0.9, lay: ROPE, scl: 5 };
const TUBE = { c: [0.72, 0.67, 0.55], rough: 0.7, soft: 0.25, lay: PLASTER, scl: 4, tone: (x, y, z) => 0.75 + 0.3 * smooth(0, 0.8, y) + 0.12 * sin(y * 38) };
const PLUME = { c: [0.56, 0.05, 0.07], rough: 0.5, soft: 0.6, glow: 0, lay: MEMBRANE, scl: 5 };
const glowing = (base, f) => ({ ...base, glow: f });

// heat that shows through the skin of a chimney, in seams that run upward
const seams = (s, lo, hi) => (x, y, z) => {
  const [a, b] = cells(x * 1.25, y * 0.5, z * 1.25, s);
  return 0.85 * smooth(0.15, 0.02, b - a) * smooth(lo, lo + 0.6, y) * smooth(hi, hi - 1.6, y) * smooth(-0.15, 0.3, noise(x * 0.8, y * 0.45, z * 0.8, s + 5));
};
const hot = (s, lo, hi, m = ORE) => {
  const g = seams(s, lo, hi), tone = m.tone;
  return { ...m, glow: g, tone: (x, y, z) => { const k = clamp(g(x, y, z) * 1.2) ** 1.5, t = tone ? tone(x, y, z) : 1, q = typeof t === 'number' ? [t, t, t] : t; return [lerp(q[0], 5, k), lerp(q[1], 2.1, k), lerp(q[2], 0.45, k)]; } };
};
// a flue from a to b with an open, burning mouth
function flue(a, b, r0, r1, m, o = {}) {
  const u = V.norm(V.sub(b, a)), t = V.mad(b, u, r1 * 2.2);
  return [
    limb(a, b, [[0, r0], [0.25, r0 * 0.78], [0.55, lerp(r0, r1, 0.62)], [0.8, r1 * 0.94], [1, r1 * 1.12]], { k: 0.22, paint: m, ...o }),
    cut(limb(V.mad(b, u, -r1 * 1.7), t, [[0, r1 * 0.35], [0.45, r1 * 0.7], [1, r1 * 1.05]], { k: 0.05, paint: { ...EMBER, tone: (x, y, z) => 0.75 + 0.35 * noise(x * 6, y * 6, z * 6, 3) } })),
  ];
}
const foot = (R, h, m, s = 1) => Array.from({ length: 5 }, (_, i) => { const a = i * 1.257 + s, r = R * (0.72 + 0.3 * noise(i * 3.3, s, 1)); return ball([sin(a) * r, h * 0.12, cos(a) * r], [R * 0.52, h * (0.8 + 0.4 * noise(i, s * 2, 7)), R * 0.46], { k: 0.3, paint: m, side: [cos(a), 0, -sin(a)] }); });

// a bell, mouth down, its lip at y 0
export function bell(R, H, o = {}) {
  const at = o.at || [0, 0, 0], up = o.to, m = o.paint || BELL, F = up ? { to: up } : {}, k = R / 0.55, u = up ? V.norm(up) : [0, 1, 0];
  const line = [[R, 0.02 * k], [R * 0.93, H * 0.12], [R * 0.79, H * 0.3], [R * 0.66, H * 0.52], [R * 0.6, H * 0.72], [R * 0.52, H * 0.86], [R * 0.3, H * 0.95], [0.01, H * 0.98]];
  const lip = [ring(V.mad(at, u, H * 0.05), R * 0.985, 0.03 * k, { ...F, k: 0.02, paint: { ...m, rough: 0.26 } }), ring(V.mad(at, u, H * 0.31), R * 0.8, 0.016 * k, { ...F, k: 0.008, paint: m }), ring(V.mad(at, u, H * 0.75), R * 0.61, 0.018 * k, { ...F, k: 0.008, paint: m }), ring(V.mad(at, u, H * 0.8), R * 0.585, 0.01 * k, { ...F, k: 0.006, paint: m })];
  const loops = up ? [] : [0, 1, 2].map(i => ring([at[0], at[1] + H * 1.04, at[2]], R * 0.17, 0.035 * k, { to: [cos(i * 1.047), 0, sin(i * 1.047)], k: 0.03, paint: m }));
  const clap = o.tongue === false ? [] : [bar(V.mad(at, u, H * 0.9), V.mad(at, u, H * 0.12), 0.022 * k, 0.03 * k, { paint: FE }), ball(V.mad(at, u, H * 0.05), [0.085 * k, 0.11 * k, 0.085 * k], { k: 0.03, paint: FE })];
  return [lathe(at, line, [0.045 * k, 0.026 * k, 0.03 * k], { ...F, paint: m }), lip, loops, clap];
}
// chain links, alternately turned, from the top down
const chain = (x, y0, y1, z, s = 1, m = FE) => {
  const out = [], step = 0.19 * s;
  for (let y = y1, i = 0; y > y0; y -= step, i++) {
    const a = i & 1 ? [1, 0, 0] : [0, 0, 1];
    out.push(ball([x, y, z], [0.075 * s, 0.135 * s, 0.03 * s], { side: a, paint: m }), cut(ball([x, y, z], [0.036 * s, 0.092 * s, 0.09 * s], { side: a, paint: m })));
  }
  return out;
};
const rivets = (n, R, y, r = 0.03, m = EDGE) => Array.from({ length: n }, (_, i) => ball([sin((i / n) * TAU) * R, y, cos((i / n) * TAU) * R], r, { paint: m }));
const beam = (a, b, w, d, m = FE, side) => { const u = V.sub(b, a); return box(V.lerp(a, b, 0.5), [w, V.len(u) / 2, d], 0.012, { to: u, side, paint: m }); };

// wherever stone burns it takes the slag's broken skin, and the shader lights the cracks in it
export const crust = v => {
  if (v.glow > 0.12) v.lay = SLAG;
};

export const M = {};
const add = (name, h, tris, tris2, list, o = {}) => (M[name] = () => make(new Group(list), { name, h, tris, tris2, ao: 0.7, touch: crust, ...o }));

// ───── what the ground made
{
  const m = hot(11, 0.4, 7.4);
  add('ven_smoker', 0.075, 6200, 1300, [
    foot(1.35, 1.15, m, 0.4),
    flue([0, 0, 0], [0.35, 8.4, -0.2], 1.25, 0.42, m),
    flue([0.6, 0.9, 0.2], [1.7, 5.1, 0.7], 0.6, 0.27, m),
    flue([-0.55, 1, 0.1], [-1.35, 6.3, 0.35], 0.62, 0.3, m),
    flue([-0.1, 1.6, -0.4], [-0.35, 4.3, -1.3], 0.5, 0.24, m),
    [[0.35, 2.9, 0.6, 0.95], [-0.2, 4.5, 0.15, 0.85], [0.3, 6.1, 0, 0.72]].map(([x, y, z, r]) => ball([x, y, z], [r, 0.15, r * 0.9], { k: 0.14, paint: ORE })),
  ]);
  const n = hot(23, 0.2, 4.6);
  add('ven_smokerb', 0.06, 4200, 900, [
    foot(1, 0.8, n, 2),
    flue([-0.3, 0, 0], [-0.75, 5.2, 0.2], 0.72, 0.26, n),
    flue([0.4, 0, 0.1], [0.8, 3.7, -0.15], 0.62, 0.24, n),
    flue([0.1, 0.3, 0.5], [0.3, 2.3, 1], 0.42, 0.18, n),
    ball([-0.45, 2.7, 0.1], [0.62, 0.11, 0.55], { k: 0.12, paint: ORE }),
  ]);
  const p = hot(37, 0.05, 1.7);
  add('ven_crag', 0.04, 1800, 440, [
    foot(0.6, 0.42, p, 5),
    [[-0.4, 1.7, 0.1, 0.13], [0.05, 1.25, -0.25, 0.11], [0.4, 0.95, 0.15, 0.1], [0, 0.75, 0.45, 0.09]].map(([x, y, z, r]) => flue([x * 0.6, 0, z * 0.6], [x, y, z], r * 2, r, p, { k: 0.1 })),
  ]);
}
{
  // slag tipped hot over the edge, one pour over another
  const lap = Array.from({ length: 13 }, (_, i) => { const x = -2.25 + (i % 7) * 0.74 + (i > 6 ? 0.36 : 0), hi = i > 6; return ball([x, hi ? 1.35 : 0.5, hi ? -0.3 : 0.12 + 0.18 * sin(i * 2.4)], [0.55, hi ? 1.05 + 0.35 * sin(i * 1.9) : 0.85, hi ? 0.65 : 0.8], { k: 0.09, paint: CLINKER }); });
  const crack = { ...CLINKER, glow: (x, y, z) => { const [a, b] = cells(x * 1.5, y * 1.1, z * 1.5, 61); return 0.75 * smooth(0.09, 0.015, b - a) * smooth(1.5, 0.3, y); }, tone: (x, y, z) => { const [a, b] = cells(x * 1.5, y * 1.1, z * 1.5, 61), k = smooth(0.09, 0.015, b - a) * smooth(1.5, 0.3, y); return [1 + 6 * k, 1 + 2 * k, 1]; } };
  add('ven_slagwall', 0.06, 3600, 800, [box([0, 0.7, -0.35], [2.5, 1, 0.5], 0.2, { paint: crack }), lap.map(s => Object.assign(s, { paint: crack }))]);
  add('ven_slag', 0.045, 1700, 420, [ball([0, 0.2, 0], [1.05, 0.75, 0.85], { paint: crack }), ball([0.5, 0.35, 0.35], [0.6, 0.62, 0.5], { k: 0.07, paint: crack }), ball([-0.55, 0.15, 0.4], [0.55, 0.45, 0.5], { k: 0.07, paint: crack }), ball([0.1, 0.75, -0.2], [0.5, 0.42, 0.45], { k: 0.07, paint: crack })]);
}
{
  // tube worms: the only thing here that has come to live
  const L = [];
  for (let i = 0; i < 13; i++) {
    const a = i * 2.4, r = 0.09 * Math.sqrt(i) * 1.25, h = 0.55 + 0.75 * abs(noise(i * 1.7, 4, 2)) + (i < 4 ? 0.3 : 0), b = [sin(a) * r * 1.9, h, cos(a) * r * 1.9];
    L.push(rope([[sin(a) * r, -0.05, cos(a) * r], [sin(a) * r * 1.2 + 0.05 * sin(i * 3), h * 0.5, cos(a) * r * 1.2], b], [0.04, 0.034, 0.045], { n: 4, k: 0.012, paint: TUBE }));
    L.push(limb(V.mad(b, [0, 1, 0], -0.01), V.add(b, [0.07 * sin(a), 0.24, 0.07 * cos(a)]), [[0, 0.028], [0.35, 0.05], [0.7, 0.07], [1, 0.03]], { k: 0.01, paint: { ...PLUME, amp: 0.03, bump: (x, y, z) => 0.026 * sin(Math.atan2(x - b[0], z - b[2]) * 6 + y * 14) * smooth(b[1] + 0.02, b[1] + 0.16, y) } }));
  }
  add('ven_worms', 0.018, 2100, 480, L, { ao: 0.3 });
}
// ───── what the bellfounders built
add('ven_stack', 0.06, 3000, 640, [
  drum([0, 0.5, 0], 1.05, 0.5, 0.05, { paint: BRICK }),
  lathe([0, 0, 0], [[0.86, 0.9], [0.72, 4.5], [0.6, 9.4], [0.74, 10], [0.62, 10.15]], 0.09, { paint: { ...FE, tone: (x, y, z) => { const s = smooth(6, 10, y), q = FE.tone(x, y, z); return q.map(v => v * (1 - 0.6 * s)); } } }),
  [1.6, 3.4, 5.2, 7, 8.8].map(y => [ring([0, y, 0], 0.9 - y * 0.03, 0.055, { paint: FE }), rivets(12, 0.95 - y * 0.03, y, 0.035)]),
  drum([0, 9.7, 0], 0.55, 0.08, 0.02, { paint: EMBER }),
  beam([0.9, 0, 0.55], [0.55, 9, 0.35], 0.025, 0.025), beam([0.6, 0, 0.95], [0.32, 9, 0.6], 0.025, 0.025),
  Array.from({ length: 17 }, (_, i) => { const t = i / 17; return bar([0.89 - 0.35 * t, 0.5 * i + 0.3, 0.55 - 0.2 * t], [0.6 - 0.28 * t, 0.5 * i + 0.3, 0.95 - 0.35 * t], 0.022, 0.022, { paint: FE }); }),
]);
{
  const mouth = [0, 0.95, 1.5];
  add('ven_furnace', 0.05, 6000, 1300, [
    drum([0, 0.2, 0], 1.95, 0.22, 0.05, { paint: { ...BRICK, tone: () => 0.6 } }),
    lathe([0, 0, 0], [[1.6, 0.2], [1.55, 1.7], [1.05, 2.7], [0.62, 3.3], [0.58, 4.6], [0.7, 4.75]], 0.17, { paint: BRICK }),
    drum([0, 1.1, 0], 1.6, 0.95, 0.05, { paint: SOOTY }),
    box(mouth, [0.78, 0.72, 0.35], 0.08, { k: 0.03, paint: BRICK }), drum([0, 1.62, 1.5], 0.78, 0.35, 0.05, { to: [0, 0, 1], k: 0.03, paint: BRICK }),
    cut(box([0, 0.92, 1.5], [0.5, 0.52, 0.75], 0.04, { paint: { ...SOOTY, lay: SLAG, scl: 1.8, glow: (x, y, z) => 0.75 * smooth(1.5, 0.3, y), c: [0.62, 0.17, 0.03] } })), cut(drum([0, 1.42, 1.5], 0.5, 0.75, 0.04, { to: [0, 0, 1], paint: { ...SOOTY, lay: SLAG, scl: 1.8, glow: 0.22, c: [0.5, 0.13, 0.03] } })),
    ball([0, 0.5, 0.95], [0.5, 0.36, 0.4], { paint: { ...EMBER, amp: 0.06, bump: (x, y, z) => 0.06 * noise(x * 8, y * 8, z * 8, 5) } }),
    [0.7, 2, 2.75, 3.6].map((y, i) => [ring([0, y, 0], [1.76, 1.6, 1.2, 0.78][i], 0.045, { paint: FE }), rivets(16, [1.8, 1.64, 1.24, 0.82][i], y, 0.035)]),
    beam([-0.72, 0.4, 1.9], [-0.72, 1.9, 1.9], 0.05, 0.05), beam([0.72, 0.4, 1.9], [0.72, 1.9, 1.9], 0.05, 0.05), beam([-0.95, 1.98, 1.9], [0.95, 1.98, 1.9], 0.07, 0.06),
    // the lip it is tapped from, and what is left in it
    box([1.75, 0.55, 0.3], [0.55, 0.12, 0.24], 0.03, { side: [1, -0.2, 0], paint: BRICK }), box([1.8, 0.63, 0.3], [0.5, 0.045, 0.11], 0.02, { paint: MOLTEN }),
    // bellows
    box([-1.95, 0.75, -0.2], [0.5, 0.06, 0.42], 0.03, { to: [0.25, 1, 0], paint: PLANK }), box([-1.95, 0.42, -0.2], [0.5, 0.05, 0.42], 0.03, { paint: PLANK }), box([-1.95, 0.58, -0.2], [0.42, 0.16, 0.36], 0.05, { paint: { c: [0.2, 0.11, 0.08], rough: 0.7, lay: 6, scl: 3, amp: 0.03, bump: (x, y) => 0.025 * sin(y * 60) } }),
  ]);
}
add('ven_bell', 0.032, 3000, 700, [bell(1.05, 1.9), bar([0, 2.05, 0], [0, 2.55, 0], 0.05, 0.05, { paint: FE }), chain(0, 2.5, 4.6, 0, 1.5)]);
add('ven_bells', 0.012, 6200, 560, [
  bell(0.42, 0.72, { at: [0, 0, 0] }), chain(0, 0.8, 3.4, 0, 0.8),
  bell(0.3, 0.5, { at: [0.72, 0.85, 0.2] }), chain(0.72, 1.45, 3.4, 0.2, 0.7),
  bell(0.24, 0.4, { at: [-0.5, 1.2, -0.38] }), chain(-0.5, 1.7, 3.4, -0.38, 0.7),
  beam([-0.9, 3.42, -0.45], [1.1, 3.42, 0.3], 0.07, 0.07),
]);
add('ven_brokenbell', 0.032, 2000, 470, [
  bell(0.95, 1.65, { at: [0.2, 0.62, 0], to: [-0.86, 0.42, 0.28], tongue: false }),
  cut(field([1, 0.5, 0.75, 0.9], (x, y, z) => max(abs(x - 0.75 + 0.3 * sin(y * 7)) - 0.28 * smooth(-0.6, 1.4, z + 0.8 * y), 0.1 - z - 0.3), { paint: { ...BELL, rough: 0.3 } })),
  ball([-0.2, -0.12, 0], [1.3, 0.26, 0.95], { k: 0.05, paint: CLINKER }), ball([1.15, 0.08, 0.6], [0.12, 0.15, 0.12], { paint: FE }),
]);
{
  // gate: two trestles, a beam, a small bell on it that nobody goes under without looking up
  const leg = s => [beam([s * 3.35, -0.3, 0.75], [s * 3, 4.7, 0], 0.11, 0.08), beam([s * 3.35, -0.3, -0.75], [s * 3, 4.7, 0], 0.11, 0.08), beam([s * 3.24, 1.25, 0.6], [s * 3.24, 1.25, -0.6], 0.06, 0.05), beam([s * 3.1, 2.9, 0.32], [s * 3.1, 2.9, -0.32], 0.05, 0.05), box([s * 3.35, 0.02, 0], [0.32, 0.12, 1.02], 0.03, { paint: FE }), beam([s * 3.02, 3.4, 0], [s * 1.9, 4.68, 0], 0.06, 0.05)];
  add('ven_gate', 0.045, 4200, 950, [leg(-1), leg(1), beam([-3.7, 4.82, 0], [3.7, 4.82, 0], 0.16, 0.05), box([0, 4.98, 0], [3.7, 0.03, 0.19], 0.01, { paint: FE }), box([0, 4.66, 0], [3.7, 0.03, 0.19], 0.01, { paint: FE }), Array.from({ length: 13 }, (_, i) => ball([-3.6 + i * 0.6, 4.82, 0.06], 0.045, { paint: EDGE })), bell(0.34, 0.6, { at: [0, 3.7, 0] }), chain(0, 4.35, 4.6, 0, 0.8), box([-1.3, 4.6, 0], [0.12, 0.16, 0.12], 0.02, { paint: FE })]);
}
// These three can be broken, and brk_vents.mjs builds them again thing by thing out of the same shapes
export const MADE = {
  lamp: {
    legs: [0, 1, 2].map(i => { const a = i * 2.094 + 0.5; return rope([[sin(a) * 0.36, -0.05, cos(a) * 0.36], [sin(a) * 0.12, 0.7, cos(a) * 0.12], [sin(a) * 0.3, 1.36, cos(a) * 0.3]], 0.026, { n: 6, paint: FE }); }),
    collar: ring([0, 0.7, 0], 0.13, 0.022, { paint: FE }),
    bowl: lathe([0, 1.2, 0], [[0.05, 0], [0.2, 0.05], [0.31, 0.24], [0.35, 0.3]], 0.02, { paint: FE }),
    rim: ring([0, 1.5, 0], 0.35, 0.026, { paint: EDGE }),
    coals: ball([0, 1.44, 0], [0.29, 0.1, 0.29], { paint: { ...EMBER, amp: 0.035, bump: (x, y, z) => 0.035 * noise(x * 14, y * 14, z * 14, 3) } }),
  },
  mould: {
    clay: [lathe([0, 0, 0], [[1.02, 0], [0.97, 0.5], [0.8, 1.15], [0.62, 1.6], [0.3, 1.78], [0.22, 1.98]], 0.12, { paint: CLAY }), drum([0, 0.85, 0], 0.7, 0.8, 0.1, { paint: CLAY })],
    bands: [[0.28, 1.13], [0.86, 1.0], [1.36, 0.82]].map(([y, R]) => [ring([0, y, 0], R, 0.035, { paint: FE }), box([0, y, R + 0.04], [0.09, 0.07, 0.05], 0.01, { paint: FE })]),
    base: box([0, 0.03, 0], [1.25, 0.09, 1.25], 0.02, { paint: PLANK }),
    mouth: cut(ball([0, 2.02, 0], 0.19, { paint: { ...EMBER, glow: 0.7 } })),
  },
  crucibles: {
    pots: [[0, 0, 0, 1], [0.58, 0, 0.12, 0.9], [0.2, 0, 0.56, 0.85], [0.24, 0.55, 0.2, 0.8]].map(([x, y, z, s]) => lathe([x, y, z], [[0.02, 0.05 * s], [0.18 * s, 0.05 * s], [0.27 * s, 0.35 * s], [0.25 * s, 0.6 * s]], 0.035, { paint: { ...CLAY, c: [0.24, 0.2, 0.19] } })),
    melt: drum([0.58, 0.378, 0.12], 0.23, 0.03, 0.01, { paint: MOLTEN }),
    tongs: [bar([-0.55, 0.03, 0.5], [0.05, 0.62, -0.38], 0.02, 0.02, { paint: FE }), bar([-0.42, 0.03, 0.58], [0, 0.62, -0.34], 0.02, 0.02, { paint: FE })],
  },
};
add('ven_lamp', 0.02, 1700, 400, Object.values(MADE.lamp), { ao: 0.3 });
add('ven_mould', 0.035, 2000, 460, Object.values(MADE.mould));
add('ven_ladle', 0.035, 2600, 580, [
  lathe([0, 1.05, 0], [[0.02, 0], [0.55, 0.05], [0.68, 0.35], [0.72, 1]], 0.055, { paint: FE }), ring([0, 2.05, 0], 0.73, 0.05, { paint: EDGE }), ring([0, 1.55, 0], 0.76, 0.045, { paint: FE }),
  drum([0, 1.86, 0], 0.68, 0.06, 0.03, { paint: { ...MOLTEN, amp: 0.02, bump: (x, y, z) => 0.02 * noise(x * 5, 0, z * 5, 6) } }),
  bar([-1.15, 1.6, 0], [-0.7, 1.6, 0], 0.07, 0.07, { paint: FE }), bar([1.15, 1.6, 0], [0.7, 1.6, 0], 0.07, 0.07, { paint: FE }),
  [-1, 1].map(s => [beam([s * 1.05, -0.05, 0.6], [s * 1.05, 1.62, 0], 0.06, 0.06), beam([s * 1.05, -0.05, -0.6], [s * 1.05, 1.62, 0], 0.06, 0.06), beam([s * 1.05, 0.35, 0.46], [s * 1.05, 0.35, -0.46], 0.04, 0.04)]),
  beam([-1.05, 0.35, 0], [1.05, 0.35, 0], 0.04, 0.04), ring([1.32, 1.6, 0], 0.3, 0.028, { to: [1, 0, 0], paint: FE }), bar([1.32, 1.3, 0], [1.32, 1.9, 0], 0.02, 0.02, { paint: FE }), bar([1.32, 1.6, -0.3], [1.32, 1.6, 0.3], 0.02, 0.02, { paint: FE }),
  ball([0.35, 0, 0.15], [0.4, 0.07, 0.3], { paint: { ...CLINKER, glow: 0.25, c: [0.5, 0.15, 0.06] } }),
]);
add('ven_anvil', 0.022, 1300, 320, [
  drum([0, 0.28, 0], 0.36, 0.3, 0.03, { paint: PLANK }), ring([0, 0.42, 0], 0.37, 0.02, { paint: FE }), box([0, 0.64, 0], [0.24, 0.07, 0.15], 0.02, { k: 0.04, paint: FE }), box([0, 0.74, 0], [0.13, 0.12, 0.09], 0.02, { k: 0.05, paint: FE }), box([0, 0.88, 0], [0.33, 0.075, 0.12], 0.012, { k: 0.04, paint: EDGE }), limb([-0.3, 0.89, 0], [-0.66, 0.93, 0], [[0, 0.075], [1, 0.02]], { k: 0.02, paint: EDGE }),
  bar([0.12, 1.0, 0.02], [0.5, 1.02, 0.42], 0.018, 0.02, { paint: PLANK }), box([0.1, 1.02, 0], [0.13, 0.06, 0.06], 0.01, { side: [-0.7, 0, 0.7], paint: FE }),
]);
add('ven_crucibles', 0.025, 1800, 420, Object.values(MADE.crucibles));
add('ven_tub', 0.032, 2300, 520, [
  cut(box([0, 0.95, 0], [0.5, 0.45, 0.82], 0.03, { paint: SOOTY })), box([0, 0.78, 0], [0.56, 0.4, 0.88], 0.04, { paint: FE }), cut(box([0, 1.05, 0], [0.5, 0.45, 0.82], 0.03, { paint: SOOTY })),
  [-0.55, 0.55].map(z => box([0, 0.78, z], [0.6, 0.42, 0.045], 0.01, { paint: EDGE })), cut(box([0, 1.05, 0], [0.49, 0.45, 0.8], 0.03, { paint: SOOTY })),
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => drum([x * 0.5, 0.2, z * 0.52], 0.2, 0.045, 0.012, { to: [1, 0, 0], paint: EDGE })),
  [[-0.2, 1.02, 0.35, 0.3], [0.2, 1.05, -0.05, 0.32], [-0.1, 1, -0.45, 0.32], [0.15, 1.12, 0.5, 0.22]].map(([x, y, z, r]) => ball([x, y, z], [r, r * 0.8, r], { k: 0.02, paint: ORE, amp: 0.05, bump: (a, b, c) => 0.05 * noise(a * 7, b * 7, c * 7, 2) })),
  [-0.5, 0.5].map(x => box([x, -0.02, 0], [0.04, 0.05, 1.5], 0.01, { paint: FE })), [-1.1, -0.35, 0.4, 1.15].map(z => box([0, -0.07, z], [0.75, 0.05, 0.12], 0.02, { paint: PLANK })),
]);
add('ven_table', 0.022, 2200, 500, [
  [-0.3, 0, 0.3].map(z => box([0, 0.76, z], [1.05, 0.028, 0.14], 0.008, { paint: PLANK })), [-0.85, 0.85].map(x => [beam([x, 0, 0.34], [x, 0.74, -0.2], 0.04, 0.03, PLANK), beam([x, 0, -0.34], [x, 0.74, 0.2], 0.04, 0.03, PLANK)]), beam([-0.85, 0.36, 0], [0.85, 0.36, 0], 0.03, 0.03, PLANK),
  [[-0.75, 0.2], [-0.35, -0.22], [0.35, 0.24], [0.8, -0.15]].map(([x, z]) => [lathe([x, 0.79, z], [[0.02, 0.01], [0.045, 0.01], [0.05, 0.1]], 0.011, { paint: { c: [0.62, 0.62, 0.58], rough: 0.4, lay: PLASTER, scl: 4 } }), ring([x + 0.065, 0.845, z], 0.028, 0.008, { to: [0, 0, 1], paint: { c: [0.62, 0.62, 0.58], rough: 0.4 } })]),
  ball([0.08, 0.92, -0.02], [0.15, 0.13, 0.15], { paint: BELL }), rope([[0.2, 0.88, -0.02], [0.3, 0.92, -0.02], [0.34, 1.03, -0.02]], [0.026, 0.015], { k: 0.02, paint: BELL }), ring([-0.1, 0.94, -0.02], 0.075, 0.013, { to: [0, 0, 1], paint: BELL }), ball([0.08, 1.06, -0.02], 0.025, { paint: BELL }),
  box([0, 0.42, 0.85], [0.95, 0.025, 0.14], 0.01, { paint: PLANK }), [-0.7, 0.7].map(x => box([x, 0.2, 0.85], [0.03, 0.2, 0.12], 0.01, { paint: PLANK })),
]);
add('ven_scale', 0.03, 2600, 580, [
  box([0, 0.1, 0.2], [1.1, 0.1, 0.95], 0.02, { paint: FE }), box([0, 0.2, 0.2], [0.95, 0.03, 0.8], 0.01, { paint: { ...EDGE, amp: 0.008, bump: (x, y, z) => 0.007 * smooth(0.2, 0.8, sin((x + z) * 32) * sin((x - z) * 32)) } }),
  beam([-0.22, 0, -0.85], [-0.12, 2.1, -0.85], 0.07, 0.07), beam([0.22, 0, -0.85], [0.12, 2.1, -0.85], 0.07, 0.07),
  drum([0, 2.45, -0.82], 0.52, 0.1, 0.03, { to: [0, 0, 1], paint: BELL }), drum([0, 2.45, -0.735], 0.45, 0.03, 0.01, { to: [0, 0, 1], paint: { c: [0.76, 0.7, 0.55], rough: 0.6, lay: PLASTER, scl: 3, glow: 0.05 } }),
  Array.from({ length: 13 }, (_, i) => { const a = -2.3 + i * 0.383; return box([sin(a) * 0.38, 2.45 + cos(a) * 0.38, -0.7], [0.008, i % 3 ? 0.03 : 0.055, 0.008], 0.003, { to: [sin(a), cos(a), 0], paint: SOOTY }); }),
  bar([0, 2.45, -0.69], [-0.22, 2.7, -0.69], 0.018, 0.006, { paint: { c: [0.5, 0.06, 0.04], rough: 0.5 } }), ball([0, 2.45, -0.69], 0.035, { paint: BELL }), ring([0, 2.45, -0.72], 0.49, 0.035, { to: [0, 0, 1], paint: BELL }),
]);
add('ven_crane', 0.05, 3400, 760, [
  drum([0, 0.2, 0], 0.7, 0.25, 0.05, { paint: FE }), rivets(10, 0.58, 0.46, 0.045), limb([0, 0.3, 0], [0, 6.2, 0], [[0, 0.24], [0.15, 0.17], [1, 0.12]], { k: 0.05, paint: FE }),
  beam([0, 5.7, -1.1], [0, 5.7, 4.1], 0.09, 0.14, FE, [1, 0, 0]), beam([0, 3.6, 0.1], [0, 5.6, 2.6], 0.07, 0.07), beam([0, 6.2, 0], [0, 5.8, 3.9], 0.03, 0.03), beam([0, 6.2, 0], [0, 5.75, -1], 0.03, 0.03),
  box([0, 5.35, -1], [0.34, 0.42, 0.34], 0.04, { paint: ORE }), drum([0, 5.62, 3.7], 0.2, 0.05, 0.01, { to: [1, 0, 0], paint: EDGE }), chain(0, 3.3, 5.5, 3.7, 1.1),
  rope([[0, 3.25, 3.7], [0, 3.05, 3.7], [0, 2.85, 3.85], [0, 2.65, 3.72], [0, 2.75, 3.52]], [0.05, 0.075, 0.075, 0.06, 0.02], { paint: EDGE }),
  drum([0.32, 1.35, 0], 0.24, 0.13, 0.02, { to: [1, 0, 0], paint: FE }), bar([0.46, 1.35, 0], [0.62, 1.35, 0], 0.03, 0.03, { paint: FE }), bar([0.6, 1.35, 0], [0.6, 1.72, 0.12], 0.024, 0.024, { paint: FE }), bar([0.6, 1.72, 0.12], [0.8, 1.72, 0.12], 0.028, 0.028, { paint: PLANK }),
]);
add('ven_hook', 0.028, 1000, 260, [chain(0, 0.75, 4.4, 0, 1.2), ball([0, 0.66, 0], [0.1, 0.13, 0.07], { k: 0.03, paint: FE }), rope([[0, 0.6, 0], [0.02, 0.42, 0], [0.2, 0.22, 0], [0.04, 0.02, 0], [-0.17, 0.12, 0], [-0.19, 0.24, 0]], [0.05, 0.07, 0.075, 0.07, 0.04, 0.015], { k: 0.03, paint: EDGE })]);
// a channel the metal runs in. It joins end to end along z, three metres to a piece
add('ven_runnel', 0.035, 900, 260, [
  [-1, 1].map(s => box([s * 0.42, 0.06, 0], [0.13, 0.15, 1.52], 0.04, { paint: { ...BRICK, bump: (x, y, z) => -0.02 * smooth(0.86, 0.98, abs((((z / 0.38) % 1) + 1) % 1 - 0.5) * 2), tone: (x, y, z) => 0.8 + 0.3 * noise(Math.floor(z / 0.38) * 2.3, s, 1) } })),
  box([0, -0.03, 0], [0.34, 0.08, 1.52], 0.01, { paint: { ...MOLTEN, amp: 0.02, bump: (x, y, z) => 0.018 * noise(x * 6, 0, z * 3, 4), tone: (x, y, z) => { const k = smooth(0.12, 0.4, fbm(x * 4, 0, z * 1.6, 2, 5)); return [1 - 0.75 * k, 1 - 0.8 * k, 1 - 0.7 * k]; }, glow: (x, y, z) => 1 - 0.85 * smooth(0.12, 0.4, fbm(x * 4, 0, z * 1.6, 2, 5)) } }),
]);
add('ven_plate', 0.022, 420, 130, [box([0, 0, 0], [0.74, 0.03, 0.5], 0.012, { paint: { ...FE, amp: 0.008, bump: (x, y, z) => 0.007 * smooth(0.55, 0.9, abs(sin(x * 21 + z * 21))) * smooth(-0.2, 0.2, sin(x * 21 - z * 21)) } }), [[-0.66, -0.42], [0.66, -0.42], [-0.66, 0.42], [0.66, 0.42]].map(([x, z]) => ball([x, 0.03, z], [0.035, 0.016, 0.035], { paint: EDGE }))], { ao: 0.12 });
add('ven_clinker', 0.02, 420, 130, Array.from({ length: 9 }, (_, i) => { const a = i * 2.4, r = 0.13 * Math.sqrt(i) * 1.7, s = 0.05 + 0.07 * abs(noise(i * 2.1, 5, 9)); return ball([sin(a) * r, s * 0.4, cos(a) * r], [s * 1.3, s, s], { side: [cos(a * 2), 0, sin(a * 2)], paint: i % 4 === 1 ? { ...CLINKER, c: [0.75, 0.2, 0.05], glow: 0.45, bump: null, amp: 0 } : { ...CLINKER, amp: 0.02, bump: (x, y, z) => 0.02 * noise(x * 12, y * 12, z * 12, i) } }); }), { ao: 0.12 });
{
  // a long way off: the great furnace, its stacks, and one bell as large as a church
  const dim = c => ({ c, rough: 0.9, lay: STONE, scl: 0.5 }), D = dim([0.12, 0.1, 0.11]);
  add('ven_far', 0.35, 2600, 0, [
    [[-13, 17, 1.7], [-8, 25, 2.1], [6, 21, 1.8], [12, 29, 2.3], [17, 15, 1.5]].map(([x, y, r]) => [limb([x, -1, -2], [x * 1.03, y, -2], [[0, r * 1.5], [0.3, r], [1, r * 0.7]], { k: 0.8, paint: D }), ball([x * 1.03, y + r * 0.5, -2], r * 0.62, { paint: { ...EMBER, glow: 0.9 } })]),
    box([-1, 4, 0], [16, 5, 5], 0.6, { k: 1, paint: D }), box([-1, 9.6, 0], [9, 2, 4], 0.5, { k: 0.8, paint: D }),
    [-11, -7, -3, 1, 5, 9].map((x, i) => box([x, 3.4 + (i % 2) * 0.8, 5], [1, 1.9, 0.5], 0.2, { paint: { ...EMBER, glow: 0.75 } })),
    beam([-6.5, 12, 0], [-1, 22, 0], 0.5, 0.5, D), beam([8, 12, 0], [2, 22, 0], 0.5, 0.5, D), beam([-3.5, 21.6, 0], [4.5, 21.6, 0], 0.6, 0.6, D), bell(3.1, 5.4, { at: [0.5, 14, 0], tongue: false, paint: { ...BELL, glow: 0.05 } }),
  ], { ao: 3 });
}
// how far off each of them takes its far version, as its kit in src/regions/vents.js has it. What stands on the horizon (ven_far) has none
const lod = {
  ven_clinker: 8, ven_worms: 9, ven_plate: 9, ven_crucibles: 11, ven_anvil: 11, ven_crag: 12, ven_table: 12, ven_slag: 13, ven_lamp: 13, ven_hook: 13, ven_mould: 13, ven_brokenbell: 13, ven_tub: 13, ven_runnel: 13,
  ven_bells: 14, ven_ladle: 14, ven_scale: 14, ven_slagwall: 16, ven_smokerb: 17, ven_gate: 18, ven_bell: 18, ven_crane: 18, ven_smoker: 20, ven_furnace: 20, ven_stack: 22,
};
export default () => {
  const want = (process.env.ONLY || '').split(',').filter(Boolean), out = {};
  for (const k in M) if (!want.length || want.includes(k)) out[k] = lod[k] ? distant(M[k](), { name: k, lod: lod[k] }) : M[k]();
  return out;
};
