// Her rosary: pearls as large as plums, uneven, warm white with a blue shadow, a knot in the cord between each two, and every eleventh a bigger one of dark amber with something
// asleep in it. The game moves it (Rosary, abbess_body.js), so each bead lies whole on its bones. At the end hangs a sun with the face of a child that sleeps.
import { V, TAU, clamp, lerp, smooth, NACRE, LAY, STRING, SUN, LOOP, CHEST } from './frame.mjs';
import { Group, ball, bar, cut, curve, hash, limb, ring, rope, drum, field } from '../../sdf.mjs';
import { make, join } from '../../mesh.mjs';
import { over, n3, f3, gilt } from '../../matter.mjs';
import { coarse, strips } from '../../strips.mjs';
const { sin, cos, abs, max, min, floor, hypot, atan2, sqrt, PI } = Math;

export const fine = p => (p[1] < 2.47 && abs(p[0]) < 0.1 ? 1.9 : 1.2);
const mixc = (t, c, k, rough) => { k = clamp(k); t.c = V.lerp(t.c, c, k); if (rough !== undefined) t.rough = lerp(t.rough, rough, k); };
const two = (a, b, w) => (w < 0.02 ? [[a, 1]] : w > 0.98 ? [[b, 1]] : [[a, 1 - w], [b, w]]);
// one bead at c, its hole along d; to: half the way to the next, so that cord and knot belong to it
function bead(c, d, to, r, bones, seed, round, amber) {
  const R = amber ? r * 1.36 : r, x = V.norm(V.cross(d, abs(d[0]) < 0.9 ? [1, 0, 0] : [0, 0, 1])), z = V.cross(x, d), h = i => hash(seed, i, 3, 77) - 0.5, squash = 1 + 0.16 * h(1), push = V.add(V.mul(x, R * 0.1 * h(2)), V.mul(z, R * 0.1 * h(3)));
  const rows = [[-to, 0], [-R * 0.76, 0.7], [0, 1.03], [R * 0.76, 0.7], [to, 0]], n = 4;
  return {
    nu: amber ? 6 : round, nv: n, closed: true, seed,
    at: (u, v, q, j) => { const [a, k] = rows[Math.round(v * n)], s = (u + (0.5 / round) * j) * TAU, rad = k === 0 ? 0.0008 : R * k * (round > 4 ? 1.06 : 1.12); return V.add(V.add(V.mad(c, d, a * (k > 0 ? squash : 1)), k > 0 ? push : [0, 0, 0]), V.add(V.mul(x, cos(s) * rad), V.mul(z, sin(s) * rad))); },
    flat: (u, v) => [u * TAU * R, v * 2 * to], paint: { ...NACRE(5), c: amber ? [0.4, 0.17, 0.05] : [0.8, 0.76, 0.72], rough: amber ? 0.12 : 0.24, soft: amber ? 0.7 : 0.35, lay: amber ? LAY.glass : LAY.nacre, scl: 3 }, turn: false, under: 0, bones: () => bones,
    last(t) {
      const q = V.sub(t.p, c), l = V.dot(q, d), e = V.norm(V.sub(V.sub(q, V.mul(d, l * (1 - 1 / squash))), push)), away = abs(l) > R * 0.99;
      if (away) { t.c = V.mul([0.5, 0.43, 0.34], 0.8 + 0.4 * sin(l * 1400)); t.rough = 0.8; return; }
      t.n = V.norm(V.lerp(t.n, e, 0.9));
      const g = n3(e[0] * 5, e[1] * 5, e[2] * 5, seed), m = n3(e[0] * 1.8, e[1] * 1.8, e[2] * 1.8, seed + 4), hole = smooth(0.8, 0.97, abs(l) / R);
      if (amber) {
        // whoever it is lies on their side with drawn-up knees
        const a = V.dot(q, [1, 0, 0]) / R * Math.sign(c[2]), b = q[1] / R, s = min(hypot(a + 0.28, b - 0.3) - 0.2, hypot((a - 0.05) * 0.8, b + 0.1) - 0.3, hypot(a - 0.32, (b + 0.12) * 1.2) - 0.16);
        t.c = V.lerp([0.62, 0.3, 0.09], [0.3, 0.1, 0.03], clamp(0.5 + 0.7 * m)); mixc(t, [0.09, 0.03, 0.02], smooth(0.12, -0.08, s) * 0.85); mixc(t, [0.85, 0.55, 0.22], smooth(0.35, 0.8, g) * 0.3); t.rough = 0.1;
      } else { t.c = V.lerp([0.86, 0.8, 0.74], [0.56, 0.6, 0.72], smooth(0.35, -0.85, e[1] + 0.3 * m)); mixc(t, [0.86, 0.66, 0.62], smooth(0.1, 0.7, m) * 0.3); t.rough = clamp(0.2 + 0.12 * g, 0.1, 0.5); }
      mixc(t, [0.16, 0.11, 0.09], hole * 0.8, 0.7);
    },
  };
}
// beads along a line, graded: size(v) → radius
function strand(pts, size, bones, seed, round, every) {
  const C = curve(pts, 120), acc = [0]; for (let i = 1; i < C.length; i++) acc.push(acc[i - 1] + V.len(V.sub(C[i], C[i - 1])));
  const L = acc[120], at = l => { l = clamp(l, 0, L - 1e-6); let i = 0; while (acc[i + 1] < l) i++; return V.lerp(C[i], C[i + 1], (l - acc[i]) / (acc[i + 1] - acc[i])); }, out = [];
  let l = 0;
  for (let i = 0; i < 40; i++) {
    const amber = (i + 11 - every) % 11 === 0 && every >= 0, r = size(l / L) * (0.93 + 0.14 * hash(seed, i, 1, 5)), half = (amber ? r * 1.36 : r) + 0.0032;
    if (l + half * 2 > L + 0.012) break;
    const c = at(l + half), d = V.norm(V.sub(at(l + half + 0.012), at(l + half - 0.012)));
    out.push(bead(c, d, half, r, bones(c), seed * 40 + i, round, amber));
    l += half * 2;
  }
  return out;
}
const down = c => { const t = clamp((3.13 - c[1]) / 0.22, 0, 2); return t < 1 ? two(14, 15, t) : two(15, 16, t - 1); };
export function strings() {
  const L = [];
  L.push(...strand([[0, 3.13, 0.705], [0.002, 2.9, 0.706], [-0.001, 2.7, 0.704], [0, 2.472, 0.705]], v => lerp(0.0235, 0.0285, v), down, 1, 5, 8));
  for (const s of [1, -1]) {
    L.push(...strand([[s * 0.031, 3.29, 0.644], [s * 0.0575, 3.26, 0.672], [s * 0.061, 3.212, 0.6975], [s * 0.047, 3.163, 0.71], [s * 0.012, 3.12, 0.712]], () => 0.0195, c => two(s > 0 ? 23 : 25, 14, smooth(3.185, 3.125, c[1])), 2 + s, 5, -1));
    const w = [s * 0.127, 3.075, 0.605];
    L.push(...strand([[w[0] - 0.05, w[1] + 0.004, w[2] + 0.02], [w[0] - 0.045, w[1] - 0.075, w[2] + 0.02], [w[0], w[1] - 0.14, w[2] + 0.004], [w[0] + 0.045, w[1] - 0.08, w[2] - 0.02], [w[0] + 0.05, w[1] + 0.004, w[2] - 0.02]], v => 0.0235 + 0.0035 * sin(v * PI), () => [[LOOP[s > 0 ? 0 : 1], 1]], 6 + s, 5, 2));
    L.push(...strand([[s * 0.2, 3.67, 0.3], [s * 0.212, 3.5, 0.332], [s * 0.208, 3.33, 0.395], [s * 0.185, 3.17, 0.5], [s * 0.15, 3.085, 0.585], [s * 0.135, 3.06, 0.612]], v => lerp(0.0225, 0.0262, v), c => two(CHEST, LOOP[s > 0 ? 0 : 1], clamp((3.67 - c[1]) / 0.63)), 10 + s, 4, 4));
  }
  return L;
}
function sun() {
  const c = [0, 2.388, 0.712], G = [], F = [], bone = SUN, SHELL = { ...NACRE(9), c: [0.84, 0.79, 0.73] }, GOLD = gilt({ worn: 0.5, seed: 4 }), f = { paint: over(SHELL, { look(t) { mixc(t, [0.4, 0.3, 0.3], clamp(-t.edge * 0.9 - t.form * 0.3) * 0.7); mixc(t, [0.85, 0.6, 0.56], smooth(0.02, 0.005, hypot(abs(t.p[0]) - 0.0165, t.p[1] - c[1] + 0.009)) * 0.35); } }), bone, stiff: true }, at = (x, y, z) => [c[0] + x, c[1] + y, c[2] + z];
  // rays: straight ones and flames in turn, bound to a ring
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, long = i & 1 ? 0.058 : 0.066, w = i & 1 ? 0.0075 : 0, p = (r, o) => at(sin(a) * r + cos(a) * o, cos(a) * r - sin(a) * o, -0.001); G.push(rope([p(0.034, 0), p(0.044, w * 0.8), p(0.053, -w * 0.45), p(long, w * 0.2)], [0.0062, 0.0058, 0.004, 0.0012], { n: 6, paint: GOLD, bone, stiff: true, k: 0.001 })); }
  G.push(ring(at(0, 0, 0), 0.0385, 0.0034, { to: [0, 0, 1], paint: GOLD, bone, stiff: true, k: 0.001 }), drum(at(0, 0, -0.004), 0.037, 0.004, 0.002, { to: [0, 0, 1], paint: GOLD, bone, stiff: true, k: 0.001 }));
  // the face: round forehead, heavy lids, a small nose, cheeks, a mouth a little open
  F.push(ball(at(0, 0.001, 0), [0.033, 0.0345, 0.0165], { ...f, k: 0.002 }), ball(at(0, 0.012, 0.006), [0.0235, 0.0165, 0.0135], { ...f, k: 0.008 }), ball(at(0, -0.022, 0.008), [0.0095, 0.0075, 0.0085], { ...f, k: 0.006 }));
  for (const s of [1, -1]) F.push(ball(at(s * 0.0155, -0.009, 0.0075), [0.0105, 0.0095, 0.0085], { ...f, k: 0.007 }), cut(ball(at(s * 0.0118, 0.0035, 0.0205), [0.0078, 0.0052, 0.004]), { k: 0.004 }), ball(at(s * 0.0118, 0.0026, 0.0142), [0.0072, 0.0052, 0.0044], { ...f, k: 0.0012 }), cut(rope([at(s * 0.0048, 0.0014, 0.0185), at(s * 0.0118, -0.0022, 0.0196), at(s * 0.019, 0.0014, 0.0165)], 0.0011, { n: 6 }), { k: 0.0008 }), ball(at(s * 0.0034, -0.0065, 0.0185), [0.0027, 0.0022, 0.0025], { ...f, k: 0.002 }));
  F.push(limb(at(0, 0.005, 0.0165), at(0, -0.0055, 0.0205), [[0, 0.0022], [1, 0.0036]], { ...f, k: 0.004 }), ball(at(0, -0.0125, 0.0172), [0.0062, 0.0022, 0.003], { ...f, k: 0.0014 }), ball(at(0, -0.0165, 0.0166), [0.0052, 0.0024, 0.003], { ...f, k: 0.0014 }), cut(ball(at(0, -0.0143, 0.0205), [0.0046, 0.0009, 0.003]), { k: 0.0008 }));
  G.push(new Group(F, { k: 0.0012 }), ring(at(0, 0.0725, 0), 0.0075, 0.0026, { to: [1, 0, 0], paint: GOLD, bone, stiff: true, k: 0.001 }));
  return make(new Group(G, { k: 0.001 }), { name: 'sun', h: 0.0021, tris: 260, tris2: 50, hue: 0, reach: 0.0035, ao: 0.05 });
}
export default () => { const b = strips(strings(), { tris2: 10, contact: false, shade: false }), s = coarse(sun(), 0.022, 60); return join(coarse(b, 0.036, 330, { sticks: true }), s); };
