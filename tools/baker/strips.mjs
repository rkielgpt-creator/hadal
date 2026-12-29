// Thin things made of triangles from the start, many of them as one mesh: blades of kelp, straps, lames, rope whose strands are cut out. mesh.mjs has sheet() for
// one of these; a mantle has a hundred, each with its own shape, and a mesh may not have more than 255 to ask. So here one voice answers for all.
//   strips([{ nu, nv, at: (u, v) → [x, y, z], flat: (u, v) → [across, along] in metres, paint, last(t, u, v, side), bones: (p, u, v) → [[bone, weight], …], under, soft, seed }, …])
//   own: (across, along) → what a paint for long things wants to know (angle, metres along, metres out) · edge: (u, v) → [rim, form], so that metal wears bright there
//   With u to the right and v downward the face looks at you; turn: true makes it look the other way.
//   blade: true for a leaf with under: 1, whose far version is made of flat pieces; far: how many triangles anything else keeps for the distance, or
//   sparse: [columns, rows] of its grid that are kept
//   u and v run 0..1. under: 0 nothing behind it, 1 a flat face between its two edges (cheap; right for whatever bulges), 2 the whole of it again, thick metres behind
import { V, clamp, lerp } from './sdf.mjs';
import { thin, blend } from './mesh.mjs';
const { min, max, abs, sqrt, floor, ceil, round } = Math;

