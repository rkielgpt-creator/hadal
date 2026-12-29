// Five pipes of an organ that went down with its church. They stand in the reef on their feet as they stood in their chest: dull tin, soldered up the back,
// dented, each with its mouth, its two lips and its ears; somebody, or something, has tied them together with driftwood. The game lights their ends one by one
// (glow in chorister.js), so they stand exactly where it reckons them.
import { TAU, V, clamp, curve, hash, lerp, noise, smooth } from '../../sdf.mjs';
import { join } from '../../mesh.mjs';
import { f3, n3, o3 } from '../../matter.mjs';
import { strips } from '../../strips.mjs';
import { B, LAY, LIGHT } from './frame.mjs';
import { cord, few, mixc, only, tube } from './grown.mjs';
const { abs, max, min, sin, cos, sqrt, floor, round, hypot, atan2, PI } = Math;

const H3 = only(3), AT = 0.318; // how far up the stay is tied
export const PIPES = [0, 1, 2, 3, 4].map(j => {
  const x = (j - 2) * 0.098, d = V.norm([x * 0.9, 1, -0.3 - 0.1 * abs(x)]), L = [0.44, 0.66, 0.52, 0.8, 0.34][j], root = [x, 1.735, -0.245];
  // where its mouth looks: the outer two forward past his head, the others back
  const look = [[-0.5, 0, 1], [-0.4, 0, -1], [0.1, 0, -1], [0.35, 0, -1], [0.55, 0, 1]][j], M = V.norm(V.sub(look, V.mul(d, V.dot(look, d))));
  return { j, root, d, L, r: [0.0275, 0.032, 0.029, 0.0355, 0.0245][j], M, W: V.cross(d, M), end: V.mad(root, d, L) };
});
const TIN = { c: [0.56, 0.58, 0.58], rough: 0.45, metal: 0.4, lay: LAY.brass, scl: 8 };
// a mouth is four times as wide as it is high; where it stands on each pipe: s from the lower lip, the upper lip that much above
const mouthOf = (j, r) => { const m0 = 0.165 + [0, 0.045, 0.02, 0.066, 0.034][j]; return [m0, m0 + r * 0.5]; };
function pipe({ j, root, d, L, r, M, W }) {
  const nu = 8, [m0, m1] = mouthOf(j, r), leaf = m1 + r * 3.4, bow = [0.004, -0.009, 0.005, 0.011, -0.003][j];
  // [along, how wide, the lip: how far out its middle and its corners stand]
  const ROWS = [[-0.01, 0.34], [m0 - r * 1.35, 1, 0.97, 0.707], [m0, 1, 0.66, 0.66], [m0 + 0.0015, 1, 0.2, 0.5], [m1 - 0.0015, 1, 0.2, 0.5], [m1, 1, 0.69, 0.69], [leaf, 1, 0.99, 0.707], [lerp(leaf, L, 0.55), 1], [L, 1.05], [L - 0.026, 0.84]], K = ROWS.length - 1, vs = ROWS.map((_, i) => i / K);
  const one = (q, a, k) => {
    const [s, wide, mid, edge] = ROWS[k];
    let R = r * wide;
    if (k === 7) R *= 1 - 0.2 * smooth(0.55, 0.95, hash(q, k, j, 202));
    if (k === 8) R *= 1 + 0.06 * sin(a * 2 + j) - 0.1 * smooth(0.8, 0.95, hash(q, 5, j, 202));
    let X = cos(a) * R;
    if (mid && (q === 0 || q === 1 || q === 7)) X = r * (q ? edge : mid); // the mouth looks along angle 0
    return V.add(V.add(V.mad(root, d, s), V.mul(M, X + bow * sin(clamp(s / L) * PI))), V.mul(W, sin(a) * R));
  };
  const at = (u, v) => { const x = v * K, i = min(floor(x + 1e-6), K - 1), q = round(u * nu) % nu; return V.lerp(one(q, u * TAU, i), one(q, u * TAU, i + 1), x - i); };
  const Sat = v => { const x = v * K, i = min(floor(x + 1e-6), K - 1); return lerp(ROWS[i][0], ROWS[i + 1][0], x - i); };
  // the leaf over the mouth is pressed flat into a point, and scored round with a line
  const leafAt = (a, y) => (y > m1 ? abs(a) / 0.128 - (1 - (y - m1) / (leaf - m1)) ** 0.62 : abs(a) / 0.128 - (1 - (m0 - y) / (r * 1.3)) ** 0.55);
  return { nu, nv: K, vs, closed: true, turn: true, under: 0, sparse: [[0, 1, 2, 3, 4, 5, 6, 7, 8], [0, 1, 8, 9]], seed: j, paint: TIN, bones: H3, at, flat: (u, v) => [(u > 0.5 ? u - 1 : u) * TAU * r, Sat(v) + (v > (K - 0.5) / K ? 0.05 : 0)],
    fine: (x, y, u) => { const e = abs(u - 0.5), a = u > 0.5 ? u - 1 : u, l = y > m0 - r * 1.3 && y < leaf ? leafAt(a, y) : 1; return 0.0012 * smooth(0.024, 0.01, e) + 0.0005 * n3(x * 50, y * 14, j, 204) + 0.00022 * n3(x * 300, y * 300, j, 205) - 0.0012 * smooth(0.1, 0.0, abs(l)) - 0.001 * smooth(0.0032, 0.001, abs(y - (m0 - r * 1.38))); },
    last(t, u, v, side, [x, y]) {
      const a = u > 0.5 ? u - 1 : u, inside = v > (K - 0.9) / K, g = n3(x * 420, y * 300, j, 206), b = f3(x * 9, y * 3, j, 207), run = n3(x * 42, y * 1.7, j, 208), l = y > m0 - r * 1.3 && y < leaf ? leafAt(a, y) : 1, gap = smooth(0.135, 0.12, abs(a)) * smooth(m0 - 0.0005, m0 + 0.002, y) * smooth(m1 + 0.0005, m1 - 0.002, y);
      // tin: grey and dull, with long streaks where the water ran, darker under whatever is tied to it
      t.c = V.lerp([0.74, 0.755, 0.74], [0.52, 0.545, 0.55], clamp(0.4 + 0.4 * b + 0.35 * run)); t.rough = clamp(0.42 + 0.1 * run + 0.05 * g, 0.24, 0.8); t.metal = 0.32;
      mixc(t, [0.43, 0.43, 0.4], 0.5 * smooth(0.0, 0.4, f3(x * 8, y * 3.4, j, 213) + 0.3 * smooth(0.4, 0.1, y)), 0.6, 0.2);
      mixc(t, [0.19, 0.2, 0.19], 0.55 * smooth(0.06, 0.42, n3(x * 58, y * 1.3, j, 211) + 0.3 * b) + 0.5 * smooth(AT + 0.01, AT - 0.01, y) * smooth(AT - 0.13, AT - 0.02, y) * smooth(-0.1, 0.3, n3(x * 95, y * 2, j, 216)), 0.72, 0.12);
      // its own plague: chalk grey spots, in one or two places
      mixc(t, [0.4, 0.4, 0.36], 0.6 * smooth(0.25, 0.42, n3(x * 60, y * 60, j, 209) + 0.2 * g) * smooth(0.2, 0.4, f3(x * 9, y * 7, j, 212)), 0.9, 0.05);
      // lips, rubbed smooth and pale; a dark line round them
      mixc(t, [0.93, 0.94, 0.9], 0.9 * smooth(0.02, -0.14, l), 0.26, 0.4); mixc(t, [0.05, 0.06, 0.06], 0.9 * smooth(0.14, 0.03, abs(l)), 0.8, 0.1);
      mixc(t, [0.08, 0.085, 0.08], 0.75 * smooth(0.0036, 0.001, abs(y - (m0 - r * 1.38))), 0.8, 0.1);
      mixc(t, [0.8, 0.8, 0.76], 0.6 * smooth(0.03, 0.014, abs(u - 0.5)), 0.4, 0.5);
      mixc(t, [0.86, 0.88, 0.85], 0.7 * smooth(L - 0.012, L - 0.002, y) * (inside ? 0 : 1), 0.3, 0.6);
      // weed and lime climb it from the reef
      const low = smooth(0.15, 0.03, y + 0.1 * b + 0.04 * run); mixc(t, V.lerp([0.1, 0.12, 0.05], [0.4, 0.37, 0.29], smooth(0.05, 0.4, n3(x * 45, y * 45, j, 210))), 0.9 * low, 0.88, 0);
      if (inside) mixc(t, [0.03, 0.05, 0.05], 0.85, 0.7, 0.1);
      mixc(t, [0.012, 0.02, 0.02], gap, 0.85, 0);
      t.c = V.mul(t.c, lerp(0.42, 1.04, t.ao));
    } };
}
// the light: a pane deep in every mouth, brightest on the languid below, and one under every rim
const lights = () => { const P = { ...LIGHT, c: [0.4, 0.92, 0.84] }, L = PIPES.flatMap(({ j, root, d, L, r, M, W }) => { const [m0, m1] = mouthOf(j, r); return [
    { nu: 1, nv: 1, far: 2, under: 0, seed: j, paint: P, bones: H3, at: (u, v) => V.add(V.add(V.mad(root, d, lerp(lerp(m0, m1, 0.52), m0 + 0.002, v)), V.mul(M, r * lerp(0.36, 0.56, v))), V.mul(W, (u - 0.5) * r * 1.16)), flat: (u, v) => [u * r, v * 0.02], last(t) { t.c = [0.24, 0.62, 0.55]; t.rough = 0.5; } },
    { nu: 8, nv: 1, far: 6, under: 0, closed: true, seed: j + 5, paint: P, bones: H3, at: (u, v) => V.add(V.add(V.mad(root, d, L - 0.013 - 0.008 * (1 - v)), V.mul(M, cos(u * TAU) * r * 0.88 * v)), V.mul(W, sin(u * TAU) * r * 0.88 * v)), flat: (u, v) => [cos(u * TAU) * v * r, sin(u * TAU) * v * r], last(t, u, v) { t.c = V.mul([0.45, 1, 0.92], 0.95 - 0.55 * v * v); t.rough = 0.5; } }]; }), m = strips(L, { shade: false, contact: false }); for (let i = 0; i < m.lay.length; i++) { m.mat[i * 4] = 1; m.mat[i * 4 + 2] = 1; } return m; };
