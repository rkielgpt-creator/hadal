// The parish's pall: black silk velvet that lay on every coffin for sixty years, folded across and put round the shoulders because it had to go somewhere. Pinned at the throat,
// it falls in deep folds from there and from the points of the shoulders, its edge set with braid gone the colour of old spoons, and along it the initials of the last ones it covered;
// in the middle of the back, as large as it would go, an hourglass between two crossed oars, a third of it unpicked for the silver. One long corner of the under fold hangs down behind on bones of its own. The fringe is twisted thread, and moths have been at it.
import { Group, PI, TAU, V, bar, clamp, hash, lerp, limb, noise, fbm, smooth } from './_s.mjs';
import { join } from '../../mesh.mjs';
import { cape, hang, strands } from '../../drape.mjs';
import { CORNER, arms, lying, moved, sheets, torso, worn, written } from './frame.mjs';
import { brooch } from './pin.mjs';
const { min, max, abs, sin, hypot, sqrt, exp } = Math;

const VELVET = [0.098, 0.086, 0.102], NAP = [0.215, 0.198, 0.222], SILVER = [0.68, 0.675, 0.645], LOST = [0.215, 0.198, 0.21];
const hull = new Group([...torso(-0.026), ...arms(-0.034, 0.25), bar([0, 3.6, -0.008], [0, 3.75, 0], 0.112, 0.118, { k: 0.03, bone: 3 })]);
const LONG = 0.5, ROUND = 180, OPEN = 134, COLLAR = 0.124, K = (ROUND * 360) / 360 / (360 - OPEN), R1 = COLLAR / K, CLASP = 0.235;
// it hangs in points: two in front, where the corners are, and lower behind the arms than over them
const near = (a, c, w) => max(0, 1 - abs(((((a - c + PI) % TAU) + TAU) % TAU) - PI) / w);
const dip = a => 0.15 * near(a, 1.14, 0.55) ** 1.3 + 0.08 * near(a, TAU - 1.2, 0.5) ** 1.3 + 0.22 * near(a, 2.3, 0.85) ** 1.2 + 0.17 * near(a, TAU - 2.45, 0.8) ** 1.2;
const settle = () => cape({
  name: 'pall', body: hull, neck: [0, 3.607, -0.012], collar: COLLAR, long: LONG, round: ROUND, open: OPEN, clasps: [CLASP, CLASP + 0.05], clasp: 0.008, dip, lift: 0.05, cloth: 'velvet', stuff: { bend: 0.0165, thick: 0.003, skew: 11 }, fine: 0.0125, seed: 4,
  weigh: (u, v) => (v > 0.9 ? 2 : 1),
});
// folds run out from the pin and hang from the points of the shoulders and from the blades: each a ridge that begins where it is held and falls open downward, the cloth slack between them.
// [across the cloth 0..1 where it begins, how far down, across at the hem, height, half its width there]. The middle of the back lies quiet, for the sign
const FOLDS = [[0.004, 0.2, 0.012, 0.02, 0.03], [0.01, 0.24, 0.062, 0.03, 0.034], [0.055, 0.3, 0.103, 0.034, 0.036], [0.115, 0.34, 0.152, 0.042, 0.04], [0.17, 0.36, 0.205, 0.04, 0.04], [0.232, 0.3, 0.262, 0.046, 0.044], [0.31, 0.3, 0.325, 0.04, 0.044], [0.375, 0.4, 0.386, 0.026, 0.036],
  [0.622, 0.42, 0.615, 0.026, 0.036], [0.69, 0.3, 0.676, 0.043, 0.045], [0.765, 0.32, 0.738, 0.045, 0.043], [0.83, 0.36, 0.797, 0.038, 0.04], [0.885, 0.33, 0.85, 0.042, 0.04], [0.945, 0.3, 0.9, 0.032, 0.036], [0.99, 0.24, 0.94, 0.03, 0.033], [0.996, 0.2, 0.988, 0.018, 0.03]];
