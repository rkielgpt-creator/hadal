// Turns a Group (sdf.mjs) into a finished mesh for pack.mjs: finds the surface, thins it out where it is flat, paints it, works out how much sky each
// point sees, spreads the bones' pull, and makes the coarser version for the distance. Also: sheets and ropes made of triangles directly.
// Every mesh also remembers how to ask the sculpture about any point near its surface (ats, src), so that atlas.mjs can give it a picture.
import { V, Group, clamp, lerp } from './sdf.mjs';
const { min, max, abs, sqrt, floor, ceil, round } = Math;

// ───── near any point only a few shapes matter: a grid of pruned groups
class Near {
  constructor(g, size, slack) {
    this.g = g;
    this.size = size;
    this.slack = slack;
    this.map = new Map();
  }
  at(x, y, z) {
    const s = this.size, i = floor(x / s), j = floor(y / s), k = floor(z / s), key = (i + 2048) * 16777216 + (j + 2048) * 4096 + (k + 2048);
    let q = this.map.get(key);
    if (q === undefined) this.map.set(key, (q = this.g.prune((i + 0.5) * s, (j + 0.5) * s, (k + 0.5) * s, s * 0.8661, this.slack)));
    return q;
  }
  // true near a surface, never more than slack
  d(x, y, z) {
    const q = this.at(x, y, z);
    return q ? min(q.d(x, y, z), this.slack) : this.slack;
  }
  grad(x, y, z, e) {
    const q = this.at(x, y, z);
    if (!q) return [0, 1, 0];
    const a = q.d(x + e, y - e, z - e), b = q.d(x - e, y - e, z + e), c = q.d(x - e, y + e, z - e), d = q.d(x + e, y + e, z + e);
    return [(a - b - c + d) / (4 * e), (-a - b + c + d) / (4 * e), (-a + b - c + d) / (4 * e)];
  }
}

// ───── the surface: one vertex in every cell it crosses, put where the slopes round it agree, so that edges stay sharp
const B = 8;
function skin(g, h) {
  const lo = g.lo.map(v => floor((v - g.amp) / h) - 2), hi = g.hi.map(v => ceil((v + g.amp) / h) + 2), nb = [0, 1, 2].map(a => ceil((hi[a] - lo[a]) / B)), near = new Near(g, B * h, 3 * h);
  const N = B + 1, blocks = new Map(), pos = [], half = B * h * 0.8661, P = (a, i) => (lo[a] + i) * h;
  for (let bz = 0; bz < nb[2]; bz++)
    for (let by = 0; by < nb[1]; by++)
      for (let bx = 0; bx < nb[0]; bx++) {
        const x = P(0, bx * B), y = P(1, by * B), z = P(2, bz * B), c = B * h * 0.5, q = g.prune(x + c, y + c, z + c, half, 3 * h);
        if (!q) continue;
        if (abs(q.d(x + c, y + c, z + c)) > half * 1.5 + 3 * h + g.amp) continue;
        const f = new Float32Array(N * N * N);
        let neg = 0;
        for (let k = 0, o = 0; k < N; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++, o++) if ((f[o] = q.d(x + i * h, y + j * h, z + k * h)) < 0) neg++;
        if (neg && neg < f.length) blocks.set((bz * nb[1] + by) * nb[0] + bx, { bx, by, bz, f, q, v: new Int32Array(B * B * B).fill(-1) });
      }
  const off = [0, 1, N, N + 1, N * N, N * N + 1, N * N + N, N * N + N + 1], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], e = h * 0.12;
  for (const b of blocks.values()) {
    const { f, q } = b, x0 = P(0, b.bx * B), y0 = P(1, b.by * B), z0 = P(2, b.bz * B);
    for (let k = 0, c = 0; k < B; k++)
      for (let j = 0; j < B; j++)
        for (let i = 0; i < B; i++, c++) {
          const o = (k * N + j) * N + i;
          let m = 0;
          for (let t = 0; t < 8; t++) if (f[o + off[t]] < 0) m |= 1 << t;
          if (!m || m === 255) continue;
          let n = 0, mx = 0, my = 0, mz = 0;
          const H = [];
          for (const [u, v] of E) {
            if (((m >> u) & 1) === ((m >> v) & 1)) continue;
            const a = f[o + off[u]], t = a / (a - f[o + off[v]]), px = x0 + (i + lerp(u & 1, v & 1, t)) * h, py = y0 + (j + lerp((u >> 1) & 1, (v >> 1) & 1, t)) * h, pz = z0 + (k + lerp(u >> 2, v >> 2, t)) * h;
            const A = q.d(px + e, py - e, pz - e), Q = q.d(px - e, py - e, pz + e), C = q.d(px - e, py + e, pz - e), D = q.d(px + e, py + e, pz + e), G = V.norm([A - Q - C + D, C + D - A - Q, Q + D - A - C]);
            H.push([px, py, pz, G]);
            mx += px;
            my += py;
            mz += pz;
            n++;
          }
          mx /= n;
          my /= n;
          mz /= n;
          // slide from the middle toward where all the slopes meet
          let X = mx, Y = my, Z = mz;
          for (let it = 0; it < 10; it++) {
            let gx = (mx - X) * 0.06, gy = (my - Y) * 0.06, gz = (mz - Z) * 0.06;
            for (const [px, py, pz, G] of H) {
              const s = ((px - X) * G[0] + (py - Y) * G[1] + (pz - Z) * G[2]) / n;
              gx += s * G[0];
              gy += s * G[1];
              gz += s * G[2];
            }
            X += gx * 1.5;
            Y += gy * 1.5;
            Z += gz * 1.5;
          }
          const cx = x0 + i * h, cy = y0 + j * h, cz = z0 + k * h;
          b.v[c] = pos.length / 3;
          pos.push(clamp(X, cx, cx + h), clamp(Y, cy, cy + h), clamp(Z, cz, cz + h));
        }
  }
  const idx = [], cell = (x, y, z) => {
    if (x < 0 || y < 0 || z < 0) return -1;
    const b = blocks.get(((z >> 3) * nb[1] + (y >> 3)) * nb[0] + (x >> 3));
    return b ? b.v[((z & 7) * B + (y & 7)) * B + (x & 7)] : -1;
  };
  const quad = (a, b, c, d, turn) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    if (turn) [b, d] = [d, b];
    const D = (i, j) => (pos[i * 3] - pos[j * 3]) ** 2 + (pos[i * 3 + 1] - pos[j * 3 + 1]) ** 2 + (pos[i * 3 + 2] - pos[j * 3 + 2]) ** 2;
    if (D(a, c) <= D(b, d)) idx.push(a, b, c, a, c, d);
    else idx.push(a, b, d, b, c, d);
  };
  for (const b of blocks.values())
    for (let k = 0; k < B; k++)
      for (let j = 0; j < B; j++)
        for (let i = 0; i < B; i++) {
          const o = (k * N + j) * N + i, s = b.f[o] < 0, X = b.bx * B + i, Y = b.by * B + j, Z = b.bz * B + k;
          if (s !== b.f[o + 1] < 0) quad(cell(X, Y - 1, Z - 1), cell(X, Y, Z - 1), cell(X, Y, Z), cell(X, Y - 1, Z), !s);
          if (s !== b.f[o + N] < 0) quad(cell(X - 1, Y, Z - 1), cell(X - 1, Y, Z), cell(X, Y, Z), cell(X, Y, Z - 1), !s);
          if (s !== b.f[o + N * N] < 0) quad(cell(X - 1, Y - 1, Z), cell(X, Y - 1, Z), cell(X, Y, Z), cell(X - 1, Y, Z), !s);
        }
  return { pos: Float64Array.from(pos), idx: Uint32Array.from(idx) };
}

