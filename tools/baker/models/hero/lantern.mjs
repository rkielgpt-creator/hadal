// The lantern: a cage of brass with six sides and a roof like a chapel's, far older than the man who carries it. What burns in it is alive.
// Its corners stand on ±Z and the ring in the plane of YZ; the light floats .176 below the origin. Whatever stands between the posts is cut out of that light and
// thrown on the walls, so the openings stay open: of the glass there is only what the frames have held on to.
import { Group, V, TAU, ball, bar, box, clamp, cut, drum, field, hash, lathe, lerp, limb, noise, ring, rope, smooth } from '../../sdf.mjs';
import { make, sheet, join } from '../../mesh.mjs';
import { CREST, within } from './fluke.mjs';
import { brass, copper, f3, hemp, leather, n3, over, shelter } from '../../matter.mjs';
const { abs, max, min, sin, cos, sqrt, floor, hypot } = Math;

export const mm = 0.8, fine = 1.3;
const S3 = sqrt(3) / 2, corner = (k, r, y) => [sin((k * TAU) / 6) * r, y, cos((k * TAU) / 6) * r];
// how far out a point lies, as a hexagon counts: the distance of its nearest side
const six = (x, z) => max(abs(x), abs(0.5 * x + S3 * z), abs(0.5 * x - S3 * z));
// which side it lies on, and how far along that side: metres from the middle
const side = (x, z) => {
  const k = floor(((Math.atan2(x, z) / TAU + 1) % 1) * 6), a = ((k + 0.5) * TAU) / 6;
  return [k, x * cos(a) - z * sin(a)];
};
// a shape with six sides from its section [[distance of the side, height], ...]: a closed outline, or a wall `t` thick along an open one
const turned = (line, t, o) => {
  const n = line.length, R = max(...line.map(l => hypot(l[0] / S3, l[1]))) + (t || 0);
  return field([0, 0, 0, R], (x, y, z) => {
    const r = six(x, z);
    let d = 1, s = 1;
    for (let i = t ? 1 : 0, j = t ? 0 : n - 1; i < n; j = i++) {
      const [ax, ay] = line[i], [bx, by] = line[j], ex = bx - ax, ey = by - ay, wx = r - ax, wy = y - ay, u = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey));
      d = min(d, (wx - ex * u) ** 2 + (wy - ey * u) ** 2);
      if (ay > y !== by > y && r < (ex * (y - ay)) / ey + ax) s = -s;
    }
    return t ? sqrt(d) - t : s * sqrt(d);
  }, o);
};

// where somebody dropped it, sat on it, or put it down in a hurry: [x, y, z, how wide, how deep]
const DENTS = [[0.046, -0.094, 0.018, 0.028, 0.0115], [-0.03, -0.094, 0.043, 0.021, 0.0065], [-0.046, -0.256, 0.026, 0.021, 0.006], [0.03, -0.253, -0.047, 0.016, 0.0045]];
const dent = (x, y, z) => {
  let h = 0;
  for (const [a, b, c, w, d] of DENTS) h += d * smooth(w, 0, hypot(x - a, y - b, z - c));
  return h + 0.0007 * noise(x * 60, y * 60, z * 60, 2);
};

