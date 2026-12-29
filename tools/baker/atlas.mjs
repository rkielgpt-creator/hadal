// Gives meshes one picture of their surface, so that a few triangles can carry what the sculpture has: fine relief, colour, roughness, metal.
//   const { hero, heroMap } = wrap({ hero: make(…) }, { name: 'heroMap', size: 1024 });
// 1 charts   the mesh is cut into pieces that lie nearly flat, along its creases where it can be
// 2 flatten  each piece is laid out as stiff paper would be, in metres
// 3 layout   the pieces are set side by side in the picture, all at one scale
// 4 paint    every point of the picture asks the sculpture what is there (mesh.at)
// The relief is kept as what must be added to the smooth normal of the few triangles, in the pose the body was made in: no tangents, no seams.
import { V, clamp } from './sdf.mjs';
import { jpeg } from './jpeg.mjs';
const { min, max, abs, sqrt, floor, ceil, round } = Math;

// ───── 1 charts
// Triangles are won by the chart whose mean direction they share best, round after round, as in "Variational shape approximation" (2004)
function faces(pos, idx) {
  const T = idx.length / 3, N = new Float64Array(T * 3), A = new Float64Array(T), C = new Float64Array(T * 3), side = new Map(), nb = new Int32Array(T * 3).fill(-1), n = pos.length / 3;
  for (let t = 0; t < T; t++) {
    const [a, b, c] = [idx[t * 3] * 3, idx[t * 3 + 1] * 3, idx[t * 3 + 2] * 3], ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = sqrt(x * x + y * y + z * z);
    A[t] = l / 2;
    N.set(l > 1e-16 ? [x / l, y / l, z / l] : [0, 0, 0], t * 3);
    for (let k = 0; k < 3; k++) C[t * 3 + k] = (pos[a + k] + pos[b + k] + pos[c + k]) / 3;
    for (let k = 0; k < 3; k++) {
      const p = idx[t * 3 + k], q = idx[t * 3 + ((k + 1) % 3)], key = p < q ? p * n + q : q * n + p, was = side.get(key);
      if (was === undefined) side.set(key, t * 3 + k);
      else if (was >= 0) {
        nb[was] = t;
        nb[t * 3 + k] = floor(was / 3);
        side.set(key, -1);
      }
    }
  }
  return { T, N, A, C, nb };
}
class Heap {
  constructor() {
    this.k = [];
    this.v = [];
  }
  put(k, v) {
    let i = this.k.length;
    this.k.push(k);
    this.v.push(v);
    while (i > 0) {
      const u = (i - 1) >> 1;
      if (this.k[u] <= k) break;
      this.k[i] = this.k[u];
      this.v[i] = this.v[u];
      i = u;
    }
    this.k[i] = k;
    this.v[i] = v;
  }
  pop() {
    const top = this.v[0], k = this.k.pop(), v = this.v.pop(), n = this.k.length;
    if (n) {
      let i = 0;
      for (;;) {
        let c = i * 2 + 1;
        if (c >= n) break;
        if (c + 1 < n && this.k[c + 1] < this.k[c]) c++;
        if (this.k[c] >= k) break;
        this.k[i] = this.k[c];
        this.v[i] = this.v[c];
        i = c;
      }
      this.k[i] = k;
      this.v[i] = v;
    }
    return top;
  }
}
// list: the triangles to divide. lean: how far (cosine) one may face from its chart's mean
function grow(F, list, lean, own, kind) {
  const { N, A, C, nb } = F, inside = new Set(list), dot = (t, d) => N[t * 3] * d[0] + N[t * 3 + 1] * d[1] + N[t * 3 + 2] * d[2];
  let P = []; // charts: d mean direction, c middle, r reach
  const cost = (t, from, p) => {
    const dev = 1 - dot(t, p.d);
    if (dev > 1 - lean) return -1;
    const crease = 1 - (N[t * 3] * N[from * 3] + N[t * 3 + 1] * N[from * 3 + 1] + N[t * 3 + 2] * N[from * 3 + 2]), x = C[t * 3] - p.c[0], y = C[t * 3 + 1] - p.c[1], z = C[t * 3 + 2] - p.c[2];
    return dev + crease * 0.8 + (p.r ? (0.18 * (x * x + y * y + z * z)) / (p.r * p.r) : 0) + 1e-6;
  };
  const near = (h, t, c) => {
    for (let k = 0; k < 3; k++) {
      const q = nb[t * 3 + k];
      if (q < 0 || own[q] >= 0 || !inside.has(q) || (kind && kind[q] !== kind[t])) continue;
      const e = cost(q, t, P[c]);
      if (e >= 0) h.put(e, q * 65536 + c);
    }
  };
  const flood = () => {
    const h = new Heap();
    P.forEach((p, c) => (own[p.seed] = c));
    P.forEach((p, c) => near(h, p.seed, c));
    while (h.k.length) {
      const v = h.pop(), t = floor(v / 65536), c = v % 65536;
      if (own[t] >= 0) continue;
      own[t] = c;
      near(h, t, c);
    }
  };
  const fit = () => {
    const S = P.map(() => ({ d: [0, 0, 0], c: [0, 0, 0], a: 0 }));
    for (const t of list) {
      const s = S[own[t]];
      if (!s) continue;
      for (let k = 0; k < 3; k++) {
        s.d[k] += N[t * 3 + k] * A[t];
        s.c[k] += C[t * 3 + k] * A[t];
      }
      s.a += A[t];
    }
    S.forEach((s, c) => {
      const p = P[c];
      if (!s.a) return;
      if (V.len(s.d) > 1e-12) p.d = V.norm(s.d);
      p.c = V.mul(s.c, 1 / s.a);
      p.r = sqrt(s.a) * 1.1 + 1e-6;
      p.best = 1e9;
      p.a = s.a;
    });
    for (const t of list) {
      const p = P[own[t]];
      if (!p) continue;
      const e = 1 - dot(t, p.d) + (0.05 * ((C[t * 3] - p.c[0]) ** 2 + (C[t * 3 + 1] - p.c[1]) ** 2 + (C[t * 3 + 2] - p.c[2]) ** 2)) / (p.r * p.r);
      if (e < p.best) {
        p.best = e;
        p.seed = t;
      }
    }
  };
  const seed = t => ({ seed: t, d: [N[t * 3], N[t * 3 + 1], N[t * 3 + 2]], c: [C[t * 3], C[t * 3 + 1], C[t * 3 + 2]], r: 0 });
  // first charts: one after the other, each as far as it will go
  const big = list.slice().sort((a, b) => A[b] - A[a] || a - b);
  const more = () => {
    let any = 0;
    for (const t of big) {
      if (own[t] >= 0) continue;
      const c = P.length, h = new Heap(), p = seed(t), sum = V.mul(p.d, A[t] + 1e-12);
      P.push(p);
      any++;
      own[t] = c;
      near(h, t, c);
      while (h.k.length) {
        const q = floor(h.pop() / 65536);
        if (own[q] >= 0 || 1 - dot(q, p.d) > 1 - lean) continue;
        own[q] = c;
        for (let k = 0; k < 3; k++) sum[k] += N[q * 3 + k] * A[q];
        p.d = V.norm(sum);
        near(h, q, c);
      }
    }
    return any;
  };
  more();
  for (let i = 0; i < 4; i++) {
    fit();
    P = P.filter(p => p.a);
    for (const t of list) own[t] = -1;
    flood();
    more();
  }
  // small ones join a neighbour that faces much the same way
  const M = P.map(() => ({ d: [0, 0, 0], a: 0, t: [], to: -1 }));
  for (const t of list) {
    const m = M[own[t]];
    for (let k = 0; k < 3; k++) m.d[k] += N[t * 3 + k] * A[t];
    m.a += A[t];
    m.t.push(t);
  }
  const L = V.len, total = M.reduce((s, m) => s + m.a, 0);
  for (const m of M.slice().sort((p, q) => p.a - q.a)) {
    const c = M.indexOf(m);
    if (m.to >= 0 || !m.t.length) continue;
    const touch = new Map();
    let rim = 0;
    for (const t of m.t)
      for (let k = 0; k < 3; k++) {
        const q = nb[t * 3 + k];
        if (q >= 0 && own[q] === c && inside.has(q)) continue;
        const w = sqrt(A[t]);
        rim += w;
        if (q >= 0 && inside.has(q) && !(kind && kind[q] !== kind[t])) touch.set(own[q], (touch.get(own[q]) || 0) + w);
      }
    let best = -1, top = m.a < total * 0.002 ? 0.08 : 0.3;
    for (const [q, w] of touch) {
      const o = M[q];
      if (w / rim <= top) continue;
      const d = V.norm(V.add(m.d, o.d));
      if (m.t.some(t => dot(t, d) < lean * 0.6) || o.t.some(t => dot(t, d) < lean * 0.6)) continue;
      top = w / rim;
      best = q;
    }
    if (best < 0) continue;
    const o = M[best];
    o.d = V.add(o.d, m.d);
    o.a += m.a;
    for (const t of m.t) {
      own[t] = best;
      o.t.push(t);
    }
    m.t = [];
    m.to = best;
  }
  return M.filter(m => m.t.length).map(m => ({ tris: m.t, d: L(m.d) > 1e-12 ? V.norm(m.d) : [0, 1, 0] }));
}

