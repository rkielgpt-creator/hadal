// The Cork Saviour. He was the one who shot the line out to the wreck and brought the people home on it, one at a time. The sea went up, and his jacket is cork.
import { Group, cut, land } from '../sdf.mjs';
import { join, make, sheet } from '../mesh.mjs';
import { wrap } from '../atlas.mjs';
import { hand, head, skin } from '../anatomy.mjs';
import { LAY, M, TAU, V, ball, bar, box, clamp, curve, drum, fbm, frame, hash, hung, lathe, lerp, limb, mix, noise, ring, rope, smooth, stain } from './_parts.mjs';
import * as Mt from '../matter.mjs';
import { FLOATS, HARNESS, P, TAILS, bones, floatAt, side } from './buoyman/_rig.mjs';
const { sin, cos, abs, max, min, floor, PI } = Math, DR = +process.env.DRAFT || 1;

export { bones };
export default () => {
  const L = [], X = [1, 0, 0];
  // old oilskin, cork that has soaked and dried a thousand times, brass gone green in its folds
  const oil = Mt.oilskin({ c: [0.44, 0.31, 0.115], cracks: 0.7, salt: 0.5, seed: 36 }), dark = Mt.oilskin({ c: [0.17, 0.115, 0.055], cracks: 0.5, salt: 0.6, seed: 12 });
  const cork = { c: [0.55, 0.41, 0.26], rough: 0.92, lay: LAY.wood, scl: 7, tone: stain(0.7, 13, 6),
    fine: (x, y, z) => -0.0016 * smooth(0.2, 0.55, noise(x * 120, y * 95, z * 120, 3)) - 0.003 * smooth(0.34, 0.6, noise(x * 46, y * 38, z * 46, 5)),
    look: (t, x, y, z) => { const p = smooth(0.2, 0.55, noise(x * 120, y * 95, z * 120, 3)), q = smooth(0.34, 0.6, noise(x * 46, y * 38, z * 46, 5)), w = smooth(0.1, 0.6, t.edge); t.c = t.c.map((v, i) => lerp(v * (1 - 0.5 * p) * (1 - 0.62 * q), [0.68, 0.58, 0.42][i], w * 0.4)); } };
  const wool = Mt.wool({ c: [0.1, 0.105, 0.125], knit: true }), lead = Mt.lead(), brass = Mt.brass({ c: [0.66, 0.46, 0.2] }), cord = Mt.hemp({ r: 0.0085, tar: 0.3, salt: 0.5 });
  const board = Mt.wood({ kind: 'drift' }), strap = Mt.leather({ kind: 'belt', salt: 0.5 }), irons = Mt.iron({ rust: 0.6 });
  const S = skin({ tone: [0.52, 0.5, 0.46], dead: 0.8, wet: 0.7, veins: 0.6, blue: 0.4, seed: 4 });
  // ───── trunk, in a coat that is too big now
  L.push(limb([0, 1.1, 0], [0, 1.76, -0.01], [[0, 0.135, 0.11], [0.25, 0.115, 0.095], [0.6, 0.17, 0.125], [0.9, 0.185, 0.12], [1, 0.1, 0.09]], { side: X, paint: oil, k: 0.03, bone: [[1, 0.05], [2, 0.33], [3, 0.6], [4, 1.1]] }));
  L.push(lathe([0, 1.735, -0.01], [[0.1, 0], [0.12, 0.05], [0.15, 0.125]], 0.011, { paint: oil, bone: 4, k: 0.008, warp: a => 0.012 * cos(a * 2) }));
  // ───── the jacket: slabs of cork in canvas, two rows and one over each shoulder. It has swollen
  const slab = (c, o, h, b, i) => L.push(box(c, [0.068 + 0.014 * hash(i, 1, 3), h, 0.056 + 0.016 * hash(i, 2, 3)], 0.024, { F: [V.norm([o[2], 0, -o[0]]), [0, 1, 0], o], paint: mix(cork, { c: V.mul(cork.c, 0.72 + 0.45 * hash(i, 3, 3)) }), k: 0.006, bone: b, stiff: true }));
  for (let i = 0; i < 10; i++) {
    const a = ((i + 0.5) / 10) * TAU, o = V.norm([sin(a) * 0.9, 0, cos(a)]);
    slab([sin(a) * 0.255, 1.585 + 0.02 * (hash(i, 5, 2) - 0.5), cos(a) * 0.205 - 0.005], o, 0.135, 3, i);
    slab([sin(a + 0.1) * 0.212, 1.315 + 0.02 * (hash(i, 6, 2) - 0.5), cos(a + 0.1) * 0.172], V.norm([sin(a + 0.1) * 0.9, 0, cos(a + 0.1)]), 0.1, 2, i + 20);
  }
  for (const s of [1, -1]) for (const [y, z, n] of [[1.785, 0.1, V.norm([0.2 * s, 0.6, 0.75])], [1.835, -0.03, [0.25 * s, 0.97, 0]], [1.77, -0.15, V.norm([0.2 * s, 0.6, -0.75])]]) L.push(box([s * 0.165, y, z], [0.058, 0.07, 0.045], 0.022, { F: [[1, 0, 0], V.norm([0, -n[2], n[1]]), n], paint: cork, k: 0.006, bone: 3, stiff: true }));
  for (const [y, rx, rz, b] of [[1.665, 0.33, 0.28, 3], [1.5, 0.33, 0.28, 3], [1.315, 0.283, 0.243, 2]]) L.push(rope(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * TAU; return [sin(a) * rx * 0.985, y + 0.006 * sin(a * 5), cos(a) * rz * 0.985]; }), 0.0085, { n: 72, paint: cord, k: 0.003, bone: b }));
  // ───── legs with nothing to do, in wool, and boots with lead in the soles
  for (const [s, b] of [[1, 14], [-1, 17]]) {
    const h = side(P.hi, s), k = side(P.kn, s), a = side(P.an, s);
    L.push(limb(V.add(h, [0, 0.04, 0]), k, [[0, 0.075, 0.08], [0.5, 0.052, 0.058], [1, 0.041, 0.046]], { paint: wool, k: 0.02, bone: [[1, -0.05], [b, 0.15], [b, 0.86], [b + 1, 1.1]] }));
    L.push(limb(k, V.add(a, [0, 0.12, 0]), [[0, 0.041, 0.046], [0.35, 0.043, 0.05], [1, 0.036, 0.039]], { paint: wool, k: 0.015, bone: [[b, -0.06], [b + 1, 0.1], [b + 1, 1]] }));
    // toes down: nothing holds them up
    const f = V.norm([s * 0.12, -0.72, 0.68]), t = V.mad(a, f, 0.235), up = V.norm([0, 0.68, 0.72]);
    L.push(limb(V.add(a, [0, 0.19, 0]), a, [[0, 0.085, 0.09], [0.1, 0.076, 0.082], [0.6, 0.063, 0.07], [1, 0.062, 0.073]], { paint: dark, k: 0.01, bone: [[b + 1, 0.2], [b + 2, 1.05]] }), ring(V.add(a, [0, 0.185, 0]), 0.073, 0.013, { paint: dark, bone: b + 1, k: 0.006 }));
    L.push(limb(V.mad(a, f, -0.045), t, [[0, 0.056, 0.06], [0.5, 0.054, 0.052], [0.85, 0.056, 0.042], [1, 0.04, 0.03]], { side: X, paint: dark, k: 0.025, bone: b + 2 }));
    L.push(limb(V.add(V.mad(a, f, -0.06), V.mul(up, -0.062)), V.add(V.mad(a, f, 0.25), V.mul(up, -0.05)), [[0, 0.064, 0.032], [0.4, 0.062, 0.032], [0.8, 0.074, 0.032], [1, 0.055, 0.027]], { side: X, paint: lead, k: 0.006, bone: b + 2, stiff: true }));
    for (let i = 0; i < 5; i++) L.push(ball(V.add(V.mad(a, f, -0.03 + 0.06 * i), V.add(V.mul(up, -0.046), [s * 0.052, 0, 0])), 0.0085, { paint: irons, bone: b + 2, k: 0.002 }));
  }
  // ───── arms in wide sleeves
  for (const [s, b] of [[1, 7], [-1, 10]]) {
    const A = side(P.sh, s), E = side(P.el, s), W = side(P.wr, s), d = V.norm(V.sub(W, E));
    L.push(ball(A, [0.085, 0.082, 0.085], { paint: oil, k: 0.03, bone: b }));
    L.push(limb(A, E, [[0, 0.08, 0.08], [0.5, 0.068, 0.07], [1, 0.062, 0.064]], { paint: oil, k: 0.02, bone: [[3, -0.15], [b, 0.12], [b, 0.88], [b + 1, 1.1]] }));
    L.push(limb(E, V.mad(W, d, -0.035), [[0, 0.062, 0.064], [0.5, 0.066, 0.068], [1, 0.079, 0.081]], { paint: oil, k: 0.02, bone: [[b, -0.06], [b + 1, 0.12], [b + 1, 1]] }), cut(limb(V.mad(W, d, -0.09), V.mad(W, d, 0.02), [[0, 0.02, 0.02], [0.5, 0.062, 0.064], [1, 0.072, 0.074]], { paint: dark, k: 0.004, bone: b + 1 })));
    L.push(limb(V.mad(W, d, -0.1), W, [[0, 0.03, 0.036], [1, 0.024, 0.032]], { paint: S, k: 0.01, bone: b + 1 }));
    if (s > 0) L.push(...hand({ wrist: W, to: V.mad(W, d, 0.1), palm: [0.2, -0.3, 0.9], size: 0.2, side: 1, bones: 9, curl: 0.72, spread: 0.2, gaunt: 0.5, skin: S, seed: 5 }));
    else L.push(...hand({ wrist: W, to: V.mad(W, d, 0.1), palm: [-0.3, -0.75, 0.3], size: 0.19, side: -1, bones: 12, curl: 0.8, spread: 0.1, gaunt: 0.5, skin: S, seed: 6 }));
  }
  // ───── the gun. It throws a pound of iron with a line made fast to it, two hundred yards into a gale. It is laid along his arm and seized there with twine
  {
    const E = side(P.el, -1), W = side(P.wr, -1), d = V.norm(V.sub(W, E)), F = frame(d, [0, 0, 1]), dn = V.norm(V.add(V.mul(F[2], 1), [0, 0, 0])), low = V.dot(dn, [0, 1, 0]) < 0 ? dn : V.mul(dn, -1), G = t => V.add(V.mad(E, d, t), V.mul(low, 0.098));
    L.push(lathe(G(0.02), [[0.012, -0.05], [0.05, -0.04], [0.062, 0.0], [0.058, 0.09], [0.063, 0.1], [0.055, 0.115], [0.051, 0.3], [0.06, 0.315], [0.052, 0.33], [0.05, 0.44], [0.062, 0.455], [0.074, 0.49], [0.07, 0.505]], 0.012, { to: d, paint: brass, bone: 13, k: 0.003, stiff: true }));
    L.push(limb(G(0.0), G(0.5), [[0, 0.046, 0.046], [1, 0.036, 0.036]], { paint: { c: [0.015, 0.013, 0.012], rough: 0.9, lay: LAY.iron, scl: 5 }, bone: 13 }));
    L.push(bar(G(0.44), G(0.6), 0.029, 0.031, { paint: irons, bone: 13 }), ball(G(0.6), 0.033, { paint: irons, bone: 13 }), ring(G(0.645), 0.02, 0.0065, { to: F[0], paint: irons, bone: 13 }));
    for (const t of [0.04, 0.2]) L.push(rope(Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * TAU * 3; return V.add(V.mad(E, d, t + 0.036 * (i / 32)), V.add(V.mul(low, 0.045 + 0.108 * cos(a)), V.mul(V.cross(d, low), 0.078 * sin(a)))); }), 0.007, { n: 100, paint: cord, bone: 11, k: 0.003 }));
    // the lock and its lanyard
    L.push(box(V.add(G(0.02), V.mul(V.cross(d, low), 0.06)), [0.018, 0.03, 0.012], 0.005, { F, paint: irons, bone: 13 }), rope([V.add(G(0.0), V.mul(V.cross(d, low), 0.07)), V.add(G(0.05), V.add(V.mul(low, 0.1), [0, -0.02, 0])), V.add(G(0.02), V.add(V.mul(low, 0.16), [0, -0.06, 0.02]))], 0.0065, { n: 14, paint: cord, bone: 13 }));
  }
  // ───── on his back the box the line lies in, to and fro round its pegs so that it runs out without a kink
  const by = 1.45, bz = -0.315;
  L.push(box([0, by, bz], [0.2, 0.17, 0.022], 0.006, { paint: board, bone: 3, stiff: true }));
  for (const [c, h] of [[[0, by + 0.17, bz - 0.03], [0.21, 0.013, 0.05]], [[0, by - 0.17, bz - 0.03], [0.21, 0.013, 0.05]], [[0.2, by, bz - 0.03], [0.013, 0.18, 0.05]], [[-0.2, by, bz - 0.03], [0.013, 0.18, 0.05]]]) L.push(box(c, h, 0.005, { paint: board, bone: 3, k: 0.002, stiff: true }));
  const Z = [];
  for (let i = 0; i < 7; i++) for (const s of i % 2 ? [1, -1] : [-1, 1]) { Z.push([s * 0.165, by + 0.135 - i * 0.044, bz - 0.045]); L.push(bar([s * 0.16, by + 0.13 - i * 0.044, bz - 0.015], [s * 0.16, by + 0.13 - i * 0.044, bz - 0.075], 0.0072, 0.006, { paint: board, bone: 3 })); }
  L.push(rope(Z, 0.0115, { n: 110, paint: mix(cord, { c: [0.6, 0.51, 0.35] }), bone: 3, k: 0.004 }));
  // ───── the head: a sou’wester, eyes shut against the spray, and what he shouted through where his mouth was
  L.push(limb([0, 1.7, -0.01], [0, 1.81, 0.01], [[0, 0.06, 0.062], [1, 0.055, 0.06]], { paint: S, k: 0.015, bone: [[4, 0.2], [5, 0.9]] }));
  L.push(...head({ at: [0, 1.905, 0.035], size: 0.235, bones: { head: 5, jaw: 5 }, jaw: 0.9, eyes: 'closed', ears: false, old: 0.7, gaunt: 0.4, swollen: 0.4, skin: S, seed: 4 }));
  L.push(lathe([0, 1.945, 0.01], [[0.118, -0.035], [0.124, 0.02], [0.112, 0.07], [0.075, 0.108], [0.02, 0.122]], 0.012, { paint: oil, bone: 5, k: 0.006 }));
  const brim = Array.from({ length: 34 }, (_, i) => { const a = (i / 34) * TAU, b = 0.5 - 0.5 * cos(a), r = lerp(0.075, 0.2, b ** 1.6); return [[sin(a) * 0.112, 1.922 + 0.012 * b, 0.014 + cos(a) * 0.118], [sin(a) * (0.112 + r * 0.9), 1.922 - lerp(0.0, 0.135, b ** 1.3) + 0.012 * sin(a * 3 + 1), 0.01 + cos(a) * (0.118 + r)], a]; });
  brim.forEach(([p, q, a]) => L.push(limb(p, q, [[0, 0.02, 0.009], [0.6, lerp(0.024, 0.034, 0.5 - 0.5 * cos(a)), 0.0085], [1, lerp(0.026, 0.042, 0.5 - 0.5 * cos(a)), 0.0105]], { side: [cos(a), 0, -sin(a)], paint: oil, bone: 5, k: 0.012 })));
  L.push(lathe([0, 1.845, 0.13], [[0.024, 0], [0.027, 0.05], [0.033, 0.13], [0.043, 0.22], [0.062, 0.3], [0.098, 0.355], [0.134, 0.38], [0.139, 0.386]], 0.0065, { to: V.norm([0, 0.05, 1]), paint: brass, bone: 6, k: 0.003, stiff: true }));
  L.push(ball([0, 1.853, 0.3], [0.042, 0.042, 0.02], { paint: { c: [0.012, 0.01, 0.008], rough: 1, lay: LAY.brass, scl: 5 }, bone: 6 }));
  for (const y of [1.0, 1.55, 2.35]) L.push(ring([0, 1.845 + 0.05 * 0.12 * y, 0.13 + 0.12 * y], [0.034, 0.04, 0.054][[1.0, 1.55, 2.35].indexOf(y)], 0.0052, { to: [0, 0.05, 1], paint: brass, bone: 6, k: 0.002 }));
  for (const s of [1, -1]) L.push(rope([[s * 0.025, 1.85, 0.16], [s * 0.09, 1.86, 0.11], [s * 0.112, 1.88, 0.01], [s * 0.05, 1.87, -0.09]], 0.0095, { n: 16, paint: strap, bone: 5, k: 0.004 }));
  // a beard with the salt still in it
  for (let i = 0; i < 26; i++) { const a = (i / 25 - 0.5) * 2.7, h = k => hash(i, k, 6), p = [sin(a) * 0.075, 1.825 - 0.02 * cos(a), 0.04 + cos(a) * 0.075], l = 0.07 + 0.09 * h(1); L.push(rope([p, V.add(p, [sin(a) * 0.02, -l * 0.5, cos(a) * 0.022]), V.add(p, [sin(a) * 0.035 + 0.02 * (h(2) - 0.5), -l, cos(a) * 0.012])], [0.0125, 0.01, 0.003], { n: 8, paint: { c: V.mul([0.5, 0.48, 0.42], 0.6 + 0.6 * h(3)), rough: 0.9, lay: LAY.rope, scl: 10 }, bone: 5, k: 0.006 })); }
  // ───── what holds him up. The ring they are made fast to, their cords, and seven floats
  L.push(ring(HARNESS, 0.036, 0.0085, { to: [0, 0.3, -1], paint: irons, bone: 3 }));
  for (const s of [1, -1]) L.push(rope([HARNESS, [s * 0.12, 1.7, -0.24], [s * 0.22, 1.62, -0.2]], 0.011, { n: 12, paint: strap, bone: 3, k: 0.003 }));
  FLOATS.forEach((f, i) => {
    const b = 35 + i * 3, e = floatAt(f), up = V.norm(V.sub(e, HARNESS)), r = f[3], c = V.mad(e, up, r * 0.92), Fr = frame(up, [0.3, 0, 1]), B = [[b, 0.1], [b + 1, 0.55], [b + 2, 0.95]];
    L.push(rope([HARNESS, V.lerp(HARNESS, e, 0.5), e], 0.0085, { n: 10, paint: cord, bone: B, k: 0.002 }));
    const on = { bone: b + 2, stiff: true };
    if (f[4] === 'glass') {
      L.push(ball(c, r, { paint: { ...Mt.glass({ c: [[0.09, 0.3, 0.23], [0.08, 0.24, 0.32], [0.18, 0.3, 0.12]][i % 3], salt: 0.55, seed: 71 + i }), glow: 0.07 }, ...on, k: 0.002 }));
      // knotted round with twine, as they were for the nets
      for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU, m = s => Array.from({ length: 9 }, (_, j) => { const t = (j / 8) * PI, q = a + s * 0.52 * Math.sin(t * 1.0) * (j % 2 ? 1 : 0.35); return V.add(c, V.add(V.mul(up, -cos(t) * r * 1.02), V.add(V.mul(Fr[0], cos(q) * sin(t) * r * 1.02), V.mul(Fr[2], sin(q) * sin(t) * r * 1.02)))); }); L.push(rope(m(1), 0.0062, { n: 24, paint: cord, ...on, k: 0.002 })); }
      L.push(ring(c, r * 1.01, 0.0064, { to: up, paint: cord, ...on, k: 0.002 }), ball(V.mad(c, up, -r * 1.03), 0.016, { paint: cord, ...on }));
    } else if (f[4] === 'cork') {
      for (let k = 0; k < 4; k++) L.push(drum(V.mad(c, up, r * (0.62 * (k - 1.5))), r * [0.74, 0.95, 0.9, 0.7][k], r * 0.27, 0.02, { to: V.norm(V.add(up, [0.06 * (hash(i, k, 2) - 0.5), 0, 0.06 * (hash(i, k, 3) - 0.5)])), paint: mix(cork, { c: V.mul(cork.c, 0.7 + 0.5 * hash(i, k, 4)) }), ...on, k: 0.003 }));
      L.push(bar(V.mad(c, up, -r * 1.35), V.mad(c, up, r * 1.4), 0.0075, 0.0075, { paint: cord, ...on }), ball(V.mad(c, up, r * 1.36), 0.018, { paint: cord, ...on }));
    } else {
      // a pot buoy, painted once
      L.push(lathe(c, [[0.012, -r * 1.25], [r * 0.6, -r * 1.02], [r * 0.95, -r * 0.35], [r * 0.95, r * 0.35], [r * 0.5, r * 1.15], [0.02, r * 1.45]], r * 0.4, { to: up, paint: mix(cork, { c: [0.27, 0.07, 0.045], rough: 0.75, tone: (x, y, z) => { const t = V.dot(V.sub([x, y, z], c), up) / r; return abs(t) < 0.24 ? [1.5, 5.0, 6.6] : 0.55 + 0.9 * smooth(-0.3, 0.35, fbm(x * 22, y * 22, z * 22, 3, 9)); } }), ...on, k: 0.003 }), ball(c, r * 0.72, { paint: cork, ...on }));
      L.push(bar(V.mad(c, up, r * 1.3), V.mad(c, up, r * 2.2), 0.012, 0.009, { paint: board, ...on }));
    }
  });
  // two red lights in his belt, for when he has seen you
  for (const s of [0, 1]) L.push(bar([0.16 + 0.025 * s, 1.05, 0.13 - 0.05 * s], [0.185 + 0.03 * s, 1.21, 0.155 - 0.05 * s], 0.0165, 0.0165, { paint: { c: [0.5, 0.05, 0.03], rough: 0.7, lay: LAY.vellum || LAY.cloth, scl: 7 }, bone: 1 }), drum([0.16 + 0.025 * s, 1.045, 0.13 - 0.05 * s], 0.019, 0.02, 0.003, { to: [0.15, 1, 0.15], paint: brass, bone: 1 }));
  const grown = new Group(L.flat(9), { k: 0.004 });
  for (let i = 0, n = 0; i < 260 && n < 46; i++) {
    const h = k => hash(i, k, 91), low = i % 3, s = h(5) < 0.5 ? 1 : -1, o = V.norm([h(1) - 0.5, h(2) - 0.6, h(3) - 0.5]), c = low === 0 ? [s * 0.15, 0.12 + 0.2 * h(4), 0.06] : low === 1 ? [(h(4) - 0.5) * 0.4, 1.3 + 0.34 * h(6), -0.35] : V.mad(floatAt(FLOATS[1 + (i % 6)]), [0, 1, 0], 0.05), p = land(grown, c, o, 0.3), w = grown.d(...V.mad(p, o, -0.01)) < 0 && grown.who(...p).sort((a, b) => b[1] - a[1])[0], b = w && w[0].bone;
    if (b === undefined || Array.isArray(b) || V.len(V.sub(p, c)) > 0.28) continue;
    n++;
    const r = 0.007 + 0.008 * h(7);
    L.push(lathe(V.mad(p, o, -r * 0.3), [[r, 0], [r * 0.72, r * 0.8], [r * 0.42, r * 1.1]], r * 0.22, { to: o, k: 0.002, paint: M.barnacle, bone: b, stiff: true }));
  }
  const body = make(new Group(L.flat(9), { k: 0.004 }), { h: 0.0066 * DR, tris: 21000 / DR, tris2: 2900, edge: DR > 1 ? 0 : 0.05, hue: DR > 1 ? 1 : 0, name: 'buoyman', touch: v => { const k = (1 + (v.edge > 0 ? 0.45 : 0.8) * v.edge) * lerp(0.55, 1, smooth(0.3, 0.85, v.ao)); v.c = v.c.map(q => q * k); } });
  // the skirts of the coat, which would like to go up as well
  const skirt = hung({
    strands: TAILS.map((a, i) => ({ a, bones: [20 + i * 3, 21 + i * 3, 22 + i * 3, 22 + i * 3], ys: [1.12, 0.89, 0.66, 0.42] })), root: 1, top: 1.18, foot: 0.5, belt: 0.07, from: 0.12, to: TAU - 0.12, nu: 56, nv: 12,
    radius: v => [0.14 + 0.21 * v ** 0.85, 0.115 + 0.2 * v ** 0.85], folds: (a, v) => v * (0.032 * sin(a * 7 + 2 * noise(a * 2, v * 2, 1)) + 0.012 * sin(a * 17)), hem: a => 0.12 * noise(a * 3, 1, 2) + 0.05 * abs(sin(a * 5.5)) - 0.05 * smooth(0.3, 0.8, noise(a * 9, 4, 1)), two: 0.006,
    look: (u, v, s, a) => { const n = fbm(a * 3, v * 5, 1, 4, 4), e = smooth(0.94, 1, v); return { c: (s ? dark.c : oil.c).map(q => q * (0.72 + 0.9 * n) * (1 - 0.45 * e)), rough: 0.36, lay: oil.lay, scl: 5, ao: lerp(0.75, 1, v) }; },
  });
  // ───── his line, twenty joints of it, and one drawn tight that needs no joints; the stake it is made fast to; the shot; the ring with the canvas breeches sewn into it
  const lay = (u, v, long) => { const t = u * TAU + v * long * 46, k = 0.75 + 0.35 * sin(t * 3); return { c: [0.4 * k, 0.33 * k, 0.21 * k], rough: 0.9, lay: LAY.rope, scl: 9, ao: 1 }; };
  const buoyLine = sheet(5, 20, (u, v) => [cos(u * TAU) * 0.013, v * 2, -sin(u * TAU) * 0.013], (u, v) => ({ ...lay(u, v, 6), bones: [[Math.round(v * 20), 1]] })), buoyTaut = sheet(5, 1, (u, v) => [cos(u * TAU) * 0.016, v, -sin(u * TAU) * 0.016], (u, v) => lay(u, v, 6));
  const D = (l, o) => make(new Group(l.flat(9), { k: 0.003 }), { hue: 1, ...o, h: o.h * DR });
  const buoyShot = D([ball([0, 0, 0], 0.066, { paint: irons }), bar([0, 0.05, 0], [0, 0.13, 0], 0.014, 0.012, { paint: irons }), ring([0, 0.15, 0], 0.026, 0.009, { to: [1, 0, 0], paint: irons })], { h: 0.008, tris: 320, tris2: 90, name: 'buoyShot' });
  const buoyStake = D([bar([0, -0.3, 0], [0.03, 0.62, 0.02], 0.021, 0.024, { paint: irons }), ball([0.03, 0.63, 0.02], [0.04, 0.02, 0.04], { paint: irons }), ring([0.028, 0.5, 0.02], 0.042, 0.0095, { to: [0, 1, 0.2], paint: irons }), ...[0, 1, 2].map(i => ring([0.02, 0.4 + 0.026 * i, 0.012], 0.034, 0.0125, { to: [0.1 * (i - 1), 1, 0.12], paint: cord }))], { h: 0.008, tris: 620, tris2: 160, name: 'buoyStake' });
  const Rg = [ring([0, 0, 0], 0.37, 0.082, { paint: mix(cork, { c: [0.62, 0.56, 0.46], tone: (x, y, z) => { const a = Math.atan2(x, z) + PI, q = (a / TAU) * 8; return q % 2 < 1 ? 1 : [0.62, 0.17, 0.13]; } }) }), ring([0, -0.07, 0], 0.3, 0.02, { paint: mix(M.wood, { c: [0.3, 0.27, 0.2], lay: LAY.cloth }), k: 0.02 })];
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.4; Rg.push(rope([[sin(a) * 0.37, 0.06, cos(a) * 0.37], [sin(a) * 0.2, 0.42, cos(a) * 0.2], [0, 0.74, 0]], 0.0095, { n: 10, paint: cord }), rope(Array.from({ length: 9 }, (_, k) => { const t = (k / 8) * TAU; return [sin(a) * (0.37 + 0.088 * cos(t)), 0.088 * sin(t), cos(a) * (0.37 + 0.088 * cos(t))]; }), 0.0125, { n: 18, paint: cord })); }
  Rg.push(ring([0, 0.77, 0], 0.03, 0.009, { to: [1, 0, 0], paint: irons }));
  const buoyRing = join(D(Rg, { h: 0.011, tris: 1500, tris2: 380, name: 'buoyRing' }), sheet(14, 5, (u, v) => { const a = u * TAU, r = lerp(0.3, 0.2, v); return [sin(a) * r, -0.06 - 0.34 * v, cos(a) * r * 0.8]; }, (u, v, q) => ({ c: [0.44, 0.4, 0.31].map(c => c * (0.75 + 0.35 * noise(u * 14, v * 4, 1))), rough: 0.9, lay: LAY.cloth, scl: 8, ao: q ? 0.5 : 0.9 }), 0.006));
  const things = { buoyLine, buoyTaut, buoyShot, buoyStake, buoyRing };
  if (DR > 1 || process.env.PLAIN) return { buoyman: join(body, skirt), ...things, buoymanRig: bones };
  return { ...wrap({ buoyman: join(body, skirt) }, { name: 'buoymanMap', size: 1024 }), ...things, buoymanRig: bones };
};
