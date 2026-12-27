// What the Long Kelp is made of: stems as thick as a mast, their bark, roots that have hold of the ground, long blades and the floats that hold them up.
// Everything but the roots is laid strip by strip and brings its own versions for a middle distance (idx3) and for far off (idx2).
// A soft vertex (soft above .6) streams with the current by as many metres as its metal says, times 1.35 (VS_MAIN in src/core/shaders.js).
import { Group, TAU, V, clamp, curve, fbm, hash, lerp, noise, rope, smooth } from '../sdf.mjs';
import { make, sheet } from '../mesh.mjs';
import { far as lods, stalk, steps } from './_growth.mjs';
import { crag, weather } from './_rock.mjs';
const { sin, cos, abs, hypot, max, min, pow, sqrt, PI } = Math;
export const HIDE = 6, KELP = 13, WAX = 18, BARNACLE = 21, MOSS = 29, BARK = 43, TOP = 43.6, dir = a => [sin(a), 0, cos(a)]; // TOP: how high the sea is
const none = new Uint32Array(0), blend = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));

// a thick stem along at(y), as thick as r(y, a) at the angle a round it, counted from the way it looks out: out(y). Where stems are bound up into a trunk only the side that looks
// out is made: half(y) is how far it goes to either hand, PI all the way round. rows: the heights of its rings, mid and few: [how many sides, how many lengths] at a distance
export function stem(at, r, out, look, { sides = 8, rows, half = () => PI, mid = [5, 9], few = [3, 5] }) {
  const n = rows.length - 1, up = v => {
    const x = clamp(v) * n, i = min(n - 1, x | 0);
    return lerp(rows[i], rows[i + 1], x - i);
  };
  const F = y => {
    const T = V.norm(V.sub(at(y + 0.2), at(y - 0.2))), O = out(y), X = V.norm(V.mad(O, T, -V.dot(O, T))); // over a span, or its rings cross where it bends
    return [at(y), X, V.cross(T, X)];
  };
  const place = (u, v) => {
    const y = up(v), [p, X, Y] = F(y), a = (u * 2 - 1) * half(y), N = V.add(V.mul(X, cos(a)), V.mul(Y, sin(a)));
    return [V.mad(p, N, r(y, a)), N, y, a];
  };
  return lods(sheet(sides, n, (u, v) => place(u, v)[0], (u, v) => look(...place(u, v))), sides, steps(sides, few[0]), steps(n, few[1]), steps(sides, mid[0]), steps(n, mid[1]));
}

// a blade. It leaves p along the heading a, rises, bends over and hangs (rise, fall: the two slopes), and the shader lets it stream. Its edges are frilled and it is wrung a little.
// wring: how much. rows: how many it has, mid and few: which columns and rows are left at a distance
export function blade(p, a, len, wide, rise, fall, look, s, { rows = 7, mid = [[0, 1, 2], steps(rows, 4)], few = [[0, 2], steps(rows, 3)], wring = 1 } = {}) {
  const out = [sin(a), 0, cos(a)], S0 = [cos(a), 0, -sin(a)], n = 18, C = [p], T = [], yaw = 0.9 * (hash(s, 1) - 0.5);
  for (let i = 0; i <= n; i++) {
    const v = i / n, e = lerp(rise, fall, 1 - pow(1 - v, 1.7)) + 0.16 * sin(v * 7 + s), d = V.add(V.mul(out, cos(e)), [0, sin(e), 0]);
    T.push(d);
    C.push(V.mad(C[i], V.norm(V.mad(d, S0, yaw * v + 0.2 * sin(v * 5 + s * 2.1))), len / n));
  }
  const get = (L, v) => {
    const x = clamp(v) * n, i = min(n - 1, x | 0);
    return V.lerp(L[i], L[i + 1], x - i);
  };
  const roll = 1.3 * wring * (hash(s, 2) - 0.5), twist = 2.6 * wring * (hash(s, 3) - 0.5), ph = hash(s, 4) * TAU, beat = (3.4 + 2 * hash(s, 5)) * len, slope = v => pow(v, 1.3);
  return lods(sheet(2, rows, (u, v0) => {
    const v = slope(clamp(v0)), t = V.norm(get(T, v)), N0 = V.cross(t, S0), g = roll + twist * v, S = V.add(V.mul(S0, cos(g)), V.mul(N0, sin(g))), N = V.cross(t, S), k = u * 2 - 1;
    const w = wide * pow(min(1, 0.08 + v / 0.3), 0.8) * (1 - pow(clamp(v), 2.4)) * (1 + 0.13 * sin(v * beat * 1.7 + ph));
    return V.mad(V.mad(get(C, v), S, k * w), N, wide * (0.5 * pow(abs(k), 1.5) * sin(v * beat + ph + (k > 0 ? 2.3 : 0)) * smooth(0, 0.2, v) + 0.2 * (abs(k) - 1)));
  }, (u, v) => ({ lay: KELP, scl: 1.1, rough: 0.34, ...look(u, slope(v), v), metal: min(1, (0.75 * len * pow(slope(v), 1.2)) / 1.35) })), 2, ...few, ...mid);
}

