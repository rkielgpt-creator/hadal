// What breaks in the Foundry, in its parts (src/game/breaks_kinds.js): crucibles, a mould with a bell in it, a basket of coals on three legs, a tub of water. The whole ones are
// in env_vents.mjs, and MADE there is what they are made of: each thing is made again by itself, and cut up.
import { Group, V, TAU, clamp, drum, fbm, hash, noise, smooth } from '../sdf.mjs';
import { make } from '../mesh.mjs';
import { Cleaver, crumble, splinters } from '../cleave.mjs';
import { Wreck } from './_crack.mjs';
import { BELL, CLAY, EMBER, MADE, STAVES, bell, crust } from './env_vents.mjs';
const { sin, cos, max, floor, sqrt, atan2, PI } = Math;

const UP = [0, 1, 0], flat = a => [sin(a), 0, cos(a)];
// one thing by itself, in the shade of the others
const one = (s, h, tris, others = [], o = {}) => make(new Group([s]), { h, tris, tris2: 0, ao: 0.7, touch: crust, shade: new Group([others]), log: false, ...o });
// baked clay breaks pale where it is dry, and red where it has been next to the metal
const DRY = { c: [0.47, 0.34, 0.27], rough: 0.95, lay: 34, scl: 5, tone: (x, y, z) => 0.75 + 0.5 * noise(x * 40, y * 40, z * 40, 3) }, POT = { ...DRY, c: [0.3, 0.2, 0.17] };
const RED = { c: [1, 0.34, 0.06], rough: 0.9, lay: 23, scl: 3, glow: (x, y, z) => 0.62 + 0.3 * noise(x * 9, y * 9, z * 9, 5), tone: (x, y, z) => 0.8 + 0.4 * noise(x * 13, y * 13, z * 13, 7) };
const COAL = { ...EMBER, glow: 0.95, tone: (x, y, z) => 0.8 + 0.4 * noise(x * 60, y * 60, z * 60, 4) };

// ───── three crucibles and one on top of them. In the second there is metal
function crucibles(W) {
  const { pots, melt, tongs } = MADE.crucibles, at = [[0, 0, 0, 1], [0.58, 0, 0.12, 0.9], [0.2, 0, 0.56, 0.85], [0.24, 0.55, 0.2, 0.8]];
  pots.forEach((s, k) => {
    const [x, y, z, q] = at[k], C = new Cleaver(one(s, 0.022, 500, [pots.filter(p => p !== s), melt]), { fine: 0.06 }), turn = hash(k, 3, 1, 1) * PI, cut = (a, i, test) => C.cut({ n: V.norm([cos(a), 0.12 * sin(i * 2.1), -sin(a)]), d: V.dot(V.norm([cos(a), 0.12 * sin(i * 2.1), -sin(a)]), [x, y + 0.3 * q, z]) + 0.02 * sin(i * 3.7), tear: crumble(k * 9 + i, 1) }, test), high = y + 0.3 * q;
    C.cut({ n: V.norm([0.22 * sin(turn), 1, 0.22 * cos(turn)]), d: V.dot(V.norm([0.22 * sin(turn), 1, 0.22 * cos(turn)]), [x, high, z]), tear: crumble(k * 9 + 8, 1.4) });
    for (const i of [0, 1, 2]) cut(turn + (i * PI) / 3 + 0.2 * sin(i + k), i, p => p.mid[1] > high);
    for (const i of [3, 4]) cut(turn + 0.5 + (i * PI) / 2, i, p => p.mid[1] < high && p.hi[1] > y + 0.12 * q);
    for (const p of C.pieces(0.0012, 2.5e-7)) W.part({ kind: 'shard', mat: 'clay', of: k, hold: 0.8 }, M => M.piece(p, { fresh: POT }));
  });
  W.part({ kind: 'melt', mat: 'iron', of: 1, hold: 0.5 }, M => new Cleaver(one(melt, 0.012, 150, [pots])).P.forEach(p => M.piece(p, {})));
  for (const s of tongs) W.part({ kind: 'tong', mat: 'iron', loose: true, pts: 12 }, M => new Cleaver(one(s, 0.014, 60, [pots])).P.forEach(p => M.piece(p, {})));
}

