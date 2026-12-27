// The Foundry of Black Smokers: a bell works built among vents on the sea floor.
import { Group, TAU, V, ball, bar, box, cut, drum, fbm, field, hash, lathe, lerp, limb, noise, ring, rope, smooth } from '../sdf.mjs';
import { make } from '../mesh.mjs';
import { distant } from '../far.mjs';
const { sin, cos, abs, max } = Math;

const IRON = 3, BRASS = 4, WOOD = 10, SLAG = 23, SOOT = 24, PLASTER = 34, STONE = 0;
// ───── what things are made of
const grey = s => (x, y, z) => 0.82 + 0.4 * fbm(x * 1.7, y * 1.7, z * 1.7, 3, s);
const CLINKER = { c: [0.13, 0.115, 0.12], rough: 0.7, lay: SLAG, scl: 1.6, amp: 0.1, bump: (x, y, z) => 0.09 * fbm(x * 2, y * 2.6, z * 2, 3, 5), tone: grey(6), glow: 0 };
export const EMBER = { c: [1, 0.36, 0.07], rough: 0.9, glow: 0.85, lay: SLAG, scl: 2.4 };
export const MOLTEN = { c: [1, 0.5, 0.12], rough: 0.35, glow: 1, lay: SLAG, scl: 1.5 };
export const FE = { c: [0.2, 0.19, 0.2], rough: 0.56, metal: 0.75, lay: IRON, scl: 3, tone: (x, y, z) => { const r = smooth(0.05, 0.4, fbm(x * 2.6, y * 2.6, z * 2.6, 3, 12)); return [0.9 + r * 0.95, 0.9 + r * 0.2, 0.9 - r * 0.25]; } };
const EDGE = { c: [0.42, 0.39, 0.37], rough: 0.36, metal: 0.9, lay: IRON, scl: 3 };
export const BELL = {
  c: [0.52, 0.35, 0.16], rough: 0.38, metal: 0.92, lay: BRASS, scl: 2.4,
  tone: (x, y, z) => { const v = smooth(0, 0.42, fbm(x * 1.6, y * 0.6, z * 1.6, 3, 41)), k = 0.9 + 0.25 * noise(x * 5, y * 1.2, z * 5, 2); return [k * (1 - v * 0.55), k * (1 + v * 0.18), k * (1 + v * 1.05)]; },
};
export const CLAY = { c: [0.5, 0.36, 0.26], rough: 0.93, lay: PLASTER, scl: 2, amp: 0.02, bump: (x, y, z) => 0.018 * fbm(x * 5, y * 5, z * 5, 3, 8), tone: grey(14) };
export const PLANK = { c: [0.25, 0.17, 0.12], rough: 0.8, lay: WOOD, scl: 2.4, tone: grey(17) };
const SOOTY = { c: [0.07, 0.065, 0.07], rough: 0.95, lay: SOOT, scl: 2 };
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
const beam = (a, b, w, d, m = FE, side) => { const u = V.sub(b, a); return box(V.lerp(a, b, 0.5), [w, V.len(u) / 2, d], 0.012, { to: u, side, paint: m }); };

// wherever stone burns it takes the slag's broken skin, and the shader lights the cracks in it
export const crust = v => {
  if (v.glow > 0.12) v.lay = SLAG;
};

export const M = {};
const add = (name, h, tris, tris2, list, o = {}) => (M[name] = () => make(new Group(list), { name, h, tris, tris2, ao: 0.7, touch: crust, ...o }));