// ───── fewer triangles. Every vertex remembers the planes it stood for; the edge whose loss moves the surface least goes first.
// cost(a, b) may add to that. stay: vertices keep their places (so a coarse version can share them). edge: no side grows longer than this (metres).
// most: and none goes whose loss would cost more than this. The answer's `of` says which of the old triangles each of those left is
// hold: with stay, what a square metre of lost surface costs (0.025 is a good start). A rope, a net or a lamp is so thin or so small that its loss moves
// the surface next to nothing, and yet it is there to be seen. light: how much each vertex shines, 0..1, which makes its surface count for up to ten times as much
export function thin(pos, idx, goal, o = {}) {
  const long2 = o.edge ? o.edge * o.edge : 0;
  const n = pos.length / 3, p = Float64Array.from(pos), Q = new Float64Array(n * 10), tri = Uint32Array.from(idx), T = tri.length / 3, dead = new Uint8Array(T), gone = new Uint8Array(n), ver = new Uint32Array(n), F = Array.from({ length: n }, () => []);
  const plane = (a, b, c) => {
    const ux = p[b * 3] - p[a * 3], uy = p[b * 3 + 1] - p[a * 3 + 1], uz = p[b * 3 + 2] - p[a * 3 + 2], vx = p[c * 3] - p[a * 3], vy = p[c * 3 + 1] - p[a * 3 + 1], vz = p[c * 3 + 2] - p[a * 3 + 2];
    return [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
  };
  const add = (v, x, y, z, w, k) => {
    const q = v * 10;
    Q[q] += k * x * x;
    Q[q + 1] += k * x * y;
    Q[q + 2] += k * x * z;
    Q[q + 3] += k * x * w;
    Q[q + 4] += k * y * y;
    Q[q + 5] += k * y * z;
    Q[q + 6] += k * y * w;
    Q[q + 7] += k * z * z;
    Q[q + 8] += k * z * w;
    Q[q + 9] += k * w * w;
  };
  const edges = new Map();
  let live = 0;
  for (let t = 0; t < T; t++) {
    const a = tri[t * 3], b = tri[t * 3 + 1], c = tri[t * 3 + 2], N = plane(a, b, c), l = V.len(N);
    if (a === b || b === c || a === c) {
      dead[t] = 1;
      continue;
    }
    live++;
    for (const v of [a, b, c]) F[v].push(t);
    if (l > 1e-14) {
      const x = N[0] / l, y = N[1] / l, z = N[2] / l, w = -(x * p[a * 3] + y * p[a * 3 + 1] + z * p[a * 3 + 2]);
      for (const v of [a, b, c]) add(v, x, y, z, w, l);
    }
    for (const [u, v] of [[a, b], [b, c], [c, a]]) {
      const k = u < v ? u * n + v : v * n + u;
      edges.set(k, (edges.get(k) || 0) + 1);
    }
  }
  // open edges hold on to their line
  for (let t = 0; t < T; t++) {
    if (dead[t]) continue;
    const a = tri[t * 3], b = tri[t * 3 + 1], c = tri[t * 3 + 2], N = V.norm(plane(a, b, c));
    for (const [u, v] of [[a, b], [b, c], [c, a]])
      if (edges.get(u < v ? u * n + v : v * n + u) === 1) {
        const d = [p[v * 3] - p[u * 3], p[v * 3 + 1] - p[u * 3 + 1], p[v * 3 + 2] - p[u * 3 + 2]], m = V.cross(d, N), l = V.len(m) || 1, x = m[0] / l, y = m[1] / l, z = m[2] / l, w = -(x * p[u * 3] + y * p[u * 3 + 1] + z * p[u * 3 + 2]);
        for (const q of [u, v]) add(q, x, y, z, w, l * l * 12);
      }
  }
  const err = (a, b, x, y, z) => {
    const i = a * 10, j = b * 10, q = k => Q[i + k] + Q[j + k];
    return max(0, q(0) * x * x + 2 * q(1) * x * y + 2 * q(2) * x * z + 2 * q(3) * x + q(4) * y * y + 2 * q(5) * y * z + 2 * q(6) * y + q(7) * z * z + 2 * q(8) * z + q(9));
  };
  const seen = (i, j, k) => V.len(plane(i, j, k)) * (o.light ? 1 + 3 * (o.light[i] + o.light[j] + o.light[k]) : 1);
  // how much less there is to see when vertex a goes where b is
  const lost = (a, b) => {
    let s = 0;
    for (const t of F[a]) {
      if (dead[t]) continue;
      const i = tri[t * 3], j = tri[t * 3 + 1], k = tri[t * 3 + 2];
      s -= seen(i, j, k);
      if (i !== b && j !== b && k !== b) s += seen(i === a ? b : i, j === a ? b : j, k === a ? b : k);
    }
    return abs(s);
  };
  const best = (a, b) => {
    const A = [p[a * 3], p[a * 3 + 1], p[a * 3 + 2]], C = [p[b * 3], p[b * 3 + 1], p[b * 3 + 2]];
    let c = [A, C];
    if (!o.stay) {
      const m = V.lerp(A, C, 0.5), i = a * 10, j = b * 10, q = k => Q[i + k] + Q[j + k];
      c.push(m);
      const r = (q(0) + q(4) + q(7)) * 1e-3 + 1e-12, a0 = q(0) + r, a1 = q(1), a2 = q(2), a4 = q(4) + r, a5 = q(5), a7 = q(7) + r, b0 = r * m[0] - q(3), b1 = r * m[1] - q(6), b2 = r * m[2] - q(8);
      const c0 = a4 * a7 - a5 * a5, c1 = a2 * a5 - a1 * a7, c2 = a1 * a5 - a2 * a4, D = a0 * c0 + a1 * c1 + a2 * c2;
      if (abs(D) > 1e-30) {
        const s = [(c0 * b0 + c1 * b1 + c2 * b2) / D, (c1 * b0 + (a0 * a7 - a2 * a2) * b1 + (a1 * a2 - a0 * a5) * b2) / D, (c2 * b0 + (a1 * a2 - a0 * a5) * b1 + (a0 * a4 - a1 * a1) * b2) / D];
        if (V.len(V.sub(s, m)) < V.len(V.sub(A, C)) * 1.5) c = [s];
      }
    }
    let r = null;
    for (const x of c) {
      const e = err(a, b, x[0], x[1], x[2]) + (o.hold && o.stay ? o.hold * (x === A ? lost(b, a) : lost(a, b)) : 0);
      if (!r || e < r.e) r = { e, x };
    }
    const l = (A[0] - C[0]) ** 2 + (A[1] - C[1]) ** 2 + (A[2] - C[2]) ** 2;
    r.e += l * l * 1e-3 + (o.cost ? o.cost(a, b, l) : 0);
    return r;
  };
  // a heap of edges, cheapest on top; stale ones are recognised by the age of their ends
  let H = new Float64Array(1 << 16), D = new Float64Array(1 << 18), nh = 0, nd = 0;
  const free = [], put = (a, b) => {
    const { e, x } = best(a, b);
    let s;
    if (free.length) s = free.pop();
    else {
      s = nd++;
      if (nd * 8 > D.length) {
        const g = new Float64Array(D.length * 2);
        g.set(D);
        D = g;
      }
    }
    D.set([e, a, b, ver[a], ver[b], x[0], x[1], x[2]], s * 8);
    if (nh >= H.length) {
      const g = new Float64Array(H.length * 2);
      g.set(H);
      H = g;
    }
    let i = nh++;
    while (i > 0) {
      const u = (i - 1) >> 1;
      if (D[H[u] * 8] <= e) break;
      H[i] = H[u];
      i = u;
    }
    H[i] = s;
  };
  const pop = () => {
    const top = H[0], l = H[--nh], e = D[l * 8];
    let i = 0;
    for (;;) {
      let c = i * 2 + 1;
      if (c >= nh) break;
      if (c + 1 < nh && D[H[c + 1] * 8] < D[H[c] * 8]) c++;
      if (D[H[c] * 8] >= e) break;
      H[i] = H[c];
      i = c;
    }
    H[i] = l;
    return top;
  };
  for (const k of edges.keys()) put(floor(k / n), k % n);
  edges.clear();
  const ring = v => {
    const s = new Set();
    for (const t of F[v]) if (!dead[t]) for (let c = 0; c < 3; c++) if (tri[t * 3 + c] !== v) s.add(tri[t * 3 + c]);
    return s;
  };
  while (live > goal && nh) {
    if (o.most && D[H[0] * 8] > o.most) break;
    const s = pop(), a = D[s * 8 + 1], b = D[s * 8 + 2], ok = !gone[a] && !gone[b] && ver[a] === D[s * 8 + 3] && ver[b] === D[s * 8 + 4], x = [D[s * 8 + 5], D[s * 8 + 6], D[s * 8 + 7]];
    free.push(s);
    if (!ok) continue;
    // both ends may share no more than the two corners across the edge, and no triangle may turn over
    const ra = ring(a), rb = ring(b);
    let both = 0;
    for (const v of ra) if (rb.has(v)) both++;
    let shared = 0;
    for (const t of F[a]) if (!dead[t] && (tri[t * 3] === b || tri[t * 3 + 1] === b || tri[t * 3 + 2] === b)) shared++;
    if (both > shared) continue;
    let bad = false;
    for (const v of [a, b]) {
      for (const t of F[v]) {
        if (dead[t]) continue;
        const i = tri[t * 3], j = tri[t * 3 + 1], k = tri[t * 3 + 2];
        if ((i === a || j === a || k === a) && (i === b || j === b || k === b)) continue;
        const N = plane(i, j, k), c = i === v ? 0 : j === v ? 1 : 2, u = [i, j, k].map(q => [p[q * 3], p[q * 3 + 1], p[q * 3 + 2]]);
        u[c] = x;
        const M = V.cross(V.sub(u[1], u[0]), V.sub(u[2], u[0])), l = V.len(N) * V.len(M);
        let far = false;
        if (long2) for (let q = 1; q < 3; q++) if ((u[(c + q) % 3][0] - x[0]) ** 2 + (u[(c + q) % 3][1] - x[1]) ** 2 + (u[(c + q) % 3][2] - x[2]) ** 2 > long2) far = true;
        if (far || (l > 1e-22 && V.dot(N, M) < 0.25 * l)) {
          bad = true;
          break;
        }
      }
      if (bad) break;
    }
    if (bad) continue;
    // for a coarse version the vertex that stays must be one that is already there
    let keep = a, lose = b;
    if (o.stay && (x[0] - p[b * 3]) ** 2 + (x[1] - p[b * 3 + 1]) ** 2 + (x[2] - p[b * 3 + 2]) ** 2 < 1e-16) [keep, lose] = [b, a];
    p[keep * 3] = x[0];
    p[keep * 3 + 1] = x[1];
    p[keep * 3 + 2] = x[2];
    for (let c = 0; c < 10; c++) Q[keep * 10 + c] += Q[lose * 10 + c];
    for (const t of F[lose]) {
      if (dead[t]) continue;
      let twice = false;
      for (let c = 0; c < 3; c++) if (tri[t * 3 + c] === keep) twice = true;
      if (twice) {
        dead[t] = 1;
        live--;
        continue;
      }
      for (let c = 0; c < 3; c++) if (tri[t * 3 + c] === lose) tri[t * 3 + c] = keep;
      F[keep].push(t);
    }
    F[lose] = [];
    F[keep] = F[keep].filter(t => !dead[t]);
    gone[lose] = 1;
    ver[keep]++;
    if (o.merge) o.merge(keep, lose);
    for (const v of ring(keep)) put(keep, v);
  }
  const out = [], of = [];
  for (let t = 0; t < T; t++) if (!dead[t]) out.push(tri[t * 3], tri[t * 3 + 1], tri[t * 3 + 2]), of.push(t);
  return { pos: p, idx: Uint32Array.from(out), of };
}

// ───── neighbours of each vertex, for smoothing
function links(n, idx) {
  const L = Array.from({ length: n }, () => new Set());
  for (let i = 0; i < idx.length; i += 3) for (let c = 0; c < 3; c++) L[idx[i + c]].add(idx[i + ((c + 1) % 3)]).add(idx[i + ((c + 2) % 3)]);
  return L;
}
// bones pull on their neighbours' skin too: weights run along the surface until they have spread about `r` metres
function spread(pos, idx, W, stiff, r) {
  const n = W.length, L = links(n, idx), at = i => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]];
  const rounds = 10;
  for (let k = 0; k < rounds; k++) {
    const next = new Array(n);
    for (let i = 0; i < n; i++) {
      if (stiff[i]) {
        next[i] = W[i];
        continue;
      }
      const m = new Map(), p = at(i);
      let s = 1;
      for (const [b, w] of W[i]) m.set(b, w);
      for (const j of L[i]) {
        const d = V.len(V.sub(at(j), p)), q = Math.exp(-((d / r) ** 2)) * 0.5;
        s += q;
        for (const [b, w] of W[j]) m.set(b, (m.get(b) || 0) + w * q);
      }
      for (const [b, w] of m) m.set(b, w / s);
      next[i] = m;
    }
    W = next;
  }
  return W;
}