// ───── 2 flatten: as rigid as possible ("A local/global approach to mesh parameterization", 2008), starting from its shadow on a plane
function flatten(pos, idx, chart) {
  const at = new Map(), verts = [], T = chart.tris.length, I = new Int32Array(T * 3);
  chart.tris.forEach((t, i) => {
    for (let k = 0; k < 3; k++) {
      const v = idx[t * 3 + k];
      if (!at.has(v)) {
        at.set(v, verts.length);
        verts.push(v);
      }
      I[i * 3 + k] = at.get(v);
    }
  });
  const n = verts.length, d = chart.d, X = V.norm(V.cross(abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], d)), Y = V.cross(d, X), u = new Float64Array(n * 2);
  verts.forEach((v, i) => {
    u[i * 2] = pos[v * 3] * X[0] + pos[v * 3 + 1] * X[1] + pos[v * 3 + 2] * X[2];
    u[i * 2 + 1] = pos[v * 3] * Y[0] + pos[v * 3 + 1] * Y[1] + pos[v * 3 + 2] * Y[2];
  });
  // each triangle in its own plane, and how stiffly its sides hold (cotangents)
  const x = new Float64Array(T * 6), w = new Float64Array(T * 3), deg = new Float64Array(n);
  for (let t = 0; t < T; t++) {
    const p = [0, 1, 2].map(k => [0, 1, 2].map(a => pos[verts[I[t * 3 + k]] * 3 + a])), a = V.sub(p[1], p[0]), b = V.sub(p[2], p[0]), l = V.len(a) || 1e-9, ex = V.mul(a, 1 / l), h = V.dot(b, ex), v = V.len(V.sub(b, V.mul(ex, h)));
    x.set([0, 0, l, 0, h, v], t * 6);
    for (let k = 0; k < 3; k++) {
      // the side k → k + 1 lies across from corner k + 2
      const o = ((k + 2) % 3) * 2, i = k * 2, j = ((k + 1) % 3) * 2, ax = x[t * 6 + i] - x[t * 6 + o], ay = x[t * 6 + i + 1] - x[t * 6 + o + 1], bx = x[t * 6 + j] - x[t * 6 + o], by = x[t * 6 + j + 1] - x[t * 6 + o + 1];
      w[t * 3 + k] = clamp((ax * bx + ay * by) / (abs(ax * by - ay * bx) + 1e-12), 0.05, 20);
      deg[I[t * 3 + k]] += w[t * 3 + k];
      deg[I[t * 3 + ((k + 1) % 3)]] += w[t * 3 + k];
    }
  }
  const B = new Float64Array(n * 2), r = new Float64Array(n * 2), p = new Float64Array(n * 2), q = new Float64Array(n * 2), keep = u.slice();
  const apply = (v, out) => {
    out.fill(0);
    for (let t = 0; t < T; t++)
      for (let k = 0; k < 3; k++) {
        const i = I[t * 3 + k] * 2, j = I[t * 3 + ((k + 1) % 3)] * 2, W = w[t * 3 + k], a = (v[i] - v[j]) * W, b = (v[i + 1] - v[j + 1]) * W;
        out[i] += a;
        out[i + 1] += b;
        out[j] -= a;
        out[j + 1] -= b;
      }
  };
  for (let it = 0; it < 14; it++) {
    B.fill(0);
    for (let t = 0; t < T; t++) {
      let c = 0, s = 0;
      for (let k = 0; k < 3; k++) {
        const i = I[t * 3 + k] * 2, j = I[t * 3 + ((k + 1) % 3)] * 2, i2 = t * 6 + k * 2, j2 = t * 6 + ((k + 1) % 3) * 2, W = w[t * 3 + k], ux = u[i] - u[j], uy = u[i + 1] - u[j + 1], xx = x[i2] - x[j2], xy = x[i2 + 1] - x[j2 + 1];
        c += W * (ux * xx + uy * xy);
        s += W * (uy * xx - ux * xy);
      }
      const l = Math.hypot(c, s) || 1;
      c /= l;
      s /= l;
      for (let k = 0; k < 3; k++) {
        const i = I[t * 3 + k] * 2, j = I[t * 3 + ((k + 1) % 3)] * 2, i2 = t * 6 + k * 2, j2 = t * 6 + ((k + 1) % 3) * 2, W = w[t * 3 + k], xx = x[i2] - x[j2], xy = x[i2 + 1] - x[j2 + 1], a = W * (c * xx - s * xy), b = W * (s * xx + c * xy);
        B[i] += a;
        B[i + 1] += b;
        B[j] -= a;
        B[j + 1] -= b;
      }
    }
    // conjugate gradients from where it was
    apply(u, r);
    let rz = 0;
    for (let i = 0; i < n * 2; i++) {
      r[i] = B[i] - r[i];
      p[i] = r[i] / (deg[i >> 1] || 1);
      rz += r[i] * p[i];
    }
    const stop = rz * 1e-6;
    for (let k = 0; k < 40 && rz > stop && rz > 1e-24; k++) {
      apply(p, q);
      let pq = 0;
      for (let i = 0; i < n * 2; i++) pq += p[i] * q[i];
      if (!(pq > 0)) break;
      const a = rz / pq;
      let z = 0;
      for (let i = 0; i < n * 2; i++) {
        u[i] += a * p[i];
        r[i] -= a * q[i];
        z += (r[i] * r[i]) / (deg[i >> 1] || 1);
      }
      const b = z / rz;
      rz = z;
      for (let i = 0; i < n * 2; i++) p[i] = r[i] / (deg[i >> 1] || 1) + b * p[i];
    }
  }
  const area = (v, t) => {
    const a = I[t * 3] * 2, b = I[t * 3 + 1] * 2, c = I[t * 3 + 2] * 2;
    return ((v[b] - v[a]) * (v[c + 1] - v[a + 1]) - (v[b + 1] - v[a + 1]) * (v[c] - v[a])) / 2;
  };
  let folded = 0, flat = 0, true_ = 0;
  for (let t = 0; t < T; t++) {
    if (!(area(u, t) > 0)) folded++;
    flat += abs(area(u, t));
    true_ += abs(x[t * 6 + 2] * x[t * 6 + 5]) / 2;
  }
  if (folded || !Number.isFinite(flat)) u.set(keep); // the shadow never folds
  // the narrowest box that holds it, standing up
  let best = null;
  for (let a = 0; a < 24; a++) {
    const c = Math.cos((a * Math.PI) / 48), s = Math.sin((a * Math.PI) / 48);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let i = 0; i < n; i++) {
      const X = u[i * 2] * c - u[i * 2 + 1] * s, Y = u[i * 2] * s + u[i * 2 + 1] * c;
      x0 = min(x0, X);
      x1 = max(x1, X);
      y0 = min(y0, Y);
      y1 = max(y1, Y);
    }
    const A = (x1 - x0) * (y1 - y0);
    if (!best || A < best.A * 0.999) best = { A, c, s, x0, y0, x1, y1 };
  }
  const uv = new Float64Array(n * 2), tall = best.y1 - best.y0 >= best.x1 - best.x0;
  for (let i = 0; i < n; i++) {
    const X = u[i * 2] * best.c - u[i * 2 + 1] * best.s - best.x0, Y = u[i * 2] * best.s + u[i * 2 + 1] * best.c - best.y0;
    uv[i * 2] = tall ? X : best.y1 - best.y0 - Y;
    uv[i * 2 + 1] = tall ? Y : X;
  }
  const w_ = best.x1 - best.x0, h_ = best.y1 - best.y0;
  return { tris: chart.tris, verts, I, uv, w: tall ? w_ : h_, h: tall ? h_ : w_, flat, stretch: true_ > 0 ? flat / true_ : 1, bad: folded > 0 };
}
// which points of a grid of `s` points a metre the chart covers; hit(texel x, y, triangle, a, b, c) for each, its three shares. slack in texels past the rim
function trace(c, s, pad, W, H, hit, slack = 0) {
  for (let t = 0; t < c.I.length / 3; t++) {
    const p = [0, 1, 2].map(k => [c.uv[c.I[t * 3 + k] * 2] * s + pad, c.uv[c.I[t * 3 + k] * 2 + 1] * s + pad]), D = (p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[1][1] - p[0][1]) * (p[2][0] - p[0][0]);
    if (!(abs(D) > 1e-9)) continue;
    const x0 = max(0, floor(min(p[0][0], p[1][0], p[2][0]) - 0.5 - slack)), x1 = min(W - 1, ceil(max(p[0][0], p[1][0], p[2][0]) - 0.5 + slack)), y0 = max(0, floor(min(p[0][1], p[1][1], p[2][1]) - 0.5 - slack)), y1 = min(H - 1, ceil(max(p[0][1], p[1][1], p[2][1]) - 0.5 + slack));
    const L = [Math.hypot(p[2][0] - p[1][0], p[2][1] - p[1][1]), Math.hypot(p[0][0] - p[2][0], p[0][1] - p[2][1]), Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1])].map(l => (l / abs(D)) * slack);
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const X = x + 0.5, Y = y + 0.5, a = ((p[1][0] - X) * (p[2][1] - Y) - (p[1][1] - Y) * (p[2][0] - X)) / D, b = ((p[2][0] - X) * (p[0][1] - Y) - (p[2][1] - Y) * (p[0][0] - X)) / D, e = 1 - a - b;
        if (a >= -1e-9 - L[0] && b >= -1e-9 - L[1] && e >= -1e-9 - L[2]) hit(x, y, t, a, b, e);
      }
  }
}
// does it lie over itself anywhere?
function overlaps(c) {
  const s = min(400, 220 / max(c.w, c.h, 1e-6)), W = ceil(c.w * s) + 2, H = ceil(c.h * s) + 2, own = new Int32Array(W * H).fill(-1);
  let twice = 0, all = 0;
  trace(c, s, 1, W, H, (x, y, t, a, b, e) => {
    if (min(a, b, e) < 0.02) return;
    const i = y * W + x;
    if (own[i] >= 0) twice++;
    else {
      own[i] = t;
      all++;
    }
  });
  return twice > max(3, all * 0.004);
}
// kind: triangles of different kinds never share a chart (optional, one number each)
export function charts(mesh, o = {}) {
  const { pos, idx } = mesh, F = faces(pos, idx), own = new Int32Array(F.T).fill(-1), out = [], lean = o.lean === undefined ? 0.26 : o.lean;
  const go = (list, lean, deep) => {
    for (const t of list) own[t] = -1;
    const L = grow(F, list, lean, own, o.kind);
    for (const c of L) {
      const f = flatten(pos, idx, c);
      if (deep < 4 && c.tris.length > 3 && (f.bad || overlaps(f) || f.stretch < 0.7 || f.stretch > 1.5)) go(c.tris, min(0.93, lean + (1 - lean) * 0.4), deep + 1);
      else out.push(f);
    }
  };
  go(Array.from({ length: F.T }, (_, i) => i), lean, 0);
  return out;
}

