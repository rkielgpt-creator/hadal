// The treble: quick, thin, cruel. The right arm grown into a narwhal's tusk, straight through a scallop that was in the way. What stands on her head, the fin
// of a sailfish, is treble_fin.mjs; the net she was brought up in and never got out of is treble_net.mjs.
import { Group, TAU, V, ball, clamp, hash, lerp, limb, noise, ring, rope, smooth } from '../../sdf.mjs';
import { join, make } from '../../mesh.mjs';
import { f3, n3, over } from '../../matter.mjs';
import { strips } from '../../strips.mjs';
import { B, LAY } from './frame.mjs';
import { EL, HILT, SWOLLEN, WR, barnacle, few, only, tube } from './grown.mjs';
import fin from './treble_fin.mjs';
import net from './treble_net.mjs';
const { abs, max, min, sin, cos, sqrt, floor, round, hypot, atan2, PI } = Math;

const H13 = only(13), TIP = 1.353;
// ───── the tusk: seven furrows wind round it to the left; dark with weed at the root, rubbed white where it goes in
const wind = (u, y) => u * 7 + y * 21;
function tusk() {
  const n = 25, z = u => lerp(-0.005, TIP, u), path = Array.from({ length: n + 1 }, (_, i) => { const u = (i / n) ** 0.92, w = z(u); return [HILT[0] + 0.0055 * sin(u * 5), HILT[1] + 0.009 * sin(u * PI) + 0.003 * sin(u * 9), w]; }), fat = v => (v > 0.985 ? lerp(0.0036, 0.0004, (v - 0.985) / 0.015) : lerp(0.0172, 0.0036, clamp(v / 0.985) ** 1.08));
  const T = tube(path, (v, u) => fat(v) * (1 + 0.1 * cos(wind(u, v * 1.36) * TAU) * smooth(1, 0.8, v)), { nu: 7, side: [0, 1, 0], twist: 0, wide: 0.066 });
  return { ...T, sparse: few(7, n, 8), seed: 1, paint: { c: [0.78, 0.72, 0.58], rough: 0.32, metal: 0, soft: 0.35, lay: LAY.bone, scl: 15 }, bones: H13,
    fine: (x, y, u, v) => { const f = wind(u, y), g = abs(((f % 1) + 1) % 1 - 0.5) * 2; return 0.0021 * smooth(0.0, 0.55, 1 - g) * smooth(1, 0.7, v) + 0.0004 * sin(f * TAU * 4) + 0.0003 * n3(x * 200, y * 26, 1, 141); },
    last(t, u, v, side, [x, y]) {
      const f = wind(u, y), g = abs(((f % 1) + 1) % 1 - 0.5) * 2, k = n3(x * 500, y * 130, 2, 142), b = f3(x * 40, y * 9, 3, 143), low = smooth(0.62, 0.06, v + 0.1 * b);
      let c = V.lerp([0.74, 0.68, 0.56], [0.92, 0.89, 0.81], clamp(0.3 + 0.9 * v + 0.3 * b));
      c = V.lerp(c, V.lerp([0.42, 0.32, 0.2], [0.12, 0.1, 0.055], low), smooth(0.42, 0.95, g + 0.12 * b) * lerp(0.3, 0.95, low + 0.25));
      c = V.lerp(c, [0.36, 0.27, 0.16], 0.45 * low * smooth(-0.3, 0.4, b));
      c = V.lerp(c, [0.24, 0.1, 0.07], 0.8 * smooth(0.14, 0.05, v));
      t.c = V.mul(c, (0.95 + 0.12 * k) * lerp(0.5, 1.03, t.ao)); t.rough = clamp(0.46 - 0.26 * v + 0.16 * b + 0.2 * smooth(0.5, 1, g), 0.14, 0.8);
    } };
}

