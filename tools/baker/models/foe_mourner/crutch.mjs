// The crutch: a sounding pole of the parish boat, three metres and forty. The marks a leadsman reads with his fingers in the dark are still nailed to it, two strips of leather, three,
// a white rag, a red one, a knotted cord; somebody has cut tallies in fives. Cord is wound where hands go, the crosspiece is padded with sacking, and black crape is tied under it as
// on a mute's wand. Its iron foot is a four-square spike with a collar, so that it does not sink for ever. From the crosspiece hang the shoes of somebody who will want them again.
import { Group, PI, TAU, V, ball, bar, box, clamp, cut, drum, fbm, field, hash, lerp, limb, noise, rope, smooth } from './_s.mjs';
import { join, make } from '../../mesh.mjs';
import { hemp, iron, linen, over, rivets, wood } from '../../matter.mjs';
import { hard, sheets } from './frame.mjs';
import { CRAPE } from './neck.mjs';
const { min, max, abs, sin, cos, hypot, floor, sqrt, atan2 } = Math;

const PX = -1.25, TOP = 3.41, bend = y => [0.006 * sin(y * 1.7 + 0.4) * smooth(0, 0.6, y), 0.005 * sin(y * 2.3 + 1) * smooth(0, 0.6, y)], on = (y, a, r) => { const [bx, bz] = bend(y); return [PX + bx + sin(a) * r, y, bz + cos(a) * r]; };
const WORK = [1.62, 2.16], KNOTS = [[0.74, 0.6], [1.32, 3.4], [2.36, 1.2], [2.54, 4.6], [3.1, 2.2]];
// tallies: four strokes and one across, over and over, some older than others
const tally = (y, a) => { let d = 0; for (let i = 0; i < 9; i++) { const y0 = 1.03 + i * 0.062 + 0.006 * hash(i, 1, 1, 6), w = a - 0.35 + 0.2 * sin(i); if (abs(y - y0 - 0.021) > 0.04 || abs(w) > 0.75) continue; const n = i === 8 ? 3 : 5; for (let k = 0; k < min(4, n); k++) d = max(d, smooth(0.0032, 0.0008, abs(y - y0 - k * 0.0125 - 0.004 * w)) * smooth(0.62, 0.45, abs(w + 0.08 * hash(i, k, 2, 6)))); if (n === 5) d = max(d, smooth(0.0036, 0.001, abs(y - y0 - 0.019 - 0.05 * w)) * smooth(0.55, 0.45, abs(w))); } return d; };
function pole() {
  const W = wood({ kind: 'oak', worm: 0.25, checks: 0.7, wear: 0.4, green: 0.12, c: [0.285, 0.262, 0.225], seed: 81 }), CORD = hemp({ r: 0.0042, strands: 3, fray: 0.3, tar: 0.45, wet: 0.3, salt: 0.2, c: [0.42, 0.34, 0.23], seed: 82 });
  const STAFF = {
    ...W,
    fine(x, y, z, own) { const [bx, bz] = bend(y), a = atan2(x - PX - bx, z - bz); return W.fine(x, y, z, own) - 0.0034 * tally(y, a); },
    look(t, x, y, z, own) {
      W.look(t, x, y, z, own);
      const [bx, bz] = bend(y), a = atan2(x - PX - bx, z - bz), n = fbm(x * 18, y * 5, z * 18, 3, 7), k = tally(y, a);
      // grey as a jetty where nobody touches it; above and below the cord, and under the head, black with hands, and polished by them; black with wet at the foot
      t.c = V.lerp(t.c, [0.34, 0.33, 0.3], 0.5 * smooth(-0.1, 0.4, n));
      const grip = max(smooth(1.4, 1.62, y) * smooth(2.6, 2.25, y), smooth(2.95, 3.3, y)) * clamp(0.75 + 0.9 * n);
      t.c = V.lerp(t.c, [0.115, 0.092, 0.072], grip * 0.78); t.rough = lerp(t.rough, 0.42, grip * 0.6);
      t.c = V.mul(t.c, 1 - 0.5 * smooth(0.95, 0.2, y + 0.3 * n));
      t.c = V.lerp(t.c, [0.2, 0.25, 0.12], 0.4 * smooth(0.9, 0.3, y) * smooth(0, 0.4, n));
      t.c = V.lerp(t.c, k > 0.5 ? [0.13, 0.1, 0.07] : t.c, k);
      for (const [ky, ka] of KNOTS) { const d = hypot(y - ky, 0.03 * (((a - ka + PI) % TAU + TAU) % TAU - PI) * 1.2); t.c = V.lerp(t.c, V.mul([0.23, 0.145, 0.085], 0.8 + 0.4 * sin(d * 900)), smooth(0.024, 0.014, d) * 0.8); }
    },
  };
  const S = [], P = Array.from({ length: 27 }, (_, i) => { const y = 0.16 + (i / 26) * (TOP - 0.18), [x, z] = bend(y); return [PX + x, y, z]; });
  S.push(rope(P, 0.0288, { n: 52, paint: STAFF, bone: 30, k: 0.0008, bump: (x, y, z) => { const [bx, bz] = bend(y), a = atan2(x - PX - bx, z - bz); let b = 0.0011 * cos(a * 4 + noise(1, y * 3, 2, 5) * 4); for (const [ky, ka] of KNOTS) { const e = (((a - ka + PI) % TAU + TAU) % TAU - PI) * 0.03; b += 0.0075 * Math.exp(-(((y - ky) / 0.026) ** 2) - (e / 0.02) ** 2); } return b; }, amp: 0.009 }));
  // cord, laid close, each turn against the last: too fine to be modelled, so it is told by its relief
  const WOUND = { ...CORD, fine(x, y, z) { const [bx, bz] = bend(y), a = atan2(x - PX - bx, z - bz), u = y / 0.0088 - a / TAU, f = u - floor(u); return 0.0032 * sqrt(max(0, 1 - (2 * f - 1) ** 2)) + 0.0007 * sin(a * 42 + u * 9); }, look(t, x, y, z, own) { const [bx, bz] = bend(y), a = atan2(x - PX - bx, z - bz), u = y / 0.0088 - a / TAU, f = u - floor(u), n = fbm(x * 30, y * 8, z * 30, 3, 9); t.c = V.lerp([0.4, 0.32, 0.215], [0.6, 0.52, 0.38], clamp(0.35 + n)); t.c = V.lerp(t.c, [0.19, 0.145, 0.1], 0.6 * smooth(-0.1, 0.4, n + 0.35 * cos(a - 0.6))); t.c = V.mul(t.c, 0.35 + 0.75 * sqrt(max(0, 1 - (2 * f - 1) ** 2))); t.rough = 0.75; } };
  const Y = (a, b, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const y = lerp(a, b, i / n), [x, z] = bend(y); return [PX + x, y, z]; });
  S.push(rope(Y(...WORK), 0.0312, { n: 16, paint: WOUND, bone: 30, k: 0.0005 }));
  const e = on(1.62, 0.5, 0.034); S.push(rope([e, V.add(e, [0.012, -0.03, 0.012]), V.add(e, [0.006, -0.085, 0.008])], [0.0046, 0.0044, 0.0052], { n: 5, ...hard(CORD, 30) }));
  // the iron foot
  const I = iron({ rust: 0.85, wear: 0.4, pits: 0.8, seed: 83 });
  S.push(field([PX, 0.1, 0, 0.13], (x, y, z) => { const q = (abs(x - PX) + abs(z)) * 0.7071; return max(max(q - lerp(0.0022, 0.0205, clamp(y / 0.17)), max(abs(x - PX), abs(z)) - lerp(0.003, 0.025, clamp(y / 0.17))), -y, y - 0.2); }, hard(I, 30)), drum([PX, 0.194, 0], 0.0525, 0.0062, 0.003, { ...hard(I, 30), bump: (x, y, z) => 0.0016 * noise(x * 60, y * 60, z * 60, 5), amp: 0.002 }), bar([PX, 0.2, 0], [PX, 0.335, 0], 0.033, 0.0325, hard(I, 30)));
  for (const s of [1, -1]) S.push(box([PX, 0.43, s * 0.0285], [0.0105, 0.115, 0.0042], 0.002, hard(rivets(I, { on: { c: [PX, 0.43, 0], to: [0, 0, s], side: [1, 0, 0] }, r: 0.0052, at: [[0, 0.09], [0, 0.03], [0, -0.03]] }), 30)));
  for (const y of [0.375, 0.5]) S.push(drum([PX + bend(y)[0], y, bend(y)[1]], 0.0332, 0.0085, 0.002, hard(I, 30)));
  // two struts under the crosspiece
  for (const s of [1, -1]) S.push(limb([PX + s * 0.022, TOP - 0.145, 0], [PX + s * 0.105, TOP - 0.012, 0], [[0, 0.0125, 0.0155], [1, 0.0115, 0.014]], { side: [0, 0, 1], paint: STAFF, bone: 30, k: 0.004 }));
  return make(new Group(S, { k: 0.0008 }), { h: 0.0048, tris: 420, tris2: 108, hue: 0, melt: 0, name: 'pole' });
}
function head() {
  const SACK = over(linen({ c: [0.43, 0.375, 0.29], seed: 84 }), { fine: (x, y, z) => 0.0016 * sin(x * 900) * sin((atan2(y - TOP, z)) * 34) + 0.002 * noise(x * 40, y * 40, z * 40, 5), look(t, x, y, z) { const n = fbm(x * 14, y * 14, z * 14, 3, 6), w = sin(x * 900) * sin(atan2(y - TOP, z) * 34); t.c = V.mul(t.c, (0.85 + 0.3 * w) * (1 - 0.45 * smooth(0.0, 0.5, n))); t.c = V.lerp(t.c, [0.2, 0.15, 0.1], 0.65 * smooth(TOP + 0.01, TOP + 0.036, y + 0.012 * n)); t.rough = 0.88; } }), W = wood({ kind: 'oak', wear: 0.8, checks: 0.6, axis: 'x', c: [0.2, 0.17, 0.135], seed: 85 }), CORD = hemp({ r: 0.0058, strands: 3, fray: 0.5, tar: 0.35, wet: 0.2, salt: 0.3, c: [0.52, 0.42, 0.28], seed: 86 });
  const S = [limb([PX - 0.165, TOP, 0], [PX + 0.165, TOP, 0], [[0, 0.0225, 0.0245], [0.5, 0.021, 0.024], [1, 0.0225, 0.0245]], { side: [0, 1, 0], ...hard(W, 30) })];
  // the padding has been sat into: flat on top, bulging between its bindings
  S.push(limb([PX - 0.128, TOP + 0.004, 0], [PX + 0.128, TOP + 0.004, 0], [[0, 0.026, 0.028], [0.07, 0.033, 0.038], [0.2, 0.036, 0.043], [0.36, 0.031, 0.037], [0.5, 0.037, 0.044], [0.66, 0.031, 0.037], [0.82, 0.037, 0.043], [0.93, 0.033, 0.038], [1, 0.026, 0.028]], { side: [0, 1, 0], ...hard(SACK, 30), bump: (x, y, z) => 0.0035 * noise(x * 30, y * 26, z * 26, 8) - 0.007 * smooth(TOP + 0.022, TOP + 0.04, y), amp: 0.01 }));
  for (const [x, n] of [[-0.036, 3], [0.036, 3], [-0.116, 2], [0.116, 2]]) { const Q = []; for (let i = 0; i <= n * 9; i++) { const a = (i / 9) * TAU + 1; Q.push([PX + x + (i / 9 - n / 2) * 0.0108, TOP + 0.003 + cos(a) * 0.0335, sin(a) * 0.0395]); } S.push(rope(Q, 0.0058, { n: n * 9, ...hard(CORD, 30) })); }
  // lashed to the pole across the corner
  for (const s of [1, -1]) S.push(rope([[PX + s * 0.034, TOP + 0.036, 0.006], [PX + s * 0.006, TOP - 0.004, 0.04], [PX - s * 0.03, TOP - 0.055, 0.022]], 0.0062, { n: 6, ...hard(CORD, 30) }), rope([[PX + s * 0.034, TOP + 0.036, -0.006], [PX + s * 0.006, TOP - 0.004, -0.04], [PX - s * 0.03, TOP - 0.055, -0.022]], 0.0062, { n: 6, ...hard(CORD, 30) }));
  return make(new Group(S, { k: 0.001 }), { h: 0.0045, tris: 240, tris2: 62, hue: 0, melt: 0, name: 'crosspiece' });
}
// what tells the depth, and the crape's hanging ends
const LEATHER = { c: [0.34, 0.215, 0.13], rough: 0.6, lay: 6, scl: 9, fine: (x, y) => 0.0006 * noise(x * 160, y * 160, 1, 5) }, RAG = c => ({ c, rough: 0.92, lay: 5, scl: 12, soft: 0.4, fine: (x, y) => 0.0009 * sin(x * 700) * sin(y * 700) + 0.001 * noise(x * 60, y * 40, 1, 6) });
function marks() {
  const L = [], tab = (y, a, w, long, paint, o = {}) => { const r0 = 0.03, seed = L.length; L.push({ nu: o.nu || 1, nv: o.nv || 4, under: 2, thick: 0, sparse: [[0, o.nu || 1], o.nv > 4 ? [0, 3, o.nv] : [0, o.nv || 4]], seed, paint, turn: true, bones: o.bones || (() => [[30, 1]]), flat: (u, v) => [(u - 0.5) * 2 * w, v * long], last: o.last || ((t, u, v) => { t.c = V.mul(t.c, 0.75 + 0.5 * noise(u * 4, v * 9, seed, 4) + 0.25 * v); }),
    at: (u, v) => { const x = (u - 0.5) * 2, W = w * (1 - (o.taper || 0.15) * v) * (1 + (o.gather || 0) * (smooth(0, 0.35, v) - 1)), out = r0 + 0.004 + (o.out || 0.013) * smooth(0, 0.35, v) * (1 - 0.35 * v) + 0.006 * sin(v * 6 + seed) * v + (o.fold || 0) * sin(x * 5 + v * 4 + seed) * smooth(0.1, 0.5, v), p = on(y - v * long, a + 0.1 * sin(v * 4 + seed), out), s = [cos(a), 0, -sin(a)]; return V.add(V.mad(p, s, x * W), [0, -(o.rag || 0) * hash(floor(u * 5), seed, 2, 9) * v * long * 0.3, 0]); } }); };
  // two strips at five fathoms, three at seven, a white rag, a red one
  for (const s of [-1, 1]) tab(0.98, 0.45 + s * 0.3, 0.0085, 0.125 + 0.02 * s, LEATHER, { taper: 0.4, nv: 3 });
  for (const s of [-1, 0, 1]) tab(2.44, 0.5 + s * 0.42, 0.0082, 0.13 + 0.025 * noise(s, 3, 3, 3), LEATHER, { taper: 0.35, nv: 3 });
  tab(1.42, 0.2, 0.034, 0.17, RAG([0.72, 0.7, 0.62]), { nu: 3, nv: 5, gather: 0.7, fold: 0.007, rag: 0.8, thick: 0.002, taper: 0.1 });
  tab(2.62, 0.35, 0.033, 0.185, RAG([0.5, 0.115, 0.085]), { nu: 3, nv: 5, gather: 0.7, fold: 0.008, rag: 0.9, thick: 0.002, taper: 0.1 });
  // the ends of the crape hang free: each has come apart along its threads into three or four, no two of a length, thin enough for light to come between
  const loose = p => { const k = smooth(3.02, 2.92, p[1]); return [[67, 1 - k], [68, k]]; }, dye = (t, u, v) => { const n = noise(u * 5, v * 14, 3, 9); t.c = V.lerp(t.c, [0.27, 0.23, 0.195], 0.5 * smooth(0.1, 0.6, n + 0.4 * v) + 0.45 * smooth(0.16, 0, min(u, 1 - u))); };
  [[0.55, 0.36, 3.05], [2.6, 0.3, 3.04], [4.2, 0.4, 3.06]].forEach(([a, long, y0], i) => {
    for (let k = 0; k < 4; k++) {
      const h = q => hash(i, k, q, 14), w = 0.0065 + 0.006 * h(1), len = long * (0.45 + 0.6 * h(2)), a1 = a + (k - 1.5) * 0.34, sway = 0.9 * (h(3) - 0.5), id = L.length;
      L.push({ nu: 1, nv: 5, under: 2, thick: 0, turn: true, sparse: [[0, 1], [0, 2, 5]], seed: id, paint: CRAPE, bones: loose, flat: (u, v) => [(u - 0.5) * 2 * w + k * 0.03, v * len * 1.2], last: dye,
        at: (u, v) => { const x = (u - 0.5) * 2, out = 0.0385 + 0.03 * smooth(0, 0.5, v) * h(4) + 0.006 * sin(v * 9 + id), q = on(y0 - v * len, a1 + sway * v * 0.6, out), tw = a1 + 0.9 * sin(v * 4 + id * 1.3) * v, W = w * (0.8 + 0.5 * smooth(0, 0.3, v)) * (1 - 0.7 * smooth(0.6, 1, v)); return [q[0] + cos(tw) * x * W + 0.004 * sin(v * 37 + id), q[1] - 0.006 * x * v, q[2] - sin(tw) * x * W + 0.004 * sin(v * 31 + id * 2)]; } });
    }
  });
  return sheets(L, { contact: false });
}
function bound() {
  // black gauze wound round the shaft under the crosspiece, slantwise, each turn half over the last, crinkled, drawn in where it is tied with black ribbon; a knotted cord, and small nails
  const lap = (x, y, z) => { const [bx, bz] = bend(y), a = atan2(x - PX - bx, z - bz), q = y / 0.052 + a / TAU + 0.12 * noise(sin(a), y * 9, cos(a), 3); return [q - floor(q), floor(q), a]; };
  const gauze = (x, y, z) => { const [f, i, a] = lap(x, y, z); return 0.0052 * (1 - f) * smooth(0, 0.07, f) + 0.0022 * abs(sin(a * 4.5 + i * 2.1 + y * 60)) + 0.0014 * noise(sin(a) * 5, y * 70, cos(a) * 5, i); };
  const TIGHT = { ...CRAPE, fine: (x, y, z) => { const [f, i, a] = lap(x, y, z); return 0.0013 * sin(y * 700 + a * 9 + 3 * noise(x * 60, y * 40, z * 60, 6)); }, look(t, x, y, z) { const [f, i, a] = lap(x, y, z), n = noise(sin(a) * 3.2, y * 26, cos(a) * 3.2, 8); t.c = V.lerp(t.c, [0.27, 0.23, 0.2], 0.45 * smooth(0.1, 0.6, n) + 0.35 * smooth(0.14, 0.02, f)); t.c = V.mul(t.c, 1 - 0.6 * smooth(0.72, 1, f)); } };
  const CORD = hemp({ r: 0.006, strands: 3, fray: 0.4, tar: 0.4, wet: 0.2, salt: 0.3, c: [0.42, 0.35, 0.25], seed: 87 }), RIBBON = { c: [0.06, 0.054, 0.06], rough: 0.8, lay: 5, scl: 15 }, q = y => { const [x, z] = bend(y); return [PX + x, y, z]; };
  const S = [rope([q(3.288), q(3.25), q(3.2), q(3.14), q(3.07), q(3.02), q(2.95)], [0.0325, 0.035, 0.0315, 0.0365, 0.0315, 0.036, 0.0325], { n: 24, ...hard(TIGHT, 67), bump: gauze, amp: 0.008 })];
  for (const y of [3.2, 3.07]) { S.push(drum([PX + bend(y)[0], y, bend(y)[1]], 0.0385, 0.0052, 0.002, { ...hard(RIBBON, 67), to: [0.08, 1, y > 3.1 ? 0.1 : -0.1] }), ball(on(y, y > 3.1 ? 0.7 : 2.9, 0.042), [0.0095, 0.0085, 0.0085], hard(RIBBON, 67))); }
  // ten fathoms: a cord with two knots
  const y0 = 2.29, T = []; for (let i = 0; i <= 14; i++) { const a = (i / 9) * TAU; T.push(on(y0 + i * 0.0006, a, 0.0345)); } S.push(rope(T, 0.0056, { n: 14, ...hard(CORD, 30) })); const e = T[14];
  S.push(rope([e, V.add(e, [0.012, -0.03, 0.012]), V.add(e, [0.006, -0.13, 0.014])], 0.0052, { n: 7, ...hard(CORD, 30) }), ball(V.add(e, [0.012, -0.045, 0.014]), 0.0105, hard(CORD, 30)), ball(V.add(e, [0.008, -0.1, 0.015]), 0.0105, hard(CORD, 30)));
  return make(new Group(S, { k: 0.0008 }), { h: 0.0042, tris: 330, tris2: 64, hue: 0, melt: 0, name: 'crape and cord' });
}
// ───── the shoes of the one who is asleep: small, laced, of oxblood kid that has faded and dried hard, so that the toes have curled up and the mouths gape. They are tied together by
// their laces over the end of the crosspiece and hang with their toes turned in, as a child stands
const LACE = { c: [0.5, 0.45, 0.36], rough: 0.88, lay: 14, scl: 13, fine: (x, y) => 0.0005 * sin(y * 1700 + x * 900) };
// the sole from above; the last it was made over
const SOLE = (x, z) => { const h = clamp((z + 0.052) / 0.108), r = lerp(0.0185, 0.0255, smooth(0.15, 0.9, h)) - 0.0045 * smooth(0.18, 0.42, h) * smooth(0.7, 0.42, h); return hypot(x - 0.004 * h, z + 0.052 - h * 0.108) - r; }, CURL = z => 0.75 * max(0, z - 0.02) ** 1.55 + 0.003 * smooth(-0.05, -0.02, z) * smooth(0.02, -0.01, z);
function shoes() {
  const H = [PX - 0.15, TOP, 0], M = [], L = [], turn = 0.75;
  for (const i of [0, 1]) {
    // side by side, seen a little from the side from wherever one stands in front of him; one hangs lower than the other, and both a hand's breadth above the glove that holds the pole, not before it
    const s = i ? 1 : -1, ya = turn - s * 0.42, O = [H[0] + s * 0.043 * cos(turn), 3.142 - 0.03 * i, -s * 0.043 * sin(turn)], down = 0.5 + 0.16 * i, z = [sin(ya) * cos(down), -sin(down), cos(ya) * cos(down)], x = [cos(ya), 0, -sin(ya)], y = V.cross(z, x), F = [x, y, z], at = (a, b, c) => V.add(O, V.add(V.add(V.mul(x, a), V.mul(y, b)), V.mul(z, c)));
    const into = f => (X, Y, Z) => { const q = [X - O[0], Y - O[1], Z - O[2]], a = V.dot(q, x), c = V.dot(q, z); return f(a, V.dot(q, y) - CURL(c), c); }, o = (paint, k = 0.0008) => hard(paint, 69, k), lift = (a, b, c) => at(a, b + CURL(c), c);
    const KID = { c: [0.25, 0.086, 0.076], rough: 0.74, lay: 6, scl: 21, fine: (X, Y, Z) => into((a, b, c) => 0.0009 * noise(a * 90, b * 90, c * 40, 5) - 0.0011 * smooth(0.0016, 0.0004, abs(b - 0.0085)) - 0.0012 * smooth(0.0014, 0.0004, abs(c - 0.052 + a * a * 9)) + 0.0011 * sin((c - 0.03) * 520 + 3 * noise(a * 60, b * 60, 1, 6)) * smooth(0.018, 0.028, c) * smooth(0.05, 0.042, c))(X, Y, Z),
      look: (t, X, Y, Z) => into((a, b, c) => { const n = fbm(a * 45, b * 45, c * 45 + i * 7, 3, 6), g = noise(a * 260, b * 260, c * 260, 7); t.c = V.lerp(t.c, [0.37, 0.215, 0.18], clamp(0.25 + n) * 0.8); t.c = V.lerp(t.c, [0.56, 0.44, 0.36], 0.8 * smooth(0.068, 0.088, c + 0.012 * n + 0.004 * g) + 0.5 * smooth(0.35, 0.9, t.edge)); t.c = V.lerp(t.c, [0.13, 0.055, 0.05], 0.75 * smooth(0.013, 0.003, b) + 0.6 * clamp(-t.form)); t.rough = 0.68 + 0.15 * n; })(X, Y, Z) };
    const BUFF = { c: [0.36, 0.28, 0.2], rough: 0.85, lay: 6, scl: 11, look(t) { t.c = V.mul(t.c, 0.8 + 0.35 * noise(t.p[0] * 70, t.p[1] * 70, t.p[2] * 70, 5) - 0.3 * clamp(-t.edge)); } }, S = [];
    // sole and heel, a welt between them and the upper
    S.push(field([...at(0, 0.004, 0.01), 0.1], into((a, b, c) => max(SOLE(a, c) - 0.0032, abs(b - 0.001) - 0.003)), o(BUFF)), box(at(0, -0.0085, -0.05), [0.0155, 0.0082, 0.0155], 0.003, { F, ...o({ ...BUFF, c: [0.2, 0.13, 0.1] }) }));
    // the upper: high at the back, open from the instep, its mouth wide enough to look into
    S.push(field([...at(0, 0.024, 0.01), 0.1], into((a, b, c) => { const h = b - 0.0035, top = lerp(0.05, 0.0235, smooth(-0.02, 0.062, c)) + 0.003 * smooth(-0.045, -0.07, c), k = clamp(h / top), d = SOLE(a, c) + 0.001 + 0.0165 * k ** 2.2 * smooth(-0.062, 0.04, c) + 0.001 * k; return max(sqrt(max(d + 0.009, 0) ** 2 + max(h - top + 0.009, 0) ** 2) - 0.009 + min(max(d + 0.009, h - top + 0.009), 0), -h) * 0.82; }), o(KID)));
    S.push(cut(ball(at(0.0005, 0.06, -0.036), [0.0168, 0.05, 0.0375], { F, k: 0.0012, bone: 69, paint: { c: [0.075, 0.05, 0.042], rough: 0.92, lay: 6, scl: 10 } })));
    // the tongue, and three crossings of the lace over it
    S.push(limb(lift(0, 0.036, 0.018), at(0.002, 0.058, 0.002), [[0, 0.0105, 0.0032], [0.7, 0.0125, 0.003], [1, 0.0095, 0.0028]], { side: x, ...o(KID, 0.002) }));
    for (const [c, b, w] of [[0.012, 0.0445, 0.0135], [0.0225, 0.0385, 0.0125], [0.0325, 0.034, 0.011]]) S.push(rope([lift(-w, b - 0.004, c - 0.003), lift(0, b + 0.0025, c + 0.001), lift(w, b - 0.004, c + 0.004)], 0.0021, { n: 6, ...o(LACE, 0.0006) }));
    M.push(make(new Group(S, { k: 0.0008 }), { h: 0.003, tris: 300, tris2: 48, hue: 0, melt: 0, name: 'hanging shoe' }));
    // the laces go up together over the end of the crosspiece; what is left of them hangs beside
    const A = lift(0, 0.049, 0.01), B = [H[0] + s * 0.012, TOP - 0.02, -s * 0.03], way = [A, V.lerp(A, B, 0.33), V.lerp(A, B, 0.7), B, [H[0], TOP + 0.0275, -s * 0.004]];
    L.push({ nu: 1, nv: 5, under: 1, turn: !!i, sparse: [[0, 1], [0, 3, 5]], seed: i, paint: LACE, bones: () => [[69, 1]], flat: (u, v) => [(u - 0.5) * 0.0062, v * 0.4], vs: [0, 0.2, 0.45, 0.7, 0.88, 1], at: (u, v) => { const q = v * 4, k = min(3, floor(q)), p = V.lerp(way[k], way[k + 1], q - k), tw = turn + 0.5 * sin(v * 5 + i); return [p[0] + (u - 0.5) * 0.0068 * cos(tw), p[1], p[2] - (u - 0.5) * 0.0068 * sin(tw)]; }, last(t, u, v) { t.c = V.mul(t.c, 0.72 + 0.5 * noise(v * 30, i, 1, 3)); } });
    L.push({ nu: 1, nv: 3, under: 1, turn: !!i, sparse: [[0, 1], [0, 3]], seed: 4 + i, paint: LACE, bones: () => [[69, 1]], flat: (u, v) => [(u - 0.5) * 0.004, v * 0.1], at: (u, v) => [A[0] + (u - 0.5) * 0.0036 + s * (0.014 * sin(v * 3)), A[1] + 0.004 - (0.05 + 0.03 * i) * v, A[2] + 0.008 + 0.016 * v], last() {} });
  }
  return [...M, sheets(L, { contact: false })];
}
export const fine = p => (hypot(p[0] - PX + 0.15, p[2]) < 0.1 && p[1] < 3.24 && p[1] > 3.02 ? 1.5 : 1);
export default () => join(pole(), head(), bound(), marks(), ...shoes());