// ───── 3 layout: the largest first, each into the lowest gap that will take it. Everything in cells of two texels
const CELL = 2, box = v => ceil(v / CELL - 1e-9) * CELL; // sheets are whole cells, so that a quarter turn lands exactly
function mask(c, s, pad) {
  const W = box(c.w * s + 2 * pad), H = box(c.h * s + 2 * pad), a = new Uint8Array(W * H);
  trace(c, s, pad, W, H, (x, y) => (a[y * W + x] = 1), 0.75);
  const w = W / CELL, h = H / CELL, near = pad / 2 + 0.5, m = new Uint8Array(w * h);
  // a cell is taken if the chart comes within half of `pad`: two neighbours keep `pad` texels between them
  const cols = new Uint8Array(W * H);
  for (let y = 0; y < H; y++)
    for (let x = 0, last = -1e9, q = floor(near); x < W + q; x++) {
      if (x < W && a[y * W + x]) last = x;
      if (x >= q && last >= x - 2 * q) cols[y * W + x - q] = 1;
    }
  for (let x = 0; x < W; x++)
    for (let y = 0, last = -1e9, q = floor(near); y < H + q; y++) {
      if (y < H && cols[y * W + x]) last = y;
      if (y >= q && last >= y - 2 * q) m[(((y - q) / CELL) | 0) * w + ((x / CELL) | 0)] = 1;
    }
  return { w, h, m };
}
// the same cells after r quarter turns, as runs: [row, from, to], the widest first, for they are the likeliest to be in the way
function runs(k, r) {
  const { w, h, m } = k, W = r & 1 ? h : w, H = r & 1 ? w : h, at = r === 0 ? (x, y) => m[y * w + x] : r === 1 ? (x, y) => m[(h - 1 - x) * w + y] : r === 2 ? (x, y) => m[(h - 1 - y) * w + w - 1 - x] : (x, y) => m[x * w + w - 1 - y], R = [];
  for (let y = 0; y < H; y++)
    for (let x = 0, a = -1; x <= W; x++) {
      const on = x < W && at(x, y);
      if (on && a < 0) a = x;
      else if (!on && a >= 0) {
        R.push([y, a, x]);
        a = -1;
      }
    }
  return { W, H, R: R.sort((p, q) => q[2] - q[1] - (p[2] - p[1])) };
}
function tight(L, size, s, pad) {
  // for every cell: the next one to the right that is taken, and the next that is free
  const G = floor(size / CELL), S = G + 1, taken = new Uint8Array(G * G), full = new Uint16Array(S * G).fill(G), free = new Uint16Array(S * G), place = [], low = [];
  for (let i = 0; i < S * G; i++) free[i] = i % S;
  for (const c of L) {
    const base = mask(c, s, pad);
    let best = null;
    for (let r = 0; r < 4; r++) {
      const k = runs(base, r), { W, H, R } = k;
      if (W > G || H > G) continue;
      const lim = best ? min(G - H, best.y + best.k.H - H - 1) : G - H;
      // where a smaller one found no room lower down, this one need not look
      let y = 0;
      for (const [w, h, q] of low) if (w <= W && h <= H && q > y) y = q;
      search: for (; y <= lim; y++)
        for (let x = 0; x <= G - W; ) {
          let go = 0;
          for (const [j, a, b] of R) {
            const o = (y + j) * S, f = full[o + x + a];
            if (f < x + b) {
              go = free[o + f] - a;
              break;
            }
          }
          if (!go) {
            best = { x, y, r, k };
            break search;
          }
          x = go;
        }
    }
    if (!best) return null;
    const { x, y, k } = best;
    for (const [j, a, b] of k.R) taken.fill(1, (y + j) * G + x + a, (y + j) * G + x + b);
    for (let j = 0; j < k.H; j++)
      for (let i = G - 1, o = (y + j) * S, q = (y + j) * G; i >= 0; i--) {
        full[o + i] = taken[q + i] ? i : full[o + i + 1];
        free[o + i] = taken[q + i] ? free[o + i + 1] : i;
      }
    if (best.y > 2) low.push([min(k.W, k.H), max(k.W, k.H), best.y - 2]);
    place.push({ x: x * CELL, y: y * CELL, r: best.r });
  }
  return place;
}
// L: charts, each with its own `fine` (1 as fine as the rest, 2 twice as fine). → texels a metre, and where each goes
export function layout(L, size, pad = 3, scale = 0) {
  const order = L.map((_, i) => i), dim = c => max(c.w, c.h) * c.fine;
  order.sort((a, b) => dim(L[b]) - dim(L[a]) || a - b);
  const Q = order.map(i => ({ ...L[i], uv: L[i].uv.map(v => v * L[i].fine), w: L[i].w * L[i].fine, h: L[i].h * L[i].fine, flat: L[i].flat * L[i].fine ** 2 }));
  // the scale goes in steps, so that a small change in one piece does not move all the others
  const step = 1.025, at = k => step ** k;
  let lo = null;
  const go = k => {
    const p = tight(Q, size, at(k), pad);
    if (p) lo = { s: at(k), p };
    return p;
  };
  if (scale) {
    const p = tight(Q, size, scale, pad);
    if (p) lo = { s: scale, p };
  }
  if (!lo) {
    // begin where the pieces and the gaps round them would fill four fifths of it, then feel for the limit
    const fills = s => Q.reduce((a, c) => a + c.flat * s * s + (c.w + c.h) * 1.6 * s * (pad / 2 + 1) + 30, 0) > size * size * 0.8;
    let k = 0;
    while (fills(at(k)) && k > -400) k--;
    while (!fills(at(k)) && k < 1200) k++;
    if (go(k)) while (go(++k));
    else while (k > -400 && !go(--k));
    if (!lo) throw new Error('The pieces do not fit in a picture of ' + size);
  }
  const out = [];
  order.forEach((i, k) => (out[i] = lo.p[k]));
  return { scale: lo.s, place: out };
}

