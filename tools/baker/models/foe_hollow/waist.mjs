// What hangs at his waist. A trunk of wool with nothing in it; the tails of a heavy coat, split in front and behind, torn, its lining still a little red; over
// the left hip a remnant of mail; three turns of the rope they all went down on, of which one rides over another, knotted at the right hip, its long end loose.
// On cords beside it the things of the trade: a sounding book that has drunk the sea and will not shut any more, and the lead.
import { TAU, V, clamp, hash, lerp, noise, smooth, ball, bar, box, cut, field, limb, ring, rope, Group } from '../../sdf.mjs';
import { f2, hemp, lead, n3, over, sign, engrave, stitches, vellum } from '../../matter.mjs';
import { join, make } from '../../mesh.mjs';
import { skirt } from '../../drape.mjs';
import { strips } from '../../strips.mjs';
import { B, GREEN, HIDE, OAK, PLATE, RINGS, ROPE, TRIM, WOOL, forge, girth, hard, limbOf, soft } from './frame.mjs';
import { sewn } from './maw.mjs';
const { sin, cos, abs, max, min, floor, sqrt, hypot, PI, atan2 } = Math;

// a point on the belt line: a radians from the front (+ to his left), over the lower edge of whatever hull he wears
const waist = (a, y, out = 0) => { const X = 0.186 + 0.12 * max(0, 1.03 - y), Z_ = 0.156 + 0.1 * max(0, 1.03 - y), s = sin(a), c = cos(a), r = 1 / hypot(s / X, c / Z_), n = V.norm([(s * r) / X ** 2, 0, (c * r) / Z_ ** 2]); return { p: [s * r + n[0] * out, y, c * r + n[2] * out], n, t: [n[2], 0, -n[0]] }; };
const R = 0.0128, KNOT = -1.42;

