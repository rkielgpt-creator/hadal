// What the parts of Ondrel, the Hadal Abbess, share: her bones, how her gown is carried on her arms, and what she is made of.
// Five and a half metres of night nurse. +Z is her front, +X her left, metres; the floor is at 0 and she hangs a hand's breadth above her own feet, if she had any.
import { TAU, V, clamp, fbm, lerp, noise, ridge, smooth } from '../../sdf.mjs';
import { kept } from '../../old.mjs';
import { skin, nail } from '../../anatomy.mjs';
import { linen, nacre, over } from '../../matter.mjs';
const { abs, atan2, cos, floor, hypot, max, min, sin } = Math;

// [x, y, z, parent]
export const B = kept('abbess', 'abbessBones'), GRIP = kept('abbess', 'abbessGrip'), LURE = kept('abbess', 'lure');
export const P = i => B[i].slice(0, 3);
export const HIPS = 1, WAIST = 2, CHEST = 3, NECK = 4, HEAD = 5; // left first in every pair
export const COLLAR = [6, 10], UPPER = [7, 11], FORE = [8, 12], HAND = [9, 13]; // the great arms
export const UPPER2 = [22, 24], FORE2 = [23, 25]; // the arms that pray; the hand goes with the forearm
export const STRING = [14, 15, 16], SUN = 17, LOOP = [18, 19]; // the beads (abbess_body.js, Rosary)
export const MASK = [26, 27], RING = 28, HEM = 29; // twelve arms of nine joints; arm k leaves her at (k + ½) / 12 of a turn from the front, towards her left
export const LAY = { stone: 0, bone: 2, iron: 3, brass: 4, cloth: 5, leather: 6, skin: 7, slime: 8, nacre: 11, kelp: 13, rope: 14, flesh: 15, glass: 16, fishskin: 17, wax: 18, gilt: 20, barnacle: 21, velvet: 25, wool: 26, ivory: 27, silver: 32, membrane: 33, scale: 35 };

