// Weed that has rooted on the iron. Nobody sewed it on: two holdfasts have closed their fingers round the collar, one in front on the left, one behind on the
// right, and from these long straps of sugar kelp run over the shoulders and hang where they fall, ruffled at the edges, torn at the ends, some to the knees;
// between them wrack with its bladders, two blades that are dying yellow, and mussels in the roots. More of it on the left than on the right.
import { TAU, V, clamp, field, ball, hash, lerp, noise, smooth, Group } from '../../sdf.mjs';
import { f2, kelp, mussel, n3 } from '../../matter.mjs';
import { strips } from '../../strips.mjs';
import { B } from './frame.mjs';
import { sewn } from './maw.mjs';
const { min, max, abs, sin, cos, PI, floor, hypot, sqrt, round } = Math;

// ───── what it lies on: hull, collar, whatever he wears on his shoulders, and the cape behind
const GROUND = new Group([
  field([0, 1.3, 0, 0.4], (x, y, z) => { const Y = clamp(y, 1.03, 1.5), s = smooth(1.36, 1.52, Y), a = lerp(0.232, 0.15, s), b = z > 0 ? lerp(0.208, 0.13, s) : lerp(0.182, 0.125, s); return max((hypot(x / a, z / b) - 1) * min(a, b) * 0.85, y - 1.51, 0.98 - y); }),
  field([0, 1.5, -0.004, 0.18], (x, y, z) => max(hypot(x, z + 0.004) - 0.148, abs(y - 1.5) - 0.06), { k: 0.012 }),
  ball([0.255, 1.452, -0.01], [0.128, 0.136, 0.13], { k: 0.03 }), ball([-0.255, 1.452, -0.01], [0.128, 0.136, 0.13], { k: 0.03 }),
  field([0, 1.2, -0.17, 0.42], (x, y, z) => max(-z - 0.186 - 0.05 * smooth(1.42, 1.1, y) + 0.09 * max(0, abs(x) - 0.16), y - 1.47, abs(x) - 0.25 - 0.1 * (1.45 - y), z, 0.85 - y), { k: 0.02 }),
]);
const E_ = 0.002;
export const ground = (x, y, z) => GROUND.d(x, y, z), slope = p => V.norm([0, 1, 2].map(i => { const a = p.slice(), b = p.slice(); a[i] += E_; b[i] -= E_; return ground(...a) - ground(...b); })), onto = (p, off) => { for (let i = 0; i < 7; i++) p = V.mad(p, slope(p), off - ground(...p)); return p; };
// the way of something that starts at p, sets out along `to`, lies where it can lie and hangs in the end
export function lay(p, to, long, { off = 0.007, heavy = 7, lift = 0, n = 30, sway = 0, limp = 0 } = {}) {
  p = onto(p, off);
  let d = V.norm(V.mad(to, slope(p), -V.dot(to, slope(p)))), S = V.norm(V.cross(slope(p), d));
  const S0 = S, out = [], ds = long / n;
  for (let i = 0; i <= n; i++) {
    S = V.norm(V.mad(S, d, -V.dot(S, d)));
    const u = i / n;
    out.push({ p, d, S, N: V.norm(V.cross(d, S)) });
    d = V.norm(V.add(d, [S0[0] * (sway + limp * sin(u * 9)) * ds, -heavy * ds, S0[2] * (sway + limp * sin(u * 9)) * ds]));
    let q = V.mad(p, d, ds);
    const g = ground(...q), o = off + lift * u * u;
    if (g < o) q = V.mad(q, slope(q), o - g);
    d = V.norm(V.sub(q, p));
    p = q;
  }
  return out;
}
export const along = (L, v) => { const x = clamp(v) * (L.length - 1), i = min(floor(x), L.length - 2), f = x - i, a = L[i], b = L[i + 1]; return { p: V.lerp(a.p, b.p, f), S: V.norm(V.lerp(a.S, b.S, f)), N: V.norm(V.lerp(a.N, b.N, f)), d: V.norm(V.lerp(a.d, b.d, f)) }; };

