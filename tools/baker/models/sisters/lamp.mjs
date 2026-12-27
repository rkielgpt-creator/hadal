// The one lamp there is. It hangs from the origin, so that it swings from the hand. Theirs by turns: every mark on it has been made twice
import { Group, TAU, ball, bar, box, cut, drum, field, lathe, limb, ring, rope } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { BRASS, HEMP, IRON, LAY, PAPER, RIM, V, clamp, hash, lerp, noise, over, smooth, stain } from './_rig.mjs';
const { sin, cos, abs, max, min, atan2, hypot, PI } = Math;
const Y = -0.335, HALF = 0.083, BELT_ = 0.018, R = 0.05;
const steps = h => {
  const a = abs(h);
  if (a < BELT_) return 0.0105 * (1 - (a / BELT_) ** 2 * 0.55);
  return 0.001 + 0.0068 * (1 - (((a - BELT_) / 0.0128) % 1));
};
const GLASS = { c: [0.9, 0.6, 0.24], rough: 0.07, glow: 0.6, soft: 0.9, lay: LAY.glass, scl: 5, look(t) {
  const h = t.p[1] - Y, a = atan2(t.p[0], t.p[2]), k = abs(h), q = ((k - BELT_) / 0.0128) % 1, belt = k < BELT_;
  let f = (belt ? lerp(1.25, 0.9, (k / BELT_) ** 2) : lerp(1, 0.5, q)) * (1 - 0.55 * smooth(0.0014, 0.0004, abs(k - BELT_))) * lerp(1.1, 0.62, smooth(0.01, 0.083, k));
  // soot at the top, where the flame licks it
  f *= 1 - 0.7 * smooth(0.05, 0.085, h + 0.018 * noise(a * 4, 2, 1, 4));
  for (let i = 0; i < 3; i++) t.c[i] *= f;
} };
export const fine = () => 1.3;
export default () => {
  const RED = { c: [0.42, 0.05, 0.035], rough: 0.95, lay: LAY.wool, scl: 9 }, B = { paint: BRASS, k: 0.003 }, G = [
    // the ring it is carried by, bound with red wool where two hands have worn it
    ring([0, -0.052, 0], 0.0535, 0.0056, { to: [0, 0, 1], ...B }),
    ...Array.from({ length: 13 }, (_, i) => { const a = -0.62 + i * 0.103; return ring([sin(a) * 0.0535, -0.052 + cos(a) * 0.0535, 0], 0.0068, 0.0027, { to: [cos(a), -sin(a), 0.08], paint: RED, k: 0.001 }); }),
    drum([0, -0.112, 0], 0.0135, 0.008, 0.003, B), ball([0, -0.104, 0], 0.0105, { paint: RIM, k: 0.004 }),
    // the cowl, in two tiers, with holes for the smoke
    lathe([0, -0.19, 0], [[0.0125, 0.076], [0.026, 0.062], [0.034, 0.046], [0.045, 0.042]], 0.0024, { ...B, paint: stain(BRASS, { kind: 'soot', from: [0, -0.13, 0], long: 0.09, amount: 0.7 }) }),
    lathe([0, -0.19, 0], [[0.03, 0.05], [0.032, 0.026], [0.043, 0.002], [0.064, -0.034], [0.071, -0.044]], 0.0026, { ...B, paint: stain(BRASS, { kind: 'soot', from: [0, -0.15, 0], long: 0.12, amount: 0.7 }) }),
    ...Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * TAU; return cut(bar([sin(a) * 0.02, -0.152, cos(a) * 0.02], [sin(a) * 0.05, -0.152, cos(a) * 0.05], 0.0052, 0.0052, { paint: { ...IRON, c: [0.02, 0.018, 0.016] }, k: 0.001 })); }),
    // the lens
    field([0, Y, 0, 0.11], (x, y, z) => max(hypot(x, z) - R - steps(y - Y), abs(y - Y) - HALF, R - 0.012 - hypot(x, z)) * 0.62, { paint: GLASS, k: 0.001 }),
    // the flame, tall, on a flat wick
    limb([0, Y - 0.06, 0], [0.002, Y + 0.052, 0], [[0, 0.008, 0.005], [0.28, 0.0195, 0.0135], [0.55, 0.0145, 0.0105], [1, 0.0008, 0.0008]], { paint: { c: [1, 0.78, 0.36], rough: 0.5, glow: 1, lay: LAY.wax, scl: 5, look(t) { const k = smooth(Y - 0.045, Y - 0.065, t.p[1]); t.c = [lerp(1, 0.25, k), lerp(0.8, 0.3, k), lerp(0.4, 0.9, k)]; } }, k: 0.001 }),
    drum([0, Y - 0.07, 0], 0.017, 0.009, 0.002, { paint: RIM, k: 0.002 }),
    // the rings it is held in
    ...[1, -1].map(s => ring([0, Y + s * (HALF + 0.003), 0], 0.0605, 0.0058, B)),
    // the tank for the oil, with its filler, and a foot
    lathe([0, Y - 0.118, 0], [[0.061, 0.034], [0.068, 0.024], [0.0695, 0.006], [0.062, -0.008], [0.048, -0.014], [0.05, -0.024], [0.057, -0.029], [0.052, -0.033], [0.004, -0.031]], 0.0032, B), drum([0, Y - 0.105, 0], 0.062, 0.014, 0.004, B),
    bar([0.045, Y - 0.1, 0.045], [0.054, Y - 0.082, 0.054], 0.0085, 0.0085, { paint: RIM, k: 0.002 }), ball([0.0555, Y - 0.079, 0.0555], 0.0095, { paint: RIM, k: 0.001 }),
  ];
  // wires to guard it, one of them pushed in
  for (let i = 0; i < 6; i++) {
    const a = ((i + 0.5) / 6) * TAU, q = (r, y) => [sin(a) * r, y, cos(a) * r], dent = i === 4 ? 0.012 : 0;
    G.push(rope([q(0.068, -0.233), q(0.0735, Y + 0.04), q(0.0735 - dent, Y), q(0.0735, Y - 0.05), q(0.067, Y - 0.094)], 0.0031, { ...B, n: 14, k: 0.002 }));
  }
  for (const h of [0.034, -0.034]) G.push(ring([0, Y + h, 0], 0.0738, 0.0027, { ...B, k: 0.0015 }));
  // slips of paper, tied on for the other one to read
  const slip = (c, side, down, i) => ({ ...PAPER, look(t, x, y, z) {
    const p = V.sub([x, y, z], c), u = V.dot(p, side), v = V.dot(p, down), row = Math.floor((v + 0.034) / 0.0125), l = abs((((v + 0.034 + 0.0013 * sin(u * 600 + row * 2)) / 0.0125) % 1) - 0.55), ink = smooth(0.3, 0.08, l) * smooth(-0.35, 0.1, noise(u * 190 + row * 9, row * 3.7, i, 5)) * smooth(0.0155, 0.0125, abs(u)) * (row > 0 && row < 5 ? 0.7 : 0), n = noise(x * 80, y * 80, z * 80, i);
    for (let q = 0; q < 3; q++) t.c[q] = lerp(t.c[q] * (0.86 + 0.2 * n), [0.12, 0.07, 0.04][q], ink * 0.85);
  } });
  [[0.95, 0.12, 0.0], [2.4, -0.3, 0.012], [-1.1, 0.24, 0.02]].forEach(([a, tip, drop], i) => {
    const o = [sin(a), 0, cos(a)], top = [sin(a) * 0.076, -0.232 - drop, cos(a) * 0.076], down = V.norm(V.add([tip * cos(a), -1, -tip * sin(a)], V.mul(o, 0.1))), side = V.norm(V.cross(down, o)), c = V.mad(top, down, 0.058);
    G.push(rope([[sin(a) * 0.066, -0.222, cos(a) * 0.066], top, V.mad(top, down, 0.026)], 0.0014, { paint: RED, k: 0.0005, n: 4 }), field([...c, 0.05], (x, y, z) => {
      const p = V.sub([x, y, z], c), u = V.dot(p, side), v = V.dot(p, down), q = V.dot(p, o) - 0.004 * sin(v * 60 + i) - 0.0022 * sin(u * 130 + i * 2);
      return max(abs(q) - 0.0014, abs(u) - 0.0175 - 0.001 * noise(v * 190, i, 1, 2), abs(v) - 0.034 + 0.6 * max(0, abs(u) - 0.008) * (v < 0 ? 1 : 0)) * 0.8;
    }, { paint: slip(c, side, down, i), k: 0.0005 }));
  });
  return make(new Group(G.flat(9), { k: 0.003 }), { h: 0.0028, tris: 6000, tris2: 700, name: 'the lamp', edge: 0.06, hue: 0 });
};
