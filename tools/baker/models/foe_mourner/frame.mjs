// What the parts of the Stilt Mourner agree on: its bones, the lines its body runs along, and what it is dressed in.
// The left side is measured; the right is its mirror with other scars. Black is never black here: thirty years of sea have made it brown where it is
// rubbed, green where it is sewn, white where it dried, and only the folds are still dark
import { kept } from '../../old.mjs';
import { strips } from '../../strips.mjs';
import { Group, TAU, V, ball, bar, clamp, fbm, lerp, limb, noise, smooth } from '../../sdf.mjs';
const { abs, max, min, hypot } = Math;

export const B = kept('foe_mourner', 'mournerBones'), RIG = kept('foe_mourner', 'mournerRig');
export const j = i => B[i].slice(0, 3), flip = p => [-p[0], p[1], p[2]];
export const SHD = j(7), ELB = j(8), WRI = RIG.L.w;
export const RIGHT = { 6: 10, 7: 11, 8: 12, 9: 13, 14: 19, 15: 20, 16: 21, 17: 22, 18: 23, 24: 27, 25: 28, 26: 29 };
// the coat's skirts hang on six chains, the long corner of the pall on one, the ribbons on two
export const chain = (b, n = 4) => Array.from({ length: n }, (_, k) => [b + k, j(b + k)]);
export const SKIRTS = [31, 35, 39, 43, 47, 51].map(b => chain(b)), CORNER = chain(55), RIBBONS = [chain(59), chain(63)];
export const hard = (paint, bone, k = 0.0008) => ({ paint, bone, k, stiff: true });

// ───── the body as cloth lies on it. less: metres it is thinner than what is worn
const TRUNK = [[1, 0.06], [2, 0.26], [3, 0.5], [3, 0.94], [4, 1]];
export const torso = (less = 0, o = {}) => {
  const q = L => L.map(([t, x, z]) => [t, x - less, z - less]);
  return [
    limb([0, 2.9, -0.003], [0, 3.6, -0.012], q([[0, 0.128, 0.1], [0.12, 0.124, 0.096], [0.2, 0.119, 0.091], [0.34, 0.127, 0.095], [0.6, 0.153, 0.108], [0.78, 0.147, 0.1], [0.92, 0.095, 0.078], [1, 0.066, 0.062]]), { k: 0.03, bone: TRUNK, ...o }),
    ...[1, -1].map(s => bar([s * 0.03, 3.574, -0.014], [s * 0.2, 3.512, -0.012], 0.046 - less, 0.056 - less, { k: 0.045, bone: [[3, 0], [s > 0 ? 6 : 10, 0.62], [s > 0 ? 6 : 10, 1]], ...o })),
  ];
};
export const arms = (less = 0, end = 1, o = {}) => [1, -1].flatMap(s => {
  const [S, E, W] = [SHD, ELB, V.lerp(ELB, WRI, end)].map(p => (s > 0 ? p : flip(p))), [c, u, f] = s > 0 ? [6, 7, 8] : [10, 11, 12];
  return [bar(S, E, 0.0605 - less, 0.0505 - less, { k: 0.035, bone: [[c, -0.02], [u, 0.16], [u, 0.86], [f, 1.3]], ...o }), bar(E, W, 0.05 - less, 0.045 - less, { k: 0.02, bone: [[u, -0.12], [f, 0.34], [f, 1]], ...o })];
});

