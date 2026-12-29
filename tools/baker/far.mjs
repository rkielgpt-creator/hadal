// Versions of a finished mesh for the distance. A version borrows the vertices of the mesh itself, so it is nothing but a shorter list of triangles, and it has to
// keep what there is to see from afar: the outline, what is painted on it (the rings of a sawn log, a face, moss on one side), its lamps, and everything thin.
// thin() in mesh.mjs looks after the shape alone.
//   distant(mesh, { lod: 16 })              a mesh with versions for a middle distance and for far off; lod as its kit has it, in metres
//   again('env_parish', { 11: 'par_lamp' }) every mesh of an old pack as it was near by, with new versions for the distance
import { V } from './sdf.mjs';
import { whole, same, Nearest } from './old.mjs';
const { min, max, abs, sqrt, hypot, floor, round } = Math;

// How much there is to see of a mesh in one of its versions: its surface, and the part of it that shines (square metres)
export function seen(m, ix = m.idx) {
  let all = 0, lit = 0;
  for (let i = 0; i < ix.length; i += 3) {
    const v = [ix[i], ix[i + 1], ix[i + 2]], [a, b, c] = v.map(k => [m.pos[k * 3], m.pos[k * 3 + 1], m.pos[k * 3 + 2]]), s = V.len(V.cross(V.sub(b, a), V.sub(c, a))) / 2;
    all += s;
    lit += (s * (m.mat[v[0] * 4 + 2] + m.mat[v[1] * 4 + 2] + m.mat[v[2] * 4 + 2])) / 3;
  }
  return [all, lit];
}

// How far a version strays from the mesh, over its whole surface: { paint: mean difference of colour (0..1), off: mean distance in metres }
export function strays(m, ix) {
  const { pos, col, idx } = m, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (let i = 0; i < pos.length; i++) {
    lo[i % 3] = min(lo[i % 3], pos[i]);
    hi[i % 3] = max(hi[i % 3], pos[i]);
  }
  const near = new Nearest({ pos, idx: ix, nrm: m.nrm }, max(...hi.map((h, a) => h - lo[a])) / 40);
  let all = 0, paint = 0, off = 0;
  for (let t = 0; t < idx.length; t += 3) {
    const v = [idx[t], idx[t + 1], idx[t + 2]], P = v.map(k => [pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2]]), N = V.cross(V.sub(P[1], P[0]), V.sub(P[2], P[0])), s = V.len(N);
    if (s < 1e-9) continue;
    const mid = (a, n, c) => (a[v[0] * n + c] + a[v[1] * n + c] + a[v[2] * n + c]) / 3, h = near.at([0, 1, 2].map(c => mid(pos, 3, c)), N.map(x => x / s), 8);
    all += s;
    for (let c = 0; c < 3; c++) paint += s * (h ? mid(col, 4, c) - h.k.reduce((q, w, i) => q + w * col[ix[h.t * 3 + i] * 4 + c], 0) : 0.2) ** 2;
    off += s * (h ? h.d : 0.1) ** 2;
  }
  return { paint: sqrt(paint / all), off: sqrt(off / all) };
}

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
  const line = new Heap(), offer = (a, b) => line.put(cost(a, b), a * n + b), ring = v => {
    const s = new Set();
    for (const t of F[v]) if (!dead[t]) for (let c = 0; c < 3; c++) if (tri[t * 3 + c] !== v) s.add(tri[t * 3 + c]);
    return s;
  };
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
    if (both > across) return false;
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
    if (!may(a, b)) continue;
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
  const out = [];
  for (let t = 0; t < T; t++) if (!dead[t]) out.push(tri[t * 3], tri[t * 3 + 1], tri[t * 3 + 2]);
  return Uint32Array.from(out);
}

