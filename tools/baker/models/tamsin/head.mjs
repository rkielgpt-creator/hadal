// Tamsin's head: sight glasses for eyes, with iron lids over them, a kerchief knotted at the nape, and a pipe that is never out
import { Group, cut, drum, box } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { BRASS, DARK, EMBER, IRON, J, LAY, LIP, SKIN, TAU, V, abs, atan2, ball, bar, cells, clamp, clothOf, cos, fbm, field, hash, hypot, lerp, limb, max, min, mix, noise, ring, rope, sin, smooth, stain } from './_rig.mjs';

const H = J.head, K = J.jaw;
const EYE = 0.058, EY = 2.836, tilt = s => V.norm([s * 0.2, 0.02, 1]), eye = s => [s * EYE, EY, 0.186];
// the dots on it were white once
const DOTS = Array.from({ length: 170 }, (_, i) => {
  const y = 1 - (2 * i + 1) / 170, r = Math.sqrt(1 - y * y), a = i * 2.399963;
  return [r * cos(a), y, r * sin(a)];
});
const KERCH = clothOf([0.33, 0.055, 0.04], { f: 1500, a: 0.0004, print: (t, x, y, z) => {
  const d = V.norm([x, y - 2.84, z - 0.02]);
  let m = -1;
  for (const p of DOTS) m = max(m, p[0] * d[0] + p[1] * d[1] + p[2] * d[2]);
  const k = smooth(0.0835, 0.066, Math.acos(min(1, m)) + 0.01 * noise(x * 160, y * 160, z * 160, 2)) * (0.6 + 0.4 * noise(x * 40, y * 40, z * 40, 3));
  for (let c = 0; c < 3; c++) t.c[c] = lerp(t.c[c], [0.56, 0.5, 0.41][c] * (0.4 + 0.6 * t.ao), clamp(k) * 0.85);
}, burn: (x, y, z) => smooth(0.32, 0.5, fbm(x * 13, y * 13, z * 13, 3, 77)) * 0.8 });
const HAIR = { c: [0.36, 0.345, 0.32], rough: 0.5, soft: 0.2, lay: LAY.rope, scl: 13, tone: stain(0.6, 18, 12), look: t => { const k = 1 + 0.5 * t.edge; for (let i = 0; i < 3; i++) t.c[i] *= k; } };
const TOOTH = { c: [0.5, 0.4, 0.26], rough: 0.3, lay: LAY.ivory, scl: 9, tone: stain(0.5, 40, 4) }, CLAY = { c: [0.5, 0.44, 0.37], rough: 0.75, lay: LAY.plaster, scl: 9, tone: stain(0.6, 30, 5), look: (t, x, y, z) => { const k = smooth(2.72, 2.755, y) * 0.85; for (let i = 0; i < 3; i++) t.c[i] *= 1 - k; } };
const folds = (x, y, z) => {
  // everything runs to the knot
  const a = atan2(x, -(z + 0.12)), b = atan2(y - 2.76, hypot(x, z + 0.12));
  return 0.0042 * sin(a * 9 + 5 * noise(x * 6, y * 6, z * 6, 4) + b * 5) * smooth(0.24, 0.02, z) + 0.0026 * noise(x * 24, y * 24, z * 24, 7);
};

