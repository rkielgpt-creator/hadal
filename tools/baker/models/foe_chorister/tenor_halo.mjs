// The tenor's halo: the lid of an oil cask, gilded once by somebody who had seen an altarpiece, rays and a line of letters on it: NON EST MORTVA SED DORMIT.
// Six boards, one split from the rim, one broken off short, so that the hoop runs on alone over the gap; one end of the hoop has sprung. It is bound to the
// hood with cord, round the neck and round what has pushed through the wool at his brow: two stumps of ivory, broken long ago.
import { TAU, V, clamp, hash, lerp, noise, smooth } from '../../sdf.mjs';
import { f3, n3, o3 } from '../../matter.mjs';
import { strips } from '../../strips.mjs';
import { B, LAY } from './frame.mjs';
import { asHood, cord, few, knot, lie, mixc, only, slab, tube } from './grown.mjs';
const { abs, max, min, sin, cos, sqrt, floor, round, hypot, atan2, PI } = Math;

export const RAD = 0.21, NRM = V.norm([0.03, 0.07, 1]), RIGHT = V.norm(V.sub([1, 0, 0], V.mul(NRM, NRM[0]))), UP = V.cross(NRM, RIGHT);
// upright behind the head, as near as the wool lets it
const REST = lie([0, 1.93, -0.03], [0, 0, -1]).p, MID = [0.004, 1.988, REST[2] - 0.0125], BIG = 1.12; // 47 cm: a hand's breadth of it has to stand out round the hood
export const onLid = (x, y, z = 0) => V.add(V.add(V.mad(MID, RIGHT, x * BIG), V.mul(UP, y * BIG)), V.mul(NRM, z));
const HALF = 0.0082, H5 = only(5);

