// What the parts of the Brine Choristers share: the skeleton the game moves, and what a novice is made of after years of singing under water.
import { V, clamp, fbm, lerp, noise, ridge, smooth } from '../../sdf.mjs';
import { kept } from '../../old.mjs';
import { thin } from '../../mesh.mjs';
import { skin, nail, bone, DROWNED } from '../../anatomy.mjs';
import { wool, velvet, linen, hemp, over } from '../../matter.mjs';
const { abs, max, min } = Math;

// [x, y, z, parent]: 1 hips, 2 waist, 3 chest, 4 neck, 5 head; left (+X) 6 collarbone, 7 upper arm, 8 forearm, 9 hand, 14 thigh, 15 shin, 16 ankle, 17 toes; the same
// on the right 10 to 13 and 18 to 21; 22 to 29 the left fingers of the face in pairs from the top down, 30 to 37 the right; 38 the bellows; 39 to 54 four chains of
// the skirt; 55 to 58 the veil's tail; 59 the fingers of the left hand
export const B = kept('foe_chorister', 'choirRig');
export const P = i => B[i].slice(0, 3);
export const RIGHT = { 6: 10, 7: 11, 8: 12, 9: 13, 14: 18, 15: 19, 16: 20, 17: 21 };
export const SH = [P(7), P(11)], EL = [P(8), P(12)], WR = [P(9), P(13)], HIP = [P(14), P(18)], KNEE = [P(15), P(19)], ANK = [P(16), P(20)];
export const LAY = { stone: 0, bone: 2, iron: 3, brass: 4, cloth: 5, leather: 6, skin: 7, slime: 8, nacre: 11, rope: 14, flesh: 15, wax: 18, barnacle: 21, velvet: 25, wool: 26, ivory: 27, silver: 32, membrane: 33 };

// The trunk by height: half its width, half its depth, and where the middle lies. A starved body: the crests of the hips, a waist one could close two hands
// round, the ribs flaring over it, square shoulders. body.mjs fills it out, everything that lies on it asks here where the skin is
const LOFT = [[1.0, 0.07, 0.046, -0.012], [1.05, 0.102, 0.06, -0.012], [1.1, 0.116, 0.066, -0.012], [1.135, 0.108, 0.06, -0.015], [1.17, 0.08, 0.048, -0.02], [1.21, 0.068, 0.043, -0.024], [1.25, 0.071, 0.045, -0.026], [1.285, 0.089, 0.056, -0.026], [1.325, 0.105, 0.07, -0.022], [1.39, 0.1165, 0.084, -0.018], [1.46, 0.1215, 0.0925, -0.018], [1.53, 0.121, 0.0925, -0.022], [1.585, 0.122, 0.082, -0.026], [1.625, 0.112, 0.064, -0.03], [1.66, 0.075, 0.05, -0.034], [1.7, 0.046, 0.045, -0.034], [1.76, 0.039, 0.043, -0.03], [1.85, 0.044, 0.048, -0.02]];
export const loft = y => {
  let i = 0;
  while (i < LOFT.length - 2 && y > LOFT[i + 1][0]) i++;
  const p = LOFT[i], q = LOFT[i + 1], t = clamp((y - p[0]) / (q[0] - p[0])), o = LOFT[max(0, i - 1)], r = LOFT[min(LOFT.length - 1, i + 2)];
  return [1, 2, 3].map(k => 0.5 * (2 * p[k] + (q[k] - o[k]) * t + (2 * o[k] - 5 * p[k] + 4 * q[k] - r[k]) * t * t + (3 * p[k] - o[k] - 3 * q[k] + r[k]) * t * t * t));
};
// a place on it. a: 0 in front, half a turn at the spine; s: +1 its left; out: metres off the skin. And ten ribs, that come round from the spine, falling to the
// side and a little further to the front: body.mjs lays them under the skin, chest.mjs lets five of them go on through it
export const cage = (a, y, s = 1, out = 0) => {
  const [rx, rz, cz] = loft(y), n = V.norm([Math.sin(a) / rx, 0, Math.cos(a) / rz]);
  return [s * (Math.sin(a) * rx + n[0] * out), y, cz + Math.cos(a) * rz + n[2] * out];
};
export const rib = (i, a, s = 1, out = 0) => cage(a, 1.626 - i * 0.0285 - 0.062 * smooth(3.0, 1.1, a) - 0.012 * smooth(1.1, 0.5, a) + 0.0025 * noise(i * 2.3, s * 2, a * 1.5, 5), s, out);
// the ragged hole in the breast: half its width by height
const HOLE = [[1.338, 0], [1.35, 0.026], [1.37, 0.05], [1.405, 0.066], [1.47, 0.072], [1.53, 0.068], [1.562, 0.05], [1.582, 0.028], [1.598, 0]];
export const breast = y => {
  let i = 0;
  while (i < HOLE.length - 2 && y > HOLE[i + 1][0]) i++;
  return lerp(HOLE[i][1], HOLE[i + 1][1], clamp((y - HOLE[i][0]) / (HOLE[i + 1][0] - HOLE[i][0])));
};