const ruck = (u, v) => {
  const across = (R1 + v * LONG) * PI;
  let p = 0, q = 0;
  FOLDS.forEach(([u0, v0, u1, A, w1], i) => {
    const k = clamp((v - v0) / (1 - v0)), x = (u - lerp(u0, u1, k) - 0.006 * k * sin(v * 5 + i * 1.7)) * across, w = lerp(0.4, 1, k ** 0.8) * w1 * ((x > 0) === (i % 3 > 0) ? 0.66 : 1.2), d = abs(x) / w;
    if (d > 4.5) return;
    const e = lerp(0.16, 0.34, k), h = A * smooth(v0 - 0.08, v0 + 0.55, v) ** 0.85 * exp(-1.35 * (sqrt(d * d + e * e) - e));
    if (h > p) { q = p; p = h; } else if (h > q) q = h;
  });
  return (p - q < 0.003 && q > 0 ? p + (0.003 - p + q) ** 2 / 0.012 : p) - 0.012 * smooth(0.15, 0.7, v);
};

// ───── the long corner: the lower fold of the cloth, a point that reaches nearly to the hem of the coat
const TOP = 3.3, TLONG = 1.07, wide = v => 0.44 * smooth(1.02, 0.28, v) + 0.016;
const behind = new Group([...torso(-0.015), limb([0, 3.02, -0.002], [0, 1.9, -0.012], [[0, 0.13, 0.108], [0.3, 0.2, 0.19], [1, 0.27, 0.27]], { k: 0.03, bone: 1 })]);
const corner = under => hang({
  name: 'corner', cloth: 'velvet', body: behind, stuff: { bend: 0.017, thick: 0.003 }, fine: 0.0125, grow: 0, steps: [0, 0, 2400], seed: 9,
  pieces: [{ name: 'corner', nu: 8, nv: 22, hem: 1, flat: (u, v) => [(u - 0.5) * wide(v), v * TLONG], at: (u, v) => { const x = -0.07 - 0.055 * v + (u - 0.5) * wide(v) * 0.72, y = TOP - v * TLONG * 0.99; return [x, y, v < 0.12 ? under(x, y).p[2] + 0.014 : -0.15 - 0.2 * v - 0.016 * sin(u * PI * 5) ** 2]; }, pin: (u, v) => v < 1e-6 }],
});
const RUN = [[-0.13, 0.9], [-0.052, 1.15], [0.028, 0.95], [0.108, 1.1], [0.17, 0.7]];
const fall = (s, t) => { let h = 0; RUN.forEach(([c, A], i) => { const v = t / TLONG, x = s - c * (wide(v) / 0.44) - 0.008 * sin(t * 6 + i), d = abs(x) / (0.03 * (0.4 + 0.6 * wide(v) / 0.44) * ((x > 0) === (i % 2 > 0) ? 0.65 : 1.2)); h = max(h, A * 0.029 * smooth(0.02, 0.4, v) * exp(-1.35 * (sqrt(d * d + 0.07) - 0.26))); }); return h - 0.008; };

