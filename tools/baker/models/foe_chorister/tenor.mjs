// The tenor: the right arm grown into the bill of a sawfish and a swordfish in one, a halo that was the lid of a cask, two horns at the brow.
import { Group, V, ball, bar, box, clamp, cut, drum, fbm, lerp, limb, noise, ring, rope, smooth } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { ivory, horn, wood, gilt, iron, over } from '../../matter.mjs';
import { B, ROPE, FLESH, LAY } from './frame.mjs';
import { HILT, swell } from './grown.mjs';
const { abs, max, min, sin, cos, PI } = Math;

const TIP = 1.15;
export default () => {
  const IV = over(ivory({ age: 0.7, cracks: 0.6, seed: 5 }), {
    // growth lines across it, and the edge worn pale
    fine: (x, y, z) => 0.0005 * sin(z * 520 + 3 * noise(x * 30, y * 30, z * 6, 2)),
    look(t) { t.c = V.mul(t.c, 1 - 0.3 * smooth(0.2, 0.9, sin(t.p[2] * 95 + 2 * noise(t.p[0] * 20, 1, t.p[2] * 9, 4))) * smooth(0.5, 0, t.edge)); },
  });
  const [x, y, z0] = HILT, bill = [
    ...swell(51, 0.034),
    // the bill: broad and flat where the hand was, a sword at the end
    limb([x, y, z0 + 0.02], [x, y, TIP], [[0, 0.036, 0.024], [0.08, 0.055, 0.017], [0.5, 0.036, 0.011], [0.86, 0.02, 0.007], [1, 0.003, 0.003]], { side: [1, 0, 0], paint: IV, bone: 13, k: 0.004, stiff: true }),
    // a ridge down the middle of it
    limb([x, y + 0.008, z0 + 0.05], [x, y + 0.002, TIP - 0.08], [[0, 0.012, 0.012], [1, 0.004, 0.005]], { paint: IV, bone: 13, k: 0.006, stiff: true }),
  ];
  // teeth set in sockets down both sides, some broken
  for (let i = 0; i < 17; i++) for (const s of [1, -1]) {
    const t = 0.1 + i * 0.047, z = lerp(z0 + 0.02, TIP, t), w = lerp(0.055, 0.02, smooth(0.08, 0.86, t)) - 0.002, q = noise(i * 1.9, s * 2.7, 3, 6), L = q < -0.35 ? 0.007 : 0.024 + 0.008 * q;
    bill.push(ball([x + s * w, y, z], [0.0075, 0.006, 0.0085], { paint: FLESH(7, { c: [0.45, 0.26, 0.2] }), bone: 13, k: 0.003, stiff: true }));
    bill.push(bar([x + s * (w - 0.002), y, z], [x + s * (w + L), y - 0.002, z + 0.006], 0.0052, q < -0.35 ? 0.004 : 0.0012, { paint: ivory({ age: 0.9, seed: 9 + i }), bone: 13, k: 0.0012, stiff: true }));
  }
  // the halo: the lid of a cask, gilded once, two hoops, a split; tied to the back with cord
  const c = [0.02, 1.6, -0.25], to = V.norm([0, 0.12, -1]), OAK = wood({ kind: 'oak', worm: 0.5, checks: 0.7, green: 0.3, seed: 8 }), GILT = gilt({ worn: 0.6, over: OAK, seed: 4 }), HOOP = iron({ rust: 0.7, seed: 3 });
  // rays painted on it in oxblood, as round the head of a saint, and a ring of letters nobody can read now
  const ax = [1, 0, 0], ay = V.cross(to, ax), GOLD = over(GILT, { look(t) {
    const u = V.sub(t.p, c), px = V.dot(u, ax), py = V.dot(u, ay), r = Math.hypot(px, py), a = Math.atan2(py, px);
    const ray = smooth(0.25, 0.5, sin(a * 14)) * smooth(0.045, 0.055, r) * smooth(0.112, 0.104, r), ring = smooth(0.004, 0.0025, abs(r - 0.04)) + smooth(0.02, 0.012, abs(r - 0.137)) * smooth(-0.2, 0.3, sin(a * 37 + 3 * noise(a * 9, 1, 2, 3)));
    const k = clamp(ray + ring) * smooth(-0.5, 0.2, noise(t.p[0] * 40, t.p[1] * 40, 3, 5) + 0.6);
    t.c = V.lerp(t.c, [0.2, 0.05, 0.045], k * 0.85);
    t.metal = lerp(t.metal, 0, k);
    t.rough = lerp(t.rough, 0.7, k);
  } });
  const halo = [
    drum(c, 0.16, 0.009, 0.002, { to, paint: GOLD, bone: 3, k: 0.001, stiff: true }),
    ring(c, 0.158, 0.007, { to, paint: HOOP, bone: 3, k: 0.001, stiff: true }),
    ring(V.mad(c, to, -0.004), 0.118, 0.004, { to, paint: HOOP, bone: 3, k: 0.001, stiff: true }),
    cut(box(V.add(c, [0.045, 0.02, 0]), [0.0028, 0.17, 0.03], 0.001, { paint: OAK }), { k: 0.001, bone: 3 }),
    ...[1, -1].map(s => rope([V.add(c, [s * 0.1, 0.07, 0.01]), [s * 0.13, 1.62, -0.12], [s * 0.17, 1.6, -0.02], [s * 0.15, 1.58, 0.05]], 0.0045, { n: 10, paint: ROPE(11, { r: 0.0045 }), bone: 3, k: 0.001 })),
  ];
  // two horns of ivory at the brow
  const HORN = horn({ tip: 0.7, seed: 6, c: [0.74, 0.68, 0.52] }), horns = [1, -1].flatMap(s => [
    rope([[s * 0.082, 1.995, 0.045], [s * 0.098, 2.045, 0.06], [s * 0.108, 2.1, 0.066], [s * 0.1, 2.142, 0.058]], [0.016, 0.0125, 0.008, 0.0025], { n: 12, paint: HORN, bone: 5, k: 0.002, stiff: true }),
    ring([s * 0.083, 2.0, 0.046], 0.0155, 0.005, { to: [s * 0.3, 1, 0.3], paint: FLESH(3, { c: [0.5, 0.3, 0.3] }), bone: 5, k: 0.004 }),
  ]);
  return [
    make(new Group(bill), { h: 0.0035, tris: 1700, tris2: 340, hue: 0, name: 'the bill' }),
    make(new Group(halo), { h: 0.004, tris: 800, tris2: 160, hue: 0, name: 'the halo' }),
    make(new Group(horns), { h: 0.003, tris: 500, tris2: 100, hue: 0, name: 'the horns' }),
  ];
};
export const bones = B;