export const fine = (p, n) => (p[2] > 0.08 && p[1] < 2.92 ? 1.45 : 1.1);
export default () => {
  const S = { paint: SKIN, bone: H }, A = { paint: SKIN, bone: K }, L = [];
  // ───── the neck
  L.push(limb([0, 2.34, -0.06], [0, 2.72, 0.02], [[0, 0.13, 0.12], [0.45, 0.098, 0.102], [1, 0.092, 0.1]], { paint: SKIN, k: 0.03, bone: [[J.chest, 0.05], [J.neck, 0.35], [H, 0.85]] }));
  for (const s of [1, -1]) {
    L.push(rope([[s * 0.095, 2.735, -0.012], [s * 0.08, 2.62, 0.04], [s * 0.043, 2.47, 0.066], [s * 0.02, 2.41, 0.068]], [0.022, 0.026, 0.02, 0.012], { n: 16, k: 0.024, paint: SKIN, bone: [[H, 0], [J.neck, 0.5], [J.chest, 1]] }));
    L.push(rope([[s * 0.036, 2.66, 0.09], [s * 0.028, 2.56, 0.076], [s * 0.022, 2.46, 0.07]], [0.01, 0.012, 0.009], { n: 10, k: 0.014, paint: SKIN, bone: [[H, 0], [J.neck, 0.5], [J.neck, 1]] }));
    L.push(limb([s * 0.045, 2.68, -0.06], [s * 0.1, 2.44, -0.1], [[0, 0.042, 0.036], [1, 0.062, 0.045]], { k: 0.04, paint: SKIN, bone: [[H, 0], [J.neck, 0.45], [J.chest, 1]] }));
  }
  // ───── the skull and the great flat planes of the face
  L.push(ball([0, 2.862, 0.045], [0.13, 0.135, 0.15], { ...S, k: 0.03 }));
  L.push(ball([0, 2.79, 0.092], [0.112, 0.105, 0.108], { ...S, k: 0.04 }));
  L.push(ball([0, 2.898, 0.12], [0.1, 0.06, 0.085], { ...S, k: 0.03 }));
  for (const s of [1, -1]) {
    L.push(ball([s * 0.083, 2.797, 0.136], [0.042, 0.027, 0.043], { ...S, k: 0.028, to: V.norm([s * 0.25, 1, 0.1]) })); // cheekbones
    L.push(ball([s * 0.112, 2.83, 0.03], [0.028, 0.05, 0.06], { ...S, k: 0.03 })); // temples
    // the jaw, square, with the muscle that holds the pipe
    L.push(rope([[s * 0.1, 2.765, 0.03], [s * 0.096, 2.708, 0.044], [s * 0.066, 2.668, 0.112], [s * 0.026, 2.652, 0.16]], [0.028, 0.031, 0.027, 0.025], { ...A, n: 16, k: 0.034 }));
    L.push(ball([s * 0.095, 2.738, 0.068], [0.024, 0.04, 0.035], { ...A, k: 0.026 }));
    L.push(ball([s * 0.062, 2.724, 0.135], [0.035, 0.036, 0.036], { ...A, k: 0.03 })); // jowl
  }
  L.push(ball([0, 2.662, 0.174], [0.036, 0.03, 0.033], { ...A, k: 0.026 }), ball([0, 2.7, 0.15], [0.062, 0.034, 0.05], { ...A, k: 0.03 }));
  L.push(ball([0, 2.655, 0.09], [0.075, 0.03, 0.075], { ...A, k: 0.03 })); // under the chin
  L.push(cut(rope([[0, 2.67, 0.2], [0, 2.655, 0.209]], [0.002, 0.004], { n: 3, k: 0.012 })));
  // the muzzle, above the mouth
  L.push(ball([0, 2.742, 0.168], [0.055, 0.028, 0.045], { ...S, k: 0.026 }));
  // brow: one heavy bar, broken in the middle
  L.push(rope([[-0.112, 2.868, 0.13], [-0.07, 2.888, 0.186], [0, 2.876, 0.208], [0.07, 2.888, 0.186], [0.112, 2.868, 0.13]], [0.014, 0.0185, 0.016, 0.0185, 0.014], { ...S, n: 24, k: 0.026 }));
  for (const s of [1, -1]) L.push(cut(rope([[s * 0.01, 2.905, 0.205], [s * 0.008, 2.878, 0.223], [s * 0.011, 2.858, 0.218]], [0.002, 0.0042, 0.002], { n: 8, k: 0.009 })));
  for (const y of [2.916, 2.934]) L.push(cut(rope([[-0.075, y - 0.012, 0.19], [-0.03, y, 0.212], [0.03, y + 0.003, 0.212], [0.075, y - 0.012, 0.19]], [0.0015, 0.0036, 0.0036, 0.0015], { n: 14, k: 0.01 })));
  // the nose has been broken, and set by somebody in a hurry
  L.push(bar([0.002, 2.874, 0.197], [-0.004, 2.805, 0.232], 0.0135, 0.0185, { ...S, k: 0.02 }));
  L.push(ball([-0.002, 2.842, 0.216], [0.0165, 0.016, 0.014], { ...S, k: 0.012 }));
  L.push(ball([-0.002, 2.785, 0.238], [0.0245, 0.021, 0.022], { ...S, k: 0.016 }));
  for (const s of [1, -1]) L.push(ball([s * 0.026 - 0.002, 2.78, 0.218], [0.0165, 0.0155, 0.02], { ...S, k: 0.01 }), cut(ball([s * 0.0145 - 0.002, 2.768, 0.226], [0.0075, 0.009, 0.0105], { k: 0.005, paint: mix(DARK, { c: [0.03, 0.012, 0.008] }), bone: H })));
  // what nineteen years of squinting does
  for (const s of [1, -1]) {
    L.push(cut(rope([[s * 0.036, 2.79, 0.216], [s * 0.056, 2.758, 0.196], [s * 0.062, 2.722, 0.178], [s * 0.056, 2.69, 0.172]], [0.003, 0.0062, 0.0055, 0.002], { n: 16, k: 0.014 })));
    for (let i = 0; i < 4; i++) L.push(cut(rope([[s * 0.103, EY + 0.012 - 0.011 * i, 0.146], [s * 0.122, EY + 0.02 - 0.017 * i, 0.112], [s * 0.131, EY + 0.022 - 0.023 * i, 0.075]], [0.0014, 0.003, 0.0012], { n: 8, k: 0.007 })));
    L.push(cut(rope([[s * 0.03, 2.79, 0.212], [s * 0.062, 2.782, 0.196], [s * 0.096, 2.8, 0.165]], [0.001, 0.0036, 0.001], { n: 10, k: 0.01 })));
    L.push(cut(rope([[s * 0.09, 2.77, 0.165], [s * 0.096, 2.73, 0.148], [s * 0.084, 2.695, 0.14]], [0.001, 0.0034, 0.001], { n: 10, k: 0.01 })));
  }
  // ───── the mouth. There is a fire behind the teeth
  const lipY = x => 2.7215 - 0.1 * abs(x) * smooth(0.02, 0.06, abs(x)) - 0.6 * x * x, lipZ = x => 0.2135 - 6.2 * x * x;
  L.push(cut(field([0, 2.7215, 0.17, 0.075], (x, y, z) => max(abs(y - lipY(x)) - 0.0021 * smooth(0.054, 0.03, abs(x)), abs(x) - 0.053, 0.12 - z) * 0.8, { k: 0.003, paint: mix(EMBER, { look: undefined, c: [0.7, 0.12, 0.02], glow: 0.7 }), bone: K })));
  L.push(cut(ball([0, 2.722, 0.142], [0.047, 0.026, 0.038], { k: 0.003, paint: mix(EMBER, { glow: 0.9 }), bone: H })));
  const lip = (y, r, o) => rope([-0.053, -0.034, -0.014, 0, 0.014, 0.034, 0.053].map((x, i) => [x, lipY(x) + y[min(i, 6 - i)], lipZ(x) + 0.002]), r, { n: 26, k: 0.007, paint: LIP, ...o });
  L.push(lip([0.001, 0.0062, 0.0082, 0.0066], [0.003, 0.0066, 0.0078, 0.0068, 0.0078, 0.0066, 0.003], { bone: H }), lip([-0.001, -0.0075, -0.0098, -0.0102], [0.003, 0.0078, 0.0092, 0.0094, 0.0092, 0.0078, 0.003], { bone: K }));
  L.push(cut(rope([[-0.022, 2.6965, 0.2], [0, 2.6935, 0.208], [0.022, 2.6965, 0.2]], [0.001, 0.0045, 0.001], { n: 8, k: 0.01 })));
  for (let i = 0; i < 8; i++) {
    const x = (i - 3.5) * 0.0108, z = 0.186 - 5 * x * x, gold = i === 5;
    L.push(box([x, 2.7325, z], [0.005, 0.0085, 0.0045], 0.0025, { paint: gold ? BRASS : TOOTH, k: 0.0015, bone: H, to: [0, 1, 0], side: [1, 0, -10 * x] }));
    if (i !== 2) L.push(box([x * 0.94, 2.7135, z - 0.003], [0.0047, 0.0075, 0.0042], 0.0025, { paint: TOOTH, k: 0.0015, bone: K, to: [0, 1, 0], side: [1, 0, -10 * x] }));
  }
  // a scar that missed the glass
  L.push(cut(rope([[-0.118, 2.905, 0.12], [-0.1, 2.86, 0.155], [-0.092, 2.79, 0.176], [-0.078, 2.755, 0.178]], [0.0012, 0.003, 0.0038, 0.001], { n: 14, k: 0.005, paint: mix(LIP, { c: [0.42, 0.22, 0.13] }), bone: H })));
  // ───── the eyes: two sight glasses let into the bone, to look at the melt by
  const pit = mix(SKIN, { c: [0.1, 0.055, 0.035] });
  for (const s of [1, -1]) {
    const c = eye(s), t = tilt(s), at = { to: t, side: [1, 0, 0] };
    L.push(cut(ball(V.mad(c, t, 0.024), [0.05, 0.045, 0.028], { k: 0.016, paint: pit, bone: H, to: [0, 1, 0], side: V.cross([0, 1, 0], t) })));
    L.push(drum(V.mad(c, t, -0.004), 0.0425, 0.021, 0.004, { ...at, paint: BRASS, bone: H, k: 0.006 }));
    L.push(ring(V.mad(c, t, 0.0185), 0.037, 0.0062, { ...at, paint: BRASS, bone: H, k: 0.002 }));
    L.push(cut(drum(V.mad(c, t, 0.026), 0.0325, 0.012, 0.003, { ...at, paint: BRASS, bone: H, k: 0.001 })));
    const glass = { c: [1, 0.36, 0.06], rough: 0.08, glow: 1, lay: LAY.glass, scl: 6, look: (q, x, y, z) => {
      const p = V.sub([x, y, z], c), a = V.dot(p, t), r = hypot(...V.mad(p, t, -a)), n = noise(x * 50, y * 50, z * 50, 5), k = smooth(0.032, 0.004, r + n * 0.006);
      q.c = [1, lerp(0.12, 0.62, k), lerp(0.012, 0.22, k)].map(v => v * (0.55 + 0.45 * k));
    } };
    L.push(field([...c, 0.045], (x, y, z) => {
      const p = V.sub([x, y, z], c), h = V.dot(p, t), r = Math.sqrt(max(0, V.dot(p, p) - h * h));
      return max((h - 0.0155 - 0.006 * (1 - (r / 0.032) ** 2)) * 0.9, r - 0.0335, -h);
    }, { paint: glass, bone: H, k: 0.0008 }));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.5, F = [V.norm(V.cross([0, 1, 0], t)), V.norm(V.cross(t, V.cross([0, 1, 0], t)))];
      L.push(ball(V.mad(V.mad(V.mad(c, F[0], cos(a) * 0.0445), F[1], sin(a) * 0.0445), t, 0.0105), [0.0052, 0.0052, 0.0045], { paint: IRON, k: 0.001, bone: H }));
    }
    // a lid: half a dish of iron on a hinge along the brow
    const lid = [s * EYE, 2.874, 0.206], F = V.norm([s * 0.2, -0.32, 1]);
    L.push(field([...V.mad(lid, F, 0.02), 0.065], (x, y, z) => {
      const p = V.sub([x, y, z], lid), u = V.dot(p, V.norm(V.cross([0, 1, 0], F))), v = V.dot(p, F), w = V.dot(p, V.cross(F, V.norm(V.cross([0, 1, 0], F))));
      return max(abs(w + 6 * u * u - 0.0 + 3.5 * v * v) - 0.0032, hypot(u, v * 1.15) - 0.046, -v - 0.002) * 0.8;
    }, { paint: IRON, k: 0.001, bone: J.lids, stiff: true }));
    L.push(bar(V.add(lid, [-0.043, 0.002, s * 0.007]), V.add(lid, [0.043, 0.002, -s * 0.007]), 0.0062, 0.0062, { paint: DARK, k: 0.002, bone: H }));
    // eyebrows, what the fire has left of them
    for (let i = 0; i < 16; i++) {
      const u = (i + 0.5) / 16, x = s * lerp(0.024, 0.108, u), y = 2.899 + 0.01 * sin(u * 2.6) - 0.022 * u * u, z = 0.2125 - 5.2 * x * x + 0.45 * (u > 0.6 ? 0 : 0), l = 0.012 + 0.012 * hash(i, 3, s + 2);
      L.push(rope([[x, y - 0.004, z - 0.008], [x + s * 0.006, y + 0.002, z + 0.004], [x + s * (0.008 + l * 0.6), y + 0.004 + l * 0.35 * (1 - u), z + 0.004]], [0.0034, 0.003, 0.0008], { n: 5, k: 0.002, paint: HAIR, bone: H }));
    }
    // ears, and what she hangs in them
    L.push(ball([s * 0.132, 2.795, 0.015], [0.013, 0.036, 0.023], { ...S, k: 0.008, to: [0.12 * s, 1, -0.2] }), cut(ball([s * 0.143, 2.797, 0.02], [0.007, 0.021, 0.0125], { k: 0.005, to: [0.12 * s, 1, -0.2] })), ball([s * 0.132, 2.757, 0.022], [0.009, 0.013, 0.01], { ...S, k: 0.006 }));
    L.push(ring([s * 0.136, 2.739, 0.022], 0.0088, 0.0022, { to: [0, 0, 1], paint: BRASS, k: 0.001, bone: H }));
    L.push(field([s * 0.137, 2.711, 0.022, 0.03], (x, y, z) => {
      const h = y - 2.692, r = hypot(x - s * 0.137, z - 0.022), R = 0.0085 + 0.007 * smooth(0.02, 0, h) ** 2 + 0.002 * smooth(0.026, 0.018, h);
      return max(abs(r - R * smooth(0.036, 0.026, h)) - 0.0026, h - 0.036, -h) * 0.8;
    }, { paint: BRASS, k: 0.001, bone: H }), ball([s * 0.137, 2.695, 0.022], 0.0052, { paint: IRON, k: 0.001, bone: H }));
  }
  // ───── grey hair that would not stay under
  for (const s of [1, -1])
    for (let i = 0; i < 17; i++) {
      const q = j => hash(i, j, s + 3, 5), y = 2.893 - 0.0045 * i, z = 0.1 - 0.0098 * i, x = s * (0.114 + 0.012 * sin((i / 16) * 3.1)), len = 0.6 + 0.8 * q(6);
      L.push(rope([[x - s * 0.01, y + 0.015, z + 0.006], [x + s * (0.012 + 0.008 * q(1)), y - 0.03 * len, z + 0.014 * (q(2) - 0.5)], [x + s * (0.006 + 0.022 * q(3)), y - 0.085 * len, z - 0.006 + 0.03 * (q(4) - 0.5)], [x + s * (-0.004 + 0.04 * q(5)), y - 0.14 * len, z - 0.004 + 0.02 * (q(7) - 0.5)]], [0.0042, 0.0046, 0.0034, 0.0008], { n: 10, k: 0.003, paint: HAIR, bone: H }));
    }
  // ───── the kerchief, bound low, knotted at the nape
  const edge = (x, y, z) => y - (2.927 + 0.18 * (z - 0.19) - 0.62 * max(0, abs(x) - 0.05) * smooth(0.2, 0.05, z)); // above this it is cloth
  L.push(field([0, 2.86, 0.03, 0.21], (x, y, z) => {
    const k0 = hypot(x / 0.141, (y - 2.872) / 0.145, (z - 0.037) / 0.166), d = (k0 - 1) * 0.143;
    return max(d - folds(x, y, z), -d - 0.012, -(edge(x, y, z) + 0.003 * sin(x * 60)) * 0.8) * 0.85;
  }, { paint: KERCH, k: 0.003, bone: H }));
  L.push(rope([[-0.128, 2.845, 0.105], [-0.093, 2.908, 0.176], [0, 2.93, 0.21], [0.093, 2.908, 0.176], [0.128, 2.845, 0.105]], [0.0072, 0.0082, 0.0085, 0.0082, 0.0072], { n: 26, k: 0.006, paint: KERCH, bone: H })); // rolled at the front
  L.push(ball([0, 2.835, -0.115], [0.078, 0.062, 0.052], { paint: KERCH, k: 0.03, bone: H, bump: folds, amp: 0.01 })); // the hair is up under it
  // the knot, and the two ends of it
  L.push(ring([0, 2.768, -0.146], 0.02, 0.0125, { to: V.norm([1, 0.25, 0.2]), paint: KERCH, k: 0.004, bone: H }), ball([0, 2.766, -0.15], [0.03, 0.017, 0.018], { paint: KERCH, k: 0.006, bone: H, bump: (x, y, z) => 0.0025 * sin(x * 190 + y * 120), amp: 0.004 }));
  for (const s of [1, -1]) {
    const T = [[s * 0.012, 2.768, -0.15], [s * 0.034, 2.72, -0.178], [s * 0.05, 2.64, -0.188 - 0.006 * s], [s * 0.052, 2.55, -0.186], [s * (0.062 + 0.012 * s), 2.475 - 0.02 * s, -0.182]];
    for (let i = 0; i < 4; i++) L.push(limb(T[i], T[i + 1], [[0, [0.013, 0.027, 0.034, 0.033][i], [0.0085, 0.0075, 0.0065, 0.006][i]], [1, [0.027, 0.034, 0.033, 0.014][i], [0.0075, 0.0065, 0.006, 0.0045][i]]], { side: [1, 0, 0.35 * s], paint: KERCH, k: 0.012, bone: [[[H, J.ker0][min(i, 1)], 0], [[J.ker0, J.ker0, J.ker1, J.ker1][i], 0.9]], bump: (x, y, z) => 0.0035 * sin(x * 150 + 12 * y * s + 2 * sin(y * 40)), amp: 0.005 }));
  }
  // ───── the pipe
  const p0 = [0.036, 2.7205, 0.196], p1 = [0.05, 2.713, 0.255], p2 = [0.062, 2.7, 0.3];
  L.push(rope([p0, p1, p2], [0.0048, 0.0052, 0.0075], { n: 10, k: 0.001, paint: CLAY, bone: K }));
  L.push(limb([0.063, 2.693, 0.304], [0.066, 2.744, 0.313], [[0, 0.012, 0.012], [0.35, 0.0195, 0.0195], [0.8, 0.02, 0.02], [1, 0.0175, 0.0175]], { k: 0.004, paint: CLAY, bone: K }));
  L.push(cut(ball([0.066, 2.756, 0.3145], [0.0145, 0.02, 0.0145], { k: 0.001, paint: mix(CLAY, { c: [0.03, 0.025, 0.02] }), bone: K })), ball([0.066, 2.7425, 0.3125], [0.0142, 0.007, 0.0142], { k: 0.001, paint: mix(EMBER, { bump: (x, y, z) => 0.002 * noise(x * 260, y * 260, z * 260, 3), amp: 0.003 }), bone: K }));
  return make(new Group(L, { k: 0.004 }), { h: 0.0042, tris: 10500, tris2: 1300, name: 'tamsin, head', edge: 0.03, hue: 0, ao: 0.3 });
};