export function strips(list, o = {}) {
  const P = [], N = [], par = [], who = [], idx = [], W = [], blades = [], rest = [], kept = [];
  list.forEach((s, id) => {
    const { nu, nv } = s, base = P.length, first = idx.length, grid = [];
    for (let j = 0; j <= nv; j++) for (let q = 0; q <= nu; q++) grid.push(s.at(s.us ? s.us[q] : q / nu, s.vs ? s.vs[j] : j / nv, q, j));
    const face = (put, cols, side) => {
      const at = P.length, n = cols.length, F = Array.from({ length: n * (nv + 1) }, () => [0, 0, 0]), T = [];
      for (let j = 0; j <= nv; j++) for (const q of cols) put(j, q);
      for (let j = 0; j < nv; j++)
        for (let c = 0; c + 1 < n; c++) {
          const a = j * n + c, b = a + 1, d = a + n, e = d + 1, D = (i, k) => V.len(V.sub(P[at + i], P[at + k]));
          // the shorter diagonal, so that a twisted blade does not fold the wrong way
          for (const t of D(a, e) <= D(b, d) ? [[a, b, e], [a, e, d]] : [[a, b, d], [b, e, d]]) T.push(!!side === !!s.turn ? [t[0], t[2], t[1]] : t);
        }
      for (const t of T) {
        const [a, b, c] = t.map(i => P[at + i]), f = V.cross(V.sub(b, a), V.sub(c, a));
        if (V.len(f) < 1e-10) continue;
        for (const i of t) F[i] = V.add(F[i], f);
        idx.push(...t.map(i => at + i));
      }
      if (s.closed && !side) for (let j = 0; j <= nv; j++) F[j * n] = F[j * n + n - 1] = V.add(F[j * n], F[j * n + n - 1]);
      F.forEach((f, i) => N.push(V.len(f) > 1e-12 ? V.norm(f) : [0, 1, 0]));
    };
    const U = q => (s.us ? s.us[q] : q / nu), v = j => (s.vs ? s.vs[j] : j / nv), all = Array.from({ length: nu + 1 }, (_, q) => q);
    face((j, q) => { P.push(grid[j * (nu + 1) + q]); par.push(U(q), v(j), id); who.push(s); W.push(s.bones(grid[j * (nu + 1) + q], U(q), v(j))); }, all, 0);
    let below = -1;
    if (s.under) {
      below = P.length;
      const thick = s.thick || 0;
      const n0 = N.slice(base, base + grid.length);
      face((j, q) => { const i = j * (nu + 1) + q; P.push(thick ? V.mad(grid[i], n0[i], -thick) : grid[i]); par.push(U(q), v(j), id + 4096); who.push(s); W.push(s.bones(grid[i], U(q), v(j))); }, s.under === 1 ? [0, nu] : all, 1);
    }
    if (s.blade && s.under === 1) blades.push({ s, nv, front: (j, q) => base + j * (nu + 1) + (q ? nu : 0), back: (j, q) => below + j * 2 + q });
    else if (s.sparse) {
      // the far version keeps only these lines of the grid
      const [Q, J] = s.sparse;
      for (let j = 1; j < J.length; j++) for (let q = 1; q < Q.length; q++) { const [a, b, d, e] = [[Q[q - 1], J[j - 1]], [Q[q], J[j - 1]], [Q[q - 1], J[j]], [Q[q], J[j]]].map(([i, k]) => base + k * (nu + 1) + i); for (const t of [[a, d, b], [b, d, e]]) kept.push(...(s.turn ? [t[0], t[2], t[1]] : t)); }
    } else rest.push([first, idx.length, s.far || round((idx.length - first) / 12)]);
  });
  const n = P.length, m = { pos: Float32Array.from(P.flat()), nrm: Float32Array.from(N.flat()), col: new Float32Array(n * 4), mat: new Float32Array(n * 4), lay: new Uint8Array(n), scl: new Float32Array(n), par: Float32Array.from(par), idx: Uint32Array.from(idx), bi: new Uint8Array(n * 4), bw: new Float32Array(n * 4) };
  const t = {};
  who.forEach((s, i) => {
    const L = W[i].filter(q => q[1] > 0.004).sort((a, b) => b[1] - a[1]).slice(0, 4), sum = L.reduce((a, q) => a + q[1], 0);
    L.forEach(([b, w], c) => { m.bi[i * 4 + c] = b; m.bw[i * 4 + c] = w / sum; });
    m.lay[i] = s.lay === undefined ? s.paint.lay : s.lay;
    m.scl[i] = s.scl || s.paint.scl || 4;
    m.mat.set([1, s.paint.metal || 0, 0, s.soft === undefined ? s.paint.soft || 0 : s.soft], i * 4);
    m.col.set([...s.paint.c, s.paint.rough || 0.6], i * 4);
  });
  if (o.shade !== false) gloom(m, o);
  // what lies close above a point, asked for every point of the picture: this is what sets one tier off from the next
  const near = o.contact === false ? () => 0 : close(m, o);
  const few = [...kept, ...rest.flatMap(([a, b, n]) => [...thin(m.pos, Uint32Array.from(idx.slice(a, b)), n, { stay: true }).idx])];
  m.idx2 = Uint32Array.from([...afar(blades, P, (o.tris2 || round(idx.length / 15)) - few.length / 3), ...few]);
  m.ats = [(p, N, t, px, v, k, mesh) => {
    const q = i => mesh.par[v[0] * 3 + i] * k[0] + mesh.par[v[1] * 3 + i] * k[1] + mesh.par[v[2] * 3 + i] * k[2], u = q(0), w = q(1), code = round(mesh.par[v[0] * 3 + 2]), side = code > 4095 ? 1 : 0, s = list[code & 4095], paint = s.paint, z = (s.seed || 0) * 0.37, F = s.flat(u, w);
    const at = [F[0], F[1], z], own = s.own ? (x = at[0], y = at[1]) => s.own(x, y) : (x = at[0], y = at[1]) => [x, y, 0];
    t.p = p;
    t.n = N;
    t.c = paint.c.slice();
    t.rough = paint.rough;
    t.metal = paint.metal || 0;
    t.edge = t.form = 0;
    if (s.edge) [t.edge, t.form] = s.edge(u, w, F);
    t.px = px;
    t.who = null;
    blend(t, p, N, v, k, mesh);
    const h = (x, y) => (paint.fine ? paint.fine(x, y, z, () => own(x, y)) : 0) + (s.fine ? s.fine(x, y, u, w, side) : 0);
    t.h = h(F[0], F[1]);
    if (paint.look) paint.look(t, at[0], at[1], z, own);
    t.near = near(p, N);
    if (s.last) s.last(t, u, w, side, F);
    // which way across and along lie on this triangle, and how the relief slopes along them
    const A = [0, 1, 2].map(i => [mesh.pos[v[i] * 3], mesh.pos[v[i] * 3 + 1], mesh.pos[v[i] * 3 + 2]]), f = [0, 1, 2].map(i => s.flat(mesh.par[v[i] * 3], mesh.par[v[i] * 3 + 1])), e1 = V.sub(A[1], A[0]), e2 = V.sub(A[2], A[0]), a1 = f[1][0] - f[0][0], b1 = f[1][1] - f[0][1], a2 = f[2][0] - f[0][0], b2 = f[2][1] - f[0][1], D = a1 * b2 - a2 * b1;
    if (abs(D) < 1e-12) return;
    const X = V.norm(V.mul(V.sub(V.mul(e1, b2), V.mul(e2, b1)), 1 / D)), Y = V.norm(V.mul(V.sub(V.mul(e2, a1), V.mul(e1, a2)), 1 / D)), e = max(px * 0.7, 0.0004), sx = clamp((h(F[0] + e, F[1]) - h(F[0] - e, F[1])) / (2 * e), -2, 2), sy = clamp((h(F[0], F[1] + e) - h(F[0], F[1] - e)) / (2 * e), -2, 2), g = side ? -1 : 1;
    t.n = V.norm(V.mad(V.mad(N, X, -sx * g), Y, -sy * g));
    const d = V.dot(t.n, N);
    if (d < 0.2) t.n = V.norm(V.mad(t.n, N, 0.22 - d));
  }];
  return m;
}

