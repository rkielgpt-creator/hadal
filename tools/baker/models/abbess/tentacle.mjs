// One of the twelve arms Ondrel goes about on, drawn seventeen times: 2.85 m of muscle, hanging down from its root, +Z its back, the suckers on −Z. Half of it is
// vampire squid, half wonderpus: a back like wet velvet with lights in it, a web on either side with a fringe of cirri, and the inside pale, where it feels things.
// The game itself lets two rows of small lights run down it (uFx.w in shaders.js); their sockets are painted here, so that those too sit in something.
import { hash } from '../../sdf.mjs';
import { blend, join, thin } from '../../mesh.mjs';
import { f3, n3, o3, spot } from '../../matter.mjs';
import { gloom } from '../../strips.mjs';
import { LAY, TAU, V, clamp, lerp, smooth } from './frame.mjs';
const { PI, abs, atan2, cos, floor, hypot, max, min, round, sin, sqrt } = Math;

const LONG = 2.85, STEP = LONG / 8, FROM = 0.0;
const girth = t => lerp(0.132, 0.02, clamp(t) ** 0.8);
// it bends at its joints, and the flesh to a hand's breadth on either side goes with both
const bones = y => { const u = clamp(-y / STEP, 0, 8), J = round(u), f = smooth(-0.44, 0.44, u - J); return J < 1 ? [[0, 1]] : f > 0.996 ? [[J, 1]] : f < 0.004 ? [[J - 1, 1]] : [[J, f], [J - 1, 1 - f]]; };

// ───── its shape. a: round it, 0 the back, + towards +X, ±π between the suckers. t: 0 the root, 1 the tip
const WEB = 1.8;
const web = t => 0.052 * smooth(0.56, 0.3, t) * smooth(-0.05, 0.08, t) + 0.004 * smooth(0.95, 0.6, t);
const lumps = (a, t) => { const y = t * LONG; return girth(t) * (0.05 * n3(sin(a) * 1.7, cos(a) * 1.7, y * 5, 61) + 0.028 * sin(a * 5 + 1.2 * n3(1, 2, y * 3, 62)) * smooth(1, 0.7, t) * smooth(2.1, 1.4, abs(a))); };
const place = (a, t, more = 0) => {
  const r = girth(t), y = t * LONG, b = abs(a), c = cos(a), w = web(t) * (1 + 0.28 * sin(y * 34 + (a > 0 ? 1 : 3)) + 0.2 * sin(y * 13.7)) * Math.exp(-(((b - WEB) / 0.17) ** 2)), R = r + lumps(a, t) + more;
  // the tip closes, and the inside is flatter than the back
  return [sin(a) * (R * 1.03 + w), -y, c * (R * (c > 0 ? 0.98 : 0.84)) + w * 0.25 * c];
};
// ───── suckers: two rows, the greatest in the middle third
const size = t => 0.0305 * smooth(-0.16, 0.3, t) * smooth(1.06, 0.42, t) ** 0.85, SUCKERS = [];
for (let t = 0.05, i = 0; t < 0.955; i++) { const r = size(t) * (0.84 + 0.32 * hash(i, 2, 1, 60)); SUCKERS.push({ i, t, s: i % 2 ? 1 : -1, r, big: false }); t += (size(t) * 2.05 + 0.021) / LONG; }
SUCKERS.slice().sort((p, q) => q.r - p.r).slice(0, 17).forEach(s => (s.big = true));
const seat = ({ t, s, r }) => PI - s * min(0.62, (r * 1.12) / girth(t));
// ───── lights: a row of great ones down the back
const LAMPS = Array.from({ length: 13 }, (_, i) => { const t = 0.075 + 0.865 * (i / 12) ** 0.92; return { t, r: lerp(0.0265, 0.0065, (i / 12) ** 0.85) }; });
const SMALL = (a, t) => { const r = girth(t), k = floor(t * 24), y = (t * 24 - k - 0.5) * 0.119, x = abs(sin(a)) * r - 0.66 * r; return cos(a) > 0 && k > 0 ? hypot(x, y) : 9; };
// where another animal once took hold of it
const SCAR = { a: 0.95, t: 0.235, r: 0.052 };

