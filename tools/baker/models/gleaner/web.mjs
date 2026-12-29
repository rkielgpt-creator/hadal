// The net itself: real cord from knot to knot. Every household had made a fathom of it, so no two pieces are alike: the size of the mesh, the twine and what it was dipped
// in change from panel to panel, and where it once tore somebody has mended it with whatever there was. In front it stands open. A second, tight one is round the sleepers
import { Group, land } from '../../sdf.mjs';
import { strips } from '../../strips.mjs';
import { n3 } from '../../matter.mjs';
import { ANG, BELLY, CATCH, GAPS, LAY, ROPES, TAU, V, abs, aged, along, at, clamp, cos, hash, lerp, max, min, noise, out, sin, smooth, thick } from './_rig.mjs';
import { face, holds, sheet } from './_web.mjs';
import { bodies } from './catch.mjs';
const { sqrt, round, floor, hypot, PI } = Math;

// what each household had: hemp, tarred twine, the blue of the ferry's own nets, red bark, and new white cotton for the mending
const TWINE = [[0.6, 0.5, 0.35], [0.24, 0.18, 0.12], [0.26, 0.36, 0.4], [0.46, 0.22, 0.13], [0.74, 0.7, 0.6]];
const PAINT = TWINE.map(c => ({ c, rough: 0.85, soft: 0.15, lay: LAY.rope, scl: 15.9 }));
let count = 0;
// a cord from a to b: a flat strip that looks along n, for whoever draws it draws both of its sides, and the picture on it is round
function cord(a, b, n, bones, { r = 0.0046, whose = 0, end = 1, far = false, loose = false, sag = 0, nv = 1 } = {}) {
  const id = ++count, long = V.len(V.sub(b, a)), d = V.norm(V.sub(b, a)), S = V.norm(V.cross(d, n)), turns = 80 / (r / 0.0046), mid = v => { const p = V.lerp(a, b, v); return sag ? [p[0], p[1] - sag * 4 * v * (1 - v), p[2]] : p; };
  return { nu: 1, nv, under: 0, seed: id % 60, paint: PAINT[whose], bones, sparse: far ? [[0, 1], [0, nv]] : [[0], [0]], flat: (u, v) => [(u - 0.5) * 2 * r + id * 0.013, v * long],
    at: (u, v) => V.mad(mid(v), S, (0.5 - u) * 2 * r * (v > 0.99 ? end : 1)),
    fine: (x, y, u, v) => { const q = 2 * u - 1, knot = loose ? smooth(0.0045, 0, v * long) : smooth(0.0065, 0, min(v, 1 - v) * long); return r * (0.85 + 0.6 * knot) * sqrt(max(0, 1 - q * q * 0.97)) + r * 0.16 * sin((v * long * turns + u * 1.3) * TAU); },
    last(t, u, v) {
      const g = n3(t.p[0] * 24, t.p[1] * 24, t.p[2] * 24, 151), lay = 0.5 + 0.5 * sin((v * long * turns + u * 1.3) * TAU), q = abs(2 * u - 1), knot = smooth(0.007, 0.002, min(v, loose ? 1 : 1 - v) * long), k = clamp(0.35 + 0.5 * lay + 0.45 * g - 0.55 * q * q) * lerp(1, 0.72, knot) * (0.75 + 0.5 * hash(id, 3, 1, 41));
      for (let i = 0; i < 3; i++) t.c[i] = lerp(TWINE[whose][i] * 0.32, TWINE[whose][i] * 1.12, k);
      t.rough = whose === 1 ? lerp(0.35, 0.6, k) : 0.86;
      aged(t, ...t.p);
      const s = lerp(0.5, 1.04, smooth(0.15, 0.8, t.ao));
      for (let i = 0; i < 3; i++) t.c[i] *= s;
    } };
}
// ───── the five panels
const HOUSE = [{ cols: 8, leg: 0.085, whose: 1, r: 0.0046 }, { cols: 7, leg: 0.096, whose: 0, r: 0.0053 }, { cols: 9, leg: 0.086, whose: 1, r: 0.0045 }, { cols: 7, leg: 0.1, whose: 2, r: 0.0052 }, { cols: 8, leg: 0.088, whose: 0, r: 0.0047 }];
// where it is torn (panel, u, v, width, height) and where it has been mended, and with whose twine
const TEARS = [[0, 0.62, 0.72, 0.17, 0.15], [1, 0.38, 0.9, 0.2, 0.16], [3, 0.55, 0.55, 0.16, 0.12], [4, 0.45, 0.95, 0.15, 0.17], [2, 0.7, 0.97, 0.18, 0.12]];
const MENDS = [[0, 0.3, 0.42, 0.24, 0.13, 3], [1, 0.72, 0.5, 0.22, 0.14, 4], [2, 0.36, 0.66, 0.26, 0.16, 0], [3, 0.24, 0.86, 0.2, 0.13, 4], [4, 0.72, 0.6, 0.24, 0.16, 3], [2, 0.8, 0.3, 0.2, 0.1, 2]];
const within = (L, g, u, v, grow = 0) => L.find(q => q[0] === g && hypot((u - q[1]) / q[3], (v - q[2]) / q[4]) < 1 + grow + 0.22 * noise(u * 9, v * 9, g, 5));
function lattice(rows, N, node, keep, draw) {
  // rows of knots, each half a mesh beside the last; a cord goes from every knot to the two below it. What no longer hangs on anything is gone
  const all = [], tied = new Set(), held = {};
  for (let j = 0; j < rows; j++) for (let c = 0; c <= N; c++) if ((c + j) % 2 === 0) { if (!j) tied.add(c + ',0'); for (const s of [1, -1]) { const e = c + s; if (e < 0 || e > N) continue; all.push({ from: c + ',' + j, to: e + ',' + (j + 1), c, j, s, e, kept: keep((c + e) / 2, j + 0.5, hash(c * 2 + (s > 0 ? 1 : 0), j, 1, 47)) }); } }
  // the ropes on either side hold it too
  for (let j = 0; j <= rows; j++) for (const c of [0, N]) if ((c + j) % 2 === 0) tied.add(c + ',' + j);
  for (let more = true; more; ) { more = false; for (const q of all) if (q.kept && tied.has(q.from) !== tied.has(q.to)) { tied.add(q.from); tied.add(q.to); more = true; } }
  for (const q of all) if (q.kept && tied.has(q.from)) { held[q.from] = held[q.to] = 1; draw(q, false); }
  for (const q of all) if (!q.kept && held[q.from]) draw(q, true);
  void node;
}
function panel(g) {
  const L = [], { cols, leg, whose, r } = HOUSE[g], N = cols * 2, vs = [0];
  // as many rows as there is room for: a mesh pulled wide is short
  while (vs[vs.length - 1] < 0.985) {
    const v = vs[vs.length - 1], w = V.len(V.sub(sheet(g, 0.5 + 0.5 / N, v), sheet(g, 0.5 - 0.5 / N, v))), h = V.len(V.sub(sheet(g, 0.5, min(1, v + 0.02)), sheet(g, 0.5, v))) / 0.02 || 1.3;
    vs.push(v + max(0.024, sqrt(max(0, leg * leg - w * w)) / h));
  }
  const rows = vs.length - 1, stretch = 1 / vs[rows], K = {}, node = (c, j) => (K[c + ',' + j] = K[c + ',' + j] || (() => { const h = q => hash(c + g * 40, j, q, 45), side = c === 0 || c === N, u = clamp(c / N + (side ? 0 : 0.3 * (h(1) - 0.5) / N)), v = clamp(vs[j] * stretch + (j && j < rows && !side ? 0.012 * (h(2) - 0.5) : 0)); return { u, v, p: sheet(g, u, v), n: face(g, clamp(u, 0.04, 0.96), v) }; })());
  lattice(rows, N, node, (c, j, h) => { const u = c / N, v = (j / rows); return !within(TEARS, g, u, v) && h > 0.025 + 0.16 * smooth(0.8, 1, v) * smooth(0.1, 0.3, min(u, 1 - u)); }, (q, torn) => {
    const A = node(q.c, q.j), B = node(q.e, q.j + 1), um = (A.u + B.u) / 2, vm = (A.v + B.v) / 2, m = within(MENDS, g, um, vm), n = V.norm(V.add(A.n, B.n)), h = k => hash(q.c + g * 50, q.j * 2 + (q.s > 0 ? 1 : 0), k, 49), W = (p, u, v) => holds(g, lerp(A.u, B.u, v), lerp(A.v, B.v, v)), o = { r: m ? r * 1.12 : r, whose: m ? m[5] : whose };
    if (torn) { if (h(1) < 0.5) { const l = 0.03 + 0.09 * h(2) * h(2); L.push(cord(A.p, V.add(A.p, [0.03 * (h(3) - 0.5), -l, 0.03 * (h(4) - 0.5)]), n, () => holds(g, A.u, A.v), { ...o, end: 0.45, loose: true })); } return; }
    // one line of cord in three can be told from afar
    L.push(cord(A.p, B.p, n, W, { ...o, far: (q.s > 0 ? q.c - q.j + 600 : q.c + q.j) % 6 === 0 }));
  });
  return L;
}
// ───── what is left of the sixth, on the ropes in front
function rags(i) {
  const L = [], s = i ? 1 : -1, N = 6, rows = 19, node = (c, j) => { const k = 0.35 + 2.25 * (j / rows), { p } = along(i, k), w = c * (0.034 + 0.018 * smooth(0, 9, j)), h = q => hash(c + i * 30, j, q, 51), o = out(ANG[i]); return { k, p: V.add(p, [s * w * 0.97 + 0.012 * (h(1) - 0.5), -0.028 * c - 0.004 * c * c, -o[2] * 0.02 * c + 0.012 * (h(2) - 0.5)]) }; };
  lattice(rows, N, node, (c, j, h) => c < 1.2 + 3.1 * (0.5 + 0.9 * noise(j * 0.33, i * 7, 1, 9)) && c < N - 0.4 && h > 0.05, (q, torn) => {
    const A = node(q.c, q.j), B = node(q.e, q.j + 1), n = V.norm([s * -0.25, 0.15, 1]), h = k => hash(q.c + i * 60, q.j * 2 + (q.s > 0 ? 1 : 0), k, 53), k = min(3, floor(A.k)), W = () => [[ROPES[i] + k, 1 - (A.k - k)], [ROPES[i] + k + 1, A.k - k]];
    if (torn) { if (h(1) < 0.62) { const l = 0.05 + 0.2 * h(2) * h(2); L.push(cord(A.p, V.add(A.p, [0.04 * (h(3) - 0.5), -l, 0.03 * (h(4) - 0.5)]), n, W, { whose: i ? 0 : 1, end: 0.4, loose: true, r: 0.0048 })); } return; }
    L.push(cord(A.p, B.p, n, W, { whose: i ? 0 : 1, r: 0.0048, far: (q.s > 0 ? q.c - q.j + 600 : q.c + q.j) % 6 === 0 }));
  });
  return L;
}
// ───── the one round the sleepers: drawn tight, so that it lies on whatever stands out furthest. Before her face it has given way
function bag() {
  const L = [], g = new Group(bodies(), { k: 0.004 }), N = 28, rows = 17, top = 1.93, low = 0.985, Y = j => lerp(top, low, j / rows), R = [];
  for (let j = 0; j <= rows; j++) {
    const y = Y(j), pts = Array.from({ length: N }, (_, c) => { const a = (c / N) * TAU, q = land(g, [0, y, 0], out(a), 0.62); return max(0.045, hypot(q[0], q[2]) * (sin(a) * q[0] + cos(a) * q[2] > 0 ? 1 : 0)); });
    // pulled straight from one height to the next, round the level
    const hull = pts.map((r, c) => { const p = at((c / N) * TAU, 1, 0); let best = r; for (let i = 1; i < 9; i++) for (let k = 1; k < 9; k++) { if (i + k > 13) continue; const A = (c - i + N) % N, B = (c + k) % N, a = at((A / N) * TAU, pts[A], 0), b = at((B / N) * TAU, pts[B], 0), dx = b[0] - a[0], dz = b[2] - a[2], D = p[0] * dz - p[2] * dx; if (abs(D) < 1e-6) continue; const t = (a[0] * dz - a[2] * dx) / D; if (t > best) best = t; } return best; });
    R.push(hull);
  }
  for (let k = 0; k < 3; k++) for (let j = 1; j < rows; j++) for (let c = 0; c < N; c++) R[j][c] = max(R[j][c], (R[j - 1][c] + R[j + 1][c]) / 2 * 0.99);
  for (let c = 0; c < N; c++) { R[0][c] = 0.05; R[1][c] = max(0.1, R[1][c] * 0.75); R[rows][c] = 0.045; R[rows - 1][c] = min(R[rows - 1][c], 0.17); }
  const node = (c, j) => { const h = q => hash((c + N) % N, j, q, 55), a = ((c + 0.3 * (h(1) - 0.5)) / N) * TAU; return { p: at(a, R[j][(c + N) % N] + 0.0055, Y(j) + 0.01 * (h(2) - 0.5)), n: V.norm(V.add(out(a), [0, 0.6 * (R[max(0, j - 1)][(c + N) % N] < R[min(rows, j + 1)][(c + N) % N] ? 1 : -1) * 0.3, 0])) }; };
  const W = y => { const t = smooth(1.5, 1.75, y); return [[CATCH, t], [BELLY, 1 - t]]; };
  for (let j = 0; j < rows; j++) for (let c = 0; c < N; c++) if ((c + j) % 2 === 0) for (const s of [1, -1]) {
    const A = node(c, j), B = node(c + s, j + 1), m = V.lerp(A.p, B.p, 0.5), h = q => hash(c * 2 + (s > 0 ? 1 : 0), j, q, 57);
    if (m[2] > 0.08 && hypot((m[0] - 0.02) / 0.15, (m[1] - 1.635) / 0.155) < 1 + 0.2 * noise(m[0] * 20, m[1] * 20, 3, 6)) { if (h(1) < 0.55 && m[1] > 1.6) L.push(cord(A.p, V.add(A.p, [0.02 * (h(2) - 0.5), -0.03 - 0.06 * h(3), 0.012]), A.n, () => W(A.p[1]), { whose: 1, end: 0.4, loose: true, r: 0.0042 })); continue; }
    if (h(4) < 0.03) continue;
    L.push(cord(A.p, B.p, V.norm(V.add(A.n, B.n)), (p, u, v) => W(lerp(A.p[1], B.p[1], v)), { whose: 1, r: 0.0042, far: (s > 0 ? c - j + 600 : c + j) % 4 === 0 }));
  }
  return L;
}
void GAPS; void PI; void round; void thick;
export const mm = 2.4;
export const fine = 0.5;
export default () => { const L = [...[0, 1, 2, 3, 4].flatMap(panel), ...rags(0), ...rags(1), ...bag()]; console.log(`  gleaner, web: ${L.length} cords`); return strips(L, { tris2: 1100 }); };
export { bones } from './_rig.mjs';
