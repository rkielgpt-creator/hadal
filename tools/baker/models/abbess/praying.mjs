// The arms that pray. They are a young woman's: round, smooth, well kept, all of her that has not grown old. They come out of her ribs under the great ones, and lie palm to palm
// before her face the whole night, each on its own, so each is finished on its inside too. Over them the sleeves of a nurse, cut from her own mantle: narrow, buttoned with
// three pearls, a band above the elbow, and a turned-back cuff of lace a hand's breadth above the wrist.
import { V, clamp, lerp, smooth, fbm, noise, ridge, TAU, P, MANTLE, NACRE, LINEN, LAY } from './frame.mjs';
import { Group, ball, bar, box, cut, field, land, limb, plate, rope } from '../../sdf.mjs';
import { make, join, sheet } from '../../mesh.mjs';
import { skin } from '../../anatomy.mjs';
import { over, n3, o3, f3 } from '../../matter.mjs';
import { coarse, strips } from '../../strips.mjs';
import { digit, mixc, seat } from './arms.mjs';
const { sin, cos, abs, max, min, floor, hypot, atan2, PI } = Math, D = PI / 180;

export const fine = p => (p[1] > 3.02 && p[2] > 0.52 ? 1.75 : 1);
const orth = (v, y) => V.norm(V.sub(v, V.mul(y, V.dot(v, y))));

// ───── skin that has been creamed and gloved: ivory, rose at every joint, a blue shadow under it
const YOUNG = (seed, joints) => over(skin({ tone: [0.77, 0.665, 0.62], dead: 0.12, blue: 0.12, wet: 0.35, red: 0.12, veins: 0.3, wrinkles: 0.12, pruned: 0, seed }), {
  fine: (x, y, z) => 0.0003 * n3(x * 70, y * 70, z * 70, seed),
  look(t, x, y, z) {
    const m = f3(x * 10, y * 10, z * 10, seed + 7), g = n3(x * 90, y * 90, z * 90, seed + 8);
    mixc(t, [0.62, 0.56, 0.66], smooth(-0.05, -0.75, t.form + 0.3 * m) * 0.4);
    mixc(t, [0.5, 0.52, 0.66], smooth(0.1, 0.02, abs(o3(x * 15, y * 10, z * 15, seed + 12))) * smooth(-0.2, 0.4, m) * 0.22);
    let d = 9;
    for (const [p, r] of joints) d = min(d, hypot(x - p[0], y - p[1], z - p[2]) / r);
    mixc(t, [0.83, 0.55, 0.54], smooth(2.3, 0.2, d + 0.25 * m) * 0.4);
    mixc(t, [0.88, 0.8, 0.76], smooth(0.3, 0.85, t.form + 0.2 * g) * 0.18, 0.3);
    t.rough = clamp(t.rough + 0.08 * g, 0.2, 0.8);
  },
  lay: LAY.wax, scl: 6,
});
const NAILS = { c: [0.83, 0.66, 0.63], rough: 0.2, soft: 0.4, lay: LAY.ivory, scl: 7, look(t, x, y, z, own) { const q = own(); mixc(t, [0.92, 0.87, 0.82], smooth(0.004, 0.0065, q[1]) * 0.9); mixc(t, [0.9, 0.8, 0.77], smooth(-0.004, -0.0065, q[1]) * 0.6); mixc(t, [0.55, 0.36, 0.36], smooth(0.1, 0.8, -t.edge) * 0.5); } };
const nailOn = (f, r, bone, w = 0.8, l = 1.35) => { const d = f.d[2], n = f.dor[2], c = V.add(V.mad(f.end, d, -r * 0.55), V.mul(n, r * 0.83)), k = 0.45 / r, a = r * w, b = r * l, O = []; for (let i = 0; i < 12; i++) { const t = (i / 12) * TAU; O.push([a * Math.sign(cos(t)) * abs(cos(t)) ** 0.6, b * Math.sign(sin(t)) * abs(sin(t)) ** 0.7]); } return plate(c, O, 0.0014, { F: [f.fx, d, n], bow: x => -x * x * k, round: 0.0006, paint: NAILS, bone, stiff: true, k: 0.0012, reach: 0.01 }); };