// ───── rope as a strip of triangles: the strands are in its picture
export const line = (path, long, r, { nu, nv = 2, from = -1.5, to = 1.5, paint, seed = 1, bones, far, dark = 0.4 }) => {
  const full = to - from > TAU - 0.01, at = (u, v) => { const c = path(u), e = 2e-3, d = V.norm(V.sub(path(min(1, u + e)).p, path(max(0, u - e)).p)), n = V.norm(V.mad(c.n, d, -V.dot(c.n, d))), b = V.cross(d, n), a = lerp(from, to, v), k = r * (c.k === undefined ? 1 : c.k); return V.mad(V.mad(c.p, n, cos(a) * k), b, sin(a) * k); };
  return { nu, nv, under: 0, seed, paint, far, closed: false, own: (x, y) => [x / r, y, r], flat: (u, v) => [lerp(from, to, v) * r, u * long], bones, at, last(t) { t.c = V.mul(t.c, lerp(dark, 1.08, smooth(0.15, 0.75, t.ao)) * lerp(1, 0.4, smooth(0.1, 0.7, t.near))); } };
};
const OLD = (seed, r, o) => ROPE(seed, { r, lay: r * 7, fray: 0.8, salt: 0.6, wet: 0.35, c: [0.53, 0.47, 0.36], ...o });
function belt() {
  const out = [], P_ = OLD(501, R), len = 1.09;
  // lower, middle, upper; the upper one slips down over the middle one behind his left hip and climbs back
  const over_ = a => smooth(1.5, 2.1, a) * smooth(3.5, 2.8, a);
  const ways = [a => [1.0015 + 0.004 * sin(a * 2 + 1) - 0.006 * smooth(0.6, 1.3, a) * smooth(2.2, 1.6, a), 0.8 * R], a => [1.031 + 0.0032 * sin(a * 3 + 0.4) - 0.004 * over_(a), 0.86 * R], a => [1.0605 + 0.0035 * sin(a * 2 + 2.2) - 0.03 * over_(a), 0.8 * R + 0.019 * over_(a)]];
  ways.forEach((w, i) => out.push(line(u => { const a = KNOT + u * TAU, b = ((a % TAU) + TAU) % TAU, [y, o] = w(b), pull = smooth(0.12, 0.0, min(u, 1 - u)), q = waist(a, lerp(y, 1.031 + (i - 1) * 0.0225, pull), o); return { p: q.p, n: V.norm(V.add(q.n, [0, (i - 1) * 0.18, 0])) }; }, len, R, { nu: 38, nv: 3, from: -1.65, to: 1.65, paint: P_, seed: 1 + i, bones: () => [[1, 1]], far: 30 })));
  return out;
}
// the loose end hangs on five bones of its own; at its foot the strands have come apart
const HANG = [36, 37, 38, 39, 40], chain = ([, y]) => { const k = clamp((1.035 - y) / 0.15, 0, 4), i = min(floor(k), 3); return [[HANG[i], 1 - (k - i)], [HANG[i + 1], k - i]]; };
function tail() {
  const w = waist(KNOT, 1.0), P = [V.mad(w.p, w.n, 0.024), [-0.237, 0.945, 0.008], [-0.2585, 0.86, 0.0], [-0.267, 0.77, -0.01], [-0.256, 0.67, -0.018], [-0.234, 0.55, -0.012], [-0.211, 0.42, -0.016], [-0.206, 0.335, -0.013]], out = [];
  const spline = u => { const m = P.length - 1, x = clamp(u) * m, k = min(floor(x), m - 1), t = x - k, g = j => P[clamp(j, 0, m)], [p, q, s, z] = [g(k - 1), g(k), g(k + 1), g(k + 2)]; return [0, 1, 2].map(i => 0.5 * (2 * q[i] + (s[i] - p[i]) * t + (2 * p[i] - 5 * q[i] + 4 * s[i] - z[i]) * t * t + (3 * q[i] - p[i] - 3 * s[i] + z[i]) * t * t * t)); };
  out.push(line(u => ({ p: spline(u), n: [-0.8, 0, 0.6] }), 0.68, 0.0118, { nu: 20, nv: 5, from: -PI, to: PI, paint: OLD(503, 0.0118), seed: 5, bones: chain, far: 40, dark: 0.55 }));
  const e = P[7];
  for (let i = 0; i < 7; i++) {
    const h = k => hash(i, k, 5, 5), a = (i / 7) * TAU + h(1), o = [cos(a), 0, sin(a)], long = 0.045 + 0.05 * h(2), wide = 0.0095, tw = 1.5 * (h(3) - 0.5);
    out.push({ nu: 1, nv: 3, under: 1, blade: true, paint: hemp({ r: 0.006, strands: 2, fray: 1, salt: 0.5, c: [0.6, 0.53, 0.4], seed: 507 }), seed: 8 + i, own: (x, y) => [x / 0.006, y, 0.006], bones: chain, flat: (u, v) => [u * wide, v * long],
      at: (u, v) => { const b = a + PI / 2 + tw * v, X = [cos(b), 0, sin(b)], p = V.add(V.mad(e, o, 0.0062 + 0.026 * h(4) * v ** 1.5), [0.008 * sin(v * 5 + i) * v, 0.008 - long * v, 0.008 * cos(v * 4 + i * 2) * v]); return V.mad(p, X, (u - 0.5) * wide * (1 - 0.8 * v)); }, last(t, u, v, side) { t.c = V.mul(t.c, lerp(0.55, 1.05, t.ao) * (side ? 0.75 : 1)); } });
  }
  return out;
}
function knot() {
  const w = waist(KNOT, 1.031, 0.022), to = ([x, y, z]) => V.add(w.p, V.add(V.add(V.mul(w.t, x), [0, y, 0]), V.mul(w.n, z))), S = [], P_ = s => OLD(s, 0.0122), o = { k: 0.0005, bone: 1 };
  // two half hitches round all three turns, and the end pulled out between them
  S.push(rope([[-0.006, 0.05, -0.02], [-0.0115, 0.047, 0.002], [-0.014, 0.02, 0.0125], [-0.0125, -0.012, 0.0135], [-0.009, -0.042, 0.004], [-0.004, -0.05, -0.018]].map(to), 0.0122, { n: 22, paint: P_(511), ...o }));
  S.push(rope([[0.017, 0.05, -0.02], [0.0135, 0.046, 0.003], [0.01, 0.018, 0.0135], [0.0125, -0.014, 0.0135], [0.0155, -0.043, 0.003], [0.014, -0.05, -0.018]].map(to), 0.0122, { n: 22, paint: P_(512), ...o }));
  S.push(rope([[0.035, 0.008, 0.002], [0.026, 0.0165, 0.0165], [0.003, 0.0175, 0.0285], [-0.02, 0.009, 0.0235], [-0.0285, -0.0065, 0.012], [-0.017, -0.019, 0.019], [0.0, -0.024, 0.0265], [0.004, -0.036, 0.018]].map(to), 0.012, { n: 34, paint: P_(513), ...o }));
  return S;
}

