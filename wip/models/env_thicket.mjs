// What grows at the feet of the Long Kelp, and what is left of a tree: stumps, trunks that fell, boulders that roots have hold of
import { Group, TAU, V, clamp, curve, fbm, hash, lerp, noise, rope, smooth } from '../sdf.mjs';
import { make, sheet } from '../mesh.mjs';
import { far as lods, stalk, steps } from './_growth.mjs';
import { mix, net, one } from './_laid.mjs';
import { BARK, HIDE, KELP, TOP, WAX, bared, bark, blade, bole, crust, dir, frond, hold, limb, moss, pelt, roots, stem, tuft } from './_forest.mjs';
import { crag, fit, weather } from './_rock.mjs';
const { sin, cos, abs, hypot, max, min, pow, sqrt, PI } = Math;
const WOOD = 10, M = {}, STONES = { base: [0.26, 0.255, 0.3], pale: [0.38, 0.37, 0.39], top: [0.3, 0.3, 0.12], red: 0.35, gold: 0.2, rust: 0.4, low: 0.4 };
const boulder = (at, half, s, tris, o = {}) => make(new Group([crag(at, half, { s, cuts: 13, bed: 0.4, ledge: 0.04, gape: 0.025, bite: 0.04, worn: 0.14 })]), { name: 'stone', h: half[0] * 0.07, tris, tris3: tris * 0.46, tris2: tris * 0.2, ao: 0.4, crisp: { deg: 40, flat: 0.35 }, touch: weather({ s, ...STONES, ...o }) });
// a point on a line of points, v from 0 to 1
const along = (P, n = 24) => { const L = curve(P, n); return v => { const x = clamp(v) * n, i = min(n - 1, x | 0); return V.lerp(L[i], L[i + 1], x - i); }; };
// a thin root or stalk along a line, r(v) thick
const vine = (P, r, n, s, o = {}) => { const f = along(P); return stem(f, v => r(v) * (1 + 0.12 * sin(v * 13 + s)), () => o.out || [0.1, 0.2, 1], (p, N, v) => ({ ...bark(p, N, s, { foot: 0.5, green: 0.08 }), scl: 1.9, ...(o.look ? o.look(p, N, v) : {}) }), { sides: o.sides || 4, rows: steps(n, n).map(i => i / n), mid: [3, max(3, n >> 1)], few: [2, max(2, (n / 3) | 0)] }); };