// ───── 4 paint
// One chart on its own sheet: 8 numbers a texel (relief x y z, rough, r g b, metal), and how it was covered: 2 asked, 1 filled in at the rim
export function paint(mesh, c, scale, pad, sum) {
  const s = scale * c.fine, W = box(c.w * s + 2 * pad), H = box(c.h * s + 2 * pad), val = new Float32Array(W * H * 8), got = new Uint8Array(W * H), who = new Int32Array(W * H).fill(-1), far = new Float32Array(W * H).fill(9), share = new Float32Array(W * H * 3);
  trace(c, s, pad, W, H, (x, y, t, a, b, e) => {
    const i = y * W + x, out = -min(a, b, e, 0);
    if (out < far[i]) {
      far[i] = out;
      who[i] = t;
      share.set([a, b, e], i * 3);
    }
  }, 1.2);
  const { pos, nrm, src, ats } = mesh, t = {};
  for (let i = 0; i < W * H; i++) {
    const f = who[i];
    if (f < 0) continue;
    let a = max(0, share[i * 3]), b = max(0, share[i * 3 + 1]), e = max(0, share[i * 3 + 2]);
    const l = a + b + e, v = [0, 1, 2].map(k => c.verts[c.I[f * 3 + k]]), k = [(a /= l), (b /= l), (e /= l)], p = [0, 0, 0], n = [0, 0, 0];
    for (let q = 0; q < 3; q++)
      for (let z = 0; z < 3; z++) {
        p[z] += pos[v[q] * 3 + z] * k[q];
        n[z] += nrm[v[q] * 3 + z] * k[q];
      }
    const N = V.norm(n), at = ats[src ? src[c.tris[f]] : 0];
    at(p, N, t, 1 / s, v, k, mesh);
    const o = i * 8;
    val[o] = t.n[0] - N[0];
    val[o + 1] = t.n[1] - N[1];
    val[o + 2] = t.n[2] - N[2];
    val[o + 3] = clamp(t.rough, 0.03, 1);
    val[o + 4] = clamp(t.c[0]);
    val[o + 5] = clamp(t.c[1]);
    val[o + 6] = clamp(t.c[2]);
    val[o + 7] = clamp(t.metal);
    got[i] = 2;
    if (sum && far[i] <= 0)
      for (let q = 0; q < 3; q++) {
        const g = v[q] * 6, w = k[q] * k[q];
        sum[g] += val[o + 4] ** 2 * w;
        sum[g + 1] += val[o + 5] ** 2 * w;
        sum[g + 2] += val[o + 6] ** 2 * w;
        sum[g + 3] += val[o + 3] * w;
        sum[g + 4] += val[o + 7] * w;
        sum[g + 5] += w;
      }
  }
  return { W, H, val, got };
}
// an empty texel takes the mean of its neighbours, ring after ring, then whole regions from ever coarser copies
function fill(val, got, S, n) {
  for (let k = 0; k < 6; k++) {
    const add = [];
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (got[i]) continue;
        let c = 0, m = null;
        for (let b = -1; b < 2; b++)
          for (let a = -1; a < 2; a++) {
            const X = x + a, Y = y + b, j = Y * S + X;
            if (X < 0 || Y < 0 || X >= S || Y >= S || !got[j]) continue;
            c++;
            m = m || new Float32Array(n);
            for (let q = 0; q < n; q++) m[q] += val[j * n + q];
          }
        if (c) add.push([i, m.map(v => v / c)]);
      }
    if (!add.length) return;
    for (const [i, m] of add) {
      got[i] = 1;
      val.set(m, i * n);
    }
  }
  if (S < 2) return;
  const h = S >> 1, v2 = new Float32Array(h * h * n), g2 = new Uint8Array(h * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < h; x++) {
      let c = 0;
      const o = (y * h + x) * n;
      for (const j of [y * 2 * S + x * 2, y * 2 * S + x * 2 + 1, (y * 2 + 1) * S + x * 2, (y * 2 + 1) * S + x * 2 + 1]) {
        if (!got[j]) continue;
        c++;
        for (let q = 0; q < n; q++) v2[o + q] += val[j * n + q];
      }
      if (!c) continue;
      g2[y * h + x] = 1;
      for (let q = 0; q < n; q++) v2[o + q] /= c;
    }
  fill(v2, g2, h, n);
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const i = y * S + x, j = (min(h - 1, y >> 1) * h + min(h - 1, x >> 1)) * n;
      if (!got[i]) for (let q = 0; q < n; q++) val[i * n + q] = v2[j + q];
    }
}
// sheets: [{ W, H, val, got }] and their places → the whole picture
export function compose(sheets, place, size) {
  const val = new Float32Array(size * size * 8), got = new Uint8Array(size * size);
  let used = 0;
  sheets.forEach((c, i) => {
    const { x: X, y: Y, r } = place[i], { W, H } = c;
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const g = c.got[y * W + x];
        if (!g) continue;
        const [a, b] = spin(x, y, W - 1, H - 1, r), o = (Y + b) * size + X + a;
        if (X + a >= size || Y + b >= size || got[o] >= g) continue;
        if (!got[o]) used++;
        got[o] = g;
        for (let k = 0; k < 8; k++) val[o * 8 + k] = c.val[(y * W + x) * 8 + k];
      }
  });
  fill(val, got, size, 8);
  return { val, used: used / (size * size) };
}
// a point of a sheet w × h after r quarter turns
const spin = (x, y, w, h, r) => (r === 1 ? [h - y, x] : r === 2 ? [w - x, h - y] : r === 3 ? [y, w - x] : [x, y]);