// ───── the mould: clay a hand thick, three iron bands round it, a floor of planks. The bell that was cast in it stands inside
const R = 0.72, H = 1.28, FOOT = 0.115, WALL = [[0, R + 0.045], [0.12, R * 0.95 + 0.04], [0.3, R * 0.81 + 0.035], [0.52, R * 0.68 + 0.03], [0.72, R * 0.62 + 0.03], [0.86, R * 0.54 + 0.03], [0.95, R * 0.34 + 0.05], [1.17, R * 0.2 + 0.05], [1.25, 0.1], [2, 0.09]];
const hollow = y => { // how far from its middle the clay begins
  const u = (y - FOOT) / H;
  for (let i = 1; i < WALL.length; i++) if (u < WALL[i][0]) { const [a, r] = WALL[i - 1], [b, q] = WALL[i]; return r + (q - r) * clamp((u - a) / (b - a)); }
  return 0.09;
};
function mould(W) {
  const { clay, bands, base, mouth } = MADE.mould, C = new Cleaver(one([clay, drum([0, 0.6, 0], 0.86, 0.55, 0.05, { paint: CLAY }), mouth], 0.035, 1700, [bands, base]), { fine: 0.18 }); // no gap between core and wall
  C.cut({ n: UP, d: FOOT }).drop(p => p.hi[1] < FOOT + 0.01);
  const N = 8, way = i => ((i % 4) / N) * TAU + 0.3 + 0.13 * sin((i % 4) * 2.7) + PI * floor(i / 4), mid = i => (way(i) + way(i + 1)) / 2;
  // into eight, like an orange
  for (let i = 0; i < 4; i++) { const a = way(i); C.cut({ n: [cos(a), 0, -sin(a)], d: 0, tear: crumble(i + 1, 1.7, 13) }); }
  const L = [], sector = p => { const a = atan2(p.mid[0], p.mid[2]); let b = 0, s = 9; for (let i = 0; i < N; i++) { const d = Math.abs(atan2(sin(a - mid(i)), cos(a - mid(i)))); if (d < s) { s = d; b = i; } } return b; };
  // the core is taken out of each, and the wall falls into three or four
  for (let i = 0; i < N; i++) {
    const n = flat(mid(i)), here = p => sector(p) === i;
    [0.52, 0.98, 1.4].forEach((y, j) => { const s = i * 3 + j, m = V.norm([0.4 * sin(s * 2.3), 1, 0.4 * cos(s * 1.7)]); C.cut({ n: m, d: V.dot(m, V.mad([0, y + 0.13 * sin(s * 1.9), 0], n, 0.8)), tear: crumble(s + 20, 1.7, 13) }, here); });
    C.cut({ n, d: 0.4, reach: 0.4, fine: 0.24, look: 'red', tear: (a, y) => sqrt(max(0.0004, hollow(y) ** 2 - a * a)) - 0.4 }, here);
    C.drop(p => here(p) && V.dot(n, p.mid) < hollow(p.mid[1]));
  }
  for (const p of C.pieces(0.06, 4e-6)) L.push(p);
  for (const p of L) W.part({ kind: 'clay', mat: 'clay', hold: p.mid[1] > 1.6 ? 0.8 : 1.1 }, M => M.piece(p, { fresh: DRY, red: RED }));
  bands.forEach((s, k) => {
    const B = new Cleaver(one(s, 0.024, 420, [clay]));
    B.cut({ n: [1, 0, 0.001], d: 0.02 * (k - 1) });
    for (const p of B.pieces(0.004)) W.part({ kind: 'band', mat: 'iron', hold: 1.3, pts: 12 }, M => M.piece(p, { fresh: { ...BELL, c: [0.2, 0.19, 0.2] } }));
  });
  W.part({ kind: 'floor', of: 1, pts: 12 }, M => new Cleaver(one(base, 0.035, 300, [clay])).P.forEach(p => M.piece(p, {})));
  // it is still hot when it sees the light: orange at the lip, where it is thickest, then red, and bronze already where it is thin. Flakes of black scale
  // lie on it and hold the light back
  const flake = (x, y, z) => smooth(0.02, 0.2, fbm(x * 6, y * 4.4, z * 6, 4, 71)), heat = (x, y, z) => clamp((1.02 * smooth(0.86, 0, (y - FOOT) / H) ** 1.15 + 0.12 * noise(x * 7, y * 6, z * 7, 2)) * (1 - 0.62 * flake(x, y, z)));
  const HEAT = [[0, [0.4, 0.27, 0.15]], [0.3, [0.55, 0.17, 0.05]], [0.65, [0.92, 0.24, 0.035]], [1, [1, 0.45, 0.1]]], c = BELL.c;
  const paint = { ...BELL, rough: 0.5, metal: 0.6, glow: (x, y, z) => 0.03 + 0.8 * heat(x, y, z) ** 1.6, tone: (x, y, z) => { const h = heat(x, y, z), k = (0.82 + 0.36 * noise(x * 24, y * 24, z * 24, 6)) * (1 - 0.35 * flake(x, y, z)); let i = 1; while (i < 3 && h > HEAT[i][0]) i++; const [a, A] = HEAT[i - 1], [b, B] = HEAT[i], u = clamp((h - a) / (b - a)); return [0, 1, 2].map(j => (k * (A[j] + (B[j] - A[j]) * u)) / c[j]); } };
  const B = new Cleaver(make(new Group([bell(R, H, { at: [0, FOOT - 0.01, 0], tongue: false, paint })]), { h: 0.02, tris: 3000, tris2: 0, ao: 0.4, log: false }), { fine: 0.1 });
  // where it will crack
  for (const [i, a] of [0.4, 2.3].entries()) B.cut({ n: V.norm([cos(a), 0.18 * (i ? -1 : 1), -sin(a)]), d: 0.12, tear: crumble(i + 60, 2.2, 9) });
  B.cut({ n: V.norm([0.2, 1, -0.3]), d: 0.78, tear: crumble(66, 2, 9) }, p => p.area > 0.35);
  for (const p of B.pieces(0.006, 6e-7)) W.part({ kind: 'bell', mat: 'bronze', of: 1, pts: 12 }, M => M.piece(p, { fresh: { ...BELL, rough: 0.55, c: [0.62, 0.44, 0.24], tone: (x, y, z) => 0.8 + 0.4 * noise(x * 50, y * 50, z * 50, 2) } }));
}

