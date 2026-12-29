// Ondrel's gown is no cloth. It is her own mantle, as a cuttlefish has one, let down in five tiers like the skirts of a Spanish dancer: heavy, wet, alive, each tier
// gathered under the border of the one above, swelling, leaning over and rolled up at its edge, where it is thin and pale. It is written as she stands (frame.mjs):
// a wave runs round every tier, whose crests are folds; a fine net of it is made first, a few hundred triangles are chosen out of that, and the net tells the
// picture of the surface how the folds really run between them.
import { hash } from '../../sdf.mjs';
import { blend, join, thin } from '../../mesh.mjs';
import { f3, n2, n3, o3, spot } from '../../matter.mjs';
import { gloom, strips } from '../../strips.mjs';
import { LAY, TAU, V, armAt, clamp, dim, hangs, lerp, outline, settle, smooth } from './frame.mjs';
const { PI, abs, atan2, ceil, cos, floor, hypot, max, min, round, sin, sqrt } = Math;

// from its gathers to its border: heights, folds round her, how deep they are and how far the whole stands off from the outline, triangles near and far.
// hem: corners of its rolled border. bare: its roll is never seen from inside. lining: rows of its inner side, where one looks into it from below.
// The fourth has a tear, healed long ago
const TEAR = 0.725, ARM = armAt(0, 0.86).a, TIERS = [
  { y0: 2.62, y1: () => 2.24, n: 32, deep: 0.028, off: 0.027, turn: 0.04, lip: 0.04, flow: 0.05, tris: 262, far: 120, hem: 122, bare: true },
  { y0: 2.31, y1: () => 1.95, n: 34, deep: 0.034, off: 0.032, turn: 0.31, lip: 0.044, flow: 0.07, tris: 330, far: 140, hem: 130, bare: true },
  { y0: 2.02, y1: () => 1.62, n: 33, deep: 0.043, off: 0.036, turn: 0.17, lip: 0.054, flow: 0.09, tris: 388, far: 215, hem: 150 },
  { y0: 1.7, y1: a => 1.26 + 0.17 * max(0, 1 - abs(a - TEAR) / 0.05) ** 0.8, n: 29, deep: 0.056, off: 0.046, lean: 0.5, turn: 0.52, lip: 0.064, flow: 0.11, tris: 580, far: 232, hem: 168, lining: [0, 0.4, 0.73, 0.91] },
  { y0: 1.34, y1: a => 0.83 + 0.09 * cos(12 * (a - ARM)), n: 24, deep: 0.066, off: 0.074, lean: 0.34, turn: 0.08, lip: 0.075, flow: 0.13, tris: 1250, far: 270, hem: 236, roll: 0.945, lining: [0, 0.26, 0.54, 0.78, 0.91] },
];
// where the stole lies, on both sides of the front, the folds lie flat under it
const flat = (a, r, y) => { const x = abs(sin(a) * r); return cos(a) > 0 ? lerp(0.74, 1, smooth(0.06, 0.14, x)) * smooth(0.42, 0.27, x) * smooth(1.32, 1.44, y) : 0; };
const C = 12, VS = [0, 0.035, 0.08, 0.13, 0.19, 0.26, 0.33, 0.4, 0.47, 0.54, 0.61, 0.67, 0.73, 0.78, 0.82, 0.855, 0.885, 0.91, 0.93, 0.945, 0.96, 0.973, 0.987, 1], J = VS.length, VR = 0.885, JR = VS.indexOf(VR);