// From afar a blade is two to five flat pieces, front and back, between its two edges. Which of its rows they end on, and which blade gets one more of them, is
// settled by what loses least of the surface
function afar(blades, P, budget) {
  const out = [], plan = blades.map(({ nv, front }) => {
    const size = (a, b) => V.len(V.cross(V.sub(P[front(b, 1)], P[front(a, 0)]), V.sub(P[front(b, 0)], P[front(a, 1)]))) / 2, best = [];
    // best[k][j]: the most that k pieces can cover from the root down to row j
    best[0] = Array.from({ length: nv + 1 }, (_, j) => ({ A: j ? -1 : 0, rows: [0] }));
    for (let k = 1; k <= min(5, nv); k++) best[k] = best[0].map((_, j) => { let q = { A: -1, rows: [0] }; for (let i = 0; i < j; i++) { const p = best[k - 1][i], A = p.A < 0 ? -1 : p.A + size(i, j); if (A > q.A) q = { A, rows: [...p.rows, j] }; } return q; });
    return best.map(b => b[nv]);
  }), k = plan.map(() => 2);
  for (let left = floor(budget / 4) - 2 * blades.length; left > 0; left--) {
    let who = -1, most = 0;
    plan.forEach((b, i) => { const g = b[k[i] + 1] ? b[k[i] + 1].A - b[k[i]].A : 0; if (g > most) { most = g; who = i; } });
    if (who < 0) break;
    k[who]++;
  }
  blades.forEach(({ s, front, back }, n) => {
    const { rows } = plan[n][k[n]], flip = t => [t[0], t[2], t[1]];
    for (let i = 1; i < rows.length; i++) {
      const [j, l] = [rows[i - 1], rows[i]], long = V.len(V.sub(P[front(j, 0)], P[front(l, 1)])) <= V.len(V.sub(P[front(j, 1)], P[front(l, 0)]));
      for (const t of long ? [[[j, 0], [l, 1], [j, 1]], [[j, 0], [l, 0], [l, 1]]] : [[[j, 0], [l, 0], [j, 1]], [[j, 1], [l, 0], [l, 1]]]) out.push(...(s.turn ? flip(t) : t).map(q => front(...q)), ...(s.turn ? t : flip(t)).map(q => back(...q)));
    }
  });
  return out;
}
// what a list of pieces looks like from outside, for things that settle on them: hit(p, d) → { t, p, N } of the first triangle a ray meets, or null
export function skin(list) {
  const T = [];
  for (const s of list) {
    const { nu, nv } = s, G = [];
    for (let j = 0; j <= nv; j++) for (let q = 0; q <= nu; q++) G.push(s.at(s.us ? s.us[q] : q / nu, s.vs ? s.vs[j] : j / nv, q, j));
    for (let j = 0; j < nv; j++) for (let q = 0; q < nu; q++) { const a = j * (nu + 1) + q, d = a + nu + 1; for (const t of [[a, d, a + 1], [a + 1, d, d + 1]]) { const [A, B, C] = t.map(i => G[i]), e = V.sub(B, A), f = V.sub(C, A); T.push([A, e, f, V.cross(e, f)]); } }
  }
  return (p, d) => {
    let t = 1e9, on = null;
    for (const [A, e, f, n] of T) {
      const w = V.sub(p, A), h = V.cross(d, f), det = V.dot(e, h);
      if (abs(det) < 1e-14) continue;
      const u = V.dot(w, h) / det;
      if (u < 0 || u > 1) continue;
      const q = V.cross(w, e), v = V.dot(d, q) / det, k = V.dot(f, q) / det;
      if (v >= 0 && u + v <= 1 && k > 0 && k < t) { t = k; on = n; }
    }
    return on && { t, p: V.mad(p, d, t), N: V.mul(V.norm(on), V.dot(on, d) > 0 ? -1 : 1) };
  };
}

