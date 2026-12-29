// The hull of the Hollow Fathomers: a boat somebody built round himself, and he is gone. Eight strakes of black iron, clinker-laid: each laps over the one below it,
// and in front they sweep up to a stem as planks do at a bow. A brass keel down the breastbone, brass round the armholes, oak inside. Something has come out through
// the left breast, and something went in at the kidney; there one sees the ribs, the planks behind them, and that it is empty.
// All of it is written as how far it stands off one barrel (T), which the wrecked hull (bare.mjs) shares.
import { V, clamp, lerp, smooth, noise, hash, ball, box, bar, rope, plate, field, cut, Group } from '../../sdf.mjs';
import { join } from '../../mesh.mjs';
import { over, engrave, barnacle, n3, f3, shelter } from '../../matter.mjs';
import { coarse } from '../../strips.mjs';
import { PLATE, EDGE, TRIM, OAK, forge } from './frame.mjs';
const { sin, cos, hypot, abs, max, min, floor, atan2, sqrt, exp, round, PI } = Math;

// the picture goes where it is looked at: whatever faces inward, or lies inside, makes do with less
export const fine = (p, n) => (hypot(p[0], p[2]) < T(atan2(p[0], p[2]), p[1]) - 0.004 || n[0] * p[0] + n[2] * p[2] < -0.02 ? 0.5 : 1.35);
// The engine's iron, as matter.mjs lays it on, repeats every 22 cm, and its pits are then as large as these rivets and drown them. At its finest it is only grain
export const quiet = p => ({ ...p, lay: 3, scl: 15.6 });

// ───── the barrel: half its width, how far it stands before the spine and behind it, at every height; a curve through these
const through = L => y => {
  let i = 0;
  while (i < L.length - 2 && y > L[i + 1][0]) i++;
  const p0 = L[max(i - 1, 0)][1], p1 = L[i][1], p2 = L[i + 1][1], p3 = L[min(i + 2, L.length - 1)][1], t = clamp((y - L[i][0]) / (L[i + 1][0] - L[i][0]));
  return 0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t);
};
const W = through([[1.02, 0.178], [1.08, 0.171], [1.15, 0.17], [1.22, 0.183], [1.29, 0.201], [1.36, 0.212], [1.41, 0.211], [1.45, 0.199], [1.48, 0.172], [1.505, 0.1]]);
const F = through([[1.02, 0.146], [1.08, 0.143], [1.15, 0.147], [1.22, 0.158], [1.29, 0.168], [1.36, 0.17], [1.41, 0.162], [1.45, 0.145], [1.48, 0.122], [1.505, 0.09]]);
const K = through([[1.02, 0.144], [1.08, 0.139], [1.15, 0.137], [1.22, 0.143], [1.29, 0.151], [1.36, 0.154], [1.41, 0.149], [1.45, 0.136], [1.48, 0.117], [1.505, 0.09]]);
const NN = 2.25;
const raw = (a, y) => ((abs(sin(a)) / W(y)) ** NN + (abs(cos(a)) / (cos(a) >= 0 ? F(y) : K(y))) ** NN) ** (-1 / NN) + 0.015 * max(1 - abs(a) / 0.62, 0) ** 1.25 * smooth(1.5, 1.42, y);
// asked a hundred million times: written down once, every 2 mm of height and one and a half degrees, with how much the wall leans there
export const Y0 = 1.02, Y1 = 1.505;
const NA = 240, NY = 243, DA = (2 * PI) / NA, DY = (Y1 - Y0) / NY, TAB = new Float32Array((NA + 1) * (NY + 1)), LEAN = new Float32Array((NA + 1) * (NY + 1));
for (let j = 0; j <= NY; j++) for (let i = 0; i <= NA; i++) {
  const a = i * DA - PI, y = Y0 + j * DY, r = raw(a, y), sy = (raw(a, min(y + 0.002, Y1)) - raw(a, max(y - 0.002, Y0))) / 0.004, sa = (raw(a + 0.01, y) - raw(a - 0.01, y)) / (0.02 * r);
  TAB[j * (NA + 1) + i] = r;
  LEAN[j * (NA + 1) + i] = 1 / sqrt(1 + min(sy * sy, 30) + sa * sa);
}
const ask = (A, a, y) => {
  const u = clamp((a + PI) / DA, 0, NA - 0.001), v = clamp((y - Y0) / DY, 0, NY - 0.001), i = floor(u), j = floor(v), f = u - i, g = v - j, k = j * (NA + 1) + i;
  return (A[k] * (1 - f) + A[k + 1] * f) * (1 - g) + (A[k + NA + 1] * (1 - f) + A[k + NA + 2] * f) * g;
};
export const T = (a, y) => ask(TAB, a, y), lean = (a, y) => ask(LEAN, a, y);
export const at = (a, y, off = 0) => { const r = T(a, y) + off; return [sin(a) * r, y, cos(a) * r]; };
export const facing = (a, y) => { const p = at(a, y), u = V.sub(at(a + 0.02, y), at(a - 0.02, y)), v = V.sub(at(a, min(y + 0.004, Y1)), at(a, y - 0.004)), n = V.norm(V.cross(u, v)); return n[0] * p[0] + n[2] * p[2] < 0 ? V.mul(n, -1) : n; };
// everything on it turns with waist and chest alike, by its height alone, or the boat would come apart at every step
export const crew = s => {
  s.along = (x, y) => clamp((y - 1) / 0.5);
  s.bone = [[2, 0.17], [3, 0.56]];
  s.stiff = true;
  return s;
};
// a piece of the barrel's wall. off, deep: (angle, height) → metres its outer and its inner face stand off it; from, to: angle → height of its edges;
// inside(a, y) → metres in from any other outline
export const wall = (off, deep, from, to, y0, y1, o = {}) => {
  const ym = (y0 + y1) / 2, hh = (y1 - y0) / 2 + 0.004, s = field([0, ym, 0, 0.36], (x, y, z) => {
    const r = hypot(x, z), a = atan2(x, z), t = T(a, y), k = lean(a, y), lo = from(a) - y, hi = y - to(a), e = max(lo, hi, o.inside ? -o.inside(a, y) : -1);
    if (e > 0.02) return e;
    const w = max((r - t - off(a, y)) * k, (t + deep(a, y) - r) * k), u = e + 0.0008, v = w + 0.0008;
    return (min(max(u, v), 0) + hypot(max(u, 0), max(v, 0)) - 0.0008) * 0.9;
  }, { k: 0.0008, stiff: true, ...o });
  s.far = (x, y, z) => { const r = hypot(x, z); return max(abs(y - ym) - hh, r - 0.245, 0.055 - r, 0); };
  s.own = (x, y, z) => [atan2(x, z), y, hypot(x, z)];
  return crew(s);
};