// the float that holds a blade up: a pear with a tail at either end. glow: how much light is in it. fine: rounder, for one that he passes close by. lit: it is there from far away too
export function pear(p, d, len, r, c, { glow = 0, fine = false, lit = glow > 0.3 } = {}) {
  const X = V.norm(V.cross(d, [0.2, 0.1, 1])), Y = V.cross(X, d), n = fine ? 6 : 4, rings = fine ? [[0.24, 0.55, -0.75], [0.62, 1, 0.1], [0.86, 0.7, 0.75]] : [[0.6, 1, 0.1]], pos = [...p, ...V.mad(p, d, len)], nrm = [...V.mul(d, -1), ...d], hot = [0.45, 0.6], idx = [], last = 2 + (rings.length - 1) * n;
  rings.forEach(([v, w, t], j) => {
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5 * j) / n) * TAU, q = V.add(V.mul(X, cos(a)), V.mul(Y, sin(a))), A = 2 + j * n + i, B = 2 + j * n + ((i + 1) % n);
      pos.push(...V.mad(V.mad(p, d, len * v), q, r * w));
      nrm.push(...V.norm(V.mad(q, d, t)));
      hot.push(j ? 1 : 0.8);
      if (!j) idx.push(0, A, B);
      else idx.push(A - n, A, B - n, B - n, A, B);
      if (A >= last) idx.push(1, B, A);
    }
  });
  const m = n >> 1, w = 2 + (rings.length > 1 ? n : 0), N = hot.length, [a, b, e] = [0, (n / 3) | 0, ((2 * n) / 3 + 0.5) | 0].map(i => w + i);
  return {
    pos: Float32Array.from(pos), nrm: Float32Array.from(nrm), col: Float32Array.from(hot.flatMap(h => [...c.map(v => v * lerp(0.55, 1, h)), 0.3])), mat: Float32Array.from(hot.flatMap(h => [0.9, 0, glow * h, 0.62])),
    lay: new Uint8Array(N).fill(glow ? WAX : KELP), scl: new Float32Array(N).fill(3), idx: Uint32Array.from(idx),
    idx3: Uint32Array.of(0, a, b, 0, b, e, 0, e, a, 1, b, a, 1, e, b, 1, a, e), idx2: lit ? Uint32Array.of(0, w, w + m, 1, w + m, w) : none,
  };
}

// the bark of the great kelp at a place that looks along N. deep: how far down in a fold it lies, 0..1, green: how much more or less grows on it, foot: how high up its foot still tells
export const bark = ([x, y, z], N, s = 1, { deep = 0, green = 0, foot = 1 } = {}) => {
  const n = fbm(x * 1.5, y * 0.5, z * 1.5, 3, s), f = noise(x * 5, y * 0.9, z * 5, s + 3), low = smooth(3.4 * foot, 0.2, y), high = smooth(6, 22, y);
  let c = blend([0.31, 0.225, 0.145], [0.55, 0.42, 0.18], smooth(-0.32, 0.36, n));
  c = blend(c, [0.5, 0.45, 0.17], 0.6 * high); // young wood is greener and lies in the light
  c = blend(c, [0.29, 0.15, 0.16], clamp(0.75 * deep + 0.3 * smooth(0.1, 0.4, -n)));
  c = V.mul(c, 0.92 + 0.34 * f - 0.3 * deep);
  const film = smooth(0.0, 0.5, fbm(x * 1.2 + 3.1, y * 0.75, z * 1.2, 3, s + 9) + 0.36 * low + 0.4 * N[1] + green - 0.22 * high); // a green film where it is wet
  c = blend(c, V.mul([0.35, 0.36, 0.14], 0.85 + 0.5 * f), film * 0.72);
  return { c, rough: lerp(0.46, 0.66, film), ao: 1 - 0.62 * deep, soft: 0.02, lay: BARK, scl: 1.05 };
};