// ───── letters, as strokes in a box one high
const L = {
  N: [0.72, [[0.06, 0], [0.06, 1], [0.66, 0], [0.66, 1]]], O: [0.78, [[0.39, 0], [0.12, 0.2], [0.05, 0.5], [0.12, 0.8], [0.39, 1], [0.66, 0.8], [0.73, 0.5], [0.66, 0.2], [0.39, 0]]], E: [0.56, [[0.52, 1], [0.06, 1], [0.06, 0], [0.52, 0]], [[0.06, 0.52], [0.42, 0.52]]],
  S: [0.56, [[0.5, 0.86], [0.3, 1], [0.08, 0.84], [0.14, 0.6], [0.42, 0.42], [0.48, 0.17], [0.27, 0], [0.05, 0.14]]], T: [0.64, [[0.02, 1], [0.62, 1]], [[0.32, 1], [0.32, 0]]], M: [0.86, [[0.05, 0], [0.12, 1], [0.43, 0.2], [0.74, 1], [0.81, 0]]],
  R: [0.62, [[0.06, 0], [0.06, 1], [0.36, 1], [0.52, 0.78], [0.36, 0.54], [0.06, 0.54]], [[0.3, 0.54], [0.58, 0]]], V: [0.68, [[0.04, 1], [0.34, 0], [0.64, 1]]], A: [0.7, [[0.04, 0], [0.35, 1], [0.66, 0]], [[0.16, 0.36], [0.54, 0.36]]], D: [0.7, [[0.06, 0], [0.06, 1], [0.34, 1], [0.6, 0.76], [0.64, 0.5], [0.6, 0.24], [0.34, 0], [0.06, 0]]],
  I: [0.24, [[0.12, 0], [0.12, 1]]], '.': [0.3, [[0.13, 0.46], [0.17, 0.54]]], L: [0.54, [[0.06, 1], [0.06, 0], [0.5, 0]]], X: [0.66, [[0.05, 0], [0.61, 1]], [[0.05, 1], [0.61, 0]]], C: [0.62, [[0.56, 0.84], [0.36, 1], [0.12, 0.8], [0.05, 0.5], [0.12, 0.2], [0.36, 0], [0.56, 0.16]]],
};
const seg = (x, y, a, b) => { const ex = b[0] - a[0], ey = b[1] - a[1], t = clamp(((x - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey || 1)); return hypot(x - a[0] - ex * t, y - a[1] - ey * t); };
const line = (text, gap = 0.17) => { const at = []; let w = 0; for (const c of text) { const g = L[c]; if (g) at.push([w, g]); w += (g ? g[0] : 0.3) + gap; } return { w, d(x, y) { let d = 9; if (y < -0.3 || y > 1.3) return d; for (const [x0, [wide, ...S]] of at) { if (x < x0 - 0.3 || x > x0 + wide + 0.3) continue; for (const P of S) for (let i = 1; i < P.length; i++) d = min(d, seg(x - x0, y, P[i - 1], P[i])); } return d; } }; };
const MOTTO = line('NON EST MORTVA SED DORMIT . '), BRAND = line('OL XII');

// ───── the boards. Where each ends to the left and right, by height; the fourth is split in two from the rim down
const EDGES = [() => -RAD, y => -0.128 + 0.002 * sin(y * 30), y => -0.049 + 0.0015 * sin(y * 21 + 1), y => 0.031, y => 0.079 - 0.0085 * clamp((y + 0.03) / 0.2) - 0.0012, y => 0.079 + 0.0125 * clamp((y + 0.03) / 0.2) + 0.0012, y => 0.126, () => RAD];
const BOARDS = [[0, 1, 0.0018, 0.012], [1, 2, -0.0016, -0.006], [2, 3, 0.0012, 0.004], [3, 4, -0.001, -0.008], [5, 6, 0.0026, 0.014], [6, 7, -0.0012, -0.006]];
const nearest = (x, y) => { let d = 9; for (let i = 1; i < 7; i++) d = min(d, abs(x - EDGES[i](y))); return d; };
const rimY = x => sqrt(max(0.0009, (RAD - 0.004) ** 2 - x * x));
// it broke across the grain, in splinters
const top = (b, x) => (b ? rimY(x) : min(rimY(x), 0.05 + 0.035 * (0.5 + 0.5 * noise(x * 210, 1, 2, 5)) + 0.4 * (x + 0.17)));
const WOOD = { c: [0.3, 0.22, 0.14], rough: 0.7, metal: 0, lay: 10, scl: 6, soft: 0 }, GOLD = [1.0, 0.72, 0.3], RED = [0.2, 0.032, 0.03];
const grainAt = (x, y, id) => 0.6 * n3(x * 150, y * 5, id, 111) + 0.4 * n3(x * 420, y * 11, id, 112), crackAt = (x, y, id) => smooth(0.07, 0.015, abs(o3(x * 60, y * 3.2, id, 113))) * smooth(0.0, 0.3, n3(x * 22, y * 4, id, 114));
const oak = (t, x, y, id, dark = 1) => { const g = grainAt(x, y, id), b = f3(x * 14, y * 9, id, 115); let c = V.lerp([0.5, 0.39, 0.26], [0.22, 0.155, 0.1], clamp(0.45 + 0.6 * g + 0.4 * b)); c = V.lerp(c, [0.17, 0.2, 0.1], 0.55 * smooth(0.1, 0.5, b)); c = V.lerp(c, [0.05, 0.036, 0.026], 0.9 * crackAt(x, y, id)); t.c = V.mul(c, dark); t.rough = 0.72 + 0.12 * g; t.metal = 0; };
// how much of the gilding is left. Boards that lay uppermost have lost most of it
const left = (x, y, id) => { const k = 0.38 + 0.44 * smooth(0.152, 0.166, hypot(x, y)) + 0.62 * f3(x * 13, y * 10, 3, 116) + 0.3 * n3(x * 60, y * 26, 4, 117) + 0.16 * n3(x * 210, y * 60, id, 118) - 0.32 * smooth(0.012, 0.002, nearest(x, y)) - 0.35 * crackAt(x, y, id) - [0.25, 0, -0.08, 0.1, 0.22, 0][id]; return smooth(0.02, 0.16, k); };
const RAYS = 30;
function front(t, x, y, id) {
  const r = hypot(x, y), a = atan2(x, y), g = n3(x * 260, y * 260, id, 119), k = left(x, y, id);
  oak(t, x, y, id);
  if (k > 0) {
    // rays: long and short by turns, drawn to a point, on oxblood; round them a band of gold with the letters in it
    const q = (a / TAU) * RAYS, n = round(q), long = ((n % 2) + 2) % 2 ? 0.133 : 0.157, w = 0.47 * lerp(1, 0.1, smooth(0.045, long, r)), ray = smooth(0.0011, -0.0011, (abs(q - n) - w) * (TAU / RAYS) * r) * smooth(long, long - 0.002, r) * smooth(0.04, 0.043, r), disc = smooth(0.0395, 0.0375, r) - 0.8 * smooth(0.0325, 0.031, r) * smooth(0.0275, 0.029, r);
    const band = smooth(0.1602, 0.162, r) * smooth(0.2075, 0.206, r), s = ((((a / TAU + 0.52) % 1) + 1) % 1) * MOTTO.w, d = MOTTO.d(s, (r - 0.1705) / 0.0255), ink = smooth(0.13, 0.09, d) + smooth(0.0011, 0.0004, abs(r - 0.1645)) + smooth(0.0011, 0.0004, abs(r - 0.2025)), gold = clamp(max(ray, disc, band * (1 - clamp(ink))));
    const G = V.mul(V.lerp(GOLD, [0.62, 0.34, 0.14], clamp(0.35 - 0.5 * g + 0.5 * n3(x * 30, y * 30, 5, 120))), 0.9 + 0.2 * g);
    mixc(t, V.mul(RED, 0.8 + 0.5 * g + 0.3), k * 0.95, 0.55, 0);
    // leaf goes from its red ground first where fingers and water have been
    const leaf = gold * smooth(0.12, 0.6, k + 0.35 * n3(x * 90, y * 90, 6, 121));
    mixc(t, G, leaf * k, 0.3 + 0.12 * g, 0.35);
  }
  mixc(t, [0.018, 0.014, 0.012], smooth(0.0024, 0.001, nearest(x, y)), 0.95, 0);
}
const relief = (x, y, id, f) => { const r = hypot(x, y), a = atan2(x, y), q = (a / TAU) * RAYS, n = round(q); return 0.0009 * grainAt(x, y, id) - 0.0022 * crackAt(x, y, id) - 0.004 * smooth(0.003, 0.0006, nearest(x, y)) + (f ? 0.0007 * left(x, y, id) + 0.0011 * smooth(0.0011, -0.0011, (abs(q - n) - 0.47 * lerp(1, 0.1, smooth(0.045, ((n % 2) + 2) % 2 ? 0.133 : 0.157, r))) * (TAU / RAYS) * r) * smooth(0.158, 0.155, r) * smooth(0.04, 0.043, r) * left(x, y, id) : 0); };
function boards() {
  const out = [];
  BOARDS.forEach(([a, b, z, tilt], id) => {
    const nu = id ? 2 : 4, nv = 3, X = (u, y) => lerp(EDGES[a](y) - (a && a !== 5 ? 0.0013 : 0), EDGES[b](y) + (b !== 4 && b !== 7 ? 0.0013 : 0), u), at = back => (u, v) => { let y = 0, x = X(u, 0); for (let i = 0; i < 3; i++) { y = lerp(top(id, x), -rimY(x), v); x = X(u, y); } return [x, y, (back ? -HALF : HALF) + z + tilt * (u - 0.5) * 0.35]; };
    for (const back of [0, 1]) out.push({ nu, nv, turn: !!back, far: id ? 4 : 8, seed: id, paint: WOOD, bones: H5, at: (u, v) => onLid(...at(back)(u, v)), flat: (u, v) => at(back)(u, v).slice(0, 2), fine: (x, y) => relief(x, y, id, !back),
      last(t, u, v, side, [x, y]) { if (!back) front(t, x, y, id); else { oak(t, x, y, id + 7, 1.12); const d = BRAND.d((-(x - 0.01) + 0.085) / 0.034, (y + 0.115) / 0.036); mixc(t, [0.03, 0.024, 0.02], 0.85 * smooth(0.15, 0.08, d + 0.05 * n3(x * 200, y * 200, 1, 122)), 0.9); mixc(t, [0.5, 0.5, 0.44], 0.45 * smooth(0.012, 0.004, abs(y + 0.052 + 0.012 * n3(x * 20, 1, 1, 123))) * smooth(-0.2, 0.3, n3(x * 90, y * 90, 1, 124)), 0.92); mixc(t, [0.018, 0.014, 0.012], smooth(0.0024, 0.001, nearest(x, y)), 0.95, 0); } t.c = V.mul(t.c, lerp(0.5, 1, t.ao)); } });
    // its sawn sides, and where it broke
    for (const s of [0, 1]) out.push({ nu: 1, nv: 1, far: 2, turn: !s, seed: id + 8, paint: WOOD, bones: H5, at: (u, v) => { const f = at(0)(s, v), k = at(1)(s, v); return onLid(...V.lerp(f, k, u)); }, flat: (u, v) => [u * 0.017, v * 0.4], fine: (x, y) => 0.0008 * grainAt(x, y, id + 3), last(t, u, v, side, [x, y]) { oak(t, x, y, id + 3, 0.62); t.c = V.mul(t.c, lerp(0.4, 1, t.ao)); } });
    if (!id) out.push({ nu: 4, nv: 1, far: 4, turn: true, seed: 20, paint: WOOD, bones: H5, at: (u, v) => onLid(...V.lerp(at(0)(u, 0), at(1)(u, 0), v)), flat: (u, v) => [u * 0.08, v * 0.017], fine: (x, y) => 0.002 * n3(x * 400, y * 60, 1, 125), last(t, u, v) { oak(t, u * 0.08, v * 0.2, 5); mixc(t, [0.5, 0.38, 0.24], 0.7); } });
  });
  return out;
}
// ───── the hoop: it runs on over the gap, and one end has let go of its rivet
const RUST = (t, x, y, id) => { const g = n3(x * 300, y * 300, id, 126), b = f3(x * 40, y * 40, id, 127); let c = V.lerp([0.2, 0.105, 0.065], [0.4, 0.2, 0.1], clamp(0.4 + 0.7 * b + 0.3 * g)); c = V.lerp(c, [0.09, 0.075, 0.07], 0.8 * smooth(0.0, 0.4, -b)); t.c = V.mul(c, lerp(0.5, 1.05, t.ao)); t.rough = 0.82 + 0.1 * g; t.metal = 0.25 * smooth(0, 0.4, -b); mixc(t, [0.62, 0.52, 0.42], 0.5 * smooth(0.45, 0.8, g + (t.edge || 0)), 0.5, 0.5); };
const IRON = { c: [0.26, 0.15, 0.1], rough: 0.85, metal: 0.2, lay: LAY.iron, scl: 9 };
function hoop() {
  const n = 27, from = -1.92, ways = Array.from({ length: n + 1 }, (_, i) => { const u = i / n, a = from + u * TAU * 1.035, off = 0.0045 + 0.052 * smooth(0.9, 1.0, u) ** 1.3 + 0.0025 * sin(i * 1.7) + (u < 0.06 ? 0 : 0.0005); return { a, r: RAD - 0.001 + off, z: 0.0022 * sin(i * 2.3) + 0.012 * smooth(0.92, 1, u) }; }), W = 0.014, T = 0.0023;
  return [{ nu: 4, nv: n, closed: true, under: 0, sparse: few(4, n, 9), seed: 30, paint: IRON, bones: H5, at: (u, v) => { const s = v * n, i = min(floor(s + 1e-6), n - 1), f = s - i, q = ['a', 'r', 'z'].map(k => lerp(ways[i][k], ways[i + 1][k], f)), c = round(u * 4) % 4, w = c === 0 || c === 3 ? W : -W, t = c < 2 ? T : -T; return onLid(sin(q[0]) * (q[1] + t), cos(q[0]) * (q[1] + t), q[2] + w); }, flat: (u, v) => [u * 0.06, v * TAU * RAD], fine: (x, y) => 0.0009 * n3(x * 160, y * 160, 1, 128) + 0.0006 * n3(x * 400, y * 400, 1, 129), last: (t, u, v, side, [x, y]) => RUST(t, x, y, 1) },
    // the bare nail that held the broken board
    { ...tube([onLid(-0.1905, 0.0925, 0.002), onLid(-0.176, 0.082, 0.004), onLid(-0.162, 0.069, 0.002)], v => lerp(0.0032, 0.0006, v), { nu: 4 }), far: 4, seed: 31, paint: IRON, bones: H5, last: (t, u, v, side, [x, y]) => RUST(t, x, y, 2) }];
}
// a batten nailed across the back holds the boards together
const batten = () => slab(onLid(-0.186, -0.004, -HALF - 0.0085), onLid(0.188, 0.012, -HALF - 0.0085), 0.0175, 0.0075, UP, { seed: 3, paint: WOOD, bones: H5, fine: (x, y) => 0.0011 * n3(x * 210, y * 7, 9, 130) - 0.002 * smooth(0.07, 0.015, abs(o3(x * 70, y * 3, 9, 131))), last(t, u, v, side, [x, y]) { oak(t, x, y, 9, 0.95); const Y = y * 1.0, n = abs((((Y + 0.03) / 0.085) % 1) - 0.5) * 0.085; mixc(t, [0.2, 0.1, 0.06], 0.9 * smooth(0.0062, 0.004, hypot(n, x - 0.0175)), 0.8); mixc(t, [0.12, 0.06, 0.04], 0.5 * smooth(0.02, 0.004, hypot(n * 0.7, x - 0.0175))); t.c = V.mul(t.c, lerp(0.5, 1, t.ao)); } });

// ───── at the brow, two stumps of ivory
const HORNS = [1, -1].map(s => {
  const at = lie([s * 0.05, 1.965, 0.0], [s * 0.55, 0.72, 0.5], -0.004), out = V.norm([s * 0.62, 0.7, 0.42]), back = V.norm([s * 0.2, 0.22, -1]), R = s > 0 ? 0.036 : 0.042, end = s > 0 ? 2.5 : 1.15, n = s > 0 ? 9 : 5, path = Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * end; return V.add(V.add(at.p, V.add(V.mul(out, sin(a) * R * 1.05), V.mul(back, (1 - cos(a)) * R))), [s * 0.0045 * a, 0, 0]); });
  return { s, at, out, path };
});
function horn({ s, path }) {
  const n = path.length - 1, last_ = path[n], before = path[n - 1], d = V.norm(V.sub(last_, before)), P = [...path, V.mad(last_, d, -0.006)], fat = u => lerp(0.0215, s > 0 ? 0.0105 : 0.0155, u ** 0.8), k = P.length - 1, T = tube(P, 0.0135, { nu: 7, side: [s, 0, 0] });
  const run = T.vs.slice(0, -1), vEnd = T.vs[k - 1];
  // broken off square; inside the wall of ivory it is hollow and dark
  const vs = [...run.slice(0, -1), vEnd - 1e-4, vEnd, 1], R = v => (v > vEnd - 5e-5 ? lerp(0.62, 0.1, clamp((v - vEnd) / (1 - vEnd))) * fat(1) : fat(clamp(v / vEnd)) * (1 + 0.02 * cos(v * 40)));
  const U = tube(P, (v, u) => R(v) * (1 + (v > vEnd - 0.02 ? 0.1 * (hash(round(u * 7) % 7, s + 2, 1, 7) - 0.5) : 0)), { nu: 7, side: [s, 0, 0], vs, wide: 0.08 }), long = U.flat(0, 1)[1];
  return { ...U, sparse: undefined, seed: s + 40, far: s > 0 ? 28 : 18, paint: { c: [0.7, 0.62, 0.46], rough: 0.34, metal: 0, soft: 0.35, lay: LAY.ivory, scl: 7 }, bones: H5,
    fine: (x, y) => 0.0004 * sin(y * 420 + 1.6 * n3(x * 60, y * 30, s, 132)) + 0.0004 * n3(x * 300, y * 20, s, 133) - 0.0012 * smooth(0.09, 0.02, abs(n3(x * 130, y * 14, s, 134))),
    last(t, u, v, side, [x, y]) { const g = n3(x * 400, y * 120, s, 135), b = f3(x * 50, y * 30, s, 136), ringed = 0.5 + 0.5 * sin(y * 420 + 1.6 * n3(x * 60, y * 30, s, 132)), long = n3(x * 150, y * 8, s, 139); let c = V.lerp([0.24, 0.165, 0.1], [0.72, 0.65, 0.51], clamp(0.05 + 0.1 * ringed + 0.95 * smooth(0, 0.6, v) + 0.3 * b + 0.25 * long)); c = V.lerp(c, [0.2, 0.13, 0.085], 0.85 * smooth(0.09, 0.02, abs(n3(x * 130, y * 14, s, 134))) + 0.8 * smooth(0.16, 0.0, v)); if (v > vEnd - 6e-5) c = V.lerp([0.8, 0.72, 0.56], [0.07, 0.04, 0.035], smooth(vEnd, vEnd + 0.6 * (1 - vEnd), v)); t.c = V.mul(c, (0.94 + 0.12 * g) * lerp(0.5, 1.05, t.ao)); t.rough = 0.36 + 0.15 * b + (v > vEnd ? 0.3 : 0); } };
}
// the wool has swollen round them, and is raw underneath
const rim = ({ s, at, out, path }) => { const X = V.norm(V.cross(out, [0, 0, 1])), Y = V.cross(X, out), n = 9, R = [0.036, 0.0295, 0.0212, 0.0205], H = [-0.008, 0.0055, 0.0075, -0.004]; return { nu: n, nv: 3, closed: true, under: 0, sparse: [[0, 2, 4, 6, 9], [0, 1, 3]], seed: s + 44, paint: { c: [0.2, 0.12, 0.11], rough: 0.4, metal: 0, soft: 0.35, lay: LAY.skin, scl: 9 }, bones: H5, at: (u, v) => { const i = min(floor(v * 3 + 1e-6), 2), f = v * 3 - i, a = u * TAU, q = round(u * n) % n, w = lerp(R[i], R[i + 1], f) * (1 + 0.2 * (hash(q, s + 2, i, 9) - 0.5)); return V.mad(V.mad(V.mad(at.p, out, lerp(H[i], H[i + 1], f)), X, cos(a) * w), Y, -sin(a) * w); }, turn: true, flat: (u, v) => [u * 0.13, v * 0.03], fine: (x, y) => 0.0011 * n3(x * 190, y * 60, s, 137), last(t, u, v) { const g = n3(u * 40, v * 9, s, 138); t.c = V.mul(V.lerp(V.lerp([0.075, 0.095, 0.08], [0.33, 0.2, 0.19], smooth(0.15, 0.55, v + 0.15 * g)), [0.4, 0.09, 0.08], smooth(0.6, 0.9, v + 0.15 * g)), lerp(0.4, 1.1, t.ao)); t.rough = lerp(0.85, 0.24, smooth(0.2, 0.7, v)); } }; };