// ───── the gown
// At rest, the way the bones are written down, her twelve arms hang straight down. Nobody ever sees that: in the game they always stand spread, and swing a little
// aside before they reach the floor. So whatever hangs on them is sculpted as she stands, and settle() takes it back to where the bones lie at rest.
// Where the first six joints of an arm are when she stands, measured in the game, for an arm that points along +Z: place, and turn against rest
const STANDS = [
  [[0, 1.62, 0.5], [-0.2164, -0.0039, 0.0175, 0.9761]], [[0.0116, 1.2976, 0.6505], [-0.2722, 0.03, 0.2177, 0.9368]], [[0.249, 1.1679, 0.8053], [-0.3046, 0.0127, 0.1778, 0.9357]],
  [[0.1978, 0.8817, 0.979], [-0.2696, -0.097, -0.1666, 0.9435]], [[0.0086, 0.6532, 1.1133], [-0.2737, -0.1204, -0.277, 0.9131]], [[-0.1821, 0.4333, 1.2606], [-0.3106, -0.0936, -0.2187, 0.9203]],
];
// how far an arm is out of its own plane at a height, as an angle: they all swing the same way
const LEVEL = STANDS.map(([p]) => [p[1], atan2(p[0], p[2]), hypot(p[0], p[2])]);
const level = (y, k) => { let i = 0; while (i < LEVEL.length - 2 && y < LEVEL[i + 1][0]) i++; const a = LEVEL[i], b = LEVEL[i + 1]; return k === 0 ? i + clamp((a[0] - y) / (a[0] - b[0])) : lerp(a[k], b[k], clamp((a[0] - y) / (a[0] - b[0]))); };
// as she stands: which way arm k points at a height (0 the front, on towards her left), how far out its middle is there, and the outline of the gown over it
export const armAt = (k, y) => { const a = ((k + 0.5) / 12) * TAU + level(y, 1), r = level(y, 2); return { a, r, p: [sin(a) * r, y, cos(a) * r] }; };
const LINE = [[2.62, 0.3], [2.45, 0.34], [2.2, 0.43], [1.95, 0.545], [1.7, 0.68], [1.5, 0.8], [1.3, 0.93], [1.1, 1.06], [0.9, 1.18], [0.7, 1.3], [0.5, 1.4]];
export const outline = y => { let i = 0; while (i < LINE.length - 2 && y < LINE[i + 1][0]) i++; const [a, b] = [LINE[i], LINE[i + 1]]; return lerp(a[1], b[1], clamp((a[0] - y) / (a[0] - b[0]))); };
// the bones that carry a place on the gown, or on whatever lies on it, as she stands: her hips above, then the two arms it lies between
export const hangs = ([x, y, z]) => {
  const own = smooth(1.86, 1.5, y), a = ((atan2(x, z) - level(y, 1)) / TAU) * 12 - 0.5, k = floor(a), f = smooth(0.08, 0.92, a - k), u = min(level(y, 0), 3.999), j = floor(u), e = u - j, L = [];
  if (own < 1) L.push([HIPS, 1 - own]);
  for (const [i, w] of [[k, 1 - f], [k + 1, f]]) for (const [q, s] of [[j, 1 - e], [j + 1, e]]) if (own * w * s > 0.004) L.push([HEM + (((i % 12) + 12) % 12) * 9 + q, own * w * s]);
  L.sort((p, q) => q[1] - p[1]);
  const four = L.slice(0, 4), t = four.reduce((s, l) => s + l[1], 0);
  return four.map(([b, w]) => [b, w / t]);
};
// [nine numbers of the turn, row by row, and the way] from rest to standing, for any bone. What is not on the arms stays where it is
const STILL = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0], WAYS = new Map();
const way = b => {
  if (b < HEM) return STILL;
  let M = WAYS.get(b);
  if (M) return M;
  const [k, j] = [floor((b - HEM) / 9), (b - HEM) % 9], [p, q] = STANDS[min(j, 5)], a = ((k + 0.5) / 12) * TAU, c = cos(a), s = sin(a), round = ([x, y, z]) => [x * c + z * s, y, z * c - x * s], back = ([x, y, z]) => [x * c - z * s, y, z * c + x * s];
  const spin = v => { const u = V.mul(V.cross(q, v), 2); return V.add(V.add(v, V.mul(u, q[3])), V.cross(q, u)); }, on = v => round(spin(back(v))), [X, Y, Z] = [on([1, 0, 0]), on([0, 1, 0]), on([0, 0, 1])], o = V.sub(round(p), on(P(b)));
  M = [X[0], Y[0], Z[0], X[1], Y[1], Z[1], X[2], Y[2], Z[2], ...o];
  WAYS.set(b, M);
  return M;
};
const turned = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
const undone = M => {
  const [a, b, c, d, e, f, g, h, i] = M, A = e * i - f * h, G = f * g - d * i, C = d * h - e * g, t = 1 / (a * A + b * G + c * C);
  return [A * t, (c * h - b * i) * t, (b * f - c * e) * t, G * t, (a * i - c * g) * t, (c * d - a * f) * t, C * t, (b * g - a * h) * t, (a * e - b * d) * t];
};
// m: a mesh with its bones, as she stands. What comes back lies as the bones lie at rest, and is painted as if it had never been moved
export const settle = m => {
  const n = m.lay.length, W = new Float64Array(n * 12), pos = new Float32Array(n * 3), nrm = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const M = new Float64Array(12);
    for (let c = 0; c < 4; c++) if (m.bw[i * 4 + c]) way(m.bi[i * 4 + c]).forEach((v, k) => (M[k] += v * m.bw[i * 4 + c]));
    const U = undone(M), at = k => [m[k][i * 3], m[k][i * 3 + 1], m[k][i * 3 + 2]];
    W.set(M, i * 12);
    pos.set(turned(U, V.sub(at('pos'), [M[9], M[10], M[11]])), i * 3);
    nrm.set(V.norm(turned(U, at('nrm'))), i * 3);
  }
  const ats = (m.ats || []).map(at => (p, N, t, px, v, k, mesh) => {
    const M = new Float64Array(12);
    for (let q = 0; q < 3; q++) for (let c = 0; c < 12; c++) M[c] += W[v[q] * 12 + c] * k[q];
    at(V.add(turned(M, p), [M[9], M[10], M[11]]), V.norm(turned(M, N)), t, px, v, k, mesh);
    t.n = V.norm(turned(undone(M), t.n));
    t.p = p;
  });
  return { ...m, pos, nrm, ats };
};
// Dark cloth that swings up flat takes the whole green sky and looks like tin: how much of it a place sees is held back. f(p, n) → 0..1, as she stands (before settle)
export const dim = (m, f) => { for (let i = 0; i < m.lay.length; i++) m.mat[i * 4] *= f([m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]], [m.nrm[i * 3], m.nrm[i * 3 + 1], m.nrm[i * 3 + 2]]); return m; };

