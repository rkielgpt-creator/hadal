// The Devil Caulker. He lay on his back on the slip, under the long seam by the keel, and the ship came down.
// Everything of him is made round first and then pressed (`warp`): what stood out furthest still shows, as on a coin. What came afterwards is laid on top.
import { Group, cut, land } from '../sdf.mjs';
import { warp } from '../warp.mjs';
import { make } from '../mesh.mjs';
import { wrap } from '../atlas.mjs';
import { arm, foot, hand, leg, skin } from '../anatomy.mjs';
import { LAY, M, TAU, V, ball, bar, box, clamp, drum, fbm, frame, hash, lathe, lerp, limb, mix, noise, ring, rope, smooth, stain } from './_parts.mjs';
import { LIMB, SEAM, bones, flat, round, seam, thick, thin } from './caulker/_rig.mjs';
const { sin, cos, abs, max, min, floor, PI } = Math, DR = +process.env.DRAFT || 1;

export { bones };
// tar has crept up from his hands and feet, and he is not one brown: bog water has stood in him
const paintOver = (t, p) => {
  if (t.glow > 0.12 || t.metal > 0.4) return;
  const [x, y, z] = p, n = 0.09 * fbm(x * 6, y * 6, z * 6, 3, 4) + 0.03 * noise(x * 30, y * 9, z * 9, 2), k = clamp(smooth(0.6, 0.86, abs(x) + n) + smooth(0.68, 0.38, y + n * 1.4)) * 0.95, pale = t.c[0] > 0.33 && t.c[2] > 0.2 ? 0.35 : 1;
  const m = fbm(x * 3.1, y * 2.3, z * 3 + 7, 4, 12), s = fbm(x * 11, y * 5, z * 6, 3, 17), d = lerp(1, 0.55 + 0.75 * smooth(-0.35, 0.4, m), 0.9) * (1 - 0.35 * smooth(0.05, 0.4, s)), back = z < -0.004 ? 0.72 : 1;
  t.c = t.c.map((q, i) => lerp(q * d * back * [1, 0.95, 0.88][i], [0.034, 0.026, 0.021][i], k * pale));
  t.rough = lerp(t.rough, 0.26, k * pale);
};
export default () => {
  const S = skin({ tone: [0.4, 0.262, 0.148], dead: 0.1, wet: 0.7, veins: 0.7, wrinkles: 0.8, dirt: 0.5, seed: 9 }), B = { gaunt: 0.9, muscle: 0.3, old: 0.6, skin: S, seed: 9 };
  const hide = S, tow = mix(M.rope, { c: [0.56, 0.43, 0.24] }), pitch = { c: [0.022, 0.018, 0.016], rough: 0.2, lay: LAY.tar, scl: 5 }, hair = mix(tow, { c: [0.24, 0.085, 0.035], rough: 0.45 });
  const canvas = { c: [0.2, 0.17, 0.13], rough: 0.85, lay: LAY.cloth, scl: 7, tone: stain(0.8, 7, 4) }, lipc = mix(hide, { c: [0.26, 0.1, 0.07] }), side = [1, 0, 0];
  // ───── limbs
  const R = [];
  for (const [s, b, l] of [[1, 7, 15], [-1, 11, 18]]) {
    const q = LIMB(s), d = V.norm(V.sub(q.wr, q.el)), a = q.an;
    R.push(arm({ shoulder: q.sh, elbow: q.el, wrist: q.wr, fold: [0, 0, 1], palm: [0, 0, 1], side: s, bones: { trunk: 3, upper: b, fore: b + 1, hand: b + 2 }, thick: 1.12, ...B }));
    if (s > 0) R.push(hand({ wrist: q.wr, to: V.mad(q.wr, d, 0.1), palm: [0, 0, 1], size: 0.3, side: 1, bones: { hand: 9, thumb: 10, fingers: 10 }, curl: 0.35, spread: 0.6, thick: 1.3, ...B }));
    else R.push(hand({ wrist: q.wr, to: V.mad(q.wr, d, 0.1), palm: [0, 0, 1], size: 0.22, side: -1, bones: { hand: 13, thumb: 14, fingers: 14 }, pose: 'flat', spread: 1, thick: 1.4, ...B }));
    R.push(leg({ hip: q.hi, knee: q.kn, ankle: a, side: s, bones: { pelvis: 1, thigh: l, shin: l + 1 }, thick: 0.92, ...B }));
    R.push(foot({ ankle: a, heel: [a[0] - s * 0.05, 0.0, 0], ball: [a[0] + s * 0.14, 0, 0], toe: [a[0] + s * 0.29, 0.0, 0], side: s, bones: { shin: l + 1, foot: l + 2, toes: l + 2 }, thick: 1.2, ...B }));
    // breeches, gone at the knee
    R.push(limb(V.add(q.hi, [-s * 0.02, 0.06, 0]), V.lerp(q.hi, q.kn, 0.86), [[0, 0.095, 0.1], [0.4, 0.074, 0.08], [0.9, 0.064, 0.07], [1, 0.066, 0.066]], { paint: canvas, k: 0.012, bone: [[1, 0], [l, 0.25]] }));
  }
  // ───── the trunk opened like a book: breastbone in the middle, ribs laid out to both sides and through the skin
  const F = [];
  F.push(limb([0, 1.03, 0], [0, 1.86, 0], [[0, 0.11, 0.05], [0.1, 0.185, 0.055], [0.28, 0.13, 0.045], [0.46, 0.18, 0.045], [0.7, 0.29, 0.05], [0.88, 0.31, 0.055], [1, 0.11, 0.05]], { side, paint: hide, k: 0.03, bone: [[1, 0.05], [2, 0.32], [3, 0.6], [3, 0.92], [4, 1.1]] }));
  F.push(limb([0, 1.0, 0], [0, 1.15, 0], [[0, 0.13, 0.062], [0.7, 0.19, 0.066], [1, 0.175, 0.06]], { side, paint: canvas, k: 0.01, bone: 1 }));
  const rim = [];
  for (const s of [1, -1]) {
    for (let i = 0; i < 9; i++) {
      const h = (k, m = 1) => m * (hash(i, s + 2, k) - 0.5), y = 1.775 - i * 0.055, w = [0.33, 0.4, 0.455, 0.49, 0.5, 0.485, 0.45, 0.39, 0.3][i] + h(3, 0.05), dr = 0.02 + 0.026 * i + h(5, 0.03), bo = i < 5 ? 3 : [[3, 0.2], [2, 1]], e = [s * w, y - dr - 0.02, 0.004];
      for (const z of [1, -0.7]) F.push(rope([[s * 0.035, y - 0.01, 0.055 * z], [s * w * 0.42, y + 0.02, 0.078 * z], [s * w * 0.8, y - dr * 0.5, 0.045 * z], e], [0.012, 0.018, 0.0185, 0.0085], { n: 16, paint: hide, k: 0.012, bone: bo }));
      rim.push([e, s, i, bo]);
      if (hash(i, s + 2, 8) > 0.35 && i < 7) F.push(limb([s * w * 0.45, y - 0.025, 0], [s * w * (0.7 + 0.16 * hash(i, s, 9)), y - dr * 0.6 - 0.03, 0], [[0, 0.035, 0.012], [0.8, 0.03, 0.01], [1, 0.016, 0.006]], { side: [0, 1, 0], paint: lipc, k: 0.006, bone: bo }));
    }
    F.push(rope([[s * 0.03, 1.8, 0.06], [s * 0.17, 1.845, 0.075], [s * 0.31, 1.775, 0.05]], [0.014, 0.019, 0.024], { n: 12, paint: hide, k: 0.02, bone: 3 }));
    F.push(rope([[s * 0.03, 1.17, 0.05], [s * 0.11, 1.215, 0.07], [s * 0.19, 1.2, 0.05], [s * 0.205, 1.12, 0.03]], [0.014, 0.019, 0.021, 0.014], { n: 14, paint: hide, k: 0.02, bone: 1 }));
  }
  F.push(limb([0, 1.82, 0.055], [0, 1.42, 0.05], [[0, 0.036, 0.022], [0.6, 0.026, 0.024], [1, 0.012, 0.012]], { side, paint: hide, k: 0.02, bone: 3 }));
  // ───── the head was turned aside when it happened, so it is a profile for good. One eye has come round to join the other, as a flounder's does
  const H = (x, y, z = 0) => [x - 0.02, 2.0 + y, z], X = (p, b, o) => F.push(rope(p.map(q => H(...q)), b, { n: 14, paint: hide, k: 0.012, bone: 5, ...o }));
  F.push(limb([0, 1.78, 0], H(-0.03, -0.05), [[0, 0.13, 0.05], [0.45, 0.068, 0.05], [1, 0.09, 0.05]], { side, paint: hide, k: 0.03, bone: [[3, 0], [4, 0.4], [5, 1]] }));
  for (const [a, b] of [[-0.09, -0.07], [-0.03, 0.0], [0.03, 0.06]]) F.push(rope([[a, 1.8, 0.05], H(b, -0.06, 0.06)], [0.011, 0.014], { n: 6, paint: hide, k: 0.012, bone: 4 }));
  F.push(ball(H(-0.025, 0.08), [0.175, 0.145, 0.07], { paint: hide, k: 0.03, bone: 5 }), ball(H(0.075, 0.045), [0.11, 0.115, 0.06], { paint: hide, k: 0.03, bone: 5 }));
  X([[0.1, 0.155, 0], [0.155, 0.118, 0], [0.172, 0.09, 0]], [0.03, 0.025, 0.018], { k: 0.02 }); // brow
  X([[0.158, 0.085, 0], [0.2, 0.035, 0], [0.232, 0.0, 0], [0.2, -0.012, 0], [0.16, -0.012, 0]], [0.014, 0.019, 0.022, 0.016, 0.02], { n: 18 }); // a nose, broken over
  X([[0.0, 0.02, 0.055], [0.075, 0.018, 0.075], [0.15, 0.04, 0.055]], [0.012, 0.024, 0.012], { k: 0.02 }); // cheek
  X([[0.13, -0.03, 0], [0.182, -0.038, 0], [0.196, -0.058, 0]], [0.026, 0.02, 0.011]); // upper lip
  F.push(limb(H(-0.05, 0.0), H(0.155, -0.185), [[0, 0.05, 0.05], [0.45, 0.05, 0.055], [0.8, 0.042, 0.05], [1, 0.03, 0.035]], { side: [0.7, 0.7, 0], paint: hide, k: 0.025, bone: 6 }));
  X([[0.115, -0.175, 0], [0.168, -0.155, 0], [0.186, -0.13, 0]], [0.026, 0.021, 0.011], { bone: 6 }); // under lip and chin
  // the ear has gone on listening to wood: it has grown
  for (let i = 0; i < 4; i++) {
    const r = 0.1 - i * 0.024;
    F.push(rope(Array.from({ length: 10 }, (_, j) => { const a = 0.35 + j * 0.5; return H(-0.105 - r * sin(a) * 0.85 + 0.012 * i, 0.03 + r * cos(a) * 1.2 - 0.008 * i, 0.07 + 0.012 * i); }), [0.008, 0.016, 0.016, 0.008], { n: 24, paint: hide, k: 0.01, bone: 5 }));
  }
  F.push(ball(H(-0.115, 0.03, 0.055), [0.085, 0.115, 0.022], { paint: hide, k: 0.012, bone: 5 }));
  const groove = { c: [0.13, 0.05, 0.035], rough: 0.35, lay: LAY.flesh, scl: 8 }, line = (p, b, r, o = {}) => F.push(cut(rope(p, r, { n: 14, paint: groove, k: 0.007, bone: b, ...o })));
  for (const s of [1, -1]) for (let i = 0; i < 8; i++) {
    const [e, , , bo] = rim.find(q => q[1] === s && q[2] === i), y = 1.775 - i * 0.055, w = abs(e[0]), dr = y - e[1];
    line([[s * 0.06, y - 0.036, 0.075], [s * w * 0.42, y - 0.012, 0.088], [s * w * 0.72, y - dr * 0.42 - 0.03, 0.068], [s * w * 0.9, y - dr * 0.75 - 0.034, 0.03]], bo, [0.004, 0.0125, 0.014, 0.006]);
  }
  const L = [...warp(R.flat(9), round, flat, 0.22, 1.45), ...warp(F.flat(9), thick, thin, 0.22, 1)];
  // the mouth is full of tow: he kept it there to have his hands free
  L.push(cut(limb(H(0.03, -0.075, 0.02), H(0.23, -0.095, 0.02), [[0, 0.012, 0.1], [0.5, 0.038, 0.1], [1, 0.056, 0.1]], { side: [0, 1, 0], k: 0.006, paint: pitch, bone: 6 })), limb(H(0.0, -0.07, 0.0), H(0.17, -0.09, 0.0), [[0, 0.02, 0.012], [1, 0.05, 0.012]], { side: [0, 1, 0], paint: pitch, k: 0.004, bone: 6 }));
  for (const [y, n, b] of [[-0.043, 7, 5], [-0.146, 6, 6]]) for (let i = 0; i < n; i++) L.push(box(H(0.075 + i * 0.018, y - (b > 5 ? 0.012 * (i / n) : 0.0), 0.004), [0.007, 0.012 + 0.007 * hash(i, b, 4), 0.013], 0.003, { paint: { c: [0.6, 0.5, 0.3], rough: 0.4, lay: LAY.bone, scl: 9 }, bone: b, k: 0.002 }));
  for (let i = 0; i < 24; i++) {
    const u = hash(i, 1, 21), x = 0.05 + 0.12 * u, l = 0.12 + 0.46 * hash(i, 2, 21) ** 1.4, w = 0.06 * (hash(i, 3, 21) - 0.3), z = 0.03 * (hash(i, 4, 21) - 0.3);
    L.push(rope([H(x * 0.8, -0.085, 0), H(x + 0.03, -0.1, z), H(x + 0.05 + w, -0.12 - l * 0.5, z + 0.008), H(x + 0.03 + w * 1.6 + 0.02 * sin(i * 2), -0.12 - l, z)], [0.01, 0.0135, 0.0095, 0.0035], { n: 12, paint: mix(tow, { c: V.mul(tow.c, 0.6 + 0.6 * hash(i, 5, 21)) }), k: 0.004, bone: [[22, 0.1], [23, 0.45], [24, 0.85]] }));
  }
  // both eyes on the one side, lidded, like something at the bottom
  for (const [x, y, r, t] of [[0.108, 0.078, 0.027, 0.25], [0.022, 0.118, 0.037, -0.3]]) {
    const o = [cos(t), sin(t), 0], u = [-o[1], o[0], 0], E = (a, b, z) => V.add(V.mad(V.mad(H(x, y), o, a * r), u, b * r), [0, 0, z]);
    L.push(ball(H(x, y, 0.022), [r * 2, r * 1.55, r * 0.75], { side: o, paint: hide, k: 0.012, bone: 5 }), cut(ball(H(x, y, 0.046), [r * 1.5, r * 0.98, r * 0.62], { side: o, paint: pitch, k: 0.004, bone: 5 })));
    L.push(ball(H(x, y, 0.036), r * 0.88, { paint: { c: [0.46, 0.44, 0.33], rough: 0.05, lay: LAY.nacre, scl: 6, glow: 0.5 }, k: 0.001, bone: 5 }), ball(E(0.12, 0.05, 0.036 + r * 0.72), [r * 0.42, r * 0.17, r * 0.24], { side: o, paint: { c: [0.01, 0.01, 0.01], rough: 0.05, lay: LAY.glass, scl: 6 }, k: 0.0006, bone: 5 }));
    L.push(rope([E(-1.7, -0.1, 0.034), E(-0.6, 0.85, 0.046), E(0.5, 0.85, 0.047), E(1.7, 0.05, 0.034)], [0.004, 0.0115, 0.0115, 0.004], { n: 12, paint: hide, k: 0.004, bone: 5 }), rope([E(-1.6, -0.15, 0.034), E(0.0, -1.02, 0.045), E(1.6, 0, 0.034)], [0.004, 0.0085, 0.004], { n: 10, paint: hide, k: 0.004, bone: 5 }));
    for (let q = 0; q < 3; q++) L.push(cut(rope([E(-1.7, -0.7 - 0.36 * q, 0.036), E(0, -1.6 - 0.4 * q, 0.043), E(1.4, -0.9 - 0.4 * q, 0.036)], [0.001, 0.004, 0.001], { n: 8, paint: groove, k: 0.003, bone: 5 })));
  }
  // ───── his hair lay spread behind him in the water that was there
  for (let i = 0; i < 44; i++) {
    const h = k => hash(i, k, 31), u = i / 43, a = lerp(0.5, -2.35, u) + 0.1 * (h(1) - 0.5), l = (0.2 + 0.42 * h(2)) * (0.55 + 0.45 * sin(PI * clamp(u * 1.1))), o = [sin(a), cos(a), 0], p = H(-0.025 + o[0] * 0.155, 0.08 + o[1] * 0.125, 0.014 * (h(4) - 0.5)), fl = V.norm([-0.95, 0.12 - 0.6 * u, 0]);
    const q = V.mad(V.mad(p, o, l * 0.22), fl, l * 0.18), r = V.add(V.mad(q, fl, l * 0.45), [0, 0.035 * sin(i * 1.7), 0]), e = V.add(V.mad(r, fl, l * 0.45), [0, -0.05 * sin(i * 1.7) - 0.03, 0]);
    L.push(rope([p, q, r, e], [0.0165, 0.0145, 0.0105, 0.003], { n: 14, paint: mix(hair, { c: V.mul(hair.c, 0.55 + 0.9 * h(5)) }), k: 0.006, bone: 5 }));
  }
  // ───── he burst along both sides. He put it back himself, with tow, and payed the seam
  for (const [e, s, i, bo] of rim) for (let k = 0; k < 2; k++) {
    const h = m => hash(i * 7 + k, s + 3, m), p = V.add(e, [-s * (0.05 + 0.03 * h(1)), -0.022 - 0.012 * h(2), 0]), l = 0.05 + 0.09 * h(3);
    L.push(rope([p, V.add(p, [s * l * 0.5, -l * 0.35, 0.012 * (h(4) - 0.5)]), V.add(p, [s * l * 0.62, -l * 1.15, 0.03 * (h(5) - 0.5)])], [0.0145, 0.0125, 0.003], { n: 8, paint: mix(tow, { c: V.mul(tow.c, 0.55 + 0.6 * h(6)) }), k: 0.005, bone: bo }));
  }
  // ───── the mallet
  const g = bones[21].slice(0, 3);
  L.push(bar(V.add(g, [-0.02, -0.2, 0.02]), V.add(g, [0.0, 0.3, 0.02]), 0.016, 0.014, { paint: M.wood, bone: 21 }), drum(V.add(g, [-0.02, -0.2, 0.02]), 0.047, 0.17, 0.01, { to: [1, 0, 0], paint: M.wood, bone: 21 }));
  for (const x of [-0.16, -0.09, 0.09, 0.16]) L.push(ring(V.add(g, [-0.02 + x, -0.2, 0.02]), 0.047, 0.008, { to: [1, 0, 0], paint: M.iron, k: 0.001, bone: 21 }));
  // ───── the irons he has instead of fingers
  const w = flat(LIMB(-1).wr), worn = { c: [0.5, 0.46, 0.42], rough: 0.3, metal: 0.9, lay: LAY.iron, scl: 6, glow: 0.16, tone: stain(0.7, 14, 3) };
  for (let i = 0; i < 4; i++) {
    const a = -2.42 - 0.27 * (i - 1.5), o = [sin(a), cos(a), 0], p = V.mad(w, o, 0.17 - 0.02 * abs(i - 1.5)), l = [0.27, 0.33, 0.31, 0.25][i], e = V.mad(p, o, l);
    L.push(limb(p, e, [[0, 0.013, 0.013], [0.5, 0.0125, 0.0115], [0.84, 0.036, 0.006], [1, 0.045, 0.0025]], { side: [o[1], -o[0], 0], paint: worn, k: 0.004, bone: 14, stiff: true }));
  }
  // ───── what a face has, drawn as on a coin; and on the back, the slip: shingle that came up into him, limpets, weed
  const flesh = new Group(L.flat(9), { k: 0.008 }), draw = (p, r, b, z = 1) => L.push(cut(rope(p.map(q => land(flesh, [q[0], q[1], 0], [0, 0, z], 0.12)), r, { n: 16, paint: groove, k: 0.004, mk: 0.003, bone: b })));
  draw([H(0.185, 0.035), H(0.125, 0.012), H(0.065, -0.012), H(0.02, -0.055)], [0.001, 0.0055, 0.006, 0.001], 5);
  draw([H(0.06, 0.03), H(0.0, 0.012), H(-0.02, -0.03), H(-0.012, -0.07)], [0.001, 0.0045, 0.005, 0.001], 5);
  draw([H(0.205, 0.0), H(0.188, 0.012), H(0.168, 0.0)], [0.002, 0.007, 0.002], 5);
  for (let i = 0; i < 5; i++) draw([H(0.11 - 0.025 * i, 0.168 - 0.002 * i), H(0.02 - 0.02 * i, 0.19 - 0.013 * i), H(-0.07, 0.17 - 0.024 * i)], [0.0005, 0.0038, 0.0005], 5);
  for (let i = 0; i < 6; i++) draw([[-0.12 + 0.02 * i, 1.785 + 0.013 * i, 0], [-0.02, 1.825 + 0.017 * i, 0], [0.07, 1.84 + 0.014 * i, 0]], [0.0005, 0.0045, 0.0005], 4);
  for (let i = 0; i < 6; i++) draw([[-0.14 + 0.02 * hash(i, 1, 8), 1.27 + 0.022 * i, 0], [0, 1.262 + 0.022 * i, 0], [0.14 - 0.02 * hash(i, 2, 8), 1.275 + 0.022 * i, 0]], [0.0005, 0.0042, 0.0005], 2);
  const stoneP = { c: [0.2, 0.2, 0.19], rough: 0.55, lay: LAY.stone, scl: 6, tone: stain(1.1, 16, 5) }, boneAt = p => { const q = flesh.who(...p).sort((a, b) => b[1] - a[1])[0], b = q && q[0].bone; return Array.isArray(b) ? b[min(b.length - 1, Math.round(q[0].along(...p) * (b.length - 1)))][0] : b; };
  for (let i = 0, n = 0; i < 400 && n < 110; i++) {
    const h = k => hash(i, k, 77), x = 0.86 * (h(1) - 0.5), y = lerp(1.02, 2.12, h(2));
    if (flesh.d(x, y, 0) > -0.012) continue;
    const p = land(flesh, [x, y, 0], [0, 0, -1], 0.12), b = boneAt(p), r = 0.009 + 0.021 * h(3) ** 2;
    if (b === undefined || b > 20) continue;
    n++;
    if (h(4) > 0.84) L.push(lathe(V.add(p, [0, 0, 0.004]), [[r * 1.25, 0], [r * 0.8, r * 0.55], [0.001, r * 1.05]], 0.003, { to: [0, 0, -1], paint: mix(M.barnacle, { c: [0.36, 0.33, 0.26] }), bone: b, k: 0.002 }));
    else L.push(ball(p, [r * 1.3, r, r * 0.62], { side: [cos(h(5) * 6), sin(h(5) * 6), 0], paint: mix(stoneP, { c: V.mul(stoneP.c, 0.6 + 1.1 * h(6)) }), bone: b, k: 0.004, stiff: true }));
  }
  // clench nails, still in their row
  for (const [x, y] of [[-0.21, 1.76], [-0.21, 1.6], [-0.2, 1.44], [0.21, 1.75], [0.205, 1.58], [0.21, 1.42], [0.0, 1.7], [0.005, 1.53], [0.0, 1.33], [-0.15, 1.13], [0.16, 1.12], [-0.055, 2.145], [0.42, 1.68], [-0.44, 1.66]]) {
    if (flesh.d(x, y, 0) > -0.008) continue;
    const p = land(flesh, [x, y, 0], [0, 0, 1], 0.12), b = boneAt(p);
    L.push(ball(p, [0.0145, 0.0145, 0.006], { paint: mix(M.brass, { c: [0.36, 0.5, 0.36], rough: 0.4 }), bone: b, k: 0.001, stiff: true }), cut(ring(V.add(p, [0, 0, 0.001]), 0.019, 0.0045, { to: [0, 0, 1], paint: groove, k: 0.003, bone: b })));
  }
  // ───── where the planks met he went up into the seams. That is still full of pitch
  const base = new Group(L.flat(9), { k: 0.008 }), ridges = [];
  SEAM.forEach((x, i) => {
    let run = [];
    const lay = () => { if (run.length > 1) ridges.push(rope(run.map(r => r[0]), u => 0.0095 * (0.75 + 0.5 * hash(i, floor(u * 9), 5)) * smooth(0, 0.12, u) * smooth(1, 0.88, u) + 0.002, { n: run.length * 3, paint: pitch, k: 0.006, bone: run.map((r, j) => [r[1], j / (run.length - 1)]) })); run = []; };
    for (let y = 2.2; y > 0.55; y -= 0.045) {
      const xx = x + 0.008 * sin(y * 7 + i * 2);
      if (base.d(xx, y, 0) > -0.004) { lay(); continue; }
      const p = land(base, [xx, y, 0], [0, 0, 1], 0.12), who = base.who(...p).sort((a, b) => b[1] - a[1])[0], b = who && who[0].bone, one = Array.isArray(b) ? b[min(b.length - 1, Math.round((who[0].along ? who[0].along(...p) : 0.5) * (b.length - 1)))][0] : b;
      if (one === undefined || one > 20 || one === 6 || (one === 5 && (y > 2.12 || x > 0))) { lay(); continue; }
      run.push([V.add(p, [0, 0, -0.002]), one]);
    }
    lay();
  });
  const m = make(new Group([...L.flat(9), ...ridges], { k: 0.008 }), { h: 0.0068 * DR, tris: 17000 / DR, tris2: 2600, edge: DR > 1 ? 0 : 0.043, hue: DR > 1 ? 1 : 0, name: 'caulker',
    // the grain of the planks is printed on the front of him
    fine: (x, y, z) => (z > 0.004 ? 0.0011 * (abs(noise(x * 70 + 3 * noise(x * 3, y * 1.6, 1, 8), y * 2.2, 1, 6)) - 0.3) * smooth(0.004, 0.02, z) : 0),
    look: t => paintOver(t, t.p), touch: v => {
    if (v.glow > 0.3) return;
    v.metal > 0.4 || paintOver(v, v.p);
    const k = (1 + (v.edge > 0 ? 0.4 : 0.8) * v.edge) * lerp(0.6, 1, smooth(0.35, 0.85, v.ao));
    v.c = v.c.map(q => q * k);
  } });
  // ───── his kettle, over a pan of embers, on three chains
  const iron = mix(M.iron, { c: [0.075, 0.062, 0.055] }), ember = { c: [1, 0.36, 0.07], rough: 0.6, glow: 1, lay: LAY.slag, scl: 7 }, Q = [ring([0, -0.02, 0], 0.022, 0.006, { to: [0, 0, 1], paint: iron })];
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU, e = [sin(a) * 0.125, -0.27, cos(a) * 0.125];
    Q.push(rope([[0, -0.04, 0], V.lerp([0, -0.04, 0], e, 0.5), e, [sin(a) * 0.1, -0.5, cos(a) * 0.1]], 0.0052, { n: 20, paint: iron, bump: (x, y) => 0.0022 * sin(y * 190), amp: 0.003 }));
  }
  Q.push(lathe([0, -0.42, 0], [[0.02, 0], [0.1, 0.01], [0.132, 0.06], [0.126, 0.125], [0.108, 0.15], [0.12, 0.165]], 0.0055, { paint: iron }), ball([0, -0.297, 0], [0.105, 0.012, 0.105], { paint: { c: [0.03, 0.02, 0.016], rough: 0.08, lay: LAY.tar, scl: 5, bump: (x, y, z) => 0.006 * noise(x * 40, 1, z * 40), amp: 0.006 } }));
  Q.push(lathe([0, -0.565, 0], [[0.02, 0], [0.12, 0.012], [0.155, 0.05]], 0.005, { paint: iron }));
  for (let i = 0; i < 26; i++) { const a = hash(i, 1, 3) * TAU, r = 0.12 * Math.sqrt(hash(i, 2, 3)); Q.push(ball([sin(a) * r, -0.535 + 0.014 * hash(i, 3, 3), cos(a) * r], [0.02 + 0.012 * hash(i, 4, 3), 0.016, 0.018], { paint: i % 4 ? ember : { ...ember, c: [0.12, 0.05, 0.03], glow: 0.15 }, k: 0.002 })); }
  Q.push(rope([[0.118, -0.3, 0], [0.13, -0.34, 0.01], [0.134, -0.42, 0.012]], [0.012, 0.009, 0.005], { n: 8, paint: pitch }), bar([0.03, -0.29, 0.02], [-0.16, -0.12, -0.05], 0.008, 0.007, { paint: M.wood }));
  const pot = make(new Group(Q, { k: 0.002 }), { h: 0.006 * DR, tris: 2200, tris2: 420, name: 'caulkerPot' });
  if (DR > 1 || process.env.PLAIN) return { caulker: m, caulkerPot: pot, caulkerRig: bones };
  return { ...wrap({ caulker: m }, { name: 'caulkerMap', size: 1024 }), caulkerPot: pot, caulkerRig: bones };
};
