// The ward under Ondrel's gown. In rows, as beds stand, hang the horned purses in which rays and dogfish leave their young, and in every one of them somebody small
// is asleep, with a night-light. In the middle, where her arms meet, the mantle is folded like a rose, and out of it hang seven pipes: she sings through those.
// Written as she stands, like the gown (frame.mjs)
import { hash } from '../../sdf.mjs';
import { strips } from '../../strips.mjs';
import { f3, n3, o3 } from '../../matter.mjs';
import { HEM, HIPS, LAY, TAU, V, armAt, clamp, hangs, lerp, outline, settle, smooth } from './frame.mjs';
const { PI, abs, atan2, cos, exp, floor, hypot, max, min, round, sin, sqrt } = Math;

// four on every arm: height, which joint carries it, how far to the side of the arm in degrees
const BEDS = [[1.43, 0, -9.5], [1.235, 1, 9.8], [1.085, 2, -9.6], [0.985, 2, 9.4]], EMPTY = new Set([7, 22, 41]), TAGGED = 13;
const WIDE = 0.037, TALL = 0.066;
// a place on a purse: x to its side, y up, z towards whoever lies on the floor and looks
function bed(k, [y, j, deg], id) {
  const h = i => hash(id, i, 5, 301), arm = armAt(k, y), a = arm.a + ((deg + 2.4 * (h(0) - 0.5)) * PI) / 180, r = outline(y) - (j < 2 ? 0.15 : 0.13), out = V.norm([sin(a), 0.62, cos(a)]), up = V.norm([-0.62 * sin(a), 1, -0.62 * cos(a)]), side = V.cross(up, out), lean = 0.3 * (h(1) - 0.5), c = [sin(a) * r, y, cos(a) * r];
  const X = V.add(V.mul(side, cos(lean)), V.mul(up, sin(lean))), Y = V.sub(V.mul(up, cos(lean)), V.mul(side, sin(lean))), Z = V.mul(out, -1), s = 0.92 + 0.2 * h(2);
  return { id, bone: HEM + k * 9 + j, s, h, put: (x, y, z) => V.add(c, V.add(V.add(V.mul(X, x * s), V.mul(Y, y * s)), V.mul(Z, z * s))) };
}
// who lies in it, curled up: how much of a dark shape is at a place, 0..1
const egg = (x, y, cx, cy, a, b, w = 0) => { const X = (x - cx) * cos(w) + (y - cy) * sin(w), Y = (y - cy) * cos(w) - (x - cx) * sin(w); return hypot(X / a, Y / b); };
function sleeper(x, y, h) {
  if (h(3) > 0.5) x = -x;
  const w = 0.5 * (h(4) - 0.5), X = x * cos(w) + y * sin(w), Y = y * cos(w) - x * sin(w);
  const head = egg(X, Y, 0.004, 0.0265, 0.0118, 0.0135, 0.3), back = egg(X, Y, -0.004, -0.004, 0.0135, 0.026, 0.12), hip = egg(X, Y, -0.001, -0.021, 0.0145, 0.0125), knee = egg(X, Y, 0.0125, -0.006, 0.0065, 0.0155, -0.5), shin = egg(X, Y, 0.0135, -0.021, 0.005, 0.014, 0.55), arm = egg(X, Y, 0.0095, 0.0085, 0.0052, 0.0125, -0.7);
  return { all: min(head, back, hip, knee, shin, arm), head, back, knee, arm };
}
function purse(k, i) {
  const id = k * 4 + i, b = bed(k, BEDS[i], id), none = EMPTY.has(id), bones = () => [[b.bone, 1]], G = [0.98, 0.86, 0.98], L = [];
  const edge = (x, y) => [x * WIDE * (abs(y) > 0.5 ? 0.82 : 1), y * TALL * (abs(x) > 0.5 ? 0.86 : 0.93)];
  L.push({ nu: 2, nv: 2, under: 1, turn: false, far: 8, seed: id, bones, lit: none ? 0 : 0.2, paint: { c: [0.6, 0.36, 0.13], rough: 0.25, soft: 0.7, lay: LAY.membrane, scl: 9 },
    at: (u, v) => { const x = u * 2 - 1, y = 1 - v * 2, [X, Y] = edge(x, y); return b.put(X, Y, (none ? 0.002 : 0.022) * (1 - x * x) * (1 - y * y) + (none ? 0.004 * sin(u * 7) : 0)); }, flat: (u, v) => [(u - 0.5) * 2 * WIDE, (v - 0.5) * 2 * TALL],
    fine: (x, y) => { const s = none ? 9 : sleeper(x, -y, b.h).all; return 0.0009 * o3(x * 120, y * 22, id, 302) + (b.h(5) > 0.7 ? 0.005 * smooth(1.15, 0.5, s) : 0) + 0.0012 * smooth(0.8, 1, max(abs(x) / WIDE, abs(y) / TALL)); },
    last(t, u, v, side, [x, y]) {
      const g = n3(x * 420, y * 420, id, 303), m = f3(x * 40, y * 26, id, 304), e = max(abs(x) / WIDE, abs(y) / TALL), rib = smooth(0.25, 0.05, abs(o3(x * 95, y * 14, id, 305)));
      let c = V.lerp([0.92, 0.62, 0.27], [0.68, 0.36, 0.12], clamp(0.3 + m)); c = V.lerp(c, [0.27, 0.115, 0.05], smooth(0.62, 1, e + 0.1 * m)); c = V.lerp(c, [0.42, 0.18, 0.07], rib * 0.45);
      if (none) { c = V.lerp(V.mul(c, 0.5), [0.09, 0.045, 0.04], smooth(0.016, 0.004, abs(x + 0.5 * y * 0.3 + 0.006 * sin(y * 90)))); }
      else { const s = sleeper(x, -y, b.h), in_ = smooth(1.12, 0.86, s.all); c = V.lerp(c, [0.15, 0.05, 0.035], in_ * 0.9); c = V.lerp(c, [0.5, 0.22, 0.09], 0.5 * in_ * smooth(0.75, 0.3, min(s.head, s.back))); }
      t.c = V.mul(c, 0.94 + 0.12 * g); t.rough = clamp(0.24 + 0.2 * m, 0.1, 0.6);
    } });
  // its horns, curled out; the two above are sewn to her with white thread
  for (const [x, y] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    const [X, Y] = edge(x, y), long = 0.03 + 0.016 * b.h(6 + x + 2 * y), tip = [X + x * long * 0.55, Y + y * long, y > 0 ? -0.012 : 0.014];
    L.push({ nu: 3, nv: 1, closed: true, sparse: [[0, 1], [0]], seed: id * 8 + 100 + (x > 0 ? 1 : 0) + (y > 0 ? 2 : 0), bones, lit: 0, paint: { c: [0.3, 0.14, 0.06], rough: 0.35, soft: 0.4, lay: LAY.membrane, scl: 9 }, at: (u, v) => { const w = u * TAU, r = 0.0085 * (1 - v); return b.put(lerp(X - x * 0.008, tip[0], v) + cos(w) * r, lerp(Y - y * 0.006, tip[1], v) + sin(w) * r * 0.4, lerp(0, tip[2], v) + sin(w) * r); }, flat: (u, v) => [u * 0.04, v * long], last(t, u, v) { t.c = y > 0 && v > 0.55 && v < 0.85 ? [0.85, 0.83, 0.76] : V.lerp([0.42, 0.2, 0.08], [0.16, 0.07, 0.04], v); } });
  }
  if (id === TAGGED) L.push({ nu: 1, nv: 1, under: 1, far: 2, seed: 900, bones, lit: 0, paint: { c: [0.78, 0.74, 0.64], rough: 0.85, lay: LAY.cloth, scl: 14 }, at: (u, v) => b.put(0.05 + 0.045 * u, 0.055 - 0.05 * v, 0.012 + 0.006 * u), flat: (u, v) => [u * 0.045, v * 0.05], last(t, u, v) { const seg = (x0, y0, x1, y1) => { const dx = x1 - x0, dy = y1 - y0, q = clamp(((u - x0) * dx + (v - y0) * dy) / (dx * dx + dy * dy)); return hypot(u - x0 - dx * q, v - y0 - dy * q); }; const d = min(seg(0.25, 0.3, 0.25, 0.72), seg(0.5, 0.3, 0.8, 0.3), seg(0.8, 0.3, 0.6, 0.72)); t.c = V.lerp([0.76, 0.72, 0.62], [0.12, 0.1, 0.16], smooth(0.09, 0.05, d)); } });
  return L;
}
// ───── the rose in the middle, and her pipes
const ROSE = 1.86;
// its petals lie over each other in five rings: how far out on a petal a place is, 0 in the dark under the next one, 1 at its rim
const petal = (u, v) => { const q = v * 5.2, turn = i => 0.42 * abs(sin((u * 7 + i * 0.5) * PI)) ** 0.8; let i = floor(q); if (q - i < turn(i)) i--; const a = i + turn(i), b = i + 1 + turn(i + 1), s = 1 - clamp((q - a) / (b - a)); return [s, smooth(0.72, 0.95, s)]; };
// its outermost leaf comes down round the roots of her arms like a vault
const vault = (u, v) => { const a = u * TAU, o = max(0, 1 - v * 6) + 0.35 * max(0, 1 - abs(v * 6 - 1)), s = max(0, v - 1 / 6) * 1.2, r = 0.42 * (1 - s) + 0.03 + 0.3 * o, f = sin(a * 9 + s * 3) * (1 - s); const y = ROSE + 0.17 * (1 - s) ** 2 - 0.05 * sin(s * PI * 2.5) + 0.022 * f - 0.44 * max(0, 1 - v * 6), R = min(r, outline(y) - 0.055); return [sin(a) * R, y, cos(a) * R]; };
function rose() {
  const NU = 18, NV = 6;
  return [{ nu: NU, nv: NV, closed: true, far: 56, seed: 950, bones: (p, u, v) => (v < 0.1 ? hangs(p) : [[HIPS, 1]]), paint: { c: [0.45, 0.24, 0.29], rough: 0.35, soft: 0.5, lay: LAY.membrane, scl: 7 }, turn: false,
    at: vault, flat: (u, v) => [u * TAU * 0.2, v * 0.45],
    fine: (x, y, u, v) => { const [s, rim] = petal(u, v); return 0.016 * s * smooth(1, 0.93, s) + 0.003 * rim * abs(sin(u * TAU * 23 + 3 * n3(u * 9, v * 5, 1, 306))); },
    last(t, u, v) { const [s, rim] = petal(u, v), q = abs(sin(u * TAU * 23 + 3 * n3(u * 9, v * 5, 1, 306))); t.c = V.lerp(V.lerp([0.15, 0.035, 0.08], [0.5, 0.27, 0.32], s ** 0.8), [0.78, 0.62, 0.59], rim * (0.6 + 0.4 * q)); t.c = V.mul(t.c, lerp(0.5, 1, t.ao)); t.rough = 0.34; } },
    // and it has an outside too, seen between the arms when the gown stands open
    { nu: NU, nv: 1, closed: true, far: 18, seed: 951, bones: (p, u, v) => (v < 0.5 ? hangs(p) : [[HIPS, 1]]), paint: { c: [0.16, 0.06, 0.13], rough: 0.5, soft: 0.4, lay: LAY.velvet, scl: 9 }, turn: true, at: (u, v) => vault(u, v / 6), flat: (u, v) => [u * TAU * 0.6, v * 0.5],
      last(t, u, v) { t.c = V.mul(V.lerp([0.3, 0.1, 0.18], [0.11, 0.04, 0.1], v + 0.3 * n3(u * 40, v * 3, 5, 307)), lerp(0.5, 1, t.ao)); t.rough = 0.5; } }];
}
const PIPES = [[0, 0, 0.34], [0.15, 0.4, 0.24], [0.17, 1.45, 0.17], [0.15, 2.5, 0.28], [0.18, 3.5, 0.13], [0.15, 4.5, 0.21], [0.17, 5.45, 0.15]];
const pipe = ([r, w, long], i) => {
  const c = [sin(w) * r, ROSE - 0.02 + r * 0.14, cos(w) * r], tilt = [sin(w) * r * 0.55, 0, cos(w) * r * 0.55], fat = 0.026 + 0.05 * long, NV = 5, prof = [[1.15, 0], [0.86, 0.3], [0.8, 0.72], [1.28, 1], [0.84, 0.985], [0.5, 0.74]];
  return { nu: 6, nv: NV, closed: true, sparse: [[0, 1, 2, 3, 4, 5, 6], [0, 3]], seed: 960 + i, bones: () => [[HIPS, 1]], paint: { c: [0.55, 0.32, 0.35], rough: 0.3, soft: 0.6, lay: LAY.membrane, scl: 8 }, turn: false,
    at: (u, v) => { const q = min(v * NV, NV - 0.001), k = floor(q), [a, z] = V.lerp([...prof[k], 0], [...prof[k + 1], 0], q - k), A = u * TAU, lip = 1 + (k > 1 ? 0.14 * cos(A * 4) * smooth(0.4, 1, z) : 0); return V.add(V.add(c, V.mul(tilt, z * z)), [sin(A) * fat * a * lip, -long * z, cos(A) * fat * a * lip]); }, flat: (u, v) => [u * TAU * fat, v * long * 1.3],
    fine: (x, y, u, v) => 0.003 * abs(sin(y * 130 + 1.4 * sin(u * TAU))) * smooth(0.6, 0.4, v) + 0.0028 * abs(sin(u * TAU * 6)) * smooth(0.35, 0.6, v),
    last(t, u, v) { const f = abs(sin(u * TAU * 6)), ring = abs(sin(v * long * 1.3 * 130 + 1.4 * sin(u * TAU))); let q = V.lerp([0.34, 0.13, 0.18], [0.66, 0.42, 0.43], clamp(0.3 + 0.6 * ring)); q = V.lerp(q, [0.85, 0.66, 0.62], smooth(0.42, 0.58, v) * smooth(0.72, 0.6, v) * (0.6 + 0.4 * f)); q = V.lerp(q, [0.1, 0.02, 0.05], smooth(0.74, 0.92, v)); t.c = V.mul(q, lerp(0.6, 1, t.ao)); t.rough = 0.26; } };
};
export const fine = (p, n) => (p[1] < 1.6 && hypot(p[0], p[2]) > 0.32 ? 3 : 0.9);
export const mm = 4.5;
export const standing = () => {
  const L = [...Array.from({ length: 48 }, (_, i) => purse(floor(i / 4), i % 4)).flat(), ...rose(), ...PIPES.map(pipe)], m = strips(L, { cell: 0.016, far: 0.16, amount: 0.7, contact: false });
  for (let i = 0; i < m.lay.length; i++) { const q = L[round(m.par[i * 3 + 2]) & 4095]; if (q.lit) { const u = m.par[i * 3] * 2 - 1, v = m.par[i * 3 + 1] * 2 - 1; m.mat[i * 4 + 2] = q.lit * (1 - 0.35 * max(abs(u), abs(v))); } }
  console.log(`  sleepers: ${m.idx.length / 3} → ${m.idx2.length / 3} triangles, ${m.lay.length} vertices`);
  return m;
};
export default () => settle(standing());
