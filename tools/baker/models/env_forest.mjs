// The forest of the Long Kelp. Every trunk is a bundle of stems, wrung round each other as they climb, that part high up and go on alone to the light.
import { Group, TAU, V, clamp, curve, fbm, hash, lerp, noise, rope, smooth } from '../sdf.mjs';
import { join, make } from '../mesh.mjs';
import { stalk, steps } from './_growth.mjs';
import { along, mix, nearby, net, one, sawn } from './_laid.mjs';
import { BARK, HIDE, MOSS, bared, bark, blade, coil, crust, moss, pear, pelt, roots, stem, tuft } from './_forest.mjs';
import { crag, fit, weather } from './_rock.mjs';
const { sin, cos, abs, exp, hypot, max, min, pow, sqrt, PI } = Math;
const ROPE = 14, M = {}, TOP = 43.6, dir = a => [sin(a), 0, cos(a)];

// what the leaves look like: olive where they begin, lime where the light comes through, some brown with age, a few wine-red
const leafage = (s, age, lit) => {
  const hue = hash(s, 14), red = hash(s, 15) > 0.9, base = red ? [0.3, 0.12, 0.1] : mix(mix([0.26, 0.27, 0.085], [0.36, 0.29, 0.08], hue), [0.3, 0.19, 0.075], age), tip = red ? [0.52, 0.23, 0.13] : mix(mix([0.47, 0.54, 0.15], [0.62, 0.55, 0.15], hue), [0.45, 0.29, 0.1], age);
  return (u, w) => {
    const e = abs(u * 2 - 1), blot = noise(w * 5 + s, u * 2, s) * 0.5 + 0.5;
    const c = V.mul(mix(mix(base, tip, smooth(0.05, 0.9, w)), [0.68, 0.68, 0.32], 0.35 * e * (1 - age)), lerp(1, 0.55 + 0.75 * blot, 0.4 + 0.5 * age)), k = lit ? smooth(0.09, 0, w) : 0;
    return { c: lit ? mix(c, lit, k) : c, glow: 0.4 * k, soft: lerp(0.68, 0.84, w), ao: lerp(lit ? 0.9 : 0.7, 1, smooth(0, 0.3, w)) };
  };
};
// a blade on its float, growing out of p along the heading a. up, fall: how steeply it starts and how it hangs. small: one that nobody comes near
const frond = (p, a, len, wide, s, { up = 0.5, fall = -1.2, age = 0, glow = 0, small = false, rows = 8, wring = 1, rise = up * 0.7 } = {}) => {
  const f = V.norm([sin(a) * cos(up), sin(up), cos(a) * cos(up)]), fl = small ? 0.34 : 0.22, r = (small ? 0.085 : 0.058) * (0.85 + 0.3 * hash(s, 13)), lit = glow ? mix([0.86, 0.66, 0.2], [0.72, 0.76, 0.26], hash(s, 16)) : null;
  return [
    pear(V.mad(p, f, -0.02), f, fl, r, lit || [0.42, 0.34, 0.1], { glow, fine: !small }),
    blade(V.mad(p, f, fl * 0.86), a, len, wide, rise, fall, leafage(s, age, lit), s, small ? { rows: 5, mid: [[0, 1, 2], [0, 2, 5]], few: [[0, 2], [0, 3, 5]], wring } : { rows, wring }),
  ];
};