// ───── needlework
// how far inside: an hourglass standing in its frame, sand run out, between two oars that cross behind it
const HG = 0.62, seg = (x, y, a, b, c, d) => { const u = c - a, v = d - b, t = clamp(((x - a) * u + (y - b) * v) / (u * u + v * v)); return hypot(x - a - u * t, y - b - v * t); };
const glass = (x, y) => {
  const a = abs(y), w = 0.05 + 0.27 * clamp((a - 0.04) / 0.5) ** 0.62, bulb = a < 0.6 ? 0.034 - abs(abs(x) - w) : -1, sand = y > 0.28 && y < 0.58 ? min(w - 0.075 - abs(x), y - 0.3 - 0.5 * abs(x)) : -1, bars = 0.045 - max(0, max(abs(a - 0.65) - 0.0, abs(x) - 0.4)), post = a < 0.65 ? 0.022 - abs(abs(x) - 0.37) : -1;
  return max(bulb, sand, bars, post);
};
// each oar runs from its grip low on one side to its blade high on the other, and goes under the glass
const oar = (x, y, s) => { const X = x * s, d = seg(X, y, -0.8, 0.94, 0.8, -0.94), u = ((X + 0.8) * 1.6 + (0.94 - y) * 1.88) / 2.469, blade = u > 1.66 ? 0.034 + 0.09 * smooth(1.66, 1.84, u) * (1 - 0.3 * smooth(2.2, 2.42, u)) - (abs(u - 2.08) < 0.024 || abs(u - 2.17) < 0.014 ? 0.2 : 0) : u < 0.17 ? 0.06 : 0.041; return (u > 2.42 ? -1 : blade - d) - (max(abs(x) - 0.33, abs(y) - 0.475) < 0 ? 1 : 0); };
const sign = (x, y) => max(glass(x / HG, y / HG) * HG, oar(x, y, 1), oar(x, y, -1));
// the last ones it covered: a pair of letters and a cross between, sewn by whoever was left
const ROLL = 'A+W I+M  E+B T+H R+C  M+A W+H B+E  S+T N+I C+R  H+M ';
const letters = (x, y, tall) => written(ROLL, ((x % 1.42) + 1.42) % 1.42, y, tall, 0.17, 0.98);
// satin stitch d metres inside its outline; where the thread has been unpicked the pile is flat, and pricked with holes
const stitch = (d, k, px, gone, high = 0.0013) => {
  const a = smooth(-px * 0.5, px * 0.5, d); if (a <= 0) return null;
  const n = noise((k.s + k.t) * 420, (k.s - k.t) * 60, 3, 5);
  // what is left there: crushed pile, and along the outline the holes of the needle
  if (gone > 0.5) { const row = d < 0.0034, hole = row && ((k.s * 210 + k.t * 340) % 1 + 1) % 1 < 0.4, stub = !row && noise(k.s * 330, k.t * 330, 4, 7) > 0.42; return { a: a * (hole || stub ? 0.95 : 0.8), c: hole ? [0.03, 0.026, 0.03] : row || stub ? [0.44, 0.425, 0.4] : V.mul(LOST, 0.9 + 0.3 * n), h: hole ? -0.0011 : stub ? 0.0008 : -0.0004, rough: 0.98, metal: 0 }; }
  const tar = clamp(0.45 + 0.6 * fbm(k.s * 24, k.t * 24, 2, 3, 6));
  return { a, c: V.mul(V.lerp(SILVER, [0.33, 0.315, 0.3], tar * 0.72), 0.88 + 0.26 * n), rough: 0.5, metal: 0.55, h: high * (sqrt(clamp(d / 0.003)) + 0.25 * n) };
};
// silver lace, a finger wide: two waves of flat thread through each other on a dark ground, a bead at each crossing
const braid = (x, y) => max(0.36 - abs(y - 0.5 * sin(x * TAU)), 0.36 - abs(y + 0.5 * sin(x * TAU)), 0.22 - abs(abs(y) - 0.9));
const trim = (k, px) => {
  if (k.inside || k.hem > 0.1 || (k.piece === 'corner' && k.t < 0.05)) return null;
  // metres along the edge: on the cape round the hem, or up its front
  const y = k.hem, side = min(k.u, 1 - k.u) * (R1 + k.v * LONG) * PI, cape_ = k.piece === 'cape', at = cape_ ? (side < 0.05 && k.v < 0.93 ? k.v * LONG : (k.u - 0.5) * (R1 + LONG) * PI) : k.t, neck = cape_ && hypot(k.s, k.t) - R1 < 0.045;
  if (y < 0.0045 || neck) return y < 0.0045 ? stitch(0.0045 - y, k, px, 0, 0.0016) : null;
  const lost = fbm(at * 3.1, 3, 1, 3, 4) + 0.16 * noise(at * 60, y * 60, 1, 4) > 0.24 ? 1 : 0;
  if (y > 0.0075 && y < 0.0315) {
    const q = braid(at / 0.052, (y - 0.0195) / 0.012), o = stitch(0.012 - abs(y - 0.0195), k, px, lost, 0.0011);
    if (o && !lost) { const up = smooth(-0.04, 0.12, q); o.c = V.lerp(V.mul(o.c, 0.4), V.mul(o.c, 1.02), up); o.h += 0.0011 * up; o.metal *= up; }
    return o;
  }
  if (abs(y - 0.0385) < 0.0016) return stitch(0.0016 - abs(y - 0.0385), k, px, lost, 0.0009);
  // initials: along the hem behind, and down both sides of the corner
  if (y > 0.045 && y < 0.082 && (cape_ ? k.v > 0.6 && k.p[2] < -0.03 : k.v < 0.8)) return stitch(letters(at + 20 * 1.42 + (cape_ ? 0.05 : k.u > 0.5 ? 0.6 : 0), 0.0795 - y, 0.031), k, px, noise(at * 9, 4, 4, 8) > 0.5 ? 1 : 0, 0.0009);
  return null;
};
// velvet: dark where one looks into it, grey where the pile lies over, bald on the folds that rubbed the coffin's edge
const nap = (t, k) => {
  if (k.inside) { t.c = V.mul(t.c, 0.9); return; }
  const [x, y, z] = k.p, a = fbm(x * 7, y * 7, z * 7, 3, 91), b = noise(x * 34, y * 26, z * 34, 92), g = noise(x * 300, y * 300, z * 300, 93), graze = 1 - abs(k.n[2] * 0.6 + k.n[1] * 0.3), up = clamp(t.form), metal = t.metal > 0.3;
  if (metal) { t.c = V.mul(t.c, lerp(0.62, 1.05, clamp(k.sky * 1.4))); return; }
  t.c = V.lerp(t.c, NAP, clamp(0.5 * smooth(0.1, 0.7, up + 0.35 * a) + 0.3 * graze * smooth(-0.1, 0.4, a + 0.4 * b) + 0.25 * smooth(0.3, 0.55, b + 0.5 * a)) * 0.75);
  const bald = smooth(0.62, 0.95, up + 0.6 * a + 0.12 * b);
  t.c = V.lerp(t.c, [0.3, 0.27, 0.245], bald * 0.7);
  t.rough = lerp(0.97, 0.84, bald);
  t.c = V.mul(t.c, (1 + 0.16 * g) * (1 - 0.55 * clamp(-t.form * 1.3)) * lerp(0.55, 1.08, smooth(0.2, 0.85, k.sky)));
  // silt that has settled where it faces up
  t.c = V.lerp(t.c, [0.37, 0.37, 0.34], 0.4 * smooth(0.5, 0.95, k.n[1] + 0.35 * a));
  if (k.hem < 0.003) t.c = V.lerp(t.c, [0.42, 0.39, 0.36], 0.6);
};
const dress = { c: VELVET, rough: 0.97, lay: 25, scl: 8, thick: 0.0044, lining: { c: [0.105, 0.085, 0.085], rough: 0.86, lay: 5, sky: 0.32 }, hem: 0, stitch: false, wear: 0.12, damp: 0.2, slub: 0, dirt: false, salt: false, fray: false };