// ───── the strakes. Line j is the lower edge of strake j. They rise to the stem in front, sag at the flanks, and none was quite true to begin with
export const NS = 8;
const FLANK = [1.034, 1.09, 1.147, 1.203, 1.26, 1.318, 1.374, 1.428, 1.5];
export const line = (j, a) => FLANK[j] + [0, 0.012, 0.024, 0.032, 0.036, 0.034, 0.026, 0.012, 0][j] * max(cos(a), 0) ** 1.6 + 0.0045 * noise(a * 1.3 + 9, j * 3.7, 2, 17) * (j && j < NS ? 1 : 0) - 0.004 * (j > 0 && j < NS ? 1 : 0) * max(-cos(a), 0);
const lines = Array.from({ length: NS + 1 }, (_, j) => Float32Array.from({ length: 241 }, (_, i) => line(j, (i / 240) * 2 * PI - PI)));
export const edgeOf = (j, a) => { const u = clamp((a + PI) / (2 * PI)) * 240, i = min(floor(u), 239), L = lines[j]; return L[i] + (L[i + 1] - L[i]) * (u - i); };
// how far strake j stands off the barrel: tucked under the one above, proud of the one below; bowed a little between, and beaten where the sea beat it: [angle, height, wide, deep]
const DENTS = [[-0.62, 1.235, 0.036, 0.011], [0.32, 1.125, 0.03, 0.008], [1.5, 1.24, 0.045, 0.011], [-1.35, 1.12, 0.036, 0.009], [2.5, 1.33, 0.05, 0.01], [-2.35, 1.2, 0.045, 0.012], [-0.9, 1.4, 0.03, 0.007], [-2.9, 1.39, 0.034, 0.007]];
const dent = (a, y) => { let h = 0; for (const [b, v, w, d] of DENTS) { const e = hypot((a - b) * 0.19, y - v); if (e < w) h += d * smooth(w, 0, e); } return h; };
export const proud = (j, a, y) => {
  const lo = edgeOf(j, a), v = clamp((y - lo) / (edgeOf(j + 1, a) - lo));
  return lerp(0.0122, 0.0012, v) + 0.003 * sin(v * PI) - dent(a, y) + 0.0022 * noise(a * 2.6, j * 5.1, 4, 23);
};
// a row of rivets that follows an edge: up: metres above it. Some heads have gone and left a hole that weeps rust
export const nailed = (paint, j, { up = 0.0132, every = 0.0405, r = 0.0056, high = 0.0028, lost = 0.14, seed = j, drop = () => 0 } = {}) => {
  const of = own => { const [a, h] = own(), y = h - drop(a), u = (a * 0.195) / every, i = round(u); return [hypot((u - i) * every, y - edgeOf(j, a) - up) / r, hash(i, j, seed, 5) < lost, y - edgeOf(j, a) - up, abs(u - i) * every]; };
  return over(quiet(paint), {
    fine(x, y, z, own) { const [d, gone] = of(own); return gone ? (d < 0.75 ? -0.0022 * smooth(0.75, 0.4, d) : 0) : d < 1 ? high * sqrt(1 - d * d * 0.94) : d < 1.6 ? -0.0004 * (1.6 - d) : 0; },
    look(t, x, y, z, own) {
      const [d, gone, w, e] = of(own), g = n3(x * 300, y * 300, z * 300, 8), [a, h0] = own(), h = h0 - drop(a), low = h - edgeOf(j, a), lap = edgeOf(j + 1, a) - h;
      // the edge it was hauled over stones by is bright, though not everywhere; and in under the next strake sits dirt no brush ever reached
      const m = smooth(0.0058, 0.0022, low + 0.0016 * g) * smooth(-0.22, 0.2, n3(a * 4.2, j * 3.1, 2, 12) + 0.35 * n3(a * 21, h * 60, j, 13));
      t.c = V.lerp(t.c, [0.7, 0.7, 0.68], m * 0.85);
      t.rough = lerp(t.rough, 0.3, m);
      t.metal = lerp(t.metal, 1, m);
      const s = smooth(0.0125, 0.002, lap + 0.004 * n3(a * 14, j, 5, 14));
      t.c = V.lerp(t.c, [0.04, 0.036, 0.033], s * 0.8);
      t.rough = lerp(t.rough, 0.93, s);
      t.metal *= 1 - 0.7 * s;
      if (d < 1 && !gone) { t.c = V.lerp(t.c, [0.44, 0.4, 0.36], 0.7 * smooth(1, 0.3, d)); t.rough = lerp(t.rough, 0.42 + g * 0.1, 0.7); t.metal = lerp(t.metal, 0.9, 0.7); }
      else if (d < 1.75) { const k = smooth(1.75, 1.05, d) * (gone ? smooth(0.2, 0.9, d) * 0.6 + 0.4 : 1); t.c = V.lerp(t.c, [0.055, 0.042, 0.036], k * 0.85); t.rough = lerp(t.rough, 0.92, k); t.metal *= 1 - k * 0.8; }
      // what they have wept
      if (w < 0 && e < r * 1.1) { const k = smooth(r * 1.1, 0, e + 0.0009 * g) * smooth(-0.011, 0, w) * (gone ? 0.9 : 0.5); t.c = V.lerp(t.c, [0.42, 0.21, 0.1], k * 0.7); t.rough = lerp(t.rough, 0.9, k); t.metal *= 1 - k * 0.7; }
    },
  });
};
// Oak that nobody sees by any light but its own: grey-green where the damp stands, and a cold shine from nowhere
export const INNER = (seed, o) => ({ ...OAK(seed, { c: [0.46, 0.39, 0.3], green: 0.45, worm: 0.7, checks: 0.8, ...o }), glow: 0.3 });