// What a version must keep. A phone's pixel is about 1.4 mm wide for every metre of distance (Balanced), and the far version comes in at `lod` metres, the one
// before it at two fifths of that (core/batches.js). Its shape may be off by a pixel there
const KEEP = {
  far: { surface: 0.93, light: 0.9, paint: 0.07, from: 1, worth: { paint: 0.3, glow: 0.5, face: 0.05, stuff: 0.12 } },
  mid: { surface: 0.955, light: 0.94, paint: 0.05, from: 0.42, worth: { paint: 0.36, glow: 0.6, face: 0.1, stuff: 0.14 } },
};
// The smallest version between lo and hi triangles that keeps enough. Where nothing does, the smallest that is about as good as hi → { ix, kept: [surface, light], paint, off, bad }
function least(m, full, lo, hi, want) {
  const at = n => {
    let best = null;
    for (const more of full[1] > 1e-3 ? [{}, { shine: 6 }, { hold: 0.1, shine: 3 }] : [{}, { hold: 0.1 }]) {
      const ix = reduce(m, round(n), { ...want.worth, ...more }), kept = seen(m, ix).map((v, i) => (full[i] > 1e-3 ? v / full[i] : 1)), s = strays(m, ix);
      // where it could not get down to its goal it has thrown away all it could, and lamps go first
      const bad = (ix.length / 3 > n * 1.1 ? 1 : 0) + max(0, want.surface - kept[0]) * 8 + max(0, want.light - kept[1]) * 5 + max(0, kept[0] - 1.06) * 4 + max(0, kept[1] - 1.3) * 2 + max(0, s.paint / want.paint - 1) + max(0, s.off / want.off - 1);
      if (!best || bad < best.bad * 0.9) best = { ix, kept, ...s, bad };
      // only surface and light can be bought in this way
      if (!bad || (kept[0] > want.surface && kept[0] < 1.06 && kept[1] > want.light)) break;
    }
    return best;
  };
  let a = at(lo);
  if (!a.bad || hi <= lo) return a;
  let b = at(hi);
  const will = b.bad * 1.12 + 0.01;
  if (a.bad <= will) return a;
  for (let k = 0; k < 4; k++) {
    const n = sqrt(lo * hi), c = at(n);
    if (c.bad <= will) (b = c), (hi = n);
    else lo = n;
  }
  return b;
}
// The mesh with versions for a middle distance and for far off. o: lod (metres, 20), mid and far fix how many triangles they have (mid: 0 for none), paint: how much
// colour the far one may lose, had: how many triangles the far one used to have, which is not much exceeded
export function distant(m, o = {}) {
  const near = m.idx.length / 3, full = seen(m), out = { ...m }, usual = o.had || near / 4, lod = o.lod || 20;
  const want = k => {
    const { from, worth, ...q } = KEEP[k], at = (from * lod) / 20;
    return { ...q, paint: max(q.paint, (o.paint || 0) * (k === 'mid' ? 0.6 : 1)), off: 0.0014 * from * lod, worth: Object.fromEntries(Object.entries(worth).map(([n, v]) => [n, v * at])) };
  };
  const far = least(m, full, o.far || max(24, usual * 0.4), o.far || min(usual * 1.35, near * 0.62), want('far')), few = far.ix.length / 3;
  out.idx2 = far.ix;
  delete out.idx3;
  let mid = null;
  if (o.mid !== 0 && (o.mid || (near > 700 && near > few * 2.2))) {
    mid = least(m, full, o.mid || max(few * 1.4, sqrt(near * few) * 0.8), o.mid || near * 0.6, want('mid'));
    out.idx3 = mid.ix;
  }
  const pc = v => (v * 100).toFixed(0), say = v => `${v.ix.length / 3} (surface ${pc(v.kept[0])}%${full[1] > 1e-3 ? `, light ${pc(v.kept[1])}%` : ''}, paint off by ${(v.paint * 100).toFixed(1)}, shape by ${(v.off * 1000).toFixed(0)} mm)${v.bad > 0.05 ? ' !' : ''}`;
  if (o.log !== false) console.log(`  ${o.name || 'mesh'}: ${near}${mid ? ' → ' + say(mid) : ''} → ${say(far)}${o.had ? `, ${o.had} before` : ''}`);
  return out;
}

// The first scenery came with far versions in which lamps went out, ropes vanished and painted things blurred. This lends the meshes of such a pack as they were near by,
// with new versions for the distance. lods: which ones, by the lod their kit gives them: { 9: 'par_kerb par_candles' }. own: what distant() should know about one of them
// besides, by name. A mesh of fewer than 200 triangles stays as it is
export function again(name, lods, own = {}) {
  const out = {};
  for (const lod in lods)
    for (const what of lods[lod].split(' ')) {
      const m = whole(name, what), { pb, nb } = same(name, what).head;
      if (m.idx.length < 600) out[what] = same(name, what);
      else out[what] = { ...distant(m, { name: what, lod: +lod, ...(m.idx2 ? { had: m.idx2.length / 3, paint: strays(m, m.idx2).paint * 0.8 } : {}), ...own[what] }), pb, nb };
    }
  return out;
}