// ── lanterns: a float as large as a head on every stalk, full of light, and a crown of leaves that hangs down round it
// the float: veined, ribbed a little, amber where it is fed and lime where it is ripe
const fruit = (c, r, s) => lods(sheet(10, 6, (u, v) => {
  const a = u * TAU, f = (v - 0.5) * PI, k = 1 + 0.05 * cos(a * 5 + s) * cos(f), y = sin(f);
  return V.add(c, [sin(a) * cos(f) * r * k, y * r * 1.24 + 0.1 * r * y * y, cos(a) * cos(f) * r * k]);
}, (u, v) => { const vein = pow(abs(cos(u * TAU * 2.5 + s / 2)), 6); return { c: V.mul(mix([0.95, 0.66, 0.2], [0.76, 0.84, 0.3], smooth(0.15, 0.75, v)), 1 - 0.22 * vein), rough: 0.26, glow: lerp(0.95, 0.72, vein), soft: 0.3, lay: WAX, scl: 3 }; }), 10, [0, 2, 4, 6, 8, 10], [0, 2, 4, 6], [0, 2, 3, 5, 7, 8, 10], [0, 1, 3, 5, 6]);
function lanterns({ s, F, r, thick, crown, len, stone }) {
  const H = (i, j) => hash(i, j, s), parts = [];
  F.forEach(([x, y, z], k) => {
    const a = Math.atan2(x, z), out = hypot(x, z), low = [x, y - r * 1.22, z], P = [[sin(a) * 0.05, -0.05, cos(a) * 0.05], [x * 0.16, y * 0.3, z * 0.16], [x * 0.62 + 0.1 * out * cos(a), y * 0.68, z * 0.62 - 0.1 * out * sin(a)], [x * 0.95, y - r * 2.6, z * 0.95], low], f = along(P), t = thick * lerp(0.8, 1.1, y / F[0][1]);
    parts.push(vine(P, v => t * lerp(1.15, 0.62, v) * (1 + 0.5 * smooth(0.93, 1, v)), y > 2 ? 11 : 7, s + k, { sides: 5, look: (p, N, v) => ({ c: mix(bark(p, N, s, { green: 0.15 }).c, [0.45, 0.44, 0.14], 0.7 * smooth(0.2, 0.9, v)), scl: 2.4 }) }), fruit([x, y, z], r, k * 1.7));
    for (let i = 0; i < crown; i++) { const q = s * 7 + k * 13 + i, b = (i / crown) * TAU + 0.5 * hash(q, 1), L = len * lerp(0.8, 1.12, hash(q, 2)) * lerp(0.8, 1, smooth(0.8, 3, y)), age = hash(q, 3) > 0.85 ? 0.8 : 0.2 * hash(q, 3); parts.push(blade([x + sin(b) * r * 0.2, y + r * 1.2, z + cos(b) * r * 0.2], b, L, 0.055 + 0.03 * L * hash(q, 4), lerp(0.35, 0.95, hash(q, 5)), -1.5, leafy(q, age), q, { rows: 6, mid: [[0, 1, 2], [0, 2, 4, 6]], few: [[0, 2], [0, 3, 6]] })); }
    for (let i = 0; i < (y > 2 ? 3 : 1); i++) { const q = s * 11 + k * 5 + i, v = lerp(0.3, 0.8, (i + hash(q, 1)) / 3); parts.push(...frond(f(v), a + i * 2.4 + 1, lerp(0.5, 0.85, hash(q, 2)), 0.1, q, { up: 0.5, fall: -1.3, glow: 0, small: true })); }
  });
  const foot = { s, foot: [0, 0], beyond: p => hypot(p[0], p[2]) - thick * 1.6, claws: () => [roots(Array.from({ length: 8 }, (_, i) => [(i / 8) * TAU + 0.5 * H(i, 11), lerp(0.14, 0.3, H(i, 12)), lerp(0.26, 0.42, H(i, 13)), lerp(0.022, 0.036, H(i, 14)), 0.5 * (H(i, 15) - 0.5), 0.12]), () => thick * 1.5, s, { deep: -0.09, forks: 1, k: 0.02 })] };
  return one(parts, hold([foot], { R: 0.42 }, { tris: 560, stones: stone }));
}
// their leaves: narrower and lighter than those of the great kelp
const leafy = (s, age) => { const hue = hash(s, 21), base = mix(mix([0.27, 0.3, 0.09], [0.38, 0.34, 0.1], hue), [0.34, 0.2, 0.08], age), tip = mix(mix([0.5, 0.58, 0.17], [0.66, 0.6, 0.18], hue), [0.55, 0.32, 0.11], age); return (u, w) => ({ c: V.mul(mix(base, tip, smooth(0.05, 0.9, w)), 0.9 + 0.22 * noise(w * 6 + s, u * 2, s)), soft: lerp(0.66, 0.84, w), ao: lerp(0.72, 1, smooth(0, 0.3, w)), rough: 0.32, scl: 1.8 }); };
M.kel_bull = () => fit(lanterns({ s: 81, F: [[0.32, 4.65, 0.17], [-0.6, 3.55, 0.33], [0.21, 2.71, -0.89], [0.82, 1.72, 0.78]], r: 0.15, thick: 0.05, crown: 8, len: 1.12, stone: [[0.16, 0.1, 0.27, 1]] }), [-1.509, -0.106, -1.751], [1.507, 5.095, 1.421]);
M.kel_bullb = () => fit(lanterns({ s: 83, F: [[-0.62, 1.94, -0.24], [0.8, 1.31, -0.48], [-0.02, 0.84, 1.3]], r: 0.125, thick: 0.036, crown: 8, len: 0.86, stone: [[0.05, -0.08, 0.25, 1]] }), [-1.174, -0.102, -0.99], [1.272, 2.279, 1.759]);

