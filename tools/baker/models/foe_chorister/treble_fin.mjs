// The fin of a sailfish, that has come up through the wool from ear to ear and stands over the treble like a Spanish comb: eleven spines, two of them broken,
// and between them what is left of a sail, veined, barred with dark, torn from the edge down. Light comes through it.
import { Group, TAU, V, ball, clamp, hash, lerp, noise, rope, smooth } from '../../sdf.mjs';
import { join, make } from '../../mesh.mjs';
import { f3, kelp, n3, o3 } from '../../matter.mjs';
import { strips } from '../../strips.mjs';
import { B, LAY } from './frame.mjs';
import { SWOLLEN, lie, only, tube } from './grown.mjs';
const { abs, max, min, sin, cos, sqrt, floor, round, hypot, atan2, PI } = Math;

const H5 = only(5), N = 11;
// ───── the spines: where each comes out, how it leans, how long it is
const LONG = [0.21, 0.29, 0.37, 0.44, 0.485, 0.5, 0.465, 0.4, 0.35, 0.27, 0.18], CUT = { 3: 0.66, 8: 0.5 };
export const SPINES = LONG.map((L, i) => {
  const a = (i - 5) / 5, h = k => hash(i, k, 3, 151), q = a * 1.22 + 0.03 * (h(1) - 0.5), foot = lie([sin(q) * 0.03, 1.955 + 0.01 * cos(q), -0.028 - 0.014 * cos(q)], [sin(q), 0.95 * cos(q) + 0.1, -0.42 * cos(q) - 0.05], -0.006), f = a * 1.08 + 0.09 * (h(2) - 0.5) + 0.03;
  const d = V.norm([sin(f), cos(f) + 0.06, -0.5 - 0.1 * h(3)]), tip = V.mad(foot.p, d, L * (0.96 + 0.08 * h(4))), side = V.norm([cos(f), -sin(f), 0]), bow = 0.03 + 0.03 * h(5);
  // each bends back a little, like a rod with a weight on it
  const at = t => V.add(V.add(V.lerp(foot.p, tip, t), [0, 0.045 * L * sin(t * PI), 0.10 * L * sin(t * PI) - 0.085 * L * t * t]), V.mul(side, (h(6) - 0.5) * bow * sin(t * PI * 1.3)));
  return { i, foot, L, at, side, d, cut: CUT[i] || 1 };
});
function spine({ i, at, L, side, cut }) {
  const n = i % 2 ? 6 : 7, vs = Array.from({ length: n + 1 }, (_, j) => (j / n) ** 0.95), path = vs.map(v => at(v * cut)), T = tube(path, v => { const t = v * cut; return (cut < 1 && v > 0.99 ? 0.0012 : 1) * lerp(0.0078, 0.0014, t ** 0.85) * (1 + 0.45 * smooth(0.07, 0.0, t)) * (v > 0.995 && cut === 1 ? 0.3 : 1); }, { nu: 3, side, wide: 0.026 });
  return { ...T, seed: i, bones: H5, paint: { c: [0.6, 0.5, 0.36], rough: 0.42, metal: 0, soft: 0.4, lay: LAY.ivory, scl: 8 }, fine: (x, y) => 0.0006 * sin(y * 420 + 2 * n3(x * 60, y * 30, i, 152)) + 0.0004 * n3(x * 500, y * 20, i, 153),
    last(t, u, v, sd, [x, y]) { const g = n3(x * 400, y * 90, i, 154), b = f3(x * 30, y * 14, i, 155), w = v * cut; let c = V.lerp([0.4, 0.2, 0.16], [0.82, 0.73, 0.54], smooth(0.06, 0.5, w + 0.14 * b)); c = V.lerp(c, [0.24, 0.14, 0.12], 0.55 * smooth(0.55, 0.9, 0.5 + 0.5 * sin(y * 105 + 2 * b)) * smooth(0.9, 0.3, w)); c = V.lerp(c, [0.93, 0.88, 0.74], 0.5 * smooth(0.72, 1, w)); t.c = V.mul(c, (0.94 + 0.14 * g) * lerp(0.55, 1.05, t.ao)); t.rough = 0.42 + 0.14 * g; } };
}
// ───── the sail. How far up each spine it still holds, and how deep it is torn between two of them: heights of its edge at five places across
const HOLD = [0.7, 0.76, 0.8, 0.95, 0.8, 0.84, 0.78, 0.8, 0.96, 0.74, 0.62], EDGE = [[1, 0.8, 0.74, 0.86, 1], [1, 0.86, 0.6, 0.82, 1], [1, 0.9, 0.84, 0.5, 0.98], [0.98, 0.7, 0.8, 0.9, 1], [1, 0.9, 0.87, 0.92, 1], [1, 0.93, 0.34, 0.74, 0.96], [1, 0.84, 0.86, 0.9, 1], [1, 0.62, 0.8, 0.72, 0.96], [0.96, 0.7, 0.78, 0.3, 0.9], [1, 0.76, 0.6, 0.8, 1]];
function sail(k) {
  const A = SPINES[k], Z = SPINES[k + 1], nu = 6, nv = 5, ha = HOLD[k] * A.cut, hz = HOLD[k + 1] * Z.cut, E = EDGE[k], id = k, belly = 0.012 + 0.012 * hash(k, 1, 1, 156), away = V.norm(V.cross(V.sub(Z.at(0.5), A.at(0.5)), A.d)), RAG = Array.from({ length: nu + 1 }, (_, i) => { const q = (i / nu) * 4, j = min(floor(q), 3); return lerp(E[j], E[j + 1], q - j) * (i % nu ? 1 - 0.13 * hash(k, i, 2, 166) * (i % 2 ? 1 : 0.2) : 1); });
  const top = u => { const q = u * nu, i = min(floor(q + 1e-6), nu - 1); return lerp(RAG[i], RAG[i + 1], q - i); }, at = (u, v) => { const w = v * top(u), p = V.lerp(A.at(w * ha), Z.at(w * hz), u); return V.add(V.mad(p, away, belly * sin(u * PI) * sin(min(1, w * 1.15) * PI) + 0.006 * sin(w * 13 + k * 2) * sin(u * PI)), [0, -0.018 * sin(u * PI) * w, 0]); }, wide = V.len(V.sub(A.at(0.5 * ha), Z.at(0.5 * hz))), long = (A.L * ha + Z.L * hz) / 2;
  const S = { nu, nv, vs: [0, 0.22, 0.46, 0.68, 0.86, 1], under: 2, thick: 0.0016, far: 36, seed: id, bones: H5, paint: { c: [0.42, 0.22, 0.17], rough: 0.32, metal: 0, soft: 0.85, lay: LAY.membrane, scl: 7 }, at, flat: (u, v) => [(u - 0.5) * wide * lerp(0.45, 1.5, v), v * top(u) * long] };
  // veins leave the spines and fork toward the edge; bars lie across it, as on the living fish
  const vein = (u, w) => { const e = min(u, 1 - u), s = u < 0.5 ? 1 : -1; return max(smooth(0.13, 0.03, abs((((w * 11 - e * 7 + 0.35 * n3(u * 5, w * 9, id, 157)) % 1) + 1) % 1 - 0.5)) * smooth(0.5, 0.1, e), 0.8 * smooth(0.055, 0.012, abs(o3(u * 6 + id * 3, w * 13, id, 158)))); };
  return { ...S, turn: false,
    fine: (x, y, u, v) => { const w = v * top(u); return 0.0011 * vein(u, w) + 0.0012 * n3(u * 9, w * 30, id, 159) + 0.0005 * n3(x * 300, y * 300, id, 160); },
    last(t, u, v, side, [x, y]) {
      const w = v * top(u), r = lerp(A.L * ha, Z.L * hz, u) * w, e = min(u, 1 - u), g = n3(x * 330, y * 330, id, 161), b = f3(x * 16 + id, y * 16, 3, 162), k1 = vein(u, w), bar = smooth(0.15, 0.6, sin(r * 62 + 1.6 * n3(x * 12, y * 12, id, 163) + 0.6)) * smooth(0.05, 0.14, r), rim = smooth(0.8, 0.985, v + 0.08 * b);
      let c = V.lerp([0.4, 0.21, 0.125], [0.27, 0.18, 0.27], smooth(-0.3, 0.45, b + 0.7 * (r - 0.2) * 4));
      c = V.lerp(c, [0.56, 0.42, 0.27], 0.5 * smooth(0.12, 0.42, e) * smooth(0.45, -0.1, b));
      c = V.lerp(c, [0.06, 0.04, 0.06], 0.72 * bar);
      c = V.lerp(c, [0.24, 0.05, 0.06], 0.7 * k1);
      c = V.lerp(c, [0.2, 0.09, 0.08], 0.8 * smooth(0.1, 0.0, e) + 0.5 * smooth(0.16, 0.02, w));
      // the edge has dried and bleached
      c = V.lerp(c, [0.68, 0.52, 0.36], 0.75 * rim);
      t.c = V.mul(c, (0.94 + 0.14 * g) * lerp(0.6, 1.05, t.ao)); t.rough = clamp(0.3 + 0.25 * b + 0.25 * rim, 0.14, 0.85);
    } };
}
// rags of it that still hang from the tears
const rag = (k, u, w, long, wide, id) => { const A = SPINES[k], Z = SPINES[k + 1], p = V.lerp(A.at(w * HOLD[k] * A.cut), Z.at(w * HOLD[k + 1] * Z.cut), u), X = V.norm(V.sub(Z.at(0.6), A.at(0.6))); return { nu: 1, nv: 3, under: 2, thick: 0.0014, far: 6, seed: 40 + id, bones: H5, paint: { c: [0.4, 0.2, 0.18], rough: 0.4, metal: 0, soft: 0.8, lay: LAY.membrane, scl: 8 }, at: (q, v) => { const s = V.add(p, [0.012 * sin(v * 4 + id), -long * v + 0.15 * long * sin(v * PI), -0.02 * v - 0.028 * sin(v * 2.6)]); return V.mad(s, X, (q - 0.5) * wide * (1 - 0.75 * v)); }, flat: (q, v) => [q * wide, v * long], fine: (x, y) => 0.001 * n3(x * 150, y * 60, id, 164), last(t, q, v) { const g = n3(q * 5, v * 9, id, 165); t.c = V.mul(V.lerp([0.42, 0.18, 0.12], [0.58, 0.42, 0.28], clamp(v + 0.5 * g)), lerp(0.6, 1, t.ao)); t.rough = 0.45; } }; };
// weed that has caught on the points
const weed = (i, t, long, wide, id) => { const p = SPINES[i].at(t), P = kelp({ c: [0.15, 0.15, 0.06], yellow: 0.35, holes: 0.2, mat: 0.08, wet: 0.9, rib: 1, seed: id, soft: 0.5, width: wide }); return { nu: 2, nv: 5, under: 1, blade: true, seed: 50 + id, bones: H5, paint: P, lay: 8, scl: 12, at: (u, v) => { const x = u * 2 - 1, w = wide * 0.5 * smooth(-0.12, 0.25, v) * (1 - 0.92 * max(0, (v - 0.35) / 0.65) ** 1.6), f = id * 1.7 + v * 1.6; return V.add(p, [x * w * cos(f) + 0.022 * sin(v * 5 + id), -long * v + 0.02 * sin(v * PI), x * w * sin(f) - 0.012 - 0.026 * sin(v * 3.4) + 0.004 * (1 - x * x)]); }, flat: (u, v) => [(u - 0.5) * wide, v * long], last(t, u, v) { t.c = V.mul(V.lerp(t.c, [0.34, 0.3, 0.12], 0.45 * smooth(0.6, 1, abs(u * 2 - 1))), lerp(0.55, 1.1, t.ao)); t.rough = 0.24; } }; };