// something that grew over a surface: a pelt of moss, a crust of shells. at(x, y): the place on it and which way it looks, x and y metres from the middle. rx, ry: how far it goes, h: how
// thick it is. Its rim is ragged, takes on the colour of what lies under it (bare, a paint like look) and goes in under its skin
export function pelt(at, rx, ry, h, look, bare, s, { spokes = 9 } = {}) {
  const rim = Array.from({ length: spokes }, (_, i) => (i & 1 ? 0.5 : 0.8) + 0.4 * hash(i, 1, s)), R = [0.45, 0.8, 1], H = [1, 0.7, -0.4], n = 1 + spokes * 3, m = { pos: new Float32Array(n * 3), nrm: new Float32Array(n * 3), col: new Float32Array(n * 4), mat: new Float32Array(n * 4), lay: new Uint8Array(n), scl: new Float32Array(n) };
  const place = (i, j) => { const a = ((i + spokes) % spokes / spokes) * TAU, k = R[j] * lerp(1, rim[(i + spokes) % spokes], 0.35 + 0.65 * R[j]), [p, N] = at(cos(a) * rx * k, sin(a) * ry * k); return [V.mad(p, N, h * H[j]), N]; };
  const put = (i, p, N, q, last) => {
    const l = look(p, N, q), b = bare(p, N), k = smooth(0.5, 1, q);
    m.pos.set(p, i * 3);
    m.nrm.set(N, i * 3);
    m.col.set([...blend(l.c, b.c, k * 0.85), lerp(l.rough, b.rough, k)], i * 4);
    m.mat.set([lerp(1, 0.7, smooth(0.4, 0.8, q) * smooth(1, 0.8, q)) * lerp(1, b.ao === undefined ? 1 : b.ao, k), 0, 0, lerp(l.soft || 0, 0, k)], i * 4);
    m.lay[i] = last ? b.lay : l.lay;
    m.scl[i] = last ? b.scl : l.scl;
  };
  const [c, N0] = at(0, 0), idx = [], mid = [], few = [], id = (j, i) => 1 + j * spokes + (i % spokes);
  put(0, V.mad(c, N0, h), N0, 0);
  for (let i = 0; i < spokes; i++) {
    for (let j = 0; j < 3; j++) {
      const [p, N] = place(i, j), out = V.norm(V.sub(p, c));
      put(id(j, i), p, V.norm(V.mad(N, out, [0.25, 0.6, 0.35][j])), R[j], j === 2);
    }
    idx.push(0, id(0, i), id(0, i + 1));
    for (let j = 0; j < 2; j++) idx.push(id(j, i), id(j + 1, i), id(j + 1, i + 1), id(j, i), id(j + 1, i + 1), id(j, i + 1));
    mid.push(0, id(1, i), id(1, i + 1), id(1, i), id(2, i), id(2, i + 1), id(1, i), id(2, i + 1), id(1, i + 1));
    if (i % 2 === 0) few.push(0, id(1, i), id(1, min(i + 2, spokes)));
  }
  const X = i => m.pos.slice(i * 3, i * 3 + 3);
  if (V.dot(V.cross(V.sub(X(idx[1]), X(0)), V.sub(X(idx[2]), X(0))), N0) < 0) for (const L of [idx, mid, few]) for (let t = 0; t < L.length; t += 3) [L[t], L[t + 1]] = [L[t + 1], L[t]];
  return Object.assign(m, { idx: Uint32Array.from(idx), idx3: Uint32Array.from(mid), idx2: Uint32Array.from(few) });
}
export const moss = ([x, y, z], N, q, s = 1) => {
  const f = noise(x * 6, y * 6, z * 6, s), g = fbm(x * 1.7, y * 1.7, z * 1.7, 2, s + 1);
  return { c: V.mul(blend(blend([0.27, 0.25, 0.1], [0.39, 0.37, 0.13], smooth(-0.3, 0.3, g)), [0.47, 0.43, 0.17], 0.5 * smooth(0.7, 0, q)), 0.88 + 0.4 * f), rough: 0.86, soft: 0.2, lay: MOSS, scl: 1.7 };
};
export const crust = ([x, y, z], N, q, s = 1) => {
  const f = noise(x * 7, y * 7, z * 7, s);
  return { c: V.mul(blend([0.5, 0.47, 0.42], [0.38, 0.31, 0.35], smooth(0, 0.4, f)), 0.85 + 0.3 * f), rough: 0.8, lay: BARNACLE, scl: 1.9 };
};
// a tuft of red weed: short narrow fronds out of p, which looks along N, each bent its own way
export function tuft(p, N, size, s, { n = 7 } = {}) {
  const X = V.norm(V.cross(N, [0.1, 1, 0.2])), Y = V.cross(X, N), L = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + hash(s, i, 3), d = V.norm(V.add(V.mul(N, 0.55 + 0.6 * hash(s, i, 4)), V.add(V.mul(X, cos(a) * 0.75), V.mul(Y, sin(a) * 0.75 - 0.15)))), S = V.norm(V.cross(d, V.mad(N, X, 0.6 * sin(i * 2.1)))), len = size * lerp(0.6, 1.25, hash(s, i, 5)), w = len * 0.1, red = hash(s, i, 7), b = 0.5 * (hash(s, i, 6) - 0.5);
    L.push(lods(sheet(1, 4, (u, v) => {
      const k = u * 2 - 1, q = V.mad(V.mad(p, d, len * v), [0, 1, 0], -0.5 * len * v * v);
      return V.mad(q, S, k * w * (0.3 + 2.2 * v * (1 - 0.8 * v)) + b * len * v * v + 0.05 * len * sin(v * 9 + i));
    }, (u, v) => ({ c: V.mul(blend([0.2, 0.055, 0.08], [0.46, 0.13, 0.15], v), 0.75 + 0.5 * red), rough: 0.42, soft: lerp(0.62, 0.8, v), metal: (0.6 * len * v * v) / 1.35, ao: lerp(0.5, 1, v), lay: KELP, scl: 3 })), 1, [0, 1], [0, 4], [0, 1], [0, 2, 4]));
  }
  return L;
}
// a rope wound so many times round something: wide(a): how far out it goes there, y(a): how high, r: how thick
export function coil(wide, y, r, turns, look, { n = 18, foot = [0, 0] } = {}) {
  const L = [];
  for (let t = 0; t < turns; t++) {
    const at = u => { const a = (t + u) * TAU, R = wide(a) + r * 0.55; return [foot[0] + sin(a) * R, y(a) - t * r * 1.75, foot[1] + cos(a) * R]; };
    L.push(lods(sheet(n, 3, (u, v) => { const f = lerp(-1.9, 1.9, v), a = (t + u) * TAU; return V.add(at(u), [sin(a) * cos(f) * r, sin(f) * r, cos(a) * cos(f) * r]); }, (u, v) => {
      const a = (t + u) * TAU;
      return { ...look(at(u)), ao: 1 - 0.5 * abs(v * 2 - 1), lay: 14 + (abs(cos(a)) > abs(sin(a)) ? 64 : 128), scl: 3.2 };
    }), n, steps(n, 6), t === 1 || turns < 2 ? [1, 2] : [], steps(n, 10), [1, 2]));
  }
  return L;
}
// roots like fingers: each leaves the wood high up, arches out and down and divides, and its ends go into the ground. L: [angle, how high it leaves, how far out it goes, how thick,
// how its angle goes on, how far up the wood it runs before]. wide(a, y): how far out the wood is there, foot: where on the ground it stands
export const roots = (L, wide, s = 1, { deep = -0.16, k = 0.05, forks = 2, foot = [0, 0] } = {}) => {
  const paint = { c: [1, 1, 1], rough: 0.6, lay: HIDE, scl: 2.2 }, out = [], q = (b, d, y) => [foot[0] + sin(b) * d, y, foot[1] + cos(b) * d];
  L.forEach(([a, h, R, r, turn = 0, rise = 0.6], i) => {
    const m = lerp(wide(a, h), R, 0.42), e = 0.12 * (hash(i, 1, s) - 0.5), on = (b, y, d) => q(b, wide(b, y) + d, y);
    const line = [on(a - turn * 1.6, h + rise, -r), on(a - turn * 1.1, h + rise * 0.5, -r * 0.42), on(a - turn * 0.6, h, r * 0.24), q(a, m, h * 0.74 + e), q(a + turn * 0.4, lerp(m, R, 0.55), h * 0.32)], fork = V.lerp(line[3], line[4], 0.8);
    out.push(rope([...line, q(a + turn * 0.7, R, deep)], [r * 0.3, r * 0.62, r * 0.95, r, r * 0.82, r * 0.42], { k, n: 15, paint }));
    // it divides once high up and once low down, never twice alike, and what leaves it bends its own way
    for (let j = 0; j < forks; j++) {
      const h_ = c => hash(i, c + 7 * j, s), f = j ? lerp(0.7, 1.15, h_(2)) : lerp(0.05, 0.55, h_(2)), b = (h_(3) > 0.5 === !j ? 1 : -1) * lerp(0.22, 0.5, h_(4)), d = R * lerp(0.8, 1.14, h_(5)), from = f < 1 ? V.lerp(line[3], line[4], f) : V.lerp(line[4], q(a + turn * 0.7, R, deep), f - 1), y0 = from[1], d0 = V.len([from[0] - foot[0], 0, from[2] - foot[1]]);
      out.push(rope([from, q(a + turn * 0.4 + b * 0.5, lerp(d0, d, 0.5) + 0.03, y0 * lerp(0.6, 0.78, h_(6))), q(a + b * lerp(0.8, 1.15, h_(7)), lerp(d0, d, 0.86), y0 * lerp(0.16, 0.34, h_(8))), q(a + b, d, deep)], [r * 0.74, r * 0.62, r * 0.5, r * 0.22], { k, n: 9, paint }));
    }
  });
  return out;
};
// leaves out what lies hidden: the triangles whose three corners are all where hidden(p) says
export const bared = (m, hidden) => {
  const gone = Uint8Array.from(m.lay, (_, i) => +hidden([m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]]));
  for (const k of ['idx', 'idx2', 'idx3']) {
    if (!m[k]) continue;
    const ix = [], src = [];
    for (let t = 0; t < m[k].length; t += 3) {
      if (gone[m[k][t]] && gone[m[k][t + 1]] && gone[m[k][t + 2]]) continue;
      ix.push(m[k][t], m[k][t + 1], m[k][t + 2]);
      src.push(m.src ? m.src[t / 3] : 0);
    }
    m[k] = Uint32Array.from(ix);
    if (k === 'idx' && m.src) m.src = Uint8Array.from(src);
  }
  return m;
};