// ── a grove of sea palms, none higher than a knee: bowed stalks like rubber, and on each a mop of ribbed straps
M.kel_palm = () => {
  const s = 71, parts = [];
  [[-0.36, -0.12, 0.47, 1], [0.08, 0.2, 0.4, 0.92], [-0.08, -0.26, 0.31, 0.8], [0.2, -0.1, 0.5, 0.95], [-0.34, 0.27, 0.23, 0.72]].forEach(([x, z, h, g], k) => {
    const H = j => hash(k, j, s), a = H(1) * TAU, top = [x + 0.09 * sin(a), h, z + 0.09 * cos(a)], P = [[x, -0.05, z], [x - 0.02 * sin(a), h * 0.4, z - 0.02 * cos(a)], [x + 0.03 * sin(a), h * 0.8, z + 0.03 * cos(a)], top], hue = H(2);
    parts.push(stem(along(P), v => g * (lerp(0.036, 0.021, v) + 0.03 * smooth(0.12, 0, v) + 0.012 * smooth(0.9, 1, v)), () => [0, 0, 1], (p, N, v) => ({ c: V.mul(mix([0.3, 0.21, 0.1], [0.46, 0.42, 0.14], smooth(0.1, 0.9, v)), 0.9 + 0.3 * noise(p[0] * 9, p[1] * 14, p[2] * 9, s)), rough: 0.36, soft: 0.1, lay: KELP, scl: 3 }), { sides: 5, rows: [0, 0.12, 0.4, 0.75, 1], mid: [4, 2], few: [3, 1] }));
    const n = 11;
    for (let i = 0; i < n; i++) { const q = s * 5 + k * 17 + i, b = (i / n) * TAU + 0.35 * hash(q, 1), up = i % 3 ? lerp(0.35, 0.8, hash(q, 2)) : 1.15; parts.push(blade(V.add(top, [0, -0.006, 0]), b, g * lerp(0.27, 0.37, hash(q, 3)), g * lerp(0.021, 0.029, hash(q, 4)), up, -1.35, (u, w) => ({ c: V.mul(mix(mix([0.33, 0.3, 0.09], [0.42, 0.33, 0.1], hue), mix([0.62, 0.6, 0.2], [0.74, 0.56, 0.2], hue), smooth(0.05, 0.95, w)), (abs(u * 2 - 1) > 0.5 ? 1.12 : 0.86) * (0.9 + 0.2 * hash(q, 5))), rough: 0.3, soft: lerp(0.66, 0.82, w), ao: lerp(0.6, 1, smooth(0, 0.35, w)), scl: 4 }), q, { rows: 4, mid: [[0, 1, 2], [0, 2, 4]], few: [[0, 2], [0, 2, 4]], wring: 0.5 })); }
  });
  return fit(one(parts), [-0.783, -0.047, -0.572], [0.498, 0.638, 0.593]);
};

// ── feather weed: plumes of crimson, thinner than paper, rose where the light comes through
const plume = (p, a, len, s) => {
  const n = 12, O = dir(a), S = [cos(a), 0, -sin(a)], C = [p], T = [], lean = lerp(0.95, 1.4, hash(s, 1)), over = lerp(0.2, -0.5, hash(s, 2)), turn = 0.9 * (hash(s, 3) - 0.5), hue = hash(s, 4);
  for (let i = 0; i <= n; i++) { const v = i / n, e = lerp(lean, over, v * v), b = turn * v; const d = V.norm(V.add(V.mul(V.add(V.mul(O, cos(b)), V.mul(S, sin(b))), cos(e)), [0, sin(e), 0])); T.push(d); C.push(V.mad(C[i], d, len / n)); }
  const pos = [], nrm = [], col = [], mat = [], idx = [], mid = [], few = [], put = (q, N, v, w) => { pos.push(...q); nrm.push(...V.norm(N)); const c = mix(mix([0.24, 0.06, 0.1], [0.36, 0.08, 0.2], hue), mix([0.74, 0.34, 0.33], [0.72, 0.32, 0.5], hue), clamp(0.15 + 0.35 * v + 0.6 * w)); col.push(...V.mul(c, 0.85 + 0.3 * hash(s, v * 97, w * 31)), 0.4); mat.push(lerp(0.6, 1, w), (0.5 * len * pow(v, 1.4) + 0.05 * w) / 1.35, 0, lerp(0.64, 0.84, w)); return pos.length / 3 - 1; };
  const R = C.map((q, i) => { const t = T[min(i, n)], N = V.cross(t, S); return put(q, V.dot(N, [0, 1, 0]) < 0 ? V.mul(N, -1) : N, i / n, 0); }), tips = [[], []];
  for (let i = 1; i <= n; i++) for (const k of [0, 1]) {
    const v = i / n, z = k ? 1 : -1, t = T[min(i, n)], N0 = V.cross(t, S), N = V.dot(N0, [0, 1, 0]) < 0 ? V.mul(N0, -1) : N0, L = len * 0.34 * pow(sin(PI * pow(v * 0.93 + 0.05, 0.75)), 0.8) * lerp(0.85, 1.1, hash(s, i, k)), d = V.norm(V.add(V.mul(S, z), V.add(V.mul(t, 0.55 + 0.5 * v), V.mul(N, 0.12)))), W = V.mul(t, len * 0.028), b = C[i];
    const m = V.mad(b, d, L * 0.45), droop = [0, -0.16 * L, 0], tilt = V.mad(N, S, z * 0.35), A = put(V.add(m, W), tilt, v, 0.45), B = put(V.sub(m, W), tilt, v, 0.45), E = put(V.add(V.mad(b, d, L), droop), tilt, v, 1);
    idx.push(...(k ? [R[i], B, E, R[i], E, A] : [R[i], E, B, R[i], A, E]));
    tips[k].push(E);
  }
  // the stalk is as thin as a hair, a strip on edge. Far off the leaflets close into one leaf with a saw's edge
  for (const [L, g] of [[mid, 2], [few, 4]]) for (const k of [0, 1]) for (let i = 0; i < n; i += g) { const j = min(n, i + g), E = tips[k][min(n - 1, i + (g >> 1))], F = i + g >= n; L.push(...(k ? [R[i], E, R[j]] : [R[i], R[j], E])); if (F) continue; }
  const N = pos.length / 3;
  return { pos: Float32Array.from(pos), nrm: Float32Array.from(nrm), col: Float32Array.from(col), mat: Float32Array.from(mat), lay: new Uint8Array(N).fill(KELP), scl: new Float32Array(N).fill(4), idx: Uint32Array.from(idx), idx3: Uint32Array.from(mid), idx2: Uint32Array.from(few), hair: C };
};
M.kel_fern = () => {
  const s = 73, parts = [];
  for (let i = 0; i < 9; i++) { const a = i * 2.4 + 0.5 * hash(i, 1, s), len = lerp(0.5, 0.98, hash(i, 2, s)) * (i % 3 ? 1 : 0.7), p = [0.1 * sin(a * 1.7) - 0.05, -0.02, 0.1 * cos(a * 1.3) - 0.03], m = plume(p, a, len, s + i * 3), C = m.hair; delete m.hair; parts.push(m, stem(v => { const x = clamp(v) * 12, k = min(11, x | 0); return V.lerp(C[k], C[k + 1], x - k); }, v => lerp(0.0085, 0.0025, v), () => [0, 0, 1], (q, N, v) => ({ c: mix([0.2, 0.05, 0.08], [0.42, 0.12, 0.16], v), rough: 0.4, soft: lerp(0.64, 0.8, v), metal: (0.5 * len * pow(clamp(v), 1.4)) / 1.35, lay: KELP, scl: 4 }), { sides: 3, rows: [0, 0.25, 0.5, 0.75, 1], mid: [3, 1], few: [2, 1] })); }
  return fit(one(parts), [-0.665, -0.033, -0.531], [0.487, 0.904, 0.456]);
};
// ── short grass of the sea, a hand high
M.kel_turf = () => {
  const s = 77, parts = [];
  for (let i = 0; i < 22; i++) { const a = i * 2.4, R = 0.68 * sqrt((i + 0.5) / 22), b = hash(i, 1, s) * TAU, hue = hash(i, 2, s); parts.push(blade([R * sin(a), -0.01, R * cos(a)], b, lerp(0.14, 0.27, hash(i, 3, s)), 0.011, lerp(0.9, 1.45, hash(i, 4, s)), -0.4, (u, w) => ({ c: mix([0.2, 0.22, 0.08], mix([0.5, 0.56, 0.18], [0.62, 0.5, 0.2], hue), w), rough: 0.4, soft: lerp(0.64, 0.8, w), ao: lerp(0.5, 1, w), scl: 4 }), s + i, { rows: 2, mid: [[0, 2], [0, 1, 2]], few: [[0, 2], [0, 2]] })); }
  return fit(one(parts), [-0.719, -0.01, -0.835], [0.847, 0.231, 0.87]);
};