// relief in metres, and what it is made of
const near = (a, t) => { let d = 9, who = null; for (const q of SUCKERS) { if (abs(q.t - t) > 0.036) continue; const b = seat(q), x = ((((a - b) % TAU) + TAU + PI) % TAU) - PI, e = hypot(x * girth(t), (t - q.t) * LONG) / q.r; if (e < d) { d = e; who = q; } } return [d, who]; };
const relief = (a, t) => {
  const y = t * LONG, r = girth(t), b = abs(a), back = smooth(2.05, 1.5, b), every = lerp(0.03, 0.011, t);
  // rings of muscle, close together, and never quite level
  const k = y / every + 0.5 * n3(sin(a) * 1.3, cos(a) * 1.3, y * 6, 63) + 0.22 * cos(a), ringed = abs(sin(k * PI)) ** 0.6;
  let h = r * lerp(0.012, 0.024, back) * ringed + 0.0012 * n3(sin(a) * r * 90, y * 60, cos(a) * r * 90, 64) * smooth(0, 0.3, r / 0.06) + 0.0009 * o3(a * 9, y * 9, 1, 65);
  if (back > 0) for (const l of LAMPS) { const e = hypot(a * r, (t - l.t) * LONG) / l.r; if (e < 2.2) h += 0.0035 * (r / 0.1) * Math.exp(-(((e - 1.28) / 0.22) ** 2)) - 0.004 * smooth(1.1, 0.8, e) * (r / 0.1); }
  const s = SMALL(a, t); if (s < 0.045) h += 0.0024 * Math.exp(-(((s - 0.0265) / 0.0045) ** 2)) - 0.0022 * smooth(0.022, 0.012, s);
  if (b > 1.9) {
    const [d, q] = near(a, t);
    if (d < 1.5) h = lerp(h, q.r * (0.2 * Math.exp(-(((d - 0.82) / 0.2) ** 2)) - 0.28 * smooth(0.66, 0.3, d)), smooth(1.35, 1.05, d));
    h += 0.0012 * abs(sin(y * 260 + 3 * n3(a * 3, y * 30, 2, 66))) * smooth(1, 1.3, d);
  }
  if (t > 0.94) h += 0.0011 * smooth(0.94, 0.96, t) * smooth(0.4, 0.15, spot(a * 2.2, y * 170, 3, 67));
  const e = hypot((a - SCAR.a) * r, (t - SCAR.t) * LONG);
  if (e < 0.08) for (let i = 0; i < 9; i++) { const w = (i / 9) * TAU + 0.2, q = hypot((a - SCAR.a) * r - cos(w) * SCAR.r, (t - SCAR.t) * LONG - sin(w) * SCAR.r * 1.15); if (q < 0.016) h += 0.0022 * Math.exp(-(((q - 0.0085) / 0.0028) ** 2)) - 0.0016 * smooth(0.006, 0.002, q); }
  return h;
};
const full = (a, t) => place(a, t, relief(a, t));
const facing = (f, a, t, e = 0.02) => { const T = min(t, 1 - 0.003), A = V.sub(f(a + e, T), f(a - e, T)), B = V.sub(f(a, min(0.9995, T + e * 0.05)), f(a, max(0, T - e * 0.05))); return V.norm(V.cross(B, A)); };
const VELVET = [0.075, 0.048, 0.115], ROSE = [0.66, 0.36, 0.4], PALE = [0.74, 0.53, 0.52];
function hide(t, a, u) {
  const y = u * LONG, r = girth(u), b = abs(a), g = n3(sin(a) * r * 260, y * 260, cos(a) * r * 260, 68), m = f3(sin(a) * r * 14, y * 9, cos(a) * r * 14, 69), inner = smooth(1.62, 2.12, b + 0.12 * m), edge = Math.exp(-(((b - WEB) / 0.13) ** 2)) * smooth(0.62, 0.3, u);
  const every = lerp(0.03, 0.011, u), k = y / every + 0.5 * n3(sin(a) * 1.3, cos(a) * 1.3, y * 6, 63) + 0.22 * cos(a), ringed = abs(sin(k * PI)) ** 0.6;
  let c = V.lerp(V.lerp(VELVET, [0.19, 0.085, 0.24], clamp(0.3 + 1.1 * m) * 0.8), [0.36, 0.1, 0.2], smooth(0.85, 1.75, b + 0.25 * m) * 0.85);
  // faint pale bars between the lights, as on the wonderpus
  let bar = 0; for (let i = 0; i + 1 < LAMPS.length; i++) { const at = (LAMPS[i].t + LAMPS[i + 1].t) / 2, d = abs(u - at + 0.006 * m) * LONG; bar = max(bar, smooth(lerp(0.03, 0.012, u), lerp(0.016, 0.005, u), d + 0.006 * n3(a * 5, y * 40, 1, 74))); }
  c = V.lerp(c, [0.66, 0.5, 0.56], bar * 0.62 * smooth(1.9, 0.6, b) * clamp(0.75 + 1.2 * m));
  c = V.lerp(c, [0.03, 0.02, 0.05], 0.55 * smooth(0.55, 0.1, ringed));
  c = V.lerp(c, V.lerp(ROSE, PALE, clamp(0.4 + m)), inner);
  c = V.lerp(c, [0.8, 0.47, 0.5], edge * 0.85);
  let rough = lerp(lerp(0.5, 0.2, ringed * smooth(-0.35, 0.15, n3(a * 2, y * 9, 4, 76))), 0.4, inner) + 0.14 * m + 0.08 * g;
  if (b < 1.2) for (const l of LAMPS) { const e = hypot(a * r, (u - l.t) * LONG) / l.r; if (e < 2) { c = V.lerp(c, [0.015, 0.012, 0.03], smooth(1.9, 1.45, e)); c = V.lerp(c, [0.6, 0.72, 0.8], 0.8 * smooth(0.2, 0.05, abs(e - 1.14))); rough = lerp(rough, 0.16, smooth(1.5, 1.2, e)); } }
  const s = SMALL(a, u); if (s < 0.045) { c = V.lerp(c, [0.012, 0.01, 0.028], smooth(0.034, 0.027, s) * 0.95); c = V.lerp(c, [0.62, 0.55, 0.66], 0.6 * smooth(0.0035, 0.001, abs(s - 0.0285))); }
  if (b > 1.9) {
    const [d, q] = near(a, u);
    if (d < 1.6) { c = V.lerp(c, [0.86, 0.68, 0.63], smooth(1.25, 0.95, d)); c = V.lerp(c, [0.3, 0.08, 0.12], smooth(0.62, 0.42, d) * 0.9); c = V.lerp(c, [0.62, 0.36, 0.36], smooth(0.3, 0.1, d) * 0.7); rough = lerp(rough, 0.3, smooth(1.2, 0.9, d)); }
    else c = V.lerp(c, [0.5, 0.22, 0.27], 0.35 * smooth(0.5, 0.1, abs(sin(y * 260 + 3 * n3(a * 3, y * 30, 2, 66)))));
  }
  const e = hypot((a - SCAR.a) * r, (u - SCAR.t) * LONG);
  if (e < 0.08) for (let i = 0; i < 9; i++) { const w = (i / 9) * TAU + 0.2, q = hypot((a - SCAR.a) * r - cos(w) * SCAR.r, (u - SCAR.t) * LONG - sin(w) * SCAR.r * 1.15); c = V.lerp(c, [0.55, 0.42, 0.47], 0.55 * smooth(0.004, 0.001, abs(q - 0.0085)) * (0.5 + 0.5 * hash(i, 5, 1, 75))); }
  c = V.lerp(c, PALE, 0.75 * smooth(0.9, 0.985, u));
  t.c = V.mul(c, (0.94 + 0.12 * g) * lerp(0.55, 1, t.ao));
  t.rough = clamp(rough, 0.1, 0.8);
}