// ───── matter
const OLD = brass({ polish: 0.4, brown: 0.7, green: 0.46, wear: 0.8, dents: 0.55, grime: 0.7, seed: 31 });
// what a flame before this one, and a hundred lamps' worth of oil, left on the inside; salt where the spray dries
const LIVED = over(OLD, { look(t, x, y, z) {
  const b = f3(x * 40, y * 40, z * 40, 5), g = n3(x * 420, y * 420, z * 420, 6), r = six(x, z), up = t.n[1], inner = -(t.n[0] * x + t.n[2] * z) / (hypot(x, z) + 1e-5);
  const s = clamp(smooth(-0.13, -0.09, y + b * 0.02) * smooth(0.1, 0.6, inner * 0.9 - up * 0.7 + b * 0.3) + 0.6 * smooth(0.016, 0.009, hypot(six(x, z) - 0.03, y + 0.076) + b * 0.004) * smooth(-0.09, -0.06, y));
  t.c = V.lerp(t.c, [0.045, 0.04, 0.036], s * 0.94);
  t.rough = lerp(t.rough, 0.95, s);
  t.metal *= 1 - s;
  const w = smooth(0.12, 0.42, b + 0.28 * g + 0.45 * smooth(-0.225, -0.275, y) + 0.3 * smooth(0.4, 0.95, up) * smooth(-0.11, -0.1, y) - 0.34) * (1 - s);
  t.c = V.lerp(t.c, V.mul([0.62, 0.63, 0.57], 1 + 0.15 * g), w * 0.72);
  t.rough = lerp(t.rough, 0.92, w);
  t.metal *= 1 - w * 0.85;
} });
// the roof is laid with scales, each one struck with the same punch, and a rim is raised round each smoke hole
const HOLE = [0.0325, -0.0845], tile = (x, y, z) => {
  const [k, s] = side(x, z), r = six(x, z), v = (r - 0.016) / 0.0072, j = floor(v), f = v - j, u = s / 0.0092 + (j & 1) * 0.5, q = u - floor(u) - 0.5;
  // a scale hangs over the next one: round below, its edge the highest place
  const e = f - 0.42 - 0.5 * sqrt(max(0, 1 - (q * 2) ** 2));
  return [e > 0 ? 0 : 1, e, q, hypot(s, (r - HOLE[0]) * 1.35), k * 31 + j * 7 + floor(u)];
};
const ROOF = over(LIVED, {
  fine(x, y, z) {
    if (y > -0.054) return 0;
    const [, e, q, h] = tile(x, y, z), rim = smooth(0.0024, 0.0008, abs(h - 0.0094));
    if (h < 0.0118) return 0.0011 * rim;
    const under = e > 0 ? e : 1 + e;
    return 0.0011 * smooth(0, 0.75, under < 0.5 ? 0 : (under - 0.5) * 2) - 0.0007 * smooth(0.09, 0, abs(e)) + 0.0002 * smooth(0.07, 0.02, abs(q));
  },
  look(t, x, y, z) {
    if (y > -0.054) return;
    const [, e, , h, id] = tile(x, y, z);
    if (h < 0.0118) return;
    const k = smooth(0.13, 0, abs(e)), a = hash(id, 3, 0, 1);
    t.c = V.mul(t.c, (1 - 0.55 * k) * lerp(0.84, 1.12, a));
    t.rough = lerp(t.rough, 0.7, k * 0.6);
  },
});
// round the foot runs the sea of the order, four waves to a side, struck up from behind: bright, on a ground that nobody can reach to clean
const L = 0.0525 / S3, TALL = 0.0165, WAVES = CREST.map(([u, v]) => [(u * L) / 4, (v + 0.06) * TALL * 1.36]), BAND = [-0.2628, -0.2458];
const band = (x, y, z) => {
  if (y < BAND[0] || y > BAND[1] || six(x, z) < 0.047) return null;
  const [k, s] = side(x, z), u = (s + L / 2 + (k & 1) * 0.002) / (L / 4);
  return max(within(WAVES, ((u - floor(u) - 0.5) * L) / 4, y - BAND[0]), 0.0011 - min(y - BAND[0], BAND[1] - y) * 1);
};
const FOOT = over(LIVED, {
  fine(x, y, z) {
    const d = band(x, y, z);
    return d === null ? 0 : 0.0012 * smooth(-0.0006, 0.0008, d) - 0.0006;
  },
  look(t, x, y, z) {
    const d = band(x, y, z);
    if (d === null) return;
    const e = smooth(0.0002, -0.0008, d), b = f3(x * 70, y * 70, z * 70, 8), k = smooth(0.0004, 0.0014, d) * smooth(-0.25, 0.2, b + 0.1);
    t.c = V.lerp(V.lerp(t.c, [0.86, 0.7, 0.42], k * 0.55), [0.055, 0.045, 0.034], e * 0.9);
    t.metal = lerp(t.metal, 1, k * 0.7) * (1 - e * 0.85);
    t.rough = lerp(lerp(t.rough, 0.27, k * 0.7), 0.88, e);
  },
});
// posts drawn square and twisted while they were hot
const TWIST = (own, k = own()) => 0.5 + 0.5 * cos(2 * k[0] + (k[1] * TAU) / 0.0125), POST = over(LIVED, {
  fine: (x, y, z, own) => 0.0011 * sqrt(TWIST(own)),
  look(t, x, y, z, own) {
    const k = smooth(0.3, 0.02, TWIST(own));
    t.c = V.lerp(t.c, [0.09, 0.075, 0.045], k * 0.7);
    t.rough = lerp(t.rough, 0.8, k * 0.7);
  },
});
const WORN = over(brass({ polish: 0.7, brown: 0.3, green: 0.12, wear: 1, dents: 0.4, grime: 0.4, seed: 33 }), {}), WIRE = copper({ polish: 0.35, green: 0.4, wear: 0.4, seed: 34 });
const HIDE = leather({ kind: 'belt', wear: 0.7, cracks: 0.6, salt: 0.3, grime: 0.6, seed: 35, c: [0.2, 0.12, 0.085] }), CORD = hemp({ r: 0.0018, tar: 0.45, salt: 0.3, seed: 36, c: [0.42, 0.33, 0.23] });
// the hide goes round the ring in a strip, the side toward the palm is polished by it
const WRAP = over(HIDE, {
  fine(x, y, z, own) {
    const q = own(), f = q[1] / 0.0082 + q[0] / TAU;
    return 0.0009 * (f - floor(f)) - 0.0007 * smooth(0.1, 0, f - floor(f));
  },
  look(t, x, y, z, own) {
    const q = own(), f = q[1] / 0.0082 + q[0] / TAU, e = f - floor(f);
    t.c = V.mul(t.c, 1 - 0.6 * smooth(0.16, 0, e));
    t.c = V.lerp(t.c, [0.4, 0.27, 0.18], 0.4 * smooth(0.1, 0.8, t.n[1]) * smooth(0.2, 0.6, e));
  },
});

