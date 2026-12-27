// What breaks in the Drowned Parish, in its parts (src/game/breaks_kinds.js): casks, creels, pews, candles in their boats. Nobody may see the change from the
// whole thing to these when the first blow falls: the casks are made to the measure of the old ones, the rest is the old sculptures cut up.
import { V, TAU, curve, fbm, frame, hash, lerp, noise, smooth } from '../sdf.mjs';
import { Cleaver, crumble, splinters } from '../cleave.mjs';
import { whole } from '../old.mjs';
import { Boards, splinter } from './_boards.mjs';
import { Wreck, placer } from './_crack.mjs';
import { crab, herring } from './_catch.mjs';
import { LAY } from './_parts.mjs';
const { sin, cos, abs, max, sqrt } = Math;

// ───── what things are made of. Wood that has lain in the sea is grey outside, dark where it was wet and brown where it breaks
const FRESH = { c: [0.5, 0.395, 0.265], rough: 0.82, lay: LAY.wood, scl: 7, tone: (x, y, z) => 0.7 + 0.6 * noise(x * 60, y * 60, z * 60, 3) };
const IRON = { c: [0.17, 0.142, 0.13], rough: 0.54, metal: 0.75, lay: LAY.iron, scl: 5, tone: (x, y, z) => { const r = smooth(0, 0.35, fbm(x * 6, y * 6, z * 6, 3, 12)); return [0.85 + r * 0.6, 0.85 + r * 0.05, 0.85 - r * 0.2]; } };
const HEMP = { c: [0.36, 0.3, 0.2], rough: 0.94, lay: LAY.rope, scl: 8, tone: (x, y, z) => 0.8 + 0.4 * noise(x * 11, y * 11, z * 11, 3) };
const GREY = { c: [0.27, 0.24, 0.185], rough: 0.76, lay: LAY.wood, scl: 4 };
const shade = (m, k) => ({ ...m, tone: (x, y, z) => { const t = m.tone ? m.tone(x, y, z) : 1; return (typeof t === 'number' ? [t, t, t] : t).map((v, i) => v * (Array.isArray(k) ? k[i] : k)); } });

