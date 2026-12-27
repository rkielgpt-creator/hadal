// A Haul Hound. Mooring rope that was told so often how good it was that it learnt to come when it is called.
import { Group, cut } from '../sdf.mjs';
import { make } from '../mesh.mjs';
import { LAY, M, TAU, V, ball, bar, barnacles, clamp, curve, drum, fbm, frame, hash, knot, laid, lathe, lerp, limb, mix, noise, ring, rope, smooth, stain } from './_parts.mjs';
const { sin, cos, abs, max, min, PI } = Math;

// 0 root · 1 hips · 2 middle · 3 chest · 4 neck · 5 head · 6 jaw · 7-18 legs: fore left, fore right, hind left, hind right · 19-22 tail · 23-28 the line it trails · 29, 30 ears
const bones = [[0, 0, 0, -1], [0, 0.68, -0.36, 0], [0, 0.71, -0.06, 1], [0, 0.71, 0.24, 2], [0, 0.78, 0.4, 3], [0, 0.95, 0.56, 4], [0, 0.915, 0.6, 5]];
for (const [s, f] of [[1, 1], [-1, 1], [1, 0], [-1, 0]]) {
  const b = bones.length;
  if (f) bones.push([s * 0.115, 0.64, 0.27, 3], [s * 0.135, 0.36, 0.2, b], [s * 0.13, 0.06, 0.28, b + 1]);
  else bones.push([s * 0.105, 0.64, -0.38, 1], [s * 0.135, 0.37, -0.27, b], [s * 0.13, 0.06, -0.4, b + 1]);
}
[[0.76, -0.5], [0.8, -0.63], [0.8, -0.76], [0.77, -0.89]].forEach(([y, z], i) => bones.push([0, y, z, i ? bones.length - 1 : 1]));
for (let i = 0; i < 6; i++) bones.push([0.09, 0.73 - 0.144 * i, 0.46, i ? bones.length - 1 : 4]);
bones.push([0.07, 1.03, 0.52, 5], [-0.07, 1.03, 0.52, 5]);

const line = mix(M.rope, { c: [0.29, 0.205, 0.11] }), old = mix(M.rope, { c: [0.13, 0.1, 0.065] }), tar = mix(M.rope, { c: [0.045, 0.036, 0.028], rough: 0.6 });
const fray = mix(M.rope, { c: [0.36, 0.27, 0.16], scl: 14 });