// ── a boulder that a young tree has hold of
M.kel_boulder = () => {
  const s = 91, H = (i, j) => hash(i, j, s), parts = [], B = [0.94, 0.72, 0.86], c = [-0.06, 0.52, -0.06], top = [-0.12, 1.2, -0.08];
  // where a line from the top of the stone down along the heading a lies on it, f: how far down
  const over = (a, f, r) => { const g = lerp(0.16, 2.35, f), q = V.norm([sin(a) * sin(g) / 1, cos(g), cos(a) * sin(g)]), k = 1 / sqrt((q[0] / B[0]) ** 2 + (q[1] / B[1]) ** 2 + (q[2] / B[2]) ** 2); return V.add(c, V.mul(q, k * lerp(0.98, 1, f) + r * 0.45)); };
  for (let i = 0; i < 12; i++) {
    const big = i < 6, a = (i / (big ? 6 : 6)) * TAU + 0.5 * H(i, 1) + (big ? 0 : 0.55), w = 0.5 * (H(i, 2) - 0.5), r = big ? lerp(0.075, 0.11, H(i, 3)) : lerp(0.028, 0.045, H(i, 3)), ph = 6 * H(i, 4), at = f => { const p = over(a + w * f * 2 + 0.14 * sin(f * 7 + ph), min(f, 0.82), r); return f > 0.82 ? [p[0] * lerp(1, 1.12, (f - 0.82) / 0.18), lerp(p[1], -0.16, (f - 0.82) / 0.18), p[2] * lerp(1, 1.12, (f - 0.82) / 0.18)] : p; }, L = [top, ...[0.04, 0.2, 0.36, 0.52, 0.68, 0.84, 1].map(at)], N = dir(a);
    parts.push(vine(L, v => r * lerp(1.15, 0.5, v), big ? 10 : 8, s + i, { sides: big ? 5 : 3, out: N }));
    if (big) { const f0 = lerp(0.36, 0.55, H(i, 6)), b = (H(i, 7) > 0.5 ? 1 : -1) * lerp(0.35, 0.6, H(i, 8)), at2 = f => { const t = lerp(f0, 1, f), g = min(t, 0.84), p = over(a + w * t * 2 + b * f, g, r * 0.6); return t > 0.84 ? [p[0] * 1.06, lerp(p[1], -0.16, (t - 0.84) / 0.16), p[2] * 1.06] : p; }; parts.push(vine([at(f0), ...[0.3, 0.6, 0.82, 1].map(at2)], v => r * lerp(0.75, 0.35, v), 6, s + 20 + i, { sides: 4, out: N })); }
  }
  // the tree itself
  const P = [[-0.12, 1.08, -0.08], [-0.1, 1.42, -0.04], [-0.02, 1.72, 0.02], [0.02, 2, 0.05]], f = along(P);
  parts.push(vine(P, v => lerp(0.1, 0.035, pow(v, 0.7)), 5, s + 40, { sides: 6 }));
  for (let i = 0; i < 7; i++) { const q = s * 3 + i; parts.push(...frond(f(lerp(0.35, 1, i / 6)), i * 2.4, lerp(0.75, 1.2, hash(q, 2)), lerp(0.11, 0.16, hash(q, 3)), q, { up: lerp(0.4, 1, hash(q, 4)), fall: -1.35, glow: i % 2 ? 0.55 : 0, rows: 6 })); }
  for (let i = 0; i < 4; i++) { const a = i * 1.9 + 0.6, g = lerp(0.25, 0.5, H(i, 31)); parts.push(pelt((x, y) => { const p = over(a + x, g + y * 0.6, 0), q = V.norm([(p[0] - c[0]) / B[0] ** 2, (p[1] - c[1]) / B[1] ** 2, (p[2] - c[2]) / B[2] ** 2]); return [V.mad(p, q, 0.01), q]; }, 0.36, 0.26, 0.045, (p, N, w) => moss(p, N, w, s + i), (p, N) => ({ ...moss(p, N, 1, s + i), lay: 0, scl: 1.4 }), s * 7 + i)); }
  for (let i = 0; i < 3; i++) { const a = i * 2.1 + 1.3, p = over(a, 0.42, 0), N = V.norm([sin(a), 0.5, cos(a)]); parts.push(...tuft(p, N, 0.26, s * 5 + i, { n: 6 })); }
  return fit(one(boulder(c, B, s, 460), boulder([0.95, 0.12, 0.55], [0.3, 0.24, 0.27], s + 5, 120), parts), [-1.488, -0.136, -1.22], [1.229, 1.96, 0.978]);
};