// ───── the trunk, and the coat
const SPINE = limbOf([0, 0.95, 0], [0, 1.1, 0], [0, 0, 1], [1, 0, 0]), GIRTH = girth([[0, 0.122, 0.155, 0.12], [0.06, 0.137, 0.17, 0.135], [0.15, 0.13, 0.162, 0.128]]);
const trunk = () => forge(new Group([soft(SPINE, GIRTH, 0, 0.15, { paint: WOOL(521), bone: [[1, 0], [1, 0.45], [2, 1]] })]), { name: 'trunk', h: 0.007, tris: 140, tris2: 50, edge: 0.05, waste: 1 });
// Who moves the tails: the hips above, the thigh below, most of all in front, or he would kneel through them
const pull = ([x, y, z]) => { const f = smooth(-0.04, 0.09, z), k = lerp(0.6, 0.84, f) * smooth(lerp(0.95, 0.962, f), lerp(0.72, 0.815, f), y), l = smooth(-0.06, 0.06, x); return [[1, 1 - k], [14, k * l], [18, k * (1 - l)]].filter(q => q[1] > 0.004); };
const under = new Group([
  limb([0, 1.08, 0], [0, 0.9, 0], [[0, 0.172, 0.143], [0.45, 0.183, 0.153], [1, 0.172, 0.142]], { k: 0.02, bone: 1 }),
  ...[1, -1].map(s => limb([s * 0.1, 0.96, 0], [s * 0.122, 0.56, 0.01], [[0, 0.102], [0.25, 0.114, 0.116], [0.6, 0.106, 0.108], [1, 0.094, 0.098]], { k: 0.02, bone: s > 0 ? 14 : 18 })),
]);
// under the belt the cloth lies flat, and only below the lowest turn may its folds stand out
const press = (m, out) => {
  for (let i = 0; i < m.pos.length; i += 3) { const [x, y, z] = [m.pos[i], m.pos[i + 1], m.pos[i + 2]], w = waist(atan2(x, z), y).p, r = hypot(x, z), most = hypot(w[0], w[2]) - 0.001 + out + 1.7 * max(0, 0.984 - y); if (r > most) { m.pos[i] = (x * most) / r; m.pos[i + 2] = (z * most) / r; } }
  return m;
};
function coat() {
  const dark = [0.2, 0.155, 0.13], o = { body: under, at: [0, 1.03, 0], cloth: 'wool', stuff: { bend: 0.0205, thick: 0.004 }, raw: true, levels: 2, fine: 0.015, gap: 0.001, slope: 0.12, log: false };
  const left = skirt({ ...o, name: 'left', from: 0.2, to: PI - 0.16, long: 0.345, full: 1.95, flare: 1.16, pipes: 6, uneven: 1, seed: 4, torn: { long: 0.17, wide: 0.13, gap: 0.03, holes: 9, size: 0.03, seed: 3 } });
  const right = skirt({ ...o, name: 'right', from: -PI + 0.2, to: -0.16, long: 0.372, full: 1.95, flare: 1.18, pipes: 6, uneven: 1, seed: 9, torn: { long: 0.21, wide: 0.12, gap: 0.034, holes: 11, size: 0.034, seed: 8 } });
  const cloth = { c: dark, rough: 0.94, lay: 5, scl: 13.5, lining: { c: [0.27, 0.1, 0.085], rough: 0.92 }, hem: 0.014, stitch: { c: [0.42, 0.35, 0.24] }, wear: 0.22, damp: 0.2, slub: 1.6, dirt: { c: [0.23, 0.215, 0.17], top: 0.17, amount: 0.7 }, salt: { c: [0.5, 0.47, 0.4], at: [0.13, 0.235], amount: 0.35 }, bones: pull, thick: 0.0042, fray: false };
  // the ends of torn cloth are paler and thinner; where the belt lay on it, it has kept its colour
  const look = (t, k) => { const g = n3(k.p[0] * 60, k.p[1] * 24, k.p[2] * 60, 531), rag = smooth(0.012, 0.001, min(k.hem, k.torn)); t.c = V.lerp(t.c, [0.4, 0.35, 0.28], rag * 0.55 * (0.6 + 0.5 * g)); // a patch of sailcloth on either tail, sewn on with large stitches
    for (const [ps, pt, w, h] of [[-0.09, 0.2, 0.034, 0.04], [0.12, 0.13, 0.028, 0.032]]) { const a = k.s - ps - 0.004 * sin(k.t * 90), b = k.t - pt - 0.004 * sin(k.s * 70), e = min(w - abs(a), h - abs(b)); if (e > -0.004) { t.c = V.lerp(t.c, V.mul([0.37, 0.33, 0.25], 0.85 + 0.25 * g), smooth(0, 0.0012, e)); const along = abs(a) / w > abs(b) / h ? b : a; if (abs(e - 0.001) < 0.0035 && ((along / 0.0085) % 1 + 1) % 1 < 0.42) t.c = [0.62, 0.55, 0.42]; } }
    t.rough = 0.95;
    // the flanks of a fold look at its neighbour and not at the sea: without this the light from behind draws them as pale stripes
    const r = hypot(k.p[0], k.p[2]) || 1, out = abs((t.n[0] * k.p[0] + t.n[2] * k.p[2]) / r);
    t.c = V.mul(t.c, lerp(0.3, 1, smooth(0.2, 0.86, out)));
    t.c = V.mul(t.c, lerp(0.45, 1.06, smooth(0.1, 0.75, k.sky === undefined ? 1 : k.sky)) * (1 + 0.1 * g)); };
  const M = RINGS(533, { rust: 0.4, broken: 0.45, wear: 0.6, grime: 0.9, c: [0.36, 0.355, 0.34] }), T = {};
  const rings = skirt({ ...o, name: 'mail', over: [left], from: 0.62, to: 2.3, long: 0.215, full: 1.5, flare: 1.05, pipes: 5, seed: 5, gap: 0.006, stuff: { bend: 0.012, thick: 0.005, skew: 6 }, torn: { long: 0.12, wide: 0.075, gap: 0.018, holes: 16, size: 0.026, seed: 6 } });
  return [press(left.mesh({ ...cloth, tris: 560, tris2: 118, look }), 0), press(right.mesh({ ...cloth, tris: 585, tris2: 124, look }), 0),
    press(rings.mesh({ tris: 270, tris2: 62, hem: 0, stitch: false, wear: 0, damp: 0, slub: 0, dirt: false, salt: false, fray: false, bones: pull, thick: 0.0045, lay: M.lay, scl: 5.5, soft: 0,
      look(t, k) { const [x, y, z] = k.p; Object.assign(T, { p: k.p, n: t.n, ao: k.sky, edge: 0, form: clamp(t.form), px: k.px || 0.002, who: null, c: M.c.slice(), rough: M.rough, metal: M.metal, h: 0 }); M.look(T, x, y, z, () => [k.s, k.t, 0]); t.c = V.mul(T.c, (k.inside ? 0.4 : 1) * lerp(0.4, 1.08, smooth(0.15, 0.8, k.sky))); t.rough = T.rough; t.metal = T.metal; t.lay = M.lay; t.scl = 5.5; t.soft = 0; } }), 0.004)];
}