// ───── the fringe: threads twisted in pairs, of unlike length, stuck together here and there, eaten away in places
function fringe(g, q, edge, bones) {
  const L = [];
  let run = 0, last = null;
  for (let i = 0; i <= 900; i++) {
    const [u, v, du, dv] = edge(i / 900), a = g.at(q, u, v), b = g.at(q, u + du * 0.012, v + dv * 0.012);
    if (last) run += V.len(V.sub(a.p, last));
    last = a.p;
    while (L.length * 0.0135 < run) {
      const n = L.length, h = k => hash(n, k, 17, q.length), side = V.norm(V.sub(g.at(q, clamp(u + (du ? 0 : 0.004)), clamp(v + (dv ? 0 : 0.004))).p, a.p)), out = V.norm(V.sub(a.p, b.p));
      const eaten = noise(run * 6.5, 2, q.length, 31) + 0.35 * noise(run * 40, 5, 1, 32) > 0.36 || h(1) < 0.05;
      L.push(eaten ? null : { p: V.mad(a.p, out, -0.003), n: a.n, out, side: V.len(side) > 0.5 ? side : [1, 0, 0], h, b: bones(a.p, u, v, q, 0), long: 0.064 * (0.62 + 0.36 * h(2) + 0.42 * max(0, noise(run * 14, 7, 3, 33))) });
    }
  }
  return L.filter(Boolean).map((f, i) => {
    const { p, n, out, side, h, b, long } = f, hang_ = V.norm(V.add(V.mul(out, 0.28), [0, -1, 0])), sway = V.mul(side, (h(3) - 0.5) * 0.4), w = 0.0028 * (0.8 + 0.5 * h(4)), dir = V.norm(V.add(hang_, sway)), x = V.norm(V.sub(side, V.mul(dir, V.dot(side, dir))));
    const face = V.dot(V.cross(x, dir), n) > 0;
    return { nu: 1, nv: 1, turn: face, under: 1, sparse: i % 6 ? [[0, 1], [0]] : [[0, 1], [0, 1]], seed: i, at: (u, t) => V.add(V.mad(V.mad(p, dir, long * t), x, (u - 0.5) * 2 * w * (1 - 0.45 * t)), V.mul(n, 0.004 * (1 - t))), flat: (u, t) => [(u - 0.5) * 2 * w, long * t], bones: () => b,
      paint: { c: V.mul(SILVER, 0.62 + 0.3 * h(5)), rough: 0.6, metal: 0.45, lay: 14, scl: 13, fine: (X, Y) => 0.0012 * sin((Y + X * 1.4) * TAU / 0.0062) },
      last(t, u, v2) { const tw = sin((v2 * long + (u - 0.5) * 2 * w * 1.4) * TAU / 0.0062), k = clamp(0.4 + 0.5 * noise(i * 0.37, v2 * 3, 1, 6)); t.c = V.mul(V.lerp(t.c, [0.25, 0.225, 0.19], k * 0.8 * (0.4 + 0.6 * v2)), (0.8 + 0.28 * tw) * lerp(0.55, 1.05, t.ao)); t.metal = 0.45 * (1 - k * 0.7); } };
  });
}
// it lies on the shoulders more than on the ribs, and only half goes with the arms: what an arm does beyond that, it does from under it
const calm = (L, p) => {
  const W = {};
  for (const [b, w] of L) { const c = b === 8 ? 7 : b === 12 ? 11 : b, k = c === 7 || c === 11 ? 0.49 : 1; W[c] = (W[c] || 0) + w * k; if (k < 1) W[c - 1] = (W[c - 1] || 0) + w * (1 - k); }
  if (W[3]) { const w = W[3] * 0.54, l = smooth(-0.05, 0.05, p[0]); W[3] -= w; W[6] = (W[6] || 0) + w * l; W[10] = (W[10] || 0) + w * (1 - l); }
  return Object.entries(W).map(([b, w]) => [+b, w]);
};
// seen from afar the fringe is one curtain with an uneven edge: from every sixth thread to the next, on both faces. (A thread is eight points: four before, four behind)
const curtain = (m, F) => {
  const I = [], mid = i => F[i].at(0.5, 0);
  for (let i = 0; i < F.length - 1;) { let k = i; while (k < i + 6 && k + 1 < F.length && V.len(V.sub(mid(k), mid(k + 1))) < 0.055) k++; if (k > i) for (const [o, s] of [[0, F[i].turn], [4, !F[i].turn]]) { const [a, b, d, e] = [i * 8 + o, k * 8 + o + 1, i * 8 + o + 2, k * 8 + o + 3]; for (const t of [[a, d, b], [b, d, e]]) I.push(...(s ? [t[0], t[2], t[1]] : t)); } i = max(k, i + 1); }
  m.idx2 = Uint32Array.from(I);
  return m;
};
let PIN = [0, 3.57, 0.11];
export const fine = p => (V.len(V.sub(p, PIN)) < 0.055 ? 1.5 : p[2] < -0.07 && abs(p[0]) < 0.17 && p[1] > 3.1 ? 1.45 : 1.12);
// its collar has sunk down on itself, so that the rope is seen between it and the foot of the jar
const sunk = (q, s, t, p) => { const k = max(0, p[1] - 3.595), o = 1 + 0.05 * smooth(0, 0.08, k); return [p[0] * o, p[1] - 0.56 * k, p[2] * o]; };
export default () => {
  const g = worn(moved(settle(), sunk), (q, s, t, p, u, v) => ruck(u, v) + 0.0014 * noise(s * 20, t * 20, 4, 85)), over_ = lying(g, 'cape', -1), hem = g.at('cape', 0.5, 1).p[1], c = worn(corner(over_), (q, s, t, p) => { const h = fall(s, t); return p[1] > hem - 0.24 ? min(h, max(-0.03, p[2] - over_(p[0], max(p[1], hem - 0.02)).p[2] - 0.011 + 0.3 * max(0, hem - 0.01 - p[1]))) : h; }), own_ = g.pulls(0.1), pull = (...a) => calm(own_(...a), a[0]), swing = strands([CORNER], { root: 3, hold: 0.1 });
  // under the cape the corner goes with it, or it would come through; from its hem on it hangs by itself
  const tail = (...a) => { const p = a[0], k = smooth(hem + 0.01, hem - 0.2, p[1]), W = {}; for (const [b, w] of calm([[3, 1]], p)) W[b] = (W[b] || 0) + w * (1 - k); for (const [b, w] of swing(...a)) W[b] = (W[b] || 0) + w * k; return Object.entries(W).filter(e => e[1] > 0.003).map(([b, w]) => [+b, w]); };
  // the sign, in the middle of the back. A third of it is gone, from the right: they had begun to pick it out for the silver, and stopped
  const Z = 0.178, own = (x, y) => 0.3 * noise(x * 1.7 + 3, y * 1.7, 2, 9) + 0.12 * noise(x * 9, y * 9, 2, 10) + (x - 0.18) * 0.95 - 1.1 * smooth(-0.42, -0.62, y);
  const badge = (k, px) => { if (k.inside) return null; const x = (k.s + 0.004) / Z, y = (k.t - R1 - 0.268) / Z; if (abs(x) > 1.02 || abs(y) > 1.1) return null; return stitch(sign(x, y) * Z, k, px, own(x, y) > 0.24 ? 1 : 0, 0.0021); };
  // and the thread they were pulling at when they stopped
  const at0 = g.at('cape', 0.5 + 0.075, 0.62), loose = { nu: 1, nv: 5, under: 1, turn: false, sparse: [[0, 1], [0, 5]], seed: 7, bones: () => [[3, 1]], flat: (u, t) => [(u - 0.5) * 0.004, t * 0.2], paint: { c: [0.55, 0.54, 0.5], rough: 0.6, metal: 0.4, lay: 14, scl: 13 }, at: (u, t) => { const q = V.mad(at0.p, at0.n, 0.007 + 0.006 * sin(t * 9)); return [q[0] + (u - 0.5) * 0.0042 + 0.012 * sin(t * 7), q[1] - 0.19 * t, q[2] - 0.05 * t]; }, last(t) { t.c = V.mul(t.c, 0.9); } };
  const F = [
    ...fringe(g, 'cape', x => [x, 1, 0, -1], pull),
    ...fringe(c, 'corner', x => [0, lerp(0.16, 0.99, x), 1, 0], tail), ...fringe(c, 'corner', x => [1, lerp(0.16, 0.99, x), -1, 0], tail),
  ];
  // the pin goes through both edges where they meet, and its ornament lies over the place
  const e = [0, 1].map(u => g.at('cape', u, CLASP + 0.025)), q = V.lerp(e[0].p, e[1].p, 0.5), m = V.norm([0, -0.1, 1]);
  PIN = q;
  return join(g.mesh({ ...dress, tris: 2000, tris2: 340, edge: 0.07, bones: pull, art: [trim, badge], look: nap }), c.mesh({ ...dress, tris: 570, tris2: 100, edge: 0.17, bones: tail, art: [trim], look: nap }), curtain(sheets(F, { contact: false }), F), sheets([loose], { contact: false }), brooch(V.mad(q, m, 0.013), m));
};
