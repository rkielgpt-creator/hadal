// The pike: a boat hook. Ash, grey and checked, longer than he is; an iron head with a spike and one hook, socketed and nailed; cord wound where the grip was, and rags
// of signal bunting that somebody tied on, one for each boat he brought alongside. The point lies at z 1.819, the butt at -.725.
import { Group, V, TAU, ball, bar, box, clamp, cut, drum, field, hash, lerp, limb, noise, ring, rope, smooth } from '../../sdf.mjs';
import { join } from '../../mesh.mjs';
import { coarse, strips } from '../../strips.mjs';
import { f3, linen, n3, over } from '../../matter.mjs';
import { OAK, ROPE, forge } from './frame.mjs';
import { PLATE, EDGE, GRIP } from './fluke.mjs';
const { abs, max, min, sin, cos, sqrt, floor, hypot, PI } = Math;

export const fine = 0.95;
// a pole that grew: it is not quite straight, and thicker below
const sway = z => [0.0032 * sin(z * 2.1 + 0.6), 0.0045 * sin(z * 1.5 + 2)], thick = z => lerp(0.0158, 0.0132, clamp((z + 0.7) / 2.1)) + 0.0011 * smooth(0.03, 0, abs(z - 0.71)) + 0.0009 * smooth(0.03, 0, abs(z - 1.07));
const ASH = OAK(231, { kind: 'drift', c: [0.53, 0.49, 0.42], axis: 'z', checks: 1, worm: 0.45, green: 0.35, wear: 0.7 });
const IRON = PLATE(232, { rust: 0.5, pits: 0.8, wear: 0.8, hammer: 0.8 }), POINT = over(EDGE(233, { rust: 0.35, wear: 1 }), { look(t, x, y, z) { const k = smooth(1.62, 1.8, z + 0.05 * f3(x * 40, y * 40, z * 20, 5)); t.c = V.lerp(t.c, [0.72, 0.72, 0.7], k * 0.6); t.rough = lerp(t.rough, 0.3, k * 0.6); t.metal = lerp(t.metal, 1, k * 0.7); } });
const RAG = linen({ c: [0.38, 0.125, 0.095], worn: 0.95, dirt: 0.85, salt: 0.6, moth: 0.4, damp: 0.5, seed: 234 }), PALE = linen({ c: [0.47, 0.44, 0.35], worn: 0.95, dirt: 0.9, salt: 0.4, moth: 0.4, damp: 0.5, seed: 235 });
export default () => {
  const pole = field([0, 0, 0.36, 1.1], (x, y, z) => { const [a, b] = sway(z), r = hypot(x - a, y - b), f = Math.atan2(y - b, x - a); return max(r - thick(z) - 0.0011 * noise(f * 1.5, z * 9, 1, 3), -0.712 - z, z - 1.44) * 0.9; }, { paint: ASH, k: 0.001 });
  pole.own = (x, y, z) => { const [a, b] = sway(z); return [Math.atan2(y - b, x - a), z, hypot(x - a, y - b)]; };
  pole.far = (x, y, z) => max(hypot(x, y) - 0.026, -0.72 - z, z - 1.45, 0);
  const on = (z, r = 0) => { const [a, b] = sway(z); return [a, b, z]; };
  const shaft = new Group([
    pole,
    limb(on(-0.31), on(0.115), [[0, 0.0168], [0.1, 0.0182], [0.35, 0.0178], [0.62, 0.0184], [0.9, 0.0182], [1, 0.0172]], { paint: GRIP, k: 0.0008 }),
    // the butt is shod with iron, against the stones of a landing
    limb(on(-0.625), on(-0.7095), [[0, 0.0172], [0.1, 0.0182], [0.75, 0.0192], [1, 0.0162]], { paint: IRON, k: 0.0008 }), ring(on(-0.63), 0.0172, 0.0032, { to: [0, 0, 1], side: [1, 0, 0], paint: IRON, k: 0.001 }),
  ], { k: 0.0008 });
  const wound = (z0, n, seed, r = 0.0031) => { const P = []; for (let i = 0; i <= n * 10; i++) { const z = z0 + (i / (n * 10)) * n * r * 1.86, [a, b] = sway(z), f = (i / 10) * TAU, q = thick(z) + r * 0.72; P.push([a + sin(f) * q, b + cos(f) * q, z]); } const [a, b] = sway(z0); return rope(P, r, { n: n * 12, paint: ROPE(seed, { r, tar: 0.45, c: [0.5, 0.43, 0.31] }), k: 0.0006 }); };
  const cords = new Group([wound(0.262, 6, 236), wound(0.6, 4, 237), wound(0.945, 5, 238), wound(1.262, 6, 239)], { k: 0.0006 });
  // ── the head: socket, spike, hook
  const H = { paint: IRON, k: 0.006 };
  const head = new Group([
    limb([0, 0, 1.335], [0, 0, 1.5], [[0, 0.0196], [0.08, 0.0182], [0.55, 0.0186], [1, 0.0225]], { paint: IRON, k: 0.0008 }), ring([0, 0, 1.34], 0.0188, 0.0036, { to: [0, 0, 1], side: [1, 0, 0], ...H }), ring([0, 0, 1.452], 0.0196, 0.0042, { to: [0, 0, 1], side: [1, 0, 0], ...H }),
    ...[[1.375, 1], [1.415, -1]].map(([z, s]) => ball([s * 0.0186, 0.002, z], [0.0042, 0.0062, 0.0062], { paint: EDGE(240), k: 0.0008 })),
    // the spike is square, and has been bent and straightened
    field([0, 0, 1.655, 0.17], (x, y, z) => { const t = clamp((z - 1.49) / 0.329), w = lerp(0.0208, 0.0026, t ** 0.92), X = x - 0.0032 * sin(t * 5) * (1 - t * 0.6), a = abs(X * 0.8 + y * 0.6), b = abs(y * 0.8 - X * 0.6); return max(max(a, b) - w + 0.0012, (a + b) * 0.7071 - w * 1.16, 1.485 - z, z - 1.8215) * 0.93; }, { paint: POINT, k: 0.004 }),
    // the hook comes out of the socket, goes up and curls back over
    rope([[0, 0.008, 1.478], [0, 0.034, 1.5], [0.001, 0.064, 1.518], [0.002, 0.094, 1.512], [0.002, 0.113, 1.482], [0.001, 0.1165, 1.444], [0, 0.108, 1.405], [0, 0.0965, 1.374]], [0.0142, 0.0132, 0.0122, 0.0112, 0.0102, 0.0088, 0.0062, 0.0018], { n: 26, paint: POINT, k: 0.007 }),
  ], { k: 0.0008 });
  // ── the bunting: a strip knotted round the pole, two ends let fly, frayed, each fold hanging as wet cloth does
  const rag = (z, f0, long, wide, paint, seed) => ({
    nu: 3, nv: 5, under: 2, thick: 0.0011, turn: false, far: 12, seed, soft: 0.2,
    at: (u, v) => {
      const [a, b] = sway(z), out = [sin(f0), cos(f0), 0], w = wide * (0.42 + 0.58 * smooth(0, 0.22, v)) * (1 - 0.25 * v), q = (u - 0.5) * w, curl = 0.35 * sin(v * 5 + seed), droop = v * long;
      const c = [a + out[0] * (0.018 + 0.022 * smooth(0, 0.4, v) + 0.01 * sin(v * 4 + seed)), b + out[1] * 0.019 - droop * (0.92 - 0.35 * max(out[1], 0)) - 0.012 * smooth(0, 0.2, v) * (out[1] > 0 ? -1.2 * (1 - v) : 0), z - droop * 0.32 + 0.012 * sin(v * 6 + seed * 2)];
      const e = v > 0.96 ? 0.012 * (hash(round3(u), seed, 1, 2) - 0.5) : 0;
      return [c[0] + sin(curl) * q + 0.004 * sin(u * 6 + v * 9), c[1] + e, c[2] + cos(curl) * q];
    },
    flat: (u, v) => [u * wide, v * long], paint, last(t, u, v) { const e = max(smooth(0.16, 0, u), smooth(0.84, 1, u), smooth(0.9, 1, v)); t.c = V.lerp(t.c, [0.42, 0.33, 0.26], e * 0.45); if (abs(v - 0.55) < 0.05 && paint === RAG) t.c = V.lerp(t.c, [0.6, 0.55, 0.45], 0.4); }, bones: () => [],
  });
  const round3 = u => Math.round(u * 3);
  const L = [[0.288, 0.9, 0.16, 0.042, RAG, 1], [0.288, 2.3, 0.11, 0.036, RAG, 2], [0.62, -1.4, 0.13, 0.034, PALE, 3], [0.965, 1.9, 0.17, 0.042, RAG, 4], [0.965, -2.2, 0.12, 0.036, RAG, 5], [1.288, 2.7, 0.15, 0.038, RAG, 6], [1.288, -1.7, 0.1, 0.032, PALE, 7]];
  const flags = strips(L.map(l => rag(...l)), { cell: 0.02, tris2: 112 });
  delete flags.bi; delete flags.bw;
  const knots = new Group([[0.288, 0.9, RAG], [0.62, -1.4, PALE], [0.965, 1.9, RAG], [1.288, 2.7, RAG]].flatMap(([z, f, p], i) => { const [a, b] = sway(z), r = thick(z); return [ring([a, b, z], r + 0.002, 0.0062, { to: [0.12, 0.1, 1], side: [1, 0, 0], paint: p, k: 0.003 }), ball([a + sin(f) * (r + 0.006), b + cos(f) * (r + 0.006), z], [0.011, 0.009, 0.013], { paint: p, k: 0.004 })]; }), { k: 0.0008 });
  const all = [shaft, cords, head, knots], rest = g => new Group(all.filter(q => q !== g), { k: 0.0008 });
  return join(
    forge(shaft, { name: 'pole', h: 0.0032, tris: 430, tris2: 80, shade: rest(shaft), ao: 0.12 }),
    coarse(forge(cords, { name: 'cords', h: 0.0021, tris: 270, tris2: 36, shade: rest(cords), ao: 0.12 }), 0.0283, 0, { sticks: true }),
    forge(head, { name: 'head', h: 0.0028, tris: 530, tris2: 90, shade: rest(head), ao: 0.12 }),
    coarse(forge(knots, { name: 'knots', h: 0.0026, tris: 150, tris2: 30, shade: rest(knots), ao: 0.12 }), 0.0252, 0, { sticks: true }),
    flags,
  );
};