export function places(side) {
  const [bu, bf] = side > 0 ? [22, 23] : [24, 25], S = P(bu), E = P(bf), W = [side * 0.037, 3.142, 0.655], m = V.sub(V.lerp(S, W, 0.5), E), Yu = V.norm(V.sub(E, S)), Yf = V.norm(V.sub(W, E));
  return { side, bu, bf, S, E, W, Yu, Yf, Lu: V.len(V.sub(E, S)), Lf: V.len(V.sub(W, E)), inn: V.norm(m), X: V.norm(V.cross(Yu, Yf)) };
}
function hand(A) {
  const { side, bf, W } = A, tip = [side * 0.0125, 3.575, 0.768], Y = V.norm(V.sub(tip, W)), N = orth([side, 0, 0], Y), X = V.mul(V.cross(Y, N), side), H = seat(W, X, Y, N), r = [0.0116, 0.012, 0.0115, 0.0102], left = side > 0;
  const K = [[0.0415, 0.185, 0.003], [0.0142, 0.196, 0.0055], [-0.0132, 0.188, 0.005], [-0.0385, 0.168, 0.001]], long = [0.212, 0.236, 0.219, 0.176], to = [[0.03, 1.2], [0.0095, 0], [-0.0115, -0.8], [-0.0305, -2]], bend = left ? [[-1, 4, 7], [-1, 3, 7], [0, 5, 9], [1, 7, 12]] : [[-2, 4, 9], [-1, 5, 9], [-1, 4, 8], [0, 6, 11]];
  const T = left ? [[0.03, 0.026, -0.004], [0.064, 0.098, -0.012], [0.082, 0.162, -0.031], [0.0785, 0.217, -0.05]] : [[0.03, 0.026, -0.004], [0.061, 0.1, -0.011], [0.0625, 0.166, -0.025], [0.0565, 0.222, -0.0425]];
  const joints = K.map(k => [H(k[0], k[1], k[2] + 0.012), 0.016]), SK = YOUNG(left ? 41 : 47, joints), G = [], nails = [], fs = [];
  K.forEach((k, i) => {
    const J = [H(...k)]; let p = k;
    [0.445, 0.3, 0.255].forEach((q, j) => { const b = bend[i][j] * D, L = long[i] * q, dx = (to[i][0] - k[0]) / long[i] * (j ? 0.7 : 1.4); p = V.add(p, [dx * L, cos(b) * L, -sin(b) * L]); J.push(H(...p)); });
    const f = digit(J, [r[i], r[i] * 0.93, r[i] * 0.83, r[i] * 0.72], N, SK, { bone: bf, knuckle: 0.45, pads: 1.05, old: 0.55, tint: 0.3, seed: i });
    joints.push([f.at(1, 0, 0, r[i]), 0.014], [f.at(2, 0, 0, r[i]), 0.012], [f.at(2, f.l[2], 0, -0.004), 0.012]);
    G.push(new Group(f.g, { k: 0.004 })); nails.push(nailOn(f, r[i] * 0.72, bf)); fs.push(f);
  });
  const q = V.norm(V.sub(H(...T[3]), H(...T[2]))), th = digit([H(...T[1]), H(...T[2]), H(...T[3]), V.mad(H(...T[3]), q, 0.012)], [0.0138, 0.0128, 0.0108, 0.0098], V.norm(V.add(V.mul(X, 0.9), V.mul(N, 0.4))), SK, { bone: bf, knuckle: 0.5, pads: 1, old: 0.55, tint: 0.3 });
  G.push(new Group(th.g.filter((_, i) => i < 9), { k: 0.004 }));
  joints.push([th.at(1, 0, 0, 0.01), 0.016]);
  nails.push(nailOn({ ...th, d: [0, 0, th.d[1]], dor: [0, 0, th.dor[1]], end: V.mad(H(...T[3]), q, 0.006) }, 0.0108, bf, 0.84, 1.25));
  // the hand itself: long, narrow, the bones of it only just to be guessed
  const p = { paint: SK, bone: bf }, M = [], F = [X, Y, N];
  M.push(limb(H(0, -0.05, 0), H(0.0015, 0.165, 0.002), [[0, 0.0235, 0.019], [0.25, 0.0265, 0.0195], [0.6, 0.0445, 0.0168], [1, 0.05, 0.0125]], { side: X, ...p, k: 0.012 }));
  K.forEach((k, i) => {
    M.push(rope([H(k[0] * 0.4, 0.03, 0.007), H(k[0] * 0.72, k[1] * 0.55, 0.0075), H(k[0], k[1] - 0.004, k[2] + 0.0005)], [0.0085, 0.0075, r[i]], { n: 6, ...p, k: 0.009 }), ball(H(k[0], k[1] - 0.002, k[2] + 0.0025), [r[i] * 1.04, r[i] * 1.2, r[i] * 0.98], { F, ...p, k: 0.008 }));
    M.push(rope([H(k[0] * 0.3, 0.01, 0.0165), H(k[0] * 0.62, k[1] * 0.5, 0.0155), H(k[0], k[1] - 0.006, k[2] + r[i] * 0.96)], 0.0024, { n: 6, ...p, k: 0.006 }));
    M.push(ball(H(k[0], k[1] - 0.02, k[2] - 0.0085), [r[i] * 1.05, 0.0165, 0.0072], { F, ...p, k: 0.009 }));
  });
  M.push(limb(H(...T[0]), H(...T[1]), [[0, 0.0195, 0.0155], [0.5, 0.019, 0.0155], [1, 0.0135, 0.0128]], { side: X, ...p, k: 0.012 }), ball(H(0.03, 0.062, -0.0105), [0.0215, 0.041, 0.0118], { F: [orth(V.sub(X, V.mul(Y, 0.45)), N), orth(V.add(Y, V.mul(X, 0.45)), N), N], ...p, k: 0.012 }));
  M.push(limb(H(-0.022, 0.016, -0.004), H(-0.036, 0.145, -0.003), [[0, 0.015, 0.0145], [0.5, 0.0155, 0.0148], [1, 0.011, 0.0105]], { side: X, ...p, k: 0.012 }));
  // skin between thumb and forefinger, and between the fingers
  for (const [s, k] of [[0.45, 0.006], [0.62, 0.0058], [0.8, 0.005]]) M.push(bar(H(...V.lerp(T[0], T[1], s)), H(...V.lerp([0.018, 0.05, 0.004], K[0], s * 0.86)), k, k, { ...p, k: 0.012 }));
  for (let i = 0; i < 3; i++) M.push(bar(fs[i].at(0, 0.016, 0, -0.002), fs[i + 1].at(0, 0.018, 0, -0.002), 0.0062, 0.0062, { ...p, k: 0.007 }));
  // the knob of the ulna, small
  M.push(ball(H(-0.02, -0.016, 0.0135), 0.0095, { ...p, k: 0.009 }));
  return { shapes: [new Group(M, { k: 0.009 }), ...G], nails, SK, H, F, tips: fs.map(f => f.end) };
}
function limbs(A, SK) {
  const { S, E, W, bu, bf, X, inn, Yu, Yf, Lu, Lf } = A, pu = { paint: SK, bone: bu }, pf = { paint: SK, bone: bf }, L = [];
  L.push(limb(V.mad(S, Yu, -0.05), E, [[0, 0.05, 0.05], [0.2, 0.0495, 0.05], [0.36, 0.045, 0.045], [0.5, 0.034, 0.034], [1, 0.026, 0.026]], { side: X, ...pu, bone: [[3, -0.02], [bu, 0.14], [bu, 0.93], [bf, 1.08]], k: 0.016 }));
  L.push(ball(V.mad(V.mad(S, Yu, 0.24 * Lu), inn, 0.012), [0.036, 0.075, 0.036], { F: [X, Yu, V.cross(X, Yu)], ...pu, k: 0.02 }));
  L.push(limb(E, V.mad(W, Yf, -0.01), [[0, 0.026, 0.026], [0.2, 0.029, 0.028], [0.55, 0.027, 0.025], [0.86, 0.0225, 0.019], [1, 0.0235, 0.0185]], { side: X, ...pf, bone: [[bu, -0.05], [bf, 0.08], [bf, 1]], k: 0.016 }), ball(E, 0.024, { ...pf, k: 0.014 }));
  return new Group(L, { k: 0.014 });
}

