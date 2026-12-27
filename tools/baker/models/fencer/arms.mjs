// His sword arm, bare since the sleeve went, and the long arm he keeps behind his back
import { Group, cells } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { HAND, LAY, OUT, V, armS, count, hide, lerp3, live, mark, near, onto, part, reach, tenS, thinner } from './kit.mjs';
import { TAU, ball, cut, fbm, lerp, limb, noise, rope, smooth, stain } from '../_parts.mjs';
const { sin, cos, abs, max, min, atan2, hypot, PI } = Math;

// round and along a straight piece of him: [angle, metres from a]
const wound = (a, b) => {
  const d = V.norm(V.sub(b, a)), X = V.norm(V.cross([0, 0, 1], d)), Z = V.cross(d, X);
  return (x, y, z) => {
    const q = V.sub([x, y, z], a), l = V.dot(q, d);
    return [atan2(V.dot(q, X), V.dot(q, Z)), l];
  };
};
const SH = [-0.155, 1.63, -0.02], EL = [-0.42, 1.36, -0.03], WR = [-0.652, 1.092, 0.011], W1 = wound(SH, EL), W2 = wound(EL, WR);
// muscle that has no bone to pull on lies in long bundles, and winds
const bundles = (w, k) => (x, y, z) => {
  const [a, l] = w(x, y, z), [d, , id] = cells(x * 26, y * 26, z * 26, 9);
  return k * (abs(sin(a * 2.5 + l * 7 + 0.8 * noise(x * 14, y * 14, z * 14, 2))) ** 0.6 - 0.7) + 0.0015 * noise(x * 26, y * 26, z * 26, 7) + (id > 0.72 ? 0.0042 * smooth(0.26, 0, d) : 0);
};
const flesh = w => live(armS, {
  more: (x, y, z) => {
    const [a, l] = w(x, y, z), [d, , id] = cells(x * 26, y * 26, z * 26, 9);
    return 0.0006 * sin(a * 15 + l * 42 + 3 * noise(x * 18, y * 18, z * 18, 4)) + (id > 0.72 ? 0.0012 * smooth(0.3, 0.05, d) : 0);
  },
  last: (t, x, y, z) => {
    // the warts are pale at the tip
    const [d, , id] = cells(x * 26, y * 26, z * 26, 9);
    if (id > 0.72) t.c = lerp3(t.c, [0.86, 0.8, 0.7], smooth(0.2, 0.05, d) * 0.7);
  },
});
const SILK = { c: [0.6, 0.2, 0.24], rough: 0.42, soft: 0.3, lay: LAY.cloth, scl: 18, tone: stain(0.5, 16, 3), look: (t, x, y, z) => {
  const n = fbm(x * 40, y * 40, z * 40, 3, 6);
  t.c = lerp3(t.c.map(q => q * (1 - 0.5 * max(0, -t.edge)) * lerp(0.7, 1, t.ao)), [0.74, 0.5, 0.44], smooth(0.05, 0.5, n + 0.4 * t.edge) * 0.6);
} };
function sword() {
  const S = [], upper = limb(SH, EL, [[0, 0.056, 0.058], [0.2, 0.055, 0.058], [0.5, 0.049, 0.053], [0.85, 0.0385, 0.041], [1, 0.038, 0.041]], { paint: flesh(W1), k: 0.02, bone: [[10, 0], [11, 0.24], [11, 0.85], [12, 1.15]], bump: bundles(W1, 0.0034), amp: 0.009 });
  const d = V.norm(V.sub(EL, SH)), at = t => V.lerp(SH, EL, t), knot = onto(upper, at(0.62), V.norm([-0.5, 0.45, 0.75]), 0.001), n = V.norm(V.sub(knot, at(0.62))), side = V.cross(d, n);
  const list = [
    upper,
    limb(EL, WR, [[0, 0.038, 0.041], [0.24, 0.045, 0.047], [0.6, 0.034, 0.037], [0.88, 0.024, 0.029], [1, 0.0235, 0.0295]], { paint: flesh(W2), k: 0.018, bone: [[12, 0], [12, 0.8], [13, 1.08]], bump: bundles(W2, 0.0032), amp: 0.009 }),
    // the point of an elbow, which he does not need
    ball([-0.437, 1.356, -0.055], [0.022, 0.02, 0.018], { paint: flesh(W2), k: 0.02, bone: [[11, 0], [12, 1]], bump: bundles(W2, 0.002), amp: 0.006 }),
    // a favour, tied there by somebody who hoped he would come back with it
    limb(at(0.565), at(0.665), [[0, 0.0515, 0.0555], [0.5, 0.054, 0.058], [1, 0.0495, 0.0535]], { paint: SILK, k: 0.0015, bone: 11, bump: (x, y, z) => 0.0014 * sin(W1(x, y, z)[1] * 420 + 2.4 * sin(W1(x, y, z)[0] * 2 + 1)), amp: 0.002 }),
    ball(knot, [0.0125, 0.0115, 0.0095], { to: d, side, paint: SILK, k: 0.003, bone: 11, bump: (x, y, z) => 0.0012 * sin((x + y + z) * 700), amp: 0.0015 }),
  ];
  const m = mark(near(make(new Group(list, { k: 0.004 }), { h: 0.0046, tris: 2000, edge: 0.03, hue: 0, tris2: 0, name: 'the sword arm', touch: count(S) })), S);
  const silk = (p, k, fray, h, ao) => ({ c: lerp3(SILK.c.map(q => q * SILK.tone(...p) * k), [0.8, 0.62, 0.52], fray), rough: 0.42, soft: 0.3, h, ao, lay: LAY.cloth, scl: 18, bones: [[11, 1]] });
  const bow = [1, -1].flatMap(s => {
    // a loop and an end on either side of the knot
    const loop = (u, v) => {
      const a = v * TAU, w = (u - 0.5) * (0.011 + 0.013 * sin(v * PI)), out = 0.0215 * (1 - cos(a));
      return V.add(V.add(knot, V.mul(n, 0.004 + 0.0125 * sin(a) * (1 - 0.35 * cos(a)) + 0.004 * sin(v * PI))), V.add(V.mul(side, s * out), V.add(V.mul(d, w), [0, -0.35 * out * (s > 0 ? 0.5 : 0.8), 0])));
    }, end = (u, v) => {
      const w = (u - 0.5) * lerp(0.012, 0.03, v), l = (s > 0 ? 0.105 : 0.08) * v;
      return V.add(V.add(knot, V.mul(n, 0.007 + 0.012 * v + 0.005 * sin(v * 7 + s))), V.add(V.mul(side, s * (0.005 + 0.02 * v) + w * 0.85), [w * 0.3, -l + 0.012 * v * v * (abs(u - 0.5) * 2 - 1), 0.3 * w]));
    };
    return [
      thinner(2, 9, loop, (u, v, b) => silk(loop(u, v), (b ? 0.6 : 1) * lerp(0.7, 1.1, sin(v * PI)), 0.4 * smooth(0.12, 0.04, min(u, 1 - u)), 0.0005 * noise(u * 6, v * 20, s, 3), b ? 0.45 : 0.95), 0.002),
      thinner(2, 5, end, (u, v, b) => silk(end(u, v), b ? 0.7 : 1, 0.4 * smooth(0.12, 0.04, min(u, 1 - u)) + 0.4 * smooth(0.86, 1, v + 0.1 * noise(u * 30, s, 2)), 0.0006 * noise(u * 9, v * 14, s, 3), b ? 0.6 : 0.95), 0.002),
    ];
  });
  return [m, ...bow];
}
// ───── what he keeps behind his back: one of the two long arms every cuttlefish has, that shoot out and hold on
const CUP = { c: [0.8, 0.69, 0.6], rough: 0.28, soft: 0.8, lay: LAY.skin, scl: 9, look: (t, x, y, z) => {
  t.c = lerp3(t.c, [0.42, 0.2, 0.17], 0.6 * max(0, -t.form) + 0.5 * max(0, -t.edge));
} };
function feeler() {
  const S = [], palm = V.norm([-0.756, -0.654, 0]), w = V.cross(OUT, palm), B = [[9, 0], [62, 0.1], [63, 0.28], [64, 0.46], [65, 0.64], [66, 0.82]], P = [0, 0.09, 0.18, 0.27, 0.36, 0.45, 0.5].map((d, i) => V.mad(reach(d), palm, -0.004 * sin(i * 1.3)));
  const W = wound(HAND, V.add(HAND, OUT)), skin = live(tenS, { more: (x, y, z) => {
    const [a, l] = W(x, y, z);
    return 0.0007 * sin(a * 9 + l * 60) + 0.0005 * sin(l * 700 + 2 * sin(a * 3));
  }, last: (t, x, y, z) => {
    // the side that holds is pale
    const k = V.dot(t.n, palm);
    t.c = lerp3(t.c, [0.78, 0.68, 0.6], smooth(0.35, 0.75, k) * 0.8);
  } });
  const list = [rope(P, [0.025, 0.0175, 0.0145, 0.014, 0.016, 0.018, 0.004], { n: 22, k: 0.004, paint: skin, bone: B, bump: (x, y, z) => 0.0013 * noise(x * 50, y * 50, z * 50, 2) + 0.0009 * sin(W(x, y, z)[1] * 210), amp: 0.003 }),
    // the club: a leaf of muscle with cups on it, and a fin along the back of it
    limb(reach(0.335), reach(0.51), [[0, 0.012, 0.012], [0.4, 0.029, 0.0125], [0.75, 0.024, 0.0105], [1, 0.004, 0.004]], { side: w, k: 0.012, paint: skin, bone: [[64, -0.4], [65, 0.14], [66, 0.66]] }),
    limb(V.mad(reach(0.36), palm, -0.014), V.mad(reach(0.5), palm, -0.009), [[0, 0.002, 0.004], [0.5, 0.0028, 0.013], [1, 0.0015, 0.003]], { side: w, k: 0.005, paint: skin, bone: [[64, -0.6], [65, 0.02], [66, 0.62]], bump: (x, y, z) => 0.0012 * sin(W(x, y, z)[1] * 330), amp: 0.002 })];
  for (let i = 0; i < 9; i++) for (const q of [-1, 1]) {
    const t = i / 8, d = 0.35 + 0.135 * t, r = 0.0076 * sin(PI * (0.2 + 0.66 * t)), c = V.mad(V.mad(reach(d), palm, 0.0088 * sin(PI * (0.25 + 0.6 * t)) + 0.0015), w, q * (0.0125 * sin(PI * (0.12 + 0.76 * t)) + 0.001));
    list.push(ball(c, [r, r * 0.8, r], { to: palm, k: 0.0015, paint: CUP, bone: d < 0.4 ? 65 : 66 }), cut(ball(V.mad(c, palm, r * 0.8), r * 0.55), { k: 0.0012, paint: { c: [0.26, 0.09, 0.08], rough: 0.3, lay: LAY.flesh, scl: 8 }, bone: d < 0.4 ? 65 : 66 }));
  }
  return mark(near(make(new Group(list, { k: 0.004 }), { h: 0.0038, tris: 1300, edge: 0.03, hue: 0, tris2: 0, name: 'the other hand', touch: count(S) })), S);
}
export default () => [...sword(), feeler()];
export const fine = p => (p[0] > 0 ? (V.dot(V.sub(p, HAND), OUT) > 0.33 ? 1.7 : 1.1) : V.len(V.sub(p, V.lerp(SH, EL, 0.62))) < 0.075 ? 1.6 : 1.1);
export const mm = 2.6;
