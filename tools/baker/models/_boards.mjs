// Things written out face by face: boards, bands, sticks, shards. A field (../sdf.mjs) blurs what a saw or a break leaves sharp and spends its triangles
// evenly over a surface; here every corner is where it was put, and half a stave with its splinters costs fifty triangles.
//   const B = new Boards();  B.part(3);                      // every corner from now on hangs on this bone
//   B.slab({ P, rows, cols, a, b, look, inner, side, fresh })  // a board, straight or bent, sawn or torn at either end
//   B.rod({ path, r, sides, look })                           // a stick, a rope, a withy
//   B.shard({ P, poly, look, inner, fresh })                  // a piece of a pot
//   B.mesh()                                                  // as make() hands it back
import { thin } from '../mesh.mjs';
import { V, clamp, noise } from '../sdf.mjs';
const { abs, floor, hypot, max, min, sin, cos, PI } = Math;
const tri = x => 1 - 4 * abs(x - floor(x) - 0.5);

export class Boards {
  constructor() {
    Object.assign(this, { pos: [], nrm: [], col: [], mat: [], lay: [], scl: [], bi: [], idx: [], idx2: [], bone: 0, all: true, half: new Map() }); // half: corner → the bone it hangs on as much as on its own
  }
  part(i) {
    this.bone = i;
    return this;
  }
  // a corner. look: a paint as for a shape, or that of several faces mixed. ao: how open it is to the sky
  at(p, n, look, ao = 1) {
    const t = look.tone ? look.tone(...p) : 1, k = typeof t === 'number' ? [t, t, t] : t;
    this.pos.push(...p);
    this.nrm.push(...V.norm(n));
    this.col.push(...look.c.map((v, i) => clamp(v * k[i])), look.rough === undefined ? 0.6 : look.rough);
    this.mat.push(clamp(ao), look.metal || 0, typeof look.glow === 'function' ? look.glow(...p) : look.glow || 0, look.soft || 0);
    this.lay.push(look.lay || 0);
    this.scl.push(look.scl || 4);
    this.bi.push(this.bone);
    return this.lay.length - 1;
  }
  P(i) {
    return [this.pos[i * 3], this.pos[i * 3 + 1], this.pos[i * 3 + 2]];
  }
  N(i) {
    return [this.nrm[i * 3], this.nrm[i * 3 + 1], this.nrm[i * 3 + 2]];
  }
  // it is turned to face the way its corners look
  tri(a, b, c, far) {
    const A = this.P(a), f = V.cross(V.sub(this.P(b), A), V.sub(this.P(c), A));
    if (V.dot(f, f) < 1e-14) return;
    if (V.dot(f, V.add(V.add(this.N(a), this.N(b)), this.N(c))) < 0) [b, c] = [c, b];
    (far ? this.idx2 : this.idx).push(a, b, c);
  }
  // two rows of corners, [[id, share], …], closed by triangles whatever their numbers
  zip(A, B, far) {
    let i = 0, j = 0;
    while (i < A.length - 1 || j < B.length - 1)
      if (j >= B.length - 1 || (i < A.length - 1 && A[i + 1][1] + A[i][1] <= B[j + 1][1] + B[j][1])) this.tri(A[i][0], A[++i][0], B[j][0], far);
      else this.tri(A[i][0], B[j + 1][0], B[j++][0], far);
  }
  // P(t, u, w) → a point: t along it, u across it (-1 to 1), w through it (0 outside, 1 inside). rows: where it bends. a, b: its ends, a number
  // where it is sawn, or { at: (u, w) → t, n } where it is torn. cols: into how many strips it is divided, or [-1, …, 1] where. skin: only the outside
  slab(o) {
    const e = 1e-3, cols = o.cols || 1, inner = o.inner || o.look, side = o.side || o.look, fresh = o.fresh || side, ao = o.ao || (() => 1), P = o.P, d = (f, g) => V.norm(V.sub(f, g)),
      out = (t, u, w) => V.mul(d(P(t, u, w + 0.5), P(t, u, w)), w ? 1 : -1), across = (t, u, w) => V.mul(d(P(t, u + e, w), P(t, u - e, w)), u < 0 ? -1 : 1), along = (t, u, w) => d(P(t + e, u, w), P(t - e, u, w)),
      us = n => (Array.isArray(n) ? n : Array.from({ length: n + 1 }, (_, i) => (i / n) * 2 - 1)),
      end = (q, w) => (typeof q === 'number' ? us(w && !o.even ? 1 : cols).map(u => [q, u]) : us(q.n).map(u => [q.at(u, w), u])),
      line = (w, look) => [end(o.a, w), ...o.rows.map(t => us(w && !o.even ? 1 : cols).map(u => [t, u])), end(o.b, w)].map(L => L.map(([t, u]) => [this.at(P(t, u, w), out(t, u, w), look, ao(t, u, w)), u, t]));
    const O = line(0, o.look), last = O.length - 1;
    for (let i = 0; i < last; i++) this.zip(O[i], O[i + 1]);
    const far = L => { const A = L[0], B = L[last], q = i => [A, B].map(R => R[i ? R.length - 1 : 0]); const [a0, b0] = q(0), [a1, b1] = q(1); this.tri(a0[0], a1[0], b1[0], 1); this.tri(a0[0], b1[0], b0[0], 1); for (const [R, s] of [[A, -1], [B, 1]]) if (R.length > 3) { let t = R[1]; for (const k of R.slice(1, -1)) if (k[2] * s > t[2] * s) t = k; this.tri(R[0][0], R[R.length - 1][0], t[0], 1); } };
    far(O);
    if (o.skin) return this;
    const I = line(1, inner);
    for (let i = 0; i < last; i++) this.zip(I[i], I[i + 1]);
    far(I);
    // its two long edges
    for (const s of [0, 1]) {
      const E = [O, I].map((L, w) => L.map(R => { const [, u, t] = R[s ? R.length - 1 : 0]; return [this.at(P(t, u, w), across(t, u, w), side, ao(t, u, w) * 0.8), t]; }));
      this.zip(E[0], E[1]);
      this.zip([E[0][0], E[0][last]], [E[1][0], E[1][last]], 1);
    }
    // and its ends: a sawn one flat, a torn one all facets
    for (const [q, r, s] of [[o.a, 0, -1], [o.b, last, 1]])
      if (typeof q === 'number') {
        const E = [O, I].map((L, w) => [L[r][0], L[r][L[r].length - 1]].map(([, u, t]) => [this.at(P(t, u, w), V.mul(along(t, u, w), s), o.sawn || side, 0.9), u]));
        this.zip(E[0], E[1]);
      } else
        for (let k = 0; k < q.n; k++) {
          const c = [O[r][k], O[r][k + 1], I[r][k + 1], I[r][k]].map(([i]) => this.P(i)), n = V.norm(V.add(V.cross(V.sub(c[1], c[0]), V.sub(c[3], c[0])), V.cross(V.sub(c[2], c[1]), V.sub(c[3], c[1])))), m = V.mul(n, V.dot(n, along(O[r][k][2], O[r][k][1], 0)) * s < 0 ? -1 : 1), v = c.map(p => this.at(p, m, fresh, 0.95));
          this.tri(v[0], v[1], v[2]);
          this.tri(v[0], v[2], v[3]);
        }
    return this;
  }
  // path: points it runs through, r a number or r(i, share). closed: a ring. ends: 'none' leaves them open
  rod(o) {
    const L = o.path, n = L.length, S = o.sides || 5, R = typeof o.r === 'function' ? o.r : () => o.r, at = i => (o.closed ? L[(i + n) % n] : L[clamp(i, 0, n - 1)]), rings = [], ao = o.ao || (() => 1);
    let X = null;
    const m = o.closed ? n + 1 : n;
    for (let i = 0; i < m; i++) {
      const T = V.norm(V.sub(at(i + 1), at(i - 1)));
      X = V.norm(V.mad(X || (abs(T[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]), T, -V.dot(X || (abs(T[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]), T)));
      const Y = V.cross(T, X), r = R(i, i / (m - 1)), c = at(i);
      rings.push(Array.from({ length: S + 1 }, (_, k) => { const a = (k / S) * PI * 2 + (o.turn || 0) * i, d = V.add(V.mul(X, cos(a)), V.mul(Y, sin(a) * (o.flat || 1))); return [this.at(V.mad(c, d, r), d, o.look, ao(i / (m - 1), d)), k]; }));
    }
    for (let i = 0; i < m - 1; i++) this.zip(rings[i], rings[i + 1]);
    const skip = o.skip || 2, few = q => [0, floor(S / 3), floor((2 * S) / 3), S].map(k => q[k]);
    for (let i = 0, j; i < m - 1; i = j) this.zip(few(rings[i]), few(rings[(j = min(m - 1, i + skip))]), 1);
    if (!o.closed && o.ends !== 'none')
      for (const [i, s] of [[0, -1], [m - 1, 1]]) {
        const T = V.mul(V.norm(V.sub(at(i + 1), at(i - 1))), s), k = V.mad(at(i), T, o.torn ? R(i, 0) * 1.6 : 0), c = this.at(k, T, o.fresh || o.look, 1), e = rings[i].map(([v, u]) => [this.at(this.P(v), T, o.fresh || o.look, 1), u]);
        for (let q = 0; q < S; q++) this.tri(c, e[q][0], e[q + 1][0]);
      }
    return this;
  }
  // a piece of something hollow: poly is its outline in the thing's own two numbers, P(a, b, w) puts them into the world. Its middle is a corner too, so it stays bent
  shard(o) {
    const { P, poly: L, look } = o, e = 1e-3, n = L.length, mid = o.mid || [0, 1].map(k => L.reduce((s, q) => s + q[k], 0) / n), ao = o.ao || (() => 1), fresh = o.fresh || look, out = (a, b, w) => V.mul(V.norm(V.sub(P(a, b, w + 0.5), P(a, b, w))), w ? 1 : -1);
    const face = [0, 1].map(w => { const lk = w ? o.inner || look : look, put = q => this.at(P(q[0], q[1], w), out(q[0], q[1], w), lk, ao(q[0], q[1], w)), c = put(mid), R = L.map(put); for (let i = 0; i < n; i++) this.tri(c, R[i], R[(i + 1) % n]); return R; });
    for (const R of face) for (let i = 1, s = max(1, floor(n / 4)), a = R[0], b = R[s]; i * s + s < n + 1 && i < 4; i++) { const c = R[(i * s + s) % n]; this.tri(a, b, c, 1); b = c; }
    if (o.skin) return this;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, c = [this.P(face[0][i]), this.P(face[0][j]), this.P(face[1][j]), this.P(face[1][i])], N = V.norm(V.cross(V.sub(c[1], c[0]), V.sub(c[3], c[0]))), m = V.mul(N, V.dot(N, V.sub(c[0], P(mid[0], mid[1], 0))) < 0 ? -1 : 1), v = c.map(p => this.at(p, m, fresh, 0.95));
      this.tri(v[0], v[1], v[2]);
      this.tri(v[0], v[2], v[3]);
    }
    return this;
  }
  // a piece of a finished mesh that was cut up (../cleave.mjs). looks: { fresh: the paint of its torn faces, … }, share: how much of it is left far off
  piece(q, looks, share = 0.3) {
    const seen = new Map(), at = new Map(), places = [], first = [], I = [], old = c => {
      if (!seen.has(c.id)) {
        const a = c.a;
        this.pos.push(...c.p);
        this.nrm.push(...c.n);
        this.col.push(a[0], a[1], a[2], a[3]);
        this.mat.push(a[4], a[5], a[6], a[7]);
        this.lay.push(c.lay);
        this.scl.push(a[8]);
        this.bi.push(this.bone);
        seen.set(c.id, this.lay.length - 1);
      }
      return seen.get(c.id);
    };
    for (const t of q.T) {
      const n = t[3] && V.norm(V.cross(V.sub(t[1].p, t[0].p), V.sub(t[2].p, t[0].p))), L = [0, 1, 2].map(k => (n ? this.at(t[k].p, n, looks[t[3]], 0.95) : old(t[k])));
      this.idx.push(...L);
      I.push(...L.map(i => {
        const p = this.P(i), k = p.map(v => Math.round(v * 5e3)).join();
        if (!at.has(k)) {
          at.set(k, first.length);
          first.push(i);
          places.push(...p);
        }
        return at.get(k);
      }));
    }
    for (const i of thin(Float64Array.from(places), Uint32Array.from(I), max(4, floor((I.length / 3) * share)), { stay: true }).idx) this.idx2.push(first[i]);
    return this;
  }
  mesh(bones = true) {
    const n = this.lay.length, m = { pos: Float32Array.from(this.pos), nrm: Float32Array.from(this.nrm), col: Float32Array.from(this.col), mat: Float32Array.from(this.mat), lay: Uint8Array.from(this.lay), scl: Float32Array.from(this.scl), idx: Uint32Array.from(this.idx), idx2: Uint32Array.from(this.idx2) };
    if (bones) {
      m.bi = new Uint8Array(n * 4);
      m.bw = new Float32Array(n * 4);
      for (let v = 0; v < n; v++) (m.bi[v * 4] = this.bi[v]), (m.bw[v * 4] = 1);
      for (const [v, b] of this.half) (m.bi[v * 4 + 1] = b), (m.bw[v * 4] = m.bw[v * 4 + 1] = 0.5);
    }
    return m;
  }
}
// how wood gives way: long splinters that end at different heights. u across the board (-1 to 1), w through it, s which board, wide its breadth in metres
export const splinter = (u, w, s, k = 1) => k * (0.05 * tri(u * 1.9 + s * 3.7) + 0.034 * tri(u * 4.3 + s * 7.1 + w * 0.7) + 0.03 * noise(u * 3 + s, w * 2, s * 5.3, 7));
