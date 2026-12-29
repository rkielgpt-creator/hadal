// ───────────────────────── the ground in squares, each with two versions for the distance ─────────────────────────
// A node's ground is one mesh of up to forty thousand triangles. Here its triangles are sorted into squares, so that only those in sight are drawn, and every
// square gets two lighter lists. The vertices on the edge of a square never move, so squares of any two versions meet without a crack. It runs where the
// ground is made (the worker), works on any mesh that has one height a point, and gives the same result every time.
//   d.ix     the fine list by squares, then all light ones; d.k counts the fine part alone, so whoever draws the mesh plainly notices nothing
//   d.patch  twelve numbers a square: its middle, half its size, then begin and length of its fine, middle and far list
const PATCH = { side: 10, few: 6000, off: [0.026, 0.11], hue: 0.09 };
function* patchwork(d) {
  const T = d.k / 3;
  if (T * 3 < PATCH.few || d.patch) return d;
  const s = d.st >> 1, u = new Uint16Array(d.ab), c8 = new Uint8Array(d.ab), q = d.ext / 65535, ix = d.ix, S = PATCH.side / q, // in the mesh's own steps
    W = Math.floor(65535 / S) + 1, home = new Uint32Array(T), size = new Uint32Array(W * W + 1);
  for (let t = 0; t < T; t++) {
    const a = ix[t * 3] * s, b = ix[t * 3 + 1] * s, c = ix[t * 3 + 2] * s,
      h = Math.floor((u[a] + u[b] + u[c]) / 3 / S) + W * Math.floor((u[a + 2] + u[b + 2] + u[c + 2]) / 3 / S);
    home[t] = h;
    size[h + 1]++;
  }
  for (let i = 0; i < W * W; i++) size[i + 1] += size[i];
  const at = size.slice(0, W * W), by = new Uint32Array(T);
  for (let t = 0; t < T; t++) by[at[home[t]]++] = t;
  yield;
  const fine = new ix.constructor(d.k), light = [], P = [], own = new Int32Array(d.n).fill(-1);
  let lit = 0;
  for (let h = 0; h < W * W; h++) {
    const from = size[h], n = size[h + 1] - from;
    if (!n) continue;
    // the square by itself: its vertices numbered anew
    const L = [], tri = new Int32Array(n * 3), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < n * 3; i++) {
      const v = ix[by[from + ((i / 3) | 0)] * 3 + (i % 3)];
      fine[from * 3 + i] = v;
      if (own[v] < 0) (own[v] = L.length), L.push(v);
      tri[i] = own[v];
    }
    for (const v of L) {
      own[v] = -1;
      for (let a = 0; a < 3; a++) (lo[a] = Math.min(lo[a], u[v * s + a])), (hi[a] = Math.max(hi[a], u[v * s + a]));
    }
    const row = [0, 0, 0, 0, 0, 0, from * 3, n * 3, 0, 0, 0, 0];
    for (let a = 0; a < 3; a++) (row[a] = d.lo[a] + ((lo[a] + hi[a]) / 2) * q), (row[a + 3] = ((hi[a] - lo[a]) / 2) * q);
    const two = lessGround(L, tri, u, c8, s, d.st, q);
    two.forEach((l, i) => {
      row[8 + i * 2] = d.k + lit;
      row[9 + i * 2] = l.length;
      lit += l.length;
      light.push(l);
    });
    P.push(...row);
    if (P.length % 96 === 0) yield;
  }
  const all = new ix.constructor(d.k + lit);
  all.set(fine);
  let o = d.k;
  for (const l of light) all.set(l, o), (o += l.length);
  d.ix = all;
  d.patch = Float32Array.from(P);
  return d;
}
// Vertices leave one by one into a neighbour, wherever the ground then lies no farther off than it may (PATCH.off, metres) and looks alike. L: their numbers in
// the mesh, tri: three of L's places a triangle → two lists of the mesh's numbers, the second made from the first
function lessGround(L, tri, u, c8, s, st, q) {
  const n = L.length, T = tri.length / 3, x = new Float64Array(n), y = new Float64Array(n), z = new Float64Array(n), Q = new Float64Array(n * 11), dead = new Uint8Array(T),
    F = Array.from({ length: n }, () => []), stay = new Uint8Array(n), out = [];
  for (let i = 0; i < n; i++) (x[i] = u[L[i] * s] * q), (y[i] = u[L[i] * s + 1] * q), (z[i] = u[L[i] * s + 2] * q);
  for (let t = 0; t < T; t++) {
    const a = tri[t * 3], b = tri[t * 3 + 1], c = tri[t * 3 + 2], ux = x[b] - x[a], uy = y[b] - y[a], uz = z[b] - z[a], vx = x[c] - x[a], vy = y[c] - y[a], vz = z[c] - z[a];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1e-9;
    nx /= l;
    ny /= l;
    nz /= l;
    const e = -(nx * x[a] + ny * y[a] + nz * z[a]);
    for (let k = 0; k < 3; k++) {
      const v = tri[t * 3 + k], o = v * 11;
      F[v].push(t);
      Q[o] += l * nx * nx;
      Q[o + 1] += l * nx * ny;
      Q[o + 2] += l * nx * nz;
      Q[o + 3] += l * nx * e;
      Q[o + 4] += l * ny * ny;
      Q[o + 5] += l * ny * nz;
      Q[o + 6] += l * ny * e;
      Q[o + 7] += l * nz * nz;
      Q[o + 8] += l * nz * e;
      Q[o + 9] += l * e * e;
      Q[o + 10] += l;
    }
  }
  // the edge stays: round a vertex inside, every neighbour is met twice
  const met = new Uint8Array(n);
  for (let v = 0; v < n; v++) {
    for (const t of F[v]) for (let k = 0; k < 3; k++) met[tri[t * 3 + k]]++;
    for (const t of F[v])
      for (let k = 0; k < 3; k++) {
        const w = tri[t * 3 + k];
        if (w !== v && met[w] !== 2) stay[v] = 1;
      }
    for (const t of F[v]) for (let k = 0; k < 3; k++) met[tri[t * 3 + k]] = 0;
  }
  const flat = (a, b, c) => (z[b] - z[a]) * (x[c] - x[a]) - (x[b] - x[a]) * (z[c] - z[a]);
  const cost = (v, w) => {
    const o = v * 11, X = x[w], Y = y[w], Z = z[w], a = L[v] * st + 12, b = L[w] * st + 12;
    let h = 0;
    for (let k = 0; k < 6; k++) {
      const e = k === 3 ? 0 : c8[a + k] - c8[b + k];
      h += e * e;
    }
    const e = Q[o] * X * X + 2 * Q[o + 1] * X * Y + 2 * Q[o + 2] * X * Z + 2 * Q[o + 3] * X + Q[o + 4] * Y * Y + 2 * Q[o + 5] * Y * Z + 2 * Q[o + 6] * Y + Q[o + 7] * Z * Z + 2 * Q[o + 8] * Z + Q[o + 9];
    return Math.max(0, e) / Q[o + 10] + (h / 65025) * PATCH.hue * PATCH.hue;
  };
  for (const off of PATCH.off) {
    const most = off * off;
    let todo = [];
    for (let v = 0; v < n; v++) if (!stay[v] && F[v].length) todo.push(v);
    for (let round = 0; round < 9 && todo.length; round++) {
      const hot = new Uint8Array(n), next = [];
      for (const v of todo) {
        if (!F[v].length) continue;
        if (hot[v]) {
          next.push(v);
          continue;
        }
        let best = -1, c = most;
        for (const t of F[v])
          for (let k = 0; k < 3; k++) {
            const w = tri[t * 3 + k];
            if (w === v) continue;
            const e = cost(v, w);
            if (e >= c) continue;
            let ok = true;
            for (const r of F[v]) {
              const i = tri[r * 3], j = tri[r * 3 + 1], m = tri[r * 3 + 2];
              if (i === w || j === w || m === w) continue;
              const A = i === v ? w : i, B = j === v ? w : j, C = m === v ? w : m, was = flat(i, j, m), now = flat(A, B, C);
              // it may not turn over, nor become a splinter
              if (was * now <= 0 || Math.abs(now) < 0.04 * ((x[A] - x[B]) ** 2 + (z[A] - z[B]) ** 2 + (x[B] - x[C]) ** 2 + (z[B] - z[C]) ** 2)) {
                ok = false;
                break;
              }
            }
            if (ok) (best = w), (c = e);
          }
        if (best < 0) continue;
        for (let k = 0; k < 11; k++) Q[best * 11 + k] += Q[v * 11 + k];
        for (const t of F[v]) {
          let gone = false;
          for (let k = 0; k < 3; k++) if (tri[t * 3 + k] === best) gone = true;
          for (let k = 0; k < 3; k++) {
            const w = tri[t * 3 + k];
            if (w !== v && !hot[w]) (hot[w] = 1), !stay[w] && next.push(w);
          }
          if (gone) {
            dead[t] = 1;
            for (let k = 0; k < 3; k++) if (tri[t * 3 + k] !== v) F[tri[t * 3 + k]] = F[tri[t * 3 + k]].filter(r => r !== t);
          } else {
            for (let k = 0; k < 3; k++) if (tri[t * 3 + k] === v) tri[t * 3 + k] = best;
            F[best].push(t);
          }
        }
        F[v] = [];
      }
      todo = [...new Set(next)];
    }
    const l = [];
    for (let t = 0; t < T; t++) if (!dead[t]) l.push(L[tri[t * 3]], L[tri[t * 3 + 1]], L[tri[t * 3 + 2]]);
    out.push(l);
  }
  return out;
}
