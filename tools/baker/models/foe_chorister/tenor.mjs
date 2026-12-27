// The tenor: the right arm grown into the bill of a sawfish, and for a halo the lid of a cask, bound on behind his head with cord. The lid is tenor_halo.mjs.
import { Group, TAU, V, ball, clamp, curve, field, hash, lerp, limb, noise, rope, smooth } from '../../sdf.mjs';
import { join, make } from '../../mesh.mjs';
import { f3, n3, over } from '../../matter.mjs';
import { strips } from '../../strips.mjs';
import { B, LAY } from './frame.mjs';
import { EL, HILT, SWOLLEN, WR, mixc } from './grown.mjs';
import halo, { fine as onHalo } from './tenor_halo.mjs';
const { abs, max, min, sin, cos, sqrt, floor, round, hypot, atan2, PI } = Math;

// ───── the bill. It lies in a frame of its own: X across, from tooth to tooth, the outer edge hanging a little; Y out of its upper face; Z along
const TIP = 1.15, Z0 = 0.05, ROLL = 0.42, X = [cos(ROLL), sin(ROLL), 0], Y = [-sin(ROLL), cos(ROLL), 0];
const mid = z => [HILT[0] + 0.007 * sin(((z - Z0) / (TIP - Z0)) * 4.2), HILT[1] + 0.012 * sin(((z - Z0) / (TIP - Z0)) * PI), z];
const T = z => clamp((z - Z0) / (TIP - Z0));
// half as wide as the hand was, nearly parallel for most of its length, worn to a blunt point; a bite is gone from the outer edge
const half = (z, s) => { const t = T(z); return (lerp(0.053, 0.0245, t ** 1.15) * sqrt(max(0, 1 - max(0, (t - 0.9) / 0.1) ** 2.2)) + 0.0016 * noise(z * 21, s * 3, 1, 5)) - (s < 0 ? 0.011 * smooth(0.03, 0.008, abs(z - 0.735)) : 0.006 * smooth(0.02, 0.005, abs(z - 0.93))); };
const thick = z => lerp(0.0125, 0.0052, T(z) ** 0.8) * sqrt(max(0.02, 1 - max(0, (T(z) - 0.93) / 0.07) ** 2));
export const onBill = (x, y, z) => V.add(V.add(mid(z), V.mul(X, x)), V.mul(Y, y));
// teeth: which are there, how long, and how they stand. Those that are gone have left their sockets
const TEETH = [];
for (const s of [1, -1]) for (let i = 0; i < 17; i++) {
  const h = k => hash(i, s + 3, k, 81), t = 0.115 + i * 0.0515 + (s > 0 ? 0.012 : 0) + 0.008 * (h(1) - 0.5), z = lerp(Z0, TIP, t), full = lerp(0.034, 0.05, smooth(0, 0.3, t)) * lerp(1, 0.62, smooth(0.55, 1, t)), gone = h(2) < 0.13 && i > 1, broken = !gone && h(3) < 0.2;
  TEETH.push({ s, z, t, gone, broken, long: full * (broken ? 0.3 + 0.25 * h(4) : 0.86 + 0.24 * h(5)), lean: 0.12 + 0.24 * (h(6) - 0.35), dip: 0.3 * (h(7) - 0.5), id: i + (s > 0 ? 0 : 20) });
}
const socket = (x, z) => { let d = 9; for (const q of TEETH) if (q.s * x > 0) d = min(d, hypot((z - q.z) / 1.25, abs(x) - half(q.z, q.s) + 0.002)); return d; };
const OLD = { c: [0.7, 0.62, 0.47], rough: 0.4, metal: 0, soft: 0.3, lay: LAY.ivory, scl: 9 };
function bill() {
  // round its cross-section: two low ridges on each face with a furrow between them, as on the real one
  const C = [[1, 0], [0.74, 0.62], [0.36, 1], [0, 0.74], [-0.36, 1], [-0.74, 0.62], [-1, 0], [-0.74, -0.62], [-0.36, -1], [0, -0.74], [0.36, -1], [0.74, -0.62], [1, 0]], zs = [Z0, 0.12, 0.2, 0.29, 0.38, 0.47, 0.56, 0.65, 0.705, 0.728, 0.748, 0.775, 0.85, 0.92, 0.945, 1.0, 1.06, 1.105, 1.132, 1.146, TIP];
  const us = C.map((_, i) => i / 12), at = (u, v) => { const z = v * (TIP - Z0) + Z0, q = u * 12, i = min(floor(q + 1e-6), 11), f = q - i, x = lerp(C[i][0], C[i + 1][0], f), y = lerp(C[i][1], C[i + 1][1], f); return onBill(x * half(z, x < 0 ? -1 : 1), y * thick(z), z); };
  return {
    nu: 12, nv: zs.length - 1, us, vs: zs.map(z => (z - Z0) / (TIP - Z0)), closed: true, turn: true, under: 0, seed: 1, far: 84, paint: OLD, bones: () => [[13, 1]], at,
    flat: (u, v) => { const q = u * 12, i = min(floor(q + 1e-6), 11); return [lerp(C[i][0], C[i + 1][0], q - i) * 0.05 + (u > 0.5 ? 0.3 : 0), v * (TIP - Z0)]; },
    fine: (x, y, u) => { const z = y + Z0, a = x > 0.15 ? x - 0.3 : x, e = abs(a) / 0.05, d = socket(a / 0.05 * half(z, a < 0 ? -1 : 1), z); return 0.0004 * sin(z * 560 + 24 * e * e + 5 * n3(a * 40, z * 9, 1, 91)) + 0.0007 * n3(a * 260, z * 7, 2, 92) - 0.0014 * smooth(0.12, 0.02, abs(n3(a * 95, z * 3.4, 3, 93))) * smooth(0, 0.3, n3(a * 20, z * 5, 4, 94)) + 0.0022 * smooth(0.014, 0.0085, d) - 0.0035 * smooth(0.0075, 0.004, d); },
    last(t, u, v, side, F) {
      const z = F[1] + Z0, a = F[0] > 0.15 ? F[0] - 0.3 : F[0], e = abs(a) / 0.05, d = socket(a / 0.05 * half(z, a < 0 ? -1 : 1), z), g = n3(a * 420, z * 60, 5, 95), b = f3(a * 30, z * 8, 6, 96), lines = 0.5 + 0.5 * sin(z * 140 + 12 * e * e + 4 * n3(a * 30, z * 6, 1, 97)), long = n3(a * 170, z * 4, 7, 98);
      let c = V.lerp([0.7, 0.645, 0.53], [0.47, 0.39, 0.285], clamp(0.25 + 0.5 * b + 0.13 * long + 0.35 * smooth(0.5, 0.1, abs(e - 0.02))));
      c = V.lerp(c, [0.33, 0.25, 0.17], 0.4 * smooth(0.55, 1, lines) * smooth(1.0, 0.6, e));
      // rubbed pale along both ridges and at the point, brown where it leaves the flesh
      c = V.lerp(c, [0.86, 0.8, 0.66], 0.75 * smooth(0.2, 0.0, abs(e - 0.36) + 0.12 * b) + 0.5 * smooth(0.75, 1, T(z) + 0.1 * b));
      c = V.lerp(c, [0.12, 0.085, 0.06], 0.85 * smooth(0.12, 0.02, abs(n3(a * 95, z * 3.4, 3, 93))) * smooth(0, 0.3, n3(a * 20, z * 5, 4, 94)));
      c = V.lerp(c, [0.2, 0.085, 0.055], 0.85 * smooth(0.3, 0.1, z + 0.09 * b + 0.05 * long));
      // the gum round every tooth, and the black hole where one is gone
      c = V.lerp(c, [0.3, 0.17, 0.11], 0.85 * smooth(0.0165, 0.01, d));
      c = V.lerp(c, [0.05, 0.03, 0.025], smooth(0.0085, 0.0055, d));
      // long scratches from the stones of the floor
      const sc = smooth(0.8, 0.95, n3(a * 300 + z * 22, z * 2.5, 9, 99)) * smooth(0.45, 0.8, T(z)); c = V.lerp(c, [0.9, 0.85, 0.74], 0.6 * sc);
      t.c = V.mul(c, (0.94 + 0.12 * g) * lerp(0.6, 1, t.ao)); t.rough = clamp(0.36 + 0.2 * b + 0.12 * g + 0.2 * smooth(0.3, 0.1, z), 0.16, 0.9);
    },
  };
}
function tooth({ s, z, gone, broken, long, lean, dip, id }) {
  if (gone) return [];
  const w = half(z, s), O = V.norm(V.add(V.add(V.mul(X, s), [0, 0, lean]), V.mul(Y, dip * 0.25))), U = V.norm(V.sub([0, 0, 1], V.mul(O, O[2]))), N = V.cross(O, U), chord = 0.0085 * (long > 0.04 || broken ? 1.08 : 0.92), vs = broken ? [0, 0.86, 1] : [0, 0.52, 1], R = broken ? [1, 0.86, 0.1] : [1, 0.86, 0.05], K = vs.length - 1, base = onBill(s * (w - 0.008), 0, z), L = long + 0.008, crook = 0.0035 * (hash(id, 9, 1, 81) - 0.4);
  // flat as a chisel: a keen edge in front, a furrow behind, where the next one wore against it
  return [{
    nu: 4, nv: K, vs, closed: true, turn: s > 0, under: 0, seed: id, sparse: [[0, 2, 4], [0, K]], paint: OLD, bones: () => [[13, 1]],
    at: (u, v, q, j) => { let i = 1; while (i < K && vs[i] < v - 1e-6) i++; const f = clamp((v - vs[i - 1]) / (vs[i] - vs[i - 1])), r = lerp(R[i - 1], R[i], f), a = u * TAU, x = cos(a) * chord * r, y = sin(a) * 0.0041 * lerp(r, 1, 0.25) * (r < 0.2 ? r * 3 : 1); return V.mad(V.mad(V.mad(base, O, L * (v + (broken && i > 1 ? 0.06 * cos(a) : 0))), U, x - crook * v * v * 4), N, y * s); },
    flat: (u, v) => [u * 0.036, v * L], fine: (x, y, u, v) => 0.00035 * n3(x * 300, y * 40, id, 101) - 0.0012 * smooth(0.1, 0, abs(u - 0.5)) * smooth(0.95, 0.6, v),
    last(t, u, v) { const y = v * L, g = n3(u * 30, y * 300, id, 102), b = n3(u * 7, y * 60, id, 103); let c = V.lerp([0.4, 0.26, 0.15], [0.84, 0.78, 0.64], smooth(0.1, 0.55, v + 0.12 * b)); c = V.lerp(c, [0.13, 0.07, 0.05], 0.9 * smooth(0.3, 0.14, v)); if (broken) c = V.lerp(c, [0.3, 0.2, 0.13], 0.7 * smooth(0.85, 0.97, v)); c = V.lerp(c, [0.3, 0.2, 0.12], 0.6 * smooth(0.12, 0.02, abs(b)) * smooth(0.2, 0.5, v)); t.c = V.mul(c, (0.95 + 0.12 * g) * lerp(0.55, 1.03, t.ao)); t.rough = lerp(0.55, 0.26, v) + 0.1 * g; },
  }];
}

