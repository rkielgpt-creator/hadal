// reduce() of far.mjs for bodies that are seen from close by: with { weld: 1 } vertices that lie on one another stay together. It lives in a file of its own because
// every model that imports far.mjs is baked anew when a letter in it changes.
import { V } from './sdf.mjs';
import { seen } from './far.mjs';
const { max, abs, hypot, floor } = Math;

// A heap of numbered things, the cheapest on top
class Heap {
  constructor() {
    this.cost = [];
    this.what = [];
  }
  put(c, w) {
    const { cost, what } = this;
    let i = cost.length;
    while (i > 0) {
      const u = (i - 1) >> 1;
      if (cost[u] <= c) break;
      cost[i] = cost[u];
      what[i] = what[u];
      i = u;
    }
    cost[i] = c;
    what[i] = w;
  }
  take() {
    const { cost, what } = this, top = what[0], c = cost.pop(), w = what.pop(), n = cost.length;
    this.last = n ? cost[0] : c;
    if (n) {
      let i = 0;
      for (;;) {
        let k = i * 2 + 1;
        if (k >= n) break;
        if (k + 1 < n && cost[k + 1] < cost[k]) k++;
        if (cost[k] >= c) break;
        cost[i] = cost[k];
        what[i] = what[k];
        i = k;
      }
      cost[i] = c;
      what[i] = w;
    }
    return top;
  }
}

// What a difference of everything (black against white, dark against glowing, facing away) is worth, as metres the surface would have to move to look as wrong from
// twenty metres; and what a square metre of lost surface costs
const WORTH = { paint: 0.3, glow: 0.5, face: 0.05, stuff: 0.12, hold: 0.025 };