// ───── what is left of the panes: [side, from, to, up from below (true) or down from above, heights along it]
const PANES = [
  [0, -1, 1, 1, [0.3, 0.21, 0.1, 0.13, 0.05, 0.03, 0.09, 0.15]], [0, -1, -0.3, 0, [0.26, 0.1, 0.05, 0]],
  [1, 0.2, 1, 1, [0, 0.05, 0.12, 0.26]], [1, -1, 1, 0, [0.12, 0.06, 0.02, 0.03, 0.07, 0.17]],
  [2, -1, 1, 1, [0.42, 0.33, 0.21, 0.24, 0.12, 0.07, 0.05, 0.03]],
  [3, -1, -0.5, 1, [0.17, 0.06, 0]], [3, 0.35, 1, 0, [0, 0.07, 0.24]],
  [4, -1, 1, 1, [0.08, 0.13, 0.07, 0.09, 0.19, 0.31]], [4, -1, -0.4, 0, [0.36, 0.14, 0]],
  [5, 0.3, 1, 1, [0, 0.09, 0.22]], [5, -1, 0.1, 0, [0.19, 0.12, 0.07, 0]],
];
const pane = ([k, s0, s1, up, H], i) => {
  const n = H.length - 1, a = ((k + 0.5) * TAU) / 6, out = [sin(a), 0, cos(a)], t = [cos(a), 0, -sin(a)], y0 = up ? -0.2385 : -0.1095, Y = (up ? 1 : -1) * 0.128;
  const h = u => {
    const q = clamp(u) * n, j = min(floor(q), n - 1);
    return lerp(H[j], H[j + 1], q - j);
  }, at = (u, v) => V.add(V.add(V.mul(t, lerp(s0, s1, u) * 0.0272), V.mul(out, 0.0488 - 0.0012 * v * hash(i, k, 0, 1))), [0, y0 + Y * h(u) * v, 0]);
  return sheet(n, 1, up ? at : (u, v) => at(1 - u, v), (u, v) => {
    const w = up ? u : 1 - u, p = at(w, v), b = f3(p[0] * 60, p[1] * 60, p[2] * 60, 60), g = n3(p[0] * 500, p[1] * 500, p[2] * 500, 61), rim = smooth(0.0024, 0.0005, (1 - v) * h(w) * 0.128), s = clamp(smooth(0.03, 0, v * h(w) * 0.128 + 0.012 * b) * 1.1 + 0.4 * smooth(0.2, 0.5, b + 0.2 * g));
    // it is drawn as thick as brass, so what the eye would see through it is painted on it: honey from the light behind, green where it is thick, smoke and salt
    // where it is held, and white along the break
    const c = V.lerp(V.lerp([0.62, 0.6, 0.33], [0.34, 0.46, 0.3], clamp(0.5 + b * 1.3)), [0.13, 0.115, 0.07], s * 0.92);
    return { c: V.lerp(c, [0.86, 0.97, 0.84], rim * 0.9), rough: lerp(lerp(0.07, 0.6, s), 0.25, rim), metal: 0, soft: 0.8, glow: lerp(0.05, 0.42, smooth(0, 1, v)), ao: 1, lay: 16, scl: 5, h: 0.0004 * n3(p[0] * 90, p[1] * 60, p[2] * 90, 62) };
  }, 0.0013);
};