// The far version of small hardware: thin() may not close a ring or a buckle's window and stops there with far too many triangles. Here all corners within one cell
// become one, the outermost of them, and what has lost its surface goes. It is drawn from the colours of the corners, so any corner will do.
// Outermost is meant from the middle of the whole; sticks: true for ribs, oars and cords, where it is meant from the middle of the stick just there, or they lose
// their inner side and a basket seen from afar is made of string
export function coarse(m, cell, goal = 0, { sticks = false } = {}) {
  const n = m.lay.length, q = i => [m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]], mid = [0, 1, 2].map(a => { let s = 0; for (let i = 0; i < n; i++) s += m.pos[i * 3 + a]; return s / n; }), best = new Map(), keys = [], sums = new Map();
  const at = (x, y, z) => x + ',' + y + ',' + z, box = p => p.map(v => round(v / cell));
  if (sticks) for (let i = 0; i < n; i++) { const p = q(i), k = box(p).join(), s = sums.get(k) || sums.set(k, [0, 0, 0, 0]).get(k); for (let a = 0; a < 3; a++) s[a] += p[a]; s[3]++; }
  const centre = p => { const [x, y, z] = box(p), c = [0, 0, 0, 0]; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const s = sums.get(at(x + i, y + j, z + k)); if (s) for (let a = 0; a < 4; a++) c[a] += s[a]; } return [c[0] / c[3], c[1] / c[3], c[2] / c[3]]; };
  for (let i = 0; i < n; i++) { const p = q(i), k = box(p).join(), d = V.len(V.sub(p, sticks ? centre(p) : mid)); keys.push(k); if (!best.has(k) || best.get(k)[1] < d) best.set(k, [i, d]); }
  const out = [], seen = new Set();
  for (let t = 0; t < m.idx.length; t += 3) {
    const T = [0, 1, 2].map(k => best.get(keys[m.idx[t + k]])[0]);
    if (T[0] === T[1] || T[1] === T[2] || T[0] === T[2]) continue;
    const r = T.indexOf(min(...T)), one = [T[r], T[(r + 1) % 3], T[(r + 2) % 3]], key = one.join();
    if (!seen.has(key)) { seen.add(key); out.push(...one); }
  }
  m.idx2 = goal && out.length / 3 > goal ? thin(m.pos, Uint32Array.from(out), goal, { stay: true }).idx : Uint32Array.from(out);
  return m;
}