function frill(T, id) {
  const { n, y0, y1, deep, off, lip } = T, nc = n * C, wrap = i => ((i % n) + n) % n, h = (i, k) => hash(wrap(i), id, k, 977);
  // broad folds stand beside narrow ones
  const wide = Array.from({ length: n }, (_, i) => 0.5 + 1.05 * h(i, 1) ** 1.2), all = wide.reduce((a, b) => a + b), A = [T.turn];
  for (let i = 0; i < n; i++) A.push(A[i] + (wide[i] / all) * TAU);
  // here and there an arm has lain on it, and a few folds side by side are pressed flat. And the water has combed them: for a stretch they all lean the one way,
  // and then the other
  const round_ = (i, f, s) => n2(cos(A[wrap(i)]) * f + id * 7, sin(A[wrap(i)]) * f, s), press = i => 1 - 0.75 * smooth(0.66, 0.84, 0.5 + 0.5 * round_(i, 1.9, 5)), size = i => clamp(wide[wrap(i)], 0.7, 1.35), comb = a => n2(cos(a) * 1.15 + id * 3.1, sin(a) * 1.15, 6);
  const S = new Float64Array(nc * J * 3), G = new Float32Array(nc * J), at = (c, j) => { const o = (j * nc + ((c % nc) + nc) % nc) * 3; return [S[o], S[o + 1], S[o + 2]]; };
  for (let c = 0; c < nc; c++) {
    const i = floor(c / C), f = c / C - i, q = (f - 0.5) * TAU, b = f < 0.5 ? i : i + 1, g0 = 1 - 2 * (sin(q / 2) ** 2) ** (1 + 0.3 * h(i, 7)), up = (g0 + 1) / 2, mid = (A[i] + A[i + 1]) / 2, W = A[i + 1] - A[i];
    const crest = deep * size(i) * (0.8 + 0.6 * h(i, 2)) * press(i), dip = deep * (0.75 + 0.6 * h(b, 3)) * min(press(b), press(b - 1)), late = 0.42 * h(i, 6) ** 1.6;
    for (let j = 0; j <= JR; j++) {
      const v = VS[j], a0 = mid + W * (q / TAU), way = comb(a0), grow = smooth(late, 0.9, v) ** 0.75, y_ = lerp(y0, y1(a0), v), E = flat(a0, outline(y_), y_), B = (0.1 + 0.27 * grow * (0.5 + h(i, 10))) * (1 - E);
      const sway = (T.flow * way * v ** 1.6 + 0.45 * T.flow * sin(v * 4.2 + 2.6 * comb(a0 + 1)) * v) / outline(y0) * (1 - E);
      // the great fold, lesser ones on its flanks, and above the gathers it comes from
      const out = lerp(-dip * smooth(0.02, 0.9, v), crest * grow, up) + 0.3 * crest * grow * sin(3 * q + 5 * h(i, 11) + 2.4 * v) * sin(q) ** 2 + 0.006 * smooth(0.55, 0.05, v) * smooth(-0.02, 0.05, v) * cos(3 * q);
      // how far a crest leans over goes by its height alone, or it would run into its neighbour
      const tall = max(0, out + deep * 0.9), shear = (T.lean || 0.6) * way * (tall * tall) / (deep * 2) * grow * (1 - E), a = mid + (W * (q + B * sin(2 * q))) / TAU + shear / outline(y_) + sway;
      const foot = y1(a) + 0.02 * n3(cos(a) * 3, sin(a) * 3, id, 32) - 0.016 * g0 * size(i) * (1 - E), y = lerp(y0, foot, v), swell = off * (0.85 * smooth(0, 0.28, v) + 0.15 * v), R = outline(y) + lerp(swell + out, 0.006 + 0.004 * g0, E);
      S.set([sin(a) * R, y, cos(a) * R], (j * nc + c) * 3);
      G[j * nc + c] = g0 * lerp(0.3, 1, grow) * (1 - 0.7 * E);
    }
  }
  // the border: the last hand's breadth rolls outward, more on the crests than in the valleys, and its edge is crimped
  for (let c = 0; c < nc; c++) {
    const i = floor(c / C), f = c / C - i, q = (f - 0.5) * TAU, b = f < 0.5 ? i : i + 1, up = 1 - (sin(q / 2) ** 2) ** 1.35, P = at(c, JR), D = V.norm(V.sub(P, at(c, JR - 3))), X = V.sub(at(c + 1, JR), at(c - 1, JR)), N = V.norm(V.cross(D, X)), out = [P[0] / hypot(P[0], P[2]), 0, P[2] / hypot(P[0], P[2])], F = V.dot(N, out) < 0 ? V.mul(N, -1) : N, E = flat(atan2(P[0], P[2]), hypot(P[0], P[2]), P[1]);
    const turn = lerp(lerp(0.1 + 0.08 * h(b, 9), (T.bare ? 0.26 : 0.34) + (T.bare ? 0.16 : 0.46) * h(i, 5) ** 1.3, up ** 1.5) * PI, 0.1, E), k = 2 + floor(2.5 * h(i, 8)), Z = V.norm(V.lerp(F, out, 0.72));
    for (let j = JR + 1; j < J; j++) {
      const e = (VS[j] - VR) / (1 - VR), w = e * turn, rho = lip / turn, crimp = 0.007 * e * e * sin(k * q) * (1 - E);
      S.set(V.add(P, V.add(V.mul(D, rho * sin(w)), V.mul(Z, rho * (1 - cos(w)) + crimp))), (j * nc + c) * 3);
      G[j * nc + c] = lerp(G[JR * nc + c], 0.6, e);
    }
  }
  // which way it faces, everywhere in the net
  const N = new Float32Array(nc * J * 3);
  for (let j = 0; j < J; j++) for (let c = 0; c < nc; c++) N.set(V.norm(V.cross(V.sub(at(c, min(J - 1, j + 1)), at(c, max(0, j - 1))), V.sub(at(c + 1, j), at(c - 1, j)))), (j * nc + c) * 3);
  // above the roll a few hundred triangles are chosen out of the net; the roll itself is laid column by column, the same ones in every fold, or its edge would
  // look like broken crockery
  const net = to => { const idx = []; for (let j = 0; j < to; j++) for (let c = 0; c < nc; c++) { const a = j * nc + c, b = j * nc + ((c + 1) % nc); idx.push(a, a + nc, b, b, a + nc, b + nc); } return idx; };
  const off_ = (a, b) => { let m = 0; for (const j of [JR, J - 1]) { const A = at(a, j), d = V.sub(at(b, j), A), l = V.dot(d, d) || 1; for (let c = a + 1; c < b; c++) { const p = V.sub(at(c, j), A); m = max(m, V.len(V.mad(p, d, -clamp(V.dot(p, d) / l)))); } } return m; };
  const hem = Array.from({ length: nc }, (_, c) => c), top = net(JR - 1), last = (JR - 1) * nc, turnsAt = i => { const m = hem.length; return off_(hem[(i + m - 1) % m] - (i ? 0 : nc), hem[(i + 1) % m] + (i === m - 1 ? nc : 0)); }, bend = hem.map((_, i) => turnsAt(i));
  while (hem.length > T.hem) { let k = 0; for (let i = 1; i < bend.length; i++) if (bend[i] < bend[k]) k = i; hem.splice(k, 1); bend.splice(k, 1); const m = hem.length; for (const i of [(k + m - 1) % m, k % m]) bend[i] = turnsAt(i); }
  for (let k = 0; k < hem.length; k++) { const a = hem[k], b = hem[k + 1] || hem[0] + nc; for (let c = a; c < b; c++) top.push(last + (c % nc), JR * nc + (c - a < (b - a) / 2 ? a : b % nc), last + ((c + 1) % nc)); top.push(JR * nc + a, JR * nc + (b % nc), last + ((a + ceil((b - a) / 2)) % nc)); }
  const lock = JR * nc, low = [...thin(S, Uint32Array.from(top), T.tris + hem.length, { stay: true, edge: 0.3, cost: (a, b) => (a >= lock || b >= lock ? 1 : 0) }).idx], roll = [], rows = [JR, ...(T.roll ? [VS.indexOf(T.roll)] : []), J - 1];
  for (let r = 1; r < rows.length; r++) for (let k = 0; k < hem.length; k++) { const a = hem[k], b = hem[(k + 1) % hem.length], [j, l] = [rows[r - 1] * nc, rows[r] * nc], D = (p, q) => V.len(V.sub(at(p % nc, floor(p / nc)), at(q % nc, floor(q / nc)))); roll.push(...(D(j + a, l + b) < D(j + b, l + a) ? [j + a, l + a, l + b, j + a, l + b, j + b] : [j + a, l + a, j + b, j + b, l + a, l + b])); }
  // from below one looks into the lowest tiers. Their inner side goes from ridge to valley in even rows, so that its gills run straight and open evenly when she spreads
  const lining = [], L = (T.lining || []).map(v => VS.indexOf(v) * nc); if (L.includes(-nc)) throw new Error('no such row in the net');
  for (let r = 1; r < L.length; r++) for (let c = 0; c < nc; c += C / 2) { const d = (c + C / 2) % nc, a = L[r - 1] + c, b = L[r - 1] + d, e = L[r] + c, f = L[r] + d; lining.push(...((c / 6) % 2 ? [a, e, b, b, e, f] : [a, e, f, a, f, b])); }
  // metres of cloth round her, at half its height
  const X = [0], jm = 12; for (let c = 0; c < nc; c++) X.push(X[c] + V.len(V.sub(at(c + 1, jm), at(c, jm))));
  return { T, id, n, nc, S, N, G, low, roll, lining, X };
}
const NET = TIERS.map(frill);
const thick = v => 0.0045 * smooth(1, 0.86, v);