// ───── the skin over it: rows closer together towards the tip, and fewer points round it where there is no web
const empty = () => ({ pos: [], nrm: [], par: [], bones: [], idx: [], glow: [], soft: [] });
const mesh = (m, ats, lay, scl) => { const n = m.pos.length / 3, M = { pos: Float32Array.from(m.pos), nrm: Float32Array.from(m.nrm), par: Float32Array.from(m.par), col: new Float32Array(n * 4).fill(0.4), mat: new Float32Array(n * 4), lay: new Uint8Array(n).fill(lay), scl: new Float32Array(n).fill(scl), idx: Uint32Array.from(m.idx), bi: new Uint8Array(n * 4), bw: new Float32Array(n * 4), ats }; for (let i = 0; i < n; i++) { M.mat.set([1, 0, m.glow[i] || 0, m.soft[i] === undefined ? 0.45 : m.soft[i]], i * 4); m.bones[i].forEach(([b, w], c) => { M.bi[i * 4 + c] = b; M.bw[i * 4 + c] = w; }); } return M; };
function body() {
  const D = PI / 180, WIDE = [-120, -103, -90, -62, -31, 0, 31, 62, 90, 103, 120, 180].map(a => a * D), SLIM = [-140, -95, -48, 0, 48, 95, 140, 180].map(a => a * D), m = empty(), rows = [];
  const T = [0]; while (T[T.length - 1] < 0.985) T.push(min(1, T[T.length - 1] + lerp(0.093, 0.058, T[T.length - 1]) / LONG));
  T[T.length - 1] = 0.9985;
  const put = (a, t) => { const p = place(a, t); m.pos.push(...p); m.nrm.push(...facing(place, a, t, 0.05)); m.par.push(a, t, 0); m.bones.push(bones(p[1])); return m.pos.length / 3 - 1; };
  for (const t of T) { const L = (t < 0.5 ? WIDE : SLIM).map(a => [a, put(a, t)]); rows.push([...L, [L[0][0] + TAU, L[0][1]]]); }
  for (let j = 0; j + 1 < rows.length; j++) for (let A = rows[j], B = rows[j + 1], a = 0, b = 0; a + 1 < A.length || b + 1 < B.length; ) { if (b + 1 >= B.length || (a + 1 < A.length && A[a + 1][0] <= B[b + 1][0])) { m.idx.push(A[a][1], B[b][1], A[a + 1][1]); a++; } else { m.idx.push(A[a][1], B[b][1], B[b + 1][1]); b++; } }
  // both ends are closed
  for (const [t, j] of [[0, 0], [1, rows.length - 1]]) { const L = rows[j], c = m.pos.length / 3; m.pos.push(0, -t * LONG, 0); m.nrm.push(0, t ? -1 : 1, 0); m.par.push(0, t, 1); m.bones.push(bones(-t * LONG)); for (let i = 0; i + 1 < L.length; i++) m.idx.push(...(t ? [L[i][1], c, L[i + 1][1]] : [L[i][1], L[i + 1][1], c])); }
  const M = mesh(m, [(p, N, t, px, v, k, mesh) => {
    const q = c => [0, 1, 2].map(i => mesh.par[v[i] * 3 + c]), A = q(0), W = q(1);
    // round the seam at the belly, and at the ends, where there is no angle
    let A2 = A.map((a, i) => (W[i] === 0 && mesh.par[v[i] * 3 + 2] ? A[(i + 1) % 3] : W[i] === 1 ? A[(i + 1) % 3] : a)); if (max(...A2) - min(...A2) > PI) A2 = A2.map(a => (a < 0 ? a + TAU : a));
    let a = A2[0] * k[0] + A2[1] * k[1] + A2[2] * k[2]; const u = W[0] * k[0] + W[1] * k[1] + W[2] * k[2]; if (a > PI) a -= TAU;
    t.p = p; t.edge = t.form = t.h = t.metal = 0;
    blend(t, p, N, v, k, mesh);
    t.n = u < 0.001 ? N : facing(full, a, u, max(0.012, (px * 0.7) / max(girth(u), 0.02)));
    if (V.dot(t.n, N) < 0.15) t.n = V.norm(V.mad(t.n, N, 0.17 - V.dot(t.n, N)));
    hide(t, a, u);
  }], LAY.skin, 9);
  M.idx2 = thin(M.pos, M.idx, 126, { stay: true, hold: 0.004 }).idx;
  return M;
}
// the great suckers stand up on stalks: base, rim, and the bottom of the cup
function cups() {
  const m = empty(), far = [];
  for (const q of SUCKERS.filter(q => q.big)) {
    const a = seat(q), c = place(a, q.t, -0.004), n = facing(place, a, q.t, 0.06), Y = V.norm(V.mad([0, -1, 0], n, -V.dot([0, -1, 0], n))), X = V.cross(Y, n), K = 7, base = m.pos.length / 3, B = bones(-q.t * LONG), tilt = 0.25 * (hash(q.i, 1, 1, 70) - 0.5);
    for (const [r, h, f, v] of [[0.72, 0, 0.1, 0], [1, 0.62, 0.55, 0.5]]) for (let i = 0; i < K; i++) { const w = (i / K) * TAU + q.i, d = V.add(V.mul(X, cos(w)), V.mul(Y, sin(w))); m.pos.push(...V.add(V.mad(c, d, q.r * r), V.mul(n, q.r * (h + tilt * cos(w)) * (v ? 1 : 0)))); m.nrm.push(...V.norm(V.add(V.mul(d, 1 - f), V.mul(n, f)))); m.par.push(cos(w) * (v ? 1 : 1.7), sin(w) * (v ? 1 : 1.7), q.i); m.bones.push(B); }
    m.pos.push(...V.mad(c, n, q.r * 0.28)); m.nrm.push(...n); m.par.push(0, 0, q.i); m.bones.push(B);
    const z = base + 2 * K;
    for (let i = 0; i < K; i++) { const j = (i + 1) % K; m.idx.push(base + i, base + j, base + K + i, base + j, base + K + j, base + K + i, base + K + i, base + K + j, z); }
    for (const [i, j, k] of [[0, 2, 4], [4, 6, 0], [0, 1, 2], [2, 3, 4]]) far.push(base + K + i, base + K + j, base + K + k);
  }
  const M = mesh(m, [(p, N, t, px, v, k, mesh) => {
    const q = c => mesh.par[v[0] * 3 + c] * k[0] + mesh.par[v[1] * 3 + c] * k[1] + mesh.par[v[2] * 3 + c] * k[2], x = q(0), y = q(1), id = round(mesh.par[v[0] * 3 + 2]), s = SUCKERS[id], d = hypot(x, y), w = atan2(y, x), scarred = hash(id, 3, 1, 71) > 0.8;
    // a swollen rim with creases running over it, the cup, and in the cup a dark ring round a pale button
    const h = (x, y) => { const d = hypot(x, y), w = atan2(y, x); return s.r * (0.26 * Math.exp(-(((d - 0.9) / 0.2) ** 2)) + 0.045 * abs(sin(w * 11 + id)) * smooth(0.55, 0.8, d) * smooth(1.7, 1.1, d) - 0.3 * smooth(0.72, 0.42, d) + 0.16 * smooth(0.3, 0.1, d) + 0.03 * sin(d * 22) * smooth(1, 1.3, d)); };
    t.p = p; t.edge = t.form = t.metal = 0; t.h = 0;
    blend(t, p, N, v, k, mesh);
    const A = [0, 1, 2].map(i => [mesh.pos[v[i] * 3], mesh.pos[v[i] * 3 + 1], mesh.pos[v[i] * 3 + 2]]), f = [0, 1, 2].map(i => [mesh.par[v[i] * 3] * s.r, mesh.par[v[i] * 3 + 1] * s.r]), e1 = V.sub(A[1], A[0]), e2 = V.sub(A[2], A[0]), a1 = f[1][0] - f[0][0], b1 = f[1][1] - f[0][1], a2 = f[2][0] - f[0][0], b2 = f[2][1] - f[0][1], D = a1 * b2 - a2 * b1;
    t.n = N;
    if (abs(D) > 1e-9) { const X = V.norm(V.mul(V.sub(V.mul(e1, b2), V.mul(e2, b1)), 1 / D)), Y = V.norm(V.mul(V.sub(V.mul(e2, a1), V.mul(e1, a2)), 1 / D)), e = 0.05, g = 2 * e * s.r; t.n = V.norm(V.mad(V.mad(N, X, -clamp((h(x + e, y) - h(x - e, y)) / g, -1.4, 1.4)), Y, -clamp((h(x, y + e) - h(x, y - e)) / g, -1.4, 1.4))); }
    if (V.dot(t.n, N) < 0.15) t.n = V.norm(V.mad(t.n, N, 0.17 - V.dot(t.n, N)));
    const g = n3(x * 6, y * 6, id, 72), crease = smooth(0.4, 0.05, abs(sin(w * 11 + id))) * smooth(0.55, 0.8, d);
    let c = V.lerp(V.lerp(ROSE, PALE, 0.5 + 0.5 * g), [0.9, 0.74, 0.68], smooth(0.62, 0.85, d) * smooth(1.35, 1, d));
    c = V.lerp(c, [0.45, 0.16, 0.2], crease * 0.4);
    c = V.lerp(c, [0.2, 0.05, 0.09], smooth(0.62, 0.46, d) * smooth(0.12, 0.3, d) * 0.92);
    if (scarred) c = V.lerp(c, [0.86, 0.8, 0.72], 0.7 * smooth(0.12, 0.04, abs(x * 0.8 + y * 0.5 - 0.35 + 0.1 * g)));
    t.c = V.mul(c, lerp(0.6, 1, t.ao)); t.rough = clamp(0.34 + 0.14 * g, 0.12, 0.7);
  }], LAY.skin, 9);
  M.idx2 = Uint32Array.from(far);
  return M;
}
// the lights themselves: a drop of glass each, that stands out of its ring
function lamps() {
  const m = empty(), far = [];
  LAMPS.forEach((l, i) => {
    const n = facing(place, 0, l.t, 0.06), c = place(0, l.t, -0.002), X = [1, 0, 0], Y = V.cross(n, X), K = i < 7 ? 7 : 5, b = m.pos.length / 3, B = bones(-l.t * LONG);
    for (let k = 0; k < K; k++) { const w = (k / K) * TAU, d = V.add(V.mul(X, cos(w)), V.mul(Y, sin(w))); m.pos.push(...V.mad(c, d, l.r * 1.02)); m.nrm.push(...V.norm(V.lerp(n, d, 0.6))); m.par.push(cos(w), sin(w), i); m.bones.push(B); m.glow.push(0.62); m.soft.push(0); }
    m.pos.push(...V.mad(c, n, l.r * 0.52 + 0.002)); m.nrm.push(...n); m.par.push(0, 0, i); m.bones.push(B); m.glow.push(1); m.soft.push(0);
    for (let k = 0; k < K; k++) m.idx.push(b + k, b + ((k + 1) % K), b + K);
    for (let k = 2; k < K; k++) far.push(b, b + k - 1, b + k);
  });
  const M = mesh(m, [(p, N, t, px, v, k, mesh) => {
    const q = c => mesh.par[v[0] * 3 + c] * k[0] + mesh.par[v[1] * 3 + c] * k[1] + mesh.par[v[2] * 3 + c] * k[2], d = hypot(q(0), q(1));
    t.p = p; t.n = N; t.edge = t.form = t.h = t.metal = 0; blend(t, p, N, v, k, mesh);
    // a white heart, a blue iris, and a dark rim, so that nobody sees that it has corners
    t.c = V.lerp(V.lerp([0.9, 1, 1], [0.24, 0.62, 0.8], smooth(0.12, 0.5, d)), [0.008, 0.02, 0.035], smooth(0.56, 0.84, d)); t.rough = 0.08;
  }], LAY.glass, 4);
  M.idx2 = Uint32Array.from(far);
  return M;
}
// lashes along the edge of the web, that hang and curl: two joints each, seen from both sides
function cirri() {
  const m = empty(), N = 13;
  for (const s of [-1, 1]) for (let i = 0; i < N; i++) {
    const h = k => hash(i, s + 2, k, 73), t = 0.03 + 0.5 * (i / (N - 1)) + 0.012 * (h(1) - 0.5), a = s * WEB, p = place(a, t, -0.004), L = lerp(0.062, 0.03, i / N) * (0.7 + 0.6 * h(2)), d = V.norm([s, -0.5, -0.25 + 0.5 * h(3)]), q = V.mad(p, d, L * 0.55), e = V.add(q, [s * L * 0.12, -L * 0.5, (h(4) - 0.7) * L * 0.5]), B = bones(-t * LONG), w = 0.0042;
    for (const f of [1, -1]) { const b = m.pos.length / 3, n = V.norm([0.25 * s, 0.1, f]); [[p[0], p[1] + w, p[2]], [p[0], p[1] - w, p[2]], q, V.add(q, [0.0022, 0.0022, 0]), V.add(q, [-0.0022, -0.0022, 0]), e].forEach((q, k) => { m.pos.push(...q); m.nrm.push(...n); m.par.push([0, 0, 0.55, 0.5, 0.5, 1][k], 0, 0); m.bones.push(B); m.soft.push(0.6); }); for (const T of [[0, 1, 2], [3, 4, 5]]) { const [A, C, E] = T.map(k => m.pos.slice((b + k) * 3, (b + k) * 3 + 3)); m.idx.push(...(V.dot(V.cross(V.sub(C, A), V.sub(E, A)), n) > 0 ? T : [T[0], T[2], T[1]]).map(k => b + k)); } }
  }
  const M = mesh(m, [(p, N, t, px, v, k, mesh) => { const q = mesh.par[v[0] * 3] * k[0] + mesh.par[v[1] * 3] * k[1] + mesh.par[v[2] * 3] * k[2]; t.p = p; t.n = N; t.edge = t.form = t.h = t.metal = 0; blend(t, p, N, v, k, mesh); t.c = V.lerp([0.5, 0.18, 0.27], [0.95, 0.8, 0.76], q); t.rough = 0.35; }], LAY.membrane, 9);
  M.idx2 = M.idx.slice(0, 6);
  return M;
}
export const fine = 1.5;
export const mm = 3;
export default () => {
  const m = gloom(join(body(), cups(), lamps(), cirri()), { cell: 0.006, far: 0.05, amount: 0.8 });
  console.log(`  tentacle: ${m.idx.length / 3} → ${m.idx2.length / 3} triangles, ${m.lay.length} vertices, ${SUCKERS.length} suckers`);
  return m;
};