// ── whole trees
// what the leaves look like: olive where they begin, lime where the light comes through, some brown with age, a few wine-red
export const leafage = (s, age, lit) => {
  const hue = hash(s, 14), red = hash(s, 15) > 0.9, base = red ? [0.3, 0.12, 0.1] : blend(blend([0.26, 0.27, 0.085], [0.36, 0.29, 0.08], hue), [0.3, 0.19, 0.075], age), tip = red ? [0.52, 0.23, 0.13] : blend(blend([0.47, 0.54, 0.15], [0.62, 0.55, 0.15], hue), [0.45, 0.29, 0.1], age);
  return (u, w) => {
    const e = abs(u * 2 - 1), blot = noise(w * 5 + s, u * 2, s) * 0.5 + 0.5;
    const c = V.mul(blend(blend(base, tip, smooth(0.05, 0.9, w)), [0.68, 0.68, 0.32], 0.35 * e * (1 - age)), lerp(1, 0.55 + 0.75 * blot, 0.4 + 0.5 * age)), k = lit ? smooth(0.09, 0, w) : 0;
    return { c: lit ? blend(c, lit, k) : c, glow: 0.4 * k, soft: lerp(0.68, 0.84, w), ao: lerp(lit ? 0.9 : 0.7, 1, smooth(0, 0.3, w)) };
  };
};
// a blade on its float, growing out of p along the heading a. up, fall: how steeply it starts and how it hangs. small: one that nobody comes near
export const frond = (p, a, len, wide, s, { up = 0.5, fall = -1.2, age = 0, glow = 0, small = false, rows = 8, wring = 1, rise = up * 0.7 } = {}) => {
  const f = V.norm([sin(a) * cos(up), sin(up), cos(a) * cos(up)]), fl = small ? 0.34 : 0.22, r = (small ? 0.085 : 0.058) * (0.85 + 0.3 * hash(s, 13)), lit = glow ? blend([0.86, 0.66, 0.2], [0.72, 0.76, 0.26], hash(s, 16)) : null;
  return [
    pear(V.mad(p, f, -0.02), f, fl, r, lit || [0.42, 0.34, 0.1], { glow, fine: !small }),
    blade(V.mad(p, f, fl * 0.86), a, len, wide, rise, fall, leafage(s, age, lit), s, small ? { rows: 5, mid: [[0, 1, 2], [0, 2, 5]], few: [[0, 2], [0, 3, 5]], wring } : { rows, wring }),
  ];
};