// front and back of a tier as one closed sheet; they share their border
function sheets({ T, id, nc, S, N, low, roll, lining }) {
  const pos = [], nrm = [], par = [], idx = [], bones = [], map = new Map(), put = (i, s, deep = 0) => {
    const key = i * 4 + s + (deep ? 2 : 0);
    if (!map.has(key)) {
      const v = VS[floor(i / nc)], n = [N[i * 3], N[i * 3 + 1], N[i * 3 + 2]], p = V.mad([S[i * 3], S[i * 3 + 1], S[i * 3 + 2]], n, (s ? -1 : 1) * thick(v) - deep);
      map.set(key, pos.length / 3);
      pos.push(...p);
      nrm.push(...V.mul(n, s ? -1 : 1));
      par.push((i % nc) / C, v, id * 2 + s);
      bones.push(hangs(p));
    }
    return map.get(key);
  };
  for (const i of [...low, ...roll]) idx.push(put(i, 0));
  if (!T.bare) for (let t = 0; t < roll.length; t += 3) idx.push(put(roll[t], 1), put(roll[t + 2], 1), put(roll[t + 1], 1));
  // where her arms bend, the cloth over the bend crumples when she spreads: the lining keeps well clear of that
  const clear = v => 0.014 + 0.055 * smooth(-0.1, 0.25, v) * smooth(0.95, 0.6, v);
  for (let t = 0; t < lining.length; t += 3) idx.push(...[lining[t], lining[t + 2], lining[t + 1]].map(i => put(i, 1, i < JR * nc ? clear(VS[floor(i / nc)]) : 0.004)));
  const m = pos.length / 3, M = { pos: Float32Array.from(pos), nrm: Float32Array.from(nrm), par: Float32Array.from(par), col: new Float32Array(m * 4).fill(0.2), mat: new Float32Array(m * 4), lay: Uint8Array.from({ length: m }, (_, i) => (par[i * 3 + 2] % 2 && (par[i * 3 + 1] < 0.88 || id === 3) ? LAY.glass : LAY.velvet)), scl: new Float32Array(m).fill(15), idx: Uint32Array.from(idx), bi: new Uint8Array(m * 4), bw: new Float32Array(m * 4) };
  bones.forEach((L, i) => { M.mat.set([1, 0, 0, lerp(0.3, 0.7, smooth(0.55, 1, par[i * 3 + 1]))], i * 4); L.forEach(([b, w], c) => { M.bi[i * 4 + c] = b; M.bw[i * 4 + c] = w; }); });
  M.idx2 = thin(M.pos, M.idx, T.far * (T.lining ? 1.35 : 1), { stay: true, hold: 0.02 }).idx;
  M.ats = [ask];
  return M;
}

