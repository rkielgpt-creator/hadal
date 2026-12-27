// A finished mesh taken apart. The twin of a prop that breaks (src/game/breaks.js) has to look like the whole one until the first blow falls, and the
// surest way to that is to cut the whole one up: whatever is done to a sculpture later, its pieces go with it when they are baked again.
//   const C = new Cleaver(mesh);                                  // from whole() in old.mjs, or straight from make()
//   C.cut({ n: [1, 0, 0], d: 0.4, tear: splinters(3) }, p => p.mid[1] > 0.3)   // every piece for which that holds is parted where x is 0.4, along a torn face
//   C.pieces()                                                    // what hangs together, each closed: { mid, lo, hi, tris, layers, … }
//   W.part({ kind: 'leg' }, M => M.piece(q, { fresh: PAINT }))    // into a Boards (_boards.mjs); fresh is how the torn faces look
// tear(a, b): how far the face stands out where it is a across and b up in the plane (metres), so that both sides of a cut fit. A face goes only over what is
// closed: netting and other single sheets are cut through and stay sheets.
import { thin } from './mesh.mjs';
import { V, noise } from './sdf.mjs';
const { abs, floor, hypot, max, min, round, sqrt, PI } = Math;

let made = 0;
class Corner {
  constructor(p, n, a, lay) {
    this.p = p;
    this.n = n;
    this.a = a; // colour and roughness, openness, metal, glow, softness, and the scale of its layer
    this.lay = lay;
    this.id = made++;
  }
}
const between = (u, v, t) => new Corner(V.add(V.mul(u.p, 1 - t), V.mul(v.p, t)), V.norm(V.add(V.mul(u.n, 1 - t), V.mul(v.n, t))), u.a.map((x, i) => x + (v.a[i] - x) * t), t < 0.5 ? u.lay : v.lay);
const mid = p => p.map(v => round(v * 2e4)).join(); // corners that share a place, whatever their colours

// how things give way. Wood: long splinters along the grain (up = 0: the grain runs along the cut's own normal). Stone and clay: rough, with a few steps
export const splinters = (s, k = 1, w = 14) => (a, b) => { const t = x => 1 - 4 * abs(x - floor(x) - 0.5), u = (a + b * 0.35) * w + s * 3.7; return k * (0.028 * t(u) + 0.014 * t(u * 1.7 - b * w + s) + 0.045 * (noise(a * 7, b * 7 + s, s, 3) - 0.5)); };
export const crumble = (s, k = 1, w = 26) => (a, b) => k * (0.02 * (noise(a * w, b * w, s * 3.1, 5) - 0.5) + 0.009 * (noise(a * w * 3.1, b * w * 3.1, s, 9) - 0.5));

