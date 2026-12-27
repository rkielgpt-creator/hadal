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
export const BLACK = [0.186, 0.183, 0.196], SHINE = [0.385, 0.35, 0.31], MOULD = [0.2, 0.235, 0.135], SALT = [0.66, 0.65, 0.59], PLUM = [0.17, 0.085, 0.11];
// four times the sea has stood on it: a pale line each, sharp above, fading downward, broken where a fold kept dry
export const TIDES = [1.79, 1.925, 2.115, 2.42];
export function tide(t, p, amount = 0.75, lines = TIDES) {
  const wob = 0.15 * fbm(p[0] * 4.4, p[1] * 1.1, p[2] * 4.4, 3, 71) + 0.009 * noise(p[0] * 36, p[1] * 9, p[2] * 36, 72);
  let w = 0;
  for (const h of lines) {
    const d = p[1] - h - wob, bed = smooth(0.003, -0.001, d) * smooth(-0.06, -0.001, d) ** 2.6, crust = smooth(0.0035, 0.0005, abs(d + 0.0022));
    if (bed > 0 || crust > 0) w = max(w, (bed * 0.62 + crust * 0.75) * clamp(0.6 + 0.85 * noise(p[0] * 9, h * 9, p[2] * 9, 73)) * (0.78 + 0.45 * noise(p[0] * 110, p[1] * 110, p[2] * 110, 74)));
  }
  w = clamp(w * amount);
  t.c = V.lerp(t.c, SALT, w);
  t.rough = lerp(t.rough, 0.96, w);
  return w;
}
// heavy black wool, thirty years wet. shiny: 0..1 how much this place has been leaned on. k as drape.mjs gives it to look(t, k)
export function weathered(t, k, shiny = 0, soaked = 0) {
  const [x, y, z] = k.p, a = fbm(x * 6, y * 4, z * 6, 3, 61), b = noise(x * 27, y * 19, z * 27, 62), g = noise(x * 260, y * 260, z * 260, 63), up = clamp(t.form), down = clamp(-t.form);
  // light nap where it is dry, a brown bloom where the dye has gone
  t.c = V.lerp(t.c, [0.235, 0.222, 0.21], clamp(0.16 + 0.75 * a + 0.2 * b) * 0.5 * (1 - soaked));
  t.c = V.mul(t.c, 1 + 0.1 * g + 0.1 * b);
  const s = clamp(shiny * (0.75 + 0.4 * a + 0.3 * b) + 0.7 * smooth(0.2, 0.8, up + 0.25 * a));
  t.c = V.lerp(t.c, SHINE, s * 0.75);
  t.rough = lerp(t.rough, 0.42, s * 0.8);
  // edges have gone first
  const e = min(k.hem, k.torn), w = smooth(0.011, 0.001, e + 0.004 * b);
  t.c = V.lerp(t.c, [0.46, 0.42, 0.36], w * 0.72);
  // mould in the seams
  const m = smooth(0.016, 0.002, k.seam - 0.006 * a) * smooth(-0.25, 0.35, a + 0.5 * b) + 0.55 * smooth(0.35, 0.8, down + 0.45 * a) * smooth(0.1, 0.5, b);
  t.c = V.lerp(t.c, MOULD, clamp(m) * 0.6);
  if (soaked > 0) {
    t.c = V.mul(t.c, 1 - 0.36 * soaked);
    t.rough = lerp(t.rough, 0.4, soaked * 0.75);
  }
}

// what a crease does to colour: its crest is rubbed, its furrow is dark and wet. f: metres, as crests() gives them
export function creased(t, f) {
  const up = smooth(0.003, 0.014, f), low = smooth(-0.0006, -0.0055, f);
  t.c = V.lerp(t.c, SHINE, up * 0.42);
  t.c = V.mul(t.c, 1 - 0.5 * low);
  t.rough = clamp(t.rough - 0.18 * up - 0.12 * low, 0.3, 1);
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

// Cloth that has hung lies smoother than cloth that has been worn. What thirty years of the same arms have pressed into it is laid by hand: each crease a crest from [s, t] to
// [s, t] in metres on the flat piece, so wide, so high, with a furrow on its lower side; f(piece, s, t, p, u, v) adds to it. The settled points move, and the garment is told anew
export const crests = (list, wide = 1, high = 1) => (s, t) => {
  const S = s + 0.007 * noise(s * 19, t * 19, 1, 81), T = t + 0.007 * noise(s * 19, t * 19, 5, 82);
  let up = 0, low = 0;
  for (const [s0, t0, s1, t1, w0, A0] of list) {
    const w = w0 * wide, A = A0 * high;
    const ex = s1 - s0, ey = t1 - t0, l2 = ex * ex + ey * ey, k = clamp(((S - s0) * ex + (T - t0) * ey) / l2), x = S - s0 - ex * k, y = T - t0 - ey * k, d = hypot(x, y), side = y * abs(ex) - x * ey * Math.sign(ex || 1) > 0 ? 1 : -1;
    if (d > w * 2.6) continue;
    const e = A * (0.22 + 0.78 * Math.sin(Math.PI * clamp(0.05 + k * 0.92)) ** 0.75), z = (d / w) * (side > 0 ? 1.25 : 0.85);
    up = max(up, e * Math.exp(-z * z * 1.9)) + 0.2 * min(up, e * Math.exp(-z * z * 1.9));
    if (side > 0) low = max(low, 0.5 * e * Math.exp(-((z - 1.55) ** 2) * 2.6));
  }
  return up - low;
};
export function worn(g, f) {
  const { C } = g, P = new Float64Array(C.n * 3);
  for (let i = 0; i < C.n; i++) {
    const q = C.gridOf[i], G = C.grids[q], u = C.gi[i] / G.I, v = C.gj[i] / G.J, a = g.at(q, u, v), [s, t] = G.p.flat(u, v), h = f(G.p.name, s, t, a.p, u, v);
    for (let c = 0; c < 3; c++) P[i * 3 + c] = C.X[i * 3 + c] + a.n[c] * h;
  }
  C.X.set(P);
  return new g.constructor(g.o, g.G, C, g.stuff, g.body);
}