// how far round a stem goes before it meets the next, where n of them as thick as r stand R from the middle
export const meets = (n, R, r) => {
  let f = 0;
  while (f < PI && Math.atan2(r * sin(f), R + r * cos(f)) < PI / n) f += 0.02;
  return n < 2 ? PI : min(f, PI);
};
// a trunk of n stems. foot: where it stands, R: how far from its middle the stems are, r: how thick, part: between which heights they leave it, tops: where each comes up under the sea,
// turn: how far they are wrung round each other with every metre. low: leaves on the trunk, high: leaves on each stem above, pelts: how much moss, shells: how many crusts, weeds: tufts of red weed
export function bole({ s, n = 5, foot = [0, 0], R = 0.43, r = 0.4, part = [8, 13], tops, turn = 0.19, low = 13, high = 7, lianas = 2, pelts = 6, shells = 2, weeds = 4, sides = 8, core = n > 3, weather: W = s * 1.7, from = 3, wave = 0.17 }) {
  const H = (i, j) => hash(i, j, s), wind = (y, q) => wave * (sin(y * 0.3 + q) - sin(q)), axis = y => [foot[0] + wind(y, s), y, foot[1] + wind(y * 0.86, s * 2 + 1)], k0 = r / 0.4, knee = 0.5 + 1.6 * min(1, k0), thin = y => lerp(1, 0.66, smooth(1, 14, y)) * lerp(1, 0.32, smooth(12, 44, y)), parts = [];
  // it stands on its toes: below the knee the stems spread out again and get thin, and one sees between them. One that is alone comes to a point there, between its roots
  const stride = y => (n < 2 ? 0 : 1.0 * k0 * pow(clamp(1 - (y + 0.1) / knee), 1.7)), shin = y => (n < 2 ? lerp(0.12, 1, smooth(0.15, knee * 0.85, y)) : lerp(0.36, 1, smooth(0, knee * 1.1, y)));
  if (n < 2) R = 0;
  const stems = Array.from({ length: n }, (_, k) => {
    const a0 = ((k + 0.24 * (H(k, 1) - 0.5)) / n) * TAU + s, p = lerp(...part, H(k, 2)), th = y => a0 + turn * min(y, p + 2) + 0.1 * sin(y * 0.8 + k * 2), thick = y => r * (0.88 + 0.28 * H(k, 3)) * thin(y) * shin(y);
    const bound = y => V.mad(axis(y), dir(th(y)), n < 2 ? 0 : R * thin(y) + stride(y));
    const q = bound(p), D = [foot[0] + tops[k][0] - q[0], 0, foot[1] + tops[k][1] - q[2]], d = V.norm(D);
    const at = y => {
      const w = pow(clamp((y - p) / (TOP - p)), 1.35), g = smooth(p, p + 9, y), over = pow(smooth(TOP - 3.5, TOP + 1, y), 1.5), b = bound(y);
      return [b[0] + D[0] * w + d[0] * over * 2 + 0.7 * g * sin(y * 0.23 + k * 3 + s), y - over * 0.8, b[2] + D[2] * w + d[2] * over * 2 + 0.7 * g * cos(y * 0.2 + k + s)];
    };
    return { k, p, th, thick, at };
  });
  // how far out the wood is at the angle a, while the stems are bound together
  const skin = (a, y) => {
    const o = axis(y), e = dir(a);
    let m = 0;
    for (const q of stems) {
      const c = V.sub(q.at(y), o), b = c[0] * e[0] + c[2] * e[2], t = q.thick(y), z = t * t - (c[0] * c[0] + c[2] * c[2] - b * b);
      if (z > 0) m = max(m, b + sqrt(z));
    }
    return m || R + 0.05;
  };
  const rows = [-0.2, 0.25, 0.65, 1.05, 1.6, 2.5, 3.6, 4.8, 6.2, 7.7, 9.4, 11.3, 13.6, 16.6, 20.5, 25.2, 30.5, 36.5, TOP];
  for (const q of stems) {
    const next = min(q.p, stems[(q.k + 1) % n].p, stems[(q.k + n - 1) % n].p), opens = y => max(smooth(next - 0.5, next + 1.3, y), smooth(knee * 0.9, knee * 0.55, y)), seam = y => meets(n, R * thin(y) + stride(y), q.thick(y)), lie = n < 2 ? () => PI : seam;
    parts.push(stem(q.at, (y, a) => q.thick(y) * (1 + 0.05 * cos(2 * a + y * 1.3 + q.k) + 0.13 * noise(y * 0.9, a * 0.8, q.k * 7.1, s)), y => dir(q.th(y)), (p, N, y, a) => {
      const f = lie(y), b = bark(p, N, s, { deep: n < 2 ? 0 : (1 - opens(y)) * smooth(f - 0.75, f - 0.05, abs(a)) });
      return { ...b, ao: b.ao * lerp(0.75, 1, smooth(0, 1.4, y)) };
    }, { rows, sides, half: y => (n < 2 ? PI : lerp(min(PI, lie(y) + 0.3), PI, opens(y))), mid: [sides > 6 ? 5 : 4, 10], few: [3, 6] }));
  }
  // the one in the middle, seen where the others have left it
  if (core) {
    const mid = y => V.add(axis(y), [0.35 * smooth(8, 20, y) * sin(y * 0.3), 0, 0.35 * smooth(8, 20, y) * cos(y * 0.27)]), thick = y => r * 0.8 * thin(y);
    parts.push(stem(mid, thick, () => [0, 0, 1], (p, N, y) => bark(p, N, s + 1, { deep: smooth(part[1], part[0], y) }), { sides: 5, rows: [knee * 0.8, part[0] - 2, part[0], part[0] + 2, part[1], 16, 22, 29, 36, TOP], mid: [4, 6], few: [3, 4] }));
    stems.push({ k: n, p: part[1], at: mid, thick, th: () => 0 });
  }
  // thin ones climb round it the other way
  for (let i = 0; i < lianas; i++) {
    const a0 = i * 2.6 + s, top = 6 + 3 * H(i, 21), at = v => { const y = lerp(knee * 0.9, top, v), a = a0 - 0.5 * y - 0.25 * sin(y * 1.1 + i), e = max(smooth(0.86, 1, v), smooth(0.1, 0, v)); return V.mad(axis(y), dir(a), skin(a, y) + 0.045 - 0.28 * e); };
    parts.push(stalk(at, v => lerp(0.085, 0.05, v) * min(1, 0.4 + 0.6 * k0), 18, (u, v) => { const l = bark(at(v), [0, 0, 0], s + 5 + i, { green: -0.1 }); return { ...l, c: V.mul(l.c, 0.9), scl: 2 }; }));
  }
  // moss in long pelts up its weather side, shells at its foot
  const on = (a, y) => { const o = axis(y), e = 0.12, T = V.sub(V.mad(o, dir(a + e), skin(a + e, y)), V.mad(o, dir(a - e), skin(a - e, y))); return [V.mad(o, dir(a), skin(a, y)), V.norm(V.cross(T, [0, 1, 0]))]; };
  const skinned = (p, N) => bark(p, N, s, { green: 0.35 });
  for (let i = 0; i < pelts + shells; i++) {
    const shell = i >= pelts, bed = (i / 3) | 0, a = W + (shell ? i * 2.2 : bed * 2.3 + 0.9 * (H(i, 31) - 0.5)), y = shell ? knee + 0.2 + 0.5 * H(i, 32) : knee + [0.8, 2.9, 5][bed % 3] + 0.45 * ((i % 3) - 1) + 0.2 * H(i, 32), ry = (shell ? lerp(0.16, 0.3, H(i, 33)) : lerp(0.25, 0.5, H(i, 33))) * lerp(1, k0, 0.5), rx = (shell ? lerp(0.13, 0.24, H(i, 33)) : lerp(0.18, 0.34, H(i, 34))) * k0;
    parts.push(pelt((x, z) => on(a + x / skin(a, y), y + z), rx, ry, shell ? 0.026 : 0.045, (p, N, q) => (shell ? crust : moss)(p, N, q, s + i), skinned, s * 31 + i));
  }
  for (let i = 0; i < weeds; i++) {
    const a = W + 2 + i * 2.4 + H(i, 41), y = lerp(knee + 0.2, 5.5, (i + H(i, 42)) / weeds), [p, N] = on(a, y);
    parts.push(...tuft(V.mad(p, N, -0.02), N, lerp(0.2, 0.36, H(i, 43)), s * 7 + i));
  }
  // leaves low down, where he passes, and all the way up
  for (let i = 0; i < low; i++) {
    const q = i * 17 + s * 101, y = lerp(from, part[0] + 1.5, pow((i + 0.5 * hash(q, 9)) / low, 0.8)), a = i * 2.4 + 0.5 * hash(q, 7), p = V.mad(axis(y), dir(a), skin(a, y) - 0.02), len = lerp(1.7, 4.6, clamp((y - 2.4) / 5)) * lerp(0.75, 1.1, hash(q, 5));
    parts.push(...frond(p, a + 0.7 * (hash(q, 6) - 0.5), len, lerp(0.17, 0.25, hash(q, 10)) + 0.012 * len, q, { up: lerp(0.35, 0.9, hash(q, 11)), fall: -lerp(1, 1.5, hash(q, 12)), age: 0.8 * hash(q, 8) * smooth(6, 3, y), glow: hash(q, 17) > 0.4 ? 0.55 : 0, rows: len > 3 ? 10 : 7 }));
  }
  for (const w of stems) for (let i = 0; i < high; i++) {
    const q = w.k * 37 + i * 5 + s * 211, y = lerp(w.p + 0.8, TOP - 0.4, pow((i + 0.6 * hash(q, 9)) / (high - 0.3), 0.9)), a = i * 2.4 + w.k + 1.2 * hash(q, 7);
    parts.push(...frond(w.at(y), a, lerp(3.2, 5.4, hash(q, 5)), lerp(0.28, 0.44, hash(q, 10)), q, { up: lerp(0.2, 0.9, hash(q, 11)), fall: -lerp(0.7, 1.4, hash(q, 12)), glow: hash(q, 17) > 0.35 ? 0.5 : 0, small: true }));
  }
  // its roots: m that arch down between the stems, from as high as h, and the toes that each stem ends in. far: how far they go, q: how thick, rise: how far they run up the wood
  const claws = ({ n: m = 6, R: far = 1.75, h = [1.3, 2.3], r: q = [0.09, 0.15], rise = [0.5, 1.4] }) => {
    const h_ = (i, j) => hash(i, j, s + 60), L = [], a0 = n < 2 ? s : stems[0].th(0) + PI / n;
    for (let i = 0; i < m; i++) L.push([a0 + ((i + 0.4 * (h_(i, 1) - 0.5)) / m) * TAU, lerp(...h, h_(i, 2)), far * lerp(0.84, 1.06, h_(i, 3)), lerp(...q, h_(i, 4)), 0.36 * (h_(i, 5) - 0.35), lerp(...rise, h_(i, 6))]);
    const toes = n < 2 ? [] : stems.slice(0, n).flatMap((w, i) => {
      const y0 = knee * 0.42, p = w.at(y0), t = w.thick(y0), o = axis(y0), a = Math.atan2(p[0] - o[0], p[2] - o[2]);
      return [-0.42, 0.02, 0.46].map((b, j) => { const f = a + b * (0.8 + 0.5 * h_(i, j + 20)), d = far * lerp(0.86, 1.1, h_(i, j + 24)), g = V.len([p[0] - o[0], 0, p[2] - o[2]]); const e = y0 * lerp(0.5, 1.25, h_(i, j + 28)), P = w.at(e), at = (b, D, y) => [o[0] + sin(lerp(a, f, b)) * lerp(g, d, D), y, o[2] + cos(lerp(a, f, b)) * lerp(g, d, D)]; return rope([w.at(e * 1.8), P, at(0.45, 0.42, e * 0.62), at(1.1, 0.8, e * 0.2), at(1, 1, -0.17)], [t * 0.7, t * 0.64, t * 0.56, t * 0.42, t * 0.18], { k: 0.05, n: 8, paint: { c: [1, 1, 1], lay: HIDE, scl: 2.2 } }); });
    });
    return [roots(L, skin, s + 61, { foot }), ...toes];
  };
  const beyond = p => { const o = axis(p[1]), x = p[0] - o[0], z = p[2] - o[2]; return sqrt(x * x + z * z) - skin(Math.atan2(x, z), p[1]); }; // how far outside its bark a place is
  return { parts, claws, beyond, skin, axis, on, s, foot };
}
// what holds trunks down: their fingers, and the stones they have hold of ([angle or x, how far out or z, how large, which])
export function hold(L, claws, { tris = 2000, stones = [], s = L[0].s } = {}) {
  const m = make(new Group(L.map((b, i) => b.claws(Array.isArray(claws) ? claws[i] : claws))), { name: 'roots', h: 0.02, tris, tris3: tris * 0.42, tris2: tris * 0.18, ao: 0.35, touch: v => {
    const d = min(...L.map((b, i) => V.len([v.p[0] - b.foot[0], 0, v.p[2] - b.foot[1]]) / ((Array.isArray(claws) ? claws[i] : claws).R || 1.75))), off = min(...L.map(b => b.beyond(v.p)));
    const l = bark(v.p, v.n, s, { deep: clamp(-v.edge * 0.6), foot: 0.8, green: 0.12 }), tip = smooth(0.45, 0.02, v.p[1]) * smooth(0.72, 1, d), g = smooth(0.62, 0.8, v.n[1] + 0.7 * fbm(v.p[0] * 2.2, v.p[1] * 2.2, v.p[2] * 2.2, 2, s + 8)) * (1 - tip), k = moss(v.p, v.n, 0.5, s), wood = off < 0.1;
    Object.assign(v, { c: V.mul(blend(blend(l.c, [0.55, 0.36, 0.16], 0.55 * tip), k.c, g), wood ? 1 : 0.84), rough: lerp(l.rough, 0.86, g), lay: g > 0.55 ? MOSS : wood ? BARK : HIDE, soft: 0 });
  } });
  return [bared(m, p => L.some(b => b.beyond(p) < -0.03)), ...stones.map(([x, z, r, i]) => make(new Group([crag([x, r * 0.25, z], [r, r * 0.72, r * 0.85], { s: s + i * 3, cuts: 11, bed: 0.5, ledge: 0.03, gape: 0.02, bite: 0.03, worn: 0.14 })]), {
    name: 'stone', h: 0.032, tris: 150, tris3: 80, tris2: 36, ao: 0.4, crisp: { deg: 40, flat: 0.35 }, touch: weather({ s: s + i, base: [0.27, 0.25, 0.32], pale: [0.37, 0.35, 0.39], top: [0.3, 0.3, 0.12], red: 0.7, gold: 0.2, rust: 0.4, low: 0.4 }),
  }))];
}
// a stem along a line of its own: P: [x, y, z] from the ground up, thick(y): how thick it is. grain: BARK, or BARK + 64 for one that lies along x
export const wander = (P, n = 60) => {
  const L = curve(P, n);
  return y => {
    let i = 0;
    while (i < n - 1 && L[i + 1][1] < y) i++;
    const t = (y - L[i][1]) / (L[i + 1][1] - L[i][1] || 1);
    return V.lerp(L[i], L[i + 1], t);
  };
};
export const limb = (at, thick, rows, s, o = {}) => stem(at, (y, a) => thick(y) * (1 + 0.06 * cos(2 * a + y * 1.3 + s) + 0.12 * noise(y * 0.9, a * 0.8, s, 3)), o.out || (() => [0, 0, 1]), (p, N, y, a) => ({ ...bark(p, N, s, { green: o.green || 0, deep: o.deep ? o.deep(y, a, p) : 0 }), lay: o.grain || BARK }), { sides: 8, rows, mid: [5, rows.length >> 1], few: [3, rows.length / 3 | 0], ...o });
