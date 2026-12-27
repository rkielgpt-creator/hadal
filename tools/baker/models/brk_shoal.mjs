// What breaks on the Shoal, in its parts (src/game/breaks_kinds.js): candles that stand in their own wax, what is left of somebody, and the jars of lamp oil
// that pilgrims set down before the saints. The first two are the old sculptures cut up; the jars are new, whole (jugs) and in pieces (x_jugs).
import { Group, V, TAU, ball, clamp, drum, fbm, hash, lathe, limb, noise, ring, rope, smooth } from '../sdf.mjs';
import { make } from '../mesh.mjs';
import { Cleaver, crumble } from '../cleave.mjs';
import { whole } from '../old.mjs';
import { Wreck } from './_crack.mjs';
import { LAY } from './_parts.mjs';
const { sin, cos, abs, max, floor, atan2, hypot, PI } = Math;

const UP = [0, 1, 0], flat = a => [cos(a), 0, -sin(a)];

// ───── the jars. Glazed above, bare clay below, and the glaze has run
const DRY = { c: [0.55, 0.3, 0.19], rough: 0.93, lay: LAY.plaster, scl: 6, tone: (x, y, z) => 0.75 + 0.5 * noise(x * 45, y * 45, z * 45, 3) };
const lerp3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
// P(p) → [how high on the jar (0 to 1), which side]
const ware = (P, s, hue) => ({
  c: [1, 1, 1], rough: 0.36, lay: LAY.plaster, scl: 3.2,
  tone: (x, y, z) => {
    const [t, a] = P([x, y, z]), n = noise(x * 9, y * 9, z * 9, s), run = 0.5 - 0.1 * noise(a * 2.2, s, 3, 5) - 0.26 * smooth(0.52, 0.86, noise(a * 5.5 + s, 7, s, 9)), k = smooth(run - 0.012, run + 0.012, t);
    const clay = [0.4, 0.205, 0.125].map(v => v * (0.72 + 0.55 * n) * (1 - 0.35 * smooth(0.18, 0, t))), thick = smooth(run + 0.12, run, t); // darkest where it has gathered
    let g = hue.map(v => v * (0.75 + 0.6 * n) * (1 - 0.4 * thick));
    const line = max(smooth(0.014, 0.007, abs(t - 0.79)), smooth(0.016, 0.008, abs(t - 0.68 - 0.028 * sin(a * 8 + s))), smooth(0.012, 0.006, abs(t - 0.58)));
    g = lerp3(g, [0.56, 0.5, 0.37], 0.85 * line * k);
    return lerp3(clay, g, k);
  },
});
const LINEN = { c: [0.47, 0.41, 0.3], rough: 0.95, lay: LAY.cloth, scl: 6, tone: (x, y, z) => 0.75 + 0.5 * fbm(x * 9, y * 9, z * 9, 3, 5) }, CORD = { c: [0.24, 0.17, 0.1], rough: 0.95, lay: LAY.rope, scl: 12 };
const CORK = { c: [0.4, 0.28, 0.17], rough: 0.95, lay: LAY.wood, scl: 9, tone: (x, y, z) => 0.7 + 0.6 * noise(x * 80, y * 80, z * 80, 4) }, OIL = { c: [0.05, 0.034, 0.012], rough: 0.06, lay: LAY.slime, scl: 3 };
const JARS = [
  { // two ears, a mouth tied over with linen
    at: [0, 0, 0], H: 0.78, hue: [0.085, 0.2, 0.19], s: 3, tris: 1700, pieces: [[0.3, 5], [0.52, 6]],
    line: [[0.03, 0.03], [0.1, 0.02], [0.13, 0.1], [0.205, 0.32], [0.222, 0.44], [0.19, 0.56], [0.1, 0.65], [0.078, 0.7], [0.1, 0.77]],
    more: (C, m) => [0, 1].map(i => { const q = i ? -1 : 1, d = V.norm([0.9 * q, 0, 0.42 * q]); return rope([V.add(C, V.mad([0, 0.72, 0], d, 0.085)), V.add(C, V.mad([0, 0.735, 0], d, 0.17)), V.add(C, V.mad([0, 0.65, 0], d, 0.2)), V.add(C, V.mad([0, 0.55, 0], d, 0.185))], 0.017, { k: 0.014, n: 5, paint: m }); }),
  },
  { // a jug with a cork in it
    at: [0.43, 0, 0.11], H: 0.52, hue: [0.2, 0.13, 0.05], s: 8, tris: 1300, pieces: [[0.24, 5]],
    line: [[0.03, 0.025], [0.12, 0.02], [0.16, 0.09], [0.195, 0.2], [0.18, 0.31], [0.1, 0.4], [0.055, 0.44], [0.07, 0.5]],
    more: (C, m) => { const d = V.norm([0.6, 0, -0.8]); return [rope([V.add(C, V.mad([0, 0.47, 0], d, 0.06)), V.add(C, V.mad([0, 0.485, 0], d, 0.15)), V.add(C, V.mad([0, 0.4, 0], d, 0.19)), V.add(C, V.mad([0, 0.29, 0], d, 0.175))], 0.016, { k: 0.014, n: 5, paint: m })]; },
  },
  { // a wide pot with a dipper's worth left in it
    at: [0.12, 0, 0.42], H: 0.3, hue: [0.1, 0.16, 0.21], s: 13, tris: 1000, pieces: [[0.15, 5]],
    line: [[0.03, 0.025], [0.1, 0.02], [0.15, 0.08], [0.175, 0.16], [0.165, 0.23], [0.135, 0.265], [0.145, 0.295]],
    more: () => [],
  },
];
const jar = j => { const C = j.at, m = ware(p => [(p[1] - C[1]) / j.H, atan2(p[0] - C[0], p[2] - C[2])], j.s, j.hue), skin = { ...m }; return lathe(C, j.line, [0.019, 0.013, 0.014], { paint: skin, warp: (a, y) => 0.004 * sin(a * 2 + j.s) * smooth(0.05, 0.2, y) }); };
const LID = [ball([0, 0.783, 0], [0.108, 0.035, 0.108], { paint: LINEN }), lathe([0, 0, 0], [[0.112, 0.775], [0.1, 0.735], [0.092, 0.71], [0.118, 0.665]], 0.008, { paint: LINEN, warp: a => 0.009 * sin(a * 7) }), ring([0, 0.712, 0], 0.099, 0.011, { paint: CORD })];
const STOP = drum([0.43, 0.505, 0.11], 0.052, 0.035, 0.01, { paint: CORK }), POOL = drum([0.12, 0.185, 0.42], 0.158, 0.006, 0.003, { paint: OIL });
const made = JARS.map(j => [jar(j), j.more(j.at, ware(p => [(p[1] - j.at[1]) / j.H, atan2(p[0] - j.at[0], p[2] - j.at[2])], j.s, j.hue))]);
// weed and lime where they stand in the wet
const age = v => { const [x, y, z] = v.p, w = smooth(0.17, 0.0, y + 0.13 * fbm(x * 9, y * 9, z * 9, 3, 21)); v.c = v.c.map((c, i) => c * (1 - 0.55 * w) + [0.05, 0.085, 0.04][i] * 0.55 * w); v.rough = v.rough + (0.9 - v.rough) * w; const e = clamp(v.edge * 1.3); v.c = v.c.map((c, i) => c + ([0.5, 0.33, 0.22][i] - c) * e * 0.5); };
const one = (s, h, tris, others = [], o = {}) => make(new Group([s]), { h, tris, tris2: 0, ao: 0.6, touch: age, shade: new Group([others]), log: false, ...o });
function jugs(W) {
  JARS.forEach((j, k) => {
    const C = new Cleaver(one(made[k], 0.014, j.tris, [made.filter((_, i) => i !== k), k ? [] : LID]), { fine: 0.045 }), [x, , z] = j.at, turn = hash(k, 5, 1, 1) * PI, through = (a, i, test) => { const n = V.norm([cos(a), 0.16 * sin(i * 2.3 + k), -sin(a)]); C.cut({ n, d: V.dot(n, [x, j.H * 0.45, z]) + 0.02 * sin(i * 3.1 + k), tear: crumble(k * 11 + i, 0.9) }, test); };
    // round it first, then each ring by itself: shards as long as they are wide
    for (const [i, [y]] of j.pieces.entries()) { const n = V.norm([0.18 * sin(turn + i * 2), 1, 0.18 * cos(turn + i * 2)]); C.cut({ n, d: V.dot(n, [x, y, z]), tear: crumble(k * 11 + 7 + i, 1.1) }); }
    const Y = [0, ...j.pieces.map(p => p[0]), 9];
    for (let r = 0; r + 1 < Y.length; r++) for (let i = 0; i < (r === Y.length - 2 && !k ? 2 : 3); i++) through(turn + r * 0.5 + (i * PI) / 3 + 0.2 * sin(i * 5 + r + k), i + r * 4, p => p.mid[1] > Y[r] - 0.02 && p.mid[1] < Y[r + 1] + 0.02 && p.hi[1] > 0.12);
    for (const p of C.pieces(0.0011, 2e-7)) W.part({ kind: 'shard', mat: 'clay', of: k, hold: 0.62 }, M => M.piece(p, { fresh: DRY }));
  });
  const solid = (o, s, h, tris) => W.part(o, M => new Cleaver(one(s, h, tris, [made])).P.forEach(p => M.piece(p, {})));
  solid({ kind: 'lid', mat: 'cloth', of: 0, hold: 0.4 }, LID, 0.013, 420);
  solid({ kind: 'cork', of: 1, hold: 0.4 }, STOP, 0.012, 90);
  solid({ kind: 'oil', mat: 'glass', of: 2, hold: 0.3 }, POOL, 0.012, 70);
}