// ───── what it is made of. s: folds round her, v: from the gathers to the border
function ask(p, N, t, px, v, k, mesh) {
  const P = i => mesh.par[v[i] * 3], tag = round(mesh.par[v[0] * 3 + 2]), id = tag >> 1, side = tag & 1, { n, nc, N: Q, G, T, X: round_ } = NET[id];
  let s = [P(0), P(1), P(2)];
  if (max(...s) - min(...s) > n / 2) s = s.map(x => (x < n / 2 ? x + n : x));
  const u = s[0] * k[0] + s[1] * k[1] + s[2] * k[2], w = clamp(mesh.par[v[0] * 3 + 1] * k[0] + mesh.par[v[1] * 3 + 1] * k[1] + mesh.par[v[2] * 3 + 1] * k[2]);
  let j = 0;
  while (j < J - 2 && w > VS[j + 1]) j++;
  const c = floor(u * C), fx = u * C - c, fy = clamp((w - VS[j]) / (VS[j + 1] - VS[j])), a = j * nc + (c % nc), b = j * nc + ((c + 1) % nc), W = [(1 - fx) * (1 - fy), fx * (1 - fy), (1 - fx) * fy, fx * fy], I = [a, b, a + nc, b + nc];
  let nx = 0, ny = 0, nz = 0, g = 0;
  for (let i = 0; i < 4; i++) { nx += Q[I[i] * 3] * W[i]; ny += Q[I[i] * 3 + 1] * W[i]; nz += Q[I[i] * 3 + 2] * W[i]; g += G[I[i]] * W[i]; }
  const f = side ? -1 : 1;
  t.p = p;
  t.edge = t.form = t.h = 0;
  blend(t, p, N, v, k, mesh);
  // metres round her and down the cloth
  const n0 = V.norm([nx * f, ny * f, nz * f]), x = lerp(round_[c % nc], round_[(c % nc) + 1], fx), y = w * (T.y0 - T.y1(0)) * 1.1, H = side ? (a, b) => 0.0036 * gills(u + ((a - x) * n) / round_[nc], w + (b - y) / 0.5, id) : (a, b) => skin(a, b, w, g, id), e = max(px * 0.7, 0.002), X = V.norm(V.cross([0, 1, 0], [p[0], 0, p[2]])), across = V.norm(V.mad(X, n0, -V.dot(X, n0))), down = V.cross(across, n0);
  t.h = H(x, y);
  const sx = clamp((H(x + e, y) - H(x - e, y)) / (2 * e), -1.5, 1.5), sy = clamp((H(x, y + e) - H(x, y - e)) / (2 * e), -1.5, 1.5);
  t.n = V.norm(V.mad(V.mad(n0, across, -sx), V.dot(down, [0, 1, 0]) < 0 ? down : V.mul(down, -1), -sy));
  t.metal = 0;
  side ? inside(t, x, y, w, id, p, gills(u, w, id)) : outside(t, x, y, w, g, id, p, round_[nc]);
  const d = V.dot(t.n, N);
  if (d < 0.15) t.n = V.norm(V.mad(t.n, N, 0.17 - d));
}
// muscle lines that run down it, veins toward the edge, warts on the backs of the folds
const skin = (x, y, w, g, id) => {
  let h = 0.0012 * o3(x * 13, y * 2.2, id, 41) + 0.0004 * n3(x * 46, y * 30, id, 42);
  h += 0.003 * smooth(0.42, 0.1, spot(x * 21, y * 21, id, 43)) * smooth(0.15, 0.75, g);
  return h * (1 - 0.6 * smooth(0.9, 1, w));
};
// the inner side: blades side by side like a mushroom's gills, eight to a fold; toward the border short ones stand between the long
const blade = f => 1 - abs(2 * (f - floor(f)) - 1), gills = (u, w, id) => { const f = u * 8 + 0.14 * n3(u * 1.7, w * 3, id, 44); return max(blade(f) ** 0.8, smooth(0.34, 0.6, w + 0.12 * n3(floor(f), 0, id, 47)) * 0.8 * blade(f + 0.5) ** 1.3) * smooth(0.99, 0.84, w); };
const DARK = [[0.055, 0.034, 0.08], [0.075, 0.036, 0.09], [0.1, 0.036, 0.085], [0.145, 0.046, 0.1], [0.175, 0.054, 0.108]], MID = [[0.2, 0.11, 0.25], [0.26, 0.11, 0.24], [0.32, 0.115, 0.23], [0.37, 0.125, 0.23], [0.41, 0.14, 0.23]];
// a closed eye, as wide as a hand: the seam of the lids, the fold above it, lashes. x, y in eyes, 0..1
const eye = (x, y) => { const lid = y - 0.34 * (1 - x * x) * (x > -1 && x < 1 ? 1 : 0), on = smooth(1.05, 0.85, abs(x)), lash = smooth(0.12, 0.03, abs(((x * 5.5 + 100) % 1) - 0.5) - 0.02) * smooth(0, 0.05, lid) * smooth(0.42, 0.25, lid); return on * max(smooth(0.11, 0.03, abs(lid)), 0.6 * smooth(0.1, 0.03, abs(y + 0.42 - 0.24 * (1 - x * x)) + 0.02), 0.7 * lash); };
function outside(t, x, y, w, g, id, p, all) {
  const n = f3(p[0] * 5, p[1] * 5, p[2] * 5, 51), fine = n3(x * 160, y * 160, id, 52), veins = max(smooth(0.075, 0.015, abs(o3(x * 9, y * 4.5, id, 53))), 0.65 * smooth(0.09, 0.02, abs(o3(x * 24, y * 13, id, 54))));
  const thin = smooth(0.36, 0.94, w + 0.13 * n), rim = smooth(0.86, 0.99, w + 0.04 * n);
  let c = V.lerp(DARK[id], MID[id], clamp(0.36 + 0.5 * g + 0.9 * n));
  c = V.lerp(c, V.lerp([0.3, 0.13, 0.3], [0.62, 0.28, 0.33], smooth(-0.35, 0.3, f3(p[0] * 2.3, p[1] * 2.3, p[2] * 2.3, 60) + 0.5 * n)), thin * 0.8);
  c = V.lerp(c, [0.86, 0.63, 0.6], rim * 0.92);
  c = V.lerp(c, [0.24, 0.035, 0.12], 0.75 * veins * smooth(0.25, 0.8, w + 0.1 * n));
  // colour cells: dark ones that crowd along the folds, pale ones between
  const d = spot(x * 52, y * 52, id, 55), much = clamp(0.3 + 0.55 * g + 0.7 * n);
  c = V.lerp(c, V.mul(DARK[id], 0.7), smooth(0.4, 0.22, d) * much * 0.75 * (1 - rim));
  c = V.lerp(c, [0.75, 0.5, 0.6], smooth(0.2, 0.1, spot(x * 38 + 7, y * 38, id, 57)) * 0.45 * (1 - rim * 0.7) * smooth(0.1, 0.4, w));
  // the warts on the backs of the folds are pale at their tips, like stars
  const wart = smooth(0.34, 0.12, spot(x * 21, y * 21, id, 43)) * smooth(0.15, 0.75, g + 0.3 * n);
  c = V.lerp(c, [0.86, 0.66, 0.68], wart * 0.8);
  // and on two of the tiers they draw closer into rows of closed eyes, seen only by whoever looks twice
  if (id === 2 || id === 3) {
    const every = all / round(all / 0.27), row = id === 2 ? [0.2, 0.31] : [0.21, 0.35], k = floor(x / every);
    for (const [i, Y] of row.entries()) { const X = (x / every - k - (i ? 0.5 : 0.5)) * every, off = i ? every / 2 : 0, X2 = ((x + off) / every - floor((x + off) / every) - 0.5) * every, e = eye(X2 / 0.062, (y - Y) / 0.05); if (e > 0) c = V.lerp(c, [0.84, 0.6, 0.66], e * (0.2 + 0.45 * smooth(0.45, 0.15, spot(x * 90, y * 90, id, 58)))); }
  }
  t.c = V.mul(c, (0.94 + 0.12 * fine) * lerp(0.5, 1.13, smooth(-1, 0.5, g)) * lerp(0.5, 1, t.ao));
  // it is wet: long broken lights along the backs of the folds, dull in the valleys
  const run = smooth(-0.1, 0.35, n3(x * 16, y * 2.6, id, 59) + 0.35 * n);
  t.rough = clamp(lerp(0.76, lerp(0.5, 0.31, run), smooth(-0.3, 0.6, g + 0.3 * n)) + 0.08 * fine - 0.1 * rim, 0.14, 0.85);
}
function inside(t, x, y, w, id, p, l) {
  const n = f3(p[0] * 5, p[1] * 5, p[2] * 5, 56), rim = smooth(0.76, 0.95, w);
  let c = V.lerp([0.34, 0.21, 0.255], [0.61, 0.49, 0.5], clamp(0.2 + 0.85 * l + 0.3 * n));
  c = V.lerp(c, [0.42, 0.23, 0.265], rim * 0.85);
  c = V.lerp(c, [0.62, 0.27, 0.35], 0.5 * smooth(0.07, 0.015, abs(o3(x * 8, y * 3.6, id, 46))) * smooth(0.55, 0.8, w));
  t.c = V.mul(c, lerp(0.6, 1.04, t.ao));
  t.rough = clamp(0.42 + 0.2 * n - 0.14 * l, 0.15, 0.8);
}