// ───── who moves it: near the roots chest and arms, never one of them by half; lower down the three loose bones
export const hang = p => {
  const [x, y, z] = p, a = abs(x), side = smooth(-0.1, 0.1, x), arm = 0.46 * smooth(0.19, 0.33, a) * smooth(1.18, 1.36, y), free = smooth(1.5, 1.26, y) * (1 - arm) * 0.94, back = smooth(0.02, -0.1, z) * smooth(0.2, 0.07, a), W = [];
  const chest = max(0, 1 - arm - free), hard = min(chest, chest > 0.98 ? 1 : 0.49 + 0.5 * smooth(0.02, 0.0, ground(...p) - 0.012) * smooth(1.42, 1.5, y));
  W.push([3, hard], [x > 0 ? 7 : 11, arm], [46, free * back]);
  const rest = free * (1 - back) + (chest - hard);
  W.push([47, rest * side], [48, rest * (1 - side)]);
  return W.filter(q => q[1] > 0.01).sort((p, q) => q[1] - p[1]).slice(0, 4);
};

// ───── blades
const KIND = {
  olive: s => kelp({ c: [0.27, 0.27, 0.09], yellow: 0.22, holes: 0.3, mat: 0.12, wet: 0.9, rib: 1, seed: s, soft: 0.5, width: 0.05 }),
  green: s => kelp({ c: [0.155, 0.245, 0.105], yellow: 0.12, holes: 0.2, mat: 0.06, wet: 0.95, rib: 1, seed: s, soft: 0.55, width: 0.05 }),
  brown: s => kelp({ c: [0.26, 0.175, 0.075], yellow: 0.2, holes: 0.35, mat: 0.16, wet: 0.85, rib: 1, seed: s, soft: 0.45, width: 0.05 }),
  yellow: s => kelp({ c: [0.52, 0.415, 0.125], yellow: 0.5, holes: 0.5, mat: 0.1, wet: 0.8, rib: 1, seed: s, soft: 0.65, width: 0.05 }),
}, paints = {}, stuff = (k, s) => paints[k + s] || (paints[k + s] = KIND[k](s));
const EDGE_ = { olive: [0.44, 0.42, 0.18], green: [0.3, 0.41, 0.19], brown: [0.4, 0.28, 0.13], yellow: [0.74, 0.62, 0.27] };
let count = 0;
function blade(root, to, o) {
  const id = ++count, h = k => hash(id, k, 7, 33), { long, wide, nv = 10, kind = 'olive', off = 0.008, heavy = 7, roll = 0, torn = h(1) < 0.45, lift = 0.012 } = o, path = o.path || lay(root, to, long, { off, heavy: heavy + 9 * smooth(0.45, 0.9, abs(to[0])), lift: lift * 0.6, sway: (h(2) - 0.5) * 7, limp: (h(3) - 0.5) * 16 }), W = wide / 2, ruff = lerp(0.34, 0.62, h(4)) * W, ph = h(5) * 2, tw = (h(6) - 0.5) * 2.2, curl = lerp(-0.2, 0.34, h(7)), end = torn ? 0.62 + 0.3 * h(8) : 0.08;
  // a narrow foot, widest a third of the way down; the end is drawn out, or it has been torn off across
  const half = v => W * (0.16 + 0.84 * smooth(0, 0.24, v)) * lerp(1, end, smooth(torn ? 0.75 : 0.45, 1, v) ** (torn ? 2 : 1.3));
  const at = (u, v, q, j) => {
    const x = u * 2 - 1, e = abs(x), sd = x < 0 ? 0 : 1, J = j === undefined ? v * nv : j, bite = q === undefined || q === 1 || j < 2 || h(30 + j * 2 + sd) > 0.17 ? 1 : 0.42 + 0.3 * h(60 + j), jag = torn && v > 0.94 ? 0.05 * (h(90 + (q || 0)) - 0.35) : 0;
    const c = along(path, clamp(v - jag)), a = roll + tw * smooth(0.25, 1, v), ca = cos(a), sa = sin(a), X = x * half(v) * bite, z = ruff * e * smooth(0.04, 0.3, v) * sin((J + ph + sd * 0.8) * PI * 0.94) - curl * W * e * e + 0.0025 * (1 - e);
    return V.mad(V.mad(c.p, c.S, X * ca - z * sa), c.N, X * sa + z * ca);
  };
  const shade = 0.78 + 0.45 * h(11), waves = 34 + 16 * h(12);
  return {
    blade: true, nu: 2, nv, at, under: 1, seed: id % 40, paint: stuff(kind, 1 + (id % 4)), bones: hang, lay: 13, scl: 5, flat: (u, v) => [(u * 2 - 1) * max(half(v), 0.004) + id * 0.31, v * long + id * 0.17],
    // down the middle the blade is puckered in two rows, as sugar kelp is; the margin is thin and crimped
    fine: (x, y, u, v) => { const e = abs(u * 2 - 1), Y_ = v * long; return 0.0016 * smooth(0.62, 0.3, e) * smooth(0.04, 0.14, e) * (0.5 + 0.5 * sin(Y_ * TAU * waves + (u > 0.5 ? 2.2 : 0) + 2 * n3(Y_ * 20, id, 1, 131))) + 0.0009 * smooth(0.55, 0.95, e) * sin(Y_ * 900 + 4 * n3(Y_ * 60, u * 3, id, 132)); },
    last(t, u, v, side) {
      const e = abs(u * 2 - 1), g = n3(u * 7 + id, v * long * 60, id, 133), n = n3(u * 3 + id, v * long * 18, id, 134), Y_ = v * long, puck = smooth(0.62, 0.3, e) * smooth(0.04, 0.14, e) * (0.5 + 0.5 * sin(Y_ * TAU * waves + (u > 0.5 ? 2.2 : 0) + 2 * n3(Y_ * 20, id, 1, 131)));
      t.c = V.mul(t.c, shade * lerp(0.5, 1.15, smooth(0.12, 0.8, t.ao)) * lerp(1, 0.32, smooth(0.08, 0.7, t.near)) * lerp(0.62, 1.12, puck) * lerp(0.7, 1, smooth(0, 0.2, v)));
      t.c = V.lerp(t.c, V.mul(EDGE_[kind], 1 - 0.5 * t.near), smooth(0.76, 0.97, e + 0.07 * g) * smooth(0.06, 0.25, v) * 0.6);
      t.c = V.lerp(t.c, V.mul(EDGE_[kind], 0.75), 0.5 * smooth(0.09, 0.03, e) * smooth(1, 0.5, v) * (1 - 0.7 * t.near));
      // the ends have gone first
      t.c = V.lerp(t.c, kind === 'yellow' ? [0.36, 0.22, 0.1] : [0.29, 0.19, 0.085], smooth(0.62, 1, v + 0.16 * n) * 0.7);
      t.rough = clamp(t.rough + 0.22 * t.near + 0.08 * g - 0.04, 0.16, 0.85);
      if (side) t.c = V.mul(t.c, 1.12);
    },
  };
}
// ───── the round things: fingers of the holdfast, stalks, bladders
const tube = (path, long, R, o) => ({ nu: o.nu || 4, nv: o.nv || 4, closed: true, under: 0, turn: false, bones: hang, far: o.far || 4, flat: (u, v) => [u * 0.03, v * long], seed: o.seed || 1, paint: { c: [0.23, 0.155, 0.08], rough: 0.42, metal: 0, lay: 13, scl: 8, soft: 0.25 }, at: (u, v) => { const c = along(path, v), a = -u * TAU, r = max(R(v), 0.0003); return V.mad(V.mad(c.p, c.S, cos(a) * r), c.N, sin(a) * r); }, ...o });
const STALK = (t, u, v, k = 1) => { const g = n3(u * 9, v * 40, k, 141); t.c = V.mul(V.lerp([0.29, 0.195, 0.095], [0.12, 0.085, 0.045], clamp(0.5 + 0.7 * g)), lerp(0.35, 1.1, smooth(0.1, 0.75, t.ao)) * lerp(1, 0.4, smooth(0.1, 0.8, t.near))); t.rough = 0.36 + 0.12 * g; };
function holdfast(p, n, big, seed) {
  const out = [], c = onto(p, 0.004), N = slope(c), X = V.norm(V.cross(N, [0, 1, 0.1])), Y = V.cross(N, X);
  for (let i = 0; i < n; i++) {
    const h = k => hash(i, k, seed, 35), a = TAU * ((i + 0.6 * h(1)) / n), to = V.add(V.mul(X, cos(a)), V.mul(Y, sin(a))), long = big * (0.8 + 0.7 * h(2)), path = lay(V.mad(c, to, 0.006), to, long, { off: 0.0025, heavy: 26, sway: (h(3) - 0.5) * 46, limp: (h(4) - 0.5) * 50, n: 14 }), r0 = 0.0074 + 0.002 * h(5);
    out.push(tube(path, long, v => lerp(r0, 0.0016, v ** 0.8) * (1 + 0.25 * sin(v * 9 + i)), { nu: 4, nv: 4, seed: 3 + i, far: 4, last: (t, u, v) => { STALK(t, u, v, i); t.c = V.lerp(t.c, [0.5, 0.4, 0.24], smooth(0.75, 1, v) * 0.5); } }));
  }
  // the knot they come from
  out.push({ nu: 7, nv: 3, closed: true, under: 0, seed: 2, far: 8, bones: hang, paint: { c: [0.2, 0.135, 0.07], rough: 0.5, metal: 0, lay: 13, scl: 6, soft: 0.2 }, flat: (u, v) => [u * 0.1, v * 0.03], at: (u, v) => { const a = u * TAU, r = 0.0225 * [1.25, 1, 0.62, 0.02][min(3, round(v * 3))], z = [-0.004, 0.0085, 0.0165, 0.0195][min(3, round(v * 3))]; return V.mad(V.mad(V.mad(c, X, cos(a) * r * (1 + 0.16 * sin(a * 3 + seed))), Y, sin(a) * r), N, z); }, last: (t, u, v) => STALK(t, u * 5, v, 9), turn: V.dot(V.cross(X, Y), N) < 0 });
  return { out, c, N };
}
function bladder(p, d, r, seed, kind = 'olive') {
  const N = slope(p), D_ = V.norm(d), S = V.norm(V.cross(N, D_)), M = V.cross(D_, S), prof = [0.16, 0.72, 1, 0.66, 0.06], at_ = [0, 0.22, 0.5, 0.82, 1];
  return { nu: 5, nv: 4, vs: at_, closed: true, under: 0, seed, far: 5, paint: stuff(kind, 1), lay: 18, scl: 9, soft: 0.6, bones: hang, flat: (u, v) => [u * r * TAU, v * r * 3.2], at: (u, v, q, j) => { const J = j === undefined ? round(v * 4) : j, a = -u * TAU, R = r * prof[J], c = V.mad(V.mad(p, D_, (v - 0.3) * r * 3.1), M, r * 0.8); return V.mad(V.mad(c, S, cos(a) * R), M, sin(a) * R); },
    last(t, u, v) { t.c = V.mul(V.lerp([0.42, 0.37, 0.13], [0.62, 0.53, 0.22], smooth(0.1, 0.6, sin(u * TAU) * 0.5 + 0.5)), lerp(0.4, 1.1, t.ao) * lerp(1, 0.6, t.near)); t.rough = 0.17; } };
}
// wrack: a strap that forks and forks again, a pair of bladders under each fork
function wrack(root, to, long, seed, kind) {
  const out = [], grow = (p, d, l, w, k) => {
    const id = seed * 7 + out.length, h = q => hash(id, q, 3, 37), path = lay(p, d, l, { off: 0.011, heavy: 7, sway: (h(1) - 0.5) * 12, n: 12 }), e = path[12];
    out.push(blade(null, null, { path, long: l, wide: w, nv: 4, kind, roll: (h(2) - 0.5) * 0.5, torn: k === 0 ? h(3) < 0.5 : true }));
    if (k > 0) { for (const s of [1, -1]) grow(V.mad(e.p, e.d, -0.006), V.norm(V.mad(e.d, e.S, s * (0.55 + 0.3 * h(4 + s)))), l * 0.82, w * 0.86, k - 1); if (h(8) < 0.8) for (const s of [1, -1]) out.push(bladder(V.mad(V.mad(e.p, e.d, -0.02), e.S, s * w * 0.42), e.d, 0.0068 + 0.002 * h(9), id, kind)); }
  };
  grow(root, to, long, 0.022, 1);
  return out;
}
// a mussel: two valves that meet in an edge, high at the back, drawn to a beak where its beard holds on
function shell(p, a, k, i) {
  const N = slope(p), X = V.norm(V.cross([0, 1, 0], N)), U = V.cross(N, X), to = V.norm(V.add(V.add(V.mul(U, cos(a) * 0.8), V.mul(X, sin(a) * 0.8)), V.mul(N, 0.62))), W = V.norm(V.cross(to, V.add(N, V.mul(X, 0.4 * sin(i * 2.4))))), T = V.cross(W, to), long = 0.044 * k, PAINT = mussel({ seed: i + 1, worn: 0.5, beak: [0, 0, 0], c: [0.1, 0.115, 0.17] }), vs = [0, 0.24, 0.62, 0.9, 1], front = [0.0008, 0.0052, 0.0078, 0.0062, 0.002], back = [0.0012, 0.0078, 0.0138, 0.0105, 0.003], deep = [0.0008, 0.0062, 0.0086, 0.005, 0.0004], base = V.mad(p, N, 0.002);
  return [1, -1].map(side => ({ nu: 2, nv: 4, far: 3, us: [0, 0.45, 1], vs, turn: side < 0, seed: 20 + i, paint: PAINT, bones: hang, under: 0, flat: (u, v) => [lerp(-0.006, 0.012, u) * k, v * long],
    at: (u, v, q, j) => { const b = j === undefined ? 2 : j; return V.mad(V.mad(V.mad(base, to, v * long - 0.004), W, lerp(-front[b], back[b], u) * k), T, side * (u === 0 || u === 1 ? 0 : deep[b] * k)); },
    last(t, u, v) { const rim = smooth(0.08, 0, min(u, 1 - u)), r = 0.5 + 0.5 * sin(v * 34 + 3 * u); t.c = V.mul(V.lerp(V.lerp(V.lerp(t.c, [0.19, 0.225, 0.35], 0.55), [0.42, 0.36, 0.5], 0.7 * smooth(0.5, 0.1, v) + 0.12 * r), [0.55, 0.52, 0.45], rim * 0.6), lerp(0.5, 1.08, t.ao)); t.rough = 0.2 + 0.14 * r; } }));
}
export function list() {
  count = 0;
  const out = [], A = holdfast([0.105, 1.548, 0.105], 10, 0.056, 1), C = holdfast([-0.1, 1.548, -0.115], 8, 0.05, 2);
  out.push(...A.out, ...C.out);
  // the great straps: [root, way it sets out, long, wide, kind, how far off the ground, rows]
  const G = [
    // from the front holdfast over the left shoulder, down the arm and the breast
    [[0.14, 1.555, 0.06], [1, 0.15, -0.25], 0.68, 0.082, 'olive', 0.016, 12], [[0.15, 1.552, 0.075], [1, 0, 0.12], 0.5, 0.056, 'brown', 0.02, 11], [[0.13, 1.53, 0.12], [0.75, -0.2, 0.55], 0.44, 0.058, 'green', 0.012, 10], [[0.1, 1.51, 0.135], [0.3, -0.7, 0.6], 0.5, 0.074, 'olive', 0.01, 10], [[0.06, 1.515, 0.13], [-0.35, -0.75, 0.55], 0.36, 0.05, 'brown', 0.013, 9], [[0.16, 1.55, 0.02], [0.8, 0.1, -0.7], 0.76, 0.074, 'yellow', 0.024, 13], [[0.17, 1.54, 0.09], [0.8, -0.3, 0.35], 0.3, 0.05, 'olive', 0.026, 8],
    // behind, over the cape
    [[0.13, 1.545, -0.08], [0.45, -0.3, -0.8], 0.66, 0.064, 'brown', 0.012, 12], [[0.075, 1.545, -0.118], [0.12, -0.5, -0.85], 0.74, 0.088, 'olive', 0.016, 12], [[0.0, 1.54, -0.14], [0.05, -0.5, -0.86], 0.74, 0.06, 'green', 0.01, 13], [[-0.06, 1.545, -0.125], [-0.1, -0.5, -0.86], 0.6, 0.064, 'olive', 0.018, 11], [[-0.105, 1.545, -0.095], [-0.4, -0.45, -0.8], 0.74, 0.078, 'brown', 0.013, 12], [[0.035, 1.545, -0.13], [-0.2, -0.5, -0.8], 0.45, 0.05, 'yellow', 0.024, 9],
    // the right shoulder gets what is left
    [[-0.14, 1.55, -0.04], [-1, 0.1, -0.1], 0.56, 0.076, 'olive', 0.014, 11], [[-0.13, 1.55, -0.075], [-0.8, 0.05, -0.55], 0.55, 0.054, 'green', 0.019, 11], [[-0.145, 1.55, 0.01], [-0.9, 0, 0.45], 0.4, 0.052, 'brown', 0.017, 9], [[-0.12, 1.52, 0.085], [-0.5, -0.55, 0.7], 0.34, 0.046, 'olive', 0.01, 8],
  ];
  G.forEach(([p, to, long, wide, kind, off, nv], i) => out.push(blade(p, to, { long, wide, kind, off, nv, roll: 0.22 * (hash(i, 1, 1, 39) - 0.5) })));
  // shorter ones that close the gaps between them
  [[0.2, 1.58, 0.0, 0.7, 0.2, 0.2], [0.235, 1.57, -0.05, 0.6, 0.18, -0.6], [0.215, 1.56, 0.06, 0.7, 0, 0.7], [-0.2, 1.57, -0.02, -0.7, 0, 0.3], [-0.22, 1.55, -0.07, -0.4, 0, -0.8], [0.03, 1.5, 0.14, -0.2, -0.8, 0.3]].forEach(([x, y, z, a, b, c], i) => out.push(blade([x, y, z], [a, b - 0.3, c], { long: 0.19 + 0.06 * hash(i, 2, 2, 39), wide: 0.05, kind: ['green', 'olive', 'brown', 'olive', 'brown', 'green'][i], off: 0.006, nv: 6 })));
  out.push(...wrack([0.165, 1.55, 0.05], [0.9, 0.1, 0.35], 0.12, 1, 'olive'), ...wrack([0.09, 1.5, 0.13], [0.45, -0.7, 0.4], 0.1, 2, 'brown'), ...wrack([-0.12, 1.55, -0.085], [-0.75, 0, -0.4], 0.12, 3, 'olive'), ...wrack([-0.02, 1.53, -0.14], [0.2, -0.6, -0.7], 0.11, 4, 'green'));
  [[0.125, 1.56, 0.085, 0.4, 1.1], [0.09, 1.558, 0.12, 2.2, 0.95], [0.137, 1.53, 0.105, 4.0, 0.85], [0.075, 1.52, 0.13, 5.2, 0.75], [-0.115, 1.558, -0.1, 1.0, 1.05], [-0.08, 1.557, -0.13, 3.2, 0.85], [-0.128, 1.53, -0.085, 5.0, 0.8]].forEach(([x, y, z, a, k], i) => out.push(...shell(onto([x, y, z], 0.005), a, k, i)));
  return out;
}
export const fine = 1.05, mm = 1.7;
export const bones = B;
export const poses = { swing: { 46: [25, 0, 0], 47: [25, 0, 15], 48: [25, 0, -10], 7: [0, 0, 25], 11: [-30, 0, 0] } };
export default () => sewn(strips(list(), { tris2: 700, solid: (x, y, z) => ground(x, y, z) + 0.004 }), 0.75);
