// What Vesper has about her: a plait gone grey, with a ribbon in it; the keys of two towers; soup, for whoever is on watch; and in the pocket of her apron,
// on its needles, a glove. It is the left one. It has been the left one for forty years
import { Group, TAU, ball, bar, box, cut, drum, field, lathe, limb, ring, rope } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { copper } from '../../matter.mjs';
import { BELT, BRASS, CHALK, CHEST, HEMP, HIPS, IRON, LAY, RIM, RUST, STEEL, V, clamp, hash, iron, lerp, noise, over, sailcloth, smooth, stain, wool } from './_rig.mjs';
import { meets } from '../../drape.mjs';
import { BEHIND, HAIR, RING } from './vesper_chains.mjs';
import { dressed } from './vesper_body.mjs';
import { locks } from './vael_hair.mjs';
const { sin, cos, abs, max, min, atan2, hypot, PI } = Math;

// ───── three strands that change places. It comes out from under the kerchief behind her left ear and lies over the shoulder
function plait() {
  const G = [], W = locks([0.46, 0.45, 0.42], 0.3), P = [[0.05, 1.845, 0.03], [0.084, 1.77, 0.066], ...HAIR[0][1].map(p => p.slice()), [0.128, 1.06, 0.215]], way = u => { const q = clamp(u) * (P.length - 1), k = min(Math.floor(q), P.length - 2), f = q - k, a = P[max(k - 1, 0)], b = P[k], c = P[k + 1], d = P[min(k + 2, P.length - 1)]; return [0, 1, 2].map(e => 0.5 * (2 * b[e] + (c[e] - a[e]) * f + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * f * f + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * f * f * f)); };
  const N = 96, turns = 8.5, bones = [[CHEST, 0], [22, 0.28], [23, 0.45], [24, 0.66], [25, 0.88]], thick = u => lerp(1.12, 0.66, u) * smooth(1.02, 0.94, u);
  for (let s = 0; s < 3; s++) {
    const L = [];
    for (let i = 0; i <= N; i++) {
      const u = (i / N) * 0.93, p = way(u), d = V.norm(V.sub(way(u + 0.01), way(u - 0.01))), n = V.norm(V.sub([0.25, 0, 1], V.mul(d, V.dot([0.25, 0, 1], d)))), x = V.cross(d, n), a = (u * turns + s / 3) * TAU, k = thick(u);
      L.push(V.mad(V.mad(p, x, sin(a) * 0.0158 * k), n, sin(2 * a) * 0.0072 * k + 0.004));
    }
    G.push(rope(L, [0.0128, 0.0125, 0.0118, 0.0105, 0.0092, 0.0078], { n: N, k: 0.0014, paint: W, bone: bones }));
  }
  // tied off with red wool, and the end of it loose
  const e = way(0.935), d = V.norm(V.sub(way(0.95), way(0.92))), red = { c: [0.44, 0.06, 0.042], rough: 0.95, lay: LAY.wool, scl: 9 };
  for (let i = 0; i < 4; i++) G.push(ring(V.mad(e, d, -0.012 + i * 0.0068), 0.0118, 0.0042, { to: V.add(d, [0.05 * (i - 1), 0, 0.03]), k: 0.001, paint: red, bone: 25 }));
  for (const s of [1, -1]) G.push(rope([V.mad(e, d, -0.004), V.add(e, [s * 0.026, 0.012, 0.014]), V.add(e, [s * 0.034, -0.014, 0.018]), V.add(e, [s * 0.004, -0.004, 0.014])], 0.0036, { n: 12, k: 0.001, paint: red, bone: 25 }), rope([V.mad(e, d, 0), V.add(e, [s * 0.014, -0.03, 0.016]), V.add(e, [s * 0.02, -0.07, 0.014])], [0.0036, 0.0034, 0.002], { n: 8, k: 0.001, paint: red, bone: 25 }));
  for (let i = 0; i < 7; i++) { const q = j => hash(i, j, 3, 17) - 0.5, a = V.mad(e, d, 0.006); G.push(rope([a, V.add(a, [q(1) * 0.03, -0.035, q(2) * 0.018]), V.add(a, [q(1) * 0.05, -0.08 - 0.03 * hash(i, 5, 1, 1), q(2) * 0.03])], [0.0062, 0.0062, 0.0008], { n: 8, k: 0.004, paint: W, bone: 25 })); }
  return G;
}
// ───── the keys: two towers, two store rooms, and one that fits nothing any more
function keys(at) {
  const [P] = [HAIR[2][1]], b = 30, G = [], top = at(-1.18, 0.965, 0.006), R = V.add(P[0], [0, -0.03, 0.004]), H = { stiff: true };
  G.push(rope([V.add(top, [0.004, 0.03, -0.004]), top, V.add(P[0], [0.002, 0.012, 0])], [0.006, 0.0062, 0.0058], { k: 0.001, n: 8, paint: BELT, bone: [[HIPS, 0.3], [b, 1]] }));
  G.push(ring(R, 0.0345, 0.0042, { ...H, to: V.norm([1, 0, 0.35]), paint: IRON, k: 0.001, bone: b }));
  const K = [[-0.35, 0.135, 0], [-0.16, 0.118, 1], [0.02, 0.15, 2], [0.2, 0.11, 3], [0.36, 0.092, 4]], side = V.norm([-0.35, 0, 1]);
  K.forEach(([a, long, i]) => {
    const o = V.add(V.mad(R, side, sin(a * 1.7) * 0.03), [(i - 2) * 0.0034, -cos(a * 1.7) * 0.036, 0]), d = V.norm([(i - 2) * 0.05, -1, a * 0.32]), f = V.norm(V.cross(d, [i & 1 ? 1 : 0.4, 0, i & 1 ? 0.2 : 1])), e = V.mad(o, d, long), paint = i === 2 ? BRASS : i & 1 ? RUST : IRON, S = { ...H, paint, bone: [b, b + 1, b + 1, b, b][i] };
    G.push(ring(V.mad(o, d, 0.012), 0.0135, 0.0036, { ...S, to: V.cross(d, f), k: 0.001 }), bar(V.mad(o, d, 0.026), e, 0.0047, 0.0042, { ...S, k: 0.002 }), drum(V.mad(o, d, 0.033), 0.0068, 0.0024, 0.001, { ...S, to: d, k: 0.001 }));
    for (const [q, w] of [[0.007, 0.018], [0.021, 0.013 + 0.004 * (i & 1)]]) G.push(box(V.mad(V.mad(e, d, -q), f, w / 2 + 0.002), [w / 2, 0.0044, 0.0021], 0.0006, { ...S, side: f, to: d, k: 0.001 }));
  });
  return G;
}
// ───── a tin with a lid, that has been on the stove too often
function pot(at) {
  const P = HAIR[3][1], b = 34, G = [], H = { stiff: true }, c = V.add(P[1], [0.012, -0.045, 0]), TIN = stain(copper({ c: [0.36, 0.35, 0.33], brown: 0.5, green: 0.1, dents: 0.9, polish: 0.3, seed: 15 }), { kind: 'soot', from: [V.add(c, [0, -0.05, 0]), V.add(c, [0.03, -0.05, 0.03])], long: 0.1, wide: 0.05, amount: 0.8 }), B = { ...H, paint: TIN, bone: b + 1 };
  const dent = (a, y) => -0.0055 * smooth(0.03, 0, hypot((a - 1.9) * 0.055, y + 0.012)) - 0.0035 * smooth(0.024, 0, hypot((a + 0.6) * 0.055, y - 0.015));
  G.push(lathe(c, [[0.003, -0.052], [0.053, -0.052], [0.0565, -0.044], [0.0575, 0.03], [0.06, 0.036], [0.0555, 0.038]], 0.0024, { ...B, warp: dent, reach: 0.01, k: 0.002 }), drum(V.add(c, [0, -0.008, 0]), 0.0535, 0.043, 0.006, { ...B, k: 0.002 }));
  G.push(lathe(c, [[0.061, 0.037], [0.0615, 0.045], [0.045, 0.053], [0.02, 0.057], [0.003, 0.058]], 0.0026, { ...B, k: 0.001 }), ball(V.add(c, [0, 0.064, 0]), 0.0088, { ...H, bone: b + 1, paint: BRASS, k: 0.002 }));
  for (const s of [1, -1]) G.push(ball(V.add(c, [0, 0.022, s * 0.0585]), [0.004, 0.0085, 0.0055], { ...H, bone: b + 1, paint: RIM, k: 0.001 }));
  // the bail, and a strap up to under the wool
  const top = V.add(c, [0, 0.118, 0]);
  G.push(rope([V.add(c, [0, 0.022, 0.063]), V.add(c, [0, 0.075, 0.052]), top, V.add(c, [0, 0.075, -0.052]), V.add(c, [0, 0.022, -0.063])], 0.0029, { ...H, n: 20, k: 0.001, paint: IRON, bone: b + 1 }));
  const a = at(1.78, 0.965, 0.006);
  G.push(rope([V.add(a, [-0.004, 0.03, 0]), a, V.add(top, [0, 0.006, 0]), V.add(top, [0.006, -0.006, 0]), V.add(top, [0.004, 0.02, 0.004])], [0.0058, 0.006, 0.0056, 0.0056, 0.005], { n: 14, k: 0.001, paint: BELT, bone: [[HIPS, 0.1], [b, 0.5], [b + 1, 0.9]] }));
  return G;
}
// ───── the pocket, and what looks out of it
function knitting(on) {
  const G = [], b = 39, c = on(0.108, 0.78, 0.002), n = [0.1, 0.12, 0.98], up = V.norm(V.sub([0, 1, 0], V.mul(n, n[1]))), side = V.cross(up, n), S = { stiff: true, bone: b }, q = (u, v, w) => V.mad(V.mad(V.mad(c, side, u), up, v), n, w);
  const CANVAS = over(sailcloth({ c: [0.4, 0.35, 0.26], mildew: 0.6, salt: 0.4, seed: 7 }), { look(t, x, y, z) {
    const p = V.sub([x, y, z], c), u = abs(V.dot(p, side)), v = V.dot(p, up), e = min(0.069 - u, v + 0.072), l = smooth(0.0022, 0.001, abs(e - 0.007)) * (abs((((u + v) * 105) % 1 + 1) % 1 - 0.5) < 0.3 ? 1 : 0);
    for (let i = 0; i < 3; i++) t.c[i] = lerp(t.c[i], [0.2, 0.15, 0.1][i], l * 0.8);
  } }), YARN = wool({ knit: true, c: [0.43, 0.06, 0.042], worn: 0.3, dirt: 0.35, seed: 21 });
  G.push(field([...q(0, -0.01, 0.004), 0.11], (x, y, z) => { const p = V.sub([x, y, z], c), u = V.dot(p, side), v = V.dot(p, up), w = V.dot(p, n), full = 0.024 * smooth(0.069, 0.03, abs(u)) * smooth(-0.072, -0.02, v), lip = 0.005 * cos(u * 40); return max(abs(w - full) - 0.0034, abs(u) - 0.07, -v - 0.074, v - 0.062 - lip) * 0.8; }, { ...S, k: 0.002, paint: CANVAS }));
  // the ball it is knitted from
  G.push(ball(q(-0.026, 0.028, 0.0135), [0.03, 0.03, 0.02], { ...S, k: 0.001, paint: over(YARN, { fine: (x, y, z) => 0.0014 * sin((x * 0.7 + y) * 700 + 9 * sin((x - y * 0.6 + z) * 45)) }) }));
  // four short needles, and the hand of a child's drawing on them: two fingers done
  const g = q(0.034, 0.078, 0.02);
  for (const [a, k] of [[0.5, 0.012], [-0.42, 0.016], [0.12, 0.022]]) { const d = V.norm(V.add(V.mul(side, sin(a)), V.add(V.mul(up, cos(a)), V.mul(n, 0.12)))), o = V.mad(g, n, k - 0.014); G.push(bar(V.mad(o, d, -0.075), V.mad(o, d, 0.1), 0.0025, 0.0022, { ...S, k: 0.0005, paint: STEEL })); }
  G.push(limb(q(0.03, 0.045, 0.014), q(0.04, 0.118, 0.02), [[0, 0.03, 0.0105], [0.6, 0.0345, 0.0115], [1, 0.031, 0.0085]], { ...S, side, k: 0.004, paint: YARN }));
  for (const [u, v, l, a] of [[0.02, 0.112, 0.036, -0.15], [0.043, 0.115, 0.045, 0.05]]) G.push(limb(q(u, v, 0.02), q(u + sin(a) * l, v + l, 0.021), [[0, 0.0098, 0.0072], [0.85, 0.0092, 0.0066], [1, 0.005, 0.004]], { ...S, side, k: 0.004, paint: YARN }));
  // the thread between them
  G.push(rope([q(-0.02, 0.05, 0.03), q(-0.004, 0.085, 0.038), q(0.018, 0.075, 0.036), q(0.03, 0.09, 0.03)], 0.0019, { ...S, n: 12, k: 0.0005, paint: { c: [0.43, 0.06, 0.042], rough: 0.95, lay: LAY.wool, scl: 9 } }));
  return G;
}
// ───── the strings of the apron, in a bow at the small of her back, and two long ends
function strings(at) {
  const G = [], T = sailcloth({ c: [0.44, 0.39, 0.29], mildew: 0.5, salt: 0.4, seed: 17 }), o = V.add(at(PI, 0.955, 0.012), [0, -0.012, -0.004]), W = { paint: T, k: 0.002 };
  G.push(ball(o, [0.0145, 0.0125, 0.0105], { ...W, bone: HIPS, k: 0.004 }));
  for (const s of [1, -1]) {
    G.push(rope([o, V.add(o, [s * 0.05, 0.022, -0.014]), V.add(o, [s * 0.092, -0.004, -0.018]), V.add(o, [s * 0.075, -0.035, -0.014]), V.add(o, [s * 0.03, -0.018, -0.01]), o], [0.006, 0.0078, 0.0074, 0.0074, 0.0066, 0.005], { ...W, n: 26, bone: HIPS }));
    const P = [V.add(o, [s * 0.004, -0.006, -0.004]), ...BEHIND.map((p, i) => V.add(p, [s * (0.02 + 0.012 * i), i ? -0.0 : -0.04, -0.004]))];
    for (let i = 0; i < 4; i++) G.push(limb(P[i], V.add(P[i + 1], i === 3 ? [0, s > 0 ? -0.05 : 0.03, 0] : [0, 0, 0]), [[0, 0.0125 + (i ? 0.002 : -0.003), 0.0024], [1, 0.0145, 0.0023]], { ...W, side: V.norm([1, 0, 0.5 * sin(i * 2 + s)]), bone: [[i ? 54 + i : HIPS, 0], [55 + i, 1]] }));
  }
  return G;
}
export const fine = () => 1.15;
export default () => {
  const { under, sk, apron, j } = dressed(), all = [sk, apron, j];
  // a point on her clothes at an angle and a height; and straight in from the front
  const at = (a, y, out = 0) => { const d = [sin(a), 0, cos(a)], h = meets(null, all, [d[0] * 0.6, y, d[2] * 0.6], V.mul(d, -1), /^sleeve/); return [d[0] * (0.6 - h + out), y, d[2] * (0.6 - h + out)]; }, on = (x, y, out = 0) => [x, y, 0.7 - meets(null, [apron, sk], [x, y, 0.7], [0, 0, -1]) + out];
  // the ring at her hip that the chain runs through: on a plate of iron, on the waist strap
  const r = at(-1.42, 1.152, 0.012), G = [plait(), keys(at), pot(at), knitting(on), strings(at)];
  G.push([ring(RING, 0.0335, 0.0072, { to: V.norm([0.25, 0.1, 1]), stiff: true, bone: HIPS, k: 0.001, paint: IRON }), limb(r, V.add(RING, [0.012, 0.034, 0]), [[0, 0.021, 0.0045], [1, 0.0135, 0.0045]], { side: [0, 0, 1], stiff: true, bone: HIPS, k: 0.003, paint: BELT }), box(r, [0.024, 0.028, 0.0035], 0.002, { side: [0, 0, 1], to: [0, 1, 0], stiff: true, bone: HIPS, k: 0.001, paint: BRASS })]);
  return make(new Group(G.flat(9), { k: 0.003 }), { h: 0.0032, tris: 5000, tris2: 760, name: 'vesper, kit', edge: 0.06, hue: 0 });
};