export default () => {
  const L = [], spine = [[0, 0.7, -0.46], [0, 0.72, -0.3], [0, 0.74, -0.1], [0, 0.72, 0.1], [0, 0.7, 0.28], [0, 0.74, 0.4]], B = [[1, 0], [1, 0.12], [2, 0.42], [3, 0.72], [3, 1]];
  // the body: a coil, laid turn against turn, deep in the chest and drawn up at the belly
  const P = curve(spine, 60), at = t => {
    const f = clamp(t) * 60, i = min(59, Math.floor(f));
    return [V.lerp(P[i], P[i + 1], f - i), V.norm(V.sub(P[i + 1], P[i]))];
  }, wide = t => 0.052 + 0.075 * smooth(0.02, 0.2, t) - 0.028 * sin(PI * clamp((t - 0.2) / 0.36)) + 0.03 * smooth(0.5, 0.78, t) - 0.06 * smooth(0.86, 1, t), tall = t => 0.055 + 0.085 * smooth(0.02, 0.2, t) - 0.02 * sin(PI * clamp((t - 0.2) / 0.4)) + 0.065 * smooth(0.5, 0.78, t) - 0.08 * smooth(0.86, 1, t);
  L.push(limb([0, 0.7, -0.42], [0, 0.71, 0.36], [[0, 0.07, 0.08], [0.2, 0.1, 0.11], [0.45, 0.08, 0.09], [0.75, 0.11, 0.15], [1, 0.07, 0.09]], { paint: tar, bone: B.map(([b, t]) => [b, t]) }));
  const turns = 17, n = turns * 9, coil = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, [p, d] = at(t), a = t * turns * TAU, F = frame(d, [1, 0, 0]);
    coil.push(V.add(p, V.add(V.mul(F[0], cos(a) * wide(t)), V.add(V.mul(F[2], sin(a) * tall(t)), [0, -0.018 * smooth(0.5, 0.8, t), 0]))));
  }
  L.push(rope(coil, 0.0275, { n, paint: mix(line, { tone: (x, y, z) => stain(0.6, 9, 3)(x, y, z) * (y < 0.66 ? 0.72 : 1) }), k: 0.004, bone: B }));
  // a second line woven along the back, and a serving of tarred twine
  for (const s of [1, -1]) L.push(laid([[s * 0.03, 0.8, -0.4], [s * 0.045, 0.845, -0.2], [s * 0.035, 0.84, 0.02], [s * 0.05, 0.9, 0.24], [s * 0.04, 0.95, 0.4]], 0.021, { paint: old, bone: B }));
  for (const t of [0.3, 0.33, 0.36, 0.62, 0.65]) L.push(ring(at(t)[0], 1, 0.0001, { k: 0.001 }));
  L.splice(-5);
  // legs
  for (const [s, f, b] of [[1, 1, 7], [-1, 1, 10], [1, 0, 13], [-1, 0, 16]]) {
    const [A, K, W] = [bones[b], bones[b + 1], bones[b + 2]].map(q => q.slice(0, 3)), th = f ? 0.05 : 0.058;
    L.push(laid([V.add(A, [-s * 0.03, 0.05, 0]), V.lerp(A, K, 0.5), K], [th * 1.25, th, th * 0.8], { paint: line, bone: [[f ? 3 : 1, 0], [b, 0.18], [b, 0.85], [b + 1, 1.1]] }));
    L.push(laid([K, V.add(V.lerp(K, W, 0.5), [0, 0, f ? -0.01 : -0.05]), V.add(W, [0, 0.01, 0])], [th * 0.8, th * 0.62, th * 0.6], { paint: f ? line : old, bone: [[b, -0.05], [b + 1, 0.1], [b + 1, 0.9], [b + 2, 1.05]] }));
    L.push(knot(K, th * 1.5, { n: 2, paint: old, bone: b + 1 }));
    // hip and shoulder: a monkey's fist
    for (const [d, e] of [[[1, 0, 0], 0], [[0, 1, 0], 0], [[0, 0, 1], 0]]) for (const q of [-0.6, 0, 0.6]) L.push(ring(V.mad(V.add(A, [-s * 0.012, 0.012, 0]), d, q * 0.052), 0.068 * Math.sqrt(1 - q * q * 0.8), 0.0165, { to: d, paint: f ? line : old, bone: b, k: 0.003 }));
    // four toes of whipped line with nails driven through them
    const o = V.add(W, [0, -0.02, 0.012]);
    L.push(ball(o, [0.04, 0.032, 0.045], { paint: old, bone: b + 2, k: 0.01 }));
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 0.021, z = 0.045 + (i % 3 ? 0.014 : 0), p = V.add(o, [x * 1.2, -0.002, z]);
      L.push(rope([V.add(o, [x * 0.8, 0.012, 0.01]), V.add(p, [0, 0.013, 0]), V.add(p, [0, -0.014, 0.022])], [0.015, 0.0155, 0.011], { paint: i & 1 ? line : fray, bone: b + 2, n: 6 }), rope([V.add(p, [0, -0.01, 0.018]), V.add(p, [0, -0.012, 0.042]), V.add(p, [0, -0.028, 0.055])], [0.0065, 0.005, 0.001], { paint: M.iron, bone: b + 2, n: 5, k: 0.001 }));
    }
  }
  // the neck, thick with frayed ends, and a mooring ring for a collar
  L.push(laid([[0, 0.72, 0.32], [0, 0.82, 0.44], [0, 0.95, 0.53]], [0.1, 0.085, 0.07], { paint: line, turns: 1.6, bone: [[3, 0], [4, 0.35], [5, 0.95]] }));
  for (let i = 0; i < 46; i++) {
    const t = hash(i, 1, 3), a = hash(i, 2, 3) * TAU, c = V.lerp([0, 0.76, 0.36], [0, 0.93, 0.5], t), d = V.norm(V.sub([0, 0.95, 0.53], [0, 0.72, 0.32])), F = frame(d, [1, 0, 0]), o = V.add(V.mul(F[0], cos(a)), V.mul(F[2], sin(a))), l = 0.07 + 0.07 * hash(i, 3, 3), p = V.mad(c, o, 0.075 - 0.01 * t);
    L.push(rope([V.mad(p, o, -0.02), V.add(V.mad(V.mad(p, o, l * 0.35), d, -l * 0.35), [0, -0.01, 0]), V.add(V.mad(V.mad(p, o, l * 0.5), d, -l * 0.95), [0, -0.035, 0])], [0.0125, 0.01, 0.0015], { paint: i % 3 ? fray : line, n: 5, k: 0.004, bone: t < 0.5 ? 4 : 5 }));
  }
  const col = [0, 0.8, 0.415], cd = V.norm([0, 0.62, 0.45]);
  L.push(ring(col, 0.118, 0.0165, { to: cd, paint: mix(M.iron, { c: [0.17, 0.1, 0.06] }), bone: 4, k: 0.002 }), drum([0.09, 0.73, 0.46], 0.026, 0.012, 0.004, { to: [1, 0, 0], paint: M.iron, bone: 4 }));
  // the head: an eye splice drawn tight over the horns of an iron cleat
  const H = (p, o) => ({ ...p, ...o });
  for (const d of [[1, 0, 0], [0, 1, 0.2], [0.1, -0.2, 1]]) for (const q of [-0.62, -0.02, 0.6]) L.push(ring(V.mad([0, 0.965, 0.555], V.norm(d), q * 0.066), 0.084 * Math.sqrt(1 - q * q * 0.75), 0.0205, { to: V.norm(d), paint: line, bone: 5, k: 0.004 }));
  L.push(ball([0, 0.965, 0.555], [0.075, 0.075, 0.08], { paint: tar, bone: 5 }));
  // muzzle above, wound; jaw below. The teeth are what is left of splicing spikes and wire
  L.push(limb([0, 0.955, 0.6], [0, 0.925, 0.8], [[0, 0.052, 0.045], [0.45, 0.043, 0.034], [1, 0.03, 0.022]], { paint: tar, bone: 5, k: 0.012 }));
  for (let i = 0; i < 8; i++) {
    const t = i / 7;
    L.push(ring([0, lerp(0.95, 0.927, t), lerp(0.625, 0.79, t)], lerp(0.046, 0.026, t), 0.0125, { F: [[1, 0, 0], [0, -0.15, 0.99], [0, -0.8, 0]].map(V.norm), paint: i % 4 === 3 ? tar : old, bone: 5, k: 0.003 }));
  }
  L.push(limb([0, 0.905, 0.585], [0, 0.873, 0.77], [[0, 0.046, 0.026], [0.5, 0.036, 0.02], [1, 0.022, 0.015]], { paint: tar, bone: 6, k: 0.008 }));
  for (const s of [1, -1]) L.push(rope([[s * 0.05, 0.92, 0.57], [s * 0.044, 0.888, 0.67], [s * 0.022, 0.874, 0.77], [0, 0.871, 0.792]], [0.017, 0.0145, 0.013, 0.012], { paint: line, bone: 6, k: 0.004 }));
  L.push(ring([0, 0.955, 0.815], 0.017, 0.0085, { to: [0, 0.35, 1], paint: M.iron, bone: 5, k: 0.003 }));
  for (const s of [1, -1]) {
    for (let i = 0; i < 6; i++) {
      const t = i / 5, z = lerp(0.665, 0.795, t), x = s * lerp(0.036, 0.016, t), l = [0.024, 0.02, 0.027, 0.024, 0.05, 0.026][i], w = i === 4 ? 0.0068 : 0.0048;
      L.push(bar([x, lerp(0.925, 0.913, t), z], [x * 1.05, lerp(0.925, 0.913, t) - l, z + 0.008], w, 0.0008, { paint: mix(M.iron, { c: [0.3, 0.27, 0.23], rough: 0.4 }), bone: 5, k: 0.001 }));
      if (i < 5) L.push(bar([x * 0.92, lerp(0.893, 0.88, t), z - 0.014], [x * 0.95, lerp(0.893, 0.88, t) + l * 0.85, z - 0.006], w * 0.9, 0.0008, { paint: mix(M.iron, { c: [0.3, 0.27, 0.23], rough: 0.4 }), bone: 6, k: 0.001 }));
    }
    // the eye: a brass grommet with something left alight in it
    const e = [s * 0.062, 0.982, 0.617], o = V.norm([s * 0.72, 0.22, 0.65]);
    L.push(ring(e, 0.0195, 0.0068, { to: o, paint: M.brass, bone: 5, k: 0.002 }), ball(V.mad(e, o, -0.003), [0.0165, 0.008, 0.0165], { to: o, paint: { c: [0.95, 0.5, 0.13], rough: 0.2, glow: 1, soft: 0.4, lay: LAY.glass, scl: 7 }, bone: 5, k: 0.001 }));
    L.push(rope([V.add(e, [0, 0.012, -0.012]), V.add(e, [s * 0.004, 0.032, 0.004]), V.add(e, [-s * 0.03, 0.024, 0.03])], [0.013, 0.013, 0.008], { paint: old, bone: 5, k: 0.004 }));
    // ears: ends that came unlaid
    const b = s > 0 ? 29 : 30;
    for (let i = 0; i < 5; i++) L.push(rope([[s * 0.055, 1.03, 0.52 + (i - 2) * 0.012], [s * (0.115 + 0.008 * (i % 2)), 1.045 - 0.008 * i, 0.5 + (i - 2) * 0.017], [s * (0.15 + 0.012 * hash(i, 5, 5)), 0.965 - 0.022 * hash(i, 6, 5), 0.49 + (i - 2) * 0.024]], [0.013, 0.011, 0.002], { paint: i & 1 ? fray : line, bone: [[5, 0], [b, 0.25]], n: 7, k: 0.005 }));
  }
  // a tongue of red bunting
  L.push(limb([0, 0.9, 0.62], [0.006, 0.892, 0.762], [[0, 0.018, 0.005], [0.7, 0.019, 0.005], [1, 0.008, 0.003]], { paint: { c: [0.3, 0.035, 0.03], rough: 0.7, lay: LAY.cloth, scl: 9, soft: 0.3 }, bone: 6, k: 0.003 }));
  // tail: whipped, then loose
  const T = [[19, 0], [20, 0.33], [21, 0.66], [22, 0.95]];
  L.push(laid([[0, 0.73, -0.42], [0, 0.79, -0.58], [0, 0.805, -0.74]], [0.04, 0.033, 0.029], { paint: line, bone: [[1, 0], [19, 0.3], [20, 0.75], [21, 1]] }));
  for (const q of [0, 1, 2]) L.push(ring([0, 0.806, -0.715 - q * 0.013], 0.028, 0.0085, { to: [0, 0, 1], paint: tar, bone: 21 }));
  for (let i = 0; i < 13; i++) {
    const a = hash(i, 1, 8) * TAU, r = 0.055 * Math.sqrt(hash(i, 2, 8)), x = cos(a) * r, y = sin(a) * r, l = 0.15 + 0.1 * hash(i, 3, 8);
    L.push(rope([[x * 0.25, 0.805 + y * 0.25, -0.73], [x * 0.8, 0.8 + y * 0.8, -0.73 - l * 0.55], [x * 1.3, 0.785 + y * 1.3, -0.73 - l]], [0.0125, 0.0105, 0.0015], { paint: i % 3 ? fray : line, bone: [[21, 0], [22, 0.6]], n: 6, k: 0.004 }));
  }
  // the end nobody is holding
  L.push(laid([[0.09, 0.73, 0.46], [0.09, 0.6, 0.46], [0.09, 0.3, 0.46], [0.09, 0.0, 0.46]], [0.0195, 0.0185, 0.018, 0.017], { paint: old, bone: [[4, 0], [23, 0.06], [24, 0.24], [25, 0.44], [26, 0.64], [27, 0.84], [28, 1]] }), knot([0.09, 0.0, 0.46], 0.032, { n: 2, paint: old, bone: 28 }));
  L.push(barnacles(16, (i, q) => {
    const t = 0.25 + 0.6 * q(1), [p] = at(t), a = 0.5 + 2.1 * q(2), o = [cos(a), sin(a), 0];
    return [[p[0] + o[0] * (wide(t) + 0.024), p[1] + o[1] * (tall(t) + 0.022), p[2]], o, t < 0.45 ? 2 : 3];
  }, { r: 0.0115 }));
  return { hound: make(new Group(L, { k: 0.004 }), { h: 0.0066, tris: 13000, tris2: 1800, name: 'hound', melt: 0.03, touch: v => {
    if (v.glow > 0.5) return;
    const k = 1 + (v.edge > 0 ? 0.5 : 0.75) * v.edge, w = smooth(0.5, 0, v.p[1] + 0.12 * noise(v.p[0] * 9, v.p[1] * 9, v.p[2] * 9)) * 0.65;
    v.c = v.c.map((q, i) => lerp(q * k, [0.032, 0.045, 0.028][i], w));
    v.rough = lerp(v.rough, 0.4, w);
  } }), houndRig: bones };
};