// ears: a leaf of tin soldered on either side of a mouth, one of them bent open
const ears = ({ j, root, d, r, M, W }) => [1, -1].map(s => { const [m0, m1] = mouthOf(j, r); return { nu: 1, nv: 1, under: 2, thick: 0.002, far: 4, turn: s > 0, seed: 20 + j, paint: TIN, bones: H3, at: (u, v) => V.add(V.add(V.mad(root, d, lerp(m1 + r * (0.5 - 0.25 * u), m0 - r * (0.42 - 0.2 * u), v)), V.mul(M, r * lerp(0.62, 1.12, u))), V.mul(W, s * r * (0.735 + (u > 0.5 ? 0.03 + (s > 0 && j === 1 ? 0.3 : 0) : 0)))), flat: (u, v) => [u * 0.02, v * 0.045], last(t, u) { t.c = V.mul(V.lerp([0.46, 0.48, 0.48], [0.74, 0.76, 0.74], u), lerp(0.5, 1.05, t.ao)); t.rough = 0.4; t.metal = 0.5; } }; });
// ───── the stay
const stayAt = PIPES.map(({ root, d, r }, j) => { const z = V.norm(V.sub([0, 0, -1], V.mul(d, -d[2]))); return V.mad(V.mad(root, d, AT + [0.012, -0.008, 0.004, 0.014, -0.012][j]), z, r + 0.0155); });
function stay() {
  const [a, b] = [stayAt[0], stayAt[4]], path = curve([V.add(a, [-0.085, 0.024, 0.026]), V.add(a, [-0.035, 0.008, 0.008]), ...stayAt, V.add(b, [0.04, -0.012, 0.006]), V.add(b, [0.07, -0.04, 0.0])], 10);
  const T = tube(path, (v, u) => lerp(0.0175, 0.0135, v) * (1 + 0.28 * noise(v * 7, round(u * 5) * 1.7, 2, 212)) * (v < 0.005 || v > 0.995 ? 0.4 : 1), { nu: 5, side: [0, 0, 1], wide: 0.085 });
  return [{ ...T, sparse: few(5, 10, 4), seed: 30, bones: H3, paint: { c: [0.5, 0.46, 0.39], rough: 0.85, metal: 0, lay: 10, scl: 6 }, fine: (x, y) => 0.0011 * n3(x * 240, y * 9, 1, 213) - 0.0022 * smooth(0.08, 0.015, abs(o3(x * 90, y * 5, 1, 214))), last(t, u, v, side, [x, y]) { const g = n3(x * 240, y * 9, 1, 213), b = f3(x * 30, y * 12, 1, 215); t.c = V.lerp([0.58, 0.54, 0.46], [0.24, 0.2, 0.15], clamp(0.35 + 0.6 * g + 0.4 * b)); mixc(t, [0.05, 0.04, 0.03], 0.9 * smooth(0.08, 0.015, abs(o3(x * 90, y * 5, 1, 214)))); mixc(t, [0.15, 0.18, 0.08], 0.6 * smooth(0.1, 0.4, b)); t.c = V.mul(t.c, lerp(0.45, 1.05, t.ao)); t.rough = 0.85; } },
    ...PIPES.flatMap(({ j, d, r, root }) => { const c = stayAt[j], z = V.norm(V.sub([0, 0, -1], V.mul(d, -d[2]))), w = V.cross(d, z), o = V.mad(c, z, -(r + 0.0155) * 0.5), lean = [0.4, -0.35, 0.3, -0.4, 0.35][j], pts = Array.from({ length: 7 }, (_, i) => { const a = (i / 6) * TAU + 0.3, x = cos(a), y = sin(a); return V.add(V.add(V.mad(o, z, x * (r * 0.5 + 0.0155 * 1.1 + r * 0.52)), V.mul(w, y * (r + 0.0045))), V.mul(d, lean * 0.026 * y)); }); return [{ ...cord(pts, 0.0048, { n: 6, nu: 3, seed: j + 2, rows: 3 }), bones: H3 }]; })];
}
export const bones = B;
export const fine = 1.1;
export default () => join(strips([...PIPES.map(pipe), ...PIPES.flatMap(ears), ...stay()], { cell: 0.01 }), lights());