// ───── a cask. R its belly, r its ends, h half its height, n staves, s which one; c its middle and F which way it lies
function cask({ R, r, h, n, s, c, F }) {
  const T = 0.024, put = placer(c, F), prof = y => r + (R - r) * (1 - (y / h) ** 2), A = [0], yh = h - 0.045, B = 3, turn = hash(s, 1, 1, 1) * 3;
  for (let i = 0; i < n; i++) A.push(A[i] + 1 + 0.5 * (hash(i, s, 1, 3) - 0.5));
  const edge = A.map(a => (a / A[n]) * TAU), ys = [-0.84, -0.41, 0.39, 0.82].map(y => y * h);
  // dark under the hoops, darker in the seams
  const under = y => 1 - 0.45 * max(...ys.map(q => smooth(0.05, 0.018, abs(y - q))));
  // every stave from another tree; green at the foot, pale where hands have been
  const wood = i => { const k = 0.55 + 0.8 * hash(i, s, 5, 1), w = 0.12 * (hash(i, s, 6, 1) - 0.5); return shade({ ...GREY, tone: (x, y, z) => { const g = smooth(0.3, 0, y + 0.1 * noise(x * 7, y * 7, z * 7, 9)), q = 0.75 + 0.6 * fbm(x * 9, y * 3, z * 9, 3, s + 4); return [q * (1 - 0.25 * g), q * (1 + 0.12 * g), q * (1 - 0.2 * g)]; } }, [k * (1 + w), k, k * (1 - w)]); };
  const wet = shade({ ...GREY, c: [0.13, 0.095, 0.065], rough: 0.5 }, 1);
  const stave = (i, open = 0) => (y, u, w) => { const m = (edge[i] + edge[i + 1]) / 2, half = (edge[i + 1] - edge[i]) / 2, q = prof(y) - w * T - (w ? 0 : 0.0045 * smooth(0.84, 1, abs(u))), a = m + half * u * (1 - open), flat = cos(half * u) + (1 - cos(half * u)) * 0.6; return put([(q * flat * sin(a)) / 1, y, q * flat * cos(a)]); };
  const seam = (y, u, w) => (w ? 0.45 : (1 - 0.62 * smooth(0.84, 1, abs(u))) * under(y)), US = [-1, -0.84, 0.84, 1];
  const board = (k, j) => { const x0 = -1 + (2 * j) / B, x1 = -1 + (2 * (j + 1)) / B, q = prof(yh) - T * 0.7, D = [cos(turn + k), sin(turn + k)]; return (t, u, w) => { const x = q * lerp(x0 + 0.006, x1 - 0.006, (u + 1) / 2) * 0.998, l = sqrt(max(0, q * q - x * x)) * t; return put([D[0] * x - D[1] * l, k * (yh - w * 0.02), D[1] * x + D[0] * l]); }; };
  const hoop = y => (a, u, w) => { const Y = y + u * 0.027, q = prof(Y) + 0.0065 * (1 - w) + 0.0005; return put([q * sin(a), Y, q * cos(a)]); };
  const HEAD = i => ({ ...wood(i + 40), scl: 5 }), at = i => lerp(-0.5, 0.5, hash(i, s, 7, 2)) * h * (i % 3 ? 1 : 0.4), Z = 7;
  return {
    parts(W, of = 0) {
      for (let i = 0; i < n; i++) {
        const y0 = at(i), tear = { n: Z, at: (u, w) => y0 + splinter(u, w, i + s * 3, 0.85) };
        for (const k of [-1, 1]) W.part({ kind: 'stave', of }, M => M.slab({ P: stave(i, 0.012), rows: [k < 0 ? lerp(-h, y0, 0.45) : lerp(y0, h, 0.55)], a: k < 0 ? -h : tear, b: k < 0 ? tear : h, cols: US, look: wood(i), inner: wet, side: shade(GREY, 0.7), fresh: FRESH, ao: (y, u, w) => (w ? 0.75 : (1 - 0.7 * smooth(0.84, 1, abs(u))) * (0.5 + 0.5 * under(y))) }));
      }
      for (const k of [1, -1]) for (let j = 0; j < B; j++) W.part({ kind: 'board', of, hold: 0.7 }, M => M.slab({ P: board(k, j), rows: [-0.5, 0.5], a: -1, b: 1, look: HEAD(j + k), inner: wet, side: shade(GREY, 0.7) }));
      ys.forEach((y, j) => {
        for (const k of [0, 1]) W.part({ kind: 'hoop', mat: 'iron', of, hold: 1.6, pts: 12 }, M => { const a0 = j * 1.9 + s + (k * TAU) / 2, a1 = a0 + TAU / 2; M.slab({ P: hoop(y), rows: [1, 2, 3, 4, 5].map(i => lerp(a0, a1, i / 6)), a: a0, b: a1, look: IRON, side: IRON }); });
      });
    },
  };
}
const A = cask({ R: 0.332, r: 0.262, h: 0.465, n: 14, s: 2, c: [0, 0.462, 0], F: frame([0, 1, 0], [1, 0, 0]) }), B = cask({ R: 0.292, r: 0.232, h: 0.43, n: 12, s: 5, c: [0.7, 0.3, 0.27], F: frame(V.norm([-0.476, 0.06, 0.877]), [0, 1, 0]) });
// a line coiled on the one that stands, its end hanging down
const LOOPS = [[0.952, 0.243, 0.3], [0.994, 0.236, 1.9], [1.035, 0.23, 3.3], [1.075, 0.226, 5]].map(([y, r, j]) => ({ path: Array.from({ length: 13 }, (_, i) => { const a = (i / 13) * TAU + j; return [sin(a) * r + 0.012 * sin(j * 5), y + 0.012 * sin(a * 2 + j), cos(a) * r + 0.02 + 0.01 * cos(j * 3)]; }), r: 0.023, sides: 5, closed: true, look: HEMP, skip: 3, ao: (t, d) => 0.75 + 0.25 * d[1] }));
const TAIL = { path: curve([[0.17, 1.05, 0.16], [0.285, 0.99, 0.2], [0.35, 0.72, 0.24], [0.36, 0.4, 0.27], [0.33, 0.06, 0.4], [0.2, 0.024, 0.55], [0.07, 0.024, 0.62]], 12), r: 0.02, sides: 5, look: HEMP, fresh: HEMP, skip: 3 };