// ───── the scallop. Its hinge is up beside the wrist; ribs run out from there; the hollow side, all nacre, looks at her
const SH = { at: [HILT[0] + 0.002, HILT[1] + 0.004, 0.083], N: V.norm([-0.1, -0.12, 1]) };
SH.D = V.norm(V.sub([-0.42, -0.9, 0], V.mul(SH.N, V.dot([-0.42, -0.9, 0], SH.N)))); SH.S = V.cross(SH.D, SH.N);
const RIBS = 13, FAN = 1.13, LONG = 0.166, HINGE = -0.066;
// a: across the fan -1..1, r: from the hinge to the rim 0..1
const onShell = (a, r, up = 0) => { const q = a * FAN, rr = r * LONG * (1 - 0.13 * a * a - 0.03 * a) * (1 + 0.012 * cos(a * RIBS * PI)), x = sin(q) * rr, y = HINGE + cos(q) * rr, e = clamp(hypot(x / 0.088, (y - 0.012) / 0.088)), dome = 0.031 * sqrt(max(0, 1 - e * e * 0.97)) - 0.012 + 0.0032 * cos(a * RIBS * PI) * smooth(0.12, 0.6, r); return V.add(V.add(V.mad(SH.at, SH.S, x), V.mul(SH.D, y)), V.mul(SH.N, dome + up)); };
function scallop() {
  const nu = RIBS * 2, us = Array.from({ length: nu + 1 }, (_, i) => i / nu), chip = (i, k) => (k && (i === 8 || i === 9) ? 0.88 : k && i === 20 ? 0.94 : 1), out = [], vs = [0.03, 0.36, 0.72, 1], P = { c: [0.75, 0.42, 0.2], rough: 0.5, metal: 0, soft: 0.25, lay: LAY.bone, scl: 17 };
  for (const back of [0, 1]) out.push({ nu, nv: 3, us, vs, turn: !back, far: 72, seed: 2 + back, bones: H13, paint: back ? { ...P, c: [0.8, 0.76, 0.76], rough: 0.2, lay: LAY.nacre, scl: 5 } : P,
    at: (u, v, q, j) => onShell(u * 2 - 1, v * (q === undefined ? 1 : chip(q, j === 3)), back ? -0.0032 * (1 - 0.7 * smooth(0.8, 1, v)) : 0),
    flat: (u, v) => [sin((u * 2 - 1) * FAN) * v * LONG, cos((u * 2 - 1) * FAN) * v * LONG],
    fine: (x, y, u, v) => { const a = u * 2 - 1, r = v * LONG; return (back ? 0.0004 : 0.0011) * cos(a * RIBS * TAU * 2.5) * smooth(0.02, 0.06, r) + (back ? 0 : 0.0008 * ((((r + 0.0015 * n3(a * 9, r * 60, 1, 144)) / 0.0085) % 1) - 0.5)) + 0.0004 * n3(x * 260, y * 260, back, 145); },
    last(t, u, v) {
      const a = u * 2 - 1, r = v * LONG, rib = 0.5 + 0.5 * cos(a * RIBS * PI), g = n3(a * 60, r * 300, 1, 146), b = f3(a * 5, r * 30, 2, 147), k = floor((r + 0.0015 * n3(a * 9, r * 60, 1, 144)) / 0.0125), band = hash(k, 3, 1, 9), hole = hypot(sin(a * FAN) * r, HINGE + cos(a * FAN) * r), crack = smooth(0.1, 0.02, abs(n3(atan2(sin(a * FAN) * r, HINGE + cos(a * FAN) * r) * 2.4, 1 + hole * 5, 3, 148))) * smooth(0.055, 0.02, hole);
      let c;
      if (back) { c = V.lerp([0.86, 0.8, 0.78], [0.6, 0.45, 0.55], clamp(0.3 + 0.6 * b + 0.4 * smooth(0.6, 1, v))); c = V.lerp(c, [0.78, 0.45, 0.26], 0.6 * smooth(0.8, 0.97, v)); c = V.lerp(c, [0.3, 0.12, 0.09], 0.85 * smooth(0.045, 0.02, hole + 0.012 * b)); t.rough = 0.16 + 0.12 * g; }
      else {
        // orange and cream by turns, as the years went; chalk at the hinge, green in the furrows
        c = V.lerp([0.82, 0.4, 0.15], [0.9, 0.78, 0.58], clamp(1.5 * band - 0.35 + 0.35 * b)); c = V.lerp(c, [0.6, 0.2, 0.1], 0.5 * smooth(0.7, 0.2, rib) * smooth(0.15, 0.5, v)); c = V.lerp(c, [0.92, 0.88, 0.78], 0.6 * smooth(0.6, 1, rib) * smooth(0.6, -0.2, b)); c = V.lerp(c, [0.17, 0.17, 0.08], 0.6 * smooth(0.5, 0.1, rib) * smooth(-0.1, 0.3, b)); c = V.lerp(c, [0.8, 0.74, 0.63], 0.8 * smooth(0.2, 0.05, v)); t.rough = 0.5 + 0.15 * g;
      }
      c = V.lerp(c, [0.06, 0.035, 0.03], 0.9 * crack);
      t.c = V.mul(c, (0.92 + 0.14 * g) * lerp(0.4, 1.05, t.ao));
    } });
  // the two ears of the hinge
  for (const s of [1, -1]) for (const back of [0, 1]) out.push({ nu: 1, nv: 1, turn: (s > 0) !== !!back, far: 2, seed: 6, bones: H13, paint: P, at: (u, v) => V.add(V.add(V.mad(SH.at, SH.S, s * lerp(0.001, 0.036 - 0.008 * v, u)), V.mul(SH.D, HINGE - 0.005 + v * lerp(0.012, 0.02, u))), V.mul(SH.N, -0.008 + (back ? -0.0028 : 0))), flat: (u, v) => [u * 0.035, v * 0.015], fine: (x, y) => 0.0008 * sin(x * 1500), last(t) { const g = n3(t.p[0] * 200, t.p[1] * 200, t.p[2] * 200, 149); t.c = V.mul(V.lerp([0.7, 0.42, 0.24], [0.86, 0.76, 0.6], 0.5 + 0.7 * g), lerp(0.4, 1, t.ao)); t.rough = 0.55; } });
  return out;
}