// how far round a stem goes before it meets the next, where n of them as thick as r stand R from the middle
const meets = (n, R, r) => {
  let f = 0;
  while (f < PI && Math.atan2(r * sin(f), R + r * cos(f)) < PI / n) f += 0.02;
  return n < 2 ? PI : min(f, PI);
};
// a trunk of n stems. foot: where it stands, R: how far from its middle the stems are, r: how thick, part: between which heights they leave it, tops: where each comes up under the sea,
// turn: how far they are wrung round each other with every metre. low: leaves on the trunk, high: leaves on each stem above, pelts: how much moss, shells: how many crusts, weeds: tufts of red weed
function bole({ s, n = 5, foot = [0, 0], R = 0.43, r = 0.4, part = [8, 13], tops, turn = 0.19, low = 13, high = 7, lianas = 2, pelts = 6, shells = 2, weeds = 4, sides = 8, core = n > 3, weather: W = s * 1.7, from = 3, wave = 0.17 }) {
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
function hold(L, claws, { tris = 2000, stones = [], s = L[0].s } = {}) {
  const m = make(new Group(L.map((b, i) => b.claws(Array.isArray(claws) ? claws[i] : claws))), { name: 'roots', h: 0.02, tris, tris3: tris * 0.42, tris2: tris * 0.18, ao: 0.35, touch: v => {
    const d = min(...L.map((b, i) => V.len([v.p[0] - b.foot[0], 0, v.p[2] - b.foot[1]]) / ((Array.isArray(claws) ? claws[i] : claws).R || 1.75))), off = min(...L.map(b => b.beyond(v.p)));
    const l = bark(v.p, v.n, s, { deep: clamp(-v.edge * 0.6), foot: 0.8, green: 0.12 }), tip = smooth(0.45, 0.02, v.p[1]) * smooth(0.72, 1, d), g = smooth(0.62, 0.8, v.n[1] + 0.7 * fbm(v.p[0] * 2.2, v.p[1] * 2.2, v.p[2] * 2.2, 2, s + 8)) * (1 - tip), k = moss(v.p, v.n, 0.5, s), wood = off < 0.1;
    Object.assign(v, { c: V.mul(mix(mix(l.c, [0.55, 0.36, 0.16], 0.55 * tip), k.c, g), wood ? 1 : 0.84), rough: lerp(l.rough, 0.86, g), lay: g > 0.55 ? MOSS : wood ? BARK : HIDE, soft: 0 });
  } });
  return [bared(m, p => L.some(b => b.beyond(p) < -0.03)), ...stones.map(([x, z, r, i]) => make(new Group([crag([x, r * 0.25, z], [r, r * 0.72, r * 0.85], { s: s + i * 3, cuts: 11, bed: 0.5, ledge: 0.03, gape: 0.02, bite: 0.03, worn: 0.14 })]), {
    name: 'stone', h: 0.032, tris: 150, tris3: 80, tris2: 36, ao: 0.4, crisp: { deg: 40, flat: 0.35 }, touch: weather({ s: s + i, base: [0.27, 0.25, 0.32], pale: [0.37, 0.35, 0.39], top: [0.3, 0.3, 0.12], red: 0.7, gold: 0.2, rust: 0.4, low: 0.4 }),
  }))];
}

// how far out a rope lies that is drawn tight round a trunk at height y: straight across every fold
const tight = (b, y, n = 48) => {
  const P = Array.from({ length: n }, (_, i) => V.mul(dir((i / n) * TAU), b.skin((i / n) * TAU, y))), R = P.map((p, i) => {
    const e = dir((i / n) * TAU), t = [e[2], 0, -e[0]];
    let m = V.len(p);
    for (let j = 1; j < n / 2; j++) for (let k = 1; k + j < n / 2; k++) {
      const A = P[(i + n - j) % n], B = P[(i + k) % n], a = V.dot(A, t), c = V.dot(B, t);
      if (a < 0 && c > 0) m = max(m, lerp(V.dot(A, e), V.dot(B, e), a / (a - c)));
    }
    return m;
  });
  return a => { const x = ((((a / TAU) % 1) + 1) % 1) * n, i = x | 0; return lerp(R[i % n], R[(i + 1) % n], x - i); };
};
// what the bereaved leave on a tree: a rope wound round it, and from it hang the names of those that it carries up
const HEMP = ([x, y, z]) => ({ c: V.mul([0.5, 0.39, 0.22], 0.85 + 0.35 * noise(x * 5, y * 5, z * 5, 9)), rough: 0.85 });
function names(b, y, { turns = 3, tags = 7 } = {}) {
  const wide = tight(b, y), up = a => y + 0.07 * sin(a + b.s) + 0.03 * sin(a * 3), o = b.axis(y), foot = [o[0], o[2]], r = 0.026, parts = coil(wide, up, r, turns, HEMP, { foot });
  for (let i = 0; i < tags; i++) {
    const a = i * 2.4 + b.s, R = wide(a) + r * 2 + 0.012, h = 0.05 + 0.16 * hash(i, 1, b.s), t = [cos(a), 0, -sin(a)], O = dir(a), tilt = 0.5 * (hash(i, 2, b.s) - 0.5), top = V.add([foot[0], up(a) - (turns - 1) * r * 1.75 - r, foot[1]], V.mul(O, R)), w = 0.045 + 0.02 * hash(i, 3, b.s), l = 0.15 + 0.08 * hash(i, 4, b.s), pale = hash(i, 5, b.s);
    const to = (x, y, z) => V.mad(V.mad(V.add(top, [0, -h + y, 0]), t, x + y * tilt), O, z + 0.02);
    parts.push(nearby(sawn([[-w, -l], [w, -l], [w, -0.03], [w * 0.4, 0], [-w * 0.4, 0], [-w, -0.03]], 0.014, to, x => ({ c: V.mul(mix([0.46, 0.38, 0.27], [0.6, 0.57, 0.49], pale), 0.85 + 0.3 * noise(x[0] * 20, x[1] * 6, x[2] * 20, i)), rough: 0.7, lay: pale > 0.6 ? 2 : 10, scl: 3 }))));
    parts.push(nearby(stalk(v => V.lerp(V.add(top, [0, 0.02, 0]), to(0, 0, 0), v), () => 0.006, 1, () => HEMP(top))));
  }
  return parts;
}

M.kel_trunk = () => {
  const b = bole({ s: 3, tops: [[4.2, 3.6], [-1.5, 5.2], [-6.6, 1.2], [-4.6, -6.6], [3.2, -4.4]] });
  return fit(one(b.parts, names(b, 2.6), hold([b], { n: 4 }, { stones: [[0.76, 1.11, 0.4, 1], [0.84, -1.12, 0.33, 2], [-1.19, -0.52, 0.44, 3]] })), [-8.236, -0.196, -8.347], [5.625, 43.94, 6.404]);
};
// its younger brother: three stems, that part sooner
M.kel_trunkb = () => {
  const b = bole({ s: 7, n: 3, R: 0.27, r: 0.31, part: [5, 9], tops: [[2.2, -3.6], [-1.6, 5.2], [-2.2, -2.6]], turn: 0.26, low: 9, high: 8, lianas: 1, pelts: 5, shells: 2, weeds: 3, from: 2.6 });
  return fit(one(b.parts, hold([b], { n: 5, R: 1.3, h: [1, 1.8], r: [0.065, 0.11], rise: [0.4, 1.1] }, { tris: 1500, stones: [[0.62, 0.7, 0.3, 1], [-0.82, -0.36, 0.26, 2]] })), [-4.087, -0.189, -5.569], [3.66, 43.921, 7.322]);
};
// several that grew up in a row and keep the light from each other. at: [x, z, how many stems, how thick], thin: young ones between them, lines: what sags from one to the next [from, to, how high]
function row({ s, at, thin, lines, claws, tris, stones, reach, low = 3, high = 4 }) {
  const H = (i, j) => hash(i, j, s), up = (x, z, k) => [x * reach[0] + 1.6 * (H(k, 1) - 0.5), z * 2 + reach[1] * (H(k, 2) - 0.5)];
  const L = at.map(([x, z, n, r], i) => bole({
    s: s + i * 5, n, foot: [x, z], R: r * 0.72, r: n > 1 ? r * 0.8 : r, part: n > 1 ? [4 + 3 * H(i, 3), 6 + 3 * H(i, 3)] : [3, 3], tops: Array.from({ length: n }, (_, k) => up(x, z, i * 3 + k)), turn: 0.34, low, high, lianas: i % 2 ? 1 : 0, pelts: 2, shells: i % 3 ? 0 : 1, weeds: i % 2 ? 0 : 1, sides: 7, core: false, from: 2.4, wave: 0.1,
  })), parts = L.flatMap(b => b.parts);
  thin.forEach(([x, z, r], i) => {
    const [X, Z] = up(x, z, i + 40), at = y => { const w = pow(clamp(y / TOP), 1.5), g = smooth(0, 8, y); return [x + X * w + 0.35 * g * sin(y * 0.3 + i * 2), y, z + Z * w + 0.35 * g * cos(y * 0.26 + i)]; };
    parts.push(stem(at, y => r * lerp(1, 0.5, y / TOP), () => [0, 0, 1], (p, N) => bark(p, N, s + i, { green: 0.15 }), { sides: 4, rows: [-0.15, 2, 4.5, 7.5, 11, 15, 20, 26, 34, TOP], mid: [4, 6], few: [3, 4] }));
    for (let k = 0; k < 5; k++) { const q = s * 13 + i * 7 + k, y = lerp(2.2, 30, pow((k + 0.5 * H(q, 5)) / 5, 1.4)); parts.push(...frond(at(y), k * 2.4 + i, lerp(1.4, 3.4, k / 5), lerp(0.16, 0.26, H(q, 6)), q, { up: 0.6, fall: -lerp(0.9, 1.5, H(q, 7)), glow: k % 2 ? 0.55 : 0, small: k > 1, rows: 6 })); }
  });
  lines.forEach(([i, k, y, sag], q) => {
    const A = L[i], B = L[k], a = V.add(A.axis(y), [0, 0, 0]), b = B.axis(y + 0.7 * (H(q, 9) - 0.3)), f = v => V.add(V.lerp(a, b, v), [0, -4 * sag * v * (1 - v) + 0.05 * sin(v * 14 + q), 0.16 * sin(v * 5 + q)]);
    parts.push(stalk(f, () => 0.032, 9, (u, v) => { const l = bark(f(v), [0, 0, 0], s + q, { green: 0.1 }); return { ...l, scl: 2.4 }; }));
  });
  return one(parts, hold(L, claws, { tris, stones, s }));
}
M.kel_stand = () => fit(row({
  s: 11, at: [[-2.3, 0.1, 1, 0.3], [-1.18, -0.22, 2, 0.27], [0.04, 0.16, 1, 0.35], [1.16, -0.1, 2, 0.25], [2.3, 0.14, 1, 0.28]], thin: [[-1.7, 0.42, 0.075], [0.62, -0.5, 0.09], [1.75, 0.45, 0.065]], lines: [[0, 2, 3.4, 0.8], [1, 3, 4.6, 1.1], [2, 4, 2.7, 0.55]],
  claws: { n: 5, R: 0.84, h: [0.75, 1.3], r: [0.06, 0.095], rise: [0.3, 0.8] }, tris: 1900, stones: [[-1.75, -0.45, 0.32, 1], [0.6, 0.52, 0.36, 2], [1.8, -0.42, 0.3, 3]], reach: [1.35, 5],
}), [-7.321, -0.197, -4.407], [5.348, 43.188, 4.466]);
M.kel_standb = () => fit(row({
  s: 23, at: [[-1.12, 0.12, 2, 0.24], [0.02, -0.14, 1, 0.33], [1.1, 0.16, 1, 0.27]], thin: [[-0.55, -0.45, 0.08], [0.58, 0.42, 0.07]], lines: [[0, 2, 3.2, 0.7], [1, 2, 4.4, 0.5]],
  claws: { n: 5, R: 0.82, h: [0.75, 1.3], r: [0.06, 0.095], rise: [0.3, 0.8] }, tris: 1200, stones: [[-0.5, 0.5, 0.33, 1], [0.62, -0.42, 0.28, 2]], reach: [1.7, 4], low: 4, high: 4,
}), [-3.958, -0.192, -3.062], [4.466, 43.262, 2.935]);

// a stem along a line of its own: P: [x, y, z] from the ground up, thick(y): how thick it is. grain: BARK, or BARK + 64 for one that lies along x
const wander = (P, n = 60) => {
  const L = curve(P, n);
  return y => {
    let i = 0;
    while (i < n - 1 && L[i + 1][1] < y) i++;
    const t = (y - L[i][1]) / (L[i + 1][1] - L[i][1] || 1);
    return V.lerp(L[i], L[i + 1], t);
  };
};
const limb = (at, thick, rows, s, o = {}) => stem(at, (y, a) => thick(y) * (1 + 0.06 * cos(2 * a + y * 1.3 + s) + 0.12 * noise(y * 0.9, a * 0.8, s, 3)), o.out || (() => [0, 0, 1]), (p, N, y, a) => ({ ...bark(p, N, s, { green: o.green || 0, deep: o.deep ? o.deep(y, a, p) : 0 }), lay: o.grain || BARK }), { sides: 8, rows, mid: [5, rows.length >> 1], few: [3, rows.length / 3 | 0], ...o });
// the lamps they hang in the forest: a bladder that shines, in a cage of withies
const cage = (c, r, { ribs = 6 } = {}) => {
  const at = (a, f) => V.add(c, [sin(a) * cos(f) * r * 1.42, sin(f) * r * 1.9, cos(a) * cos(f) * r * 1.42]), W = x => ({ c: V.mul([0.36, 0.26, 0.15], 0.8 + 0.4 * noise(x[0] * 30, x[1] * 30, x[2] * 30, 3)), rough: 0.6, lay: 10, scl: 4 });
  return [
    pear(V.add(c, [0, r * 1.45, 0]), [0, -1, 0], r * 2.6, r * 1.05, [1, 0.74, 0.24], { glow: 1, fine: true }),
    ...Array.from({ length: ribs }, (_, i) => { const a = (i / ribs) * TAU; return net(3, 4, (p, q) => { const f = lerp(-1.35, 1.35, q / 4), o = dir(a), t = [cos(a), 0, -sin(a)], g = (p / 3) * TAU, N = V.add(V.mul(o, cos(g)), V.mul(t, sin(g))); return [V.mad(at(a, f), N, r * 0.075), N]; }, (p, q, x) => W(x), [[0, 1, 3], [0, 2, 4]], [[0, 1, 3], [0, 2, 4]]); }),
    ...[-0.95, 0, 0.95].map(f => net(8, 2, (p, q) => { const a = (p / 8) * TAU, g = lerp(-1.6, 1.6, q / 2), N = V.add(V.mul(dir(a), cos(g)), [0, sin(g), 0]); return [V.mad(at(a, f), N, r * 0.09), N]; }, (p, q, x) => W(x), null, [[0, 2, 4, 6, 8], [0, 2]])),
  ];
};
// a loop of rope round c, in the plane of U and W, ru and rw wide
const loop = (c, U, W, ru, rw, r, n = 14) => {
  const N0 = V.cross(U, W), at = a => V.mad(V.mad(c, U, cos(a) * ru), W, sin(a) * rw);
  return net(n, 3, (p, q) => { const a = (p / n) * TAU, f = lerp(-1.9, 1.9, q / 3), o = V.norm(V.add(V.mul(U, cos(a) * rw), V.mul(W, sin(a) * ru))), N = V.add(V.mul(o, cos(f)), V.mul(N0, sin(f))); return [V.mad(at(a), N, r), N]; }, (p, q, x) => { const a = (p / n) * TAU, T = V.add(V.mul(U, -sin(a)), V.mul(W, cos(a))); return { ...HEMP(x), ao: q % 3 ? 1 : 0.55, lay: ROPE + along(T), scl: 3.2 }; }, [[0, 4, 7, 11, 14].map(v => (v * n / 14) | 0), [1, 2]], [[0, 2, 4, 7, 9, 11, 14].map(v => (v * n / 14) | 0), [1, 2]]);
};

// The gate: two trees on either hand of the way were drawn together when they were young, and grew on through each other
M.kel_gate = () => {
  const s = 41, parts = [], lines = [1, -1].map(S => wander([[3.32, -0.35, 0.05], [3.24, 0.3, 0.04], [3.12, 1.5, 0.03], [2.72, 3.2, 0], [1.92, 4.75, 0.06], [0.75, 5.88, 0.2], [-0.55, 6.62, 0.2], [-1.85, 7.7, 0.06], [-2.75, 9.5, 0], [-3.2, 12, 0.1], [-3.35, 16, 0.3], [-3.1, 23, 0.1], [-3.3, 32, -0.3], [-3.6, 42.4, 0]].map(([x, y, z]) => [x * S, y, z * S])));
  const thick = y => 0.33 * lerp(1, 0.72, smooth(1, 9, y)) * lerp(1, 0.4, smooth(9, 42, y)) * lerp(0.45, 1, smooth(0.1, 1.5, y)), rows = [0.1, 0.55, 1.1, 1.8, 2.6, 3.4, 4.1, 4.7, 5.2, 5.6, 6, 6.35, 6.7, 7.2, 7.9, 8.8, 10, 12, 15, 19, 24, 30, 36, 42.2];
  lines.forEach((at, i) => {
    const S = i ? -1 : 1;
    parts.push(limb(at, thick, rows, s + i, { out: () => [S, 0, 0.2] }));
    // a thin one winds about it
    const f = v => { const y = lerp(0.7, 13, v), p = at(y), T = V.norm(V.sub(at(y + 0.05), at(y - 0.05))), X = V.norm(V.cross(T, [0, 0, 1])), Z = V.cross(X, T), a = y * 1.25 + i * 2, e = max(smooth(0.93, 1, v), smooth(0.05, 0, v)), R = thick(y) + 0.05 - 0.2 * e; return V.mad(V.mad(p, X, cos(a) * R), Z, sin(a) * R); };
    parts.push(stalk(f, v => lerp(0.085, 0.05, v), 26, (u, v) => { const l = bark(f(v), [0, 0, 0], s + 5 + i); return { ...l, c: V.mul(l.c, 0.9), lay: l.lay + along(V.sub(f(v + 0.01), f(v - 0.01))), scl: 2 }; }));
    // leaves hang from it like a fringe, shorter over the way
    for (let k = 0; k < 9; k++) {
      const q = i * 50 + k * 3 + s, y = lerp(2.9, 6.2, (k + 0.4 * hash(q, 1)) / 9), p = at(y), side = k % 2 ? 1 : -1, len = lerp(1.9, 1.05, smooth(3, 6, y)) * lerp(0.85, 1.2, hash(q, 2));
      parts.push(...frond(V.add(p, [0, -thick(y) * 0.5, side * thick(y) * 0.75]), side > 0 ? 0.5 * (hash(q, 3) - 0.5) : PI + 0.5 * (hash(q, 3) - 0.5), len, 0.15 + 0.06 * hash(q, 4), q, { up: 0.1, fall: -1.5, age: 0.5 * hash(q, 5), glow: hash(q, 6) > 0.45 ? 0.55 : 0, rows: 6 }));
    }
    for (let k = 0; k < 11; k++) { const q = i * 70 + k * 5 + s * 3, y = lerp(7, 41, pow((k + 0.5 * hash(q, 1)) / 11, 1.3)); parts.push(...frond(at(y), k * 2.4 + i * 2, lerp(1.6, 2.5, hash(q, 2)), lerp(0.2, 0.3, hash(q, 3)), q, { up: lerp(0.2, 0.8, hash(q, 4)), fall: -lerp(0.8, 1.4, hash(q, 5)), glow: k % 2 ? 0.5 : 0, small: true })); }
    const o = y => at(y), skin = (a, y) => V.add(o(y), V.mul(dir(a), thick(y)));
    for (let k = 0; k < 4; k++) { const a0 = S * 1.5 + 1.1 * (hash(k, i, s) - 0.5) + (k > 2 ? PI : 0), y0 = 1.15 + 0.55 * k; parts.push(pelt((x, z) => [skin(a0 + x / thick(y0), y0 + z), dir(a0 + x / thick(y0))], 0.2, 0.36, 0.04, (p, N, q) => moss(p, N, q, s + k), (p, N) => bark(p, N, s, { green: 0.35 }), s + i * 9 + k)); }
    for (let k = 0; k < 2; k++) { const y = 1.9 + k * 2, a = S * 1.2 + k * 3; parts.push(...tuft(skin(a, y), dir(a), 0.3, s + i * 4 + k)); }
    // its roots
    const foot = [at(0.9)[0], at(0.9)[2]];
    parts.push(...hold([{ s: s + i, foot, beyond: p => { const c = at(p[1]); return hypot(p[0] - c[0], p[2] - c[2]) - thick(p[1]); }, claws: () => roots(Array.from({ length: 6 }, (_, k) => [(k + 0.3 * (hash(k, i, 9) - 0.5)) * TAU / 6 + 0.3, lerp(0.75, 1.35, hash(k, i, 11)), lerp(0.72, 0.86, hash(k, i, 12)), lerp(0.07, 0.105, hash(k, i, 13)), 0.3 * (hash(k, i, 14) - 0.4), lerp(0.4, 0.9, hash(k, i, 15))]), (a, y) => thick(y), s + i, { foot }) }], { R: 0.86 }, { tris: 800, stones: [[S * 3.75, i ? 0.5 : -0.5, 0.26, 1 + i]] }));
  });
  // where they cross they were lashed, and the lamp hangs from the lashing
  for (let k = 0; k < 4; k++) parts.push(loop([-0.12 + k * 0.075, 6.24 + 0.02 * k, 0], [0, 0.16, 1], [0.1, 1, -0.16], 0.5, 0.34, 0.032));
  const cord = v => [0.03 * sin(v * 5), lerp(5.95, 4.18, v), 0.12 * v];
  parts.push(stalk(cord, () => 0.016, 3, () => HEMP([0, 5, 0])), ...cage([0, 3.92, 0.12], 0.13));
  for (let k = 0; k < 6; k++) { const x = -0.62 + k * 0.25, top = [x, 5.72 + 0.05 * sin(k * 2), 0.32 * (k % 2 ? 1 : -1)], h = 0.25 + 0.3 * hash(k, 1, s), pale = hash(k, 2, s), to = (X, Y, Z) => V.add(top, [X, Y - h, Z]); parts.push(nearby(sawn([[-0.05, -0.19], [0.05, -0.19], [0.05, -0.03], [0.02, 0], [-0.02, 0], [-0.05, -0.03]], 0.014, to, p => ({ c: V.mul(mix([0.46, 0.38, 0.27], [0.6, 0.57, 0.49], pale), 0.85 + 0.3 * noise(p[0] * 20, p[1] * 6, 1, k)), rough: 0.7, lay: pale > 0.6 ? 2 : 10, scl: 3 }))), nearby(stalk(v => V.add(top, [0, 0.25 - v * (h + 0.25), 0]), () => 0.007, 1, () => HEMP(top)))); }
  return fit(one(parts), [-4.162, -0.198, -2.065], [4.202, 42.29, 2.692]);
};

// The Hand: a root as large as a chapel. Ten fingers come down round a hall that one can live in, and what they carry is a tree of ten stems
M.kel_hollow = () => {
  const s = 53, at0 = [0.62, 1.02, 1.45, 1.92, 2.48, 3.76, 4.26, 4.75, 5.25, 5.7], parts = [], n = at0.length, H = (i, j) => hash(i, j, s);
  // where each finger's stem stands in the trunk above: evenly round it, in the same order
  const home = at0.map((a, k) => ((k + 0.5) / n) * TAU + 0.12 * (H(k, 1) - 0.5)), near = (a, b) => a + ((((b - a) % TAU) + TAU * 1.5) % TAU) - PI;
  const ring = y => lerp(1.5, 1.16, smooth(8.6, 13, y)), leaves = home.map((_, k) => 17 + 7 * H(k, 2));
  // how far out they are at a height: upright like legs, then all at once over into the trunk
  const reach = [[-0.35, 5.18], [0.4, 5.1], [1.3, 5.02], [2.6, 4.86], [4, 4.5], [5.3, 3.86], [6.4, 3.02], [7.4, 2.24], [8.4, 1.7], [9.4, 1.46], [11, 1.3], [13, 1.28]], bent = y => { let i = 0; while (i < reach.length - 2 && reach[i + 1][0] < y) i++; const [a, b] = [reach[i], reach[i + 1]]; return lerp(a[1], b[1], clamp((y - a[0]) / (b[0] - a[0]))); }, far = y => (bent(y - 0.5) + bent(y - 0.2) * 1.5 + bent(y + 0.2) * 1.5 + bent(y + 0.5)) / 5;
  const stems = home.map((h, k) => {
    const g = near(at0[k], h), top = [3.5 * sin(h + 0.9) - 0.5 + H(k, 4), 3.1 * cos(h + 0.9) + H(k, 5) - 0.5], p = leaves[k], big = lerp(0.88, 1.12, H(k, 3));
    const bound = y => { const t = smooth(4.6, 9.2, y), a = lerp(at0[k], g, t) + 0.085 * max(0, min(y, p + 2) - 7) + 0.05 * sin(y * 1.1 + k * 2) * (1 - t); return V.add([0, y, 0], V.mul(dir(a), y < 11 ? far(y) : lerp(1.3, 1.12, smooth(11, 17, y)))); };
    const q = bound(p), D = [top[0] - q[0], 0, top[1] - q[2]];
    const at = y => { const w = pow(clamp((y - p) / (TOP - p)), 1.3), b = bound(y), e = smooth(p, p + 9, y); return [b[0] + D[0] * w + 0.5 * e * sin(y * 0.23 + k * 3), y, b[2] + D[2] * w + 0.5 * e * cos(y * 0.2 + k)]; };
    // knuckled where it bends, thick again where it goes into the trunk
    const thick = y => big * (0.4 * lerp(1.05, 0.9, smooth(0, 4, y)) + 0.1 * exp(-(((y - 6.6) / 1.1) ** 2)) + 0.09 * smooth(6.5, 10, y)) * lerp(1, 0.72, smooth(12, 22, y)) * lerp(1, 0.32, smooth(20, 43, y)) * lerp(0.34, 1, smooth(0, 1.35, y));
    return { k, p, at, thick, bound };
  });
  const rows = [-0.25, 0.3, 0.9, 1.7, 2.6, 3.6, 4.6, 5.5, 6.2, 6.9, 7.6, 8.4, 9.6, 11.5, 14.5, 18, 22, 27, 33, 39, TOP];
  for (const q of stems) {
    const near2 = min(q.p, stems[(q.k + 1) % n].p, stems[(q.k + n - 1) % n].p), tight = y => smooth(7.4, 9.4, y) * (1 - smooth(near2 - 0.5, near2 + 1.5, y));
    parts.push(limb(q.at, q.thick, rows, s + q.k, { out: y => { const p = q.bound(y); return V.norm([p[0], 0, p[2]]); }, half: y => lerp(PI, 1.75, tight(y)), deep: (y, a) => tight(y) * smooth(0.75, 1.4, abs(a)) + 0.35 * (1 - tight(y)) * smooth(1.6, 3, abs(a)) * smooth(9, 5, y), mid: [5, 11], few: [3, 7] }));
  }
  // the hollow of the hand: between any two fingers a web is stretched, that hangs down along both of them and rises into an arch, and all of them close far up into the trunk
  const gaps = stems.map(({ k }) => (((at0[(k + 1) % n] - at0[k]) % TAU) + TAU) % TAU), W = gaps.flatMap((g, k) => { const c = max(3, Math.round(g * 9)); return Array.from({ length: c }, (_, j) => [k, j / c]); }), up = 6;
  const web = (k, t, v) => {
    const A = stems[k], B = stems[(k + 1) % n], y = lerp(lerp(4.6 + 0.5 * H(k, 61), 5.9 + 0.95 * min(1, gaps[k] / 1.2), pow(sin(PI * t), 0.55)), 9.4, pow(v, 0.85)), c = V.lerp(A.at(y), B.at(y), t), h = hypot(c[0], c[2]), N = V.norm([-c[0], (-1.1 * h) / (0.6 + h), -c[2]]);
    return [V.mad(c, N, 0.1 * sin(PI * t) * (1 + 1.6 * noise(k * 3.1, y * 1.3, t * 3, s)) - 0.06), N];
  };
  const spare = [0, ...W.map((_, i) => i).filter(i => W[i][1] === 0 && i), W.length], half = [...new Set([...spare, ...W.map((w, i) => (gaps[w[0]] > 1 && i % 3 === 0 ? i : 0)), ...spare.slice(1).map((v, i) => (v + spare[i]) >> 1)])].sort((a, b) => a - b);
  parts.push(net(W.length, up, (p, q) => web(...W[p % W.length], q / up), (p, q, x) => { const l = bark(x, [0, -0.4, 0], s + 3, { deep: 0.2 + 0.45 * q / up }), t = W[p % W.length][1]; return { ...l, ao: lerp(0.95, 0.42, q / up) * lerp(0.75, 1, sin(PI * t)), scl: 0.8 }; }, [half, [0, 3, 6]], [half, [0, 2, 4, 6]]));
  // younger ones climbed up each finger and wound themselves round it
  for (const q of stems) {
    const a0 = H(q.k, 71) * TAU, w = (H(q.k, 72) > 0.5 ? 1 : -1) * lerp(0.5, 0.85, H(q.k, 73)), top = lerp(9, 13, H(q.k, 74)), r0 = lerp(0.075, 0.125, H(q.k, 75));
    const at = y => { const c = q.at(y), T = V.norm(V.sub(q.at(y + 0.2), q.at(y - 0.2))), X = V.norm(V.cross([0, 0, 1], T)), Y = V.cross(T, X), a = a0 + w * y + 0.3 * sin(y * 1.7), d = q.thick(y) * 0.98 + r0 * lerp(0.35, -1.5, smooth(top - 1.2, top, y)); return V.add(c, V.add(V.mul(X, cos(a) * d), V.mul(Y, sin(a) * d))); };
    parts.push(limb(at, y => r0 * lerp(1.15, 0.7, y / top), Array.from({ length: 15 }, (_, i) => lerp(-0.2, top, pow(i / 14, 1.1))), s * 5 + q.k, { sides: 4, mid: [3, 9], few: [2, 5], green: 0.1 }));
  }
  // roots that let themselves down from it and never reached the ground
  for (let i = 0; i < 12; i++) { const [k, t0] = W[(i * 5 + 1) % W.length], [q, N] = web(k, clamp(t0, 0.2, 0.8), 0.02 + 0.2 * H(i, 11)), len = lerp(0.5, 1.7, H(i, 12)), f = v => [q[0] - N[0] * 0.05 * (1 - v) + 0.1 * sin(v * 5 + i) * v, q[1] + 0.12 - (len + 0.12) * v, q[2] - N[2] * 0.05 * (1 - v) + 0.1 * cos(v * 4 + i) * v]; parts.push(stalk(f, v => lerp(0.045, 0.008, v), 6, (u, v) => { const l = bark(f(v), [0, 0, 0], s + i, { green: 0.2 }); return { ...l, lay: HIDE, scl: 3 }; })); }
  // its nails: each finger divides where it goes into the ground
  const toes = stems.map(q => {
    const f = q.at(0.7), h = (i, j) => hash(i, j, s + q.k * 11);
    return roots([-2.3, -1.05, 0.1, 1.2, 2.4].map((b, i) => [at0[q.k] + b + 0.5 * (h(i, 1) - 0.5), lerp(0.6, 1.45, h(i, 2)), lerp(0.8, 1.16, h(i, 3)), lerp(0.075, 0.12, h(i, 4)), 0.9 * (h(i, 5) - 0.5), lerp(0.3, 0.7, h(i, 6))]), (a, y) => q.thick(max(y, 0.5)), s + 70 + q.k, { foot: [f[0], f[2]], forks: 1 });
  });
  const links = [[0, 1, 2.4, 1.6], [2, 3, 3.1, 2.2], [3, 4, 1.7, 2.6], [5, 6, 2.6, 1.8], [7, 8, 1.8, 2.7], [8, 9, 3.3, 2.5]].map(([a, b, y, z]) => rope([stems[a].at(y), V.add(V.lerp(stems[a].at(y), stems[b].at(z), 0.5), [0, 0.3, 0]), stems[b].at(z)], [0.1, 0.07, 0.1], { k: 0.05, n: 8, paint: { c: [1, 1, 1], lay: HIDE, scl: 2.2 } }));
  const beyond = p => min(...stems.map(q => { const c = q.at(p[1]); return hypot(p[0] - c[0], p[2] - c[2]) - q.thick(p[1]); }));
  parts.push(...hold([{ s, foot: [0, 0], beyond, claws: () => [toes, links] }], { R: 5.7 }, { tris: 2800, stones: [[4.4, 3.2, 0.42, 1], [-4.9, -1.9, 0.36, 2], [-3.1, 4.3, 0.4, 3], [3.9, -3.7, 0.34, 4]] }));
  // what grows on it, on the outside
  const on = (q, y, b) => { const c = q.at(y), a = Math.atan2(c[0], c[2]) + b; return [V.mad(c, dir(a), q.thick(y)), dir(a)]; };
  for (let i = 0; i < 12; i++) { const q = stems[(i * 3) % n], y0 = lerp(1.6, 6, H(i, 31)), b0 = 1.4 * (H(i, 32) - 0.5); parts.push(pelt((x, z) => on(q, y0 + z, b0 + x / q.thick(y0)), lerp(0.2, 0.34, H(i, 33)), lerp(0.35, 0.7, H(i, 34)), 0.05, (p, N, w) => moss(p, N, w, s + i), (p, N) => bark(p, N, s, { green: 0.35 }), s * 7 + i)); }
  for (let i = 0; i < 6; i++) { const [p, N] = on(stems[(i * 7 + 2) % n], lerp(1.4, 5.5, H(i, 41)), H(i, 42) - 0.5); parts.push(...tuft(p, N, lerp(0.24, 0.4, H(i, 43)), s * 3 + i)); }
  for (let i = 0; i < 20; i++) { const q = stems[(i * 3 + 1) % n], y = lerp(3.2, 9.5, (i + H(i, 51)) / 20), [p, N] = on(q, y, 1.2 * (H(i, 52) - 0.5)), a = Math.atan2(N[0], N[2]), len = lerp(1.5, 3.1, smooth(3, 8, y)) * lerp(0.8, 1.1, H(i, 53)); parts.push(...frond(V.mad(p, N, -0.02), a, len, lerp(0.19, 0.28, H(i, 54)), s * 11 + i, { up: lerp(0.3, 0.8, H(i, 55)), fall: -1.35, age: 0.6 * H(i, 56), glow: H(i, 57) > 0.45 ? 0.55 : 0, rows: 8 })); }
  for (const q of stems) for (let i = 0; i < 6; i++) { const r = s * 13 + q.k * 7 + i, y = lerp(10.5 + 0.35 * q.k, TOP - 0.5, pow((i + 0.6 * hash(r, 1)) / 5.7, 0.9)), c = q.at(y), a = y < q.p ? Math.atan2(c[0], c[2]) + hash(r, 8) - 0.5 : i * 2.4 + q.k; parts.push(...frond(c, a, lerp(3.6, 6, hash(r, 2)), lerp(0.34, 0.52, hash(r, 3)), r, { up: lerp(0.2, 0.9, hash(r, 4)), fall: -lerp(0.7, 1.4, hash(r, 5)), glow: hash(r, 6) > 0.4 ? 0.5 : 0, small: true })); }
  return fit(one(parts), [-7.395, -0.306, -5.748], [6.471, 43.649, 5.448]);
};

// A bank: boulders that the roots of a felled giant still have hold of. Three great ones lie over and round them, and others run down over the stones like wax
M.kel_rootwall = () => {
  const s = 31, H = (i, j) => hash(i, j, s), parts = [];
  const rock = [[-2.05, 0.46, -0.08, 0.8], [-1.02, 0.7, 0.02, 1.0], [0.32, 0.56, -0.06, 0.92], [1.32, 0.64, 0.02, 0.96], [2.16, 0.38, -0.04, 0.68], [-0.42, 0.1, 0.9, 0.26], [1.82, 0.08, 0.88, 0.22], [-2.62, 0.1, 0.62, 0.28]];
  // how far out the stones are, to the front (z = 1) or to the back (z = -1)
  const face = (x, y, z) => max(0.1, ...rock.slice(0, 5).map(([X, Y, Z, r]) => { const d = 1 - ((x - X) / r) ** 2 - ((y - Y) / (r * 0.86)) ** 2; return d > 0 ? z * Z + r * 0.76 * sqrt(d) : 0; }));
  const great = [
    [[[-3.02, -0.25, -0.3], [-2.6, 0.42, -0.2], [-2.05, 1.06, -0.06], [-1.35, 1.62, 0.1], [-0.55, 1.82, 0.2], [0.25, 1.52, 0.08], [0.95, 1.5, -0.14], [1.6, 1.62, -0.12], [2.15, 1.2, 0.05], [2.58, 0.52, 0.2], [2.94, -0.25, 0.3]], [0.19, 0.25, 0.3, 0.33, 0.33, 0.3, 0.3, 0.28, 0.25, 0.2, 0.14]],
    [[[-2.45, -0.25, 0.8], [-1.95, 0.3, 0.82], [-1.2, 0.84, 0.92], [-0.35, 1.12, 0.78], [0.5, 1.02, 0.8], [1.3, 0.9, 0.86], [2, 0.42, 0.76], [2.5, -0.25, 0.74]], [0.1, 0.15, 0.18, 0.2, 0.19, 0.17, 0.14, 0.08]],
    [[[2.62, -0.25, -0.62], [2.05, 0.52, -0.66], [1.2, 1, -0.8], [0.2, 0.98, -0.8], [-0.8, 1.2, -0.8], [-1.75, 0.75, -0.76], [-2.4, 0.2, -0.72], [-2.7, -0.25, -0.7]], [0.09, 0.15, 0.18, 0.19, 0.19, 0.17, 0.13, 0.08]],
  ].map(([P, R], k) => {
    const n = 48, L = curve(P, n), W = curve(R.map(r => [r, 0, 0]), n), len = L.reduce((d, q, i) => (i ? d + V.len(V.sub(q, L[i - 1])) : 0), 0), pick = (A, t) => { const x = clamp(t / len) * n, i = min(n - 1, x | 0); return V.lerp(A[i], A[i + 1], x - i); };
    return { k, len, up: [0.1, 1, [0.1, 0.5, -0.5][k]], at: t => V.add(pick(L, t), [0, 0.05 * sin(t * 2.6 + k * 2), 0.07 * sin(t * 1.9 + k)]), thick: t => pick(W, t)[0] };
  });
  const old = (at, thick, n, len, k, o) => limb(at, t => thick(t), Array.from({ length: n + 1 }, (_, i) => (len * i) / n), s + k, { grain: BARK + 64, ...o });
  for (const g of great) parts.push(old(g.at, t => g.thick(t) * (1 + 0.16 * noise(t * 1.4, g.k * 5, s)), g.k ? 13 : 17, g.len, g.k, { sides: g.k ? 7 : 9, out: () => g.up, mid: [5, g.k ? 6 : 8], few: [3, 5], green: 0.06, deep: (t, a) => 0.7 * smooth(1.5, 2.8, abs(a)) }));
  // what runs down from them: a few thick ones that fork, and many thin ones that go their own way over the stones
  const vein = (P, r, n, seed) => { const L = curve(P, 24), f = t => { const x = clamp(t) * 24, i = min(23, x | 0); return V.lerp(L[i], L[i + 1], x - i); }; return stem(f, t => r(t) * (1 + 0.14 * sin(t * 13 + seed)), () => [0.1, 0.2, P[P.length - 1][2] > 0 ? 1 : -1], (p, N, t) => { const l = bark(p, N, s + seed, { foot: 0.5, green: 0.08 }); return { ...l, c: V.mul(mix(l.c, [0.42, 0.3, 0.15], 0.4 * smooth(0.5, 0, p[1])), 0.94), scl: 1.9 }; }, { sides: r(0) > 0.07 ? 5 : 3, rows: Array.from({ length: n + 1 }, (_, i) => i / n), mid: [3, max(3, n >> 1)], few: [2, 3] }); };
  for (let i = 0; i < 19; i++) {
    const big = i < 6, k = big ? [0, 0, 1, 2, 0, 0][i] : i % 3, g = great[k], z = k ? (k === 1 ? 1 : -1) : i % 2 ? 1 : -1, t = g.len * lerp(0.15, 0.85, (i * 0.618 + 0.2) % 1), p = g.at(t), r = big ? lerp(0.1, 0.15, H(i, 3)) : lerp(0.034, 0.062, H(i, 3)), dx = (big ? 0.6 : 1.3) * (H(i, 2) > 0.5 ? 1 : -1) * lerp(0.4, 1, H(i, 4));
    const run = (from, DX, r0, n, seed) => Array.from({ length: n }, (_, j) => { const f = (j + 1) / n, y = lerp(from[1], -0.18, pow(f, 1.1)), x = from[0] + DX * f + 0.16 * sin(f * 6.5 + seed * 2) * f * (1.3 - f); return [x, y, z * (max(face(x, y, z), abs(from[2]) * (1 - f)) + r0 * lerp(0.6, 0.2, f) + 0.14 * f * f)]; });
    const L = [p, V.mad(V.lerp(p, run(p, dx, r, 6, i)[0], 0.5), [0, 0, z], r), ...run(p, dx, r, 6, i)], b = L[H(i, 6) > 0.5 ? 4 : 3];
    parts.push(vein(L, v => r * lerp(1.1, 0.42, v), big ? 10 : 8, i), vein([b, ...run(b, -Math.sign(dx) * lerp(0.35, 0.7, H(i, 7)), r * 0.7, 4, i + 9)], v => r * lerp(0.74, 0.3, v), 6, i + 30));
  }
  const rocks = rock.map(([x, y, z, r], i) => make(new Group([crag([x, y, z], [r, r * 0.86, r * 0.76], { s: s + i * 3, cuts: 13, bed: 0.4, ledge: 0.04, gape: 0.025, bite: 0.04, worn: 0.14 })]), {
    name: 'stone', h: r * 0.07, tris: i > 4 ? 110 : 330, tris3: i > 4 ? 56 : 150, tris2: i > 4 ? 24 : 64, ao: 0.4, crisp: { deg: 40, flat: 0.35 }, touch: weather({ s: s + i, base: [0.26, 0.255, 0.3], pale: [0.38, 0.37, 0.39], top: [0.3, 0.3, 0.12], red: 0.35, gold: 0.2, rust: 0.4, low: 0.4 }),
  }));
  // moss on their backs, weed, and young leaves
  const skin = (g, t, a) => { const p = g.at(t), T = V.norm(V.sub(g.at(t + 0.1), g.at(t - 0.1))), X = V.norm(V.mad(g.up, T, -V.dot(g.up, T))), Y = V.cross(T, X), N = V.add(V.mul(X, cos(a)), V.mul(Y, sin(a))); return [V.mad(p, N, g.thick(t)), N]; };
  for (let i = 0; i < 11; i++) { const g = great[[0, 1, 0, 2, 0, 1, 0, 2, 0, 1, 2][i]], t0 = g.len * lerp(0.16, 0.84, (i * 0.618 + 0.3) % 1), a0 = 1.1 * (H(i, 31) - 0.5); parts.push(pelt((x, y) => skin(g, t0 + y, a0 + x / g.thick(t0)), lerp(0.9, 1.4, H(i, 32)) * g.thick(t0), lerp(0.26, 0.5, H(i, 33)), 0.045, (p, N, w) => moss(p, N, w, s + i), (p, N) => ({ ...bark(p, N, s, { green: 0.35 }), lay: BARK + 64 }), s * 7 + i)); }
  for (let i = 0; i < 9; i++) { const g = great[i % 3], [p, N] = skin(g, g.len * lerp(0.16, 0.86, (i + H(i, 11)) / 9), 0.9 * (H(i, 18) - 0.5)); parts.push(...frond(p, i * 2.4, lerp(0.7, 1.35, H(i, 13)), lerp(0.13, 0.19, H(i, 14)), s * 9 + i, { up: lerp(0.5, 1.1, H(i, 15)), fall: -1.35, age: 0.5 * H(i, 16), glow: H(i, 17) > 0.4 ? 0.55 : 0, rows: 6 })); }
  for (let i = 0; i < 7; i++) { const g = great[i % 3], [p, N] = skin(g, g.len * lerp(0.15, 0.85, (i + H(i, 21)) / 7), (i % 2 ? 1.2 : -1.2) + 0.5 * H(i, 23)); parts.push(...tuft(V.mad(p, N, -0.02), N, lerp(0.22, 0.34, H(i, 22)), s * 5 + i, { n: 6 })); }
  return fit(one(rocks, parts), [-3.143, -0.193, -1.104], [3.044, 2.501, 1.184]);
};

// Where nobody planted anything three young ones stand in the way, wound round each other, with a leaf to either hand at every step
M.kel_ladder = () => {
  const s = 41, top = 41.2, H = (i, j) => hash(i, j, s), parts = [], drift = y => { const g = pow(clamp(y / top), 1.4), e = smooth(1, 12, y); return [-0.5 * g + 0.4 * e * sin(y * 0.21), y, -2.2 * g + 0.4 * e * cos(y * 0.18 + 1)]; };
  const L = [0, 1, 2].map(k => { const p = 15 + 4 * k, a0 = (k / 3) * TAU; return { p, at: y => { const w = pow(clamp((y - p) / (top - p)), 1.3), a = a0 + 0.8 * min(y, p + 3); return V.add(drift(y), [sin(a) * 0.075 + sin(a0 + 1) * 1.5 * w, 0, cos(a) * 0.075 + cos(a0 + 1) * 1.5 * w]); } }; });
  L.forEach((q, k) => parts.push(limb(q.at, y => lerp(0.075, 0.04, y / top) * lerp(0.7, 1, smooth(0, 0.5, y)), [-0.1, 0.4, 1, 1.7, 2.5, 3.4, 4.4, 5.6, 7, 8.7, 10.8, 13.5, 17, 21, 26, 32, top], s + k, { sides: 4, mid: [3, 10], few: [3, 5], green: 0.12 })));
  for (let i = 0; i < 19; i++) { const y = lerp(1.35, 12.5, pow(i / 18, 1.15)), a = i * PI + 0.35 * i + 0.4 * (H(i, 1) - 0.5), len = lerp(0.75, 2.3, smooth(0.8, 7, y)) * lerp(0.85, 1.12, H(i, 2)); parts.push(...frond(V.mad(drift(y), dir(a), 0.1), a, len, lerp(0.11, 0.2, smooth(1, 6, y)), s * 3 + i, { up: lerp(0.25, 0.7, H(i, 3)), fall: -lerp(0.95, 1.35, H(i, 4)), age: 0.5 * H(i, 5) * smooth(5, 1, y), glow: i % 3 ? 0.55 : 0, rows: 6, small: y > 6.5 })); }
  for (let i = 0; i < 12; i++) { const q = L[i % 3], y = lerp(14, top - 0.4, pow((i + 0.5 * H(i, 6)) / 11.6, 0.95)), a = i * 2.4; parts.push(...frond(q.at(y), a, lerp(2, 3.6, H(i, 7)), lerp(0.24, 0.36, H(i, 8)), s * 7 + i, { up: lerp(0.2, 0.8, H(i, 9)), fall: -lerp(0.7, 1.3, H(i, 10)), glow: i % 2 ? 0.5 : 0, small: true })); }
  const foot = { s, foot: [0, 0], beyond: p => hypot(p[0], p[2]) - 0.15, claws: () => [roots(Array.from({ length: 7 }, (_, i) => [(i / 7) * TAU + 0.5 * H(i, 11), lerp(0.24, 0.6, H(i, 12)), lerp(0.34, 0.56, H(i, 13)), lerp(0.03, 0.046, H(i, 14)), 0.5 * (H(i, 15) - 0.5), 0.3]), () => 0.13, s, { deep: -0.09, forks: 1, k: 0.02 })] };
  parts.push(...hold([foot], { R: 0.56 }, { tris: 620, stones: [[0.2, 0.12, 0.2, 1]] }));
  return fit(one(parts), [-3.036, -0.103, -4.887], [2.302, 41.502, 1.396]);
};

// A curtain: two that sank down across the way and held each other, and everything that grew on them hangs
M.kel_curtain = () => {
  const s = 47, H = (i, j) => hash(i, j, s), parts = [], top = 44.6;
  const rail = (x, k) => [x, 6.72 + 0.13 * x * x + 0.1 * sin(x * 2.3 + k * PI) + (k ? 0.05 : -0.05), 0.16 * cos(x * 2.3 + k * PI) + 0.12 * sin(x * 1.1)];
  for (const k of [0, 1]) { const f = v => rail(lerp(-2.35, 2.35, v), k); parts.push(stalk(f, v => 0.075 + 0.02 * sin(v * 9 + k), 16, (u, v) => { const l = bark(f(v), [0, 0.4, 0], s + k, { green: 0.15 }); return { ...l, lay: BARK + 64, scl: 1.8 }; })); }
  for (let i = 0; i < 24; i++) {
    const x = lerp(-2.25, 2.25, (i + 0.2 + 0.6 * H(i, 1)) / 24), z = i % 2 ? 1 : -1, len = lerp(3.3, 4.95, H(i, 2)) * lerp(1, 0.86, abs(x) / 2.2), p = rail(x, i % 2), age = H(i, 3) > 0.75 ? 0.9 : 0.35 * H(i, 3);
    parts.push(...frond(V.add(p, [0, 0, 0.05 * z]), (z > 0 ? 0 : PI) + 0.8 * (H(i, 4) - 0.5), len, lerp(0.25, 0.4, H(i, 5)), s * 3 + i, { up: lerp(-1.1, -0.5, H(i, 6)), rise: lerp(-1.35, -1.1, H(i, 6)), fall: -1.57, age, glow: i % 3 === 1 ? 0.55 : 0, rows: 8, wring: 0.4 }));
  }
  [[-2.3, -1.2, 0.3], [-0.8, 0.5, -1.4], [0.9, -0.4, 1.5], [2.3, 1, -0.4]].forEach(([x, X, Z], k) => {
    const p = rail(x, k & 1), at = y => { const g = pow(clamp((y - 6.7) / (top - 6.7)), 1.2), e = smooth(6.7, 14, y); return [p[0] + X * g + 0.4 * e * sin(y * 0.23 + k * 2), y, p[2] + Z * g + 0.4 * e * cos(y * 0.2 + k)]; };
    parts.push(limb(at, y => lerp(0.07, 0.035, (y - 6.7) / (top - 6.7)), [p[1] - 0.05, 8, 10, 12.5, 16, 20, 25, 31, 38, top], s + 5 + k, { sides: 4, mid: [3, 5], few: [2, 3], green: 0.1 }));
    for (let i = 0; i < 4; i++) { const q = s * 13 + k * 7 + i, y = lerp(8.5, top - 0.5, pow((i + 0.6 * hash(q, 1)) / 3.8, 0.9)); parts.push(...frond(at(y), i * 2.4 + k, lerp(2, 3.2, hash(q, 2)), lerp(0.22, 0.34, hash(q, 3)), q, { up: lerp(0.2, 0.8, hash(q, 4)), fall: -lerp(0.9, 1.4, hash(q, 5)), glow: i % 2 ? 0.5 : 0, small: true })); }
  });
  return fit(one(parts), [-4.076, 1.809, -2.313], [3.811, 44.952, 2.427]);
};

// The roof: where the forest reaches the light it lies down, and its leaves float side by side on what holds them up
M.kel_canopy = () => {
  const s = 53, H = (i, j) => hash(i, j, s), parts = [], knots = [[0.3, 0.2], [-3.3, -1.6], [-1.6, 2.7], [2.6, -2.5], [3.6, 1.7], [-4.4, 0.9], [0.8, -3.5], [5.4, -0.6]];
  knots.forEach(([x, z], k) => {
    const c = [x, -0.16 - 0.3 * H(k, 1), z], j = k ? knots[(k * 3) % k] : [1.6, 1.4], f = v => [lerp(c[0], j[0], v) + 0.4 * sin(v * PI + k), c[1] - 0.35 * sin(v * PI), lerp(c[2], j[1], v) + 0.4 * sin(v * PI * 2 + k)];
    parts.push(stalk(f, v => 0.055, 5, (u, v) => ({ ...bark([0, 30, 0], [0, -1, 0], s + k), lay: HIDE, scl: 2.5 })));
    for (let i = 0; i < 6; i++) { const q = s * 3 + k * 9 + i, a = (i / 6) * TAU + k + 0.6 * (hash(q, 1) - 0.5), p = [c[0], c[1] + 0.1 * hash(q, 2), c[2]]; parts.push(...frond(p, a, lerp(2.4, 4.2, hash(q, 3)), lerp(0.36, 0.58, hash(q, 4)), q, { up: lerp(-0.05, 0.25, hash(q, 5)), fall: -lerp(0.12, 0.62, hash(q, 6)), age: 0.4 * hash(q, 7), glow: hash(q, 8) > 0.35 ? 0.6 : 0, small: true })); }
  });
  return fit(one(parts), [-6.878, -1.779, -5.46], [7.926, 0.044, 5.543]);
};

// The forest behind the forest, for places that nobody goes to
M.kel_spire = () => {
  const s = 61, H = (i, j) => hash(i, j, s), parts = [];
  [[-5.7, -1.1, 1.15, 3], [-3.5, 2, 0.85, 2], [-1.3, -1.7, 1.3, 3], [0.7, 2.3, 0.8, 2], [2.4, -0.5, 1.2, 3], [4.5, 1.7, 0.9, 2], [6.1, -1.5, 0.95, 2]].forEach(([x, z, g, n], t) => {
    for (let k = 0; k < n; k++) {
      const a0 = (k / n) * TAU + t, p = lerp(11, 21, H(t * 5 + k, 1)), out = [x * 0.72 + 3 * (H(t * 5 + k, 2) - 0.5), z * 1.1 + 4.4 * (H(t * 5 + k, 3) - 0.5)], q = y => lerp(1, 0.6, smooth(0, 16, y));
      const at = y => { const w = pow(clamp((y - p) / (TOP - p)), 1.3), a = a0 + 0.17 * min(y, p + 3), R = g * 0.44 * q(y) + 0.75 * g * pow(clamp(1 - y / 2.6), 1.6), e = smooth(p, p + 9, y); return [x + 0.5 * sin(y * 0.16 + t) * smooth(0, 10, y) + sin(a) * R + out[0] * w + 0.6 * e * sin(y * 0.23 + k * 3), y, z + 0.5 * cos(y * 0.14 + t * 2) * smooth(0, 10, y) + cos(a) * R + out[1] * w + 0.6 * e * cos(y * 0.2 + k)]; };
      parts.push(limb(at, y => g * 0.47 * q(y) * lerp(1, 0.34, smooth(16, 43, y)) * lerp(0.6, 1, smooth(-0.5, 1.6, y)), [-0.7, 0.4, 1.5, 3.2, 6, 10, 15, 21, 28, 36, TOP], s + t * 5 + k, { sides: 5, mid: [4, 6], few: [3, 4] }));
      for (let i = 0; i < 4; i++) { const r = s * 7 + t * 31 + k * 9 + i, y = lerp(9, TOP - 0.5, (i + 0.7 * hash(r, 1)) / 3.8), c = at(y); parts.push(...frond(c, i * 2.4 + k + t, lerp(3.4, 5.6, hash(r, 2)), lerp(0.36, 0.55, hash(r, 3)), r, { up: lerp(0.2, 0.9, hash(r, 4)), fall: -lerp(0.7, 1.4, hash(r, 5)), glow: hash(r, 6) > 0.5 ? 0.45 : 0, small: true })); }
    }
  });
  return fit(one(parts), [-12.698, -0.77, -6.652], [12.801, 45.293, 9.56]);
};

export default () => Object.fromEntries(Object.entries(M).filter(([k]) => !process.env.ONLY || process.env.ONLY.split(',').includes(k)).map(([k, f]) => {
  const m = f(), a = [9e9, 9e9, 9e9], b = [-9e9, -9e9, -9e9];
  m.pos.forEach((v, i) => { a[i % 3] = min(a[i % 3], v); b[i % 3] = max(b[i % 3], v); });
  console.log(`  ${k}: ${m.idx.length / 3} → ${m.idx3.length / 3} → ${m.idx2.length / 3} triangles, ${m.lay.length} vertices, box ${a.map(v => v.toFixed(2))} … ${b.map(v => v.toFixed(2))}`);
  return [k, m];
}));