// ───── the cord. Over the brow it is made fast to the stumps; below it goes round the neck and is knotted in front, over the throat
function bindings() {
  const [l, r] = HORNS, loop = h => { const c = V.mad(h.path[1], h.out, -0.001), X = V.norm(V.cross(h.out, [0, 0, 1])), Y = V.cross(X, h.out); return Array.from({ length: 6 }, (_, i) => { const a = -1.2 + (i / 5) * TAU * 1.05; return V.mad(V.mad(V.mad(c, X, cos(a) * 0.0248), Y, -sin(a) * 0.0248), h.out, -0.004 + 0.0011 * i); }); }, out = [];
  for (const h of [l, r]) {
    const s = h.s, L_ = loop(h), side = [[0.086, 0.028], [0.1, 0.034]], w = lie([s * 0.05, 1.985, -0.055], [s, 0.35, -0.1], 0.0035).p;
    out.push({ ...cord([onLid(s * 0.112, 0.036, -0.012), onLid(s * 0.112, 0.036, HALF + 0.003), w, V.add(L_[s > 0 ? 4 : 1], [s * 0.004, 0, -0.006]), ...L_.slice(1)], 0.0036, { n: 13, nu: 3, seed: s + 5 }), far: 16, bones: H5 });
  }
  // from stump to stump
  const brow = [[0.75, 0.05], [0.4, 0.1], [0, 0.12], [-0.4, 0.1], [-0.75, 0.05]].map(([u]) => lie([u * 0.075, 1.97, 0.0], [u * 0.55, 0.9, 0.36], 0.003).p);
  out.push({ ...cord([V.mad(l.path[1], l.out, 0.002), ...brow, V.mad(r.path[1], r.out, 0.002)], 0.0036, { n: 12, nu: 3, seed: 7 }), far: 14, bones: H5 });
  // the lower one: under the ears, round the neck, and a knot
  const low = s => [onLid(s * 0.094, -0.135, -0.012), onLid(s * 0.094, -0.135, HALF + 0.004), lie([s * 0.03, 1.79, -0.08], [s, 0.05, -0.35], 0.006).p, lie([s * 0.03, 1.775, -0.01], [s, 0.05, 0], 0.007).p, lie([s * 0.026, 1.768, 0.006], [s * 0.92, 0.05, 0.3], 0.0085).p, lie([s * 0.02, 1.762, 0.02], [s * 0.72, 0.05, 0.6], 0.0075).p], A = low(1), Z = low(-1).reverse(), K = V.add(V.lerp(A[5], Z[0], 0.42), [0, -0.004, 0.006]);
  out.push({ ...cord([...A, K, ...Z], 0.004, { n: 26, nu: 3, seed: 8 }), far: 34, bones: asHood }, { ...knot(K, [0, 0, 1], 0.0088, { seed: 3 }), bones: asHood });
  for (const [dx, long] of [[0.012, 0.13], [-0.016, 0.085]]) out.push({ ...cord([K, V.add(K, [dx, -long * 0.25, 0.012]), V.add(K, [dx * 1.7, -long * 0.62, 0.016]), V.add(K, [dx * 1.4, -long, 0.012])], 0.0038, { n: 5, nu: 3, seed: 9, end: 1.5 }), far: 8, bones: asHood });
  // the batten is lashed as well
  out.push({ ...cord([onLid(0.094, -0.135, -0.014), onLid(0.03, -0.06, -0.029), onLid(-0.02, 0.012, -0.0305), onLid(-0.07, 0.03, -0.022), onLid(-0.112, 0.036, -0.013)], 0.0036, { n: 7, nu: 3, seed: 10 }), far: 8, bones: H5 }, { ...cord([onLid(-0.094, -0.135, -0.014), onLid(-0.04, -0.06, -0.0285), onLid(0.004, 0.008, -0.034), onLid(0.06, 0.03, -0.022), onLid(0.112, 0.036, -0.013)], 0.0036, { n: 7, nu: 3, seed: 11 }), far: 8, bones: H5 }, { ...knot(onLid(-0.005, -0.012, -0.0315), V.mul(NRM, -1), 0.0085, { seed: 5 }), bones: H5 });
  return out;
}
export const bones = B;
// the painted face of it is worth twice the picture its back is
export const fine = p => (p[1] > 1.72 && abs(p[0]) < 0.27 && V.dot(V.sub(p, MID), NRM) > 0.002 && V.dot(V.sub(p, MID), NRM) < 0.02 ? 1.75 : 1.15);
// the gilding takes what light there is; a very little of its own, or nobody would see at ten metres in this water that it is a saint
const LEAF = 0.1;
export default () => { const m = strips([...boards(), ...hoop(), ...batten(), ...HORNS.flatMap(h => [horn(h), rim(h)]), ...bindings()], { tris2: 260, cell: 0.011 }); for (let i = 0; i < m.lay.length; i++) { const p = [0, 1, 2].map(k => m.pos[i * 3 + k]), n = [0, 1, 2].map(k => m.nrm[i * 3 + k]); if (m.par[i * 3 + 2] < 24 && V.dot(n, NRM) > 0.9 && V.dot(V.sub(p, MID), NRM) > 0.002) m.mat[i * 4 + 2] = LEAF; } return m; };
