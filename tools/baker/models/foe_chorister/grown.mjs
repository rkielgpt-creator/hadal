// What the three voices share: the swollen flesh the right forearm runs out into, where the hood lies (hide.mjs is asked, nothing is copied from it), and
// the small things that settle on whoever stands still: barnacles, cords, tubes. Most of it is laid as strips of triangles, crisp and thin.
import { TAU, V, clamp, curve, hash, lerp, smooth } from '../../sdf.mjs';
import { f3, n3, over } from '../../matter.mjs';
import { P, SKIN, LAY } from './frame.mjs';
import { hide, under, pull } from './hide.mjs';
const { abs, max, min, sin, cos, floor, round, hypot, PI } = Math;

// weapons point along +Z from here
export const HILT = [-0.655, 1.085, 0.02];
export const EL = P(12), WR = P(13);
export const mixc = (t, c, k, rough, metal) => { if (k <= 0) return; k = min(k, 1); t.c = V.lerp(t.c, c, k); if (rough !== undefined) t.rough = lerp(t.rough, rough, k); if (metal !== undefined) t.metal = lerp(t.metal, metal, k); };

// ───── the hood. Where a line from outside first meets it on the way to p, coming in against `out`; where it hangs open, what it lies on
const HOODED = hide(), SOLID = (x, y, z) => min(HOODED(x, y, z), under(x, y, z));
export const slope = (p, e = 0.006) => V.norm([0, 1, 2].map(a => SOLID(...p.map((v, i) => v + (i === a ? e : 0))) - SOLID(...p.map((v, i) => v - (i === a ? e : 0)))));
export function lie(p, out, off = 0, far = 0.22) {
  const n = V.norm(out);
  let a = far;
  for (let i = 0; i < 500 && a > -0.2; i++) { const d = SOLID(...V.mad(p, n, a)); if (d < 0.0006) break; a -= max(d * 0.8, 0.0009); }
  const q = V.mad(p, n, a), N = slope(q);
  return { p: V.mad(q, N, off), n: N };
}
// what lies on it moves as it does
export const asHood = p => pull(p);
export const only = (...L) => () => L.map(b => (Array.isArray(b) ? b : [b, 1]));

// ───── skin that has been pushed open from inside: tight, livid, raw where it ends. raw(p) → 0..1
export const SWOLLEN = (seed, raw) => over(SKIN(seed, { red: 0.7, veins: 1, wrinkles: 0.9 }), {
  fine: (x, y, z) => 0.0005 * n3(x * 210, y * 210, z * 210, 900 + seed) + 0.0012 * raw([x, y, z]) * n3(x * 90, y * 90, z * 90, 901 + seed),
  look(t) {
    const p = t.p, r = raw(p), g = f3(p[0] * 40, p[1] * 40, p[2] * 40, 902 + seed);
    mixc(t, [0.33, 0.25, 0.28], 0.6 * smooth(0, 0.35, r + 0.1 * g));
    mixc(t, [0.135, 0.07, 0.07], 0.85 * smooth(0.45, 0.9, r + 0.22 * g), 0.24);
    mixc(t, [0.33, 0.22, 0.185], 0.6 * smooth(0.6, 1.05, r + 0.4 * g) * smooth(0, 0.5, t.edge + 0.3), 0.2);
    mixc(t, [0.07, 0.025, 0.03], 0.85 * smooth(0.1, 0.6, -t.edge) * smooth(0.2, 0.7, r));
  },
});