// ───── the sleeve. l: metres down the middle of the arm from where it starts, q the angle round it, 0 on the inside of the elbow
function sleeve(A) {
  const { S, E, W, bu, bf, inn, Yu, Yf, Lu, Lf, side } = A, a = 0.34, b = 0.8, pts = [V.mad(S, Yu, a * Lu), V.mad(S, Yu, 0.66 * Lu), V.mad(V.mad(E, Yu, -0.042), inn, -0.011), V.mad(V.mad(E, Yf, 0.042), inn, -0.011), V.mad(E, Yf, 0.38 * Lf), V.mad(E, Yf, b * Lf)], el = (1 - a) * Lu, all = el + b * Lf, seed = side > 0 ? 61 : 67;
  const rad = t => { const l = t * all; return 0.0535 + 0.005 * smooth(0.03, 0.08, l) * smooth(0.2, 0.1, l) - 0.0045 * smooth(0.12, el, l) + 0.005 * smooth(0.09, 0.02, abs(l - el)) - 0.0105 * smooth(el + 0.1, all, l) + 0.0035 * smooth(all - 0.05, all, l) - 0.003 * smooth(0.022, 0.006, abs(l - 0.03)); };
  const s = rope(pts, rad, { n: 22, side: inn, bone: [[bu, 0], [bu, (el - 0.04) / all], [bf, (el + 0.045) / all], [bf, 1]], k: 0.002 });
  // cloth that is pushed together in the crook lies in folds that run out slantwise to the point of the elbow; the gathers under the band run down
  const own = s.own, folds = (x, y, z) => {
    const [q0, l] = own(x, y, z), q = q0 - PI / 2, e = l - el, c = cos(q), k = Math.exp(-((e / 0.085) ** 2)), w = n3(x * 14, y * 14, z * 14, seed);
    const f = (v, p) => 1 - abs(sin(v)) ** p * 2;
    return 0.0062 * k * smooth(-0.55, 0.6, c) * f(e * 62 + 2.2 * w + 0.9 * sin(q), 0.7) + 0.0035 * f(q * 2 + e * 16 + 2.5 * w, 0.8) * smooth(0.16, 0.06, abs(e)) + 0.0028 * sin(q * 11 + 2 * w) * smooth(0.1, 0.035, l) * smooth(0.02, 0.04, l) + 0.0025 * w;
  };
  s.bump = folds; s.amp = 0.016;
  const M = MANTLE(seed, { c: [0.15, 0.085, 0.2], rough: 0.62, soft: 0.45, lay: LAY.cloth, scl: 16 });
  s.paint = over(M, { fine: (x, y, z, o) => { const [q, l] = o(), h = l - all + 0.004, seam = abs(((q - PI * 1.5 + PI * 5) % TAU) - PI) * 0.045; return -0.0014 * smooth(0.0035, 0.0008, seam) + 0.0004 * n3(x * 150, y * 150, z * 150, 3) - 0.001 * smooth(0.0025, 0.0006, abs(l - 0.0085)) - 0.001 * smooth(0.0025, 0.0006, abs(l - 0.052)); }, look(t, x, y, z, o) { const [q, l] = o(), seam = abs(((q - PI * 1.5 + PI * 5) % TAU) - PI) * 0.045; mixc(t, [0.36, 0.2, 0.4], smooth(0.1, 0.8, t.form) * 0.55, 0.5); mixc(t, [0.025, 0.014, 0.04], smooth(0.05, -0.6, t.form) * 0.75); if (abs(seam - 0.005) < 0.0014 && (l * 110) % 1 < 0.55) mixc(t, [0.62, 0.58, 0.5], 0.8, 0.8); } });
  return { s, all, el, at: (l, q, off = 0) => {
    const R = s, t = clamp(l / all), i = 0; // a place on it: walk out from the middle
    const c = l < el ? V.mad(S, Yu, a * Lu + l) : V.mad(E, Yf, l - el), Y = l < el ? Yu : Yf, Z = orth(inn, Y), Q = V.cross(Y, Z), out = V.add(V.mul(Z, cos(q)), V.mul(Q, sin(q)));
    return { p: V.mad(land({ d: (x, y, z) => s.d(x, y, z) }, V.mad(c, out, 0.04), out, 0.08), out, off), out, Y, side: V.cross(Y, out) };
  } };
}
// the cuff: a band of bobbin lace turned back over the sleeve: a net with a row of small wheels in it, and an edge of shells
export const lace = (s, w, long, deep) => { // s metres along the edge, w from the sewn line down, → 1 thread, 0 a hole
  const x = (((s / long) % 1) + 1) % 1 * long - long / 2, c = deep - long * 0.5, r = hypot(x, w - c), y = abs(abs(x) - long / 2);
  if (w > c && r > long * 0.5) return 0;
  return min(max(smooth(0.0088, 0.0108, r), smooth(0.0022, 0.001, min(abs(x), abs(w - c)))), smooth(0.0042, 0.006, hypot(y, w - c + 0.0125)), smooth(0.0022, 0.0038, hypot(((x / long * 4 + 40) % 1 - 0.5) * long / 4, w - 0.0065)));
};
// and above, where the sleeve begins, a narrow gathered frill of the same linen
const band = (A, paint) => {
  const { S, Yu, Lu, inn, bu, side } = A, Z = orth(inn, Yu), Q = V.cross(Yu, Z), n = 12;
  return { nu: n, nv: 2, closed: true, at: (u, v) => { const q = u * TAU, r = v === 0 ? 0.049 : v === 1 ? 0.053 : 0.0605 + 0.003 * sin(q * 5), c = V.mad(S, Yu, 0.34 * Lu + (v === 0 ? 0.012 : v === 1 ? 0.034 : 0.008)); return V.add(V.mad(c, Z, cos(q) * r), V.mul(Q, sin(q) * r)); }, flat: (u, v) => [u * TAU * 0.05, v * 0.045], paint: { ...paint, lay: LAY.cloth, scl: 12 }, turn: true, under: 0, seed: 9, bones: () => [[bu, 1]], fine: x => 0.0028 * sin(x * 420), last(t, u, v, sd, [x]) { mixc(t, [0.3, 0.26, 0.28], smooth(0.2, -0.9, sin(x * 420)) * 0.6 + smooth(0.75, 1, v) * 0.5); } };
};
function cuff(A, sl) {
  const { E, Yf, Lf, inn, bf, side } = A, deep = 0.058, n = 16, l1 = 0.8 * Lf + 0.004, Z = orth(inn, Yf), Q = V.cross(Yf, Z), P0 = LINEN(side > 0 ? 71 : 73), long = (TAU * 0.046) / 7;
  const at = (u, v) => { const q = u * TAU + 0.4, w = v * deep, r = 0.0465 + 0.011 * smooth(0, 1, v) + 0.004 * sin(q * 7) * v + 0.002 * sin(q * 2 + side), c = V.mad(E, Yf, l1 - w * 0.94 + 0.006 * sin(PI * clamp(v * 3)) * (v < 0.33 ? 1 : 0)); return V.add(c, V.add(V.mul(Z, cos(q) * r), V.mul(Q, sin(q) * r))); };
  return strips([{ nu: n, nv: 3, vs: [0, 0.12, 0.55, 1], at, flat: (u, v) => [u * TAU * 0.046, v * deep], paint: { ...P0, lay: LAY.cloth, scl: 12 }, turn: false, under: 0, bones: () => [[bf, 1]], fine: (s, w) => 0.0022 * lace(s, w, long, deep) + 0.0012 * smooth(0.0035, 0.001, abs(hypot((((s / long) % 1) + 1) % 1 * long - long / 2, w - deep + long * 0.5) - 0.0125)),
    last(t, u, v, sd, F) { const k = lace(F[0], F[1], long, deep); mixc(t, [0.05, 0.03, 0.06], (1 - k) * 0.93, 0.7); if (k > 0.4) mixc(t, [0.85, 0.82, 0.76], 0.5 * k, 0.75); } }, band(A, P0)], { tris2: 60, contact: false });
}