// across the tear two stitches of a nurse's white thread
function stitches({ nc, S, N }) {
  const P = (c, j, A = S) => { const o = (j * nc + ((c % nc) + nc) % nc) * 3; return [A[o], A[o + 1], A[o + 2]]; };
  let c0 = 0; for (let c = 0; c < nc; c++) if (P(c, J - 1)[1] > P(c0, J - 1)[1]) c0 = c;
  // beside the tear, a finger's breadth from its edge, at a height: folds lean, so it is looked for by its place and not by its column
  const turn = p => atan2(p[0], p[2]), top = turn(P(c0, J - 1)), beside = (y, s) => {
    let c = c0; while (P(c, J - 1)[1] > y && abs(c - c0) < 12) c += s;
    const e = turn(P(c, J - 1)), want = e + (e < top ? -0.02 : 0.02); let best = 9, o = null;
    for (let j = VS.indexOf(0.54); j < VS.indexOf(0.96); j++) for (let q = c0 - 24; q < c0 + 25; q++) { const p = P(q, j), d = hypot(p[1] - y, (turn(p) - want) * 0.95); if (d < best) { best = d; o = [p, P(q, j, N)]; } }
    return o;
  };
  return strips([1.325, 1.368].map((y, i) => {
    const [a, na] = beside(y, -1), [b, nb] = beside(y + 0.012 - 0.02 * i, 1), out = V.norm(V.add(na, nb)), d = V.norm(V.sub(b, a)), up = V.cross(d, out), B = hangs(V.lerp(a, b, 0.5));
    return { nu: 3, nv: 5, closed: true, far: 4, seed: 40 + i, bones: () => B, paint: { c: [0.9, 0.88, 0.8], rough: 0.7, lay: LAY.cloth, scl: 30 }, at: (u, v) => { const w = u * TAU, r = 0.0042, h = 0.022 * sin(v * PI) ** 0.5 - 0.002; return V.add(V.add(V.lerp(a, b, v), V.mul(out, h + r * cos(w))), V.mul(up, r * sin(w))); }, flat: (u, v) => [u * 0.026, v * 0.1], last(t, u, v) { t.c = V.mul([0.9, 0.88, 0.8], 0.8 + 0.2 * abs(sin(v * 40 + u * TAU))); } };
  }), { cell: 0.01, far: 0.08, amount: 0.3, contact: false });
}

export const fine = (p, n) => 1;
export const standing = () => {
  const m = gloom(join([...NET.map(sheets), stitches(NET[3])]), { cell: 0.02, far: 0.26, amount: 0.9 });
  console.log(`  gown: ${m.idx.length / 3} → ${m.idx2.length / 3} triangles, ${m.lay.length} vertices, ${m.bi.filter((b, i) => i % 4 === 0 && b >= 29).length} on her arms`);
  // the inner side comes into the light when she spreads, however close it lies to the next tier now
  for (let i = 0; i < m.lay.length; i++) if (m.par[i * 3 + 2] > 5 && m.par[i * 3 + 2] % 2 && m.par[i * 3 + 2] < 10) m.mat[i * 4] = max(m.mat[i * 4], 0.7);
  return dim(m, (p, q) => 1 - 0.55 * smooth(0.2, 0.9, q[1]));
};
export default () => settle(standing());