// ───── the holes. Each has a middle (angle, height), a ragged radius, and stands in the plane of the wall there
export const holeAt = (a0, y0, size, seed) => {
  const R0 = T(a0, y0), J = 11, rag = Array.from({ length: J }, (_, i) => size * (0.8 + 0.42 * hash(i, seed, 3, 7)));
  const radius = f => { const u = ((f / (2 * PI) + 1) % 1) * J, i = floor(u) % J, t = u - floor(u); return lerp(rag[i], rag[(i + 1) % J], t); };
  return { a0, y0, size, radius, flat: (a, y) => [(a - a0) * R0, y - y0], out: (a, y) => { const u = (a - a0) * R0, v = y - y0, d = hypot(u, v); return d > size * 2.2 ? d - size * 1.3 : (d - radius(atan2(v, u))) * 0.8; } };
};
export const BREAST = holeAt(0.56, 1.318, 0.045, 4), KIDNEY = holeAt(2.5, 1.142, 0.026, 9);
const pierced = (h, more = 0, o = {}) => cut(Object.assign(field([...at(h.a0, h.y0), h.size * 2.4], (x, y, z) => max(h.out(atan2(x, z), y) - more, abs(hypot(x, z) - T(h.a0, h.y0)) - 0.05), { k: 0.0008, ...o })));
// what was there once is bent out round the edge in petals: [angle round the hole, metres long, half its width, how far it is bent, how it curls]
const petals = (h, L, paint) => L.map(([f, l, w, turn, curl], i) => {
  const r = h.radius(f) + 0.004, a = h.a0 + (cos(f) * r) / T(h.a0, h.y0), y = h.y0 + sin(f) * r, n = facing(a, y), p = at(a, y, 0.0045), o = V.norm(V.sub(p, at(h.a0, h.y0, 0.0045))), side = V.norm(V.cross(n, o)), dir = V.norm(V.add(V.mul(o, -cos(turn)), V.mul(n, sin(turn))));
  const q = k => (hash(i, k, h.size * 999, 3) - 0.5) * w * 0.5;
  return crew(plate(p, [[-w * 1.15, -0.012], [w * 1.15, -0.012], [w * 0.9 + q(1), l * 0.3], [w * 0.62 + q(2), l * 0.62], [w * 0.2 + q(3), l], [-w * 0.24, l * 0.8 + q(4)], [-w * 0.7 + q(5), l * 0.5], [-w + q(6), l * 0.22]], 0.003, { to: dir, side, bow: (x, z) => (z > 0 ? -curl * z * z : 0) + 14 * x * x, round: 0.0009, reach: 0.02, k: 0.0008, paint, stiff: true }));
});