// ───── the sleeve it has grown through: the wrist swollen to twice its width, the bones of a hand still spread under the skin, and a lip that has split and rolled back
const lipAt = a => 0.142 + 0.011 * sin(a * 2 + 0.6) + 0.02 * max(0, sin(a * 3 + 1.1)) ** 3 + 0.004 * sin(a * 7 + 2);
const across = p => { const c = mid(clamp(p[2], Z0, TIP)), d = V.sub(p, c); return [V.dot(d, X), V.dot(d, Y)]; };
const sleeve = (x, y, z) => { const [a, b] = across([x, y, z]), w = half(max(z, 0.1), 1), h = thick(max(z, 0.1)), g = atan2(b / h, a / w); return { g, d: hypot(max(abs(a) - max(w - h, 0), 0), b) - h }; };
function flesh() {
  const S = SWOLLEN(51, p => { const { g } = sleeve(...p); return smooth(0.0125, -0.004, lipAt(g) - p[2]) * smooth(0.03, 0.09, p[2]); }), a = V.lerp(EL, WR, 0.7), list = [
    limb(a, WR, [[0, 0.0265, 0.027], [0.35, 0.029, 0.03], [0.75, 0.0375, 0.036], [1, 0.043, 0.036]], { paint: S, bone: [[12, 0], [12, 0.5], [13, 1]], k: 0.01, side: X }),
    ball(V.add(WR, [0.004, -0.004, 0.008]), [0.048, 0.034, 0.046], { paint: S, side: X, to: Y, bone: 13, k: 0.022 }),
    // it broadens into the bill
    limb([HILT[0] + 0.004, HILT[1] + 0.004, 0.005], [...mid(0.12).slice(0, 2), 0.13], [[0, 0.047, 0.034], [0.5, 0.056, 0.026], [1, 0.0605, 0.0165]], { side: X, paint: S, bone: 13, k: 0.02 }),
    // from there on it lies close, up to the rolled lip
    field([...mid(0.12), 0.1], (x, y, z) => { const { g, d } = sleeve(x, y, z); return max(d - 0.0055, z - lipAt(g) + 0.002, 0.05 - z) * 0.75; }, { paint: S, bone: 13, k: 0.012 }),
    field([...mid(0.13), 0.1], (x, y, z) => { const { g, d } = sleeve(x, y, z), e = z - lipAt(g); return (hypot(d - 0.0035, e < 0 ? e * 0.5 : e) - 0.0078 - 0.0009 * sin(g * 9 + 2)) * 0.75; }, { paint: S, bone: 13, k: 0.007 }),
  ];
  // what were the bones of the hand, fanned out by what grew between them; and the thumb, drawn in to a stump
  for (const [i, u] of [-0.78, -0.27, 0.26, 0.74].entries()) { const e = [0.15, 0.172, 0.166, 0.146][i], w = half(e, 1); list.push(rope([V.add(WR, V.add(V.mul(X, u * 0.02), V.mul(Y, 0.026))), onBill(u * 0.05, 0.029, 0.06), onBill(u * w * 0.98, thick(e) + 0.0075, e - 0.05), onBill(u * w, thick(e) + 0.002, e)], [0.0095, 0.0098, 0.0082, 0.0042], { n: 9, paint: S, bone: 13, k: 0.009 }), ball(onBill(u * 0.053, 0.027, 0.074), [0.0118, 0.0098, 0.013], { paint: S, bone: 13, k: 0.008 })); }
  list.push(rope([V.add(WR, V.mul(X, 0.034)), onBill(0.068, -0.006, 0.045), onBill(0.079, -0.012, 0.085)], [0.0165, 0.0142, 0.0098], { n: 6, paint: S, bone: 13, k: 0.012 }));
  // veins, thick as cord, that feed it
  for (const [j, L] of [[0, [[-0.022, 0.018, -0.07], [-0.034, 0.024, -0.02], [-0.043, 0.0215, 0.03], [-0.05, 0.0125, 0.085], [-0.047, 0.0095, 0.13]]], [1, [[0.016, 0.022, -0.06], [0.008, 0.035, -0.01], [0.014, 0.0315, 0.04], [0.0, 0.0215, 0.09], [0.004, 0.0125, 0.135]]]].entries().map(([j, q]) => [j, q[1]])) list.push(rope(L.map(([x, y, z]) => (z < 0.0 ? V.add(V.lerp(WR, EL, -z * 2.2), V.add(V.mul(X, x), V.mul(Y, y))) : onBill(x, y, z))), [0.0028, 0.0046, 0.0042, 0.0038, 0.002], { n: 12, paint: over(S, { look(t) { mixc(t, [0.2, 0.13, 0.24], 0.6); } }), bone: 13, k: 0.004 }));
  return make(new Group(list), { h: 0.0036, tris: 610, tris2: 140, hue: 0, reach: 0.008, name: 'the sleeve' });
}
export const weapon = () => join(flesh(), strips([bill(), ...TEETH.flatMap(tooth)], { tris2: 330, cell: 0.009, far: 0.09 }));
export const fine = p => (p[0] < -0.4 ? 1.2 : onHalo(p));
export const bones = B;
export default () => join(weapon(), halo());