// ── what is left of a giant: where it was sawn through one can count its years, and they follow every fold of its bark
// how far out the bark of n stems grown together is at the angle a
const lobes = (a, R, n, s, deep = 0.13) => R * (1 - deep + deep * 1.5 * pow(abs(cos((a * n) / 2 + 0.35 * sin(a + s))), 0.7) + 0.05 * sin(a * 2 + s));
// the cut: rings that alternate, darker towards the heart, with a crack or two
const cut = (at, N, R, s, n = 24, rings = 8) => {
  const crack = [hash(s, 1) * TAU, hash(s, 2) * TAU];
  return net(n, rings, (p, q) => [at((p / n) * TAU, q / rings), N], (p, q, x) => { const a = (p / n) * TAU, f = q / rings, gap = max(...crack.map(k => smooth(0.2, 0, abs(((a - k + PI * 3) % TAU) - PI)) * smooth(0.1, 0.4, f))), ring = q % 2 ? 0.74 : 1.06, c = mix([0.42, 0.27, 0.13], [0.64, 0.52, 0.31], smooth(0.1, 0.8, f)); return { c: V.mul(mix(c, [0.4, 0.42, 0.17], 0.5 * smooth(0.1, 0.45, fbm(x[0] * 2, x[1] * 2, x[2] * 2, 2, s))), (q === rings ? 0.6 : ring) * (1 - 0.6 * gap) * (0.92 + 0.2 * noise(x[0] * 7, x[1] * 7, x[2] * 7, s))), rough: 0.62, ao: 1 - 0.4 * gap, lay: WOOD, scl: 1.6 }; }, [steps(n, 9), [0, rings]], [steps(n, 12), [0, rings >> 1, rings]]);
};
M.kel_stump = () => {
  const s = 95, H = (i, j) => hash(i, j, s), R = 0.64, n = 7, h = 0.735, wall = (a, y) => lobes(a, R, n, s) * (1 + 0.3 * pow(clamp(1 - y / 0.75), 1.8)), at = (a, y) => [sin(a) * wall(a, y), y + (y > 0.6 ? 0.02 * sin(a + 1) : 0), cos(a) * wall(a, y)], parts = [];
  const b = { s, foot: [0, 0], beyond: p => hypot(p[0], p[2]) - wall(Math.atan2(p[0], p[2]), clamp(p[1], 0, h)), claws: () => [roots(Array.from({ length: 9 }, (_, i) => [(i / 9) * TAU + 0.4 * (H(i, 1) - 0.5), lerp(0.28, 0.5, H(i, 2)), lerp(1.2, 1.6, H(i, 3)), lerp(0.085, 0.13, H(i, 4)), 0.5 * (H(i, 5) - 0.4), 0.14]), (a, y) => wall(a, y), s, { deep: -0.14 })] };
  parts.push(net(28, 5, (p, q) => { const a = (p / 28) * TAU, y = [-0.1, 0.08, 0.26, 0.48, 0.68, h][q], e = 0.02, t = V.sub(at(a + e, y), at(a - e, y)); return [at(a, y), V.cross(t, [0, 1, 0])]; }, (p, q, x) => { const a = (p / 28) * TAU, l = bark(x, [0, 0, 0], s, { foot: 0.35, deep: 0.8 * smooth(0.92, 0.72, wall(a, 1) / R) }); return { ...l, c: q === 5 ? mix(l.c, [0.6, 0.48, 0.28], 0.5) : l.c }; }, [steps(28, 10), [0, 3, 5]], [steps(28, 14), [0, 2, 5]]));
  parts.push(cut((a, f) => { const p = at(a, h); return [p[0] * f, h + 0.02 * f * sin(a + 1) + 0.006 * (1 - f), p[2] * f]; }, [0, 1, 0], R, s, 28));
  for (let i = 0; i < 6; i++) { const a = i * 1.1 + 0.3, y0 = lerp(0.3, 0.6, H(i, 31)); parts.push(pelt((x, y) => { const p = at(a + x / R, y0 + y), t = V.sub(at(a + x / R + 0.05, y0 + y), at(a + x / R - 0.05, y0 + y)); return [p, V.norm(V.cross(t, [0, 1, 0]))]; }, lerp(0.16, 0.3, H(i, 32)), lerp(0.14, 0.24, H(i, 33)), 0.035, (p, N, w) => (i === 4 ? crust : moss)(p, N, w, s + i), (p, N) => bark(p, N, s, { green: 0.3 }), s * 7 + i)); }
  // life goes on: shoots out of the bark, just under the cut
  for (let i = 0; i < 5; i++) { const a = i * 2.4 + 1, p = at(a, lerp(0.5, 0.66, H(i, 41))); parts.push(...frond(p, a, lerp(0.5, 0.85, H(i, 42)), lerp(0.1, 0.14, H(i, 43)), s * 3 + i, { up: lerp(-0.2, 0.2, H(i, 44)), fall: -1.3, glow: i % 2 ? 0.5 : 0, rows: 5 })); }
  for (let i = 0; i < 3; i++) { const a = i * 2.2 + 0.2, p = at(a, 0.34); parts.push(...tuft(p, V.norm([sin(a), 0.3, cos(a)]), 0.24, s * 5 + i, { n: 6 })); }
  return fit(one(parts, hold([b], { R: 1.5 }, { tris: 1300, stones: [[0.95, 0.72, 0.2, 1]] })), [-1.616, -0.136, -1.466], [1.436, 0.742, 1.545]);
};

