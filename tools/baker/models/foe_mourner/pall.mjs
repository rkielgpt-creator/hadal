// The parish's pall: black silk velvet that lay on every coffin for sixty years, folded across and put round the shoulders because it had to go somewhere. Pinned at the throat,
// it stands off the coat in soft folds, its edge set with braid gone the colour of old spoons, with the initials of the last ones it covered; on the back an hourglass between two
// crossed oars, half unpicked for the silver. One long corner of the under fold hangs down behind on bones of its own. The fringe is twisted thread, and moths have been at it.
import { Group, PI, TAU, V, bar, clamp, hash, lerp, limb, noise, fbm, smooth } from './_s.mjs';
import { join } from '../../mesh.mjs';
import { cape, hang, strands } from '../../drape.mjs';
import { CORNER, arms, lying, sheets, tide, torso, worn } from './frame.mjs';
import { brooch } from './pin.mjs';
const { min, max, abs, sin, cos, hypot, floor, sqrt } = Math;

const VELVET = [0.104, 0.095, 0.106], NAP = [0.262, 0.247, 0.268], SILVER = [0.66, 0.635, 0.57], LOST = [0.075, 0.07, 0.085];
const hull = new Group([...torso(-0.026), ...arms(-0.034, 0.25), bar([0, 3.6, -0.008], [0, 3.75, 0], 0.112, 0.118, { k: 0.03, bone: 3 })]);
const LONG = 0.5, ROUND = 180, OPEN = 134, COLLAR = 0.124, K = (ROUND * 360) / 360 / (360 - OPEN), R1 = COLLAR / K, CLASP = 0.235;
// it hangs in points: two in front, where the corners are, and lower behind the arms than over them
const near = (a, c, w) => max(0, 1 - abs(((((a - c + PI) % TAU) + TAU) % TAU) - PI) / w);
const dip = a => 0.34 * near(a, 1.14, 0.62) ** 1.3 + 0.22 * near(a, TAU - 1.2, 0.55) ** 1.3 + 0.27 * near(a, 2.3, 0.85) ** 1.2 + 0.2 * near(a, TAU - 2.45, 0.8) ** 1.2;
const settle = () => cape({
  name: 'pall', body: hull, neck: [0, 3.607, -0.012], collar: COLLAR, long: LONG, round: ROUND, open: OPEN, clasps: [CLASP, CLASP + 0.05], clasp: 0.008, dip, lift: 0.05, cloth: 'velvet', stuff: { bend: 0.0165, thick: 0.003, skew: 11 }, fine: 0.0125, seed: 4,
  weigh: (u, v) => (v > 0.9 ? 2 : 1),
});
// folds run out from the pin and from the points of the shoulders, each begun by the solver and pressed deeper by its own weight
const FOLDS = [[0.055, 0.9], [0.135, 1.15], [0.215, 0.85], [0.3, 1.1], [0.375, 0.8], [0.452, 1.1], [0.532, 0.9], [0.61, 1.15], [0.695, 0.8], [0.775, 1.1], [0.86, 0.9], [0.945, 1.1]];
const ruck = (u, v) => {
  let h = 0;
  FOLDS.forEach(([c, A], i) => { const w = lerp(0.013, 0.027, v), z = (u - c - 0.018 * sin(v * 4 + i * 1.7) - 0.03 * (0.5 - c) * (1 - v)) / w; if (abs(z) < 2.6) h += A * 0.034 * smooth(0.14, 0.8, v) * Math.exp(-z * z * 1.35); });
  return h - 0.011 * smooth(0.1, 0.7, v);
};

// ───── the long corner: the lower fold of the cloth, a point that reaches nearly to the hem of the coat
const TOP = 3.3, TLONG = 1.07, wide = v => 0.44 * smooth(1.02, 0.28, v) + 0.016;
const behind = new Group([...torso(-0.015), limb([0, 3.02, -0.002], [0, 1.9, -0.012], [[0, 0.13, 0.108], [0.3, 0.2, 0.19], [1, 0.27, 0.27]], { k: 0.03, bone: 1 })]);
const corner = under => hang({
  name: 'corner', cloth: 'velvet', body: behind, stuff: { bend: 0.017, thick: 0.003 }, fine: 0.0125, grow: 0, steps: [0, 0, 2400], seed: 9,
  pieces: [{ name: 'corner', nu: 8, nv: 22, hem: 1, flat: (u, v) => [(u - 0.5) * wide(v), v * TLONG], at: (u, v) => { const x = -0.07 - 0.055 * v + (u - 0.5) * wide(v) * 0.72, y = TOP - v * TLONG * 0.99; return [x, y, v < 0.12 ? under(x, y).p[2] + 0.014 : -0.15 - 0.2 * v - 0.016 * sin(u * PI * 5) ** 2]; }, pin: (u, v) => v < 1e-6 }],
});
const RUN = [[-0.13, 0.9], [-0.052, 1.15], [0.028, 0.95], [0.108, 1.1], [0.17, 0.7]];
const fall = (s, t) => { let h = 0; RUN.forEach(([c, A], i) => { const v = t / TLONG, z = (s - c * (wide(v) / 0.44) - 0.008 * sin(t * 6 + i)) / (0.022 * (0.45 + 0.55 * wide(v) / 0.44)); h += A * 0.019 * smooth(0.02, 0.4, v) * Math.exp(-z * z * 1.4); }); return h - 0.006; };

