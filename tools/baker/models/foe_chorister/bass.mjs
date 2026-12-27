// The bass: broad and slow. A great whelk on the arm, and on its back a hump of barnacles big as a sack with five organ pipes growing out of it.
// The game lights the ends of the pipes one by one (glow in chorister.js), so they stand exactly where it reckons them.
import { Group, V, ball, bar, box, clamp, cut, fbm, lerp, limb, noise, ring, rope, smooth } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { lead, shellfish, nacre, barnacle, growth, over } from '../../matter.mjs';
import { B, ROPE, FLESH, LIGHT, LAY } from './frame.mjs';
import { HILT, swell } from './grown.mjs';
const { abs, max, min, sin, cos, atan2, hypot, PI } = Math, TAU = PI * 2;

export const PIPES = [0, 1, 2, 3, 4].map(j => {
  const x = (j - 2) * 0.098, d = V.norm([x * 0.9, 1, -0.3 - 0.1 * abs(x)]), L = [0.44, 0.66, 0.52, 0.8, 0.34][j], root = [x, 1.735, -0.245];
  return { root, d, L, end: V.mad(root, d, L) };
});
export default () => {
  const [x, y] = HILT, Z0 = -0.18, Z1 = 0.626;
  // the whelk: whorls that step down to the point it strikes with
  const whorl = (px, py, pz) => {
    const a = atan2(px - x, py - y), t = (pz - Z0) / (Z1 - Z0), w = t * 5.2 + a / TAU, f = w - Math.floor(w);
    return 0.016 * (1 - t) * (smooth(0, 0.2, f) * smooth(1, 0.5, f) - 0.5) + 0.002 * sin(a * 26) * (1 - t);
  };
  const SHELL = growth(over(shellfish({ kind: 'oyster', c: [0.6, 0.5, 0.38], worn: 0.6, seed: 7 }), {
    look(t) {
      // worn to nacre where it strikes, dark in its grooves
      const k = smooth(0.42, 0.62, t.p[2]) * smooth(-0.2, 0.5, t.edge + t.form);
      t.c = V.lerp(V.mul(t.c, 1 + 0.5 * min(0, t.form)), [0.86, 0.85, 0.84], k * 0.7);
      t.rough = lerp(t.rough, 0.18, k);
    },
  }), { amount: 0.5, weed: 0.7, barnacles: 0.3, crust: 0.4, seed: 5 });
  const whelk = [
    ...swell(53, 0.045, { z: -0.12 }),
    limb([x, y, Z0], [x, y, Z1], [[0, 0.07, 0.07], [0.12, 0.16, 0.155], [0.3, 0.195, 0.185], [0.48, 0.15, 0.145], [0.66, 0.095, 0.092], [0.84, 0.045, 0.045], [1, 0.006, 0.006]], { paint: SHELL, bone: 13, k: 0.004, bump: whorl, amp: 0.02, stiff: true }),
    // the lip, open towards the wrist where the arm goes in
    cut(ball([x + 0.02, y + 0.03, Z0 + 0.02], [0.075, 0.09, 0.1], { paint: nacre({ stained: 0.6 }) }), { k: 0.006, bone: 13 }),
  ];
  // spikes on the shoulder of each whorl, 6 cm long on the widest
  for (let i = 0; i < 16; i++) {
    const t = 0.2 + i * 0.036, a = i * 2.1, z = lerp(Z0, Z1, t), r = lerp(0.19, 0.06, smooth(0.25, 0.8, t)), L = 0.062 * (1 - 0.6 * smooth(0.3, 0.8, t)), d = [sin(a), cos(a), 0];
    whelk.push(bar([x + d[0] * (r - 0.012), y + d[1] * (r - 0.012), z], [x + d[0] * (r + L), y + d[1] * (r + L), z - 0.012], 0.014, 0.003, { paint: SHELL, bone: 13, k: 0.008, stiff: true }));
  }
  // the hump: barnacles on barnacles, carried like a sack
  const CRUST = growth({ c: [0.52, 0.5, 0.44], rough: 0.85, lay: LAY.barnacle, scl: 5, fine: (px, py, pz) => 0.0012 * fbm(px * 60, py * 60, pz * 60, 3, 4) }, { amount: 0.6, barnacles: 0.9, weed: 0.4, crust: 0.6, size: 0.02, seed: 9 });
  const hump = [
    ball([-0.015, 1.52, -0.2], [0.3, 0.26, 0.15], { paint: CRUST, bone: 3, k: 0.03 }),
    ball([-0.2, 1.48, -0.19], [0.17, 0.2, 0.13], { paint: CRUST, bone: 3, k: 0.05 }),
    ball([0.18, 1.56, -0.2], [0.16, 0.2, 0.12], { paint: CRUST, bone: 3, k: 0.05 }),
    ball([0, 1.7, -0.215], [0.24, 0.1, 0.1], { paint: CRUST, bone: 3, k: 0.05 }),
  ];
  for (let i = 0; i < 46; i++) {
    // cones standing on it, each with its crater
    const h = k => noise(i * 1.37 + k, k * 2.1, 3, 11), a = h(1) * PI * 1.1, b = h(2) * 1.1, n = V.norm([sin(a) * cos(b) * 1.4, sin(b), -cos(a) * cos(b) - 0.25]), c = [-0.015 + n[0] * 0.3, 1.53 + n[1] * 0.25, -0.2 + n[2] * 0.15], r = (i < 13 ? 0.042 : 0.024) + 0.014 * h(3);
    hump.push(bar(V.mad(c, n, -0.02), V.mad(c, n, r * 1.1), r * 1.25, r * 0.55, { paint: barnacle({ seed: i, size: r }), bone: 3, k: 0.006 }));
    hump.push(cut(ball(V.mad(c, n, r * 1.15), r * 0.42, { paint: { c: [0.1, 0.09, 0.08], rough: 0.5, lay: LAY.barnacle, scl: 5 } }), { k: 0.003, bone: 3 }));
  }
  // the rope that carries it: across the chest above the opened ribs, and under the arms
  hump.push(rope([[0.2, 1.66, -0.1], [0.15, 1.685, 0.02], [0.05, 1.652, 0.066], [-0.05, 1.652, 0.066], [-0.15, 1.685, 0.02], [-0.2, 1.66, -0.1]], 0.011, { n: 20, paint: ROPE(21, { r: 0.011 }), bone: 3, k: 0.001 }));
  // five pipes of dull tin, dented, with mouths
  const pipes = [];
  PIPES.forEach(({ root, d, L, end }, j) => {
    const r = 0.03 - 0.002 * abs(j - 2), T = lead({ bloom: 0.8, dents: 0.9, wear: 0.7, c: [0.56, 0.58, 0.58], seed: 30 + j }), o = { paint: T, bone: 3, k: 0.0015, stiff: true }, m = V.mad(root, d, 0.13);
    pipes.push(bar(V.mad(root, d, -0.08), root, 0.012, r, o), bar(root, end, r, r * 1.04, o));
    // the open end, lit from inside
    pipes.push(cut(ball(V.mad(end, d, r * 1.5), r * 1.42, { paint: LIGHT }), { k: 0.001, bone: 3 }));
    // the mouth faces the back, where whoever follows it would see it
    pipes.push(cut(box(V.add(m, [0, 0, -r - 0.002]), [r * 0.62, 0.014, 0.012], 0.002, { paint: { ...LIGHT, glow: 0.6 } }), { k: 0.001, bone: 3 }));
    pipes.push(box(V.add(m, [0, 0.02, -r + 0.002]), [r * 0.7, 0.003, 0.006], 0.001, o));
  });
  return [
    make(new Group(whelk), { h: 0.005, tris: 1700, tris2: 340, hue: 0, name: 'the whelk' }),
    make(new Group(hump), { h: 0.006, tris: 2100, tris2: 380, hue: 0, name: 'the hump' }),
    make(new Group(pipes), { h: 0.005, tris: 1100, tris2: 240, hue: 0, name: 'the pipes' }),
  ];
};
export const bones = B;