// ───── a basket of coals on three legs, each bent in at the waist where a ring holds them
function lamp(W) {
  const { legs, collar, bowl, rim, coals } = MADE.lamp, o = { ao: 0.3 }, solid = s => new Cleaver(s).P;
  legs.forEach((s, k) => {
    const C = new Cleaver(one(s, 0.013, 190, [bowl, coals], o));
    C.cut({ n: UP, d: 0.7 });
    for (const p of C.pieces(0.002)) W.part({ kind: 'leg', mat: 'iron', hold: 1.2 }, M => M.piece(p, { fresh: { ...BELL, c: [0.3, 0.28, 0.27] } }));
  });
  W.part({ kind: 'collar', mat: 'iron', hold: 1.2, pts: 12 }, M => solid(one(collar, 0.011, 160, [legs], o)).forEach(p => M.piece(p, {})));
  W.part({ kind: 'bowl', mat: 'iron', pts: 12, hold: 0.8 }, M => { for (const s of [bowl, rim]) solid(one(s, 0.014, s === bowl ? 420 : 260, [coals], o)).forEach(p => M.piece(p, {})); });
  const C = new Cleaver(one(coals, 0.016, 420, [bowl, rim], o), { fine: 0.06 });
  for (const [i, a] of [0.2, 1.3, 2.25].entries()) for (const d of i === 1 ? [0.02] : [-0.1, 0.08]) C.cut({ n: V.norm([cos(a), 0.25 * sin(i * 5 + d * 30), -sin(a)]), d: d + 0.36 * sin(i * 5 + d * 30), tear: crumble(i * 7 + d * 50, 1.1) });
  for (const p of C.pieces(0.0018, 3e-8)) W.part({ kind: 'coal', mat: 'stone', hold: 0.35 }, M => M.piece(p, { fresh: COAL }));
}