// ───── what it comes out of: the wool has parted from ear to ear, and there is a long gum in the gap
function gum() {
  const S = SWOLLEN(57, p => smooth(0.02, -0.004, min(...SPINES.map(s => V.len(V.sub(p, V.mad(s.foot.p, s.d, 0.012))))) - 0.004) * 0.9 + 0.12), F = SPINES.map(s => s.foot.p), list = [rope(F, [0.0095, 0.0125, 0.0142, 0.0148, 0.0142, 0.0125, 0.0095], { n: 26, paint: S, bone: 5, k: 0.004, bump: (x, y, z) => 0.0035 * noise(x * 70, y * 70, z * 70, 3), amp: 0.004 })];
  for (const s of SPINES) list.push(ball(V.mad(s.foot.p, s.d, 0.008), [0.0118, 0.0142, 0.0112], { to: s.d, paint: S, bone: 5, k: 0.006 }));
  return make(new Group(list), { h: 0.0036, tris: 420, tris2: 100, hue: 0, reach: 0.007, name: 'the gum' });
}
export const bones = B;
export const fine = 1.15;
export default () => join(gum(), strips([...SPINES.map(spine), ...Array.from({ length: N - 1 }, (_, k) => sail(k)), rag(5, 0.5, 0.36, 0.1, 0.03, 1), rag(8, 0.72, 0.36, 0.085, 0.026, 2), rag(1, 0.5, 0.62, 0.075, 0.022, 3), weed(3, 0.62, 0.2, 0.026, 1), weed(7, 0.86, 0.15, 0.02, 2), weed(9, 0.8, 0.17, 0.024, 3)], { cell: 0.012, amount: 0.8 }));