// which lines of a piece's grid are kept for the distance, evenly: thin() folds cords and hoops flat
export const few = (nu, nv, rows, cols = nu) => [[nu, cols], [nv, rows]].map(([n, k]) => Array.from({ length: k + 1 }, (_, i) => round((i * n) / k)));
// ───── a tube of `nu` sides along a path, as one piece for strips(). r(v, angle) metres; its ends close where that goes to nothing
export function tube(path, r, o = {}) {
  const { nu = 6, side = [0, 1, 0], twist = 0, flat = 1, vs } = o, n = path.length - 1, F = [], run = [0], R = typeof r === 'function' ? r : () => r;
  let N0 = side;
  path.forEach((p, i) => { const d = V.norm(V.sub(path[min(i + 1, n)], path[max(i - 1, 0)])), S = V.norm(V.cross(N0, d)), N = V.cross(d, S); N0 = N; F.push([S, N, d]); if (i) run.push(run[i - 1] + V.len(V.sub(p, path[i - 1]))); });
  const long = run[n] || 1, wide = o.wide || R(0.4, 0) * TAU, T = vs || run.map(q => q / long);
  const at = (u, v) => { const s = v * long; let i = 1; while (i < n && run[i] < s) i++; const f = clamp((s - run[i - 1]) / (run[i] - run[i - 1] || 1)), a = -u * TAU + twist * v, q = R(v, u); const S = V.lerp(F[i - 1][0], F[i][0], f), N = V.lerp(F[i - 1][1], F[i][1], f); return V.mad(V.mad(V.lerp(path[i - 1], path[i], f), S, cos(a) * q * flat), N, sin(a) * q); };
  return { nu, nv: T.length - 1, vs: T, closed: true, under: 0, sparse: few(nu, T.length - 1, o.rows || max(1, round((T.length - 1) / 3))), at, flat: (u, v) => [u * wide, v * long], own: (x, y) => [(x / wide) * TAU, y, wide / TAU], ...o };
}
// a block with sharp edges between a and b: half its width along `side`, half its height across that
export function slab(a, b, w, h, side, o) {
  const D = V.norm(V.sub(b, a)), S = V.norm(V.mad(side, D, -V.dot(side, D))), U = V.cross(D, S), L = V.len(V.sub(b, a)), out = [];
  const face = (c, X, Y, x, y) => out.push({ nu: 1, nv: 1, under: 0, far: 2, at: (u, v) => V.mad(V.mad(c, X, (u * 2 - 1) * x), Y, (1 - v * 2) * y), flat: (u, v) => [u * x * 2, v * y * 2 + (o.seed || 0) * 0.13], ...o });
  const m = V.lerp(a, b, 0.5), l = L / 2;
  // u to the right, v down, looked at from outside
  face(V.mad(m, U, h), S, V.mul(D, -1), w, l); face(V.mad(m, U, -h), V.mul(S, -1), V.mul(D, -1), w, l);
  face(V.mad(m, S, w), V.mul(U, -1), V.mul(D, -1), h, l); face(V.mad(m, S, -w), U, V.mul(D, -1), h, l);
  face(V.mad(m, D, l), S, U, w, h); face(V.mad(m, D, -l), S, V.mul(U, -1), w, h);
  return out;
}