// ───── needlework
// how far inside: an hourglass standing in its frame, sand run out, between two oars that cross behind it
const seg = (x, y, a, b, c, d) => { const u = c - a, v = d - b, t = clamp(((x - a) * u + (y - b) * v) / (u * u + v * v)); return hypot(x - a - u * t, y - b - v * t); };
const glass = (x, y) => {
  const a = abs(y), w = 0.05 + 0.27 * clamp((a - 0.04) / 0.5) ** 0.62, bulb = a < 0.6 ? 0.034 - abs(abs(x) - w) : -1, sand = y > 0.28 && y < 0.58 ? min(w - 0.075 - abs(x), y - 0.3 - 0.5 * abs(x)) : -1, bars = 0.045 - max(0, max(abs(a - 0.65) - 0.0, abs(x) - 0.4)), post = a < 0.65 ? 0.022 - abs(abs(x) - 0.37) : -1;
  return max(bulb, sand, bars, post);
};
const oar = (x, y, s) => { const X = x * s, d = seg(X, y, -0.62, -0.72, 0.6, 0.62), u = (X + 0.62) * 0.673 + (y + 0.72) * 0.739, blade = u > 1.3 ? 0.03 + 0.085 * smooth(1.3, 1.55, u) * smooth(1.98, 1.9, u) : u < 0.1 ? 0.045 : 0.024; return (u > 1.9 ? -1 : blade - d) - (hypot(x * 1.15, y * 0.82) < 0.5 ? 1 : 0); };
const sign = (x, y) => max(glass(x, y), oar(x, y, 1), oar(x, y, -1));
// capitals, in strokes on a grid 0..1 across, 0..1 down
const FONT = { A: [0, 1, 0.5, 0, 0.5, 0, 1, 1, 0.22, 0.62, 0.78, 0.62], B: [0, 0, 0, 1, 0, 0, 0.8, 0.12, 0.8, 0.12, 0.7, 0.45, 0, 0.48, 0.9, 0.6, 0.9, 0.6, 0.8, 1, 0.8, 1, 0, 1], C: [1, 0.15, 0.4, 0, 0.4, 0, 0, 0.5, 0, 0.5, 0.4, 1, 0.4, 1, 1, 0.85], E: [0, 0, 0, 1, 0, 0, 0.9, 0, 0, 0.5, 0.7, 0.5, 0, 1, 0.9, 1], H: [0, 0, 0, 1, 1, 0, 1, 1, 0, 0.5, 1, 0.5], J: [0.8, 0, 0.8, 0.8, 0.8, 0.8, 0.4, 1, 0.4, 1, 0, 0.8], M: [0, 1, 0.1, 0, 0.1, 0, 0.5, 0.6, 0.5, 0.6, 0.9, 0, 0.9, 0, 1, 1], R: [0, 0, 0, 1, 0, 0, 0.85, 0.15, 0.85, 0.15, 0.7, 0.5, 0.7, 0.5, 0, 0.5, 0.4, 0.5, 1, 1], T: [0, 0, 1, 0, 0.5, 0, 0.5, 1], W: [0, 0, 0.25, 1, 0.25, 1, 0.5, 0.35, 0.5, 0.35, 0.75, 1, 0.75, 1, 1, 0] };
const ROLL = 'AW.JM.EB.TH.RC.MA.WH.BE.JT.CR.AM.HB.'.split('');
const letters = (x, y, tall) => { const step = tall * 0.98, i = floor(x / step), q = FONT[ROLL[((i % ROLL.length) + ROLL.length) % ROLL.length]], X = (x / step - i - 0.14) / 0.6, Y = y / tall; if (!q || hash(i, 3, 5, 9) < 0.12) return -1; let d = 9; for (let k = 0; k < q.length; k += 4) d = min(d, seg(X * 0.62, Y, q[k] * 0.62, q[k + 1], q[k + 2] * 0.62, q[k + 3])); return (0.1 - d) * tall; };
// satin stitch d metres inside its outline; where the thread has been unpicked the pile is flat, and pricked with holes
const stitch = (d, k, px, gone, high = 0.0013) => {
  const a = smooth(-px * 0.5, px * 0.5, d); if (a <= 0) return null;
  const n = noise((k.s + k.t) * 420, (k.s - k.t) * 60, 3, 5);
  if (gone > 0.5) return { a: a * 0.85, c: V.mul(LOST, 0.9 + 0.5 * (n > 0.35 ? 1 : 0)), h: -0.0005, rough: 0.98, metal: 0 };
  const tar = clamp(0.45 + 0.6 * fbm(k.s * 24, k.t * 24, 2, 3, 6));
  return { a, c: V.mul(V.lerp(SILVER, [0.3, 0.27, 0.235], tar * 0.75), 0.88 + 0.26 * n), rough: 0.44, metal: 0.72, h: high * (sqrt(clamp(d / 0.003)) + 0.25 * n) };
};
// silver lace, a finger wide: two waves of flat thread through each other on a dark ground, a bead at each crossing
const braid = (x, y) => max(0.34 - abs(y - 0.52 * sin(x * TAU)), 0.34 - abs(y + 0.52 * sin(x * TAU)), 0.2 - abs(abs(y) - 0.92));
const trim = (k, px) => {
  if (k.inside || k.hem > 0.1 || (k.piece === 'corner' && k.t < 0.05)) return null;
  const y = k.hem, neck = k.piece === 'cape' && hypot(k.s, k.t) - R1 < 0.045;
  if (y < 0.0045 || neck) return y < 0.0045 ? stitch(0.0045 - y, k, px, 0, 0.0016) : null;
  const lost = fbm(k.along * 3.1, 3, 1, 3, 4) + 0.16 * noise(k.along * 60, y * 60, 1, 4) > 0.24 ? 1 : 0;
  if (y > 0.0075 && y < 0.0315) {
    const q = braid(k.along / 0.034, (y - 0.0195) / 0.012), o = stitch(0.012 - abs(y - 0.0195), k, px, lost, 0.0011);
    if (o && !lost) { const up = smooth(-0.04, 0.12, q); o.c = V.lerp(V.mul(o.c, 0.42), V.mul(o.c, 1.12), up); o.h += 0.0011 * up; o.metal *= up; }
    return o;
  }
  if (abs(y - 0.0385) < 0.0016) return stitch(0.0016 - abs(y - 0.0385), k, px, lost, 0.0009);
  // initials: along the hem behind, and down both sides of the corner
  if (y > 0.046 && y < 0.078 && (k.piece === 'corner' || k.p[2] < -0.03)) return stitch(letters(k.along, (0.0765 - y), 0.028), k, px, noise(k.along * 9, 4, 4, 8) > 0.42 ? 1 : 0, 0.0009);
  return null;
};
// velvet: dark where one looks into it, grey where the pile lies over, bald on the folds that rubbed the coffin's edge
const nap = (t, k) => {
  if (k.inside) { t.c = V.mul(t.c, 0.9); return; }
  const [x, y, z] = k.p, a = fbm(x * 7, y * 7, z * 7, 3, 91), b = noise(x * 34, y * 26, z * 34, 92), g = noise(x * 300, y * 300, z * 300, 93), graze = 1 - abs(k.n[2] * 0.6 + k.n[1] * 0.3), up = clamp(t.form), metal = t.metal > 0.3;
  if (metal) { t.c = V.mul(t.c, lerp(0.62, 1.05, clamp(k.sky * 1.4))); return; }
  t.c = V.lerp(t.c, NAP, clamp(0.5 * smooth(0.1, 0.7, up + 0.35 * a) + 0.3 * graze * smooth(-0.1, 0.4, a + 0.4 * b) + 0.25 * smooth(0.3, 0.55, b + 0.5 * a)) * 0.75);
  const bald = smooth(0.62, 0.95, up + 0.6 * a + 0.12 * b);
  t.c = V.lerp(t.c, [0.36, 0.325, 0.29], bald * 0.75);
  t.rough = lerp(0.93, 0.6, bald);
  t.c = V.mul(t.c, (1 + 0.16 * g) * (1 - 0.45 * clamp(-t.form)));
  // silt that has settled where it faces up
  t.c = V.lerp(t.c, [0.37, 0.37, 0.34], 0.4 * smooth(0.5, 0.95, k.n[1] + 0.35 * a));
  if (k.hem < 0.003) t.c = V.lerp(t.c, [0.42, 0.39, 0.36], 0.6);
};
const dress = { c: VELVET, rough: 0.94, lay: 25, scl: 8, thick: 0.0044, lining: { c: [0.13, 0.112, 0.11], rough: 0.62, lay: 5 }, hem: 0, stitch: false, wear: 0.35, damp: 0.6, slub: 0, dirt: false, salt: false, fray: false };