export default function () {
  const o = { paint: LIVED, k: 0.002 }, bent = { bump: (x, y, z) => dent(x, y, z), amp: 0.0125 };
  const list = [
    // the roof: a wall that swings out to the eaves, a hoop under it, a rib on every edge that ends in a curl
    turned([[0.0145, -0.0475], [0.0175, -0.0575], [0.0235, -0.0705], [0.0325, -0.0845], [0.0435, -0.096], [0.0555, -0.1035]], 0.0021, { paint: ROOF, k: 0.0015, ...bent }),
    turned([[0.0555, -0.1035], [0.0555, -0.1085]], 0.0026, { ...o, ...bent }),
    turned([[0.0505, -0.107], [0.0505, -0.1115]], 0.0024, o),
    ...[0, 1, 2, 3, 4, 5].map(k => rope([[0.0175, -0.05], [0.0235, -0.0635], [0.0335, -0.079], [0.0465, -0.0925], [0.059, -0.1005], [0.0632, -0.0985], [0.0618, -0.0945]].map(([r, y]) => corner(k, r, y)), [0.0028, 0.0026, 0.0025, 0.0025, 0.0026, 0.0026, 0.0031], { n: 10, ...o, ...(k === 1 ? { bump: (x, y, z) => dent(x, y, z) * 0.9, amp: 0.011 } : {}) })),
    // neck and swivel
    lathe([0, 0, 0], [[0.0145, -0.05], [0.0165, -0.046], [0.0125, -0.0425], [0.0105, -0.0385], [0.0125, -0.0355], [0.006, -0.0325]], 0.0028, { paint: WORN, k: 0.0015 }),
    bar([0, -0.05, 0], [0, -0.034, 0], 0.011, 0.0085, { paint: WORN, k: 0.0015 }),
    // the ring, eaten thin where it has hung for years, and the hide on it
    rope(Array.from({ length: 17 }, (_, i) => [0, -0.0025 - 0.0305 * cos((i / 16) * TAU), 0.0278 * sin((i / 16) * TAU)]), [0.0046, 0.0044, 0.0043, 0.0042, 0.0042, 0.0042, 0.0043, 0.0044, 0.0046], { n: 26, paint: WORN, k: 0.002 }),
    rope(Array.from({ length: 9 }, (_, i) => {
      const a = lerp(0.29, 0.73, i / 8) * TAU;
      return [0, -0.0025 - 0.0305 * cos(a), 0.0278 * sin(a)];
    }), [0.0052, 0.0061, 0.0062, 0.006, 0.0062, 0.0061, 0.0053], { n: 16, paint: WRAP, k: 0.0006 }),
    // posts, one of them bent, with a knot where the rail meets them
    ...[0, 1, 2, 3, 4, 5].flatMap(k => {
      const P = [[0.0575, -0.108], [0.0575 - (k === 4 ? 0.0035 : 0), -0.145], [0.0575 + (k === 1 ? 0.0012 : 0), -0.1765], [0.0575 + (k === 4 ? 0.002 : 0), -0.21], [0.0575, -0.241]].map(([r, y]) => corner(k, r, y));
      return [rope(P, [0.0032, 0.0031, 0.0031, 0.0031, 0.0032], { n: 7, ...o, paint: POST }), ball(corner(k, 0.0576, -0.1765), [0.0052, 0.0045, 0.0052], o), ball(corner(k, 0.0572, -0.1145), [0.0049, 0.0032, 0.0049], o), ball(corner(k, 0.0572, -0.2345), [0.0049, 0.0032, 0.0049], o)];
    }),
    // the rail: whole on four sides, torn off on one, and on one mended with wire
    ...[0, 2, 4, 5].map(k => bar(corner(k, 0.0576, -0.1765), corner(k + 1, 0.0576, -0.1765), 0.0024, 0.0024, o)),
    rope([corner(1, 0.0576, -0.1765), V.add(V.lerp(corner(1, 0.0576, -0.1765), corner(2, 0.0576, -0.1765), 0.2), [0.001, -0.0005, 0]), V.add(V.lerp(corner(1, 0.0576, -0.1765), corner(2, 0.0576, -0.1765), 0.36), [0.0055, -0.006, 0])], [0.0024, 0.0023, 0.0017], { n: 4, ...o }),
    rope([corner(2, 0.0576, -0.1765), V.add(V.lerp(corner(2, 0.0576, -0.1765), corner(1, 0.0576, -0.1765), 0.16), [0.002, 0.0015, 0])], [0.0024, 0.0016], { n: 2, ...o }),
    ...[0, 1, 2].map(i => rope([corner(3, 0.0588, -0.1765), V.add(V.lerp(corner(3, 0.0576, -0.1765), corner(4, 0.0576, -0.1765), 0.33), [0.0015 * sin(i * 2), 0.0021 * cos(i * 2.1), 0.0015 * cos(i * 2)]), V.add(V.lerp(corner(3, 0.0576, -0.1765), corner(4, 0.0576, -0.1765), 0.66), [-0.0015 * sin(i * 2), -0.002 * cos(i * 2.1), -0.001 * cos(i * 2)]), corner(4, 0.0588, -0.1765)], 0.0014, { n: 7, paint: WIRE, k: 0.0006 })),
    ...[3, 4].map(k => ring(corner(k, 0.0576, -0.1715), 0.0046, 0.0015, { paint: WIRE, k: 0.0006 })),
    // the foot: a tray with a rim, the band with the sea on it, six feet and a drop
    turned([[0, -0.2425], [0.0455, -0.2425], [0.0485, -0.2375], [0.0535, -0.2375], [0.0552, -0.2405], [0.0545, -0.244], [0.052, -0.2458], [0.052, -0.2625], [0.0548, -0.2645], [0.0548, -0.268], [0.05, -0.2725], [0.041, -0.2745], [0.031, -0.28], [0.016, -0.2835], [0, -0.2835]], 0, { paint: FOOT, k: 0.0015, ...bent }),
    ...[0, 1, 2, 3, 4, 5].map(k => rope([corner(k, 0.044, -0.27), corner(k, 0.0535, -0.2745), corner(k, 0.0588, -0.2825), corner(k, 0.0598, k === 3 ? -0.2885 : -0.2905)], [0.005, 0.0044, 0.0036, 0.0047], { n: 5, ...o, k: 0.003 })),
    ball([0, -0.2885, 0], [0.0092, 0.0085, 0.0092], o),
    bar([0, -0.294, 0], [0, -0.2985, 0], 0.004, 0.0018, o),
    // a smoke hole in every side of the roof
    ...[0, 1, 2, 3, 4, 5].map(k => {
      const a = ((k + 0.5) * TAU) / 6, n = [sin(a), 0, cos(a)], d = V.norm([n[0] * 0.78, 0.62, n[2] * 0.78]), c = [n[0] * HOLE[0], HOLE[1], n[2] * HOLE[0]];
      return cut(bar(V.mad(c, d, -0.012), V.mad(c, d, 0.012), 0.0072, 0.0072, { paint: { c: [0.05, 0.045, 0.04], rough: 0.9, lay: 4, scl: 13 }, k: 0.0008 }));
    }),
  ];
  return join(make(new Group(list), { h: 0.0019, tris: 2560, tris2: 420, hue: 0, ao: 0.05, name: 'lantern' }), ...PANES.map(pane));
}