// Drowned skin: waxen grey-green, the blood sunk to whatever faces down, wet in runs. Each limb gets a seed of its own
const run = (p, seed) => over(p, {
  look(t) {
    const [x, y, z] = t.p, r = fbm(x * 38, y * 5, z * 38, 3, 40 + seed), w = smooth(0.12, 0.42, r), g = fbm(x * 9, y * 9, z * 9, 3, 60 + seed);
    // the blood has pooled in patches with soft borders, more on what faces down
    const m = smooth(0.02, 0.5, fbm(x * 5.5, y * 5.5, z * 5.5, 3, 70 + seed) - 0.3 * t.n[1]);
    t.c = V.lerp(t.c, [0.29, 0.25, 0.35], m * 0.45);
    // veins: violet threads that fork, where the skin is thin
    const v = smooth(0.86, 0.97, ridge(x * 12, y * 12, z * 12, 2, 80 + seed) * 1.333) * smooth(-0.25, 0.25, g);
    t.c = V.lerp(t.c, [0.19, 0.19, 0.31], v * 0.6);
    // a wet sheen in runs down it, and where it is stretched over bone it is wax
    t.rough = clamp(lerp(t.rough + 0.16, 0.15, w), 0.12, 1);
    const wax = smooth(0.1, 0.7, t.form + 0.3 * g);
    t.c = V.lerp(t.c, [0.62, 0.6, 0.45], wax * 0.5);
    // green in the hollows, as on anything that stands still under water
    t.c = V.lerp(t.c, [0.12, 0.19, 0.14], smooth(0.15, 0.7, -t.form + 0.25 * g) * 0.5);
  },
});
export const SKIN = (seed = 1, o = {}) => run(skin({ ...DROWNED, tone: [0.31, 0.35, 0.28], dead: 0.8, blue: 0.08, wet: 0.7, veins: 0.95, red: 0.3, wrinkles: 0.6, ...o, seed }), seed);
export const BUILD = (seed = 1, o = {}) => ({ gaunt: 0.92, muscle: 0.12, old: 0.35, skin: SKIN(seed, o.skin), nails: NAIL, seed, ...o });
export const NAIL = nail({ c: [0.6, 0.57, 0.46], dirt: 0.6 });
// the fingers of the face: bone-white, the palest thing on it
export const PALE = (seed = 1) => run(skin({ ...DROWNED, tone: [0.73, 0.71, 0.61], dead: 0.6, wet: 0.6, veins: 0.8, red: 0.35, wrinkles: 0.45, pruned: 1, seed }), seed);
export const BONE = (o = {}) => bone({ c: [0.7, 0.66, 0.54], ...o });
// what is inside it: wet, red-brown going violet
export const FLESH = (seed = 1, o = {}) => ({
  c: o.c || [0.24, 0.075, 0.07], rough: 0.24, soft: 0.6, lay: LAY.flesh, scl: 9, glow: o.glow || 0,
  fine: (x, y, z) => 0.0005 * fbm(x * 110, y * 110, z * 110, 3, seed + 2),
  look(t) {
    const [x, y, z] = t.p, n = fbm(x * 17, y * 17, z * 17, 3, seed), v = smooth(0.05, 0.5, n);
    t.c = V.lerp(t.c, [0.15, 0.06, 0.14], v * 0.7);
    t.c = V.mul(t.c, 1 + 0.5 * min(0, t.edge) + 0.35 * max(0, t.edge));
    t.rough = clamp(0.2 + 0.25 * abs(n), 0.1, 1);
  },
});
// the habit's wool, black-green and wet: the hood, the veil, its tail
export const HOOD = (seed = 1, o = {}) => wool({ c: [0.075, 0.105, 0.095], worn: 0.5, dirt: 0.5, salt: 0.3, damp: 0.8, ...o, seed });
export const HABIT = (seed = 1, o = {}) => wool({ c: [0.36, 0.25, 0.12], worn: 0.6, dirt: 0.6, salt: 0.4, damp: 0.6, ...o, seed });
export const STOLE = (seed = 1, o = {}) => velvet({ c: [0.2, 0.028, 0.032], crushed: 0.7, bald: 0.45, ...o, seed });
export const LINEN = (seed = 1, o = {}) => linen({ c: [0.62, 0.58, 0.47], dirt: 0.55, salt: 0.5, damp: 0.5, ...o, seed });
export const ROPE = (seed = 1, o = {}) => hemp({ fray: 0.6, salt: 0.5, wet: 0.5, c: [0.5, 0.42, 0.28], ...o, seed });
// The fine grain is laid on by the corners of a triangle. Where wool turns to skin inside one the corners disagree, and it would be drawn out into streaks: such a
// triangle takes the grain most of its corners wear, and the odd corner is doubled
export const tidy = m => {
  const n = m.lay.length, more = new Map(), from = [], id = v => m.lay[v] * 1000 + m.scl[v];
  for (let i = 0; i < m.idx.length; i += 3) {
    const v = [m.idx[i], m.idx[i + 1], m.idx[i + 2]], q = v.map(id);
    if (q[0] === q[1] && q[1] === q[2]) continue;
    const w = q[0] === q[1] || q[0] === q[2] ? 0 : q[1] === q[2] ? 1 : 0;
    for (let k = 0; k < 3; k++) {
      if (q[k] === q[w]) continue;
      const key = v[k] + ' ' + q[w];
      if (!more.has(key)) more.set(key, n + from.length), from.push([v[k], v[w]]);
      m.idx[i + k] = more.get(key);
    }
  }
  for (const [k, w] of [['pos', 3], ['nrm', 3], ['col', 4], ['mat', 4], ['lay', 1], ['scl', 1], ['bi', 4], ['bw', 4]]) {
    if (!m[k]) continue;
    const a = new m[k].constructor((n + from.length) * w);
    a.set(m[k]);
    from.forEach(([v, u], i) => { for (let c = 0; c < w; c++) a[(n + i) * w + c] = m[k][(k === 'lay' || k === 'scl' ? u : v) * w + c]; });
    m[k] = a;
  }
  return m;
};
// Wet rags swallow light. When they swing up flat the whole green sky of the crypt would lie on them and they would look like sheets of tin: how much of it they
// see is held back, by place
export const dim = (m, f) => { for (let i = 0; i < m.lay.length; i++) m.mat[i * 4] *= f([m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]]); return m; };
// Triangles where the eye goes. make() gives them to whatever is bumpiest; this thins its mesh once more, and what `weight` (p) → 0.. calls dear keeps its small edges
export const spend = (m, tris, tris2, weight) => {
  const n0 = m.lay.length, w = Float32Array.from({ length: n0 }, (_, i) => weight([m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]])), to = new Int32Array(n0).fill(-1), from = [];
  m.idx = Uint32Array.from(thin(m.pos, m.idx, tris, { stay: true, cost: (a, b, l) => l * l * 0.05 * (w[a] + w[b]) }).idx, v => (to[v] < 0 && ((to[v] = from.length), from.push(v)), to[v]));
  for (const [k, c] of [['pos', 3], ['nrm', 3], ['col', 4], ['mat', 4], ['lay', 1], ['scl', 1], ['bi', 4], ['bw', 4]]) {
    if (!m[k]) continue;
    const a = new m[k].constructor(from.length * c);
    from.forEach((v, i) => { for (let j = 0; j < c; j++) a[i * c + j] = m[k][v * c + j]; });
    m[k] = a;
  }
  m.idx2 = thin(m.pos, m.idx, tris2, { stay: true }).idx;
  return m;
};
// the light it sings with
export const LIGHT = { c: [0.4, 0.9, 0.82], rough: 0.5, glow: 1, soft: 0.8, lay: LAY.flesh, scl: 6 };
