// Things somebody built: iron plate, cut stone, boards. A field of distances rounds off every edge finer than its step, so these are laid face by face, and each lap, rivet
// and joint is where it was put. Every piece brings its own versions for a middle distance (idx3) and for far off (idx2).
import { V, TAU, clamp, fbm, hash, lerp, noise, smooth } from '../sdf.mjs';
import { join } from '../mesh.mjs';
import { some, steps } from './_growth.mjs';
const { sin, cos, abs, max, min, exp, floor } = Math;
const STONE = 0, IRON = 3, SOOT = 24;
export const FE = [0.2, 0.19, 0.2], OX = [0.4, 0.17, 0.07], DEEP = [0.23, 0.09, 0.05], BLACK = [0.045, 0.043, 0.047], FIRE = [1, 0.34, 0.055];
export const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
export const round = (n, f) => Array.from({ length: n }, (_, i) => f((i / n) * TAU, i));
const none = new Uint32Array(0);
// what stands in for something only from far off
export const faraway = m => Object.assign(m, { idx2: m.idx, idx: none, idx3: none });
// what is too small to be seen from there
export const nearby = m => Object.assign(m, { idx2: none, idx3: none });
// any number of pieces as one
export const one = (...L) => {
  L = L.flat(9).filter(Boolean);
  while (L.length > 1) {
    const M = [];
    for (let i = 0; i < L.length; i += 200) {
      M.push(join(L.slice(i, i + 200)));
      for (const k of ['ats', 'src', 'par']) delete M[M.length - 1][k];
    }
    L = M;
  }
  return L[0];
};

// a net of faces. at(p, q): [place, which way it faces], look(p, q): its paint. far, mid: which columns and rows are left at a distance, [[…], […]], or null for nothing at all
export function net(P, Q, at, look, far = null, mid = far) {
  const n = (P + 1) * (Q + 1), m = { pos: new Float32Array(n * 3), nrm: new Float32Array(n * 3), col: new Float32Array(n * 4), mat: new Float32Array(n * 4), lay: new Uint8Array(n), scl: new Float32Array(n) }, all = k => Array.from({ length: k + 1 }, (_, i) => i);
  for (let q = 0, i = 0; q <= Q; q++)
    for (let p = 0; p <= P; p++, i++) {
      const [x, N] = at(p, q), l = look(p, q, x);
      m.pos.set(x, i * 3);
      m.nrm.set(V.norm(N), i * 3);
      m.col.set([...l.c, l.rough === undefined ? 0.6 : l.rough], i * 4);
      m.mat.set([l.ao === undefined ? 1 : l.ao, l.metal || 0, l.glow || 0, l.soft || 0], i * 4);
      m.lay[i] = l.lay || 0;
      m.scl[i] = l.scl || 4;
    }
  m.idx = some(P, all(P), all(Q));
  m.idx2 = far ? some(P, far[0], far[1]) : none;
  m.idx3 = mid ? some(P, mid[0], mid[1]) : none;
  return m;
}
// loose triangles over places that all have a normal of their own. inside: a point they all turn their backs on, or else their normals say which way they face.
// big: how many of them, from the first, are still there far off
function faces(pts, tris, look, inside, big = tris.length) {
  const n = pts.length, m = { pos: Float32Array.from(pts.flatMap(p => p[0])), nrm: Float32Array.from(pts.flatMap(p => V.norm(p[1]))), col: new Float32Array(n * 4), mat: new Float32Array(n * 4), lay: new Uint8Array(n), scl: new Float32Array(n) };
  pts.forEach(([x, N, tag], i) => {
    const l = look(x, N, tag);
    m.col.set([...l.c, l.rough === undefined ? 0.6 : l.rough], i * 4);
    m.mat.set([l.ao === undefined ? 1 : l.ao, l.metal || 0, l.glow || 0, l.soft || 0], i * 4);
    m.lay[i] = l.lay || 0;
    m.scl[i] = l.scl || 4;
  });
  const idx = [];
  for (const [a, b, c] of tris) {
    const A = pts[a][0], f = V.cross(V.sub(pts[b][0], A), V.sub(pts[c][0], A)), out = V.dot(f, inside ? V.sub(A, inside) : V.add(V.add(pts[a][1], pts[b][1]), pts[c][1]));
    idx.push(a, ...(out < 0 ? [c, b] : [b, c]));
  }
  m.idx = m.idx3 = Uint32Array.from(idx);
  m.idx2 = m.idx.slice(0, big * 3);
  return m;
}