// ── one that fell: a sawn end, a torn end, and everything that found a place to live on it
M.kel_log = () => {
  const s = 97, H = (i, j) => hash(i, j, s), n = 6, X0 = -3.36, X1 = 3.3, parts = [], line = x => [x, 0.5 + 0.05 * sin(x * 0.9 + 1), 0.02 + 0.09 * sin(x * 0.6)], R = x => lerp(0.53, 0.44, (x - X0) / (X1 - X0)), wall = (x, a) => lobes(a - 0.24 * x, R(x), n, s, 0.16) * (1 + 0.05 * noise(x * 1.1, a, s)), at = (x, a) => { const c = line(x), r = wall(x, a); return [c[0], c[1] + cos(a) * r, c[2] + sin(a) * r]; };
  const normal = (x, a) => V.norm(V.cross(V.sub(at(x + 0.05, a), at(x - 0.05, a)), V.sub(at(x, a - 0.05), at(x, a + 0.05)))), cols = 20, rows = 13;
  parts.push(net(cols, rows, (p, q) => { const a = (p / cols) * TAU, x = lerp(X0, X1, q / rows), N = normal(x, a), c = line(x), P = at(x, a), O = V.sub(P, c); return [P, V.dot(N, O) < 0 ? V.mul(N, -1) : N]; }, (p, q, x) => { const a = (p / cols) * TAU, X = lerp(X0, X1, q / rows), l = bark(x, [0, cos(a), 0], s, { foot: 0.6, green: -0.1, deep: 0.85 * smooth(0.95, 0.76, wall(X, a) / R(X)) }); return { ...l, lay: BARK + 64, ao: l.ao * lerp(0.6, 1, smooth(-1, 0.1, cos(a))) }; }, [steps(cols, 8), steps(rows, 4)], [steps(cols, 10), steps(rows, 7)]));
  const end = (x, z) => cut((a, f) => { const p = at(x, a), c = line(x); return [x + z * 0.012 * (1 - f), lerp(c[1], p[1], f), lerp(c[2], p[2], f)]; }, [z, 0, 0], 0.5, s + 3, 20, 6);
  parts.push(end(X0, -1), end(X1, 1));
  // the torn end: long splinters that the last of it hung on
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU, f = 0.35 + 0.5 * H(i, 3), c = line(X1), p = at(X1, a), y = lerp(c[1], p[1], f), z = lerp(c[2], p[2], f), L = lerp(0.25, 0.75, H(i, 1)), w = lerp(0.05, 0.1, H(i, 2)); parts.push(stem(v => [X1 - 0.06 + (L + 0.06) * v, y + 0.1 * v * (H(i, 4) - 0.4), z + 0.12 * v * (H(i, 5) - 0.5)], v => w * (1 - 0.96 * pow(clamp(v), 0.8)), () => [0, 1, 0], (q, N, v) => ({ c: V.mul(mix([0.56, 0.42, 0.22], [0.7, 0.58, 0.36], v), 0.8 + 0.4 * H(i, 6)), rough: 0.7, lay: WOOD + 64, scl: 2 }), { sides: 4, rows: [0, 0.4, 1], mid: [3, 1], few: [2, 1] })); }
  for (let i = 0; i < 12; i++) { const x0 = lerp(X0 + 0.35, X1 - 0.4, (i * 0.618 + 0.1) % 1), a0 = 1.5 * (H(i, 31) - 0.5) + (i % 4 === 3 ? 1.5 : 0), shell = i % 4 === 3; parts.push(pelt((x, y) => { const N = normal(x0 + y, a0 + x / 0.5), P = at(x0 + y, a0 + x / 0.5); return [P, V.dot(N, V.sub(P, line(x0 + y))) < 0 ? V.mul(N, -1) : N]; }, lerp(0.2, 0.36, H(i, 32)) * (shell ? 0.7 : 1), lerp(0.3, 0.55, H(i, 33)) * (shell ? 0.5 : 1), shell ? 0.03 : 0.05, (p, N, w) => (shell ? crust : moss)(p, N, w, s + i), (p, N) => ({ ...bark(p, N, s, { green: 0.3 }), lay: BARK + 64 }), s * 7 + i)); }
  for (let i = 0; i < 9; i++) { const x = lerp(X0 + 0.3, X1 - 0.3, (i + H(i, 41)) / 9), a = (i % 2 ? 1 : -1) * lerp(0.1, 1, H(i, 42)); parts.push(...frond(at(x, a), a > 0 ? 0.8 * (H(i, 43) - 0.5) : PI + 0.8 * (H(i, 43) - 0.5), lerp(0.55, 1, H(i, 44)), lerp(0.1, 0.15, H(i, 45)), s * 3 + i, { up: lerp(0.3, 0.9, H(i, 46)), fall: -1.4, age: 0.6 * H(i, 47), glow: i % 3 === 0 ? 0.5 : 0, rows: 5 })); }
  for (let i = 0; i < 4; i++) { const a = (i % 2 ? 1 : -1) * 1.1, x = lerp(-2.6, 2.6, (i + 0.5) / 4); parts.push(...tuft(at(x, a), V.norm([0, cos(a), sin(a)]), 0.27, s * 5 + i, { n: 6 })); }
  return fit(one(parts, boulder([-2.3, 0.02, 0.56], [0.3, 0.22, 0.26], s + 5, 120), boulder([2.35, 0, -0.5], [0.36, 0.24, 0.3], s + 8, 120)), [-3.424, -0.141, -0.857], [4.034, 1.371, 0.87]);
};

