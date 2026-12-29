// Plum velvet breeches, silk stockings and court shoes. The right stocking has come down, and he has not noticed, or hopes you have not
import { Group } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { GOLD, LAY, M, PLUM, SHOE, SILVER, V, count, hide, legS, lerp3, live, mark, near, onto, part, stitch } from './kit.mjs';
import { TAU, ball, bar, box, clamp, fbm, lerp, limb, mix, noise, ring, smooth, stain } from '../_parts.mjs';
const { sin, cos, abs, max, min, atan2, hypot } = Math;

const VELVET = {
  ...PLUM,
  fine: (x, y, z) => {
    // the flap in front, the seams at the sides, ribs where the knees have been bent for years
    const flap = max(abs(x) - 0.066 + 0.09 * max(0, 1.03 - y), 0.945 - y), front = smooth(0.02, 0.05, z), s = abs(atan2(abs(x) - 0.12, z)) - 1.57;
    return (y > 0.93 ? 0.0011 * smooth(0.0012, -0.0012, flap) * front : 0) - 0.0009 * smooth(0.0024, 0.0006, abs(s) * 0.06) * smooth(0.99, 0.95, y);
  },
  look: (t, x, y, z) => {
    PLUM.look(t, x, y, z);
    const flap = max(abs(x) - 0.066 + 0.09 * max(0, 1.03 - y), 0.945 - y), n = fbm(x * 19, y * 19, z * 19, 3, 51), knee = smooth(0.075, 0.0, hypot(y - 0.6, (z - 0.085) * 0.8) + 0.03 * n);
    if (y > 0.93 && z > 0.02) t.c = lerp3(t.c, [0.42, 0.28, 0.16], stitch(flap + 0.005, abs(x) > 0.05 ? y : x, 0.009, 0.0017) * 0.8);
    // the pile has gone from the knees
    t.c = lerp3(t.c, [0.36, 0.2, 0.2], knee * 0.55);
    t.rough = lerp(t.rough, 0.6, knee);
  },
};
function shoe(s) {
  const b = s > 0 ? 16 : 20, f = V.norm([s * 0.01, 0, 0.16]), side = [f[2], 0, -f[0]], F = [side, [0, 1, 0], f], at = (u, y, w = 0) => [s * (0.135 + 0.01 * ((u + 0.04) / 0.16)) + w, y, u];
  const hide_ = { ...SHOE, fine: (x, y, z) => -0.0009 * smooth(0.002, 0.0006, abs(z - 0.098 - 0.4 * (y - 0.05))) + 0.0005 * sin((z + y) * 900) * smooth(0.06, 0.09, z) * smooth(0.125, 0.1, z) };
  return [
    limb(at(-0.075, 0.052), at(0.095, 0.036), [[0, 0.029, 0.033], [0.3, 0.031, 0.038], [0.75, 0.039, 0.03], [1, 0.037, 0.025]], { side, k: 0.02, paint: hide_, bone: b }),
    limb(at(0.09, 0.034), at(0.19, 0.026), [[0, 0.038, 0.025], [0.5, 0.034, 0.021], [1, 0.018, 0.014]], { side, k: 0.02, paint: hide_, bone: b + 1 }),
    limb(at(-0.045, 0.075), at(-0.03, 0.12), [[0, 0.033, 0.04], [1, 0.034, 0.038]], { side, k: 0.02, paint: hide_, bone: b }),
    // sole, and the red heel of somebody who has been presented at court
    box(at(0.105, 0.0075), [0.034, 0.0075, 0.055], 0.006, { F, k: 0.004, paint: M.leather, bone: b + 1 }), box(at(0.02, 0.014), [0.024, 0.007, 0.05], 0.006, { F: [side, V.norm([0, 1, 0.16]), V.norm([f[0], -0.16, f[2]])], k: 0.004, paint: M.leather, bone: b }),
    limb(at(-0.07, 0.034), at(-0.068, 0.002), [[0, 0.03, 0.03], [0.5, 0.023, 0.022], [1, 0.024, 0.024]], { k: 0.003, paint: { c: [0.55, 0.06, 0.05], rough: 0.32, lay: LAY.leather, scl: 8, tone: stain(0.6, 20, 3), look: (t, x, y, z) => {
      t.c = lerp3(t.c, [0.2, 0.14, 0.1], smooth(0.1, 0.5, t.edge + 0.5 * noise(x * 90, y * 90, z * 90, 3)) * 0.8);
    } }, bone: b }),
    // the tongue, and a buckle set with paste
    limb(at(0.012, 0.075), at(-0.012, 0.15), [[0, 0.029, 0.008], [0.7, 0.034, 0.006], [1, 0.028, 0.005]], { side, k: 0.006, paint: hide_, bone: b }),
    ...[-1, 1].map(q => bar(at(0.024 + q * 0.018, 0.0775 - q * 0.0095, -0.026), at(0.024 + q * 0.018, 0.0775 - q * 0.0095, 0.026), 0.0064, 0.0064, { k: 0.002, paint: SILVER, bone: b, bump: (x, y, z) => 0.0016 * abs(sin(x * 420)), amp: 0.002 })),
    ...[-1, 1].map(q => bar(at(0.042, 0.068, q * 0.026), at(0.006, 0.087, q * 0.026), 0.0064, 0.0064, { k: 0.002, paint: SILVER, bone: b, bump: (x, y, z) => 0.0016 * abs(sin(z * 420)), amp: 0.002 })),
    bar(at(0.026, 0.0765, -0.022), at(0.026, 0.0765, 0.022), 0.0026, 0.0026, { k: 0.001, paint: SILVER, bone: b }),
  ];
}
// holes in the good stocking: [which way (0 front, + outside), height, half width, half height]
const HOLES = [[0.55, 0.405, 0.02, 0.029], [-1.5, 0.3, 0.014, 0.02], [2.3, 0.33, 0.022, 0.017], [0.1, 0.17, 0.01, 0.013]];
function leg(s) {
  const b = s > 0 ? 14 : 18, way = (x, z) => atan2(s * (x - s * 0.13), z + 0.01), off = (x, y, z, [a, h]) => [atan2(sin(way(x, z) - a), cos(way(x, z) - a)) * 0.043, y - h];
  // → how far from the edge of a hole, in its own size, and where the ladder runs
  const hole = (x, y, z) => {
    let d = 9, l = 0;
    for (const q of HOLES) {
      const [u, v] = off(x, y, z, q);
      d = min(d, hypot(u / q[2], v / q[3]) - 1);
      l = max(l, smooth(0.0075, 0.0055, abs(u + 0.002 * sin(v * 60))) * smooth(-0.13, -0.09, v) * smooth(0, -0.01, v));
    }
    return [d + 0.5 * fbm(x * 55, y * 55, z * 55, 3, 17), l];
  };
  const hose = {
    c: [0.94, 0.89, 0.79], rough: 0.5, soft: 0.3, lay: LAY.cloth, scl: 20, tone: stain(0.34, 11, 4),
    fine: (x, y, z) => {
      const [d, l] = s > 0 ? hole(x, y, z) : [9, 0];
      return -0.0015 * smooth(0.05, -0.05, d) + 0.0009 * smooth(0.22, 0.05, abs(d - 0.06)) - 0.0004 * l + 0.0004 * sin(way(x, z) * 46);
    },
    look: (t, x, y, z) => {
      // silk, a clock embroidered up the ankle, a hole or two with him behind it, and the ladders that run from them
      const a = way(x, z) - 1.57, v = (y - 0.12) / 0.2, n = fbm(x * 26, y * 26, z * 26, 3, 41), [d, l] = s > 0 ? hole(x, y, z) : [9, 0], h = smooth(0.05, -0.05, d);
      const clock = v > 0 && v < 1 ? max(smooth(0.055, 0.025, abs(abs(a) - 0.24 * (1 - v) * (0.72 + 0.28 * cos(v * 25)))), smooth(0.14, 0.09, hypot(a, (part(v * 5) - 0.5) * 0.42))) : 0;
      t.c = lerp3(t.c.map(q => q * (0.86 + 0.3 * n)), [0.62, 0.42, 0.14], clock * 0.9);
      t.c = lerp3(t.c, [0.45, 0.41, 0.27], smooth(0.3, 0.05, y + 0.12 * n) * 0.45);
      const bare = max(h * (1 - 0.75 * smooth(0.2, 0.1, abs(part(way(x, z) * 11 + 0.8 * n) - 0.5)) * smooth(-0.75, -0.1, d)), l * 0.7 * smooth(0.24, 0.32, abs(part(y / 0.0058) - 0.5)));
      if (bare > 0.01) {
        const q = hide(legS(x, y, z), x, y, z);
        t.c = lerp3(t.c, q.c.map(k => k * 0.8), bare);
        t.rough = lerp(t.rough, q.rough, bare);
      }
    },
  }, down = (x, y, z) => {
    // a stocking that has come down lies in folds that run into one another
    const a = atan2(x + 0.133, z + 0.02), p = y * 66 + 1.1 * sin(a + 0.7) + 0.8 * sin(2 * a - y * 26) + 2.6 * noise(x * 12, y * 10, z * 12, 4), q = y * 104 - 1.5 * sin(a - 1) + 2.8 * noise(x * 15, y * 13, z * 15, 9);
    return 0.0074 * (abs(sin(p)) ** 0.8 - 0.55) * (0.55 + 0.6 * noise(x * 9 + 3, y * 9, z * 9, 6)) + 0.0032 * (abs(sin(q)) - 0.6);
  }, crease = (x, y, z) => 0.0036 * sin(y * 74 + 34 * abs(x) + 4 * noise(x * 9, y * 7, z * 9, 3)) * smooth(0.82, 0.92, y) * smooth(1.04, 0.97, y) + 0.004 * sin(y * 105 + 4 * noise(x * 16, y * 8, z * 16, 3)) * smooth(0.76, 0.6, y) + 0.005 * noise(x * 11, y * 7, z * 11, 6);
  const thigh = limb([s * 0.077, 1.05, -0.004], [s * 0.125, 0.555, 0.03], [[0, 0.069, 0.08], [0.2, 0.074, 0.085], [0.4, 0.075, 0.085], [0.8, 0.062, 0.069], [0.95, 0.056, 0.062], [1, 0.049, 0.054]], { k: 0.03, paint: VELVET, bone: [[1, -0.02], [b, 0.15], [b, 0.8], [b + 1, 1.12]], bump: crease, amp: 0.012 });
  const band = limb([s * 0.126, 0.548, 0.028], [s * 0.127, 0.514, 0.024], [[0, 0.054, 0.059], [1, 0.053, 0.057]], { k: 0.003, paint: mix(PLUM, { c: [0.12, 0.034, 0.06] }), bone: b + 1 }), beside = (S, y, z, sink) => onto(S, [s * 0.126, y, z], [s, 0, 0], sink);
  return [
    thigh,
    // gathered under the knee into a band with a buckle, and three buttons up the seam
    band,
    ...[[0.024, 0, 0.0125], [0.047, 0, 0.0125], [0.0355, 0.0125, 0], [0.0355, -0.0125, 0]].map(([z, y, l]) => bar(beside(band, 0.531 + y - l, z + 0.004 - (l ? 0 : 0.0125), 0), beside(band, 0.531 + y + l, z + 0.004 + (l ? 0 : 0.0125), 0), 0.0032, 0.0032, { k: 0.001, paint: SILVER, bone: b + 1 })),
    ...[0.575, 0.605, 0.635].map((y, i) => ball(beside(thigh, y, 0.02 - 0.003 * i, 0), [0.005, 0.0085, 0.0085], { k: 0.0015, paint: GOLD, bone: b + (i ? 0 : 1) })),
    // two of the buttons that hold the flap
    ball([s * 0.052, 1.0, 0.093], [0.0085, 0.0085, 0.005], { k: 0.0015, paint: GOLD, bone: 1 }),
    s > 0
      ? limb([0.125, 0.53, 0.028], [0.135, 0.1, -0.036], [[0, 0.047, 0.05], [0.3, 0.05, 0.059], [0.75, 0.033, 0.036], [1, 0.03, 0.036]], { k: 0.003, paint: hose, bone: b + 1, bump: (x, y, z) => 0.0018 * sin(y * 150 + 3 * noise(x * 20, y * 9, z * 20)) * smooth(0.25, 0.12, y), amp: 0.004 })
      : [
          limb([-0.125, 0.53, 0.028], [-0.135, 0.1, -0.036], [[0, 0.046, 0.049], [0.3, 0.048, 0.057], [0.75, 0.031, 0.034], [1, 0.027, 0.033]], { k: 0.003, paint: live(legS), bone: b + 1, bump: (x, y, z) => 0.0014 * sin(atan2(x + 0.13, z) * 4 + y * 14) * smooth(0.2, 0.34, y), amp: 0.003 }),
          limb([-0.1302, 0.315, -0.004], [-0.135, 0.1, -0.036], [[0, 0.0475, 0.054], [0.3, 0.045, 0.05], [0.62, 0.041, 0.045], [1, 0.034, 0.04]], { k: 0.002, paint: hose, bone: b + 1, bump: down, amp: 0.011 }),
          ring([-0.1302, 0.316, -0.004], 0.0455, 0.0068, { k: 0.003, paint: hose, bone: b + 1 }),
        ],
    shoe(s),
  ];
}
export default () => {
  const S = [], list = [
    limb([0, 1.075, 0], [0, 1.0, -0.004], [[0, 0.108, 0.086], [0.5, 0.116, 0.094], [1, 0.112, 0.094]], { paint: VELVET, bone: 1, k: 0.02, bump: (x, y, z) => 0.0035 * noise(x * 14, y * 11, z * 14, 6), amp: 0.004 }),
    leg(1), leg(-1),
  ];
  return mark(near(make(new Group(list, { k: 0.006 }), { h: 0.005, tris: 3300, edge: 0.034, hue: 0, tris2: 0, name: 'the legs', touch: count(S) })), S);
};
export const fine = (p, n) => (p[1] > 0.95 ? 0.6 : p[1] < 0.35 ? 1.1 : 0.85);
export const mm = 2.6;
