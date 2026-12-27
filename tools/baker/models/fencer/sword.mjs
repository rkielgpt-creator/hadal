// His right hand and the sword in it: a cuttlebone ground to an edge, a shell for a guard
import { Group } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { GOLD, LAY, M, PEARL, V, WINE, armS, count, field, lerp3, live, mark, near, part, worn } from './kit.mjs';
import { TAU, ball, bar, clamp, drum, fbm, fist, lerp, limb, noise, rope, smooth, stain } from '../_parts.mjs';
const { sin, cos, abs, max, min, atan2, hypot, sqrt } = Math;

const GRIP = [-0.723, 1.01, 0.024], zed = d => [GRIP[0], GRIP[1], GRIP[2] + d], POINT = 1.05;
const bladeS = (x, y, z) => 22.3 + (z - GRIP[2] - 0.08) / 0.088;
const wide = z => 0.0142 * (1 - 0.32 * smooth(0.1, 0.8, z)) * sqrt(clamp((POINT - z) / 0.13)) + 0.0008, deep = z => 0.0054 * (1 - 0.35 * smooth(0.1, 0.9, z)) * sqrt(clamp((POINT - z) / 0.1)) + 0.0006;
// where a point lies on the blade: [along, across 0..1, chips in the edge 0..1]
const lie = (x, y, z) => {
  const u = z - GRIP[2], h = clamp(abs(y - GRIP[1]) / wide(clamp(u, 0.07, POINT)));
  return [u, h, smooth(0.42, 0.6, noise(z * 46, y > GRIP[1] ? 1 : 7, 2, 11)) * smooth(0.66, 0.9, h) * smooth(0.12, 0.2, u)];
};
const layers = (u, h, x, y, z) => part((u - h * 0.024) * 74 + 0.35 * noise(x * 60, y * 60, z * 40)); // it grew in layers, and they show as arrowheads
const BLADE = {
  c: [0.8, 0.77, 0.7], rough: 0.3, soft: 0.55, lay: LAY.nacre, scl: 3.2, live: bladeS,
  fine: (x, y, z) => {
    const [u, h, chip] = lie(x, y, z), l = layers(u, h, x, y, z), core = smooth(0.62, 0.5, h);
    return core * 0.0007 * (l - 0.5) - 0.0011 * smooth(0.12, 0.02, abs(h - 0.6)) - 0.0012 * chip;
  },
  look: (t, x, y, z) => {
    // chalk in the middle, with the growth of every month in it, then a dark line, then an edge ground until it shines like the inside of a shell
    const [u, h, chip] = lie(x, y, z), l = layers(u, h, x, y, z), core = smooth(0.64, 0.56, h), n = fbm(x * 30, y * 30, z * 9, 3, 7), line = smooth(0.1, 0.0, l) + smooth(0.92, 1, l), hue = part(u * 5.2 + 0.25 * n), a = hue * TAU;
    const pearl = [0.86 + 0.1 * sin(a), 0.85 + 0.08 * sin(a + 2.1), 0.86 + 0.12 * sin(a + 4.2)], chalk = lerp3([0.71, 0.66, 0.56], [0.42, 0.36, 0.28], line * 0.75).map(q => q * (0.88 + 0.3 * n + 0.14 * l));
    t.c = lerp3(pearl, chalk, core);
    t.c = lerp3(t.c, [0.2, 0.15, 0.13], smooth(0.09, 0.02, abs(h - 0.6)) * 0.75);
    t.c = lerp3(t.c, [0.6, 0.55, 0.48], chip);
    // ink that never quite came off, thickest by the hilt
    t.c = lerp3(t.c, [0.07, 0.045, 0.045], smooth(0.12, 0.42, n + 0.3 * smooth(0.3, 0.05, u)) * 0.7 * core);
    t.rough = lerp(lerp(0.13, 0.6, core), 0.7, chip);
  },
};
const HAFT = [GRIP[0], GRIP[1] - 0.012], SHELL = {
  c: [0.68, 0.53, 0.5], rough: 0.3, soft: 0.5, lay: LAY.nacre, scl: 4,
  fine: (x, y, z) => {
    const r = hypot(x - HAFT[0], y - HAFT[1]), a = atan2(x - HAFT[0], HAFT[1] - y);
    return 0.0011 * cos(a * 34) * smooth(0.008, 0.03, r) - 0.0005 * smooth(0.12, 0, abs(part(r * 95) - 0.5));
  },
  look: (t, x, y, z) => {
    // a scallop: ribs, a ring for every year, rose at the hinge and cream at the lip, with spots
    const r = hypot(x - HAFT[0], y - HAFT[1]), a = atan2(x - HAFT[0], HAFT[1] - y), R = r / 0.062, year = 0.8 + 0.3 * part(R * 5.5 + 0.2 * noise(a * 2, 1, 1)), rib = 0.5 + 0.5 * cos(a * 17), spot = smooth(0.25, 0.5, noise(a * 8, R * 11, 2, 6));
    t.c = lerp3(lerp3([0.63, 0.27, 0.27], [0.9, 0.79, 0.68], smooth(0.15, 0.95, R + 0.15 * rib)), [0.5, 0.2, 0.19], spot * 0.55).map(q => q * year * lerp(0.75, 1.05, rib) * lerp(0.6, 1, t.ao));
    t.rough = lerp(0.24, 0.42, spot);
  },
};
const HOLD = { ...M.leather, fine: (x, y, z) => 0.0009 * abs(sin((z + atan2(x - GRIP[0], y - GRIP[1]) * 0.0022) * 620)), look: (t, x, y, z) => {
  // sharkskin, bound with wire
  const w = smooth(0.8, 0.95, sin((z + atan2(x - GRIP[0], y - GRIP[1]) * 0.0022) * 620 + 0.8));
  t.c = lerp3(t.c.map(q => q * (0.8 + 0.7 * smooth(0, 0.5, noise(x * 400, y * 400, z * 400, 3)))), [0.72, 0.52, 0.2], w);
  t.metal = lerp(t.metal, 1, w);
  t.rough = lerp(t.rough, 0.3, w);
} };
export default () => {
  const S = [], skin = live(armS, { more: (x, y, z) => 0.0006 * noise(x * 150, y * 150, z * 150, 5) });
  const list = [
    fist(-1, GRIP, [-0.645, 1.1, 0.01], { bone: 13, paint: skin, r: 0.0118, grip: 0.0145, nails: { c: [0.16, 0.09, 0.08], rough: 0.25, lay: LAY.ivory, scl: 9 } }),
    bar(zed(-0.075), zed(0.06), 0.0135, 0.0125, { paint: HOLD, bone: 13, k: 0.002 }),
    ball(zed(-0.099), 0.0195, { paint: PEARL, bone: 13, k: 0.002 }), drum(zed(-0.078), 0.0155, 0.004, 0.002, { to: [0, 0, 1], paint: GOLD, bone: 13, k: 0.002 }), drum(zed(-0.118), 0.006, 0.003, 0.001, { to: [0, 0, 1], paint: GOLD, bone: 13, k: 0.002 }),
    // four claws hold the pearl
    ...[0, 1, 2, 3].map(i => {
      const a = (i / 4) * TAU + 0.4, d = [sin(a), cos(a), 0];
      return rope([V.mad(zed(-0.08), d, 0.0135), V.mad(zed(-0.094), d, 0.02), V.mad(zed(-0.107), d, 0.0172), V.mad(zed(-0.117), d, 0.006)], [0.0028, 0.0026, 0.0022, 0.0026], { n: 6, k: 0.0015, paint: GOLD, bone: 13 });
    }),
    // a scallop
    field([...zed(0.055), 0.085], (x, y, z) => {
      const X = x - HAFT[0], Y = y - HAFT[1], Z = z - GRIP[2] - 0.062, r = hypot(X, Y), a = atan2(X, -Y), R = 0.062 * (1 - 0.14 * smooth(2.0, 3.0, abs(a))) + 0.0022 * cos(a * 17), bowl = Z + r * r * 6.2 - 0.0012 * cos(a * 17) * smooth(0.012, 0.05, r);
      return max(abs(bowl) - 0.0032, r - R) * 0.72;
    }, { paint: SHELL, bone: 13, k: 0.002 }),
    // quillon, knuckle bow
    rope([V.add(zed(0.05), [0, 0.012, 0]), V.add(zed(0.046), [0, 0.045, 0]), V.add(zed(0.036), [0, 0.062, 0]), V.add(zed(0.024), [0, 0.062, 0])], [0.0058, 0.0048, 0.0052, 0.0066], { n: 7, k: 0.003, paint: GOLD, bone: 13 }),
    rope([V.add(zed(0.05), [0, -0.012, 0]), V.add(zed(0.03), [0.006, -0.048, 0]), V.add(zed(-0.018), [0.008, -0.058, 0]), V.add(zed(-0.062), [0.004, -0.044, 0]), V.add(zed(-0.085), [0, -0.012, 0])], [0.0055, 0.0048, 0.0062, 0.0048, 0.005], { n: 14, k: 0.003, paint: GOLD, bone: 13, bump: (x, y, z) => 0.0009 * sin(z * 900), amp: 0.001 }),
    drum(zed(0.072), 0.0165, 0.01, 0.003, { to: [0, 0, 1], paint: GOLD, bone: 13, k: 0.003 }),
    // the blade stands on edge: wide along y
    field([...zed(0.56), 0.52], (x, y, z) => {
      const u = z - GRIP[2], w = wide(clamp(u, 0.07, POINT)), d = deep(clamp(u, 0.07, POINT)), X = abs(x - GRIP[0]), Y = abs(y - GRIP[1]), rib = 0.0012 * smooth(0.004, 0.001, Y);
      return max((X / d + Y / w - 1) * d * 0.8 - rib, u - POINT, 0.07 - u);
    }, { paint: BLADE, bone: 13, k: 0.0015 }),
    // a knot of ribbon that was a present
    ...[[0.012, -0.05, 0.03], [-0.014, -0.062, 0.02]].map(d => limb(V.add(zed(-0.088), [0, -0.012, 0]), V.add(zed(-0.092), [d[0] * 2, d[1] * 1.7, -d[2]]), [[0, 0.004, 0.003], [0.5, 0.0095, 0.0024], [1, 0.0085, 0.002]], { paint: WINE, k: 0.003, bone: 13 })),
  ];
  return mark(near(make(new Group(list, { k: 0.004 }), { h: 0.0036, tris: 2700, edge: 0.024, hue: 0, tris2: 0, name: 'the hand and the sword', touch: count(S) })), S);
};
export const fine = p => (p[2] > GRIP[2] + 0.075 ? 1.9 : 1.6);
export const mm = 2.6;