// ───── a tub of water: it opens at its seams, and every other stave snaps
const WOOD = { c: [0.46, 0.34, 0.21], rough: 0.85, lay: 10, scl: 7, tone: (x, y, z) => 0.7 + 0.6 * noise(x * 60, y * 60, z * 60, 3) };
function quench(W) {
  const { staves, base, water, hoops, rings, tongs } = MADE.quench, o = { ao: 0.35 }, solid = s => new Cleaver(s).P;
  const C = new Cleaver(one(staves, 0.016, 900, [hoops, base, water], o), { fine: 0.06 });
  for (let i = 0; i < STAVES / 2; i++) { const a = (i / STAVES) * TAU; C.cut({ n: [cos(a), 0, -sin(a)], d: 0 }); }
  const which = p => floor(((atan2(p.mid[0], p.mid[2]) / TAU + 1) * STAVES) % STAVES);
  for (let i = 0; i < STAVES; i++) if (i % 2 || i === 4) C.cut({ n: UP, d: 0.2 + 0.16 * hash(i, 2, 6), tear: splinters(i * 3 + 1, 0.9) }, p => which(p) === i);
  for (const p of C.pieces(0.0012, 2e-7)) W.part({ kind: 'stave', hold: p.mid[1] > 0.3 ? 0.9 : 1.1 }, M => M.piece(p, { fresh: WOOD }));
  hoops.forEach((s, k) => {
    const B = new Cleaver(one(s, 0.012, 260, [staves], o)), a = 0.7 + k * 1.3;
    B.cut({ n: [cos(a), 0, -sin(a)], d: 0.001 });
    for (const p of B.pieces(0.0012)) W.part({ kind: 'hoop', mat: 'iron', hold: 1.4, pts: 12 }, M => M.piece(p, { fresh: { ...BELL, c: [0.3, 0.28, 0.27] } }));
  });
  const D = new Cleaver(one(base, 0.016, 160, [staves], o), { fine: 0.1 });
  D.cut({ n: [1, 0, 0.2], d: 0.03, tear: splinters(8, 0.7) });
  for (const p of D.pieces(0.001)) W.part({ kind: 'board', hold: 0.8 }, M => M.piece(p, { fresh: WOOD }));
  W.part({ kind: 'water', mat: 'cloth', hold: 0.4 }, M => solid(one(water, 0.012, 120, [staves], o)).forEach(p => M.piece(p, {})));
  for (const s of rings) W.part({ kind: 'ring', mat: 'iron', hold: 1.2 }, M => solid(one(s, 0.008, 90, [staves], o)).forEach(p => M.piece(p, {})));
  for (const s of tongs) W.part({ kind: 'tong', mat: 'iron', loose: true, pts: 12 }, M => solid(one(s, 0.012, 60, [staves, water], o)).forEach(p => M.piece(p, {})));
}

export const M = {
  x_quench: () => {
    const W = new Wreck();
    quench(W);
    return W.done('x_quench', { touch: 0.012, tie: (a, b) => (a.kind === 'stave' && b.kind === 'stave' ? 0.8 : 1) });
  },
  x_crucibles: () => {
    const W = new Wreck();
    crucibles(W);
    return W.done('x_crucibles', { touch: 0.012 });
  },
  x_mould: () => {
    const W = new Wreck();
    mould(W);
    return W.done('x_mould', { touch: 0.02, seam: 0.3, across: (a, b) => a.kind === 'floor' || b.kind === 'floor', tie: (a, b) => (a.of && b.of ? 1e6 : 1) }); // the bell stands on its floor until the game says otherwise
  },
  x_lamp: () => {
    const W = new Wreck();
    lamp(W);
    return W.done('x_lamp', { touch: 0.012 });
  },
};
export default () => {
  const want = (process.env.ONLY || '').split(',').filter(Boolean), out = {};
  for (const k in M) if (!want.length || want.includes(k)) Object.assign(out, M[k]());
  return out;
};