// ───── the sounding book: boards forced apart by swollen leaves, the clasp sprung
function book() {
  const c = [0.2585, 0.918, 0.022], turn = 0.16, X = [sin(turn), 0, cos(turn)], O = [cos(turn), 0, -sin(turn)], up = V.norm([0.04, 1, 0.05]), to = (x, y, z) => V.add(c, V.add(V.add(V.mul(X, x), V.mul(up, y)), V.mul(O, z))), S = [], o = { k: 0.0008, bone: 49, stiff: true }, W = 0.036, H_ = 0.05;
  const cover = engrave(HIDE(541, { kind: 'boiled', c: [0.235, 0.13, 0.09], wear: 0.8, cracks: 0.8, salt: 0.6 }), sign({ size: 0.052, pen: 0.0013 }), { on: undefined, deep: 0.0011, worn: 0.35, dirt: 1 }), leaves = vellum({ text: 0, wash: 0.7, seed: 542 });
  // pages, waved by the water, thicker at the open side
  const paper = { ...leaves, c: [0.62, 0.55, 0.4], rough: 0.85, fine: (x, y, z, own) => { const q = own(); return 0.0011 * sin(q[2] * 2300 + 3 * n3(q[0] * 60, q[1] * 60, 1, 543)) + 0.0006 * n3(q[0] * 90, q[1] * 90, q[2] * 500, 544); }, look(t, x, y, z, own) { const q = own(), l = sin(q[2] * 2300 + 3 * n3(q[0] * 60, q[1] * 60, 1, 543)), s = f2(q[0] * 40, q[1] * 40, q[2] * 90, 545); t.c = V.mul(V.lerp([0.66, 0.59, 0.43], [0.33, 0.26, 0.16], clamp(0.35 - 0.45 * l + s)), 0.95); t.rough = 0.85; } };
  S.push(field([...to(0.003, 0, 0), 0.075], (x, y, z) => { const p = V.sub([x, y, z], c), a = V.dot(p, X), b = V.dot(p, up), e = V.dot(p, O), t = lerp(0.0085, 0.0175, smooth(-W, W, a)) + 0.0018 * sin(a * 170 + b * 60); return Math.hypot(max(abs(a - 0.001) - W + 0.003, 0), max(abs(b) - H_ + 0.004, 0), max(abs(e) - t, 0)) + min(max(abs(a - 0.001) - W + 0.003, abs(b) - H_ + 0.004, abs(e) - t), 0); }, { ...o, paint: paper }));
  S[0].own = (x, y, z) => { const p = V.sub([x, y, z], c); return [V.dot(p, X), V.dot(p, up), V.dot(p, O)]; };
  for (const s of [1, -1]) { const a = s * 0.125, Fx = V.add(V.mul(X, cos(a)), V.mul(O, sin(a))), Fz = V.add(V.mul(X, -sin(a)), V.mul(O, cos(a))); S.push(box(to(0.002, 0, s * 0.0148), [W + 0.0015, H_ + 0.001, 0.0024], 0.0016, { ...o, F: [Fx, up, Fz], paint: cover })); }
  S.push(limb(to(-W - 0.0005, -H_ + 0.003, 0), to(-W - 0.0005, H_ - 0.003, 0), [[0, 0.007, 0.0115], [1, 0.007, 0.0115]], { ...o, side: X, paint: HIDE(546, { kind: 'boiled', c: [0.2, 0.115, 0.08], wear: 0.9 }) }));
  for (const y of [-0.028, 0, 0.028]) S.push(limb(to(-W - 0.0018, y - 0.0016, 0), to(-W - 0.0018, y + 0.0016, 0), [[0, 0.0078, 0.0128], [1, 0.0078, 0.0128]], { ...o, side: X, paint: HIDE(547, { kind: 'boiled', c: [0.24, 0.14, 0.1], wear: 1 }) }));
  // brass at the corners; the clasp hangs open on its strap
  const T_ = TRIM(548, { green: 0.7 });
  for (const [a, b] of [[1, 1], [1, -1]]) S.push(box(to(a * (W - 0.004), b * (H_ - 0.0065), 0.0225), [0.0068, 0.0088, 0.0016], 0.001, { ...o, F: [X, up, V.norm(V.add(O, V.mul(X, -0.12)))], paint: T_ }));
  S.push(box(to(W + 0.0065, -0.002, 0.0225), [0.0125, 0.0058, 0.0016], 0.001, { ...o, F: [V.norm(V.add(X, V.mul(O, 0.55))), up, V.norm(V.add(O, V.mul(X, -0.55)))], paint: HIDE(549, { kind: 'belt', wear: 0.8 }) }), box(to(W + 0.0175, -0.002, 0.0295), [0.0045, 0.0074, 0.002], 0.001, { ...o, F: [V.norm(V.add(X, V.mul(O, 0.9))), up, V.norm(V.add(O, V.mul(X, -0.9)))], paint: T_ }));
  // the cord: twice round the boards, and up to the belt
  const C = hemp({ r: 0.0026, strands: 2, tar: 0.4, salt: 0.4, seed: 550, c: [0.45, 0.37, 0.25] }), cord = (P, n) => S.push(rope(P, 0.0026, { n, k: 0.0004, bone: 49, paint: C }));
  cord([to(-0.043, 0.012, 0.004), to(-0.036, 0.0125, 0.0155), to(0.034, 0.0135, 0.0262), to(0.041, 0.014, 0.0)], 9); cord([to(0.006, -0.052, 0.0), to(0.006, -0.0505, 0.0195), to(0.0045, 0.05, 0.0205), to(0.003, 0.0545, 0.004), [0.2375, 0.988, 0.021], [0.2205, 1.012, 0.021], [0.2165, 1.036, 0.021], [0.2125, 1.056, 0.021]], 18);
  return S;
}
// ───── the lead: eight-sided, a hollow in its foot for the tallow that brings up sand, its fathoms marked in bronze
function sounding() {
  const top = [-0.189, 0.952, 0.122], foot = [-0.1895, 0.832, 0.1225], S = [], o = { k: 0.0006, bone: 50, stiff: true }, L_ = V.len(V.sub(top, foot)), LD = lead({ bloom: 0.6, dents: 0.7, seed: 561, c: [0.47, 0.475, 0.49] });
  const marked = over(LD, { fine: (x, y, z) => { const h = y - foot[1], k = ((h - 0.014) / 0.0155) % 1; return h > 0.012 && h < 0.1 && k < 0.13 ? -0.0006 : 0; }, look(t, x, y, z) { const h = y - foot[1], k = ((h - 0.014) / 0.0155) % 1, a = atan2(x - top[0], z - top[2]); if (h > 0.012 && h < 0.1 && k < 0.14 && abs(((a / (TAU / 8)) % 1 + 1) % 1 - 0.5) < 0.34) { t.c = V.lerp([0.64, 0.46, 0.26], [0.27, 0.45, 0.36], smooth(-0.1, 0.3, n3(x * 200, y * 200, z * 200, 562))); t.metal = 0.7; t.rough = 0.5; } } });
  S.push(field([...V.lerp(top, foot, 0.5), 0.07], (x, y, z) => { const h = clamp((y - foot[1]) / L_, 0, 1), r = lerp(0.0205, 0.0125, h) - 0.004 * smooth(0.9, 1, h), px = x - top[0], pz = z - top[2]; let d = -9; for (let i = 0; i < 8; i++) { const a = (i + 0.5) * (TAU / 8); d = max(d, sin(a) * px + cos(a) * pz - r); } const e = max(foot[1] - y, y - top[1]); return min(max(d, e), 0) + hypot(max(d, 0), max(e, 0)) - 0.0008; }, { ...o, paint: marked }));
  S.push(cut(ball(V.add(foot, [0, -0.004, 0]), [0.0125, 0.013, 0.0125], { paint: { ...LD, c: [0.2, 0.18, 0.13], metal: 0, rough: 0.6 }, k: 0.001 })));
  S.push(ring(V.add(top, [0, 0.0055, 0]), 0.0068, 0.0024, { ...o, to: [0.8, 0, 0.6], paint: PLATE(563, { rust: 0.7 }) }));
  S.push(rope([V.add(top, [0, 0.008, 0]), V.add(top, [0.001, 0.03, -0.001]), [-0.186, 1.005, 0.1185], [-0.18, 1.045, 0.1135]], 0.0032, { n: 9, k: 0.0004, bone: 50, paint: hemp({ r: 0.0032, strands: 3, tar: 0.5, seed: 564, c: [0.42, 0.34, 0.23] }) }), ball(V.add(top, [0, 0.0145, 0]), [0.0058, 0.0075, 0.0058], { k: 0.0006, bone: 50, paint: hemp({ r: 0.005, strands: 3, tar: 0.5, seed: 565, c: [0.42, 0.34, 0.23] }) }));
  return S;
}
const solid = (x, y, z) => { const w = waist(atan2(x, z), clamp(y, 0.9, 1.1)); return y < 0.93 ? 1 : hypot(x, z) - hypot(w.p[0], w.p[2]) + 0.006; };
export const fine = p => (hypot(p[0] - 0.23, p[2] - 0.02) < 0.05 && p[1] < 0.99 ? 1.25 : p[1] > 0.98 ? 1.1 : 0.95), mm = 1.7;
export const bones = B;
export const poses = { lunge: { 14: [-70, 0, 0], 15: [70, 0, 0], 18: [35, 0, 0], 19: [25, 0, 0], 37: [10, 0, 0] } };
export default () => join(
  trunk(), ...coat(),
  make(new Group(knot(), { k: 0.0006 }), { name: 'knot', h: 0.0028, tris: 270, tris2: 50, hue: 0, melt: 0, log: false }),
  forge(new Group(book(), { k: 0.0008 }), { name: 'book', h: 0.0021, tris: 270, tris2: 72, waste: 1.05 }), forge(new Group(sounding(), { k: 0.0006 }), { name: 'lead', h: 0.0021, tris: 160, tris2: 46, waste: 1.05 }),
  sewn(strips([...belt(), ...tail()], { solid }), 0.7),
);
