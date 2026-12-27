// Things that come apart (src/game/breaks.js). Each is built as its parts, closed pieces standing where they stood when it was whole, one bone to a part.
//   const W = new Wreck();
//   W.part({ kind, mat, of, hold, loose }, B => B.slab({ … }));      // B is a Boards (_boards.mjs)
//   W.done('x_cask') → { x_cask: one mesh of all the parts, x_caskIs: what the game has to know about them }
// in: it is inside, and not seen until the game lets it out. on: k, at: [x, y, z]: it turns there on the part that is k before it, as a tail does.
// kind: a word the game may ask for. mat: its matter (MATTER in src/core/wounds.js). of: which of several things that break one by one it belongs to (0).
// hold: how firmly it sits in the rest (1). loose: it only lies there. What touches what is asked of the shapes themselves; nobody has to write it down.
// done(name, { touch: how near counts (0.007 m), seam: how far apart it holds along a seam (0.16 m), tie(a, b): a share for some pairs,
// across(a, b): does one hold to the other although they break one by one? })
import { V, clamp } from '../sdf.mjs';
import { Boards } from './_boards.mjs';
const { abs, floor, hypot, max, min, ceil } = Math;
const round = (x, k = 1000) => Math.round(x * k) / k;

export class Wreck {
  constructor() {
    this.B = new Boards();
    this.L = [];
  }
  part(o, f) {
    const B = this.B, p = { mat: 'wood', kind: 0, of: 0, hold: 1, ...o, v0: B.lay.length, t0: B.idx.length };
    f(B.part(this.L.length));
    p.v1 = B.lay.length;
    p.t1 = B.idx.length;
    if (p.t1 === p.t0) throw new Error(`part ${this.L.length} (${p.kind}) has nothing in it`);
    this.L.push(p);
    return this;
  }
  done(name, o = {}) {
    const B = this.B, L = this.L, is = { of: [], mat: [], kind: [], in: [], j: {}, c: [], p: [], m: [], b: [] }, near = o.touch || 0.007;
    for (const p of L) {
      p.T = [];
      let vol = 0, area = 0, c = [0, 0, 0];
      for (let t = p.t0; t < p.t1; t += 3) {
        const q = [0, 1, 2].map(k => B.P(B.idx[t + k])), f = V.cross(V.sub(q[1], q[0]), V.sub(q[2], q[0])), a = V.len(f) / 2;
        vol += V.dot(q[0], V.cross(q[1], q[2])) / 6;
        area += a;
        c = V.mad(c, V.add(V.add(q[0], q[1]), q[2]), a / 3);
        p.T.push(q);
      }
      p.c = V.mul(c, 1 / area);
      p.m = max(1e-6, abs(vol));
      const P = [];
      for (let v = p.v0; v < p.v1; v++) P.push(V.sub(B.P(v), p.c));
      p.lo = [0, 1, 2].map(a => min(...P.map(q => q[a])) + p.c[a]);
      p.hi = [0, 1, 2].map(a => max(...P.map(q => q[a])) + p.c[a]);
      // points all over it, a finger's breadth apart, to feel for its neighbours with
      p.S = [];
      for (const [a, b, d] of p.T) {
        const n = max(1, ceil(max(V.len(V.sub(b, a)), V.len(V.sub(d, a)), V.len(V.sub(d, b))) / 0.022));
        for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) p.S.push(V.add(V.mad(a, V.sub(b, a), i / n), V.mul(V.sub(d, a), j / n)));
      }
      is.of.push(p.of);
      is.mat.push(p.mat);
      is.kind.push(p.kind);
      is.in.push(p.in ? 1 : 0);
      is.c.push(p.c.map(v => round(v)));
      is.p.push(corners(P, p.pts || 8).flat().map(v => round(v)));
      is.m.push(round(p.m, 1e6));
    }
    L.forEach((p, i) => {
      if (!p.on) return;
      const at = p.at.map(v => round(v));
      is.j[i] = [i - p.on, ...at];
      is.b.push([i - p.on, i, 1e6, ...at]); // nothing in the game parts those
    });
    // the triangles of a part by the cells they come near to, so that a point asks only a few
    const cell = 0.06, cells = p => {
      if (p.G) return p.G;
      p.G = new Map();
      for (const t of p.T) {
        const [a, b] = [min, max].map((f, s) => [0, 1, 2].map(k => floor((f(t[0][k], t[1][k], t[2][k]) + (s ? near : -near)) / cell)));
        for (let x = a[0]; x <= b[0]; x++) for (let y = a[1]; y <= b[1]; y++) for (let z = a[2]; z <= b[2]; z++) { const k = x + ',' + y + ',' + z; p.G.has(k) ? p.G.get(k).push(t) : p.G.set(k, [t]); }
      }
      return p.G;
    };
    for (let i = 0; i < L.length; i++)
      for (let j = 0; j < i; j++) {
        const a = L[i], b = L[j];
        if ((a.of !== b.of && !(o.across && o.across(a, b))) || a.loose || b.loose || a.in || b.in || [0, 1, 2].some(k => a.lo[k] > b.hi[k] + near || b.lo[k] > a.hi[k] + near)) continue;
        const S = [];
        for (const [p, q] of [[a, b], [b, a]])
          for (const s of p.S) {
            if ([0, 1, 2].some(k => s[k] > q.hi[k] + near || s[k] < q.lo[k] - near)) continue;
            const T = cells(q).get(s.map(v => floor(v / cell)).join());
            if (!T || !T.some(t => reach(s, t) < near * near)) continue;
            // a seam as long as a stave holds in more than one place
            const g = S.find(g => V.len(V.sub(s, g[0])) < (o.seam || 0.16));
            g ? g.push(s) : S.push([s]);
          }
        const hold = min(a.hold, b.hold) * (o.tie ? o.tie(a, b) : 1);
        for (const s of S) {
          const c = V.mul(s.reduce(V.add), 1 / s.length), wide = max(...s.map(q => V.len(V.sub(q, c))));
          if (hold > 0) is.b.push([j, i, round(hold * clamp(0.6 + wide * 4, 0.6, 1.4), 100), ...c.map(v => round(v))]);
        }
      }
    console.log(`  ${name}: ${L.length} parts, ${B.idx.length / 3} and ${B.idx2.length / 3} triangles, ${B.lay.length} corners, ${is.b.length} bonds`);
    return { [name]: B.mesh(), [name + 'Is']: is };
  }
}
// how far a point is from a triangle, squared
function reach(p, [a, b, c]) {
  const ab = V.sub(b, a), ac = V.sub(c, a), ap = V.sub(p, a), d1 = V.dot(ab, ap), d2 = V.dot(ac, ap), sq = q => V.dot(V.sub(p, q), V.sub(p, q));
  if (d1 <= 0 && d2 <= 0) return V.dot(ap, ap);
  const bp = V.sub(p, b), d3 = V.dot(ab, bp), d4 = V.dot(ac, bp);
  if (d3 >= 0 && d4 <= d3) return V.dot(bp, bp);
  const vc = d1 * d4 - d3 * d2;
  if (vc <= 0 && d1 >= 0 && d3 <= 0) return sq(V.mad(a, ab, d1 / (d1 - d3)));
  const cp = V.sub(p, c), d5 = V.dot(ab, cp), d6 = V.dot(ac, cp);
  if (d6 >= 0 && d5 <= d6) return V.dot(cp, cp);
  const vb = d5 * d2 - d1 * d6;
  if (vb <= 0 && d2 >= 0 && d6 <= 0) return sq(V.mad(a, ac, d2 / (d2 - d6)));
  const va = d3 * d6 - d5 * d4;
  if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) return sq(V.mad(b, V.sub(c, b), (d4 - d3) / (d4 - d3 + d5 - d6)));
  const k = 1 / (va + vb + vc);
  return sq(V.add(V.mad(a, ab, vb * k), V.mul(ac, vc * k)));
}
// the points of a part that meet the ground first: the farthest ones, looking eight ways along its own axes and along them
function corners(P, want) {
  const n = P.length, S = [0, 0, 0, 0, 0, 0];
  for (const [x, y, z] of P) [x * x, x * y, x * z, y * y, y * z, z * z].forEach((q, i) => (S[i] += q / n));
  // its long axis, then the next, by turning a vector through what the points spread
  const by = q => [S[0] * q[0] + S[1] * q[1] + S[2] * q[2], S[1] * q[0] + S[3] * q[1] + S[4] * q[2], S[2] * q[0] + S[4] * q[1] + S[5] * q[2]], turn = (q, off) => {
    for (let i = 0; i < 40; i++) {
      q = by(q);
      if (off) q = V.mad(q, off, -V.dot(q, off));
      q = V.norm(q);
    }
    return q;
  };
  const A = turn([0.31, 0.72, 0.61]), B = turn([0.77, -0.41, 0.23], A), C = V.cross(A, B), dirs = [];
  for (const a of [1, -1]) for (const b of [1, -1]) for (const d of [1, -1]) dirs.push([a, b, d]);
  for (let i = 0; i < want - 8; i++) { const t = (i / (want - 8)) * Math.PI * 2; dirs.push([Math.cos(t) * 1.4, Math.sin(t) * 1.4, 0]); }
  const span = [A, B, C].map(X => max(1e-4, ...P.map(p => abs(V.dot(p, X))))), out = [];
  for (const d of dirs) {
    let best = null, bv = -1e9;
    for (const p of P) {
      const s = (V.dot(p, A) / span[0]) * d[0] + (V.dot(p, B) / span[1]) * d[1] + (V.dot(p, C) / span[2]) * d[2];
      if (s > bv) (bv = s), (best = p);
    }
    if (!out.some(q => V.len(V.sub(q, best)) < 0.015)) out.push(best);
  }
  return out;
}
// from a thing's own space into the world: its origin goes to c, its axes to F
export const placer = (c, F) => p => V.add(c, V.add(V.add(V.mul(F[0], p[0]), V.mul(F[1], p[1])), V.mul(F[2], p[2])));