// ───── nine candles in one pool of wax
const WAX = { c: [0.83, 0.79, 0.66], rough: 0.5, soft: 0.5, lay: LAY.wax, scl: 5, tone: (x, y, z) => 0.8 + 0.3 * noise(x * 40, y * 40, z * 40, 3) };
const h1 = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) & 0xffffff) / 0xffffff; };
const WICKS = Array.from({ length: 9 }, (_, q) => { const a = q * 2.4, r = 0.09 + 0.21 * h1(q, 1); return [cos(a) * r, 0.1 + 0.32 * h1(q, 2), sin(a) * r]; });
function candles(W) {
  const C = new Cleaver(whole('env', 'candles'), { fine: 0.035 }), who = p => { let b = -1, s = 0.085; WICKS.forEach((w, i) => { const d = hypot(p.mid[0] - w[0], p.mid[2] - w[2]); if (d < s) (s = d), (b = i); }); return b; }, tall = p => p.lo[1] > 0.02;
  // each comes off a little above the wax it stands in, the tall ones snap once more
  C.cut({ n: V.norm([0.04, 1, 0.05]), d: 0.05, tear: crumble(2, 0.3) });
  WICKS.forEach((w, i) => { if (w[1] > 0.24) C.cut({ n: V.norm([0.3 * sin(i * 2.7), 1, 0.3 * cos(i * 2.7)]), d: V.dot(V.norm([0.3 * sin(i * 2.7), 1, 0.3 * cos(i * 2.7)]), [w[0], 0.05 + 0.5 * (w[1] - 0.05), w[2]]), tear: crumble(i + 3, 0.5) }, p => tall(p) && who(p) === i); });
  for (const [k, a] of [0.4, 1.5, 2.5].entries()) C.cut({ n: flat(a), d: 0.03 * sin(k * 4 + 1), tear: crumble(k + 23, 1.3) }, p => !tall(p));
  for (const p of C.pieces(0.0012, 6e-8)) W.part({ kind: tall(p) ? 'candle' : 'pool', mat: 'wax', hold: tall(p) ? 0.55 : 0.8 }, M => M.piece(p, { fresh: WAX }));
}