function one(side) {
  const A = places(side), Q = hand(A), arm = limbs(A, Q.SK), sl = sleeve(A), body = new Group([arm, ...Q.shapes, cut(box([-side * 0.1, 3.35, 0.7], [0.1025, 0.3, 0.12], 0.001, {}), { k: 0.004 })], { k: 0.012 });
  // (the thumbs cross, so what keeps the palms apart leaves them alone)
  const flat = new Group([arm, Q.shapes[0], ...Q.shapes.slice(1, 5), cut(box([-side * 0.1, 3.35, 0.7], [0.1025, 0.3, 0.12], 0.001, {}), { k: 0.004 }), Q.shapes[5]], { k: 0.01 });
  const m = make(flat, { name: side > 0 ? 'left praying arm' : 'right praying arm', h: 0.0034, tris: 640, tris2: 130, edge: 0.07, hue: 0, ao: 0.2, melt: 0.04, reach: 0.006 });
  coarse(m, 0.033, 112, { sticks: true });
  const n = make(new Group(Q.nails, { k: 0.0006 }), { name: 'nails', h: 0.0013, tris: 60, tris2: 10, hue: 0, reach: 0.003 });
  const c = make(new Group([sl.s], { k: 0.002 }), { name: 'sleeve', h: 0.004, tris: 270, tris2: 56, edge: 0.085, hue: 0, ao: 0.3, melt: 0.035, reach: 0.008, shade: body });
  const pearls = make(new Group([0, 1, 2].map(i => { const p = sl.at(sl.all - 0.075 - i * 0.034, PI * 0.72); return ball(V.mad(p.p, p.out, 0.002), [0.0085, 0.0085, 0.0065], { F: [p.side, p.Y, p.out], paint: { ...NACRE(75 + i), c: [0.82, 0.78, 0.74] }, bone: A.bf, stiff: true, k: 0.001 }); })), { name: 'buttons', h: 0.002, tris: 54, tris2: 12, hue: 0, reach: 0.003 });
  return [m, n, c, cuff(A, sl), pearls];
}
export default () => join(...one(1), ...one(-1));
