// The treble: quick, thin, cruel. A narwhal's tusk through a scallop shell where the hand was, a comb of spines for a crown, a net over the shoulders.
import { Group, V, ball, bar, clamp, cut, fbm, lerp, limb, noise, ring, rope, smooth } from '../../sdf.mjs';
import { make, sheet } from '../../mesh.mjs';
import { ivory, shellfish, nacre, net, horn, onSheet, over } from '../../matter.mjs';
import { B, ROPE, FLESH, LAY } from './frame.mjs';
import { HILT, swell } from './grown.mjs';
const { abs, max, min, sin, cos, atan2, PI } = Math;

const TIP = 1.353;
export default () => {
  const [x, y, z0] = HILT, twist = (px, py, pz) => 0.0014 * sin(atan2(px - x, py - y) * 2 + pz * 46);
  const TUSK = over(ivory({ age: 0.5, cracks: 0.4, seed: 12 }), { look(t) { t.c = V.mul(t.c, 1 - 0.35 * smooth(0, 1, -twist(...t.p) / 0.0014)); } });
  const needle = [
    ...swell(52, 0.027),
    limb([x, y, z0 + 0.02], [x, y, TIP], [[0, 0.0135, 0.0135], [0.5, 0.0095, 0.0095], [0.92, 0.0045, 0.0045], [1, 0.0012, 0.0012]], { paint: TUSK, bone: 13, k: 0.002, bump: twist, amp: 0.002, stiff: true }),
    // the guard: a scallop it grew through, orange and cream outside, nacre inside
    ball([x, y, z0 + 0.065], [0.085, 0.085, 0.03], { paint: shellfish({ kind: 'scallop', beak: [0, -0.08, 0], seed: 3 }), bone: 13, k: 0.002, stiff: true }),
    cut(ball([x, y + 0.006, z0 + 0.108], [0.076, 0.074, 0.034], { paint: nacre({ stained: 0.5 }) }), { k: 0.002, bone: 13 }),
  ];
  // the crown: a comb of long spines behind the head, leaning back
  const SPINE = horn({ tip: 0.5, c: [0.62, 0.58, 0.46], seed: 14 }), crown = [], ends = [];
  for (let i = 0; i < 9; i++) {
    const a = (i - 4) * 0.2, q = noise(i * 2.3, 1, 2, 9), L = (0.46 - 0.05 * abs(i - 4)) * (1 + 0.12 * q), root = [sin(a) * 0.075, 2.03 + 0.03 * cos(a), -0.05 - 0.01 * abs(i - 4)], tip = [sin(a) * (0.075 + L * 0.9), root[1] + cos(a) * L, root[2] - 0.2 * L - 0.02 * q];
    crown.push(rope([root, V.lerp(root, tip, 0.5).map((v, k) => v + (k === 2 ? 0.014 : 0)), tip], [0.0085, 0.0058, 0.0018], { n: 8, paint: SPINE, bone: 5, k: 0.002, stiff: true }));
    crown.push(ball(root, 0.011, { paint: FLESH(5, { c: [0.3, 0.3, 0.28] }), bone: 5, k: 0.006 }));
    ends.push([root, tip]);
  }
  // torn webbing between them
  const WEB = { c: [0.3, 0.42, 0.36], rough: 0.35, soft: 0.7, lay: LAY.membrane, scl: 6 };
  const webs = ends.slice(0, -1).map(([r0, t0], i) => {
    const [r1, t1] = ends[i + 1], top = 0.62 + 0.25 * noise(i * 3.1, 2, 5, 3);
    return sheet(2, 4, (u, v) => {
      const a = V.lerp(r0, t0, v * top), b = V.lerp(r1, t1, v * top * (0.8 + 0.2 * noise(i, 4, 1, 2))), p = V.lerp(a, b, u);
      return [p[0], p[1] - 0.05 * v * sin(u * PI), p[2] - 0.012 * sin(u * PI)];
    }, (u, v) => ({ ...WEB, c: V.mul(WEB.c, 0.7 + 0.5 * v), bones: [[5, 1]] }), 0.0015);
  });
  // a net over the shoulders and back, its lower end on the veil's tail
  const NET = net({ c: [0.42, 0.37, 0.25], scl: 3, seed: 4 }), look = onSheet(NET, (u, v) => [u * 0.9, v * 0.6]);
  const mesh = sheet(12, 7, (u, v) => {
    const a = (u - 0.5) * 3.9, r = lerp(0.115, 0.26, smooth(0, 0.45, v)) * (1 - 0.3 * smooth(0.5, 1, v)), yy = 1.72 - 0.44 * v - 0.05 * cos(a) * v;
    return [sin(a) * r * 1.12, yy + 0.012 * sin(u * 31), -0.05 - cos(a) * r * (0.62 + 0.2 * v) - 0.03 * v];
  }, (u, v, side) => {
    const q = look(u, v, side), a = (u - 0.5) * 3.9, sh = smooth(0.5, 1.4, abs(a)) * smooth(0.5, 0.15, v) * 0.45;
    q.bones = [[3, 1 - sh - 0.4 * smooth(0.6, 1, v)], [a > 0 ? 7 : 11, sh], [55, 0.4 * smooth(0.6, 1, v)]].filter(b => b[1] > 0.01);
    return q;
  }, 0.003);
  return [
    make(new Group(needle), { h: 0.003, tris: 1500, tris2: 300, hue: 0, name: 'the needle' }),
    make(new Group(crown), { h: 0.003, tris: 1300, tris2: 260, hue: 0, name: 'the crown' }),
    ...webs, mesh,
  ];
};
export const bones = B;
