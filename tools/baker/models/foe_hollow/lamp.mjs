// The cold lamp: the same six-sided cage the hero carries (hero/lantern.mjs), sat on, dropped down a well and gone green. Two of its panes are broken and one is gone. The
// jellyfish in it is dead: a collapsed bag the colour of old marmalade with its arms round its feet. It can still take light, if somebody else has some.
// It hangs from the ring at the origin; its corners stand on ±Z and the ring in the plane of YZ.
import { Group, V, TAU, ball, bar, box, clamp, cut, field, hash, lathe, lerp, noise, ring, rope, smooth } from '../../sdf.mjs';
import { join, sheet } from '../../mesh.mjs';
import { strips } from '../../strips.mjs';
import { f3, growth, n3, over, stain } from '../../matter.mjs';
import { TRIM, GREEN, ROPE, HIDE, forge } from './frame.mjs';
const { abs, max, min, sin, cos, sqrt, floor, hypot, atan2, PI } = Math;

export const fine = 1.35;
const S3 = sqrt(3) / 2, corner = (k, r, y) => [sin((k * TAU) / 6) * r, y, cos((k * TAU) / 6) * r], six = (x, z) => max(abs(x), abs(0.5 * x + S3 * z), abs(0.5 * x - S3 * z));
const side = (x, z) => { const k = floor(((atan2(x, z) / TAU + 1) % 1) * 6), a = ((k + 0.5) * TAU) / 6; return [k, x * cos(a) - z * sin(a)]; };
// out of true: it leans, and one corner of the foot was driven up
const LEAN = y => [0.0065 * smooth(-0.06, -0.27, y) + 0.004 * smooth(-0.1, -0.19, y) * smooth(-0.27, -0.19, y), 0.0045 * smooth(-0.1, -0.29, y)];
const true_ = (x, y, z) => { const [a, b] = LEAN(y); return [x - a, y - 0.0075 * smooth(0.02, 0.06, x * 0.86 + z * 0.5) * smooth(-0.2, -0.26, y), z - b]; };
const back = p => { const [a, b] = LEAN(p[1]); return [p[0] + a, p[1] + 0.0075 * smooth(0.02, 0.06, p[0] * 0.86 + p[2] * 0.5) * smooth(-0.2, -0.26, p[1]), p[2] + b]; };
const DENTS = [[0.04, -0.088, 0.012, 0.03, 0.0125], [-0.034, -0.09, 0.034, 0.024, 0.008], [-0.012, -0.092, -0.044, 0.02, 0.006], [-0.046, -0.256, 0.026, 0.021, 0.006]];
const dent = (x, y, z) => { let h = 0.0011 * noise(x * 60, y * 60, z * 60, 2); for (const [a, b, c, w, d] of DENTS) h += d * smooth(w, 0, hypot(x - a, y - b, z - c)); return h; };
// a six-sided thing from its section [[distance of the side, height], …]: closed, or a wall t thick along an open line
const turned = (line, t, o) => {
  const n = line.length, R = max(...line.map(l => hypot(l[0] / S3, l[1]))) + t + 0.012;
  return field([0, 0, 0, R], (X, Y, Z) => {
    const [x, y, z] = true_(X, Y, Z), r = six(x, z) + dent(x, y, z);
    let d = 1, s = 1;
    for (let i = t ? 1 : 0, j = t ? 0 : n - 1; i < n; j = i++) { const [ax, ay] = line[i], [bx, by] = line[j], ex = bx - ax, ey = by - ay, wx = r - ax, wy = y - ay, u = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey)); d = min(d, (wx - ex * u) ** 2 + (wy - ey * u) ** 2); if (ay > y !== by > y && r < (ex * (y - ay)) / ey + ax) s = -s; }
    return (t ? sqrt(d) - t : s * sqrt(d)) * 0.9;
  }, o);
};
const OLD = TRIM(241, { green: 0.85, brown: 0.6, wear: 0.7, grime: 0.7 }), WORN = TRIM(242, { green: 0.35, wear: 1, polish: 0.5 });
const HOLE = [0.0325, -0.0845], ROOF = over(stain(growth(GREEN(243, { green: 0.85, wear: 0.8 }), { amount: 0.3, barnacles: 0.9, size: 0.006, weed: 0.4, crust: 0.4, worms: 0.4, seed: 9 }), { kind: 'green', from: -0.05, long: 0.05, wide: 0.008, amount: 0.7 }), {
  fine(x, y, z) { if (y > -0.054) return 0; const [, s] = side(x, z), r = six(x, z), v = (r - 0.016) / 0.0088, f = v - floor(v), u = s / 0.0112 + (floor(v) & 1) * 0.5, q = u - floor(u) - 0.5, e = f - 0.42 - 0.5 * sqrt(max(0, 1 - (q * 2) ** 2)), k = e > 0 ? e : 1 + e; return 0.001 * smooth(0, 0.75, k < 0.5 ? 0 : (k - 0.5) * 2) - 0.0008 * smooth(0.1, 0, abs(e)); },
  look(t, x, y, z) { if (y > -0.054) return; const [, s] = side(x, z), r = six(x, z), v = (r - 0.016) / 0.0088, f = v - floor(v), u = s / 0.0112 + (floor(v) & 1) * 0.5, q = u - floor(u) - 0.5, e = f - 0.42 - 0.5 * sqrt(max(0, 1 - (q * 2) ** 2)); t.c = V.mul(t.c, 1 - 0.5 * smooth(0.14, 0, abs(e))); },
});
// ───── what is left of the glass: [side, from, to, up from below or down from above, heights along it]; side 3 has none
const PANES = [[0, -1, 1, 1, [0.62, 0.5, 0.33, 0.42, 0.2, 0.12, 0.16, 0.1]], [0, -1, 0.2, 0, [0.3, 0.22, 0.08, 0]], [1, -1, 1, 1, [1, 1, 1]], [2, -1, 1, 1, [0.16, 0.24, 0.12, 0.3, 0.42, 0.7, 0.86]], [2, 0.1, 1, 0, [0, 0.1, 0.12]], [4, -1, 1, 1, [1, 1, 1]], [5, -1, 1, 1, [1, 1, 1]]];
const pane = ([k, s0, s1, up, H], i) => {
  const n = H.length - 1, a = ((k + 0.5) * TAU) / 6, out = [sin(a), 0, cos(a)], t = [cos(a), 0, -sin(a)], y0 = up ? -0.2385 : -0.1095, Yy = (up ? 1 : -1) * 0.129, whole = H[0] === 1 && H[1] === 1;
  const h = u => { const q = clamp(u) * n, j = min(floor(q), n - 1); return lerp(H[j], H[j + 1], q - j); }, at = (u, v) => back(V.add(V.add(V.mul(t, lerp(s0, s1, u) * 0.0272), V.mul(out, 0.0484 - 0.0014 * v * hash(i, k, 0, 1))), [0, y0 + Yy * h(u) * v, 0]));
  return sheet(n, whole ? 2 : 1, up ? at : (u, v) => at(1 - u, v), (u, v) => {
    const w = up ? u : 1 - u, p = at(w, v), b = f3(p[0] * 50, p[1] * 40, p[2] * 50, 60 + k), g = n3(p[0] * 500, p[1] * 500, p[2] * 500, 61), rim = whole ? 0 : smooth(0.0026, 0.0005, (1 - v) * h(w) * 0.129), edge = max(smooth(0.2, 0, w), smooth(0.8, 1, w), smooth(0.16, 0, v), whole ? smooth(0.86, 1, v) : 0), s = clamp(edge * 0.75 + 0.75 * smooth(-0.12, 0.35, b + 0.2 * g)), crack = whole ? smooth(0.05, 0.01, abs(n3(w * 5, v * 8, k, 63))) * 0.7 : 0;
    // drawn as thick as brass, so what would be seen through it is painted on it: the drowned orange behind, salt and green scum before
    const jelly = smooth(0.5, 0.12, hypot((w - 0.5) * 1.1, v - 0.32)), c = V.lerp(V.lerp([0.2, 0.27, 0.23], [0.52, 0.28, 0.12], jelly * 0.7), V.lerp([0.42, 0.47, 0.4], [0.17, 0.2, 0.12], clamp(0.5 + b * 2)), s * 0.9);
    return { c: V.lerp(c, [0.8, 0.9, 0.82], max(rim * 0.9, crack)), rough: lerp(lerp(0.1, 0.75, s), 0.3, rim), metal: 0, soft: 0.6, glow: 0.12 + 0.3 * jelly, ao: 1, lay: 16, scl: 5, h: 0.0005 * n3(p[0] * 90, p[1] * 60, p[2] * 90, 62) };
  }, 0.0014);
};
// ───── the jelly: a bag with nothing left in it. The crown has sunk, one side has slid down to the floor, the hem lies in folds; through the skin one still sees
// the four horseshoes every one of them carries, and a few of its canals
const BELL = [0.005, -0.2185, 0.005];
const jelly = () => {
  const bell = (u, v) => {
    // it lies on the floor, and on one side it has stayed leaning against the glass
    const a = u * TAU, w = v * 1.5708, up = 0.5 + 0.5 * cos(a - 0.75), f = noise(sin(a) * 1.6 + 3, cos(a) * 1.6, v * 2.2, 7), hem = v ** 4;
    const r = 0.0365 * sin(w) * (1 + 0.13 * cos(a * 3 + 1.2) * v + 0.22 * f * v) + 0.0035 * hem * cos(a * 8 + 4 * f);
    const y = -0.0165 + 0.0315 * max(cos(w), 0) ** 0.75 * (0.75 + 0.25 * up) - 0.0085 * Math.exp(-((v / 0.24) ** 2)) + 0.016 * up * v ** 1.5 + 0.0065 * f * sin(v * PI) - 0.0035 * hem * (0.5 + 0.5 * sin(a * 8 + 4 * f)) * up;
    return V.add(BELL, [cos(a) * r, max(y, -0.0168), sin(a) * r]);
  };
  const L = [{ nu: 15, nv: 8, closed: true, turn: true, far: 40, soft: 0.6, at: bell, flat: (u, v) => [u * 0.16, v * 0.06], paint: { c: [0.6, 0.31, 0.13], rough: 0.24, metal: 0, soft: 0.6, lay: 27, scl: 6, fine: (x, y) => 0.0012 * n3(x * 90, y * 130, 1, 4) + 0.0008 * n3(x * 30, y * 260, 2, 5) },
    last(t, u, v) {
      const q = u * 4 + 0.15 * n3(u * 7, v * 3, 2, 8), k = q - floor(q) - 0.5, ring = hypot(k * 0.95, (v - 0.44) * 1.25), shoe = smooth(0.055, 0.02, abs(ring - 0.17)) * smooth(-0.13, -0.05, v - 0.44 + 0.14), b = f3(u * 9, v * 5, 1, 5), canal = smooth(0.05, 0.012, abs(n3(u * 11, v * 2.2, 3, 6))) * smooth(0.3, 0.6, v);
      t.c = V.lerp([0.66, 0.34, 0.14], [0.3, 0.13, 0.06], clamp(0.42 + b * 1.6));
      t.c = V.lerp(t.c, [0.78, 0.56, 0.36], shoe * 0.75);
      t.c = V.lerp(t.c, [0.19, 0.06, 0.04], canal * 0.7 + 0.55 * smooth(0.86, 1, v));
      t.rough = 0.2 + 0.35 * max(b, 0);
    }, bones: () => [] }];
  // its arms: spilled over the floor, and two of them out over the sill where the pane is gone. Each knot: [from the axis, height, on round]
  const floorY = -0.2352, SPILT = [[4.15, [[0.026, 0.003], [0.036, 0.0035], [0.046, 0.0055], [0.0545, 0.0015], [0.0575, -0.0105], [0.057, -0.026], [0.0585, -0.041]]], [4.6, [[0.027, 0.0025], [0.037, 0.003], [0.047, 0.005], [0.0552, 0.0005], [0.0585, -0.0085], [0.0575, -0.0165], [0.059, -0.0255]]], [2.6, [[0.026, 0.0025, 0], [0.0345, 0.0015, 0.1], [0.041, 0.003, 0.3], [0.0445, 0.0012, 0.55], [0.0455, 0.0028, 0.85], [0.043, 0.0012, 1.1], [0.0455, 0.0012, 1.35]]], [5.7, [[0.026, 0.0025, 0], [0.036, 0.0015, -0.15], [0.042, 0.003, -0.35], [0.045, 0.0012, -0.6], [0.0435, 0.0026, -0.85], [0.0455, 0.0012, -1.1], [0.043, 0.0012, -1.3]]]];
  SPILT.forEach(([a, K], i) => L.push({ nu: 1, nv: 6, under: 2, thick: 0.0022, far: 6, soft: 0.6, at: (u, v) => { const [r, y, d = 0] = K[Math.round(v * 6)], f = a + d + 0.06 * sin(v * 9 + i * 2), q = (u - 0.5) * 0.0095 * (1 - v * 0.55) * (1 + 0.3 * sin(v * 17 + i)); return [cos(f) * r - sin(f) * q, floorY + y, sin(f) * r + cos(f) * q]; }, flat: (u, v) => [u * 0.009, v * 0.07], paint: { c: [0.52, 0.23, 0.1], rough: 0.24, metal: 0, soft: 0.6, lay: 27, scl: 6 }, last(t, u, v) { t.c = V.mul(V.lerp([0.6, 0.28, 0.12], [0.3, 0.11, 0.06], clamp(0.5 + 1.4 * f3(v * 6, u, i, 9))), 1 - 0.4 * abs(u - 0.5) * 2); }, bones: () => [] }));
  const m = strips(L, { cell: 0.01, floor: 0.4 });
  for (let i = 0; i < m.lay.length; i++) m.mat[i * 4 + 2] = 0.72;
  delete m.bi; delete m.bw;
  return m;
};
export default () => {
  const o = { paint: OLD, k: 0.002 };
  const cage = new Group([
    turned([[0.0145, -0.0475], [0.0175, -0.0575], [0.0235, -0.0705], [0.0325, -0.0845], [0.0435, -0.096], [0.0565, -0.1035]], 0.0026, { paint: ROOF, k: 0.0015 }),
    turned([[0.0565, -0.1035], [0.0565, -0.1085]], 0.0029, o),
    ...[0, 1, 2, 3, 4, 5].map(k => rope([[0.0175, -0.05], [0.0235, -0.0635], [0.0335, -0.079], [0.0465, -0.0925], [0.0592, -0.1005], ...(k === 2 ? [] : [[0.0636, -0.0985], [0.0622, -0.0942]])].map(([r, y]) => { const p = corner(k, r, y), d = dent(...p), q = corner(k, r - d * 0.9, y); return back(q); }), [0.003, 0.0028, 0.0027, 0.0027, 0.0028, 0.0028, 0.0034], { n: 9, ...o })),
    lathe([0, 0, 0], [[0.0145, -0.05], [0.0165, -0.046], [0.0125, -0.0425], [0.0105, -0.0385], [0.0125, -0.0355], [0.006, -0.0325]], 0.0028, { paint: WORN, k: 0.0015 }), bar([0, -0.05, 0], [0, -0.034, 0], 0.011, 0.0085, { paint: WORN, k: 0.0015 }),
    rope(Array.from({ length: 17 }, (_, i) => [0.0012 * sin(i), -0.0015 - 0.0305 * cos((i / 16) * TAU), 0.0282 * sin((i / 16) * TAU)]), [0.0048, 0.0046, 0.0043, 0.004, 0.0038, 0.004, 0.0043, 0.0046, 0.0048], { n: 24, paint: WORN, k: 0.002 }),
    // posts: one sprung out of the foot, one bent in
    ...[0, 1, 2, 3, 4, 5].flatMap(k => { const P = [[0.0578, -0.106], [0.0578 - (k === 4 ? 0.008 : 0) + (k === 2 ? 0.003 : 0), -0.145], [0.0578 - (k === 4 ? 0.0115 : 0) + (k === 2 ? 0.0085 : 0), -0.18], [0.0578 - (k === 4 ? 0.006 : 0) + (k === 2 ? 0.0165 : 0), -0.214], ...(k === 2 ? [[0.0815, -0.236]] : [[0.0578, -0.243]])].map(([r, y]) => back(corner(k, r, y))); return [rope(P, [0.0034, 0.0033, 0.0033, 0.0033, k === 2 ? 0.0022 : 0.0034], { n: 7, ...o }), ball(P[0], [0.0052, 0.0038, 0.0052], o), ...(k === 2 ? [] : [ball(P[4], [0.0052, 0.0038, 0.0052], o)])]; }),
    // the rail: on three sides; on one it hangs by an end
    ...[0, 4, 5].map(k => { const p = q => back(corner(q % 6, 0.0578 - (q % 6 === 4 ? 0.011 : 0), -0.1765)); return bar(p(k), p(k + 1), 0.0026, 0.0026, o); }),
    rope([back(corner(1, 0.0578, -0.1765)), V.add(back(corner(1, 0.0578, -0.1765)), [0.004, -0.014, -0.012]), V.add(back(corner(1, 0.0578, -0.1765)), [0.002, -0.036, -0.016])], [0.0026, 0.0025, 0.0019], { n: 6, ...o }),
    ...[0, 1, 5].map(k => ball(back(corner(k, 0.0578, -0.1765)), [0.0054, 0.0046, 0.0054], o)),
    turned([[0, -0.2425], [0.0455, -0.2425], [0.0485, -0.2375], [0.0535, -0.2375], [0.0552, -0.2405], [0.0545, -0.244], [0.052, -0.2458], [0.052, -0.2625], [0.0548, -0.2645], [0.0548, -0.268], [0.05, -0.2725], [0.041, -0.2745], [0.031, -0.28], [0.016, -0.2835], [0, -0.2835]], 0, { paint: growth(TRIM(244, { green: 0.85, wear: 0.7 }), { amount: 0.3, barnacles: 0.8, size: 0.007, seed: 12 }), k: 0.0015 }),
    ...[0, 1, 3, 4, 5].map(k => rope([[0.044, -0.27], [0.0535, -0.2745], [0.0588, -0.2825], [0.0598, k === 3 ? -0.286 : -0.2935]].map(([r, y]) => back(corner(k, r, y))), [0.005, 0.0044, 0.0036, 0.0047], { n: 5, ...o, k: 0.003 })),
    ball(back([0, -0.2885, 0]), [0.0092, 0.0085, 0.0092], o),
    ...[0, 1, 2, 3, 4, 5].map(k => { const a = ((k + 0.5) * TAU) / 6, n = [sin(a), 0, cos(a)], d = V.norm([n[0] * 0.78, 0.62, n[2] * 0.78]), c = [n[0] * HOLE[0], HOLE[1], n[2] * HOLE[0]]; return cut(bar(V.mad(c, d, -0.012), V.mad(c, d, 0.012), 0.0072, 0.0072, { paint: { c: [0.05, 0.045, 0.04], rough: 0.9, lay: 4, scl: 13 }, k: 0.0008 })); }),
  ], { k: 0.0008 });
  const line = ROPE(245, { r: 0.0026, tar: 0.4 }), tied = new Group([0, 1, 2].map(i => rope([[-0.004, -0.044 - i * 0.004, 0.0125], [0.0125, -0.045 - i * 0.004, 0.003], [0.004, -0.0445 - i * 0.004, -0.0125], [-0.0125, -0.0455 - i * 0.004, -0.003], [-0.004, -0.047 - i * 0.004, 0.0125]], 0.0025, { n: 12, paint: line, k: 0.0006 })).concat([rope([[-0.004, -0.052, 0.013], [-0.002, -0.066, 0.0245], [0.001, -0.088, 0.041], [0.003, -0.12, 0.066], [0.002, -0.142, 0.0665]], [0.0025, 0.0024, 0.0024, 0.0024, 0.0031], { n: 12, paint: line, k: 0.0006 })]), { k: 0.0008 });
  const gone = m => { m.ao = 1; return m; };
  return join(forge(cage, { name: 'cage', h: 0.0021, tris: 1230, tris2: 165, ao: 0.05 }), forge(tied, { name: 'line', h: 0.0017, tris: 110, tris2: 20, shade: cage, ao: 0.05 }), ...PANES.map(pane), jelly());
};
