// What breaks in the Long Kelp, in its parts (src/game/breaks_kinds.js): the cutters' baskets, and their boats of hide on withies. Both are the old
// sculptures cut up. In the baskets there are eels, and under the boats, crabs.
import { V, TAU, hash, noise } from '../sdf.mjs';
import { Cleaver, crumble, splinters } from '../cleave.mjs';
import { whole } from '../old.mjs';
import { Wreck } from './_crack.mjs';
import { crab, eel } from './_catch.mjs';
import { LAY } from './_parts.mjs';
const { sin, cos, abs, PI } = Math;

const UP = [0, 1, 0], ALONG = [1, 0, 0], OVER = [0, 0, 1], flat = a => [cos(a), 0, -sin(a)];
// split withies are pale, a rope is pale where it is cut, and hide is brown through and through
const WITHY = { c: [0.46, 0.36, 0.21], rough: 0.85, lay: LAY.wood, scl: 8, tone: (x, y, z) => 0.7 + 0.6 * noise(x * 70, y * 70, z * 70, 3) };
const HEMP = { c: [0.42, 0.34, 0.21], rough: 0.95, lay: LAY.rope, scl: 9, tone: (x, y, z) => 0.8 + 0.4 * noise(x * 40, y * 40, z * 40, 3) };
const HIDE = { c: [0.3, 0.2, 0.12], rough: 0.8, lay: LAY.leather, scl: 7, tone: (x, y, z) => 0.7 + 0.6 * noise(x * 50, y * 50, z * 50, 5) };

// ───── a basket as high as his knee, leaves of kelp hung over its rim, a coil of line and a sickle beside it
function creel(W) {
  const C = new Cleaver(whole('env_kelp', 'kel_creel'), { fine: 0.05 }), LEAF = LAY.leaf, wall = q => (q.layers[0] & 63) === LAY.wood, coil = q => (q.layers[0] & 63) === LAY.rope, is = q => (wall(q) ? (q.hi[1] < 0.13 ? 'floor' : 'withy') : coil(q) ? 'coil' : q.layers[0] === LEAF ? 'leaf' : 'sickle');
  const mid = [0.035, -0.002], side = (n, o = 0) => n[0] * mid[0] + n[2] * mid[1] + o;
  // its floor comes off in two, the wall in rings of long splinters
  C.cut({ n: V.norm([0.05, 1, 0.02]), d: 0.07, tear: splinters(3, 0.35) }, wall);
  for (const [j, y] of [0.27, 0.47].entries()) C.cut({ n: V.norm([0.1 * (j ? 1 : -1), 1, 0.08]), d: y, tear: splinters(j + 5, 0.9, 20) }, q => wall(q) && q.hi[1] > 0.15);
  for (let i = 0; i < 4; i++) { const n = flat((i / 4) * PI + 0.25 + 0.16 * hash(i, 3, 1, 1)); C.cut({ n, d: side(n, 0.02 * sin(i * 3)), tear: splinters(i + 11, 0.4) }, q => wall(q) && q.hi[1] > 0.15); }
  C.cut({ n: flat(1.1), d: side(flat(1.1), 0.02), tear: splinters(21, 0.5) }, q => wall(q) && q.hi[1] < 0.13);
  // cut through, a coil is so many loops
  C.cut({ n: V.norm([0.8, 0, 0.6]), d: 0.625 * 0.8 + 0.225 * 0.6 }, coil);
  for (const q of C.pieces(0.0012, 6e-8)) {
    const k = is(q), rope = k === 'coil';
    W.part({ kind: k, mat: rope ? 'rope' : k === 'leaf' ? 'cloth' : k === 'sickle' ? 'iron' : 'wood', of: rope ? 1 : 0, hold: rope ? 0.5 : k === 'leaf' ? 0.35 : k === 'floor' ? 1.1 : 0.8, loose: k === 'sickle' }, M => M.piece(q, { fresh: rope ? HEMP : WITHY }));
  }
  for (const [i, c] of [[0.02, 0.2, 0.02], [0.05, 0.28, -0.04], [0.03, 0.36, 0.05]].entries()) eel(W, { c, seed: i + 2, s: 0.92 });
}

// ───── a boat a man carries on his back: withies with hide drawn over them, a rope sewn round the rim, one plank to sit on
function coracle(W) {
  const C = new Cleaver(whole('env_kelp', 'kel_coracle'), { fine: 0.1 }), edge = q => Math.max(abs(q.mid[0]) / 1.0, abs(q.mid[2]) / 0.8);
  for (const [i, x] of [-0.6, -0.17, 0.24, 0.66].entries()) C.cut({ n: V.norm([1, 0, 0.1 * sin(i * 2.3)]), d: x, tear: splinters(i + 2, 1.1, 9) });
  for (const [i, z] of [-0.43, 0.03, 0.46].entries()) C.cut({ n: V.norm([0.09 * cos(i * 2.9), 0, 1]), d: z, tear: splinters(i + 9, 1.1, 9) });
  // the sides once more, half way up
  C.cut({ n: UP, d: 0.33, tear: crumble(4, 1.6, 8) }, q => edge(q) > 0.55 && hash(Math.round(q.mid[0] * 9), Math.round(q.mid[2] * 9), 3, 1) > 0.35);
  for (const q of C.pieces(0.006, 6e-7)) W.part({ kind: q.mid[1] > 0.33 ? 'rim' : 'hull', hold: 0.95 }, M => M.piece(q, { fresh: HIDE }));
  for (const i of [0, 1, 2]) crab(W, { c: [0.35 * cos(i * 2.1 + 0.4), 0.3, 0.25 * sin(i * 2.1 + 0.4)], seed: i * 5 + 2, s: 1.05 });
}

export const M = {
  x_creel: () => {
    const W = new Wreck();
    creel(W);
    return W.done('x_creel', { touch: 0.012 });
  },
  x_coracle: () => {
    const W = new Wreck();
    coracle(W);
    return W.done('x_coracle', { touch: 0.012, seam: 0.24 });
  },
};
export default () => {
  const want = (process.env.ONLY || '').split(',').filter(Boolean), out = {};
  for (const k in M) if (!want.length || want.includes(k)) Object.assign(out, M[k]());
  return out;
};