// ───── a pew: a rail along the top, three ends, two seats and two backs between them
const UP = [0, 1, 0], ALONG = [1, 0, 0], OVER = [0, 0, 1];
function pew(W) {
  const C = new Cleaver(whole('env_parish', 'par_pew'), { fine: 0.045 }), low = q => q.mid[1] < 1, end = q => low(q) && q.hi[0] - q.lo[0] < 0.1, seat = q => low(q) && !end(q) && q.mid[1] < 0.49, back = q => low(q) && !end(q) && !seat(q), side = s => q => q.mid[0] * s > 0;
  C.cut({ n: UP, d: 1.0 });
  for (const d of [-1.122, -0.038, 0.038, 1.122]) C.cut({ n: ALONG, d }, low);
  // across the grain it splinters, along it it only splits, never quite straight
  const snap = s => splinters(s, 1.15);
  for (const [s, d] of [[1, -0.71], [2, 0.12], [3, 0.8]]) C.cut({ n: ALONG, d, tear: snap(s) }, q => !low(q));
  let k = 11;
  for (const s of [-1, 1]) {
    C.cut({ n: [0.03 * s, 0, 1], d: 0.03 + 0.02 * s }, q => seat(q) && side(s)(q));
    for (const y of [0.63, 0.8]) C.cut({ n: [0.035 * s, 1, 0], d: y + 0.03 * hash(k++, 1, 1, 5) }, q => back(q) && side(s)(q));
    for (const f of [q => seat(q) && q.mid[2] < 0.03, q => seat(q) && q.mid[2] > 0.03, q => back(q) && q.mid[1] < 0.63, q => back(q) && q.mid[1] > 0.63 && q.mid[1] < 0.81, q => back(q) && q.mid[1] > 0.81]) {
      const o = hash(k, 3, 1, 2) * 0.2;
      for (const d of [0.3 + o, 0.72 + o * 0.8]) C.cut({ n: ALONG, d: s * d, tear: snap(k++) }, q => f(q) && side(s)(q));
    }
  }
  for (const x of [-1.16, 0, 1.16]) {
    const here = q => end(q) && abs(q.mid[0] - x) < 0.1;
    C.cut({ n: UP, d: 0.52 + 0.06 * sin(k), tear: snap(k++) }, here);
    C.cut({ n: [0, 0.06, 1], d: -0.1 + 0.05 * cos(k++) }, here);
  }
  for (const q of C.pieces(0.0035, 1.2e-7)) W.part({ kind: end(q) ? 'end' : seat(q) ? 'seat' : back(q) ? 'back' : 'rail' }, M => M.piece(q, { fresh: FRESH }));
}