const DIRS = Array.from({ length: 22 }, (_, i) => {
  // even over the half sphere round +Y, more of them near the top
  const u = (i + 0.5) / 22, r = sqrt(u), a = i * 2.399963;
  return [r * Math.cos(a), sqrt(1 - u), r * Math.sin(a)];
});
function open(near, p, n, far) {
  const t = V.norm(V.cross(n, abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), b = V.cross(n, t);
  let sum = 0;
  for (const D of DIRS) {
    const x = t[0] * D[0] + n[0] * D[1] + b[0] * D[2], y = t[1] * D[0] + n[1] * D[1] + b[1] * D[2], z = t[2] * D[0] + n[2] * D[1] + b[2] * D[2];
    let s = far * 0.03, hit = 0;
    for (let i = 0; i < 14 && s < far; i++) {
      const d = near.d(p[0] + n[0] * 0.003 + x * s, p[1] + n[1] * 0.003 + y * s, p[2] + n[2] * 0.003 + z * s);
      if (d < 0.0015) {
        hit = 1 - (s / far) ** 1.5;
        break;
      }
      s += max(d * 0.9, far * 0.02);
    }
    sum += 1 - hit;
  }
  return sum / DIRS.length;
}

// Stone breaks flat. Shading that runs smoothly across a break makes it look like cloth, so a vertex on one is given a normal for each side of it.
// Both versions of the mesh are done, each by its own triangles. deg: how sharp a turn counts as a break. flat: how far normals follow the triangles, 0..1
function crisp(m, near, h, { deg = 34, flat = 0.6 } = {}) {
  const sharp = Math.cos((deg * Math.PI) / 180), from = [], nrm = [], n0 = m.lay.length, twins = Array.from({ length: n0 }, () => []);
  const at = v => [m.pos[v * 3], m.pos[v * 3 + 1], m.pos[v * 3 + 2]];
  for (const key of ['idx', 'idx2', 'idx3']) {
    const ix = m[key];
    if (!ix) continue;
    const T = ix.length / 3, F = [], C = [], round = Array.from({ length: n0 }, () => []);
    for (let t = 0; t < T; t++) {
      const [a, b, c] = [at(ix[t * 3]), at(ix[t * 3 + 1]), at(ix[t * 3 + 2])];
      F.push(V.cross(V.sub(b, a), V.sub(c, a))); // as long as the triangle is large
      C.push(V.mul(V.add(V.add(a, b), c), 1 / 3));
      for (let q = 0; q < 3; q++) round[ix[t * 3 + q]].push(t);
    }
    const U = F.map(V.norm), to = new Uint32Array(ix.length);
    for (let v = 0; v < n0; v++) {
      // triangles that meet along an edge without a break belong to one side
      const L = round[v], side = L.map((_, i) => i), root = i => (side[i] === i ? i : (side[i] = root(side[i])));
      for (let i = 0; i < L.length; i++)
        for (let j = 0; j < i; j++) {
          let shared = 0;
          for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if (ix[L[i] * 3 + a] === ix[L[j] * 3 + b]) shared++;
          if (shared > 1 && V.dot(U[L[i]], U[L[j]]) > sharp) side[root(i)] = root(j);
        }
      const p = at(v);
      for (let i = 0; i < L.length; i++) {
        if (root(i) !== i) continue;
        const mine = L.filter((_, j) => root(j) === i);
        let f = [0, 0, 0], c = [0, 0, 0];
        for (const t of mine) {
          f = V.add(f, F[t]);
          c = V.add(c, C[t]);
        }
        f = V.norm(f);
        // the true slope, asked a little way in from the break
        let q = V.mad(p, V.norm(V.sub(V.mul(c, 1 / mine.length), p)), h * 1.2);
        q = V.mad(q, f, -near.d(...q));
        const g = V.norm(near.grad(...q, h * 0.4)), N = V.dot(g, f) > 0.6 ? V.norm(V.lerp(g, f, flat)) : f;
        let k = twins[v].find(k => V.dot(nrm[k], N) > 0.985);
        if (k === undefined) {
          k = from.length;
          from.push(v);
          nrm.push(N);
          twins[v].push(k);
        }
        for (const t of mine) for (let a = 0; a < 3; a++) if (ix[t * 3 + a] === v) to[t * 3 + a] = k;
      }
    }
    m[key] = to;
  }
  for (const [k, w] of [['pos', 3], ['col', 4], ['mat', 4], ['lay', 1], ['scl', 1], ['bi', 4], ['bw', 4]]) {
    if (!m[k]) continue;
    const a = new m[k].constructor(from.length * w);
    from.forEach((v, i) => {
      for (let c = 0; c < w; c++) a[i * w + c] = m[k][v * w + c];
    });
    m[k] = a;
  }
  m.nrm = Float32Array.from(nrm.flat());
  return m;
}

// o: h size of the finest detail (metres), tris, tris2 (far away; default a quarter), tris3 (between the two, for what is seen large at a middle distance; none unless asked for),
//    hold how hard both hold on to thin and to shining parts (see thin; 0.025 for scenery with ropes, nets or lamps), ao how far shade reaches, melt how far bones pull (metres, 0.05),
//    crisp { deg, flat } for things that break rather than bend: stone, ice, glass, planks
//    touch(v) a last word on each vertex: v = { p, n, c, rough, metal, glow, soft, ao, edge (+ on ridges, - in creases), who } to change in place
//    shade more shapes, that are not part of it but keep the sky off it: a cloak over a back, an arm beside a chest
//    edge the longest side a triangle may have. For meshes that get a picture (atlas.mjs), which carries the colours: hue 0 spends no triangles on
//    colour borders, reach is how far the sculpture may lie from the few triangles (metres), fine and look as in a paint, but for all of it
export function make(g, o = {}) {
  if (!(g instanceof Group)) g = new Group([g]);
  const h = o.h || 0.01, t0 = Date.now(), raw = skin(g, h), tone = [], near = new Near(g, h * 6, max(h * 6, 0.05));
  const paintAt = (x, y, z) => {
    const q = near.at(x, y, z), L = q ? q.who(x, y, z) : [];
    const r = { c: [0, 0, 0], rough: 0, metal: 0, glow: 0, soft: 0, lay: 0, scl: 4, top: 0, W: new Map(), stiff: 0, who: null };
    let sum = 0;
    for (const [s, w] of L) {
      const m = s.paint || {}, c = m.c || [0.5, 0.5, 0.5], k = m.tone ? m.tone(x, y, z) : 1, kk = typeof k === 'number' ? [k, k, k] : k;
      sum += w;
      for (let i = 0; i < 3; i++) r.c[i] += c[i] * kk[i] * w;
      r.rough += (m.rough === undefined ? 0.6 : m.rough) * w;
      r.metal += (m.metal || 0) * w;
      r.glow += (typeof m.glow === 'function' ? m.glow(x, y, z) : m.glow || 0) * w;
      r.soft += (m.soft || 0) * w;
      if (w > r.top) {
        r.top = w;
        r.lay = m.lay || 0;
        r.scl = m.scl || 4;
        r.who = s;
        r.stiff = s.stiff ? 1 : 0;
      }
      if (s.bone === undefined) continue;
      const B = Array.isArray(s.bone) ? s.bone : [[s.bone, 0]];
      if (B.length === 1) r.W.set(B[0][0], (r.W.get(B[0][0]) || 0) + w);
      else {
        const t = s.along(x, y, z);
        let i = 0;
        const up = B[0][1] <= B[B.length - 1][1] ? B : B.slice().reverse();
        while (i < up.length - 2 && t > up[i + 1][1]) i++;
        const u = clamp((t - up[i][1]) / (up[i + 1][1] - up[i][1] || 1));
        r.W.set(up[i][0], (r.W.get(up[i][0]) || 0) + w * (1 - u));
        r.W.set(up[i + 1][0], (r.W.get(up[i + 1][0]) || 0) + w * u);
      }
    }
    if (sum > 0) {
      for (const k of ['rough', 'metal', 'glow', 'soft']) r[k] /= sum;
      r.c = r.c.map(v => v / sum);
    }
    return r;
  };
  const n0 = raw.pos.length / 3;
  for (let i = 0; i < n0; i++) {
    const m = paintAt(raw.pos[i * 3], raw.pos[i * 3 + 1], raw.pos[i * 3 + 2]);
    tone.push([m.c[0], m.c[1], m.c[2], m.lay, m.glow]);
  }
  // colour borders are worth triangles too
  const cost = (a, b, l) => {
    const p = tone[a], q = tone[b], d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2 + (p[4] - q[4]) ** 2 * 0.5 + (p[3] !== q[3] ? 0.03 : 0);
    return d * l * h * h * (o.hue === undefined ? 1 : o.hue);
  };
  const t1 = Date.now(), low = thin(raw.pos, raw.idx, o.tris || 20000, { cost, edge: o.edge });
  // drop what is no longer used, then bring every vertex back onto the true surface
  const map = new Int32Array(n0).fill(-1), pos = [];
  const idx = low.idx.map(v => {
    if (map[v] < 0) {
      map[v] = pos.length / 3;
      pos.push(low.pos[v * 3], low.pos[v * 3 + 1], low.pos[v * 3 + 2]);
    }
    return map[v];
  });
  const n = pos.length / 3, m = { pos: new Float32Array(n * 3), nrm: new Float32Array(n * 3), col: new Float32Array(n * 4), mat: new Float32Array(n * 4), lay: new Uint8Array(n), scl: new Float32Array(n), idx };
  const face = new Float64Array(n * 3);
  for (let i = 0; i < idx.length; i += 3) {
    const [a, b, c] = [idx[i], idx[i + 1], idx[i + 2]], q = v => [pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]], N = V.cross(V.sub(q(b), q(a)), V.sub(q(c), q(a)));
    for (const v of [a, b, c]) for (let k = 0; k < 3; k++) face[v * 3 + k] += N[k];
  }
  const t2 = Date.now(), W = [], stiff = [], air = new Near(o.shade ? new Group([g, o.shade]) : g, max(h * 8, 0.06), 0.16);
  let bones = false;
  for (let i = 0; i < n; i++) {
    let p = [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]];
    for (let k = 0; k < 2; k++) {
      const d = near.d(...p), G = near.grad(...p, h * 0.25), l = V.dot(G, G);
      if (l > 0.05 && abs(d) < h * 1.5) p = V.mad(p, G, clamp(-d / l, -h * 0.5, h * 0.5));
    }
    const F = V.norm([face[i * 3], face[i * 3 + 1], face[i * 3 + 2]]);
    let N = V.norm(near.grad(...p, h * 0.45));
    if (V.dot(N, F) < 0.2) N = F;
    const q = paintAt(...p), r = h * 2.2, v = {
      p, n: N, c: q.c, rough: q.rough, metal: q.metal, glow: q.glow, soft: q.soft, who: q.who,
      ao: o.ao === 0 ? 1 : open(air, p, N, o.ao || 0.4),
      edge: clamp((near.d(...V.mad(p, N, r)) + near.d(...V.mad(p, N, -r))) / r, -1, 1),
    };
    if (o.touch) o.touch(v);
    m.pos.set(v.p, i * 3);
    m.nrm.set(V.norm(v.n), i * 3);
    m.col.set([...v.c.map(x => clamp(x)), clamp(v.rough, 0.04, 1)], i * 4);
    m.mat.set([clamp(v.ao), clamp(v.metal), clamp(v.glow), clamp(v.soft)], i * 4);
    m.lay[i] = v.lay === undefined ? q.lay : v.lay;
    m.scl[i] = q.scl;
    let s = 0;
    for (const w of q.W.values()) s += w;
    for (const [b, w] of q.W) q.W.set(b, w / s);
    if (q.W.size) bones = true;
    W.push(q.W);
    stiff.push(q.stiff);
  }
  if (bones) {
    const S = spread(m.pos, idx, W, stiff, o.melt === undefined ? 0.05 : o.melt || 1e-6);
    m.bi = new Uint8Array(n * 4);
    m.bw = new Float32Array(n * 4);
    S.forEach((w, i) => {
      const L = [...w].sort((a, b) => b[1] - a[1]).slice(0, 4).filter(q => q[1] > 0.004), t = L.reduce((a, q) => a + q[1], 0);
      if (!L.length) throw new Error('A vertex no bone moves at ' + [...m.pos.slice(i * 3, i * 3 + 3)].map(x => x.toFixed(3)));
      L.forEach(([b, q], c) => {
        m.bi[i * 4 + c] = b;
        m.bw[i * 4 + c] = q / t;
      });
    });
  }
  const far = { stay: true, ...(o.hold ? { hold: o.hold, light: Float32Array.from(m.lay, (_, i) => m.mat[i * 4 + 2]) } : {}) };
  if (o.tris2 !== 0) m.idx2 = thin(m.pos, idx, o.tris2 || floor(idx.length / 12), far).idx;
  if (o.tris3) m.idx3 = thin(m.pos, idx, o.tris3, far).idx;
  if (o.crisp) crisp(m, near, h, o.crisp);
  if (o.log !== false) console.log(`  ${o.name || 'mesh'}: ${raw.idx.length / 3} → ${idx.length / 3} → ${m.idx3 ? m.idx3.length / 3 + ' → ' : ''}${m.idx2 ? m.idx2.length / 3 : 0} triangles, ${m.lay.length} vertices, ${((t1 - t0) / 1000).toFixed(1)} + ${((t2 - t1) / 1000).toFixed(1)} + ${((Date.now() - t2) / 1000).toFixed(1)} s`);
  m.ats = [asker(g, h, o)];
  return m;
}