// The vertices leave one by one, each into one of its neighbours, the least missed first → the triangles that are left.
// Every vertex remembers the planes it stood for, and for everything painted on it the slope that it had there (Hoppe, New quadric metric, 1999)
export function reduce(m, goal, o = {}) {
  const w = { ...WORTH, ...o }, { pos, nrm, col, mat, lay } = m, n = lay.length, tri = Uint32Array.from(m.idx), T = tri.length / 3;
  // what it is made of: one more thing painted on it for each of the four commonest stuffs
  const use = new Map();
  for (const v of tri) use.set(lay[v] & 63, (use.get(lay[v] & 63) || 0) + 1);
  const stuffs = [...use].sort((a, b) => b[1] - a[1]).slice(0, 4).map(s => s[0]), lit = [...tri].some(v => mat[v * 4 + 2] > 0.02);
  const K = 6 + (lit ? 1 : 0) + (stuffs.length > 1 ? stuffs.length : 0), A = new Float64Array(n * K), S = 11 + K * 4, Q = new Float64Array(n * S);
  for (let v = 0; v < n; v++) {
    let k = v * K;
    for (let c = 0; c < 3; c++) A[k++] = col[v * 4 + c] * w.paint;
    for (let c = 0; c < 3; c++) A[k++] = nrm[v * 3 + c] * w.face;
    if (lit) A[k++] = mat[v * 4 + 2] * w.glow;
    if (stuffs.length > 1) for (const s of stuffs) A[k++] = (lay[v] & 63) === s ? w.stuff : 0;
  }
  // weld: vertices that lie on one another (a seam of the picture, a hard edge) go together or not at all, so that no crack opens between them
  const twins = new Array(n);
  if (w.weld) {
    const at = new Map();
    for (const v of new Set(tri)) {
      const k = pos[v * 3] + ',' + pos[v * 3 + 1] + ',' + pos[v * 3 + 2], l = at.get(k);
      l ? l.push(v) : at.set(k, [v]);
    }
    for (const l of at.values()) if (l.length > 1) for (const v of l) twins[v] = l;
  }
  const dead = new Uint8Array(T), gone = new Uint8Array(n), F = Array.from({ length: n }, () => []), one = new Float64Array(S), edges = new Map();
  const put = (x, y, z, d, k) => {
    one[0] += k * x * x;
    one[1] += k * x * y;
    one[2] += k * x * z;
    one[3] += k * x * d;
    one[4] += k * y * y;
    one[5] += k * y * z;
    one[6] += k * y * d;
    one[7] += k * z * z;
    one[8] += k * z * d;
    one[9] += k * d * d;
  };
  const give = v => {
    for (let k = 0; k < S; k++) Q[v * S + k] += one[k];
  };
  const steep = 1 / 0.01; // nothing changes faster than from one end to the other within a centimetre
  let live = 0;
  const cross = (a, b, c) => {
    const ax = pos[a * 3], ay = pos[a * 3 + 1], az = pos[a * 3 + 2], ux = pos[b * 3] - ax, uy = pos[b * 3 + 1] - ay, uz = pos[b * 3 + 2] - az, vx = pos[c * 3] - ax, vy = pos[c * 3 + 1] - ay, vz = pos[c * 3 + 2] - az;
    return [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
  };
  for (let t = 0; t < T; t++) {
    const a = tri[t * 3], b = tri[t * 3 + 1], c = tri[t * 3 + 2], N = cross(a, b, c), l = hypot(...N);
    if (a === b || b === c || a === c) {
      dead[t] = 1;
      continue;
    }
    live++;
    for (const v of [a, b, c]) F[v].push(t);
    for (const [u, v] of [[a, b], [b, c], [c, a]]) {
      const k = u < v ? u * n + v : v * n + u;
      edges.set(k, (edges.get(k) || 0) + 1);
    }
    if (l < 1e-14) continue;
    const x = N[0] / l, y = N[1] / l, z = N[2] / l, px = pos[a * 3], py = pos[a * 3 + 1], pz = pos[a * 3 + 2];
    one.fill(0);
    put(x, y, z, -(x * px + y * py + z * pz), l);
    one[10] = l;
    const u = [pos[b * 3] - px, pos[b * 3 + 1] - py, pos[b * 3 + 2] - pz], v = [pos[c * 3] - px, pos[c * 3 + 1] - py, pos[c * 3 + 2] - pz];
    // the slopes of something that is 1 at b, or at c, and 0 at the other two
    const B = [(v[1] * z - v[2] * y) / l, (v[2] * x - v[0] * z) / l, (v[0] * y - v[1] * x) / l], C = [(y * u[2] - z * u[1]) / l, (z * u[0] - x * u[2]) / l, (x * u[1] - y * u[0]) / l];
    for (let k = 0; k < K; k++) {
      const s0 = A[a * K + k], s1 = A[b * K + k] - s0, s2 = A[c * K + k] - s0;
      let gx = s1 * B[0] + s2 * C[0], gy = s1 * B[1] + s2 * C[1], gz = s1 * B[2] + s2 * C[2];
      const g = hypot(gx, gy, gz), top = steep * max(abs(s1), abs(s2), abs(s1 - s2));
      if (g > top && g > 0) {
        gx *= top / g;
        gy *= top / g;
        gz *= top / g;
      }
      const d = s0 + (s1 + s2) / 3 - gx * (px + (u[0] + v[0]) / 3) - gy * (py + (u[1] + v[1]) / 3) - gz * (pz + (u[2] + v[2]) / 3);
      put(gx, gy, gz, d, l);
      const q = 11 + k * 4;
      one[q] = l * gx;
      one[q + 1] = l * gy;
      one[q + 2] = l * gz;
      one[q + 3] = l * d;
    }
    for (const q of [a, b, c]) give(q);
  }
  // open edges hold on to their line
  for (let t = 0; t < T; t++) {
    if (dead[t]) continue;
    const a = tri[t * 3], b = tri[t * 3 + 1], c = tri[t * 3 + 2], N = V.norm(cross(a, b, c));
    for (const [u, v] of [[a, b], [b, c], [c, a]])
      if (edges.get(u < v ? u * n + v : v * n + u) === 1) {
        const d = [pos[v * 3] - pos[u * 3], pos[v * 3 + 1] - pos[u * 3 + 1], pos[v * 3 + 2] - pos[u * 3 + 2]], M = V.cross(d, N), l = V.len(M) || 1, x = M[0] / l, y = M[1] / l, z = M[2] / l;
        one.fill(0);
        put(x, y, z, -(x * pos[u * 3] + y * pos[u * 3 + 1] + z * pos[u * 3 + 2]), l * l * 12);
        give(u);
        give(v);
      }
  }
  const [whole_, light] = seen(m), shine = lit && light > 0 ? (w.shine || 1) * whole_ / light : 0;
  const shown = (i, j, k) => {
    const N = cross(i, j, k);
    return hypot(N[0], N[1], N[2]) * (shine ? 1 + 3 * shine * (mat[i * 4 + 2] + mat[j * 4 + 2] + mat[k * 4 + 2]) : 1);
  };
  // what it costs when vertex a goes where b is
  const cost = (a, b) => {
    if (!twins[a]) return one_(a, b);
    let s = 0;
    const P = pairs(a, b);
    if (!P) return 1e30;
    for (const [u, v] of P) s += one_(u, v);
    return s;
  };
  // which vertex each of those that lie where a does would go to, when a goes to b. Null: one of them has nowhere to go
  const pairs = (a, b) => {
    if (!twins[a]) return [[a, b]];
    const B = twins[b] || [b], out = [];
    for (const u of twins[a]) {
      if (gone[u] || !F[u].some(t => !dead[t])) continue;
      const r = ring(u), v = B.find(x => !gone[x] && r.has(x));
      if (v === undefined) return null;
      out.push([u, v]);
    }
    return out;
  };
  const one_ = (a, b) => {
    const i = a * S, j = b * S, x = pos[b * 3], y = pos[b * 3 + 1], z = pos[b * 3 + 2], q = k => Q[i + k] + Q[j + k];
    let e = q(0) * x * x + 2 * q(1) * x * y + 2 * q(2) * x * z + 2 * q(3) * x + q(4) * y * y + 2 * q(5) * y * z + 2 * q(6) * y + q(7) * z * z + 2 * q(8) * z + q(9);
    const all = q(10);
    for (let k = 0, h = 11; k < K; k++, h += 4) {
      const s = A[b * K + k];
      e += s * (s * all - 2 * (q(h) * x + q(h + 1) * y + q(h + 2) * z + q(h + 3)));
    }
    let less = 0;
    for (const t of F[a]) {
      if (dead[t]) continue;
      const r = tri[t * 3], s = tri[t * 3 + 1], u = tri[t * 3 + 2];
      less -= shown(r, s, u);
      if (r !== b && s !== b && u !== b) less += shown(r === a ? b : r, s === a ? b : s, u === a ? b : u);
    }
    const l = (pos[a * 3] - x) ** 2 + (pos[a * 3 + 1] - y) ** 2 + (pos[a * 3 + 2] - z) ** 2;
    return max(0, e) + w.hold * abs(less) + l * l * 1e-3;
  };
  const line = new Heap(), offer = (a, b) => {
    const c = cost(a, b);
    if (c < 1e29) line.put(c, a * n + b);
  };
  function ring(v) {
    const s = new Set();
    for (const t of F[v]) if (!dead[t]) for (let c = 0; c < 3; c++) if (tri[t * 3 + c] !== v) s.add(tri[t * 3 + c]);
    return s;
  }
  for (const k of edges.keys()) {
    offer(floor(k / n), k % n);
    offer(k % n, floor(k / n));
  }
  const may = (a, b) => {
    const ra = ring(a), rb = ring(b);
    if (!ra.has(b)) return false;
    // both may share no more than the corners across their edge
    let both = 0, across = 0;
    for (const v of ra) if (rb.has(v)) both++;
    for (const t of F[a]) if (!dead[t] && (tri[t * 3] === b || tri[t * 3 + 1] === b || tri[t * 3 + 2] === b)) across++;
    if (!w.loose && both > across) return false;
    // and no triangle may turn over, or away from where its corners face
    for (const t of F[a]) {
      if (dead[t]) continue;
      const i = tri[t * 3], j = tri[t * 3 + 1], k = tri[t * 3 + 2];
      if (i === b || j === b || k === b) continue;
      const N = cross(i, j, k), M = cross(i === a ? b : i, j === a ? b : j, k === a ? b : k), l = hypot(...N) * hypot(...M);
      if (l > 1e-22 && N[0] * M[0] + N[1] * M[1] + N[2] * M[2] < 0.25 * l) return false;
      const f = c => nrm[i * 3 + c] + nrm[j * 3 + c] + nrm[k * 3 + c];
      if (N[0] * f(0) + N[1] * f(1) + N[2] * f(2) > 0 && M[0] * f(0) + M[1] * f(1) + M[2] * f(2) < 0) return false;
    }
    return true;
  };
  while (live > goal && line.cost.length) {
    const c = line.cost[0], e = line.take(), a = floor(e / n), b = e % n;
    if (gone[a] || gone[b]) continue;
    // the neighbourhood may have changed since this was reckoned
    const now = cost(a, b);
    if (now > c * 1.001 + 1e-15) {
      if (ring(a).has(b)) line.put(now, e);
      continue;
    }
    const P = pairs(a, b);
    if (!P || !P.every(([a, b]) => may(a, b))) continue;
    for (const [a, b] of P) {
      for (let k = 0; k < S; k++) Q[b * S + k] += Q[a * S + k];
      for (const t of F[a]) {
        if (dead[t]) continue;
        if (tri[t * 3] === b || tri[t * 3 + 1] === b || tri[t * 3 + 2] === b) {
          dead[t] = 1;
          live--;
          continue;
        }
        for (let k = 0; k < 3; k++) if (tri[t * 3 + k] === a) tri[t * 3 + k] = b;
        F[b].push(t);
      }
      F[a] = [];
      F[b] = F[b].filter(t => !dead[t]);
      gone[a] = 1;
      for (const v of ring(b)) {
        offer(b, v);
        offer(v, b);
      }
    }
  }
  const out = [];
  for (let t = 0; t < T; t++) if (!dead[t]) out.push(tri[t * 3], tri[t * 3 + 1], tri[t * 3 + 2]);
  return Uint32Array.from(out);
}


// For stone and wood without a picture, where every hard edge keeps vertices of its own on either side: the mesh is thinned as if those were one, so nothing can come
// apart, and then every corner of a triangle takes, of the vertices that lie there, the one that faces most as the triangle does or, the farther off it will be seen (o.soft), as the whole place did
export function merged(m, goal, o = {}) {
  const { pos, nrm, col, mat, lay, idx } = m, at = new Map(), G = [], of = new Int32Array(lay.length).fill(-1);
  for (const v of new Set(idx)) {
    const k = pos[v * 3] + ',' + pos[v * 3 + 1] + ',' + pos[v * 3 + 2];
    let g = at.get(k);
    if (g === undefined) at.set(k, (g = G.length)), G.push([]);
    G[g].push(v);
    of[v] = g;
  }
  const n = G.length, one = { pos: new Float32Array(n * 3), nrm: new Float32Array(n * 3), col: new Float32Array(n * 4), mat: new Float32Array(n * 4), lay: new Uint8Array(n) };
  G.forEach((l, g) => {
    for (let a = 0; a < 3; a++) one.pos[g * 3 + a] = pos[l[0] * 3 + a];
    const N = [0, 1, 2].map(a => l.reduce((s, v) => s + nrm[v * 3 + a], 0)), len = hypot(...N) || 1;
    for (let a = 0; a < 3; a++) one.nrm[g * 3 + a] = N[a] / len;
    for (let a = 0; a < 4; a++) {
      one.col[g * 4 + a] = l.reduce((s, v) => s + col[v * 4 + a], 0) / l.length;
      one.mat[g * 4 + a] = l.reduce((s, v) => s + mat[v * 4 + a], 0) / l.length;
    }
    one.lay[g] = lay[l[0]];
  });
  one.idx = Uint32Array.from(idx, v => of[v]);
  // (loose: such things are often several lumps pushed into one another, whose skins meet in lines that belong to more than two triangles)
  const ix = reduce(one, goal, { loose: 1, ...o }), out = new Uint32Array(ix.length);
  for (let t = 0; t < ix.length; t += 3) {
    const [a, b, c] = [ix[t], ix[t + 1], ix[t + 2]].map(g => [one.pos[g * 3], one.pos[g * 3 + 1], one.pos[g * 3 + 2]]), N = V.norm(V.cross(V.sub(b, a), V.sub(c, a)));
    // which stuff it is made of, by the most of its corners
    const L = [0, 1, 2].map(k => one.lay[ix[t + k]] & 63), stuff = L[0] === L[1] || L[0] === L[2] ? L[0] : L[1];
    for (let k = 0; k < 3; k++) {
      const f = o.soft || 0, g = ix[t + k], F = V.norm([0, 1, 2].map(a => N[a] * (1 - f) + one.nrm[g * 3 + a] * f));
      let best = -9, w = 0;
      for (const v of G[ix[t + k]]) {
        const s = nrm[v * 3] * F[0] + nrm[v * 3 + 1] * F[1] + nrm[v * 3 + 2] * F[2] - ((lay[v] & 63) === stuff ? 0 : 0.4);
        if (s > best) (best = s), (w = v);
      }
      out[t + k] = w;
    }
  }
  return out;
}
