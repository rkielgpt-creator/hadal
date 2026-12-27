// The crutch: a sounding pole of the parish boat, three metres and forty. The marks a leadsman reads with his fingers in the dark are still nailed to it, two strips of leather, three,
// a white rag, a red one, a knotted cord; somebody has cut tallies in fives. Cord is wound where hands go, the crosspiece is padded with sacking, and black crape is tied under it as
// on a mute's wand. Its iron foot is a four-square spike with a collar, so that it does not sink for ever. From the crosspiece hang the shoes of somebody who will want them again.
import { Group, PI, TAU, V, ball, bar, box, clamp, cut, drum, fbm, field, hash, lerp, limb, noise, rope, smooth } from './_s.mjs';
import { join, make } from '../../mesh.mjs';
import { hemp, iron, leather, linen, over, rivets, wood } from '../../matter.mjs';
import { hard, sheets } from './frame.mjs';
const { min, max, abs, sin, cos, hypot, floor, sqrt, atan2 } = Math;

const PX = -1.25, TOP = 3.41, bend = y => [0.006 * sin(y * 1.7 + 0.4) * smooth(0, 0.6, y), 0.005 * sin(y * 2.3 + 1) * smooth(0, 0.6, y)], on = (y, a, r) => { const [bx, bz] = bend(y); return [PX + bx + sin(a) * r, y, bz + cos(a) * r]; };
const WORK = [1.62, 2.16], KNOTS = [[0.74, 0.6], [1.32, 3.4], [2.36, 1.2], [2.54, 4.6], [3.1, 2.2]];
// tallies: four strokes and one across, over and over, some older than others
const tally = (y, a) => { let d = 0; for (let i = 0; i < 9; i++) { const y0 = 1.03 + i * 0.062 + 0.006 * hash(i, 1, 1, 6), w = a - 0.35 + 0.2 * sin(i); if (abs(y - y0 - 0.021) > 0.04 || abs(w) > 0.75) continue; const n = i === 8 ? 3 : 5; for (let k = 0; k < min(4, n); k++) d = max(d, smooth(0.0032, 0.0008, abs(y - y0 - k * 0.0125 - 0.004 * w)) * smooth(0.62, 0.45, abs(w + 0.08 * hash(i, k, 2, 6)))); if (n === 5) d = max(d, smooth(0.0036, 0.001, abs(y - y0 - 0.019 - 0.05 * w)) * smooth(0.55, 0.45, abs(w))); } return d; };
function pole() {
  const W = wood({ kind: 'oak', worm: 0.25, checks: 0.7, wear: 0.75, green: 0.1, c: [0.38, 0.325, 0.25], seed: 81 }), CORD = hemp({ r: 0.0042, strands: 3, fray: 0.3, tar: 0.45, wet: 0.3, salt: 0.2, c: [0.42, 0.34, 0.23], seed: 82 });
  const STAFF = {
    ...W,
    fine(x, y, z, own) { const [bx, bz] = bend(y), a = atan2(x - PX - bx, z - bz); return W.fine(x, y, z, own) - 0.0034 * tally(y, a); },
    look(t, x, y, z, own) {
      W.look(t, x, y, z, own);
      const [bx, bz] = bend(y), a = atan2(x - PX - bx, z - bz), n = fbm(x * 18, y * 5, z * 18, 3, 7), k = tally(y, a);
      // polished by hands above and below the cord, bleached where it leans on nobody, black with wet at the foot
      const grip = smooth(1.4, 1.62, y) * smooth(2.5, 2.2, y);
      t.c = V.lerp(t.c, [0.3, 0.225, 0.155], grip * 0.6); t.rough = lerp(t.rough, 0.36, grip * 0.7);
      t.c = V.lerp(t.c, [0.56, 0.52, 0.44], 0.55 * smooth(2.2, 3.1, y + 0.4 * n));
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
  return make(new Group(S, { k: 0.0008 }), { h: 0.0048, tris: 600, tris2: 120, hue: 0, melt: 0, name: 'pole' });
}
function head() {
  const SACK = over(linen({ c: [0.55, 0.46, 0.32], seed: 84 }), { fine: (x, y, z) => 0.0016 * sin(x * 900) * sin((atan2(y - TOP, z)) * 34) + 0.002 * noise(x * 40, y * 40, z * 40, 5), look(t, x, y, z) { const n = fbm(x * 14, y * 14, z * 14, 3, 6), w = sin(x * 900) * sin(atan2(y - TOP, z) * 34); t.c = V.mul(t.c, (0.85 + 0.3 * w) * (1 - 0.45 * smooth(0.0, 0.5, n))); t.c = V.lerp(t.c, [0.2, 0.15, 0.1], 0.65 * smooth(TOP + 0.01, TOP + 0.036, y + 0.012 * n)); t.rough = 0.88; } }), W = wood({ kind: 'oak', wear: 0.8, checks: 0.6, axis: 'x', c: [0.36, 0.28, 0.19], seed: 85 }), CORD = hemp({ r: 0.0058, strands: 3, fray: 0.5, tar: 0.35, wet: 0.2, salt: 0.3, c: [0.52, 0.42, 0.28], seed: 86 });
  const S = [limb([PX - 0.165, TOP, 0], [PX + 0.165, TOP, 0], [[0, 0.0225, 0.0245], [0.5, 0.021, 0.024], [1, 0.0225, 0.0245]], { side: [0, 1, 0], ...hard(W, 30) })];
  // the padding has been sat into: flat on top, bulging between its bindings
  S.push(limb([PX - 0.128, TOP + 0.004, 0], [PX + 0.128, TOP + 0.004, 0], [[0, 0.026, 0.028], [0.07, 0.033, 0.038], [0.2, 0.036, 0.043], [0.36, 0.031, 0.037], [0.5, 0.037, 0.044], [0.66, 0.031, 0.037], [0.82, 0.037, 0.043], [0.93, 0.033, 0.038], [1, 0.026, 0.028]], { side: [0, 1, 0], ...hard(SACK, 30), bump: (x, y, z) => 0.0035 * noise(x * 30, y * 26, z * 26, 8) - 0.007 * smooth(TOP + 0.022, TOP + 0.04, y), amp: 0.01 }));
  for (const [x, n] of [[-0.036, 3], [0.036, 3], [-0.116, 2], [0.116, 2]]) { const Q = []; for (let i = 0; i <= n * 9; i++) { const a = (i / 9) * TAU + 1; Q.push([PX + x + (i / 9 - n / 2) * 0.0108, TOP + 0.003 + cos(a) * 0.0335, sin(a) * 0.0395]); } S.push(rope(Q, 0.0058, { n: n * 9, ...hard(CORD, 30) })); }
  // lashed to the pole across the corner
  for (const s of [1, -1]) S.push(rope([[PX + s * 0.034, TOP + 0.036, 0.006], [PX + s * 0.006, TOP - 0.004, 0.04], [PX - s * 0.03, TOP - 0.055, 0.022]], 0.0062, { n: 6, ...hard(CORD, 30) }), rope([[PX + s * 0.034, TOP + 0.036, -0.006], [PX + s * 0.006, TOP - 0.004, -0.04], [PX - s * 0.03, TOP - 0.055, -0.022]], 0.0062, { n: 6, ...hard(CORD, 30) }));
  return make(new Group(S, { k: 0.001 }), { h: 0.0045, tris: 340, tris2: 60, hue: 0, melt: 0, name: 'crosspiece' });
}
// what tells the depth, and the crape's hanging ends
const LEATHER = { c: [0.34, 0.215, 0.13], rough: 0.6, lay: 6, scl: 9, fine: (x, y) => 0.0006 * noise(x * 160, y * 160, 1, 5) }, RAG = c => ({ c, rough: 0.92, lay: 5, scl: 12, soft: 0.4, fine: (x, y) => 0.0009 * sin(x * 700) * sin(y * 700) + 0.001 * noise(x * 60, y * 40, 1, 6) }), CRAPE = { c: [0.14, 0.13, 0.138], rough: 0.96, lay: 5, scl: 7.5, soft: 0.5, fine: (x, y) => 0.0012 * sin(y * 900 + 3 * noise(x * 60, y * 40, 2, 6)) };
function marks() {
  const L = [], tab = (y, a, w, long, paint, o = {}) => { const r0 = 0.03, seed = L.length; L.push({ nu: o.nu || 1, nv: o.nv || 4, under: 2, thick: 0, sparse: [[0, o.nu || 1], o.nv > 4 ? [0, 3, o.nv] : [0, o.nv || 4]], seed, paint, turn: true, bones: o.bones || (() => [[30, 1]]), flat: (u, v) => [(u - 0.5) * 2 * w, v * long], last: o.last || ((t, u, v) => { t.c = V.mul(t.c, 0.75 + 0.5 * noise(u * 4, v * 9, seed, 4) + 0.25 * v); }),
    at: (u, v) => { const x = (u - 0.5) * 2, W = w * (1 - (o.taper || 0.15) * v) * (1 + (o.gather || 0) * (smooth(0, 0.35, v) - 1)), out = r0 + 0.004 + (o.out || 0.013) * smooth(0, 0.35, v) * (1 - 0.35 * v) + 0.006 * sin(v * 6 + seed) * v + (o.fold || 0) * sin(x * 5 + v * 4 + seed) * smooth(0.1, 0.5, v), p = on(y - v * long, a + 0.1 * sin(v * 4 + seed), out), s = [cos(a), 0, -sin(a)]; return V.add(V.mad(p, s, x * W), [0, -(o.rag || 0) * hash(floor(u * 5), seed, 2, 9) * v * long * 0.3, 0]); } }); };
  // two strips at five fathoms, three at seven, a white rag, a red one
  for (const s of [-1, 1]) tab(0.98, 0.45 + s * 0.3, 0.0085, 0.125 + 0.02 * s, LEATHER, { taper: 0.4, nv: 3 });
  for (const s of [-1, 0, 1]) tab(2.44, 0.5 + s * 0.42, 0.0082, 0.13 + 0.025 * noise(s, 3, 3, 3), LEATHER, { taper: 0.35, nv: 3 });
  tab(1.42, 0.2, 0.034, 0.17, RAG([0.72, 0.7, 0.62]), { nu: 3, nv: 5, gather: 0.7, fold: 0.007, rag: 0.8, thick: 0.002, taper: 0.1 });
  tab(2.62, 0.35, 0.033, 0.185, RAG([0.5, 0.115, 0.085]), { nu: 3, nv: 5, gather: 0.7, fold: 0.008, rag: 0.9, thick: 0.002, taper: 0.1 });
  // crape: its ends hang free, long and thin, two in front and one behind
  const loose = p => { const k = smooth(3.0, 2.9, p[1]); return [[67, 1 - k], [68, k]]; };
  for (const [a, w, long, y] of [[0.5, 0.04, 0.4, 3.06], [2.7, 0.034, 0.34, 3.05], [4.3, 0.044, 0.42, 3.07]]) tab(y, a, w, long, CRAPE, { nu: 3, nv: 6, gather: 0.65, fold: 0.012, out: 0.016, rag: 0.7, thick: 0.0018, taper: 0.25, bones: loose, last: (t, u, v) => { const n = noise(u * 5, v * 14, a, 9); t.c = V.lerp(t.c, [0.33, 0.27, 0.225], 0.5 * smooth(0.15, 0.6, n + 0.4 * v) + 0.35 * smooth(0.12, 0, min(u, 1 - u))); } });
  return sheets(L, { contact: false });
}
function bound() {
  // crape wound tight round the shaft under the crosspiece, drawn in with cord; a knotted cord, and small nails
  const TIGHT = { ...CRAPE, fine: (x, y, z) => { const a = atan2(x - PX, z); return 0.0032 * noise(sin(a) * 3.2, y * 26 + a * 1.2, cos(a) * 3.2, 8) + 0.001 * sin(y * 900 + 3 * noise(x * 60, y * 40, z * 60, 6)); }, look(t, x, y, z) { const a = atan2(x - PX, z), n = noise(sin(a) * 3.2, y * 26 + a * 1.2, cos(a) * 3.2, 8); t.c = V.lerp(t.c, [0.31, 0.26, 0.225], 0.5 * smooth(0.1, 0.6, n)); t.c = V.mul(t.c, 1 - 0.4 * smooth(0, -0.5, n)); } }, CORD = hemp({ r: 0.006, strands: 3, fray: 0.4, tar: 0.4, wet: 0.2, salt: 0.3, c: [0.5, 0.41, 0.28], seed: 87 }), q = y => { const [x, z] = bend(y); return [PX + x, y, z]; };
  const S = [rope([q(3.285), q(3.22), q(3.14), q(3.06), q(2.98), q(2.93)], [0.034, 0.0365, 0.0355, 0.0335, 0.037, 0.034], { n: 14, ...hard(TIGHT, 67), bump: (x, y, z) => 0.0035 * noise(x * 42, y * 26, z * 42, 9), amp: 0.004 })];
  for (const [y, n] of [[3.2, 2], [3.07, 2]]) { const Q = []; for (let i = 0; i <= n * 9; i++) { const a = (i / 9) * TAU; Q.push([PX + bend(y)[0] + sin(a) * 0.0375, y + (i / 9 - n / 2) * 0.0105, bend(y)[1] + cos(a) * 0.0375]); } S.push(rope(Q, 0.0056, { n: n * 9, ...hard(CORD, 67) })); }
  // ten fathoms: a cord with two knots
  const y0 = 2.29, T = []; for (let i = 0; i <= 14; i++) { const a = (i / 9) * TAU; T.push(on(y0 + i * 0.0006, a, 0.0345)); } S.push(rope(T, 0.0056, { n: 14, ...hard(CORD, 30) })); const e = T[14];
  S.push(rope([e, V.add(e, [0.012, -0.03, 0.012]), V.add(e, [0.006, -0.13, 0.014])], 0.0052, { n: 7, ...hard(CORD, 30) }), ball(V.add(e, [0.012, -0.045, 0.014]), 0.0105, hard(CORD, 30)), ball(V.add(e, [0.008, -0.1, 0.015]), 0.0105, hard(CORD, 30)));
  return make(new Group(S, { k: 0.0008 }), { h: 0.0045, tris: 290, tris2: 56, hue: 0, melt: 0, name: 'crape and cord' });
}
// a pair of small shoes, of red kid with a strap and a button, hung by a tape tied through both straps: they turn their toes to each other
const TAPE = { c: [0.55, 0.51, 0.43], rough: 0.85, lay: 5, scl: 12, fine: (x, y) => 0.0004 * sin(y * 1800) };
const SOLE = (x, z) => { const h = clamp((z + 0.03) / 0.105), r = lerp(0.0185, 0.0255, smooth(0.15, 0.9, h)) - 0.004 * smooth(0.2, 0.42, h) * smooth(0.68, 0.42, h); return hypot(x - 0.003 * h, z + 0.03 - h * 0.105) - r; };
function shoes() {
  const H = [PX - 0.15, TOP, 0], M = [], L = [];
  for (const i of [0, 1]) {
    const O = [H[0] + (i ? 0.03 : -0.032), 3.01 - 0.034 * i, i ? 0.022 : -0.02], ya = i ? -1.05 : 0.75, down = 1.0, z = [sin(ya) * cos(down), -sin(down), cos(ya) * cos(down)], x = [cos(ya), 0, -sin(ya)], y = V.cross(z, x), F = [x, y, z], at = (a, b, c) => V.add(O, V.add(V.add(V.mul(x, a), V.mul(y, b)), V.mul(z, c)));
    const into = f => (X, Y, Z) => { const q = [X - O[0], Y - O[1], Z - O[2]]; return f(V.dot(q, x), V.dot(q, y), V.dot(q, z)); }, o = (paint, k = 0.0008) => hard(paint, 69, k);
    const KID = over(leather({ kind: 'belt', wear: 0.55, wrinkle: 0.5, cracks: 0.35, salt: 0.35, c: [0.34, 0.085, 0.07], seed: 88 + i }), { look: (t, X, Y, Z) => into((a, b, c) => { t.c = V.lerp(t.c, [0.12, 0.05, 0.045], 0.6 * smooth(0.014, 0.004, b) + 0.5 * clamp(-t.form)); t.c = V.lerp(t.c, [0.55, 0.42, 0.34], 0.5 * smooth(0.4, 0.9, t.edge) + 0.35 * smooth(0.07, 0.1, c)); })(X, Y, Z) }), BUFF = { c: [0.32, 0.24, 0.16], rough: 0.75, lay: 6, scl: 11 }, S = [];
    S.push(field([...at(0, 0.012, 0.02), 0.09], into((a, b, c) => max(SOLE(a, c) - 0.0022, abs(b) - 0.0026)), o(BUFF)), box(at(0, -0.0075, -0.033), [0.0165, 0.0065, 0.0145], 0.002, { F, ...o(BUFF) }));
    // the upper is drawn over a last; it opens from the instep back, and its strap crosses the opening
    S.push(field([...at(0, 0.02, 0.02), 0.09], into((a, b, c) => { const h = b - 0.0018, top = lerp(0.046, 0.021, smooth(-0.012, 0.075, c)) + 0.007 * smooth(-0.03, -0.05, c), k = clamp(h / top), d = SOLE(a, c) + 0.0015 + 0.0165 * k ** 2.2 * smooth(-0.055, 0.03, c) + 0.002 * k; return max(sqrt(max(d + 0.008, 0) ** 2 + max(h - top + 0.008, 0) ** 2) - 0.008 + min(max(d + 0.008, h - top + 0.008), 0), -h) * 0.82; }), o(KID)));
    S.push(cut(ball(at(0, 0.052, -0.018), [0.0162, 0.04, 0.0385], { F, k: 0.0015, bone: 69, paint: { c: [0.2, 0.17, 0.13], rough: 0.85, lay: 6, scl: 10 } })));
    S.push(rope([at(-0.0205, 0.024, -0.004), at(-0.0165, 0.042, 0.004), at(0, 0.0495, 0.007), at(0.0165, 0.042, 0.004), at(0.0205, 0.024, -0.004)], 0.0042, { n: 9, ...o(KID, 0.002) }), ball(at(0.0185, 0.035, 0.0015), 0.0052, o({ c: [0.5, 0.48, 0.42], rough: 0.3, lay: 4, scl: 6 })));
    M.push(make(new Group(S, { k: 0.0008 }), { h: 0.0034, tris: 170, tris2: 44, hue: 0, melt: 0, name: 'hanging shoe' }));
    // the tape, from the strap up over the end of the crosspiece
    const A = at(0, 0.05, 0.007), way = [A, [H[0] + (i ? 0.014 : -0.012), 3.14, i ? 0.031 : -0.03], [H[0] + (i ? 0.01 : -0.008), 3.28, i ? 0.03 : -0.029], [H[0] + (i ? 0.006 : -0.004), TOP - 0.004, i ? 0.0285 : -0.0275], [H[0], TOP + 0.0262, i ? 0.004 : -0.004]];
    L.push({ nu: 1, nv: 5, under: 1, turn: !i, sparse: [[0, 1], [0, 3, 5]], seed: i, paint: TAPE, bones: () => [[69, 1]], flat: (u, v) => [(u - 0.5) * 0.009, v * 0.4], vs: [0, 0.2, 0.42, 0.68, 0.88, 1], at: (u, v) => { const q = v * 4, k = min(3, floor(q)), p = V.lerp(way[k], way[k + 1], q - k), tw = 0.5 * sin(v * 5 + i); return [p[0] + (u - 0.5) * 0.009 * cos(tw), p[1], p[2] + (u - 0.5) * 0.009 * sin(tw)]; }, last(t, u, v) { t.c = V.mul(t.c, 0.72 + 0.5 * noise(v * 30, i, 1, 3)); } });
  }
  return [...M, sheets(L, { contact: false })];
}
export default () => join(pole(), head(), bound(), marks(), ...shoes());