// ───── the armholes: where a pipe as wide as a sleeve comes through the wall
export const ARM = { c: [0.2, 1.445, -0.01], n: V.norm([0.85, 0.53, 0]), r: 0.081 };
const PERP = [-ARM.n[1], ARM.n[0], 0];
export const armhole = s => { const c = [s * ARM.c[0], ARM.c[1], ARM.c[2]], n = [s * ARM.n[0], ARM.n[1], 0]; return cut(bar(V.mad(c, n, -0.05), V.mad(c, n, 0.16), ARM.r, ARM.r + 0.006, { k: 0.0008 })); };
export const rimOf = (s, off = 0.009, wide = 0, N = 36) => Array.from({ length: N + 1 }, (_, i) => {
  const f = (i / N) * 2 * PI, e = V.add(V.mul(PERP, cos(f) * (ARM.r + wide)), [0, 0, sin(f) * (ARM.r + wide)]);
  let q = null;
  for (let k = 0.14; k > -0.1; k -= 0.001) { const p = V.add(V.mad(ARM.c, ARM.n, k), e), r = hypot(p[0], p[2]); if (p[1] <= Y1 && r < T(atan2(p[0], p[2]), p[1]) + off) { q = p; break; } }
  q = q || V.add(ARM.c, e);
  return [s * q[0], q[1], q[2]];
});
export const neckhole = () => cut(bar([0, 1.44, -0.005], [0, 1.6, -0.005], 0.088, 0.088, { k: 0.0008 }));