// ───── what the picture of a surface asks, point by point: at(p, N, t, px, v, k, mesh). p lies on the few triangles, N is their smooth normal there, px how
// far apart the points are, v and k the corners and their shares. The answer goes into t: n, c, rough, metal (and p, where the sculpture really is)
export function blend(t, p, N, v, k, mesh) {
  t.q = p;
  t.N = N;
  t.ao = mesh.mat[v[0] * 4] * k[0] + mesh.mat[v[1] * 4] * k[1] + mesh.mat[v[2] * 4] * k[2];
  t.edge = t.edge || 0;
  t.form = t.form || 0;
  t.h = t.h || 0;
}
// tilts n by the slope of a height; f(point) → metres
function tilt(n, p, e, f) {
  const a = V.norm(V.cross(n, abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), b = V.cross(n, a), x = (f(V.mad(p, a, e)) - f(V.mad(p, a, -e))) / (2 * e), y = (f(V.mad(p, b, e)) - f(V.mad(p, b, -e))) / (2 * e);
  return V.norm([n[0] - a[0] * x - b[0] * y, n[1] - a[1] * x - b[1] * y, n[2] - a[2] * x - b[2] * y]);
}
function asker(g, h, o) {
  const R = o.reach || max(h * 1.5, 0.005), air = new Near(g, max(h * 4, 0.012), max(R * 2, 0.016) + 0.002), r1 = 0.003, r2 = 0.014;
  return (p, N, t, px, v, k, mesh) => {
    const d = a => air.d(p[0] + N[0] * a, p[1] + N[1] * a, p[2] + N[2] * a);
    // from a little outside, inward along the smooth normal, to the first thing it meets
    let a = R, e = d(a), best = 0, top = 1e9;
    while (e <= 0 && a > -R) e = d((a -= R * 0.34));
    for (let i = 0; i < 16; i++) {
      if (abs(e) < top) {
        top = abs(e);
        best = a;
      }
      if (e < px * 0.05 || a < -R) break;
      e = d((a -= max(e, px * 0.08)));
    }
    if (top > px) best = clamp(best, -R, R) * 0.5;
    const q = V.mad(p, N, best), [x, y, z] = q, G = air.grad(x, y, z, max(px * 0.55, 0.0003));
    let n = V.len(G) > 0.05 ? V.norm(G) : N;
    if (V.dot(n, N) < 0) n = N;
    t.p = q;
    t.edge = clamp((air.d(x + n[0] * r1, y + n[1] * r1, z + n[2] * r1) + air.d(x - n[0] * r1, y - n[1] * r1, z - n[2] * r1)) / r1, -1, 1);
    t.form = clamp((air.d(x + n[0] * r2, y + n[1] * r2, z + n[2] * r2) + air.d(x - n[0] * r2, y - n[1] * r2, z - n[2] * r2)) / r2, -1, 1);
    blend(t, p, N, v, k, mesh);
    const near = air.at(x, y, z), L = near ? near.who(x, y, z) : [], step = max(px * 0.6, 0.0004);
    let sum = 0, rough = 0, metal = 0, hh = 0;
    const c = [0, 0, 0], m = [0, 0, 0];
    for (const [s, w] of L) {
      const P = s.paint || {}, at = s.into ? s.into(x, y, z) : q, C = P.c || [0.5, 0.5, 0.5], T = P.tone ? P.tone(x, y, z) : 1, own = () => s.own(at[0], at[1], at[2]);
      t.c = typeof T === 'number' ? V.mul(C, T) : [C[0] * T[0], C[1] * T[1], C[2] * T[2]];
      t.rough = P.rough === undefined ? 0.6 : P.rough;
      t.metal = P.metal || 0;
      t.n = n;
      t.h = 0;
      t.who = s;
      t.px = px;
      let b = n;
      if (P.fine) {
        t.h = P.fine(at[0], at[1], at[2], own);
        b = tilt(n, q, step, f => {
          const i = s.into ? s.into(f[0], f[1], f[2]) : f;
          return P.fine(i[0], i[1], i[2], () => s.own(i[0], i[1], i[2]));
        });
      }
      if (P.look) P.look(t, at[0], at[1], at[2], own);
      sum += w;
      for (let i = 0; i < 3; i++) {
        c[i] += clamp(t.c[i]) * w;
        m[i] += b[i] * w;
      }
      rough += t.rough * w;
      metal += t.metal * w;
      hh += t.h * w;
    }
    sum = sum || 1;
    t.c = V.mul(c, 1 / sum);
    t.rough = rough / sum;
    t.metal = metal / sum;
    t.h = hh / sum;
    t.n = V.len(m) > 1e-6 ? V.norm(m) : n;
    if (o.fine) {
      t.h += o.fine(x, y, z);
      t.n = tilt(t.n, q, step, f => o.fine(f[0], f[1], f[2]));
    }
    if (o.look) o.look(t, x, y, z);
    // never quite away from the triangle it is painted on
    const f = V.dot(t.n, N);
    if (f < 0.12) t.n = V.norm(V.mad(t.n, N, 0.14 - f));
  };
}
// a mesh without a sculpture answers with what its own vertices say
const plain = (p, N, t, px, v, k, mesh) => {
  const mix = (a, i) => a[v[0] * 4 + i] * k[0] + a[v[1] * 4 + i] * k[1] + a[v[2] * 4 + i] * k[2];
  t.p = p;
  t.n = N;
  t.c = [mix(mesh.col, 0), mix(mesh.col, 1), mix(mesh.col, 2)];
  t.rough = mix(mesh.col, 3);
  t.metal = mix(mesh.mat, 1);
  t.edge = t.form = t.h = 0;
  blend(t, p, N, v, k, mesh);
};

// ───── made of triangles from the start. f(u, v) → [x, y, z]; look(u, v) → { c, rough, metal, glow, soft, ao, lay, scl, bones: [[bone, weight], ...] }
// two: a second face looking the other way, `two` metres behind. In a picture (atlas.mjs) look is asked at every point, and may give a height h in metres
export function sheet(nu, nv, f, look, two = 0) {
  const n = (nu + 1) * (nv + 1), S = two ? 2 : 1, m = { pos: new Float32Array(n * 3 * S), nrm: new Float32Array(n * 3 * S), col: new Float32Array(n * 4 * S), mat: new Float32Array(n * 4 * S), lay: new Uint8Array(n * S), scl: new Float32Array(n * S), par: new Float32Array(n * 3 * S) }, idx = [];
  let bones = false;
  for (let s = 0; s < S; s++)
    for (let j = 0, i = s * n; j <= nv; j++)
      for (let q = 0; q <= nu; q++, i++) {
        const u = q / nu, v = j / nv, p = f(u, v), e = 1e-3, N = V.norm(V.cross(V.sub(f(u + e, v), f(u - e, v)), V.sub(f(u, min(1, v + e)), f(u, max(0, v - e))))), k = s ? -1 : 1, l = look(u, v, s);
        m.par.set([u, v, s], i * 3);
        m.pos.set(s ? V.mad(p, N, -two) : p, i * 3);
        m.nrm.set(V.mul(N, k), i * 3);
        m.col.set([...l.c, l.rough === undefined ? 0.6 : l.rough], i * 4);
        m.mat.set([l.ao === undefined ? 1 : l.ao, l.metal || 0, l.glow || 0, l.soft || 0], i * 4);
        m.lay[i] = l.lay || 0;
        m.scl[i] = l.scl || 4;
        if (l.bones) {
          if (!bones) {
            bones = true;
            m.bi = new Uint8Array(n * 4 * S);
            m.bw = new Float32Array(n * 4 * S);
          }
          const t = l.bones.reduce((a, b) => a + b[1], 0);
          l.bones.slice(0, 4).forEach(([b, w], c) => {
            m.bi[i * 4 + c] = b;
            m.bw[i * 4 + c] = w / t;
          });
        }
        if (q < nu && j < nv) {
          const a = i, b = i + 1, c = i + nu + 2, d = i + nu + 1;
          if (s) idx.push(a, c, b, a, d, c);
          else idx.push(a, b, c, a, c, d);
        }
      }
  m.idx = Uint32Array.from(idx);
  m.ats = [
    (p, N, t, px, v, k, mesh) => {
      const [a, b, s] = [0, 1, 2].map(i => mesh.par[v[0] * 3 + i] * k[0] + mesh.par[v[1] * 3 + i] * k[1] + mesh.par[v[2] * 3 + i] * k[2]), l = look(a, b, round(s));
      t.p = p;
      t.n = N;
      t.c = l.c;
      t.rough = l.rough === undefined ? 0.6 : l.rough;
      t.metal = l.metal || 0;
      t.edge = t.form = 0;
      t.h = l.h || 0;
      blend(t, p, N, v, k, mesh);
      if (l.h === undefined) return;
      const e = 2e-3, X = V.sub(f(a + e, b), f(a - e, b)), Y = V.sub(f(a, b + e), f(a, b - e)), i = px / (V.len(X) / (2 * e) || 1), j = px / (V.len(Y) / (2 * e) || 1), H = (u, v) => look(clamp(u), clamp(v), round(s)).h, x = (H(a + i, b) - H(a - i, b)) / (2 * px), y = (H(a, b + j) - H(a, b - j)) / (2 * px);
      t.n = V.norm(V.mad(V.mad(N, V.norm(X), -x), V.norm(Y), -y));
    },
  ];
  return m;
}
// several meshes as one
export function join(...L) {
  L = L.flat(9).filter(Boolean);
  const out = {}, sk = L.some(m => m.bi);
  for (const k of ['pos', 'nrm', 'col', 'mat', 'lay', 'scl', ...(sk ? ['bi', 'bw'] : [])]) {
    const a = new L[0][k].constructor(L.reduce((s, m) => s + m[k].length, 0));
    let o = 0;
    for (const m of L) {
      a.set(m[k], o);
      o += m[k].length;
    }
    out[k] = a;
  }
  for (const k of L.some(m => m.idx3) ? ['idx', 'idx2', 'idx3'] : ['idx', 'idx2']) {
    const a = [];
    let o = 0;
    for (const m of L) {
      for (const i of m[k] || m.idx) a.push(i + o);
      o += m.lay.length;
    }
    out[k] = Uint32Array.from(a);
  }
  // whom to ask about each triangle
  out.ats = [];
  out.src = new Uint8Array(out.idx.length / 3);
  if (L.some(m => m.par)) out.par = new Float32Array(out.lay.length * 3);
  let t = 0, v = 0;
  for (const m of L) {
    const base = out.ats.length;
    out.ats.push(...(m.ats || [plain]));
    for (let i = 0; i < m.idx.length / 3; i++) out.src[t++] = base + (m.src ? m.src[i] : 0);
    if (m.par) out.par.set(m.par, v * 3);
    v += m.lay.length;
  }
  if (out.ats.length > 255) throw new Error('Too many parts in one mesh');
  return out;
}
