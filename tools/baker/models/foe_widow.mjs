// The Lantern Widow. From along the street, a woman in a veil on her knees behind a lamp. From close to, neither.
import { Group, cut } from '../sdf.mjs';
import { join, make, sheet } from '../mesh.mjs';
import { LAY, M, TAU, V, ball, bar, barnacles, clamp, drum, fbm, frame, hash, lathe, lerp, limb, mix, noise, ring, rope, smooth, stain } from './_parts.mjs';
const { sin, cos, abs, max, min, PI, hypot } = Math;

// 0 root · 1 body · 2 loins · 3 head, with the upper jaw · 4 jaw · 5-8 the rod · 9 lamp · 10-21 limbs: left arm, right arm, left hind, right hind · 22-24 tail · 25-34 the hem, five strands of two
const bones = [[0, 0, 0, -1], [0, 0.72, -0.12, 0], [0, 0.6, -0.6, 1], [0, 0.86, 0, 1], [0, 0.56, -0.02, 1], [0, 1.24, 0.1, 3], [0, 1.66, 0.26, 5], [0, 1.94, 0.6, 6], [0, 1.93, 0.96, 7], [0, 1.8, 1.14, 8]];
for (const [s, f] of [[1, 1], [-1, 1], [1, 0], [-1, 0]]) {
  const b = bones.length;
  if (f) bones.push([s * 0.44, 0.8, 0.02, 1], [s * 0.82, 0.66, 0.1, b], [s * 0.7, 0.09, 0.52, b + 1]);
  else bones.push([s * 0.3, 0.55, -0.55, 2], [s * 0.6, 0.5, -0.5, b], [s * 0.58, 0.07, -0.86, b + 1]);
}
bones.push([0, 0.52, -0.86, 2], [0, 0.42, -1.12, 22], [0, 0.33, -1.38, 23]);
const HEM = [1.0, -1.0, 1.95, -1.95, PI];
// the shape the veil keeps: a (0 is ahead) and v (0 the crown, 1 the hem)
const LINE = [[0, 0.02, 1.66], [0.05, 0.105, 1.645], [0.12, 0.158, 1.56], [0.19, 0.152, 1.44], [0.25, 0.15, 1.35], [0.34, 0.29, 1.235], [0.46, 0.43, 1.03], [0.68, 0.59, 0.7], [1, 0.74, 0.31]];
const veil = (a, v) => {
  const q = clamp(v), i = max(0, LINE.findIndex((l, n) => n && q <= l[0]) - 1), [A, B] = [LINE[i], LINE[i + 1]], t = smooth(0, 1, (q - A[0]) / (B[0] - A[0])) * 0.35 + 0.65 * ((q - A[0]) / (B[0] - A[0])), r = lerp(A[1], B[1], t);
  const back = 0.5 - 0.5 * cos(a), w = 0.058 * smooth(0.22, 0.9, q) * (sin(a * 13 + 2.5 * noise(a * 2, q, 1)) + 0.4 * sin(a * 29 + 3)) + 0.012 * smooth(0.04, 0.2, q) * sin(a * 9 + q * 12);
  // the head is bowed: a brow, and the hollow under it where the crape has been breathed in
  const bow = 0.05 * smooth(0.3, 0.12, q), face = 0.035 * Math.exp(-(((q - 0.185) / 0.035) ** 2)) * smooth(0.6, 1, cos(a));
  return [sin(a) * (r + w) * lerp(0.86, 1.02, smooth(0.2, 0.34, q)), lerp(A[2], B[2], t) - 0.05 * sin(a * 7) * smooth(0.4, 1, q), -0.12 + bow + cos(a) * (r + w - face) * lerp(0.92, 1.28, back * smooth(0.3, 0.85, q)) - 0.05 * back];
};
for (const a of HEM) for (const v of [0.45, 0.8]) bones.push([...veil(a, v), v < 0.5 ? 1 : bones.length - 1]);