// ───── the keel: a brass rib down the breastbone on a foot riveted through the ends of the strakes, and the scroll it ends in under the throat
export const front = (y, off = 0) => T(0, y) + off;
const KEEL = over(TRIM(61, { polish: 0.45, wear: 0.95, green: 0.6 }), {
  // the edge everything struck: bright, notched
  look(t, x, y, z) { const k = smooth(0.021, 0.026, z - T(0, y) + 0.0012 * n3(y * 60, 3, 1, 5)) * smooth(-0.35, 0.25, n3(y * 23, 1, 1, 6) + 0.25); t.c = V.lerp(t.c, [0.93, 0.79, 0.5], k * 0.8); t.rough = lerp(t.rough, 0.24, k * 0.85); t.metal = lerp(t.metal, 1, k); },
});
export const keel = (from, to, bend = () => 0, paint = KEEL) => {
  const P = [], N = 26;
  for (let i = 0; i <= N; i++) { const y = lerp(from, to, i / N); P.push([front(y, 0.0228 - 0.003 * max(0, n3(y * 47, 2, 1, 9)) ** 2 * 4 - 0.012 * smooth(from + 0.02, from, y) + bend(y)), y]); }
  const O = [...P, ...P.map(([, y]) => [front(y, -0.002 + bend(y)), y]).reverse()], c = [(max(...O.map(p => p[0])) + min(...O.map(p => p[0]))) / 2, (from + to) / 2];
  return crew(plate([0, c[1], c[0]], O.map(([z, y]) => [z - c[0], y - c[1]]), 0.0062, { to: [0, 1, 0], side: [0, 0, 1], round: 0.0016, reach: 0.02, k: 0.001, paint, stiff: true }));
};
export const scroll = (paint = KEEL) => {
  // a fiddlehead, as on the stem of a boat
  const c = [0, 1.418, 0.1865], P = [[0, 1.37, front(1.37, 0.018)], [0, 1.392, front(1.392, 0.0215)]];
  for (let i = 0; i <= 14; i++) { const f = 0.15 + (i / 14) * 5.6, r = lerp(0.0142, 0.0035, i / 14); P.push([0, c[1] + r * sin(f) * 1.05, c[2] + r * cos(f)]); }
  return crew(rope(P, [0.0068, 0.007, 0.0066, 0.006, 0.0054, 0.005, 0.0062], { n: 34, k: 0.0012, paint, stiff: true }));
};
export const foot = (from, to, half = 0.0215, paint = TRIM(62, { green: 0.75, wear: 0.5 })) => {
  const riveted = over(paint, (() => {
    const far = (x, y) => { const k = round((y - from) / 0.036 - 0.5) + 0.5; return hypot(abs(x) - half * 0.64, y - from - k * 0.036) / 0.0042; };
    return { fine: (x, y) => { const d = far(x, y); return d < 1 ? 0.0022 * sqrt(1 - d * d * 0.94) : 0; }, look(t, x, y) { const d = far(x, y); if (d < 1) { t.c = V.lerp(t.c, [0.84, 0.68, 0.42], 0.7 * smooth(1, 0.4, d)); t.rough = lerp(t.rough, 0.34, 0.6); t.metal = 1; } else if (d < 1.7) t.c = V.mul(t.c, lerp(0.42, 1, (d - 1) / 0.7)); } };
  })());
  return wall((a, y) => 0.0158, () => 0.002, () => from, () => to, from, to, { paint: riveted, inside: (a, y) => (cos(a) > 0 ? half - abs(sin(a)) * T(a, y) : -1) });
};