export class Cleaver {
  constructor(m, o = {}) {
    const n = m.pos.length / 3, L = Array.from({ length: n }, (_, i) => new Corner([m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]], [m.nrm[i * 3], m.nrm[i * 3 + 1], m.nrm[i * 3 + 2]], [...m.col.subarray(i * 4, i * 4 + 4), ...m.mat.subarray(i * 4, i * 4 + 4), m.scl[i]], m.lay[i]));
    this.fine = o.fine || 0.03; // sides near a cut are no longer than this
    const T = [];
    for (let i = 0; i < m.idx.length; i += 3) T.push([L[m.idx[i]], L[m.idx[i + 1]], L[m.idx[i + 2]], 0]);
    this.P = this.split(T);
  }
  // triangles → what hangs together by its places
  split(T) {
    const by = new Map(), up = T.map((_, i) => i), top = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
    T.forEach((t, i) => { for (let k = 0; k < 3; k++) { const q = mid(t[k].p); if (by.has(q)) up[top(i)] = top(by.get(q)); else by.set(q, i); } });
    const G = new Map();
    T.forEach((t, i) => { const k = top(i); G.has(k) ? G.get(k).push(t) : G.set(k, [t]); });
    return [...G.values()].map(t => new Piece(t));
  }
  // every piece the test holds for is parted. n, d: the plane; tear(a, b): how it stands out, and reach: how far at most (0.08); fine: how long the
  // sides of the triangles near it may be; look: a word for the paint of the new faces (piece() asks)
  cut({ n, d, tear, look = 'fresh', reach = tear ? 0.08 : 0.004, fine = tear ? this.fine : 1e9 }, test = () => true) {
    n = V.norm(n);
    const X = V.norm(V.cross(abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], n)), Y = V.cross(n, X), out = [];
    const f = tear || (() => 0), side = p => V.dot(n, p) - d - f(V.dot(X, p), V.dot(Y, p));
    for (const q of this.P) {
      const s = q.span(n);
      if (s[1] < d - reach || s[0] > d + reach || !test(q)) {
        out.push(q);
        continue;
      }
      const [a, b] = this.part(q.T, { n, d, X, Y, f, side, reach, look, fine });
      for (const T of [a, b]) if (T.length) out.push(...this.split(T));
    }
    this.P = out;
    return this;
  }
  part(T, c) {
    // finer where the tear will run, by the same rule on both sides of every edge
    for (let k = 0; k < 6 && c.fine < 1; k++) {
      const M = new Map(), long = (u, v) => {
        const l = hypot(u.p[0] - v.p[0], u.p[1] - v.p[1], u.p[2] - v.p[2]);
        if (l <= c.fine) return null;
        const a = V.dot(c.n, u.p) - c.d, b = V.dot(c.n, v.p) - c.d;
        if (min(a, b) > c.reach || max(a, b) < -c.reach) return null;
        const key = u.id < v.id ? u.id + '_' + v.id : v.id + '_' + u.id;
        if (!M.has(key)) M.set(key, u.id < v.id ? between(u, v, 0.5) : between(v, u, 0.5));
        return M.get(key);
      };
      const N = [];
      let any = false;
      for (const t of T) {
        const m = [long(t[0], t[1]), long(t[1], t[2]), long(t[2], t[0])], cnt = m.filter(Boolean).length;
        if (!cnt) { N.push(t); continue; }
        any = true;
        if (cnt === 3) N.push([t[0], m[0], m[2], t[3]], [m[0], t[1], m[1], t[3]], [m[2], m[1], t[2], t[3]], [m[0], m[1], m[2], t[3]]);
        else {
          const r = cnt === 1 ? m.findIndex(Boolean) : (m.findIndex(x => !x) + 1) % 3, [a, b, e] = [t[r], t[(r + 1) % 3], t[(r + 2) % 3]], ab = m[r], be = m[(r + 1) % 3];
          if (cnt === 1) N.push([a, ab, e, t[3]], [ab, b, e, t[3]]);
          else N.push([ab, b, be, t[3]], [a, ab, be, t[3]], [a, be, e, t[3]]);
        }
      }
      T = N;
      if (!any) break;
    }
    // each triangle to its side, or through it
    const S = new Map(), at = v => { if (!S.has(v.id)) { let s = c.side(v.p); if (abs(s) < 1e-5) s = 1e-5; S.set(v.id, s); } return S.get(v.id); }, E = new Map(), cross = (u, v) => { const key = u.id < v.id ? u.id + '_' + v.id : v.id + '_' + u.id; if (!E.has(key)) E.set(key, u.id < v.id ? between(u, v, at(u) / (at(u) - at(v))) : between(v, u, at(v) / (at(v) - at(u)))); return E.get(key); };
    const A = [], B = [], seg = [];
    for (const t of T) {
      const s = [at(t[0]), at(t[1]), at(t[2])], up = s.filter(x => x > 0).length;
      if (up === 3) A.push(t);
      else if (up === 0) B.push(t);
      else {
        const r = s.findIndex(x => (up === 1 ? x > 0 : x < 0)), [a, b, e] = [t[r], t[(r + 1) % 3], t[(r + 2) % 3]], p = cross(a, b), q = cross(a, e), one = up === 1 ? A : B, two = up === 1 ? B : A;
        one.push([a, p, q, t[3]]);
        two.push([p, b, e, t[3]], [p, e, q, t[3]]);
        seg.push(up === 1 ? [p, q] : [q, p]);
      }
    }
    this.face(seg, c, A, B);
    return [A, B];
  }
  // what the cut lays open: rings of the segments, filled. Not every old mesh turns all its triangles the same way, so a segment has no direction
  face(seg, c, A, B) {
    const at = new Map(), has = new Map();
    for (const [p, q] of seg) {
      const a = mid(p.p), b = mid(q.p), k = a < b ? a + '|' + b : b + '|' + a;
      if (a === b) continue;
      if (has.has(k)) has.get(k).n++;
      else has.set(k, { p, q, a, b, n: 1 });
    }
    // the two sides of a single sheet cancel out
    for (const s of has.values()) if (s.n % 2) for (const k of [s.a, s.b]) (at.get(k) || at.set(k, []).get(k)).push(s);
    const rings = [];
    for (const s0 of has.values()) {
      if (!(s0.n % 2) || s0.used) continue;
      const R = [s0.p];
      let s = s0, k = s0.b;
      s.used = 1;
      while (k !== s0.a) {
        const v = s.b === k ? s.q : s.p, L = at.get(k).filter(q => !q.used);
        R.push(v);
        if (!L.length) break;
        s = L[0];
        s.used = 1;
        k = s.a === k ? s.b : s.a;
      }
      // one that does not close is a sheet's, or has lost a hair's breadth
      if (R.length > 2 && (k === s0.a || V.len(V.sub(R[0].p, R[R.length - 1].p)) < 0.012)) rings.push(R);
    }
    if (!rings.length) return;
    const flat = p => [V.dot(c.X, p), V.dot(c.Y, p)], up = (a, b) => V.add(V.add(V.mul(c.X, a), V.mul(c.Y, b)), V.mul(c.n, c.d + c.f(a, b))), P = rings.map(R => ({ R, x: R.map(v => flat(v.p)) }));
    for (const r of P) r.s = abs(r.x.reduce((s, a, i) => { const b = r.x[(i + 1) % r.x.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
    const L = P.filter(r => r.s > 2e-7);
    for (const r of L) r.in = L.filter(o => o !== r && o.s > r.s && inside(r.x[0], o.x));
    for (const o of L) {
      if (o.in.length % 2) continue; // a hole in another
      const H = L.filter(h => h.in.length === o.in.length + 1 && h.in.includes(o)), poly = [o.R, ...H.map(h => h.R)].map(R => R.map(v => ({ v, x: flat(v.p) })));
      let F = ears(poly);
      // long inner sides are bent to the tear as well
      const rim = new Set();
      for (const R of poly) R.forEach((q, i) => { const r = R[(i + 1) % R.length]; rim.add(q.v.id + '_' + r.v.id); rim.add(r.v.id + '_' + q.v.id); });
      F = c.fine < 1 ? bend(F, c, up, rim) : rounder(F, rim);
      const N = c.n, K = new Map(), corner = (q, s) => { const key = q.v.id + '_' + s; if (!K.has(key)) K.set(key, Object.assign(new Corner(q.v.p, V.mul(N, s), q.v.a, q.v.lay), { look: c.look, flat: q.x })); return K.get(key); };
      for (const t of F) {
        const d = (t[1].x[0] - t[0].x[0]) * (t[2].x[1] - t[0].x[1]) - (t[2].x[0] - t[0].x[0]) * (t[1].x[1] - t[0].x[1]);
        if (abs(d) < 1e-10) continue;
        const [a, b, e] = d > 0 ? t : [t[0], t[2], t[1]]; // seen from the front it turns to the left
        B.push([corner(a, 1), corner(b, 1), corner(e, 1), c.look]);
        A.push([corner(a, -1), corner(e, -1), corner(b, -1), c.look]);
      }
    }
  }
  // some are not wanted: what was inside, a hollow in it
  drop(test) {
    this.P = this.P.filter(p => !test(p));
    return this;
  }
  // the pieces as they are now. least: those with less skin than that (square metres) are left out. most: how much their shape may lose with the triangles
  // that a cut has left and nobody needs (see thin)
  pieces(least = 0.002, most = 4e-8) {
    const L = this.P.filter(p => p.T.length > 3 && p.area > least);
    for (const p of L) if (p.T.length > 12) p.ease(most);
    return L;
  }
}
export class Piece {
  constructor(T) {
    this.T = T;
    this.lo = [1e9, 1e9, 1e9];
    this.hi = [-1e9, -1e9, -1e9];
    let w = 0;
    const m = [0, 0, 0], L = {};
    for (const t of T) {
      const a = V.len(V.cross(V.sub(t[1].p, t[0].p), V.sub(t[2].p, t[0].p)));
      w += a;
      for (let k = 0; k < 3; k++) {
        for (let i = 0; i < 3; i++) {
          this.lo[i] = min(this.lo[i], t[k].p[i]);
          this.hi[i] = max(this.hi[i], t[k].p[i]);
          m[i] += (a * t[k].p[i]) / 3;
        }
        if (!t[3]) L[t[k].lay] = (L[t[k].lay] || 0) + a;
      }
    }
    this.mid = m.map(v => v / (w || 1));
    this.area = w / 2;
    this.layers = Object.entries(L).sort((a, b) => b[1] - a[1]).map(q => +q[0]); // of its old skin, the commonest first
  }
  ease(most) {
    const at = new Map(), C = [], pos = [], I = [];
    for (const t of this.T)
      for (let k = 0; k < 3; k++) {
        const q = mid(t[k].p);
        if (!at.has(q)) {
          at.set(q, C.length);
          C.push([]);
          pos.push(...t[k].p);
        }
        const i = at.get(q);
        I.push(i);
        if (!t[3] && !C[i].includes(t[k])) C[i].push(t[k]);
      }
    const hue = (a, b) => (C[a].length && C[b].length ? [0, 1, 2].reduce((s, k) => s + (C[a][0].a[k] - C[b][0].a[k]) ** 2, 0) : 0),
      low = thin(Float64Array.from(pos), Uint32Array.from(I), 4, { stay: true, most, cost: (a, b, l) => hue(a, b) * l * 2e-5 });
    this.T = low.of.map((o, j) => {
      const t = this.T[o], L = [0, 1, 2].map(k => low.idx[j * 3 + k]);
      return [...L.map((i, k) => {
        const p = [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]];
        if (I[o * 3 + k] === i) return t[k];
        // it has moved to another corner: the one there that faces its way
        const near = !t[3] && C[i].reduce((a, q) => (!a || V.dot(q.n, t[k].n) > V.dot(a.n, t[k].n) ? q : a), null);
        return near && V.dot(near.n, t[k].n) > 0.5 ? near : new Corner(p, t[k].n, t[k].a, t[k].lay);
      }), t[3]];
    });
  }
  span(n) {
    let a = 1e9, b = -1e9;
    for (const t of this.T) for (let k = 0; k < 3; k++) { const s = V.dot(n, t[k].p); a = min(a, s); b = max(b, s); }
    return [a, b];
  }
}
const inside = (p, R) => { let c = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) if (R[i][1] > p[1] !== R[j][1] > p[1] && p[0] < ((R[j][0] - R[i][0]) * (p[1] - R[i][1])) / (R[j][1] - R[i][1]) + R[i][0]) c = !c; return c; };
// an outline with holes in it, cut into triangles ear by ear. L: [outline, hole, …], each of { x: [a, b], … }
export function ears(L) {
  const area = R => R.reduce((s, q, i) => { const r = R[(i + 1) % R.length]; return s + q.x[0] * r.x[1] - r.x[0] * q.x[1]; }, 0), turn = (a, b, c) => (b.x[0] - a.x[0]) * (c.x[1] - a.x[1]) - (b.x[1] - a.x[1]) * (c.x[0] - a.x[0]);
  let R = area(L[0]) > 0 ? L[0].slice() : L[0].slice().reverse();
  const H = L.slice(1).map(h => (area(h) < 0 ? h.slice() : h.slice().reverse()));
  H.sort((a, b) => Math.max(...b.map(q => q.x[0])) - Math.max(...a.map(q => q.x[0])));
  const crosses = (p, q, S) => S.some((a, i) => { const b = S[(i + 1) % S.length]; if (a === p || b === p || a === q || b === q) return false; return turn(p, q, a) * turn(p, q, b) < 0 && turn(a, b, p) * turn(a, b, q) < 0; });
  for (const h of H) {
    // a bridge to the nearest corner of the outline that can be seen
    let best = null;
    for (let i = 0; i < h.length; i++) for (let j = 0; j < R.length; j++) { const d = hypot(h[i].x[0] - R[j].x[0], h[i].x[1] - R[j].x[1]); if ((!best || d < best[0]) && !crosses(h[i], R[j], R) && !crosses(h[i], R[j], h)) best = [d, i, j]; }
    if (!best) continue;
    const [, i, j] = best;
    R = [...R.slice(0, j + 1), ...h.slice(i), ...h.slice(0, i + 1), ...R.slice(j)];
  }
  const out = [], within = (p, a, b, c) => turn(a, b, p) >= -1e-14 && turn(b, c, p) >= -1e-14 && turn(c, a, p) >= -1e-14, same = (a, b) => abs(a.x[0] - b.x[0]) < 1e-9 && abs(a.x[1] - b.x[1]) < 1e-9;
  // the roundest ear first. After each only its neighbours are looked at again, and all of them only when there seems to be none left
  const n = R.length, up = R.map((_, i) => (i + 1) % n), dn = R.map((_, i) => (i + n - 1) % n), good = new Float64Array(n), look = i => {
    const a = R[dn[i]], b = R[i], c = R[up[i]], s = turn(a, b, c);
    if (s <= 1e-13) return abs(s) <= 1e-13 ? 0 : -1;
    const x0 = min(a.x[0], b.x[0], c.x[0]) - 1e-9, x1 = max(a.x[0], b.x[0], c.x[0]) + 1e-9, y0 = min(a.x[1], b.x[1], c.x[1]) - 1e-9, y1 = max(a.x[1], b.x[1], c.x[1]) + 1e-9;
    for (let j = up[up[i]]; j !== dn[i]; j = up[j]) {
      const q = R[j], [x, y] = q.x;
      if (x < x0 || x > x1 || y < y0 || y > y1 || same(q, a) || same(q, b) || same(q, c)) continue;
      if (within(q, a, b, c)) return -1;
    }
    return s / max((a.x[0] - b.x[0]) ** 2 + (a.x[1] - b.x[1]) ** 2, (c.x[0] - b.x[0]) ** 2 + (c.x[1] - b.x[1]) ** 2, (a.x[0] - c.x[0]) ** 2 + (a.x[1] - c.x[1]) ** 2);
  };
  let left = n, at = 0;
  const all = () => { for (let i = at, k = 0; k < left; k++, i = up[i]) good[i] = look(i); }, best = () => { let e = -1; for (let i = at, k = 0; k < left; k++, i = up[i]) if (good[i] >= 0 && (e < 0 || good[i] > good[e])) e = i; return e; };
  all();
  while (left > 3) {
    let i = best();
    if (i < 0 || good[i] === 0) { all(); i = best(); }
    if (i < 0) break;
    const a = dn[i], c = up[i];
    if (turn(R[a], R[i], R[c]) > 1e-13) out.push([R[a], R[i], R[c]]);
    up[a] = c;
    dn[c] = a;
    left--;
    at = a;
    good[a] = look(a);
    good[c] = look(c);
  }
  if (left === 3 && turn(R[dn[at]], R[at], R[up[at]]) > 1e-13) out.push([R[dn[at]], R[at], R[up[at]]]);
  return out;
}
// the same corners and the same outline, but no slivers: where two triangles are rounder with their common side turned the other way, it is turned
function rounder(F, rim) {
  const turn = (a, b, c) => (b.x[0] - a.x[0]) * (c.x[1] - a.x[1]) - (b.x[1] - a.x[1]) * (c.x[0] - a.x[0]), wide = (a, b, c) => { const u = [a.x[0] - c.x[0], a.x[1] - c.x[1]], v = [b.x[0] - c.x[0], b.x[1] - c.x[1]]; return Math.atan2(abs(u[0] * v[1] - u[1] * v[0]), u[0] * v[0] + u[1] * v[1]); };
  for (let k = 0; k < 60; k++) {
    const E = new Map(), used = new Uint8Array(F.length);
    let any = false;
    F.forEach((t, i) => { for (let j = 0; j < 3; j++) { const u = t[j].v.id, w = t[(j + 1) % 3].v.id, key = u < w ? u + '_' + w : w + '_' + u; E.has(key) ? E.get(key).push(i, j) : E.set(key, [i, j]); } });
    for (const [key, L] of E) {
      if (L.length !== 4 || rim.has(key) || used[L[0]] || used[L[2]]) continue;
      const [i, j, m, l] = L, a = F[i][j], b = F[i][(j + 1) % 3], c = F[i][(j + 2) % 3], d = F[m][(l + 2) % 3];
      if (c.v.id === d.v.id || wide(a, b, c) + wide(a, b, d) < PI + 1e-6 || turn(c, a, d) < 1e-12 || turn(d, b, c) < 1e-12) continue;
      F[i] = [c, a, d];
      F[m] = [d, b, c];
      used[i] = used[m] = 1;
      any = true;
    }
    if (!any) break;
  }
  return F;
}
// sides of the filling that are longer than the tear is fine are halved, and their middles put where the tear is. The outline is left alone
function bend(F, c, up, rim) {
  for (let k = 0; k < 4; k++) {
    F = rounder(F, rim);
    const M = new Map(), long = (u, v) => {
      if (rim.has(u.v.id + '_' + v.v.id) || hypot(u.x[0] - v.x[0], u.x[1] - v.x[1]) < c.fine * 1.6) return null;
      const key = u.v.id < v.v.id ? u.v.id + '_' + v.v.id : v.v.id + '_' + u.v.id;
      if (!M.has(key)) { const x = [(u.x[0] + v.x[0]) / 2, (u.x[1] + v.x[1]) / 2], q = between(u.v, v.v, 0.5); q.p = up(...x); M.set(key, { v: q, x }); }
      return M.get(key);
    };
    const N = [];
    let any = false;
    for (const t of F) {
      const m = [long(t[0], t[1]), long(t[1], t[2]), long(t[2], t[0])], cnt = m.filter(Boolean).length;
      if (!cnt) { N.push(t); continue; }
      any = true;
      if (cnt === 3) N.push([t[0], m[0], m[2]], [m[0], t[1], m[1]], [m[2], m[1], t[2]], m);
      else {
        const r = cnt === 1 ? m.findIndex(Boolean) : (m.findIndex(x => !x) + 1) % 3, [a, b, e] = [t[r], t[(r + 1) % 3], t[(r + 2) % 3]], ab = m[r], be = m[(r + 1) % 3];
        if (cnt === 1) N.push([a, ab, e], [ab, b, e]);
        else N.push([ab, b, be], [a, ab, be], [a, be, e]);
      }
    }
    F = N;
    if (!any) break;
  }
  return F;
}