// ───── barnacles: six plates leaning together like the walls of a tent, a dark mouth, and in it the beak it shuts itself in with. grade: 2 a great one, 1, 0 small
const CONE = { c: [0.6, 0.56, 0.47], rough: 0.86, metal: 0, lay: LAY.barnacle, scl: 8 };
export function barnacle(p, n, r, id, o = {}) {
  const grade = o.grade === undefined ? 1 : o.grade, h = k => hash(id, k, 5, 71), tall = r * lerp(0.85, 1.3, h(1)) * (o.tall || 1), lean = V.norm(V.add(n, [0.5 * (h(2) - 0.5), 0.45 * (h(3) - 0.3), 0.5 * (h(4) - 0.5)])), X = V.norm(V.cross(lean, abs(lean[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), Y = V.cross(lean, X), nu = o.nu || [6, 8, 10][grade], oval = 0.78 + 0.36 * h(5), spin = h(6) * TAU, mouth = lerp(0.36, 0.5, h(7));
  // foot, waist, rim, and down into the mouth
  const VS = [[0, 0.55, 1], [0, 0.6, 1], [0, 0.32, 0.6, 1]][grade], R = [[1.08, mouth * 1.05, 0.12], [1.08, mouth * 1.1, 0.1], [1.08, 0.82, mouth * 1.12, 0.16]][grade], H = [[-0.25, 1, 0.45], [-0.25, 1, 0.42], [-0.25, 0.46, 1, 0.36]][grade], rim = VS[VS.length - 2], pale = h(8), out = [];
  out.push({
    nu, nv: VS.length - 1, vs: VS, closed: true, under: 0, seed: id % 40, sparse: few(nu, VS.length - 1, 1, nu / 2).map((L, i) => (i ? [[0, 1], [0, 1, 2], [0, 2, 3]][grade] : L)), paint: o.paint || CONE, bones: o.bones,
    at: (u, v) => { let i = 1; while (i < VS.length - 1 && VS[i] < v - 1e-6) i++; const f = clamp((v - VS[i - 1]) / (VS[i] - VS[i - 1])), a = u * TAU + spin, q = round(u * nu) % nu, top = abs(v - rim) < 1e-4, w = lerp(R[i - 1], R[i], f) * r * (nu >= 10 ? (q % 2 ? 0.9 : 1.07) : 1) * (1 + 0.15 * (hash(q, id, 3, 73) - 0.5)), c = V.mad(p, lean, (lerp(H[i - 1], H[i], f) + (top ? 0.3 * (hash(q, id, 9, 72) - 0.5) : 0)) * tall); return V.mad(V.mad(c, X, cos(a) * w), Y, -sin(a) * w * oval); },
    flat: (u, v) => [u * TAU * r * 0.7, v * r * 2.2],
    fine: (x, y, u, v) => (v > rim + 0.02 ? 0 : 0.05 * r * abs(sin(u * PI * 6 + h(9))) ** 0.5 + 0.02 * r * sin(u * TAU * 21 + 2 * n3(u * 9, v * 5, id, 74)) + 0.014 * r * sin(v * 60 + 4 * n3(u * 5, v * 3, id, 75))),
    last(t, u, v) {
      const g = n3(t.p[0] * 160, t.p[1] * 160, t.p[2] * 160, 76), b = f3(t.p[0] * 28, t.p[1] * 28, t.p[2] * 28, 77), sm = (((u * 6 + h(9) / PI) % 1) + 1) % 1, seam = smooth(0.09, 0.02, min(sm, 1 - sm)), rib = 0.5 + 0.5 * sin(u * TAU * 21 + 2 * n3(u * 9, v * 5, id, 74)), w = v / rim;
      let c = V.lerp([0.33, 0.29, 0.23], [0.63, 0.59, 0.49], clamp(0.25 + 0.4 * pale + 0.35 * rib + 0.35 * g));
      // striped dull red violet, as the great ones are
      c = V.lerp(c, [0.33, 0.2, 0.22], 0.72 * smooth(0.35, 0.8, 0.5 + 0.5 * sin(u * TAU * 11 + 3 * h(12) + n3(u * 7, v * 3, id, 78))) * smooth(-0.35, 0.3, b + 0.5 * h(10) - 0.2));
      // green where water stands, bleached at the rim, black between the plates
      c = V.lerp(c, [0.13, 0.15, 0.07], 0.85 * smooth(0.66, 0.08, w + 0.45 * b));
      c = V.lerp(c, [0.8, 0.76, 0.66], 0.65 * smooth(0.76, 0.98, w + 0.1 * g));
      c = V.lerp(c, [0.09, 0.08, 0.06], 0.75 * seam * smooth(1.0, 0.9, w));
      if (w > 1) c = V.lerp(c, [0.03, 0.024, 0.023], smooth(1.02, 1.0 + 0.3 * (1 / rim - 1), w));
      t.c = V.mul(c, lerp(0.38, 1.08, smooth(0.12, 0.75, t.ao)) * lerp(1, 0.62, t.near || 0)); t.rough = w > 1.1 ? 0.3 : 0.82 + 0.1 * g;
    },
  });
  // the beak: two valves that meet in a ridge, half drawn in
  if (o.beak !== false && grade) { const q = r * mouth * 0.92, c = V.mad(p, lean, tall * (0.56 + 0.2 * h(11))), w = spin + 0.6, X1 = V.add(V.mul(X, cos(w)), V.mul(Y, -sin(w))), Y1 = V.add(V.mul(X, sin(w)), V.mul(Y, cos(w))); out.push({ nu: 2, nv: 1, under: 0, seed: id % 40, sparse: [[0, 2], [0, 1]], paint: CONE, bones: o.bones, at: (u, v) => V.mad(V.mad(V.mad(c, X1, (v - 0.5) * 2 * q), Y1, (u - 0.5) * 2 * q * oval), lean, u === 0.5 ? 0.17 * tall : 0), flat: (u, v) => [u * q * 2.2, v * q * 2], fine: (x, y) => 0.0006 * sin(y * 700), last(t, u) { const e = abs(u - 0.5) * 2; t.c = V.mul(V.lerp([0.46, 0.39, 0.32], [0.12, 0.08, 0.08], smooth(0.0, 0.7, e)), lerp(0.5, 0.9, t.ao)); if (e < 0.05) t.c = V.mul(t.c, 0.4); t.rough = 0.42; } }); }
  return out;
}
// ───── hemp that has been in the water a long time
export const hempLook = (t, turn, seed = 1) => { const [x, y, z] = t.p, g = n3(x * 60, y * 60, z * 60, 81 + seed), h = f3(x * 11, y * 11, z * 11, 82 + seed), s = 0.5 + 0.5 * sin(turn); let c = V.lerp([0.13, 0.09, 0.055], [0.52, 0.43, 0.29], clamp(0.25 + 0.6 * s + 0.3 * g)); c = V.lerp(c, [0.15, 0.17, 0.08], 0.7 * smooth(0.05, 0.45, h)); c = V.lerp(c, [0.66, 0.62, 0.52], 0.4 * smooth(0.1, 0.45, -h) * s); t.c = V.mul(c, lerp(0.45, 1.06, smooth(0.1, 0.8, t.ao)) * lerp(1, 0.6, t.near || 0)); t.rough = 0.86 - 0.25 * smooth(0, 0.4, h); };
const HEMP = { c: [0.4, 0.33, 0.22], rough: 0.85, metal: 0, lay: LAY.rope, scl: 9, soft: 0.08 };
// a laid cord through points; its strands show in the relief
export function cord(pts, r, o = {}) { const n = o.n || (pts.length - 1) * 3, path = curve(pts, n), pitch = o.pitch || r * 7, k = o.strands || 3, seed = o.seed || 1, T = tube(path, o.end ? v => r * lerp(1, o.end, smooth(0.8, 1, v)) : r, { nu: 4, ...o, paint: HEMP }), long = T.flat(0, 1)[1], turn = (u, v) => (u * k + (v * long * k) / pitch) * TAU; return { ...T, seed, fine: (x, y, u, v) => r * 0.3 * abs(sin(turn(u, v) / 2)), last: (t, u, v) => hempLook(t, turn(u, v) - PI / 2, seed) }; }
// a knot in a net: no more than a bead with four sides
export const bead = (p, n, r, id, o = {}) => { const X = V.norm(V.cross(n, abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), Y = V.cross(n, X); return { nu: 4, nv: 1, closed: true, under: 0, sparse: [[0, 2], [0, 1]], seed: id % 40, paint: HEMP, at: (u, v) => { const a = u * TAU + id, w = v ? 0.25 : 1.15 + 0.2 * sin(u * TAU * 2 + id); return V.mad(V.mad(V.mad(p, X, cos(a) * w * r), Y, -sin(a) * w * r), n, r * (v ? 1.15 : -0.35)); }, flat: (u, v) => [u * r * 6, v * r * 1.6], fine: (x, y, u, v) => r * 0.25 * abs(sin(u * TAU * 1.5 + v * 5)), last: (t, u, v) => hempLook(t, u * TAU * 3 + v * 10, id % 7), ...o }; };
// a knot: a fist of cord
export function knot(p, n, r, o = {}) { const X = V.norm(V.cross(n, abs(n[1]) < 0.9 ? [0.2, 1, 0.3] : [1, 0, 0])), Y = V.cross(n, X), id = o.seed || 1; return { nu: 6, nv: 3, vs: [0, 0.3, 0.7, 1], closed: true, turn: true, under: 0, sparse: [[0, 2, 4, 6], [0, 1, 3]], paint: HEMP, at: (u, v) => { const a = u * TAU, w = v < 0.01 || v > 0.99 ? 0.12 : 1.08 + 0.18 * sin(a * 3 + id), z = (0.5 - v) * 1.7; return V.mad(V.mad(V.mad(p, X, cos(a) * w * r), Y, -sin(a) * w * r), n, z * r + r * 0.4); }, flat: (u, v) => [u * r * 6, v * r * 3], fine: (x, y, u, v) => r * 0.22 * abs(sin(u * TAU * 2 + v * 9)), last: (t, u, v) => hempLook(t, u * TAU * 4 + v * 18, id), ...o }; }