// one square block: c its middle, h half its size, F its axes, bev how wide its edges are broken, knocked how far its corners are off. bare: sides nobody sees, as '-y'
export function block(c, h, look, { F = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], bev = 0.03, knocked = 0, bare = [], s = 1 } = {}) {
  const pts = [], tris = [], id = {}, shift = {};
  const world = q => V.mad(V.mad(V.mad(c, F[0], q[0]), F[1], q[1]), F[2], q[2]);
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) shift[[x, y, z]] = [0, 1, 2].map(k => knocked * (hash(x * 3 + k, y * 5, z * 7, s) - 0.5) * 2 * h[k]);
  for (let a = 0; a < 3; a++)
    for (const S of [-1, 1])
      for (const u of [-1, 1])
        for (const v of [-1, 1]) {
          const g = [0, 0, 0], b = (a + 1) % 3, d = (a + 2) % 3;
          g[a] = S;
          g[b] = u;
          g[d] = v;
          const q = [0, 1, 2].map(k => g[k] * (h[k] - (k === a ? 0 : min(bev, h[k] * 0.6))) + shift[g][k]), N = [0, 0, 0];
          N[a] = S;
          id[[a, g]] = pts.length;
          pts.push([world(q), V.add(V.add(V.mul(F[0], N[0]), V.mul(F[1], N[1])), V.mul(F[2], N[2])), a]);
        }
  const name = ['x', 'y', 'z'], gone = (a, S) => bare.includes((S < 0 ? '-' : '+') + name[a]);
  const corner = (a, S, u, v) => {
    const g = [0, 0, 0];
    g[a] = S;
    g[(a + 1) % 3] = u;
    g[(a + 2) % 3] = v;
    return id[[a, g]];
  };
  // its six sides, then the edges between them, then the corners
  for (let a = 0; a < 3; a++)
    for (const S of [-1, 1]) if (!gone(a, S)) {
      const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => corner(a, S, u, v));
      tris.push([q[0], q[1], q[2]], [q[0], q[2], q[3]]);
    }
  const big = tris.length;
  for (let a = 0; a < 3; a++) {
    const b = (a + 1) % 3;
    for (const S of [-1, 1])
      for (const u of [-1, 1]) if (!gone(a, S) && !gone(b, u)) {
        const A = corner(a, S, u, -1), B = corner(a, S, u, 1), C = corner(b, u, 1, S), D = corner(b, u, -1, S);
        tris.push([A, B, C], [A, C, D]);
      }
  }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) if (![x, y, z].some((S, a) => gone(a, S))) tris.push([0, 1, 2].map(a => id[[a, [x, y, z]]]));
  return faces(pts, tris, look, c, big);
}
// a broken lump with eight flat faces. r: about how large
export function lump(p, r, s, look) {
  const C = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [-1, 0, 0], [0, -1, 0], [0, 0, -1]].map((d, i) => V.mad(V.mad(p, d, r * lerp(0.55, 1.25, hash(s, i, 21)) * (d[1] ? 0.75 : 1)), [hash(s, i, 22) - 0.5, hash(s, i, 23) - 0.5, hash(s, i, 24) - 0.5], r * 0.7)), pts = [], tris = [];
  for (const x of [0, 3]) for (const y of [1, 4]) for (const z of [2, 5]) {
    const f = [C[x], C[y], C[z]], N = V.cross(V.sub(f[1], f[0]), V.sub(f[2], f[0])), k = V.dot(N, V.sub(f[0], p)) < 0 ? -1 : 1, o = pts.length;
    for (const q of f) pts.push([q, V.mul(N, k), o / 3]);
    tris.push([o, o + 1, o + 2]);
  }
  return faces(pts, tris, look, p);
}
// a flat piece cut to an outline (convex, [x, y]…), t thick. to(x, y, z): where that is in the world
export function sawn(line, t, to, look) {
  const n = line.length, e = 1e-3, pts = [], tris = [], O = to(...line.reduce((a, p) => [a[0] + p[0] / n, a[1] + p[1] / n], [0, 0]), 0), dir = ([x, y], z, d) => V.sub(to(x + d[0] * e, y + d[1] * e, z + d[2] * e), to(x, y, z));
  for (const s of [1, -1]) {
    const o = pts.length;
    for (const p of line) pts.push([to(...p, (s * t) / 2), dir(p, 0, [0, 0, s]), s]);
    for (let i = 1; i < n - 1; i++) tris.push([o, o + i, o + i + 1]);
  }
  for (let i = 0; i < n; i++) {
    const a = line[i], b = line[(i + 1) % n], N = [b[1] - a[1], a[0] - b[0], 0], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], o = pts.length;
    for (const [p, s] of [[a, 1], [b, 1], [b, -1], [a, -1]]) pts.push([to(...p, (s * t) / 2), dir(m, 0, N), 0]);
    tris.push([o, o + 1, o + 2], [o, o + 2, o + 3]);
  }
  return faces(pts, tris, look, O);
}
// a straight round bar of so many sides
export function rod(a, b, r, look, sides = 4) {
  const T = V.norm(V.sub(b, a)), X = V.norm(V.cross(T, abs(T[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), Y = V.cross(X, T);
  return net(sides, 1, (p, q) => {
    const f = (-p / sides) * TAU, N = V.add(V.mul(X, cos(f)), V.mul(Y, sin(f)));
    return [V.mad(q ? b : a, N, r), N];
  }, (p, q, x) => look(x, q));
}

// iron that has stood in the wet. s: which piece, d: how far below a lap it is (rust runs down from every one), soot: 0..1
export const iron = ([x, y, z], { s = 1, d = 0.3, soot = 0, dry = 0 } = {}) => {
  const run = noise(x * 5.5, y * 0.35, z * 5.5, s) + 0.5 * noise(x * 12, y * 0.6, z * 12, s + 1), old = fbm(x * 1.8, y * 0.8, z * 1.8, 3, s + 3), k = 0.86 + 0.3 * noise(x * 3, y * 2.4, z * 3, s + 5);
  const ox = clamp(1.1 * smooth(-0.02, 0.4, old - dry) + 0.9 * exp(-d / 0.6) * smooth(0.0, 0.32, run)), b = clamp(soot + 0.25 * run * smooth(0, 0.3, soot));
  return { c: mix(mix(FE, mix(DEEP, OX, smooth(-0.2, 0.35, run + old)), ox), BLACK, b * 0.88).map(v => v * k), rough: lerp(lerp(0.5, 0.82, ox), 0.95, b), metal: 0.8 * (1 - ox * 0.8) * (1 - b * 0.8), lay: b > 0.7 ? SOOT : IRON, scl: 2.4 };
};
// round rivet heads. L: [place, which way out, how large]
export function rivets(L, look) {
  const pts = [], tris = [];
  for (const [p, out, r = 0.042] of L) {
    const N = V.norm(out), X = V.norm(V.cross(abs(N[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], N)), Y = V.cross(N, X), o = pts.length;
    for (let j = 0; j < 4; j++) {
      const f = (j + 0.5) * (TAU / 4), u = V.add(V.mul(X, cos(f)), V.mul(Y, sin(f)));
      pts.push([V.mad(V.mad(p, u, r), N, -0.004), V.mad(N, u, 1.4), 0]);
      tris.push([o + j, o + ((j + 1) % 4), o + 4]);
    }
    pts.push([V.mad(p, N, r * 0.75), N, 1]);
  }
  return nearby(faces(pts, tris, (x, N, top) => { const l = look(x); return { ...l, c: l.c.map(v => v * (top ? 1.7 : 0.75)), rough: 0.45, ao: top ? 1 : 0.6, lay: IRON, scl: 3 }; }));
}

// ───── round things
const all = (n, k) => Array.from({ length: k + 1 }, (_, i) => Math.round((i * n) / k));
// turned on a wheel, or laid in rings. line: [how high, how wide] from its foot over its rim and back in, P: how many sides, off(a, y): what it is out of round. far, mid: which rings are left at a distance
export function turned(line, P, look, { off = () => 0, far = null, mid = far } = {}) {
  const Q = line.length - 1, slope = i => { const a = line[max(0, i - 1)], b = line[min(Q, i + 1)]; return [b[0] - a[0], a[1] - b[1]]; };
  return net(P, Q, (p, q) => {
    const a = (p / P) * TAU, [y, R] = line[q], r = R + off(a, y), [o, u] = slope(q), S = sin(a), C = cos(a);
    return [[S * r, y, C * r], [S * o, u, C * o]];
  }, (p, q, x) => look(x, (p / P) * TAU, q), far && [all(P, P >> 1), far], mid && [all(P, P >> 1), mid]);
}
// an iron hoop round something as wide as wide(y), from angle a0 to a1. half: half its height, out: how far it stands off
export const hoop = (wide, y, look, { a0 = 0, a1 = TAU, n = 20, half = 0.05, out = 0.05 } = {}) => net(n, 3, (p, q) => {
  const a = lerp(a0, a1, p / n), h = [-half, -half * 0.9, half * 0.9, half][q], R = wide(y + h, a) + (q % 3 ? out : 0.005);
  return [[sin(a) * R, y + h, cos(a) * R], [sin(a), [-2, -0.35, 0.35, 2][q], cos(a)]];
}, (p, q, x) => ({ ...look(x), ao: q % 3 ? 1 : 0.5 }), [all(n, n >> 1), [1, 2]], [all(n, n >> 1), [0, 1, 2, 3]]);
// an iron bar that lies up the side of it at angle a, through the heights Y. w: half its width, taper: how much of that it loses on the way up
export const stave = (wide, a, Y, look, { w = 0.046, out = 0.072, taper = 0.3 } = {}) => net(3, Y.length - 1, (p, q) => {
  const y = Y[q], R = wide(y, a) + (p % 3 ? out : 0.02), b = a + ([-w, -w * 0.78, w * 0.78, w][p] * (1 - (taper * q) / (Y.length - 1))) / R, t = [-1.6, -0.25, 0.25, 1.6][p], u = (wide(y - 0.08, a) - wide(y + 0.08, a)) / 0.16;
  return [[sin(b) * R, y, cos(b) * R], [sin(b) + t * cos(b), u, cos(b) - t * sin(b)]];
}, (p, q, x) => ({ ...look(x, Y[Y.length - 1] - Y[q]), ao: p % 3 ? 1 : 0.5 }), [[1, 2], all(Y.length - 1, (Y.length - 1) >> 1)], [[0, 1, 2, 3], all(Y.length - 1, Y.length - 1)]);
// where its ends are drawn together: two lugs and the bolt through them, at angle a and height y, R out
export const clasp = (a, y, R, look) => {
  const T = [cos(a), 0, -sin(a)], N = [sin(a), 0, cos(a)], F = [T, [0, 1, 0], N], c = V.mad([0, y, 0], N, R);
  return [...[-1, 1].map(s => nearby(block(V.mad(V.mad(c, T, s * 0.09), N, 0.035), [0.018, 0.045, 0.05], look, { F, bev: 0.008, bare: ['-z'] }))), nearby(rod(V.mad(V.mad(c, T, -0.17), N, 0.045), V.mad(V.mad(c, T, 0.17), N, 0.045), 0.014, look))];
};

// ───── iron plate, riveted up in courses. wide(y): how wide it is, lean(y): where its middle is, dent(a, y): how far it was beaten in, soot: where that begins and where all is black
export const plated = ({ wide, lean = () => [0, 0], dent = () => 0, soot: [S0, S1], sides: SIDES = 24 }) => {
  const on = (a, y, out = 0) => {
    const [x, z] = lean(y), R = wide(y) + dent(a, y) + out;
    return [x + sin(a) * R, y, z + cos(a) * R];
  };
  const paint = (a, y, d, s) => iron([sin(a), y, cos(a)], { s, d, soot: smooth(S0, S1, y) });
  // rivets: [round, up, how far out, how large]
  const heads = L => rivets(L.map(([a, y, out, r]) => [on(a, y, out), [sin(a), 0, cos(a)], r]), x => paint(Math.atan2(x[0], x[2]), x[1], 0.3, 11));
  // round it at heights ys[q], out[q] beyond its own width, up[q]: how far that ring faces up or down
  const ring = (rows, look, far, mid) => {
    const Q = rows.length - 1;
    return net(SIDES, Q, (p, q) => {
      const a = (p / SIDES) * TAU, [o, y, up = 0, inward = 0] = rows[q];
      return [on(a, y, o), [sin(a) * (inward ? -1 : 1), up, cos(a) * (inward ? -1 : 1)]];
    }, (p, q, x) => look((p / SIDES) * TAU, rows[q], q, x), far && [steps(SIDES, SIDES / 3), far], (mid || far) && [steps(SIDES, SIDES / 2), mid || far]);
  };
  // the courses, every other one inside its neighbours, each with a seam up its side. nail: gets the rivets, hot: how high light comes out from under the laps
  const courses = (Y, nail, { seams = 7, laps = 18, nv = 5, hot = 0 } = {}) => {
    const L = [], n = Y.length - 1;
    for (let k = 0; k < n; k++) {
      const y0 = Y[k] - 0.05, y1 = Y[k + 1] + 0.05, out = k & 1 ? 0 : 0.045, ph = k * 1.9 + 0.4, H = i => lerp(y0, y1, i / nv), slope = (wide(y0) - wide(y1)) / (y1 - y0);
      L.push(net(SIDES, nv, (p, q) => { const a = (p / SIDES) * TAU, e = 0.12, x = on(a, H(q), out), X = V.sub(on(a + e, H(q)), on(a - e, H(q))), Z = V.sub(on(a, H(q) + 0.15), on(a, H(q) - 0.15)); return [x, V.cross(X, Z)]; }, (p, q) => ({ ...paint((p / SIDES) * TAU, H(q), y1 - H(q), k * 7), ao: k & 1 ? 0.45 + 0.55 * smooth(0, 0.18, min(q / nv, 1 - q / nv)) : 1 }), [steps(SIDES, SIDES / 3), [0, nv]], [steps(SIDES, SIDES / 2), [0, nv >> 1, nv]]));
      // the edges of the outer courses. Low down, light comes out from under them
      if (!(k & 1)) for (const [y, low] of [[y0, 1], [y1, 0]]) {
        L.push(ring(low ? [[-0.002, y, -9], [out, y, -9]] : [[out, y, 9], [-0.002, y, 9]], (a, [o]) => {
          const h = low && y < hot ? smooth(hot, hot * 0.2, y) * smooth(-0.1, 0.25, noise(sin(a) * 2, y, cos(a) * 2, 17)) : 0;
          return { c: mix(FE, [1, 0.3, 0.05], h), rough: 0.6, metal: 0.4 * (1 - h), glow: 0.9 * h, ao: 0.7, lay: IRON, scl: 2 };
        }, null));
        nail.push(...round(laps, a => [a + k * 0.1, y + (low ? 0.05 : -0.05), out]));
      }
      // the seam up its side: a strap with a row of rivets on either hand
      const W = [-0.115, -0.1, 0.1, 0.115];
      L.push(net(3, 3, (p, q) => { const a = ph + W[p] / wide(Y[k]), y = lerp(y0 + 0.1, y1 - 0.1, q / 3), t = [-1.2, -0.25, 0.25, 1.2][p]; return [on(a, y, out + (p % 3 ? 0.03 : 0)), [sin(a) + t * cos(a), slope, cos(a) - t * sin(a)]]; }, (p, q) => ({ ...paint(ph, lerp(y0, y1, q / 3), (1 - q / 3) * 1.3, k * 7 + 3), ao: p % 3 ? 1 : 0.5 }), null, [[0, 1, 2, 3], [0, 3]]));
      for (let i = 0; i < seams; i++) for (const q of [-0.065, 0.065]) nail.push([ph + q / wide(Y[k]), lerp(y0 + 0.16, y1 - 0.16, i / (seams - 1)), out + 0.029, 0.03]);
    }
    return L;
  };
  return { on, paint, heads, ring, courses };
};

// ───── cut stone
const TINT = [[0.3, 0.245, 0.2], [0.24, 0.225, 0.22], [0.34, 0.2, 0.15], [0.27, 0.235, 0.2]];
// the colour of the stone i at a place. black: how much soot is on it, ash: how much of what settles
export const grain = (p, i, black = 0, ash = 0) => {
  const n = fbm(p[0] * 3, p[1] * 3, p[2] * 3, 3, 33), k = 0.75 + 0.5 * hash(i, 1, 31);
  return mix(mix(TINT[(hash(i, 2, 31) * 4) | 0], [0.085, 0.078, 0.082], clamp(0.7 * smooth(-0.15, 0.35, n) + black)).map(c => c * k), [0.3, 0.27, 0.25], ash);
};
// one in a round wall, from angle a0 to a1 and height y0 to y1, R how far out its foot and its head are, i which one. ledge: how much of its top is seen, mid: with a column in
// the middle, for a long one, bev: how wide its edges are broken. hot(a, y): how much fire shows round its edges. bold: from far off only its face is left, and what is behind it shows in the joints
export const stone = (a0, a1, y0, y1, [R0, R1], i, { ledge = 0, hot = () => 0, black = () => 0, ao = () => 1, mid = false, bev = 0.032, bold = false } = {}) => {
  const g = 0.012 / R0, b = bev / R0, A = [a0 + g, a0 + g + b, ...(mid ? [(a0 + a1) / 2] : []), a1 - g - b, a1 - g], P = A.length - 1, H = [y0 + 0.008, y0 + 0.008 + bev, y1 - 0.004 - bev, y1 - 0.004, ...(ledge ? [y1 - 0.004] : [])], Q = H.length - 1;
  const off = 0.035 * (hash(i, 3, 31) - 0.5), chip = [0, 1].map(q => (hash(i, q, 41) > 0.72 ? 0.02 + 0.05 * hash(i, q, 43) : 0)), rim = bev * 0.85, slope = (R0 - R1) / (y1 - y0);
  return net(P, Q, (p, q) => {
    const a = A[p], y = H[q], side = p === 0 ? -1 : p === P ? 1 : 0, up = q === 0 ? -1 : q >= 3 ? 1 : 0, S = sin(a), C = cos(a);
    const r = lerp(R0, R1, (y - y0) / (y1 - y0)) + off - (side ? rim : 0) - (up ? rim : 0) - (q === 4 ? ledge : 0) - (q === 2 && (p === 1 || p === P - 1) ? chip[p === 1 ? 0 : 1] : 0) + 0.01 * noise(a * 9, y * 9, 3, i);
    return [[S * r, y, C * r], q === 4 ? [0, 1, 0] : [S + side * C * 0.9, slope + up * 0.9, C - side * S * 0.9]];
  }, (p, q, x) => {
    const a = A[p], y = H[q], edge = p === 0 || p === P || q === 0 || q === 3, h = edge ? hot(a, y) : 0;
    return { c: mix(grain(x, i, black(a, y), q > 2 ? 0.45 : 0), FIRE, h), rough: 0.86, glow: 0.62 * h, ao: (edge ? 0.6 : 1) * ao(a, y), lay: STONE, scl: 2.6 };
  }, bold ? [[1, P - 1], [1, 2]] : [[0, P], ledge ? [0, 3, 4] : [0, 3]], [[1, P - 1], ledge ? [0, 2, 3, 4] : [0, 1, 2, 3]]);
};