// ───── what the bellfounders built (what the ground made is in env_smokers.mjs, what they threw away in env_slag.mjs, their stacks, the furnace and the whole moulds in env_works.mjs)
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
// the smiths cool their work in it. Fourteen staves, wet for so long that they are black at the foot and green above
export const STAVES = 14;
const stave = (x, z) => { const f = (Math.atan2(x, z) / TAU + 1) * STAVES, i = Math.floor(f); return [i % STAVES, 2 * abs(f - i - 0.5)]; };
const DAMP = {
  c: [0.225, 0.165, 0.112], rough: 0.6, lay: WOOD, scl: 3.2, amp: 0.012,
  bump: (x, y, z) => { const [i, u] = stave(x, z); return 0.007 * (hash(i, 3, 1) - 0.5) - 0.009 * smooth(0.84, 0.99, u) + 0.003 * fbm(x * 9, y * 2, z * 9, 2, i); },
  tone: (x, y, z) => { const [i, u] = stave(x, z), k = (0.66 + 0.6 * hash(i, 5, 2)) * (1 - 0.55 * smooth(0.8, 0.98, u)) * (0.8 + 0.4 * fbm(x * 8, y * 2.2, z * 8, 3, i + 2)), g = smooth(0.34, 0.06, y + 0.12 * noise(x * 6, y * 6, z * 6, 4)); return [k * (1 - 0.5 * g), k * (1 - 0.36 * g), k * (1 - 0.42 * g)]; },
};
const QUENCH = { c: [0.012, 0.021, 0.024], rough: 0.07, lay: STONE, scl: 1, tone: (x, y, z) => { const s = smooth(0.5, 0.75, fbm(x * 7, 1, z * 7, 3, 21)) * smooth(0.1, 0.34, Math.hypot(x, z)); return [1 + 7 * s, 1 + 4.4 * s, 1 + 3.4 * s]; } };
const side = y => 0.345 + 0.045 * (y / 0.5);
// These can be broken, and brk_vents.mjs builds them again thing by thing out of the same shapes
export const MADE = {
  quench: {
    staves: [
      lathe([0, 0, 0], [[side(0.01), 0.01], [side(0.25), 0.25], [side(0.5), 0.5]], 0.022, { paint: DAMP, reach: 0.02, lift: a => 0.02 * (hash(Math.floor((a / TAU + 1) * STAVES) % STAVES, 9, 4) - 0.5) }),
      [0, 1].map(k => { const a = (0.5 / STAVES + k / 2) * TAU, d = [sin(a), 0, cos(a)]; return box(V.add(V.mul(d, side(0.55)), [0, 0.55, 0]), [0.062, 0.075, 0.013], 0.012, { to: [0.09 * d[0], 1, 0.09 * d[2]], side: [d[2], 0, -d[0]], paint: DAMP }); }),
    ],
    base: drum([0, 0.065, 0], 0.34, 0.014, 0.004, { paint: DAMP }),
    water: drum([0, 0.412, 0], side(0.41) - 0.012, 0.01, 0.003, { paint: QUENCH }),
    hoops: [0.085, 0.3, 0.44].map(y => lathe([0, 0, 0], [[side(y) + 0.022, y - 0.02], [side(y) + 0.026, y + 0.02]], 0.007, { paint: FE })),
    rings: [0, 1].map(k => { const a = (0.5 / STAVES + k / 2) * TAU, d = [sin(a), 0, cos(a)]; return ring(V.add(V.mul(d, side(0.58) + 0.022), [0, 0.55, 0]), 0.045, 0.009, { to: d, paint: EDGE }); }),
    // a pair of tongs, left standing in it
    tongs: [bar([-0.12, 0.09, 0.05], [0.36, 0.8, 0.2], 0.013, 0.012, { paint: FE }), bar([-0.07, 0.09, 0.14], [0.31, 0.82, 0.1], 0.013, 0.012, { paint: FE })],
  },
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
add('ven_quench', 0.017, 2200, 420, Object.values(MADE.quench), { ao: 0.35 });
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
add('ven_hook', 0.028, 1000, 260, [chain(0, 0.75, 4.4, 0, 1.2), ball([0, 0.66, 0], [0.1, 0.13, 0.07], { k: 0.03, paint: FE }), rope([[0, 0.6, 0], [0.02, 0.42, 0], [0.2, 0.22, 0], [0.04, 0.02, 0], [-0.17, 0.12, 0], [-0.19, 0.24, 0]], [0.05, 0.07, 0.075, 0.07, 0.04, 0.015], { k: 0.03, paint: EDGE })]);
add('ven_plate', 0.022, 420, 130, [box([0, 0, 0], [0.74, 0.03, 0.5], 0.012, { paint: { ...FE, amp: 0.008, bump: (x, y, z) => 0.007 * smooth(0.55, 0.9, abs(sin(x * 21 + z * 21))) * smooth(-0.2, 0.2, sin(x * 21 - z * 21)) } }), [[-0.66, -0.42], [0.66, -0.42], [-0.66, 0.42], [0.66, 0.42]].map(([x, z]) => ball([x, 0.03, z], [0.035, 0.016, 0.035], { paint: EDGE }))], { ao: 0.12 });
// how far off each of them takes its far version, as its kit in src/regions/vents.js has it
const lod = {
  ven_plate: 9, ven_crucibles: 11, ven_quench: 11, ven_anvil: 11, ven_table: 12, ven_lamp: 13, ven_hook: 13, ven_brokenbell: 13,
  ven_bells: 14, ven_ladle: 14, ven_scale: 14, ven_bell: 18,
};
export default () => {
  const want = (process.env.ONLY || '').split(',').filter(Boolean), out = {};
  for (const k in M) if (!want.length || want.includes(k)) out[k] = lod[k] ? distant(M[k](), { name: k, lod: lod[k] }) : M[k]();
  return out;
};