// ───── creels: four pots, each a floor of slats, three hoops, rods along them and netting over the lot; a rope with three corks on it
const NET = 22, CORK = 6, CORD = 14;
function creels(W) {
  const C = new Cleaver(whole('env_parish', 'par_creels')), of = q => (q.mid[0] < -0.45 ? 3 : q.lo[1] > 0.45 ? 2 : q.mid[2] > 0.3 ? 1 : 0), is = q => (q.layers[0] === NET ? 'net' : q.layers[0] === CORK ? 'cork' : q.layers[0] === CORD ? 'rope' : q.layers[0] & 128 ? 'floor' : q.T.length > 20 ? 'hoop' : 'rod'), thing = q => ['net', 'floor', 'hoop', 'rod'].includes(is(q));
  // how each of them lies: along its hoops, and up from its floor
  const H = [0, 1, 2, 3].map(k => {
    const L = C.P.filter(q => thing(q) && of(q) === k), hoops = L.filter(q => is(q) === 'hoop').sort((a, b) => a.mid[2] - b.mid[2]), a = V.norm(V.sub(hoops[2].mid, hoops[0].mid)), floor = L.find(q => is(q) === 'floor'), c = hoops[1].mid, u = V.sub(c, floor.mid), up = V.norm(V.mad(u, a, -V.dot(u, a)));
    return { a, up, side: V.cross(a, up), c, floor: floor.mid };
  });
  H.forEach(({ a, up, side, c, floor }, k) => {
    const mine = (...w) => q => thing(q) && of(q) === k && w.includes(is(q)), d = (n, p, o = 0) => V.dot(n, p) + o, long = q => q.span(a)[1] - q.span(a)[0] > 0.2;
    C.cut({ n: V.norm(V.mad(side, a, 0.05)), d: d(V.norm(V.mad(side, a, 0.05)), c, 0.01) }, q => mine('hoop')(q) || (mine('net')(q) && long(q)));
    C.cut({ n: a, d: d(a, c, 0.02) }, q => mine('net')(q) && long(q));
    C.cut({ n: a, d: d(a, c, 0.12 * (k % 2 ? 1 : -1)), tear: splinters(k + 31, 0.7) }, mine('rod', 'floor'));
    C.cut({ n: side, d: d(side, floor, 0.075 * (k > 1 ? 1 : -1)) }, mine('floor'));
  });
  const L = C.pieces(0.0012, 6e-8), at = q => `${of(q)} ${H[of(q)] && ['side', 'a'].map(n => (V.dot(H[of(q)][n], V.sub(q.mid, H[of(q)].c)) > 0 ? 1 : 0)).join('')}`, nets = new Map();
  for (const q of L) {
    // the netting has an inside and an outside, and goes as one
    if (is(q) === 'net') { const flat = q.span(H[of(q)].a), k = at(q) + (flat[1] - flat[0] < 0.1 ? ' end' + (V.dot(H[of(q)].a, V.sub(q.mid, H[of(q)].c)) > 0) : ''); (nets.get(k) || nets.set(k, []).get(k)).push(q); }
    else W.part({ kind: is(q), mat: is(q) === 'rope' ? 'rope' : 'wood', of: thing(q) ? of(q) : 1, loose: !thing(q), hold: is(q) === 'floor' ? 1.2 : 0.8 }, M => M.piece(q, { fresh: FRESH }));
  }
  for (const N of nets.values()) W.part({ kind: 'net', mat: 'rope', of: of(N[0]), hold: 0.6 }, M => N.forEach(q => M.piece(q, { fresh: HEMP }, 0.6)));
  for (const k of [0, 1, 2, 3]) crab(W, { c: H[k].c, of: k, seed: k * 3 + 1 });
}
// ───── a little boat full of wax, with candles in it
const WAX = { c: [0.86, 0.74, 0.53], rough: 0.5, soft: 0.5, lay: 18, scl: 5, tone: (x, y, z) => 0.8 + 0.3 * noise(x * 40, y * 40, z * 40, 3) };
function candles(W) {
  const C = new Cleaver(whole('env_parish', 'par_candles'), { fine: 0.035 }), hull = q => q.layers[0] !== 18, pool = q => !hull(q) && q.T.length > 60 && q.mid[1] < 0.22, tall = q => !hull(q) && q.lo[1] > 0.2;
  C.cut({ n: UP, d: 0.212, tear: crumble(2, 0.25) }, q => !hull(q) && q.hi[1] > 0.3);
  for (const [k, z] of [-0.275, -0.222, -0.15, -0.065, 0.03, 0.13, 0.28].entries()) C.cut({ n: V.norm([0.12 * (k % 2 ? 1 : -1), 0, 1]), d: z, tear: crumble(k + 3, 0.12) }, tall);
  for (const [k, z] of [-0.2, 0.02, 0.21].entries()) C.cut({ n: V.norm([0.3 * (k - 1), 0, 1]), d: z, tear: crumble(k + 13, 0.9) }, pool);
  C.cut({ n: ALONG, d: 0.012, tear: crumble(23, 0.8) }, q => pool(q) && abs(q.mid[2]) < 0.2);
  // the boat: its two sides, each of three planks, and each of those snapped once or twice
  C.cut({ n: ALONG, d: 0.001 }, hull);
  for (const s of [-1, 1]) {
    const here = q => hull(q) && q.mid[0] * s > 0;
    for (const y of [0.1, 0.19]) C.cut({ n: V.norm([0.35 * s, 1, 0.03]), d: y + 0.045 }, here);
    for (const [k, f] of [q => q.mid[1] < 0.09, q => q.mid[1] >= 0.09 && q.mid[1] < 0.17, q => q.mid[1] >= 0.17].entries()) for (const z of k === 1 ? [0.05 * s] : [-0.16 + 0.05 * s, 0.17 + 0.04 * s]) C.cut({ n: OVER, d: z, tear: splinters(k * 7 + s + 40, 0.7) }, q => here(q) && f(q));
  }
  for (const q of C.pieces(0.0012, 6e-8)) W.part(hull(q) ? { kind: 'hull' } : { kind: tall(q) ? 'candle' : pool(q) ? 'pool' : 'drip', mat: 'wax', hold: tall(q) ? 0.6 : 0.8 }, M => M.piece(q, { fresh: hull(q) ? FRESH : WAX }));
}

export const M = {
  x_cask: () => {
    const W = new Wreck();
    A.parts(W);
    B.parts(W, 1);
    for (const q of LOOPS) W.part({ kind: 'coil', mat: 'rope', loose: true, pts: 12 }, M => M.rod(q));
    W.part({ kind: 'line', mat: 'rope', loose: true }, M => M.rod(TAIL));
    for (let i = 0; i < 7; i++) herring(W, { c: [0.7, 0.3, 0.27], of: 1, seed: i });
    return W.done('x_cask', { tie: (a, b) => (a.kind === 'stave' && b.kind === 'stave' ? 0.8 : 1) });
  },
  x_pew: () => {
    const W = new Wreck();
    pew(W);
    return W.done('x_pew');
  },
  x_creels: () => {
    const W = new Wreck();
    creels(W);
    return W.done('x_creels', { touch: 0.012 });
  },
  x_candles: () => {
    const W = new Wreck();
    candles(W);
    return W.done('x_candles');
  },
};
export default () => {
  const want = (process.env.ONLY || '').split(',').filter(Boolean), out = {};
  for (const k in M) if (!want.length || want.includes(k)) Object.assign(out, M[k]());
  return out;
};