// ───── the fringe: threads twisted in pairs, of unlike length, stuck together here and there, eaten away in places
function fringe(g, q, edge, bones) {
  const L = [];
  let run = 0, last = null;
  for (let i = 0; i <= 900; i++) {
    const [u, v, du, dv] = edge(i / 900), a = g.at(q, u, v), b = g.at(q, u + du * 0.012, v + dv * 0.012);
    if (last) run += V.len(V.sub(a.p, last));
    last = a.p;
    while (L.length * 0.0104 < run) {
      const n = L.length, h = k => hash(n, k, 17, q.length), side = V.norm(V.sub(g.at(q, clamp(u + (du ? 0 : 0.004)), clamp(v + (dv ? 0 : 0.004))).p, a.p)), out = V.norm(V.sub(a.p, b.p));
      const eaten = noise(run * 6.5, 2, q.length, 31) + 0.35 * noise(run * 40, 5, 1, 32) > 0.36 || h(1) < 0.05;
      L.push(eaten ? null : { p: V.mad(a.p, out, -0.003), n: a.n, out, side: V.len(side) > 0.5 ? side : [1, 0, 0], h, b: bones(a.p, u, v, q, 0), long: 0.064 * (0.62 + 0.36 * h(2) + 0.42 * max(0, noise(run * 14, 7, 3, 33))) });
    }
  }
  return L.filter(Boolean).map((f, i) => {
    const { p, n, out, side, h, b, long } = f, hang_ = V.norm(V.add(V.mul(out, 0.28), [0, -1, 0])), sway = V.mul(side, (h(3) - 0.5) * 0.4), w = 0.0031 * (0.8 + 0.5 * h(4)), dir = V.norm(V.add(hang_, sway)), x = V.norm(V.sub(side, V.mul(dir, V.dot(side, dir))));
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
export const fine = p => (V.len(V.sub(p, PIN)) < 0.055 ? 1.5 : 1.12);
export default () => {
  const g = worn(settle(), (q, s, t, p, u, v) => ruck(u, v) + 0.0014 * noise(s * 20, t * 20, 4, 85)), over_ = lying(g, 'cape', -1), hem = g.at('cape', 0.5, 1).p[1], c = worn(corner(over_), (q, s, t, p) => { const h = fall(s, t); return p[1] > hem - 0.07 ? min(h, max(-0.03, p[2] - over_(p[0], max(p[1], hem - 0.02)).p[2] - 0.011 + 0.1 * max(0, hem - 0.01 - p[1]))) : h; }), own_ = g.pulls(0.1), pull = (...a) => calm(own_(...a), a[0]), tail = strands([CORNER], { root: 3, hold: 0.1 });
  const art = [trim, (k, px) => {
    // the sign, in the middle of the corner that hangs behind
    if (k.inside) return null;
    const x = (k.s - 0.03) / 0.118, y = (k.t - 0.3) / 0.118;
    if (abs(x) > 1 || abs(y) > 1.05) return null;
    return stitch(sign(x, y) * 0.118, k, px, noise(k.s * 14 + 3, k.t * 14, 2, 9) + (x > 0.12 ? 0.36 : -0.3) > 0.24 ? 1 : 0);
  }];
  const F = [
    ...fringe(g, 'cape', x => [x, 1, 0, -1], pull), ...fringe(g, 'cape', x => [0, lerp(CLASP + 0.06, 1, x), 1, 0], pull), ...fringe(g, 'cape', x => [1, lerp(CLASP + 0.06, 1, x), -1, 0], pull),
    ...fringe(c, 'corner', x => [0, lerp(0.16, 0.99, x), 1, 0], tail), ...fringe(c, 'corner', x => [1, lerp(0.16, 0.99, x), -1, 0], tail),
  ];
  // the pin goes through both edges where they meet, and its ornament lies over the place
  const e = [0, 1].map(u => g.at('cape', u, CLASP + 0.025)), q = V.lerp(e[0].p, e[1].p, 0.5), m = V.norm([0, -0.1, 1]);
  PIN = q;
  return join(g.mesh({ ...dress, tris: 2220, tris2: 360, edge: 0.1, bones: pull, art: [trim], look: nap }), c.mesh({ ...dress, tris: 700, tris2: 130, edge: 0.16, bones: tail, art, look: nap }), curtain(sheets(F, { contact: false }), F), brooch(V.mad(q, m, 0.013), m));
};