// How much of the sky each point sees among thin things that no field describes: rays through a coarse grid of what is there. solid(p) < 0 is body
const DIRS = Array.from({ length: 26 }, (_, i) => { const u = (i + 0.5) / 26, r = sqrt(u), a = i * 2.399963; return [r * Math.cos(a), sqrt(1 - u), r * Math.sin(a)]; });
export function gloom(m, { cell = 0.011, far = 0.17, solid, with: more = [], floor: least = 0.12, amount = 1 } = {}) {
  const full = new Set(), key = (x, y, z) => (floor(x / cell) + 512) * 1048576 + (floor(y / cell) + 512) * 1024 + floor(z / cell) + 512;
  for (const { pos, idx } of [m, ...more])
    for (let t = 0; t < idx.length; t += 3) {
      const [a, b, c] = [0, 1, 2].map(k => [0, 1, 2].map(i => pos[idx[t + k] * 3 + i])), n = min(40, ceil(max(V.len(V.sub(b, a)), V.len(V.sub(c, a)), V.len(V.sub(c, b))) / (cell * 0.7)));
      for (let i = 0; i <= n; i++) for (let j = 0; i + j <= n; j++) { const u = i / n, v = j / n, w = 1 - u - v; full.add(key(a[0] * w + b[0] * u + c[0] * v, a[1] * w + b[1] * u + c[1] * v, a[2] * w + b[2] * u + c[2] * v)); }
    }
  for (let i = 0; i < m.lay.length; i++) {
    const p = [m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]], n = [m.nrm[i * 3], m.nrm[i * 3 + 1], m.nrm[i * 3 + 2]], t = V.norm(V.cross(n, abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), b = V.cross(n, t);
    let sum = 0;
    for (const D of DIRS) {
      const d = [0, 1, 2].map(k => t[k] * D[0] + n[k] * D[1] + b[k] * D[2]);
      let hit = 0;
      for (let s = cell * 1.9; s < far; s += cell * 0.9) {
        const x = p[0] + n[0] * cell * 0.4 + d[0] * s, y = p[1] + n[1] * cell * 0.4 + d[1] * s, z = p[2] + n[2] * cell * 0.4 + d[2] * s;
        if (full.has(key(x, y, z)) || (solid && solid(x, y, z) < 0)) { hit = 1 - (s / far) ** 1.4; break; }
      }
      sum += 1 - hit;
    }
    m.mat[i * 4] = clamp(lerp(1, sum / DIRS.length, amount), least, 1) * (m.mat[i * 4] || 1);
  }
  return m;
}
// how much is in the way within a few centimetres of a point, 0..1, felt through a fine grid of the finished triangles
const NEAR = Array.from({ length: 9 }, (_, i) => { const u = i / 9, r = sqrt(u) * 0.95, a = i * 2.399963; return [r * Math.cos(a), sqrt(1 - r * r), r * Math.sin(a)]; });
export function close(m, { grain = 0.005, reach = 0.042, near: more = [] } = {}) {
  const L = [m, ...more], lo = [9, 9, 9], hi = [-9, -9, -9];
  for (const { pos } of L) for (let i = 0; i < pos.length; i++) { lo[i % 3] = min(lo[i % 3], pos[i]); hi[i % 3] = max(hi[i % 3], pos[i]); }
  const n = [0, 1, 2].map(a => ceil((hi[a] - lo[a]) / grain) + 3), full = new Uint8Array(n[0] * n[1] * n[2]), at = (x, y, z) => {
    const i = floor((x - lo[0]) / grain) + 1, j = floor((y - lo[1]) / grain) + 1, k = floor((z - lo[2]) / grain) + 1;
    return i < 0 || j < 0 || k < 0 || i >= n[0] || j >= n[1] || k >= n[2] ? -1 : (k * n[1] + j) * n[0] + i;
  };
  for (const { pos, idx } of L)
    for (let t = 0; t < idx.length; t += 3) {
      const [a, b, c] = [0, 1, 2].map(k => [0, 1, 2].map(i => pos[idx[t + k] * 3 + i])), q = min(60, ceil(max(V.len(V.sub(b, a)), V.len(V.sub(c, a)), V.len(V.sub(c, b))) / (grain * 0.75)));
      for (let i = 0; i <= q; i++) for (let j = 0; i + j <= q; j++) { const u = i / q, v = j / q, w = 1 - u - v, o = at(a[0] * w + b[0] * u + c[0] * v, a[1] * w + b[1] * u + c[1] * v, a[2] * w + b[2] * u + c[2] * v); if (o >= 0) full[o] = 1; }
    }
  return (p, N) => {
    const t = V.norm(V.cross(N, abs(N[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), b = V.cross(N, t);
    let sum = 0;
    for (const D of NEAR) {
      const d = [0, 1, 2].map(k => t[k] * D[0] + N[k] * D[1] + b[k] * D[2]);
      for (let s = grain * 1.7; s < reach; s += grain * 0.9) {
        const o = at(p[0] + N[0] * grain * 0.9 + d[0] * s, p[1] + N[1] * grain * 0.9 + d[1] * s, p[2] + N[2] * grain * 0.9 + d[2] * s);
        if (o >= 0 && full[o]) { sum += 1 - (s / reach) ** 1.5; break; }
      }
    }
    return sum / NEAR.length;
  };
}
export const area = (m, k = 'idx') => { let s = 0; const q = i => [m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]]; for (let i = 0; i < m[k].length; i += 3) s += V.len(V.cross(V.sub(q(m[k][i + 1]), q(m[k][i])), V.sub(q(m[k][i + 2]), q(m[k][i])))) / 2; return s; };