// ───── the plate with his number: hammered on crooked, the figures struck with a cold chisel
const stroke = L => (u, w) => { let d = 9; for (const [a, b, c, e] of L) { const x = c - a, y = e - b, t = clamp(((u - a) * x + (w - b) * y) / (x * x + y * y)); d = min(d, hypot(u - a - x * t, w - b - y * t)); } return smooth(0.0021, 0.0011, d); };
const FIGURES = Object.assign(stroke([[-0.025, -0.0085, -0.025, 0.0085], [-0.025, 0.0085, -0.0155, -0.0085], [-0.0155, -0.0085, -0.0155, 0.0085], [-0.0095, 0.0015, -0.0055, 0.0015], [-0.0055, 0.0015, -0.0055, 0.0075], [-0.0055, 0.0075, -0.0095, 0.0075], [-0.0095, 0.0075, -0.0095, 0.0015], [-0.0095, -0.003, -0.0055, -0.003], [0.005, 0.0065, 0.009, 0.0095], [0.009, 0.0095, 0.009, -0.0092], [0.017, 0.0065, 0.021, 0.0095], [0.021, 0.0095, 0.021, -0.0092]]), { size: 0, tall: 0 });
const NUMBER = () => {
  const a0 = -0.6, y0 = 1.362, p = at(a0, y0), n = facing(a0, y0), side = V.norm(V.sub(V.cross([0, 1, 0], n), [0, 0.09, 0])), up = V.cross(n, side), R = T(a0, y0);
  const q = (a, y) => { const d = V.sub(at(a, y), p); return [V.dot(d, side), V.dot(d, up)]; };
  const paint = engrave(TRIM(63, { green: 0.35, polish: 0.4, brown: 0.45, wear: 0.8 }), FIGURES, { on: { c: p, to: n, side }, deep: 0.0016, dirt: 1, worn: 0.12, reach: 0.05 });
  const nails = over(paint, { fine: (x, y, z) => { const d = V.sub([x, y, z], p), e = hypot(abs(V.dot(d, side)) - 0.0305, abs(V.dot(d, up)) - 0.0125) / 0.0032; return e < 1 ? 0.0017 * sqrt(1 - e * e) : 0; } });
  return wall(() => 0.0152, () => 0, () => y0 - 0.026, () => y0 + 0.026, y0 - 0.03, y0 + 0.03, { paint: nails, inside: (a, y) => { if (abs(a - a0) > 0.6) return -1; const [u, w] = q(a, y); return min(0.036 - abs(u), 0.0175 - abs(w), 0.049 - abs(u) - abs(w)); } });
};