// ───── the root: a wrist drawn out thin, all cords, that spreads its last strength over the back of the shell; and where the tusk comes out in front, a raw ring
function flesh() {
  const S = SWOLLEN(52, p => max(smooth(0.098, 0.112, p[2]), 0.9 * smooth(0.058, 0.078, p[2]) * smooth(0.034, 0.05, hypot(p[0] - HILT[0], p[1] - HILT[1])))), a = V.lerp(EL, WR, 0.7), back = (x, y) => V.add(V.add(V.mad(SH.at, SH.S, x), V.mul(SH.D, y)), V.mul(SH.N, -0.0065)), list = [
    limb(a, WR, [[0, 0.0262, 0.0265], [0.45, 0.0245, 0.026], [0.8, 0.029, 0.029], [1, 0.0325, 0.031]], { paint: S, bone: [[12, 0], [12, 0.5], [13, 1]], k: 0.01 }),
    ball(V.add(WR, [-0.003, -0.004, 0.006]), [0.034, 0.032, 0.036], { paint: S, bone: 13, k: 0.016 }),
    limb([HILT[0] + 0.002, HILT[1] + 0.002, 0.0], [HILT[0], HILT[1], 0.082], [[0, 0.031, 0.03], [0.55, 0.0255, 0.0255], [1, 0.03, 0.03]], { paint: S, bone: 13, k: 0.014 }),
    ring([HILT[0] + 0.002, HILT[1] + 0.004, 0.107], 0.0205, 0.0072, { to: SH.N, paint: S, bone: 13, k: 0.005, bump: (x, y, z) => 0.0022 * noise(x * 120, y * 120, z * 60, 4), amp: 0.003 }),
  ];
  // cords that hold the shell from behind, spread like fingers, and what little skin there is between them
  for (const [i, q] of [-1.05, -0.45, 0.2, 0.85, 1.7, 2.75, -2.0].entries()) { const r = [0.068, 0.076, 0.079, 0.07, 0.058, 0.05, 0.054][i], d = [sin(q), cos(q)]; list.push(rope([V.add(WR, [d[0] * 0.012, 0.004, 0.012]), V.add([HILT[0], HILT[1], 0.05], V.add(V.mul(SH.S, d[0] * 0.025), V.mul(SH.D, d[1] * 0.025))), V.add(back(d[0] * r * 0.62, d[1] * r * 0.62), V.mul(SH.N, 0.004)), back(d[0] * r, d[1] * r)], [0.0078, 0.0068, 0.0056, 0.0026], { n: 8, paint: S, bone: 13, k: 0.009 })); }
  return make(new Group(list), { h: 0.0034, tris: 560, tris2: 130, hue: 0, reach: 0.007, name: 'the root' });
}
const settled = () => [[[0.05, 0.045], 0.0105, 1], [[0.063, 0.026], 0.0075, 2], [[-0.035, 0.066], 0.008, 3]].flatMap(([[x, y], r, id]) => { const a = atan2(x, y - HINGE) / FAN, R = hypot(x, y - HINGE) / LONG, p = onShell(a, R), q = onShell(a + 0.05, R), k = onShell(a, R + 0.05); return barnacle(p, V.norm(V.mul(V.cross(V.sub(q, p), V.sub(k, p)), 1)), r, 60 + id, { nu: 6, bones: H13 }); });
export const weapon = () => join(flesh(), strips([tusk(), ...scallop(), ...settled()], { cell: 0.008, far: 0.09 }));
export const bones = B;
export const fine = 1.1;
export default () => join(weapon(), fin(), net());
