// What breaks on the Shoal, in its parts (src/game/breaks_kinds.js): candles that stand in their own wax, what is left of somebody, and the jars of lamp oil
// that pilgrims set down before the saints
import { V, hash, noise } from '../sdf.mjs';
import { Cleaver, crumble } from '../cleave.mjs';
import { whole } from '../old.mjs';
import { crab } from './_catch.mjs';
import { Wreck } from './_crack.mjs';
import { DRY, JARS, LID, POOL, STOP, made, one } from './_jars.mjs';
import { LAY } from './_parts.mjs';
const { sin, cos, hypot, PI } = Math;

const flat = a => [cos(a), 0, -sin(a)];

// ───── the jars
function jars(W) {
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
  solid({ kind: 'oil', mat: 'flesh', of: 2, hold: 0.3 }, POOL, 0.012, 70);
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
  crab(W, { c: [0.1, 0.12, 0], seed: 4, s: 0.9 }); // the ribs were its roof
}

const M = {
  x_jars: [jars, { touch: 0.012 }],
  x_wax: [candles, {}],
  x_bones: [bones, { touch: 0.03 }],
};
export default () => {
  const want = (process.env.ONLY || '').split(',').filter(Boolean), out = {};
  for (const [k, [f, o]] of Object.entries(M)) {
    if (want.length && !want.includes(k)) continue;
    const W = new Wreck();
    f(W);
    Object.assign(out, W.done(k, o));
  }
  return out;
};