// What is left of the boat's paint: red lead below the water, a white line above it. It has chalked, and gone in scales wherever rust came up under it
const painted = (p, c, much, from = -1, to = 1) => {
  const left = (x, y, z, own) => { const [a, h] = own(), v = n3(a * 9, h * 30, 3, 15) * 0.0022; return h + v < from || h + v > to ? 0 : smooth(0.02, 0.09, f3(x * 19, y * 27, z * 19, 16) + 0.3 * n3(x * 66, y * 66, z * 66, 17) + much - 0.5); };
  return over(p, {
    fine: (x, y, z, own) => 0.0006 * left(x, y, z, own),
    look(t, x, y, z, own) {
      const k = left(x, y, z, own) * smooth(0.15, 0.6, t.metal);
      if (k <= 0) return;
      t.c = V.lerp(t.c, V.mul(c, 0.92 + 0.3 * f3(x * 50, y * 50, z * 50, 18)), k * 0.9);
      t.rough = lerp(t.rough, 0.78, k);
      t.metal *= 1 - k;
    },
  });
};
// and below the water she is green: a skin of weed in under the laps and down from every rivet, still wet
const weedy = p => over(p, { look(t, x, y, z, own) {
  const [a, h] = own(), k = smooth(1.265, 1.2, h + 0.014 * n3(a * 4, 1, 1, 20)) * smooth(-0.05, 0.42, f3(x * 34, y * 16, z * 34, 21) + 0.3 * n3(a * 40, h * 9, 1, 22) + 0.45 * shelter(t));
  t.c = V.lerp(t.c, V.lerp([0.09, 0.115, 0.05], [0.19, 0.205, 0.085], clamp(0.5 + f3(x * 70, y * 40, z * 70, 23))), k * 0.72);
  t.rough = lerp(t.rough, 0.34, k * 0.8);
  t.metal *= 1 - k * 0.85;
} });
const REDLEAD = [0.4, 0.155, 0.105], WHITE = [0.6, 0.585, 0.51];
export const HISTORY = [
  j => weedy(painted(PLATE(21, { rust: 0.6, pits: 0.8 }), REDLEAD, 0.56)), j => weedy(painted(EDGE(22, { rust: 0.42 }), REDLEAD, 0.5)), j => weedy(painted(PLATE(23, { rust: 0.5 }), REDLEAD, 0.44)), j => painted(PLATE(24, { rust: 0.55, pits: 0.9, c: [0.3, 0.3, 0.31] }), WHITE, 0.6, 1.23, 1.253),
  j => EDGE(25, { rust: 0.45 }), j => PLATE(26, { rust: 0.52 }), j => PLATE(27, { rust: 0.62 }), j => EDGE(28, { rust: 0.46 }),
];
// What settled on him while he stood: [angle, height, radius], let down onto the iron, each a cone with its mouth open
export const settled = (body, L) => L.flatMap(([a, y, r], i) => {
  const o = facing(a, y), q = k => 0.5 * (hash(i, k, 3, 1) - 0.5), n = V.norm(V.add(o, [q(1), q(2), q(3)])), H = r * lerp(0.8, 1.15, hash(i, 5, 0, 1));
  let p = at(a, y, 0.03);
  for (let k = 0; k < 24; k++) p = V.mad(p, o, -max(body.d(...p), 0) * 0.8);
  return [crew(bar(V.mad(p, o, -r * 0.4), V.mad(p, n, H), r * 1.22, r * 0.6, { paint: barnacle({ size: r * 1.8, ribs: 2, seed: 40 + (i % 5), c: [0.5, 0.465, 0.39] }), k: 0.001 })), cut(ball(V.mad(p, n, H + r * 0.42), [r * 0.48, r * 0.55, r * 0.32], { to: n, side: [q(6), q(7) + 0.3, 0.5], k: 0.0006, paint: { c: [0.19, 0.17, 0.135], rough: 0.85, lay: 2, scl: 16 } }))];
});
export default () => {
  // sprung: the end of a strake stands off the one below it, and one sees in under it: [strake, angle, how wide, how far]
  const SPRUNG = [[3, -1.02, 0.42, 0.015], [5, 2.75, 0.4, 0.012], [1, 1.25, 0.3, 0.008]];
  const iron = [];
  for (let j = 0; j < NS; j++) {
    const S = SPRUNG.filter(s => s[0] === j), up = (a, y) => { let h = 0; for (const [, b, w, d] of S) h += d * smooth(w, w * 0.15, abs(a - b)) * smooth(edgeOf(j + 1, a), edgeOf(j, a), y); return h; };
    // near a hole the sheet itself is drawn outward
    const drawn = (a, y) => { let h = 0; for (const [q, d] of [[BREAST, 0.013], [KIDNEY, -0.008]]) { const e = q.out(a, y); if (e < 0.03) h += d * smooth(0.024, 0, e) ** 2; } return h; };
    const off = (a, y) => proud(j, a, y) + up(a, y) + drawn(a, y), lap = j < NS - 1 ? 0.011 : 0;
    iron.push(wall(off, (a, y) => (up(a, y) > 0.003 ? off(a, y) - 0.0092 : min(-0.0105, off(a, y) - 0.0092)), a => edgeOf(j, a), a => edgeOf(j + 1, a) + lap, FLANK[j] - 0.01, FLANK[j + 1] + 0.05, { paint: nailed(HISTORY[j](j), j) }));
  }
  const holes = [pierced(BREAST), pierced(KIDNEY), armhole(1), armhole(-1), neckhole()];
  const plates = new Group([...iron, ...holes], { k: 0.0008 });
  // ── inside: planks along the strakes, and frames standing across them, one behind the great hole cracked through
  const oak = INNER(41, { axis: 'x' }), PLANKS = over(oak, {
    fine(x, y, z, own) { const [a, h] = own(), v = (h + 0.012 * cos(a)) / 0.052, f = abs(v - round(v)) * 0.052; return -0.0026 * smooth(0.0032, 0.0008, f); },
    look(t, x, y, z, own) { const [a, h] = own(), v = (h + 0.012 * cos(a)) / 0.052, f = abs(v - round(v)) * 0.052, id = hash(floor(v + 0.5), a > 0 ? 1 : 0, 3, 6); t.c = V.mul(t.c, lerp(0.8, 1.15, id)); t.c = V.lerp(t.c, [0.03, 0.028, 0.024], smooth(0.0036, 0.001, f) * 0.9); },
  });
  const lining = new Group([wall((a, y) => -0.006 - 1.2 * dent(a, y), (a, y) => -0.024 - 1.2 * dent(a, y), () => 1.036, () => 1.5, 1.03, 1.503, { paint: PLANKS }), pierced(BREAST, 0.008), pierced(KIDNEY, 0.006), armhole(1), armhole(-1), neckhole()], { k: 0.0008 });
  const frame = (a, seed, y0 = 1.04, y1 = 1.44) => crew(rope(Array.from({ length: 9 }, (_, i) => at(a + 0.02 * sin(i * 1.7 + seed), lerp(y0, y1, i / 8), -0.0288)), 0.0088, { n: 16, k: 0.001, paint: INNER(43 + seed, { checks: 1 }), stiff: true, side: facing(a, 1.3) }));
  const frames = new Group([frame(0.4, 1), frame(0.71, 2, 1.04, 1.325), frame(0.735, 3, 1.35, 1.44), frame(1.15, 4, 1.04, 1.36), frame(-0.45, 5), frame(-1.1, 6, 1.04, 1.36), frame(2.36, 7), frame(2.72, 8), frame(-2.6, 9), frame(-2.0, 10, 1.04, 1.36), frame(2.0, 11, 1.04, 1.36), frame(PI, 12)], { k: 0.0008 });
  // ── brass
  const RIM = TRIM(64, { wear: 0.85, polish: 0.4, green: 0.65 });
  const brass = new Group([keel(1.036, 1.385), scroll(), foot(1.036, 1.44), NUMBER(), ...[1, -1].map(s => crew(rope(rimOf(s), 0.0076, { n: 40, k: 0.001, paint: RIM, stiff: true })))], { k: 0.0008 });
  const torn = new Group([
    ...petals(BREAST, [[0.35, 0.041, 0.019, 1.8, 8], [1.25, 0.033, 0.0175, 1.55, 6], [2.2, 0.046, 0.0205, 1.95, 9], [3.05, 0.03, 0.0165, 1.4, 5], [3.95, 0.043, 0.02, 1.9, 7], [4.85, 0.035, 0.019, 1.6, 6], [5.6, 0.038, 0.0175, 1.75, 10]], quiet(EDGE(33, { rust: 0.5, wear: 1 }))),
    ...petals(KIDNEY, [[0.4, 0.013, 0.008, -0.9, 4], [2.4, 0.014, 0.008, -1, 4], [4.4, 0.013, 0.008, -0.9, 4]], quiet(EDGE(34, { rust: 0.7 }))),
  ], { k: 0.0008 });
  const shells = new Group(settled(plates, [[1.95, 1.215, 0.0108], [2.07, 1.229, 0.0086], [2.03, 1.189, 0.0092], [1.86, 1.195, 0.0072], [2.14, 1.205, 0.0074], [1.9, 1.238, 0.0062], [2.21, 1.225, 0.0056], [-0.98, 1.074, 0.0098], [-1.09, 1.09, 0.0076], [-0.9, 1.096, 0.0062], [-1.06, 1.054, 0.007], [-2.75, 1.28, 0.0084], [-2.66, 1.294, 0.0066], [-2.83, 1.296, 0.0058]]), { k: 0.0008 });
  const all = [plates, lining, frames, brass, torn, shells], rest = g => new Group(all.filter(q => q !== g), { k: 0.0008 });
  return join(
    coarse(forge(plates, { name: 'strakes', h: 0.0044, tris: 2000, tris2: 430, shade: rest(plates) }), 0.0175, 680),
    coarse(forge(lining, { name: 'lining', h: 0.0062, tris: 360, tris2: 90, shade: rest(lining) }), 0.034, 170),
    coarse(forge(frames, { name: 'frames', h: 0.005, tris: 270, tris2: 50, shade: rest(frames) }), 0.0178, 0, { sticks: true }),
    forge(brass, { name: 'keel and rims', h: 0.0034, tris: 700, tris2: 150, shade: rest(brass) }),
    forge(torn, { name: 'petals', h: 0.0024, tris: 240, tris2: 80, shade: rest(torn) }),
    coarse(forge(shells, { name: 'barnacles', h: 0.0026, tris: 230, tris2: 30, blocks: true, shade: rest(shells) }), 0.0212, 0, { sticks: true }),
  );
};
