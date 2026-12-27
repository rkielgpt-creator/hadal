// Vesper's head: one bull's-eye, cracked, in a ship's brass rim, and a kerchief tied under the chin by somebody who has never once tied it differently
import { Group, TAU, ball, bar, box, cut, drum, field, limb, ring, rope } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { head, neck } from '../../anatomy.mjs';
import { BRASS, CHALK, CHEST, HEAD, IRON, JAW, LAY, LEAD, LIPS, NECK, RED, RIM, SKIN, TEETH, V, clamp, drowned, fbm, hash, lerp, linen, noise, over, smooth, wool } from './_rig.mjs';
import { HAIR } from './vesper_chains.mjs';
import { locks } from './vael_hair.mjs';
const { sin, cos, abs, max, min, atan2, hypot, PI } = Math;

// ───── the lens: steps of glass round a bull's-eye, as thick as a fist. Something hit it once, low on the left
const C = [0, 1.994, 0.074], N = V.norm([0, 0.05, 1]), X = [1, 0, 0], U = V.cross(N, X), R = 0.071, EYE = 0.0265;
const flat = p => { const q = V.sub(p, C); return [V.dot(q, X), V.dot(q, U), V.dot(q, N)]; };
const step = r => (r < EYE ? 0.03 * (1 - (r / EYE) ** 2 * 0.5) : 0.0205 - 0.05 * r + 0.0075 * (1 - (((r - EYE) / 0.0112) % 1)));
const seg = (x, y, a, b) => { const u = b[0] - a[0], v = b[1] - a[1], t = clamp(((x - a[0]) * u + (y - a[1]) * v) / (u * u + v * v)); return hypot(x - a[0] - u * t, y - a[1] - v * t); };
const HIT = [0.03, -0.031], CRACK = [[HIT, [0.004, -0.004]], [[0.004, -0.004], [-0.03, 0.006]], [[-0.03, 0.006], [-0.066, 0.03]], [[0.004, -0.004], [0.002, 0.03]], [[0.002, 0.03], [0.014, 0.07]], [HIT, [0.052, -0.012]], [[0.052, -0.012], [0.071, 0.004]], [HIT, [0.016, -0.055]], [[0.016, -0.055], [-0.006, -0.071]], [HIT, [0.046, -0.054]], [[-0.03, 0.006], [-0.042, -0.03]], [[-0.042, -0.03], [-0.036, -0.062]]];
const crack = (u, v) => min(...CRACK.map(([a, b]) => seg(u + 0.0016 * noise(u * 190, v * 190, 1, 3), v + 0.0016 * noise(u * 190, v * 190, 5, 4), a, b)));
const GLASS = { c: [0.2, 0.33, 0.5], rough: 0.07, glow: 1, soft: 0.8, lay: LAY.glass, scl: 6, look(t) {
  const [u, v] = flat(t.p), r = hypot(u, v), q = ((r - EYE) / 0.0112) % 1, eye = r < EYE, d = crack(u, v), burst = smooth(0.012, 0.001, hypot(u - HIT[0], v - HIT[1]));
  let f = (eye ? lerp(1.35, 0.85, (r / EYE) ** 2) : lerp(1.05, 0.45, q)) * (1 - 0.6 * smooth(0.0012, 0.0003, abs(r - EYE)));
  f *= (0.82 + 0.3 * noise(u * 40, v * 40, 2, 5)) * (1 - 0.82 * smooth(0.0016, 0.0005, d));
  // along the crack the glass has gone white
  const w = clamp(0.55 * smooth(0.006, 0.0014, d) + burst);
  for (let i = 0; i < 3; i++) t.c[i] = lerp(t.c[i] * f, [0.42, 0.47, 0.5][i], w * 0.55);
  t.rough = lerp(eye ? 0.05 : 0.12, 0.6, w);
} };
function lens() {
  const at = { to: N, side: X }, on = (u, v, w) => V.mad(V.mad(V.mad(C, X, u), U, v), N, w), G = [
    drum(V.mad(C, N, -0.004), R + 0.0135, 0.017, 0.004, { ...at, paint: BRASS, bone: HEAD, k: 0.006 }),
    ring(V.mad(C, N, 0.0135), R + 0.0065, 0.0072, { ...at, paint: RIM, bone: HEAD, k: 0.003 }),
    cut(drum(V.mad(C, N, 0.03), R - 0.001, 0.028, 0.002, { ...at, paint: BRASS, bone: HEAD, k: 0.001 })),
    field([...C, R + 0.035], (x, y, z) => {
      const [u, v, w] = flat([x, y, z]), r = hypot(u, v);
      return max((w - step(r)) * 0.55, r - R, -w - 0.012);
    }, { paint: GLASS, bone: HEAD, k: 0.0008 }),
    // hinged above, screwed down below, as on a ship's side
    ...[1, -1].map(s => bar(on(s * 0.019, R + 0.0175, 0.004), on(s * 0.03, R + 0.0175, 0.004), 0.0072, 0.0072, { paint: BRASS, bone: HEAD, k: 0.003 })), bar(on(-0.034, R + 0.0175, 0.004), on(0.034, R + 0.0175, 0.004), 0.0038, 0.0038, { paint: IRON, bone: HEAD, k: 0.001 }),
    ...[1, -1].flatMap(s => { const a = -PI / 2 + s * 0.72, c = on(cos(a) * (R + 0.017), sin(a) * (R + 0.017), 0.012); return [bar(V.mad(c, N, -0.014), V.mad(c, N, 0.006), 0.0042, 0.0042, { paint: BRASS, bone: HEAD, k: 0.003 }), box(V.mad(c, N, 0.008), [0.0125, 0.004, 0.0052], 0.0018, { side: V.norm(V.add(V.mul(X, cos(a + 1.2)), V.mul(U, sin(a + 1.2)))), to: V.cross(N, V.norm(V.add(V.mul(X, cos(a + 1.2)), V.mul(U, sin(a + 1.2))))), paint: RIM, bone: HEAD, k: 0.002 })]; }),
  ];
  for (let i = 0; i < 9; i++) {
    const a = PI / 2 + ((i + 1) / 10) * TAU * 0.98, c = on(cos(a) * (R + 0.0068), sin(a) * (R + 0.0068), 0.0195);
    G.push(ball(c, [0.0042, 0.0042, 0.0036], { paint: IRON, bone: HEAD, k: 0.0008 }));
  }
  return G;
}
// ───── the face: broad, heavy in the jaw, the mouth of somebody who is about to be told something she already knows
const FACE = over(SKIN({ seed: 12, raw: (x, y, z) => smooth(0.026, 0.008, hypot(x, y - 1.915, z - 0.118)) + 0.75 * smooth(0.035, 0.01, hypot(abs(x) - 0.06, y - 1.905, z - 0.06)) }), { look(t, x, y, z) {
  if (y > 1.95 || y < 1.62) return;
  // salt under the glass, in two tracks. It leaks
  let k = 0;
  for (const [px, l] of [[-0.036, 0.09], [0.041, 0.06], [0.012, 0.035]]) k = max(k, smooth(0.0075, 0.0015, abs(x - px - 0.003 * sin(y * 80 + px * 90))) * smooth(1.925 - l, 1.925 - l * 0.3, y) * smooth(0.02, 0.05, z));
  for (let i = 0; i < 3; i++) t.c[i] = lerp(t.c[i], [0.8, 0.8, 0.76][i], k * 0.6);
  t.rough = lerp(t.rough, 0.75, k);
} });
function face() {
  const G = [
    neck({ from: [0, 1.6, -0.028], to: [0, 1.88, -0.022], bones: { neck: NECK, head: HEAD }, fat: 0.6, old: 1, thick: 0.95, skin: FACE, seed: 5 }),
    head({ at: [0, 1.982, -0.012], size: 0.242, bones: { head: HEAD, jaw: JAW }, jaw: 0.02, eyes: 'closed', ears: false, fat: 0.75, old: 1, skin: FACE, lips: LIPS, teeth: TEETH, seed: 5 }),
    // jowls, and the chins under them
    ...[1, -1].map(s => ball([s * 0.052, 1.883, 0.048], [0.027, 0.03, 0.032], { paint: FACE, bone: JAW, k: 0.022 })), ball([0, 1.846, 0.03], [0.05, 0.018, 0.045], { paint: FACE, bone: JAW, k: 0.018 }),
  ];
  for (const e of [1, -1]) {
    G.push(cut(rope([[e * 0.024, 1.925, 0.108], [e * 0.041, 1.902, 0.097], [e * 0.045, 1.878, 0.084], [e * 0.04, 1.858, 0.074]], [0.0016, 0.0046, 0.0044, 0.0012], { n: 12, k: 0.01 })));
    G.push(cut(rope([[e * 0.03, 1.893, 0.1], [e * 0.034, 1.88, 0.094], [e * 0.031, 1.866, 0.09]], [0.001, 0.0034, 0.001], { n: 8, k: 0.007 })));
    for (let i = 0; i < 4; i++) G.push(cut(rope([[e * (0.0045 + i * 0.0076), 1.913 - i * 0.001, 0.115 - i * 0.0036], [e * (0.004 + i * 0.007), 1.902, 0.111 - i * 0.0036]], [0.0015, 0.0008], { n: 3, k: 0.0035 })));
  }
  // flesh has come up round the rim and closed on it
  for (let i = 0; i < 15; i++) {
    const a = PI + 0.12 + (i / 14) * (PI - 0.24), w = 0.0105 + 0.004 * hash(i, 3, 4), c = V.mad(V.mad(V.mad(C, X, cos(a) * (R + 0.015)), U, sin(a) * (R + 0.015)), N, 0.004);
    G.push(ball(c, [w * 1.2, w * 0.9, w], { paint: FACE, bone: HEAD, k: 0.012 }));
  }
  return G;
}
// ───── the kerchief, knitted, grey and blue, with a border. Its folds all run to the knot
const KNOT = [0, 1.836, 0.082], OPEN = { x: 0.092, y: 0.115, c: 1.976 };
const CLOTH = over(drowned(wool({ c: [0.24, 0.27, 0.33], worn: 0.6, dirt: 0.55, salt: 0.4, moth: 0.15, seed: 9 }), { line: 1.95 }), {
  look(t, x, y, z) {
    // two bands of red round the edge of it, and a check that has nearly gone
    const e = edge(x, y, z), b = smooth(0.0035, 0.002, abs(e - 0.021)) + smooth(0.0022, 0.001, abs(e - 0.0295)), a = atan2(x, -(z + 0.02)), q = max(smooth(0.86, 0.95, sin(a * 17)), smooth(0.86, 0.95, sin(y * 105)));
    for (let i = 0; i < 3; i++) t.c[i] = lerp(t.c[i] * lerp(1, 0.62, q * 0.7), RED[i] * (0.65 + 0.35 * t.ao), clamp(b) * 0.85);
  },
});
// metres back from the opening round her face
const edge = (x, y, z) => (hypot(x / OPEN.x, (y - OPEN.c) / OPEN.y) - 1) * 0.1 + max(0, 0.052 - z) * 0.9;
const folds = (x, y, z) => {
  const q = V.norm(V.sub([x, y, z], KNOT)), a = atan2(abs(q[0]), q[1] + 0.0001), k = smooth(0.02, 0.09, V.len(V.sub([x, y, z], KNOT)));
  return (0.0042 * sin(a * 13 + 2.2 * noise(x * 9, y * 9, z * 9, 3)) + 0.0025 * sin(a * 29 + q[2] * 9)) * k * smooth(0.36, 0.1, V.len(V.sub([x, y, z], KNOT))) + 0.0032 * noise(x * 17, y * 17, z * 17, 8);
};
function kerchief() {
  const W = { paint: CLOTH, bone: HEAD }, G = [
    field([0, 1.985, -0.02, 0.23], (x, y, z) => {
      const X_ = x / 0.112, Y = (y - 1.985) / 0.142, Z = (z + 0.024) / 0.137, q = (Math.sqrt(X_ * X_ + Y * Y + Z * Z) - 1) * 0.112 - folds(x, y, z), inOpen = max(0.004 - edge(x, y, z), -(z - 0.018));
      return max(abs(q) - 0.0058, z > 0.018 ? 0.004 - edge(x, y, z) : -1, z - 0.105, 1.845 - y - 0.3 * z) * 0.75;
    }, { ...W, k: 0.004 }),
    // its edge, rolled
    rope([[0.076, 1.885, 0.062], [0.094, 1.94, 0.057], [0.097, 2.0, 0.058], [0.08, 2.065, 0.064], [0.045, 2.1, 0.068], [0, 2.111, 0.069], [-0.045, 2.1, 0.068], [-0.08, 2.065, 0.064], [-0.097, 2.0, 0.058], [-0.094, 1.94, 0.057], [-0.076, 1.885, 0.062]], 0.0088, { ...W, n: 44, k: 0.008 }),
    // drawn in under the jaw
    ...[1, -1].map(s => limb([s * 0.086, 1.912, 0.034], [s * 0.012, 1.836, 0.078], [[0, 0.036, 0.0085], [0.55, 0.026, 0.0105], [1, 0.0115, 0.0105]], { side: V.norm([0.2 * s, 0.6, -0.75]), paint: CLOTH, k: 0.01, bone: [[HEAD, 0], [HEAD, 0.35], [JAW, 0.9]], bump: (x, y, z) => 0.0026 * sin((y * 0.7 - z) * 300 + x * 60), amp: 0.004 })),
    ball(KNOT, [0.0185, 0.0165, 0.0155], { paint: CLOTH, k: 0.005, bone: JAW, bump: (x, y, z) => 0.0022 * sin(x * 210 + y * 170), amp: 0.003 }),
    ring(V.add(KNOT, [0, 0, 0.002]), 0.0135, 0.0068, { to: V.norm([1, 0.3, 0.25]), paint: CLOTH, k: 0.003, bone: JAW }),
    ...[1, -1].map(s => [limb(V.add(KNOT, [s * 0.006, -0.004, 0.006]), V.add(KNOT, [s * 0.036, -0.05, 0.03]), [[0, 0.0095, 0.0062], [1, 0.0205, 0.0058]], { side: V.norm([1, 0.4 * s, 0]), paint: CLOTH, k: 0.005, bone: [[JAW, 0], [NECK, 1]] }), limb(V.add(KNOT, [s * 0.036, -0.05, 0.03]), V.add(KNOT, [s * (0.05 + 0.008 * s), -0.112, 0.04]), [[0, 0.0205, 0.0058], [0.6, 0.0235, 0.0052], [1, 0.008, 0.0046]], { side: V.norm([1, 0.2 * s, 0.1]), paint: CLOTH, k: 0.008, bone: [[NECK, 0], [CHEST, 0.7]] })]),
    // the point of it, down her back
    field([0, 1.77, -0.13, 0.19], (x, y, z) => {
      const h = 1.9 - y, w = 0.108 * clamp(1.05 - h / 0.27), Z = -0.128 - 0.055 * smooth(0, 0.2, h) + 0.35 * x * x * 6 * 0.1 + 0.0045 * sin(x * 85 + 2 * noise(x * 9, y * 9, 2, 5)) * smooth(0.02, 0.12, h);
      return max(abs(z - Z) - 0.0062, abs(x) - w, -h, h - 0.262) * 0.72;
    }, { paint: CLOTH, k: 0.012, bone: [[HEAD, 0], [HEAD, 0.1], [NECK, 0.5], [CHEST, 0.9]].map(([b]) => b)[1] }),
  ];
  return G;
}
export const fine = p => (p[2] > 0.03 && abs(p[0]) < 0.09 ? 1.7 : 1.1);
export default () => {
  // two locks that got out
  const W = locks([0.42, 0.41, 0.39], 0.25), P = HAIR[1][1], L = [];
  for (let k = 0; k < 4; k++) {
    const q = j => hash(3, k, j, 21) - 0.5, d = [q(1) * 0.02, 0, q(2) * 0.016];
    L.push(rope([V.add([-0.07, 1.975, 0.058], d), ...P.map((p, i) => V.add(p, [d[0] * (1 + i * 0.5) + 0.006 * sin(i * 2 + k), 0, d[2]])), V.add(P[3], [q(4) * 0.03, -0.05 - 0.05 * hash(k, 1, 1), 0.004])], [0.0055, 0.0075, 0.0068, 0.0055, 0.004, 0.001], { n: 16, k: 0.004, paint: W, bone: [[HEAD, 0], [26, 0.1], [27, 0.35], [28, 0.6], [29, 0.85]] }));
  }
  return make(new Group([face(), lens(), kerchief(), L].flat(9), { k: 0.004 }), { h: 0.0032, tris: 8800, tris2: 1300, name: 'vesper, head', edge: 0.03, hue: 0 });
};