// ───── what she is made of
// Her skin has not seen a light for nineteen years: the white of the inside of a shell, gone violet where the blood has sunk, blue veins that fork, and a faint sheen of
// nacre where it is drawn tight over bone. Every limb gets a seed of its own
export const HER = (seed = 1, o = {}) =>
  over(skin({ tone: [0.7, 0.655, 0.665], dead: 0.35, blue: 0.4, wet: 0.55, red: 0.3, veins: 0.9, wrinkles: 0.35, pruned: 0.5, ...o, seed }), {
    look(t) {
      const [x, y, z] = t.p, g = fbm(x * 6, y * 6, z * 6, 3, 60 + seed), sunk = smooth(0.0, 0.55, fbm(x * 3.6, y * 3.6, z * 3.6, 3, 70 + seed) - 0.35 * t.n[1] - 0.4 * t.form);
      t.c = V.lerp(t.c, [0.3, 0.255, 0.4], sunk * 0.55);
      const v = smooth(0.88, 0.98, ridge(x * 8, y * 8, z * 8, 2, 80 + seed) * 1.333) * smooth(-0.3, 0.2, g);
      t.c = V.lerp(t.c, [0.2, 0.25, 0.42], v * 0.5);
      const tight = smooth(0.15, 0.75, t.form + 0.25 * g);
      t.c = V.lerp(t.c, V.add([0.8, 0.78, 0.77], V.mul([0.09 * sin(y * 31 + g * 9), 0.05 * sin(y * 31 + 2.1 + g * 9), 0.09 * sin(y * 31 + 4.2 + g * 9)], 1)), tight * 0.6);
      t.rough = clamp(lerp(t.rough, 0.22, 0.55 * tight + 0.35 * smooth(0.15, 0.5, fbm(x * 20, y * 3, z * 20, 3, 40 + seed))), 0.1, 1);
    },
  });
// black nails: the ends of her great fingers have gone dark as frostbite, and the nails have grown on
export const NAIL = nail({ c: [0.13, 0.105, 0.14], dirt: 0.3 });
// washed a thousand times, wrung out, and still warm
export const LINEN = (seed = 1, o = {}) => linen({ c: [0.74, 0.72, 0.66], dirt: 0.3, salt: 0.25, damp: 0.45, ...o, seed });
export const NACRE = (seed = 1, o = {}) => nacre({ stained: 0.25, ...o, seed });
// The gown is her own flesh, the mantle of a thing that swims by night: near black, violet where it is thin, rose along every edge. edge: how near the border, 0..1
export const MANTLE = (seed = 1, o = {}) => ({
  c: [0.075, 0.045, 0.095], rough: 0.3, soft: 0.35, lay: LAY.membrane, scl: 6, ...o,
  look(t) {
    const [x, y, z] = t.p, n = fbm(x * 5, y * 5, z * 5, 4, seed), v = smooth(0.8, 0.97, ridge(x * 7, y * 3.2, z * 7, 3, seed + 3) * 1.3);
    t.c = V.lerp(V.mul(t.c, 1 + 0.7 * n), [0.24, 0.1, 0.24], 0.5 * smooth(0.1, 0.6, n));
    t.c = V.lerp(t.c, [0.4, 0.17, 0.29], v * 0.35);
    t.rough = clamp(0.3 + 0.35 * n, 0.12, 0.8);
  },
});
export { TAU, V, clamp, fbm, lerp, noise, ridge, smooth };
