// Tamsin from the belt down: a kilted skirt, an apron of hide with holes burnt in it, spats against the splashes, and clogs with irons on them
import { Group, box, cut, drum, land, lathe, mirror } from '../../sdf.mjs';
import { join, make } from '../../mesh.mjs';
import { hung } from '../_parts.mjs';
import { BRASS, DARK, HIDE, IRON, J, LAY, TAU, V, abs, atan2, ball, bar, cells, clamp, clothOf, cos, fbm, field, hash, hideOf, hypot, lerp, limb, max, min, mix, noise, ring, rope, sin, smooth, stain } from './_rig.mjs';

const toR = { [J.thiL]: J.thiR, [J.shiL]: J.shiR, [J.fooL]: J.fooR };
const HOSE = clothOf([0.17, 0.155, 0.14], { lay: LAY.wool, f: 700, a: 0.0002, fine: (x, y, z) => 0.0022 * abs(sin(atan2(z - 0.01, x > 0 ? x - 0.255 : -x - 0.255) * 15)) + 0.0006 * noise(x * 90, y * 160, z * 90, 3) });
const WOOD = { c: [0.24, 0.145, 0.075], rough: 0.62, lay: LAY.wood, scl: 6, tone: stain(0.5, 8, 5), fine: (x, y, z) => 0.0011 * noise(x * 80, y * 160, z * 14, 5), look: (t, x, y, z) => { const k = 1 + 0.7 * t.edge, w = smooth(0.03, 0, y) * 0.5; for (let i = 0; i < 3; i++) t.c[i] = lerp(t.c[i] * k, [0.03, 0.026, 0.024][i], w); } };
const SPAT = hideOf([0.1, 0.06, 0.042], 0.6, { burn: (x, y, z) => smooth(0.3, 0.5, fbm(x * 14, y * 14, z * 14, 3, 61)) * 0.7 + smooth(0.2, 0.1, y) * smooth(0.02, 0.12, z) * 0.6 }), UPPER = hideOf([0.075, 0.042, 0.03], 0.42);
// one leg, the left
function leg() {
  const A = [0.19, 1.29, -0.01], K = [0.245, 0.75, 0.045], W = [0.265, 0.185, -0.03], L = [], o = { paint: HOSE, k: 0.03 };
  L.push(limb(A, K, [[0, 0.162, 0.172], [0.4, 0.142, 0.152], [0.85, 0.1, 0.108], [1, 0.092, 0.1]], { ...o, bone: [[J.hips, -0.12], [J.thiL, 0.12], [J.thiL, 0.88], [J.shiL, 1.08]] }));
  L.push(limb(K, W, [[0, 0.094, 0.102], [0.26, 0.1, 0.112], [0.6, 0.074, 0.08], [1, 0.052, 0.062]], { ...o, bone: [[J.thiL, -0.08], [J.shiL, 0.1], [J.shiL, 0.9], [J.fooL, 1.08]] }));
  L.push(ball([0.248, 0.765, 0.098], [0.058, 0.07, 0.045], { ...o, k: 0.024, bone: J.shiL })); // the kneecap
  L.push(ball([0.268, 0.585, -0.05], [0.07, 0.13, 0.062], { ...o, bone: J.shiL }), ball([0.225, 0.565, -0.042], [0.056, 0.12, 0.056], { ...o, bone: J.shiL })); // the calf
  for (const i of [0, 1]) L.push(ring([0.252, 0.665 - 0.028 * i, 0.02], 0.099 + 0.004 * i, 0.017, { to: V.norm([0.03, 1, 0.08 * (i ? -1 : 1)]), paint: HOSE, k: 0.008, bone: J.shiL, bump: (x, y, z) => 0.004 * noise(x * 40, y * 40, z * 40, 2), amp: 0.006 })); // rolled at the top
  // ───── the spat: hide, buckled down the outside, flared over the clog
  const crease = (x, y, z) => 0.004 * sin(y * 120 + 5 * noise(x * 9, y * 9, z * 9, 2)) * smooth(0.36, 0.16, y) + 0.0025 * noise(x * 28, y * 28, z * 28, 5);
  L.push(limb([0.262, 0.47, -0.006], [0.266, 0.17, -0.026], [[0, 0.103, 0.114], [0.45, 0.083, 0.094], [1, 0.077, 0.092]], { paint: SPAT, k: 0.004, bone: [[J.shiL, 0], [J.shiL, 0.75], [J.fooL, 1.1]], bump: crease, amp: 0.007 }));
  L.push(limb([0.266, 0.19, -0.02], [0.284, 0.115, 0.13], [[0, 0.08, 0.075], [0.6, 0.083, 0.052], [1, 0.066, 0.03]], { side: [1, 0, 0], paint: SPAT, k: 0.028, bone: J.fooL, bump: crease, amp: 0.007 }));
  L.push(ring([0.262, 0.478, -0.004], 0.104, 0.0085, { paint: SPAT, k: 0.004, bone: J.shiL }));
  for (let i = 0; i < 4; i++) {
    const y = 0.425 - 0.075 * i, r = 0.106 - 0.006 * i;
    L.push(ring([0.263, y, -0.01 - 0.004 * i], r - 0.012 + (i === 3 ? 0.004 : 0), 0.0105, { to: [0.02, 1, 0.05], paint: HIDE, k: 0.003, bone: i > 2 ? J.fooL : J.shiL }), box([0.263 + r + 0.001, y, 0.002], [0.0075, 0.018, 0.021], 0.004, { paint: BRASS, k: 0.002, bone: i > 2 ? J.fooL : J.shiL }));
  }
  // ───── the clog
  const f = V.norm([0.16, 0, 1]), sd = [f[2], 0, -f[0]], at = (u, v, w) => V.add([0.268, 0, -0.03], V.add(V.add(V.mul(f, u), V.mul(sd, w)), [0, v, 0])), F = [sd, [0, 1, 0], f];
  L.push(limb(at(-0.09, 0.105, 0), at(0.14, 0.085, 0.004), [[0, 0.075, 0.075], [0.5, 0.08, 0.075], [1, 0.094, 0.065]], { side: sd, paint: UPPER, k: 0.02, bone: J.fooL }), limb(at(0.14, 0.085, 0.004), at(0.305, 0.075, 0.0), [[0, 0.094, 0.065], [0.6, 0.092, 0.058], [1, 0.056, 0.042]], { side: sd, paint: UPPER, k: 0.02, bone: J.fooL }));
  L.push(limb(at(0.255, 0.078, 0), at(0.335, 0.072, 0), [[0, 0.087, 0.057], [0.5, 0.078, 0.052], [1, 0.045, 0.036]], { side: sd, paint: mix(BRASS, { c: [0.36, 0.23, 0.09] }), k: 0.0025, bone: J.fooL })); // the toe tin
  const sole = (x, y, z) => {
    const p = V.sub([x, y, z], [0.268, 0, -0.03]), u = V.dot(p, f), w = V.dot(p, sd), t = clamp((u + 0.13) / 0.5), wide = lerp(0.072, 0.098, smooth(0.1, 0.62, t)) * Math.sqrt(max(0.0001, 1 - max(0, (abs(u - 0.115) - 0.13) / 0.13) ** 2.4)), arch = 0.034 * smooth(0.02, 0.05, u + 0.02) * smooth(0.12, 0.07, u) + 0.022 * smooth(0.22, 0.37, u);
    return max((abs(w) - wide) * 0.9, 0.012 + arch - y, y - 0.058 - 0.012 * smooth(0.02, -0.1, u) - 0.016 * smooth(0.2, 0.37, u), abs(u - 0.115) - 0.262) * 0.85;
  };
  L.push(field([...at(0.115, 0.04, 0), 0.29], sole, { paint: WOOD, k: 0.004, bone: J.fooL }));
  // its irons, like the shoes of a horse, and the nails
  L.push(rope([[-0.09, 0.055], [-0.125, 0.035], [-0.135, 0], [-0.125, -0.035], [-0.09, -0.055]].map(([u, w]) => at(u, 0.0085, w)), 0.0105, { n: 18, paint: IRON, k: 0.002, bone: J.fooL }), rope([[0.12, 0.08], [0.21, 0.086], [0.3, 0.062], [0.345, 0.02], [0.345, -0.02], [0.3, -0.062], [0.21, -0.086], [0.12, -0.08]].map(([u, w]) => at(u, 0.0085 + 0.02 * smooth(0.24, 0.35, u), w)), 0.0105, { n: 34, paint: IRON, k: 0.002, bone: J.fooL }));
  for (let i = 0; i < 11; i++) for (const w of [1, -1]) {
    const u = -0.09 + 0.036 * i, t = clamp((u + 0.13) / 0.5), wide = lerp(0.072, 0.098, smooth(0.1, 0.62, t)) * Math.sqrt(max(0, 1 - max(0, (abs(u - 0.115) - 0.13) / 0.13) ** 2.4));
    L.push(ball(at(u, 0.064, w * (wide + 0.001)), 0.0062, { paint: BRASS, k: 0.001, bone: J.fooL }));
  }
  void F;
  return L;
}
// ───── the apron: one hide, held by the belt, stiff with what has set on it
const AP = { top: 1.425, foot: 0.41 }, apR = (a, y) => {
  const v = clamp((AP.top - y) / (AP.top - AP.foot));
  return lerp(0.372, 0.445, v ** 0.8) + (0.016 * sin(a * 5.2 + 0.6) + 0.008 * sin(a * 9 + 2)) * smooth(0.12, 0.8, v) + 0.012 * noise(a * 3, y * 5, 2, 7) * smooth(0, 0.3, v) - 0.028 * a * a * (1 - v);
};
const HOLES = Array.from({ length: 19 }, (_, i) => [-0.78 + 1.56 * hash(i, 1, 71), 0.46 + 0.8 * hash(i, 2, 71) ** 1.5, 0.008 + 0.026 * hash(i, 3, 71) ** 2.2]);
const charred = (x, y, z) => {
  const a = atan2(x, z + 0.02), r = hypot(x, z + 0.02);
  let k = smooth(0.62, 0.42, y + 0.09 * noise(x * 12, y * 12, z * 12, 4)) * 0.8 + smooth(0.34, 0.52, fbm(x * 9, y * 9, z * 9, 3, 31)) * 0.7;
  for (const [ha, hy, hr] of HOLES) k = max(k, smooth(hr + 0.022, hr + 0.004, hypot((a - ha) * r, y - hy) + 0.006 * noise(x * 60, y * 60, z * 60, 5)));
  return k;
};
const APRON = hideOf([0.235, 0.118, 0.058], 0.58, { burn: charred });
function apron() {
  const L = [], hem = a => AP.foot + 0.05 * noise(a * 4.5, 1, 1, 3) + 0.022 * noise(a * 17, 2, 1, 4), wide = y => lerp(0.86, 0.82, clamp((AP.top - y) / 1));
  L.push(field([0, 0.92, 0.3, 0.72], (x, y, z) => {
    const a = atan2(x, z + 0.02), r = hypot(x, z + 0.02), d = abs(r - apR(a, y)) - 0.0062, e = max(y - AP.top, hem(a) - y, (abs(a) - wide(y) - 0.02 * noise(y * 9, x > 0 ? 3 : 8, 1, 2)) * r);
    let q = max(d, e, -z);
    for (const [ha, hy, hr] of HOLES) if (abs(y - hy) < hr + 0.05) q = max(q, hr + 0.004 * noise(x * 70, y * 70, z * 70, 9) - hypot((a - ha) * r, y - hy));
    return q * 0.8;
  }, { paint: APRON, k: 0.002, bone: [[J.apr0, 0.04], [J.apr1, 0.36], [J.apr2, 0.72]] }, (x, y) => clamp((AP.top - y) / (AP.top - AP.foot))));
  const sheetOf = new Group([L[0]]), on = (a, y) => land(sheetOf, [sin(a) * apR(a, y), y, cos(a) * apR(a, y) - 0.02], [sin(a), 0, cos(a)], 0.1), B = y => (y > 1.2 ? J.apr0 : y > 0.88 ? J.apr1 : J.apr2);
  // what was spilt on it, runs and drops of bronze
  for (let i = 0; i < 30; i++) {
    const a = -0.68 + 1.36 * hash(i, 1, 72), y = 0.5 + 0.86 * hash(i, 2, 72), q = 0.006 + 0.012 * hash(i, 3, 72) ** 2, l = hash(i, 4, 72) > 0.6 ? 0.03 + 0.09 * hash(i, 5, 72) : 0;
    if (l) L.push(rope([on(a, y), on(a + 0.02 * (hash(i, 6, 72) - 0.5), y - l * 0.5), on(a + 0.03 * (hash(i, 6, 72) - 0.5), y - l)], [q * 0.5, q * 0.38, q * 0.62], { n: 8, paint: BRASS, k: 0.003, bone: B(y) }));
    L.push(ball(on(a, y), [q, q, q * 0.5], { to: [0, 1, 0], side: [cos(a), 0, -sin(a)], paint: BRASS, k: 0.003, bone: B(y) }));
  }
  // a pocket, with a rule and a wax pencil in it
  const pk = (a, y) => apR(a, y) + 0.012;
  L.push(field([0.13, 1.17, 0.36, 0.16], (x, y, z) => {
    const a = atan2(x, z + 0.02), r = hypot(x, z + 0.02);
    return max(abs(r - pk(a, y)) - 0.0065, abs(a - 0.34) * r - 0.075 + 0.02 * smooth(1.12, 1.08, y) * abs(a - 0.34), abs(y - 1.165) - 0.075) * 0.8;
  }, { paint: APRON, k: 0.004, bone: J.apr0 }));
  const P = (a, y, o) => [sin(a) * (pk(a, y) + o), y, cos(a) * (pk(a, y) + o) - 0.02];
  L.push(box(P(0.27, 1.23, -0.001), [0.013, 0.075, 0.004], 0.002, { side: [cos(0.27), 0, -sin(0.27)], paint: BRASS, k: 0.001, bone: J.apr0 }), bar(P(0.41, 1.17, 0), P(0.43, 1.285, 0.002), 0.0075, 0.007, { paint: { c: [0.3, 0.05, 0.035], rough: 0.5, lay: LAY.wax, scl: 9 }, k: 0.001, bone: J.apr0 }));
  return make(new Group(L, { k: 0.003 }), { h: 0.0052, tris: 5200, tris2: 420, name: 'tamsin, apron', edge: 0.05, hue: 0, ao: 0.35 });
}
// ───── the belt, and what hangs from it
function belt() {
  const L = [], ell = (x, z) => (hypot(x / 0.372, (z + 0.02) / 0.349) - 1) * 0.36;
  L.push(limb([0, 1.44, -0.02], [0, 1.2, -0.02], [[0, 0.31, 0.29], [0.5, 0.3, 0.28], [1, 0.25, 0.23]], { paint: mix(HOSE, { fine: undefined }), k: 0.02, bone: J.hips }), cut(box([0, 1.7, 0], [0.5, 0.262, 0.5], 0.004, { paint: DARK, bone: J.hips })));
  L.push(field([0, 1.405, -0.02, 0.44], (x, y, z) => max(abs(ell(x, z)) - 0.0125, abs(y - 1.405) - 0.043) * 0.85, { paint: HIDE, k: 0.003, bone: J.hips }));
  for (const s of [1, -1]) L.push(field([0, 1.405 + s * 0.034, -0.02, 0.44], (x, y, z) => max(abs(ell(x, z) - 0.012) - 0.004, abs(y - 1.405 - s * 0.034) - 0.0045) * 0.85, { paint: HIDE, k: 0.003, bone: J.hips }));
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * TAU;
    if (abs(atan2(sin(a), cos(a))) < 0.9) continue;
    L.push(ball([sin(a) * 0.386, 1.405, cos(a) * 0.363 - 0.02], [0.0095, 0.0095, 0.0095], { paint: BRASS, k: 0.001, bone: J.hips }));
  }
  // tongs through a loop on the right
  L.push(ring([-0.396, 1.36, 0.02], 0.034, 0.0075, { to: [0, 0.25, 1], paint: IRON, k: 0.002, bone: J.hips }));
  for (const s of [1, -1]) L.push(rope([[-0.425, 1.47, 0.012 + s * 0.05], [-0.42, 1.33, 0.012 + s * 0.012], [-0.432, 1.2, 0.01 - s * 0.012], [-0.446, 1.02, 0.01 - s * 0.028]], [0.0085, 0.0105, 0.0115, 0.0085], { n: 14, paint: IRON, k: 0.002, bone: J.hips }), rope([[-0.446, 1.02, 0.01 - s * 0.028], [-0.45, 0.965, 0.01 - s * 0.036], [-0.452, 0.92, 0.01 - s * 0.004]], [0.0085, 0.011, 0.008], { n: 8, paint: IRON, k: 0.002, bone: J.hips }));
  L.push(bar([-0.41, 1.265, 0.011], [-0.44, 1.265, 0.011], 0.0105, 0.0105, { paint: BRASS, k: 0.001, bone: J.hips }));
  // three small bells on the left, one for each of the notes she trusts
  L.push(ring([0.392, 1.365, 0.06], 0.026, 0.0065, { to: [0, 0.3, 1], paint: BRASS, k: 0.002, bone: J.hips }));
  [[0, 0, 1, 0.044], [0.012, 0.045, 0.6, 0.036], [0.004, -0.042, 0.72, 0.03]].forEach(([dx, dz, l, r], i) => {
    const top = [0.405 + dx, 1.335 - 0.16 * l, 0.06 + dz];
    L.push(rope([[0.398, 1.345, 0.06], V.lerp([0.4, 1.34, 0.06], top, 0.5), top], 0.0068, { n: 6, paint: HIDE, k: 0.002, bone: J.bells }));
    L.push(lathe(V.add(top, [0, -r * 2, 0]), [[r * 0.12, r * 1.94], [r * 0.52, r * 1.8], [r * 0.6, r * 1.2], [r * 0.74, r * 0.55], [r * 1.02, r * 0.06]], r * 0.1, { paint: mix(BRASS, { c: [[0.46, 0.29, 0.1], [0.4, 0.22, 0.08], [0.5, 0.36, 0.16]][i] }), k: 0.002, bone: J.bells }), ring(V.add(top, [0, -r * 1.55, 0]), r * 0.62, r * 0.07, { paint: BRASS, k: 0.001, bone: J.bells }), bar(V.add(top, [0, -r * 0.5, 0]), V.add(top, [0.003, -r * 2.05, 0]), 0.004, r * 0.19, { paint: IRON, k: 0.001, bone: J.bells }));
  });
  return make(new Group(L, { k: 0.003 }), { h: 0.005, tris: 4300, tris2: 420, name: 'tamsin, belt', edge: 0.09, hue: 0.1, ao: 0.35 });
}
// ───── the skirt: navy once
const NAVY = clothOf([0.135, 0.12, 0.125], { lay: LAY.wool, burn: (x, y, z) => smooth(0.33, 0.5, fbm(x * 8, y * 8, z * 8, 3, 91)) * 0.75 });
const skirt = () => {
  const S = ['A', 'B', 'C', 'D'].map((n, i) => ({ a: [1.05, -1.05, 2.45, -2.45][i], bones: [J['ski' + n + 0], J['ski' + n + 0], J['ski' + n + 1], J['ski' + n + 1]], ys: [1.38, 1.24, 1.02, 0.78] })), foldAt = a => 0.026 * (1 - abs(sin(a * 5.5 + 0.4))) + 0.012 * (1 - abs(sin(a * 9.5 + 2))) + 0.008 * sin(a * 21);
  return hung({
    strands: S, root: J.hips, top: 1.4, foot: 0.62, centre: [0, -0.02], from: 0.62, to: TAU - 0.62, nu: 62, nv: 13, belt: 0.1, two: 0.007,
    radius: v => [lerp(0.352, 0.45, max(v, 0) ** 0.8), lerp(0.33, 0.435, max(v, 0) ** 0.8)],
    folds: (a, v) => foldAt(a) * smooth(0.02, 0.55, v) * (0.75 + 0.35 * v), hem: a => 0.045 * noise(a * 3, 5, 1) + 0.02 * noise(a * 14, 6, 1) - 0.05 * smooth(2.2, 3.1, a > Math.PI ? TAU - a : a),
    look: (u, v, s, a) => {
      const y = 1.4 - v * 0.78, p = [sin(a) * 0.42, y, cos(a) * 0.42], f = foldAt(a), n = fbm(p[0] * 6, p[1] * 6, p[2] * 6, 3, 41), b = NAVY.c, hem = smooth(0.8, 1, v + 0.12 * n), band = smooth(0.86, 0.87, v) * smooth(0.93, 0.92, v), burn = smooth(0.24, 0.42, fbm(p[0] * 8, p[1] * 8, p[2] * 8, 3, 91)) * 0.7;
      let c = b.map(q => q * (1 + 0.5 * n) * (0.62 + 0.62 * smooth(0, 0.034, f)));
      c = c.map((q, i) => lerp(q, [0.27, 0.06, 0.045][i] * (0.7 + 0.5 * smooth(0, 0.034, f)), band * 0.75));
      c = c.map((q, i) => lerp(lerp(q, [0.05, 0.042, 0.036][i], hem * 0.7), [0.02, 0.016, 0.013][i], burn));
      const w = a * 0.42;
      return { c, rough: 0.95, ao: s ? 0.3 : 0.6 + 0.4 * smooth(-0.005, 0.03, f), lay: LAY.cloth, scl: 5, h: 0.0011 * sin((w + y) * 520) * sin((w - y) * 520) + 0.0016 * noise(w * 60, y * 40, 1, 4) };
    },
  });
};
export const fine = p => (p[1] < 0.5 ? 0.9 : 1);
export default () => {
  const l = new Group(leg(), { k: 0.004 }), o = { h: 0.0058, tris: 4300, tris2: 480, edge: 0.05, hue: 0, ao: 0.35 };
  return join(make(l, { ...o, name: 'tamsin, left leg' }), make(mirror(l, toR), { ...o, name: 'tamsin, right leg' }), apron(), belt(), skirt());
};