// ── the ones that let go: whole trees that hang from their own leaves, and in the fist of their roots the boulder that was to hold them down
M.kel_fist = () => {
  const s = 101, H = (i, j) => hash(i, j, s), up = 2.05, b = bole({ s, n: 4, R: 0.35, r: 0.35, part: [8, 14], tops: [[-2.4, 1.6], [1.4, 1.9], [1.2, -2.4], [-1.8, -2.6]], turn: 0.22, low: 9, high: 6, lianas: 1, pelts: 6, shells: 2, weeds: 3, from: 2.4 });
  for (const m of b.parts) for (let i = 1; i < m.pos.length; i += 3) m.pos[i] += up;
  const paint = { c: [1, 1, 1], lay: HIDE, scl: 2.2 }, P = [[0.42, 3.3], [0.78, 2.62], [1.24, 1.95], [1.42, 1.15], [1.22, 0.38], [0.72, -0.08], [0.3, -0.2]], fingers = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU + 0.35 * (H(i, 1) - 0.5), w = 0.6 * (H(i, 2) - 0.5), r = lerp(0.1, 0.15, H(i, 3)), end = i % 3 ? 7 : 6, q = k => { const [R, y] = P[k], e = a + (w * k) / 6 + 0.07 * sin(k * 2.1 + i); return [sin(e) * R * lerp(0.95, 1.04, H(i, k + 4)), y, cos(e) * R * lerp(0.95, 1.04, H(i, k + 4))]; }, L = Array.from({ length: end }, (_, k) => q(k)), g = V.lerp(L[2], L[3], 0.5), c = (H(i, 15) > 0.5 ? 1 : -1) * 0.34;
    fingers.push(rope(L, [r * 0.6, r * 1.05, r, r * 0.92, r * 0.78, r * 0.5, r * 0.25].slice(0, end), { k: 0.05, n: 18, paint }), rope([g, ...[3.5, 4.3, 5].map((k, j) => { const p = V.lerp(q(k | 0), q(min(6, (k | 0) + 1)), k % 1), e = (c * (j + 1)) / 3; return [p[0] * cos(e) + p[2] * sin(e), p[1], p[2] * cos(e) - p[0] * sin(e)]; })], [r * 0.62, r * 0.55, r * 0.42, r * 0.16], { k: 0.04, n: 10, paint }));
  }
  const wood = make(new Group(fingers), { name: 'fingers', h: 0.026, tris: 2100, tris3: 880, tris2: 360, ao: 0.35, touch: v => { const l = bark([v.p[0], v.p[1] - up, v.p[2]], v.n, s, { deep: clamp(-v.edge * 0.6), foot: 0.8, green: 0.1 }); Object.assign(v, { c: V.mul(l.c, 0.9), rough: l.rough, lay: HIDE, scl: 2.2, soft: 0 }); } }), parts = [];
  // hairs that still look for the ground
  for (let i = 0; i < 13; i++) { const a = i * 2.4, R = 1.05 * sqrt((i + 0.5) / 13), y0 = lerp(0, 0.5, R * R), L = lerp(0.35, 0.85, H(i, 21)), q = v => [sin(a) * R + 0.06 * sin(v * 6 + i) * v, y0 - (y0 + 0.02 + L) * v, cos(a) * R + 0.06 * cos(v * 5 + i) * v]; parts.push(stem(q, v => lerp(0.02, 0.005, v), () => [0, 0, 1], (p, N, v) => ({ c: mix([0.36, 0.26, 0.14], [0.52, 0.42, 0.24], v), rough: 0.6, soft: lerp(0.62, 0.75, v), metal: 0.12 * clamp(v) ** 1.5, lay: KELP, scl: 3 }), { sides: 3, rows: [0, 0.3, 0.65, 1], mid: [2, 2], few: [2, 1] })); }
  for (let i = 0; i < 7; i++) { const a = i * 2.4 + 0.5, k = lerp(1.6, 2.6, H(i, 31)), R = lerp(P[k | 0][0], P[(k | 0) + 1][0], k % 1) + 0.08, y = lerp(P[k | 0][1], P[(k | 0) + 1][1], k % 1); parts.push(...frond([sin(a) * R, y, cos(a) * R], a, lerp(1, 1.7, H(i, 32)), lerp(0.14, 0.2, H(i, 33)), s * 3 + i, { up: 0.3, fall: -1.45, age: 0.4 * H(i, 34), glow: i % 2 ? 0.55 : 0, rows: 7 })); }
  return fit(one(b.parts, wood, boulder([0, 0.92, 0], [1.2, 0.98, 1.16], s, 460, { low: -9 }), parts), [-3.169, -0.875, -3.282], [2.066, 42.181, 2.497]);
};

export default () => {
  const only = process.env.ONLY, out = {};
  for (const [name, f] of Object.entries(M)) {
    if (only && only !== name) continue;
    const m = f(), box = [0, 1, 2].map(a => { let lo = 1e9, hi = -1e9; for (let i = a; i < m.pos.length; i += 3) { lo = min(lo, m.pos[i]); hi = max(hi, m.pos[i]); } return [lo, hi]; });
    console.log(`  ${name}: ${m.idx.length / 3} → ${(m.idx3 || []).length / 3} → ${(m.idx2 || []).length / 3} triangles, ${m.lay.length} vertices, box ${box.map(b => b[0].toFixed(2)).join()} … ${box.map(b => b[1].toFixed(2)).join()}`);
    out[name] = m;
  }
  return out;
};