// what goes into the pack: three images, as src/core/picture.js unpacks them. Relief lies about grey: 128 is nothing, 127 steps are a whole normal
export function encode(val, size, q = {}) {
  const N = size * size, n = new Uint8Array(N * 3), c = new Uint8Array(N * 3), m = new Uint8Array(N * 2), b = v => clamp(round(v * 255), 0, 255);
  for (let i = 0; i < N; i++) {
    for (let k = 0; k < 3; k++) {
      n[i * 3 + k] = clamp(round(val[i * 8 + k] * 127 + 128), 1, 255);
      c[i * 3 + k] = b(val[i * 8 + 4 + k]);
    }
    const y = floor(i / size), x = i % size;
    m[y * size * 2 + x] = b(val[i * 8 + 3]);
    m[y * size * 2 + size + x] = b(val[i * 8 + 7]);
  }
  return [jpeg(size, size, n, { q: q.relief || 90 }), jpeg(size, size, c, { q: q.colour || 88, half: true }), jpeg(size * 2, size, m, { q: q.matter || 82, n: 1 })];
}

// ───── all of it. meshes: { name: mesh from make, sheet, join or old }. o: name of the picture, size, pad (texels round each piece), lean,
// fine(p, n, mesh name) → how much finer than the rest a place should be drawn (1), draft: true for a quick look at half the size.
// scale: points a metre, if that much fits. fit: the smallest picture that holds it at that scale, up to size
export function wrap(meshes, o = {}) {
  const t0 = Date.now(), most = o.draft ? (o.size || 1024) / 2 : o.size || 1024, pad = o.pad || 3, names = Object.keys(meshes), all = [];
  for (const k of names) {
    const m = meshes[k], L = charts(m, o);
    for (const c of L) {
      let f = 0, a = 0;
      if (o.fine)
        for (const t of c.tris) {
          const v = [0, 1, 2].map(i => m.idx[t * 3 + i]), p = [0, 1, 2].map(x => (m.pos[v[0] * 3 + x] + m.pos[v[1] * 3 + x] + m.pos[v[2] * 3 + x]) / 3);
          f += o.fine(p, [0, 1, 2].map(x => m.nrm[v[0] * 3 + x]), k);
          a++;
        }
      c.fine = a ? f / a : 1;
      c.of = k;
      all.push(c);
    }
  }
  let size = most;
  if (o.fit) for (size = 256; size < most && all.reduce((a, c) => a + (c.w * c.fine * o.scale + pad * 2) * (c.h * c.fine * o.scale + pad * 2), 0) > size * size * 0.62; ) size *= 2;
  const t1 = Date.now(), { scale, place } = layout(all, size, pad, o.scale), t2 = Date.now(), sums = Object.fromEntries(names.map(k => [k, new Float64Array(meshes[k].lay.length * 6)]));
  const sheets = all.map(c => paint(meshes[c.of], c, scale, pad, sums[c.of])), t3 = Date.now(), { val, used } = compose(sheets, place, size);
  const out = {};
  for (const k of names) out[k] = split(meshes[k], all.map((c, i) => [c, place[i], sheets[i]]).filter(([c]) => c.of === k), size, scale, pad, sums[k], o.name);
  const jpg = encode(val, size, o.q);
  if (o.log !== false) console.log(`  ${o.name}: ${size}², ${all.length} pieces, ${(1000 / scale).toFixed(2)} mm a texel, ${(used * 100).toFixed(0)}% used, ${(jpg.reduce((s, b) => s + b.length, 0) / 1e6).toFixed(2)} MB, ${((t1 - t0) / 1000).toFixed(1)} + ${((t2 - t1) / 1000).toFixed(1)} + ${((t3 - t2) / 1000).toFixed(1)} + ${((Date.now() - t3) / 1000).toFixed(1)} s`);
  out[o.name] = { size, jpg };
  return out;
}
// the mesh again, a vertex for every chart it belongs to, with its place in the picture; its own colours become the mean of what lies round it
export function split(m, L, size, scale, pad, sum, map) {
  const from = [], uv = [], first = new Int32Array(m.lay.length).fill(-1), idx = new Uint32Array(m.idx.length);
  for (const [c, { x, y, r }, { W, H }] of L) {
    const s = scale * c.fine, base = from.length;
    c.verts.forEach((v, i) => {
      const [a, b] = spin(c.uv[i * 2] * s + pad, c.uv[i * 2 + 1] * s + pad, W, H, r);
      from.push(v);
      uv.push((x + a) / size, (y + b) / size);
      if (first[v] < 0) first[v] = base + i;
    });
    c.tris.forEach((t, i) => {
      for (let k = 0; k < 3; k++) idx[t * 3 + k] = base + c.I[i * 3 + k];
    });
  }
  const out = { idx, uv: Float32Array.from(uv), map };
  for (const [k, w] of Object.entries({ pos: 3, nrm: 3, col: 4, mat: 4, lay: 1, scl: 1, bi: 4, bw: 4 })) {
    if (!m[k]) continue;
    out[k] = new m[k].constructor(from.length * w);
    from.forEach((v, i) => {
      for (let c = 0; c < w; c++) out[k][i * w + c] = m[k][v * w + c];
    });
  }
  if (sum)
    from.forEach((v, i) => {
      const w = sum[v * 6 + 5];
      if (!(w > 1e-6)) return;
      for (let c = 0; c < 3; c++) out.col[i * 4 + c] = sqrt(sum[v * 6 + c] / w);
      out.col[i * 4 + 3] = sum[v * 6 + 3] / w;
      out.mat[i * 4 + 1] = sum[v * 6 + 4] / w;
    });
  if (m.idx2) out.idx2 = Uint32Array.from(m.idx2, v => first[v]);
  return out;
}