// ───── cloth
export const BLACK = [0.177, 0.174, 0.186], RUBBED = [0.36, 0.335, 0.3], MOULD = [0.2, 0.235, 0.135], SALT = [0.6, 0.59, 0.54], WINE = [0.25, 0.062, 0.058];
// four times the sea has stood on it: a pale line each, sharp above, fading downward, broken where a fold kept dry
export const TIDES = [1.79, 1.925, 2.115, 2.42];
export function tide(t, p, amount = 0.75, lines = TIDES) {
  const wob = 0.15 * fbm(p[0] * 4.4, p[1] * 1.1, p[2] * 4.4, 3, 71) + 0.009 * noise(p[0] * 36, p[1] * 9, p[2] * 36, 72);
  let w = 0;
  for (const h of lines) {
    const d = p[1] - h - wob, bed = smooth(0.003, -0.001, d) * smooth(-0.06, -0.001, d) ** 2.6, crust = smooth(0.0035, 0.0005, abs(d + 0.0022));
    if (bed > 0 || crust > 0) w = max(w, (bed * 0.5 + crust * 0.62) * clamp(0.25 + 1.5 * noise(p[0] * 9, h * 9, p[2] * 9, 73)) * (0.78 + 0.45 * noise(p[0] * 110, p[1] * 110, p[2] * 110, 74)));
  }
  w = clamp(w * amount);
  t.c = V.lerp(t.c, SALT, w);
  t.rough = lerp(t.rough, 0.97, w);
  return w;
}
// Heavy black wool, thirty years wet. It has no gloss at all: what is light on it is worn grey, and what is wet is only darker, but for the few places where water stands in it.
// rubbed: 0..1 how much this place has been leaned on. k as drape.mjs gives it to look(t, k); soaked 0..1
export function weathered(t, k, rubbed = 0, soaked = 0) {
  const [x, y, z] = k.p, a = fbm(x * 6, y * 4, z * 6, 3, 61), b = noise(x * 27, y * 19, z * 27, 62), g = noise(x * 260, y * 260, z * 260, 63), h = noise(x * 95, y * 70, z * 95, 64);
  // light nap where it is dry, a brown bloom where the dye has gone; fluff and felted places
  t.c = V.lerp(t.c, [0.285, 0.267, 0.251], clamp(0.16 + 0.95 * a + 0.25 * b) * 0.7 * (1 - 0.8 * soaked));
  // where little of the sky comes in it has never dried
  t.c = V.mul(t.c, lerp(0.62, 1.1, smooth(0.2, 0.8, k.sky)));
  t.c = V.mul(t.c, 1 + 0.12 * g + 0.1 * b + 0.07 * h);
  t.c = V.lerp(t.c, RUBBED, clamp(rubbed * (0.55 + 0.6 * a + 0.4 * b + 0.2 * h)) * 0.6);
  t.rough = 0.95 - 0.06 * clamp(b + 0.4) - 0.1 * clamp(rubbed);
  // edges have gone first: to the grey of the thread
  const e = min(k.hem, k.torn), w = smooth(0.013, 0.001, e + 0.005 * b);
  t.c = V.lerp(t.c, [0.47, 0.44, 0.385], w * 0.7);
  // mould in the seams
  const m = smooth(0.016, 0.002, k.seam - 0.006 * a) * smooth(-0.25, 0.35, a + 0.5 * b);
  t.c = V.lerp(t.c, MOULD, clamp(m) * 0.6);
  if (soaked > 0) {
    // it stands in the lowest hand's breadth and in patches above
    const s = clamp(soaked * (1.1 + 1.3 * b + 1.1 * a));
    t.c = V.mul(t.c, 1 - 0.42 * s);
    t.rough = lerp(t.rough, 0.6, s ** 3 * 0.8);
  }
}
// Folds of heavy cloth. A fold is not a roll: it is a ridge, almost a crease, with two slack planes that fall away from it, steeper on the side where its weight hangs. It begins
// hard where the cloth is held and dies out where nothing pulls. Where two meet, the higher one wins and leaves a line. list: [x0, y0, x1, y1, width, height, bow], y downward
export const folds = (list, wide = 1, high = 1, soft = 0.2) => (x, y) => {
  const X = x + 0.006 * noise(x * 17, y * 17, 1, 81), Y = y + 0.006 * noise(x * 17, y * 17, 5, 82);
  let a = 0, b = 0;
  for (const [x0, y0, x1, y1, w0, A0, bow = 0] of list) {
    const ex = x1 - x0, ey = y1 - y0, l2 = ex * ex + ey * ey, l = Math.sqrt(l2), k = ((X - x0) * ex + (Y - y0) * ey) / l2, q = clamp(k), n = ((X - x0) * -ey + (Y - y0) * ex) / l - bow * 4 * q * (1 - q), over = max(0, k - 1, -k) * l;
    const low = ex >= 0 ? n > 0 : n < 0, w = w0 * wide * (0.75 + 0.6 * q) * (low ? 0.62 : 1.25), d = hypot(n, over * 1.2) / w;
    if (d > 4) continue;
    const z = Math.sqrt(d * d + soft * soft) - soft, h = A0 * high * smooth(-0.04, 0.1, k) * (1 - 0.88 * smooth(0.35, 1.02, k)) * Math.exp(-1.55 * z) * smooth(4, 2.6, d);
    if (h > a) { b = a; a = h; } else if (h > b) b = h;
  }
  // the two highest, joined over a few millimetres
  const s = 0.0012;
  return a - b < s && b > 0 ? a + ((s - a + b) ** 2) / (4 * s) : a;
};
// what folds do to colour: h(x, y) is their height in metres. Their edge is rubbed to the grey of the thread, and the angle under it never dries
export function creased(t, h, x, y, rub = 0.42, dark = 0.55, e = 0.011) {
  const m = (h(x + e, y) + h(x - e, y) + h(x, y + e) + h(x, y - e)) / 4 - h(x, y);
  t.c = V.lerp(t.c, RUBBED, rub * smooth(0.0008, 0.0048, -m));
  t.c = V.mul(t.c, 1 - dark * smooth(0.0003, 0.0036, m));
}
// where on a settled garment the point over (x, y) lies: for buttons, lapels, plates. side: +1 the front of it, -1 the back
export function lying(g, piece, side = 1, n = 88) {
  const L = [];
  for (let i = 0; i <= n; i++) for (let q = 0; q <= n; q++) { const c = g.at(piece, i / n, q / n); if (c.n[2] * side > 0.05) L.push(c); }
  return (x, y, out = 0) => {
    const N = [];
    for (const c of L) { const d = (c.p[0] - x) ** 2 + (c.p[1] - y) ** 2; if (N.length < 5 || d < N[4][0]) { N.push([d, c]); N.sort((a, b) => a[0] - b[0]); if (N.length > 5) N.pop(); } }
    let s = 0, z = 0, m = [0, 0, 0];
    for (const [d, c] of N) { const w = 1 / (d + 2e-5); s += w; z += w * (c.p[2] - ((x - c.p[0]) * c.n[0] + (y - c.p[1]) * c.n[1]) / (abs(c.n[2]) < 0.3 ? 0.3 * side : c.n[2])); m = V.mad(m, c.n, w); }
    m = V.norm(m);
    return { p: V.mad([x, y, z / s], m, out), n: m };
  };
}
// ───── letters, as a scribe of the parish wrote them: strokes of a broad pen held aslant, so that every line is thick or thin by the way it runs. x across 0 to .7, y down 0 to 1
const PEN = { A: [0.08, 1, 0.36, 0, 0.36, 0, 0.66, 1, 0.2, 0.64, 0.56, 0.6], B: [0.12, 0, 0.12, 1, 0.12, 0.02, 0.56, 0.22, 0.56, 0.22, 0.14, 0.48, 0.14, 0.48, 0.64, 0.72, 0.64, 0.72, 0.12, 0.98], C: [0.62, 0.16, 0.34, 0.02, 0.34, 0.02, 0.08, 0.46, 0.08, 0.46, 0.3, 0.98, 0.3, 0.98, 0.64, 0.84], E: [0.14, 0.02, 0.14, 0.98, 0.14, 0.04, 0.62, 0.08, 0.14, 0.5, 0.5, 0.46, 0.14, 0.97, 0.64, 0.92], H: [0.1, 0, 0.1, 1, 0.12, 0.5, 0.58, 0.36, 0.58, 0.36, 0.6, 1], I: [0.34, 0, 0.34, 1, 0.2, 0.03, 0.5, 0, 0.18, 1, 0.5, 0.97], M: [0.06, 1, 0.12, 0, 0.12, 0, 0.36, 0.7, 0.36, 0.7, 0.62, 0, 0.62, 0, 0.68, 1], N: [0.1, 1, 0.1, 0, 0.1, 0, 0.6, 1, 0.6, 1, 0.6, 0], R: [0.12, 0, 0.12, 1, 0.12, 0.02, 0.6, 0.24, 0.6, 0.24, 0.14, 0.52, 0.3, 0.52, 0.68, 1], S: [0.6, 0.1, 0.3, 0.02, 0.3, 0.02, 0.12, 0.28, 0.12, 0.28, 0.6, 0.68, 0.6, 0.68, 0.36, 0.98, 0.36, 0.98, 0.08, 0.88], T: [0.02, 0.06, 0.7, 0.02, 0.36, 0.04, 0.36, 1], W: [0, 0, 0.17, 1, 0.17, 1, 0.35, 0.3, 0.35, 0.3, 0.52, 1, 0.52, 1, 0.7, 0], '+': [0.35, 0.22, 0.35, 0.86, 0.1, 0.48, 0.6, 0.48], 1: [0.36, 0, 0.36, 1, 0.16, 0.22, 0.36, 0.02], 3: [0.1, 0.08, 0.56, 0.02, 0.56, 0.02, 0.3, 0.42, 0.3, 0.42, 0.62, 0.7, 0.62, 0.7, 0.1, 0.98], 7: [0.06, 0.05, 0.66, 0.02, 0.66, 0.02, 0.26, 1], 8: [0.36, 0, 0.6, 0.26, 0.6, 0.26, 0.1, 0.72, 0.1, 0.72, 0.36, 1, 0.36, 1, 0.64, 0.74, 0.64, 0.74, 0.12, 0.26, 0.12, 0.26, 0.36, 0] };
// how far (metres) a point is inside a line of writing that begins at 0, 0 and stands `tall` high; below 0 outside. pen: its width in parts of the height
export const written = (text, x, y, tall, pen = 0.15, space = 0.92) => {
  const X = x / tall, Y = y / tall, i = Math.floor(X / space), q = PEN[text[i]], nx = 0.72 * pen, ny = -0.69 * pen;
  if (!q || Y < -0.2 || Y > 1.2) return -1;
  let d = -1;
  for (let k = 0; k < q.length; k += 4) { const px = X - i * space - q[k], py = Y - q[k + 1], sx = q[k + 2] - q[k], sy = q[k + 3] - q[k + 1], D = sx * ny - sy * nx, l = hypot(sx, sy), a = (px * ny - py * nx) / D, b = (sx * py - sy * px) / D; d = max(d, min((0.5 - abs(b)) * abs(D) / l, min(a, 1 - a) * abs(D) / pen + 0.012)); }
  return d * tall;
};
export const group = (L, k = 0.0008) => new Group(L, { k });
export { TAU };
// strips(), but what keeps only some lines of its grid for the distance keeps them on both faces: a ribbon has a back as well
export function sheets(list, o) {
  const m = strips(list, o), more = [];
  let base = 0;
  for (const s of list) {
    const n = (s.nu + 1) * (s.nv + 1), below = base + n, w = s.under === 2 ? s.nu + 1 : 2, at = (q, j) => below + j * w + (s.under === 2 ? q : q ? 1 : 0);
    if (s.sparse && s.under) { const [Q, J] = s.sparse; for (let j = 1; j < J.length; j++) for (let q = 1; q < Q.length; q++) { const [a, b, d, e] = [at(Q[q - 1], J[j - 1]), at(Q[q], J[j - 1]), at(Q[q - 1], J[j]), at(Q[q], J[j])]; for (const t of [[a, b, d], [b, e, d]]) more.push(...(s.turn ? [t[0], t[2], t[1]] : t)); } }
    base += n + (s.under ? w * (s.nv + 1) : 0);
  }
  if (base !== m.pos.length / 3) throw new Error('strips() has changed the order of its points');
  m.idx2 = Uint32Array.from([...m.idx2, ...more]);
  return m;
}

// What a needle and thirty years of the same arms have made of settled cloth is laid by hand: f(piece, s, t, p, n, u, v) says where each of its points goes, and the garment is told anew
export function moved(g, f) {
  const { C } = g, P = new Float64Array(C.n * 3);
  for (let i = 0; i < C.n; i++) {
    const q = C.gridOf[i], G = C.grids[q], u = C.gi[i] / G.I, v = C.gj[i] / G.J, a = g.at(q, u, v), [s, t] = G.p.flat(u, v);
    P.set(f(G.p.name, s, t, [C.X[i * 3], C.X[i * 3 + 1], C.X[i * 3 + 2]], a.n, u, v), i * 3);
  }
  C.X.set(P);
  return new g.constructor(g.o, g.G, C, g.stuff, g.body);
}
export const worn = (g, f) => moved(g, (q, s, t, p, n, u, v) => V.mad(p, n, f(q, s, t, p, u, v)));