// ───── somebody, long ago: a cage of ribs, a hip, the long bones. They have nothing left to hold them together but the habit
const MARROW = { c: [0.44, 0.37, 0.27], rough: 0.95, lay: LAY.marrow, scl: 6 };
function bones(W) {
  const C = new Cleaver(whole('env', 'bones'), { fine: 0.04 }), rib = p => p.lo[0] > -0.14 && p.hi[0] < 0.38 && p.hi[1] > 0.3 && p.hi[2] - p.lo[2] < 0.12, long = p => !rib(p) && p.T.length > 100 && p.T.length < 400;
  C.cut({ n: V.norm([1, 0.25, 0.1]), d: 0.15, tear: crumble(3, 0.4) }, rib);
  for (const [i, n] of [[1, 0.2, 0.3], [0.3, 0.1, 1]].entries()) C.cut({ n: V.norm(n), d: V.dot(V.norm(n), [0.55, 0.15, -0.35]), tear: crumble(i + 31, 0.7) }, p => p.mid[0] > 0.4 && p.T.length > 400);
  for (const p of C.pieces(0.0008, 2e-8)) W.part({ kind: rib(p) ? 'rib' : 'bone', mat: 'bone', hold: rib(p) ? 0.5 : 0.7, loose: long(p) && !rib(p) && p.lo[1] < 0.02 }, M => M.piece(p, { fresh: MARROW }));
}

export const M = {
  jugs: () => {
    const m = make(new Group([made, LID, STOP, POOL]), { name: 'jugs', h: 0.014, tris: 4200, tris2: 900, ao: 0.6, touch: age });
    return { jugs: m };
  },
  x_jugs: () => {
    const W = new Wreck();
    jugs(W);
    return W.done('x_jugs', { touch: 0.012 });
  },
  x_wax: () => {
    const W = new Wreck();
    candles(W);
    return W.done('x_wax');
  },
  x_bones: () => {
    const W = new Wreck();
    bones(W);
    return W.done('x_bones', { touch: 0.03 });
  },
};
export default () => {
  const want = (process.env.ONLY || '').split(',').filter(Boolean), out = {};
  for (const k in M) if (!want.length || want.includes(k)) Object.assign(out, M[k]());
  return out;
};