const hide = { c: [0.105, 0.1, 0.115], rough: 0.46, soft: 0.45, lay: LAY.slime, scl: 7, tone: stain(0.9, 7, 3), bump: (x, y, z) => 0.009 * noise(x * 15, y * 15, z * 15, 2) + 0.012 * smooth(0.35, 0.75, noise(x * 24, y * 24, z * 24, 6)), amp: 0.022 };
const gum = { c: [0.34, 0.075, 0.085], rough: 0.24, soft: 0.8, lay: LAY.flesh, scl: 6, tone: stain(0.5, 14, 5) };
const pale = mix(M.skin, { c: [0.42, 0.44, 0.45], rough: 0.42 });
const tooth = { c: [0.72, 0.68, 0.52], rough: 0.18, soft: 0.8, lay: LAY.ivory, scl: 9 };
const jet = { c: [0.02, 0.02, 0.024], rough: 0.14, lay: LAY.glass, scl: 6 };
const crape = { c: [0.027, 0.026, 0.034], rough: 0.8 };

export default () => {
  const L = [], rows = [];
  // the fish: all mouth, with a little left over to carry it
  L.push(limb([0, 0.5, -0.92], [0, 0.78, 0.14], [[0, 0.09, 0.1], [0.3, 0.24, 0.22], [0.65, 0.43, 0.36], [0.88, 0.5, 0.4], [1, 0.46, 0.35]], { paint: hide, k: 0.05, bone: [[2, 0.1], [1, 0.5], [1, 0.8], [3, 1]] }));
  L.push(limb([0, 0.92, -0.18], [0, 0.89, 0.44], [[0, 0.4, 0.3], [0.5, 0.47, 0.27], [0.85, 0.42, 0.2], [1, 0.31, 0.13]], { paint: hide, k: 0.05, bone: 3 }));
  L.push(limb([0, 0.52, -0.16], [0, 0.44, 0.56], [[0, 0.4, 0.16], [0.5, 0.5, 0.16], [0.85, 0.42, 0.12], [1, 0.28, 0.085]], { paint: hide, k: 0.03, bone: [[1, 0], [4, 0.25]] }));
  // what is inside
  L.push(cut(ball([0, 0.735, 0.42], [0.4, 0.12, 0.5], { k: 0.02, paint: gum, bone: 3 })), cut(ball([0, 0.655, 0.42], [0.4, 0.11, 0.5], { k: 0.02, paint: gum, bone: 4 })));
  L.push(limb([0, 0.53, 0.02], [0, 0.545, 0.44], [[0, 0.17, 0.05], [0.6, 0.15, 0.045], [1, 0.08, 0.03]], { paint: gum, bone: 4, k: 0.02 }));
  for (const up of [1, 0]) {
    const at = t => { // t -1..1 round the lip, in front
      const a = t * 1.42, w = up ? 0.425 : 0.445;
      return [sin(a) * w, up ? 0.8 + 0.03 * cos(a) - 0.05 * t * t : 0.565 - 0.045 * cos(a) + 0.03 * t * t, 0.06 + cos(a) * (up ? 0.5 : 0.53)];
    }, lip = Array.from({ length: 13 }, (_, i) => at((i - 6) / 6));
    L.push(rope(lip, [0.03, 0.04, 0.044, 0.04, 0.03], { n: 26, paint: mix(gum, { c: [0.2, 0.06, 0.075] }), k: 0.018, bone: up ? 3 : 4 }));
    // needles, no two alike, folding inward
    for (const [n, back, len] of [[19, 0, 1], [14, 0.07, 0.72]]) for (let i = 0; i < n; i++) {
      const t = ((i + 0.5) / n) * 1.86 - 0.93 + 0.03 * (hash(i, up, n) - 0.5), p = at(t), a = t * 1.42, o = [sin(a), 0, cos(a)], l = len * (0.07 + 0.13 * hash(i, 3 + up, n) ** 1.6 + (i % 5 === 2 ? 0.05 : 0)) * (1 - 0.35 * abs(t)), d = up ? -1 : 1, q = V.mad(p, o, -back);
      L.push(rope([V.add(q, [0, -d * 0.012, 0]), V.add(V.mad(q, o, 0.02), [0, d * l * 0.5, 0]), V.add(V.mad(q, o, -0.028), [0, d * l, 0])], [0.0135 * len, 0.0088 * len, 0.0009], { n: 6, paint: tooth, k: 0.003, bone: up ? 3 : 4 }));
    }
  }
  for (const s of [1, -1]) {
    // little blind eyes, wide apart, and a tear track that never dries
    const e = [s * 0.345, 0.98, 0.31], o = V.norm([s * 0.66, 0.4, 0.62]);
    L.push(ball(e, 0.052, { paint: { c: [0.62, 0.7, 0.68], rough: 0.08, soft: 0.6, glow: 0.12, lay: LAY.nacre, scl: 8 }, bone: 3, k: 0.002 }), ring(V.mad(e, o, 0.012), 0.05, 0.015, { to: o, paint: hide, bone: 3, k: 0.012 }));
    L.push(rope([V.mad(e, o, 0.04), [s * 0.39, 0.88, 0.37], [s * 0.4, 0.8, 0.36]], [0.006, 0.008, 0.004], { paint: mix(gum, { c: [0.32, 0.36, 0.36], rough: 0.06 }), bone: 3, k: 0.006 }));
    for (let i = 0; i < 3; i++) L.push(rope([[s * (0.4 - 0.02 * i), 0.72 - 0.05 * i, -0.2 - 0.09 * i], [s * (0.5 - 0.03 * i), 0.64 - 0.05 * i, -0.16 - 0.1 * i], [s * (0.47 - 0.03 * i), 0.5 - 0.03 * i, -0.15 - 0.1 * i]], [0.012, 0.018, 0.006], { paint: gum, bone: 1, k: 0.02 }));
  }
  // arms that were a woman's: pale, long, jet at the wrist, a ring still on
  const hand = (W, s, f, b) => {
    const F = V.norm([s * 0.18, 0, f ? 1 : -1]), S = [F[2], 0, -F[0]], o = V.add(W, [0, -0.012, 0]);
    L.push(limb(o, V.add(V.mad(o, F, 0.1), [0, -0.03, 0]), [[0, 0.032, 0.027], [0.7, 0.048, 0.022], [1, 0.044, 0.018]], { side: S, paint: pale, bone: b + 2, k: 0.014 }));
    for (let i = 0; i < 5; i++) {
      const x = (i - 1.7) * 0.026, th = i === 4, r = V.add(V.mad(V.mad(o, F, th ? 0.03 : 0.095), S, th ? -s * 0.045 : s * x), [0, -0.02, 0]), l = th ? 0.075 : [0.125, 0.15, 0.142, 0.115][i], D = V.norm(V.mad(F, S, th ? -s * 1.1 : s * (i - 1.5) * 0.17));
      const mid = V.add(V.mad(r, D, l * 0.45), [0, 0.026, 0]), tip = V.add(V.mad(r, D, l), [0, 0.012 - r[1], 0]);
      L.push(rope([r, mid, tip], [0.0145, 0.0125, 0.009], { n: 8, paint: pale, bone: b + 2, k: 0.006 }), ball(mid, 0.0148, { paint: pale, bone: b + 2, k: 0.006 }), rope([tip, V.add(V.mad(tip, D, 0.045), [0, -0.006, 0])], [0.0075, 0.001], { n: 4, paint: mix(jet, { c: [0.07, 0.05, 0.05] }), bone: b + 2, k: 0.002 }));
      if (f && s > 0 && i === 2) L.push(ring(V.lerp(r, mid, 0.55), 0.0165, 0.0042, { to: V.sub(mid, r), paint: mix(M.brass, { c: [0.75, 0.5, 0.15] }), bone: b + 2, k: 0.001 }));
    }
  };
  for (const [s, f, b] of [[1, 1, 10], [-1, 1, 13], [1, 0, 16], [-1, 0, 19]]) {
    const [A, E, W] = [bones[b], bones[b + 1], bones[b + 2]].map(q => q.slice(0, 3)), t = f ? 1 : 0.92;
    L.push(limb(V.add(A, [-s * 0.08, 0, 0]), E, [[0, 0.08 * t, 0.085 * t], [0.5, 0.05 * t, 0.055 * t], [1, 0.04 * t, 0.042 * t]], { paint: mix(pale, { tone: (x, y, z) => lerp(0.32, 1, smooth(0.35, 0.7, abs(x))) * stain(0.3, 12, 2)(x, y, z) }), k: 0.05, bone: [[f ? 1 : 2, 0], [b, 0.2], [b, 0.85], [b + 1, 1.1]] }));
    L.push(ball(E, 0.047 * t, { paint: pale, bone: b + 1, k: 0.02 }));
    L.push(limb(E, W, [[0, 0.04 * t, 0.043 * t], [0.25, 0.045 * t, 0.05 * t], [0.8, 0.026 * t, 0.03 * t], [1, 0.027 * t, 0.028 * t]], { paint: pale, k: 0.02, bone: [[b, -0.05], [b + 1, 0.1], [b + 1, 0.92], [b + 2, 1.06]] }));
    hand(W, s, f, b);
    if (f) {
      const d = V.norm(V.sub(W, E));
      for (let i = 0; i < 13; i++) {
        const a = (i / 13) * TAU, F = frame(d, [1, 0, 0]);
        L.push(ball(V.add(V.lerp(E, W, 0.86), V.add(V.mul(F[0], cos(a) * 0.036), V.mul(F[2], sin(a) * 0.036))), 0.0098, { paint: jet, bone: b + 1, k: 0.001 }));
      }
      // what is left of a sleeve
      L.push(lathe(V.lerp(E, W, 0.2), [[0.052, -0.1], [0.06, 0], [0.074, 0.07], [0.09, 0.12]], 0.005, { to: d, paint: mix(crape, { lay: LAY.velvet, scl: 7 }), bone: b + 1, k: 0.002 }));
    }
  }
  // tail
  L.push(limb([0, 0.56, -0.7], [0, 0.33, -1.4], [[0, 0.15, 0.16], [0.5, 0.07, 0.09], [1, 0.02, 0.05]], { paint: hide, k: 0.05, bone: [[2, 0], [22, 0.3], [23, 0.65], [24, 1]] }));
  for (let i = 0; i < 9; i++) {
    const a = (i / 8 - 0.5) * 1.9, D = [0, sin(a) * 0.75, -cos(a)];
    L.push(rope([[0, 0.35, -1.33], V.mad([0, 0.35, -1.35], D, 0.13), V.mad([0.012 * (i % 2 ? 1 : -1), 0.35, -1.35], D, 0.27)], [0.012, 0.009, 0.0015], { n: 6, paint: mix(hide, { c: [0.19, 0.13, 0.15] }), bone: 24, k: 0.006 }));
  }
  L.push(limb([0, 0.35, -1.34], [0, 0.34, -1.52], [[0, 0.007, 0.05], [1, 0.005, 0.125]], { paint: mix(hide, { c: [0.14, 0.09, 0.11] }), bone: 24, k: 0.006 }));
  // the rod: her own flesh, grown through the iron crook of a door lamp
  const R = [5, 6, 7, 8].map(b => bones[b].slice(0, 3)), RB = [[3, 0], [5, 0.08], [5, 0.3], [6, 0.42], [7, 0.72], [8, 0.95]];
  L.push(rope([[0, 1.08, 0.05], ...R, [0, 1.87, 1.1]], [0.05, 0.034, 0.024, 0.019, 0.016, 0.014], { n: 26, paint: hide, bone: RB, k: 0.02 }));
  const wind = [];
  for (let i = 0; i <= 70; i++) {
    const u = i / 70, f = u * 3, j = min(2, Math.floor(f)), p = V.lerp(R[j], R[j + 1], f - j), F = frame(V.sub(R[j + 1], R[j]), [1, 0, 0]), a = u * 9 * TAU, r = lerp(0.036, 0.021, u);
    wind.push(V.add(p, V.add(V.mul(F[0], cos(a) * r), V.mul(F[2], sin(a) * r))));
  }
  L.push(rope(wind, 0.0075, { n: 70, paint: M.iron, bone: RB, k: 0.002 }));
  L.push(ring([0, 1.835, 1.14], 0.03, 0.007, { to: [1, 0, 0], paint: M.iron, bone: 8, k: 0.001 }));
  // the lamp. There is no wick in it
  const Y = 1.5, lamp = (s, o) => L.push(Object.assign(s, o));
  const br = mix(M.brass, { c: [0.33, 0.2, 0.075] }), z = 1.14;
  lamp(lathe([0, 1.66, z], [[0.128, 0], [0.105, 0.022], [0.06, 0.062], [0.03, 0.08], [0.026, 0.115]], 0.007, { paint: br, bone: 9, k: 0.003 }));
  L.push(ring([0, 1.79, z], 0.022, 0.006, { to: [0, 0, 1], paint: br, bone: 9 }), drum([0, 1.345, z], 0.1, 0.016, 0.006, { paint: br, bone: 9 }), drum([0, 1.655, z], 0.112, 0.01, 0.004, { paint: br, bone: 9 }), ball([0, 1.315, z], [0.055, 0.026, 0.055], { paint: br, bone: 9 }));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU, x = sin(a), q = cos(a);
    L.push(rope([[x * 0.094, 1.35, z + q * 0.094], [x * 0.108, 1.5, z + q * 0.108], [x * 0.104, 1.655, z + q * 0.104]], 0.0062, { n: 6, paint: br, bone: 9, k: 0.001 }));
  }
  L.push(ring([0, Y, z], 0.109, 0.005, { paint: br, bone: 9 }));
  L.push(ball([0, 1.495, z], [0.066, 0.098, 0.066], { paint: { c: [1, 0.55, 0.16], rough: 0.2, glow: 1, soft: 1, lay: LAY.membrane, scl: 7, bump: (x, y, q) => 0.005 * noise(x * 45, y * 45, q * 45), amp: 0.005 }, bone: 9, k: 0.002 }));
  for (let i = 0; i < 7; i++) { // it has roots, and they hang out of the bottom
    const a = hash(i, 1, 6) * TAU, r = 0.03 + 0.03 * hash(i, 2, 6), l = 0.1 + 0.12 * hash(i, 3, 6);
    L.push(rope([[sin(a) * r, 1.32, z + cos(a) * r], [sin(a) * r * 1.6, 1.32 - l * 0.5, z + cos(a) * r * 1.6], [sin(a + 0.7) * r * 1.5, 1.32 - l, z + cos(a + 0.7) * r * 1.5]], [0.009, 0.006, 0.0014], { n: 6, paint: mix(gum, { c: [0.42, 0.13, 0.1], glow: 0.12 }), bone: 9, k: 0.004 }));
  }
  // a comb at the crown, and at her throat a locket with somebody in it
  for (let i = 0; i < 9; i++) {
    const a = (i / 8 - 0.5) * 1.7;
    L.push(rope([[sin(a) * 0.05, 1.6, -0.14], [sin(a) * 0.115, 1.625 + cos(a) * 0.085, -0.17]], [0.008, 0.0045], { n: 4, paint: mix(jet, { c: [0.05, 0.03, 0.02] }), bone: 3, k: 0.002 }), ball([sin(a) * 0.117, 1.627 + cos(a) * 0.087, -0.171], 0.0115, { paint: { c: [0.62, 0.6, 0.55], rough: 0.2, lay: LAY.nacre, scl: 8, soft: 0.4 }, bone: 3, k: 0.001 }));
  }
  const lk = [0, 0.365, 0.52], lo = V.norm([0, -0.25, 1]);
  L.push(drum(lk, 0.042, 0.009, 0.004, { to: lo, paint: M.brass, bone: 4 }), ball(V.mad(lk, lo, 0.007), [0.031, 0.006, 0.031], { to: lo, paint: { c: [0.5, 0.44, 0.34], rough: 0.2, lay: LAY.ivory, scl: 8 }, bone: 4 }), rope([[0.3, 0.42, 0.3], [0.13, 0.36, 0.5], [0, 0.4, 0.545], [-0.13, 0.36, 0.5], [-0.3, 0.42, 0.3]], 0.006, { n: 18, paint: M.brass, bone: 4, k: 0.001 }));
  L.push(barnacles(18, (i, q) => {
    const a = 2.2 + 1.9 * q(1), u = q(2);
    return [[sin(a) * 0.3, 0.42 + 0.12 * u, -0.45 + cos(a) * 0.2], V.norm([sin(a), -0.3, cos(a) * 0.4]), 2];
  }, { r: 0.014 }));
  const body = make(new Group(L, { k: 0.004 }), { h: 0.0082, tris: 15500, tris2: 2300, name: 'widow', melt: 0.03, touch: v => {
    if (v.glow > 0.5) return;
    const k = 1 + (v.edge > 0 ? 0.5 : 0.8) * v.edge, w = smooth(0.3, 0, v.p[1] + 0.1 * noise(v.p[0] * 9, v.p[1] * 9, v.p[2] * 9)) * 0.5;
    v.c = v.c.map((q, i) => lerp(q * k, [0.035, 0.045, 0.03][i], w));
  } });
  // the veil: crape, open in front, with a border of lace gone to holes
  const gap = v => 0.66 * smooth(0.27, 0.42, v) + 0.004, A = (u, v) => lerp(2 * PI - gap(v), gap(v), u);
  const cloth = sheet(76, 26, (u, v) => {
    const a = A(u, clamp(v)), p = veil(a, v), torn = smooth(0.86, 1, v) * 0.1 * noise(a * 6, 2, 3);
    return [p[0], p[1] + torn, p[2]];
  }, (u, v) => {
    const a = A(u, v), W = new Map(), add = (b, w) => w > 0.004 && W.set(b, (W.get(b) || 0) + w), turn = q => Math.atan2(sin(q), cos(q));
    const crown = smooth(0.52, 0.2, v) * (0.35 + 0.65 * smooth(-0.6, 0.4, cos(a))), loose = smooth(0.38, 0.62, v);
    add(3, crown);
    add(1, (1 - crown) * (1 - loose));
    const near = HEM.map((h, i) => [i, abs(turn(a - h))]).sort((p, q) => p[1] - q[1]).slice(0, 2), sum = near[0][1] + near[1][1];
    for (const [i, d] of near) {
      const w = (1 - crown) * loose * smooth(0, 1, 1 - d / sum), t = smooth(0.62, 0.9, v);
      add(25 + i * 2, w * (1 - t));
      add(26 + i * 2, w * t);
    }
    const lace = smooth(0.8, 0.86, v), n = fbm(a * 5, v * 9, 2, 3), g = lerp(0.75, 1.5, 0.5 + 0.5 * n);
    return { c: V.lerp(V.mul(crape.c, g), [0.075, 0.07, 0.072], lace * (0.5 + 0.5 * sin(a * 60) * sin(v * 130))), rough: 0.82, ao: lerp(1, 0.7, smooth(0.3, -0.6, sin(a * 13 + 2.5 * noise(a * 2, v, 1)))), soft: 0.25, lay: v > 0.82 ? LAY.net : LAY.velvet, scl: v > 0.82 ? 7 : 5, bones: [...W].sort((p, q) => q[1] - p[1]) };
  }, 0.006);
  return { widow: join(body, cloth), widowRig: bones };
};
