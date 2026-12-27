// A herring net that came down over him and that he has never got out of. It hangs from a rope round the collar, over both shoulders, front and back, sags from
// knot to knot, and is torn: two great holes, and a hem in rags. What the sea left in it is still there: a starfish that died, a crab's claw, two hooks. Five
// corks have kept their lift all the way down and stand up behind him on their lines.
import { TAU, V, clamp, hash, lerp, noise, smooth } from '../../sdf.mjs';
import { iron, n3 } from '../../matter.mjs';
import { strips } from '../../strips.mjs';
import { B } from './frame.mjs';
import { sewn } from './maw.mjs';
import { along, ground, hang, lay, onto, slope } from './kelp.mjs';
const { min, max, abs, sin, cos, PI, floor, hypot, round } = Math;

const COLS = 12, ROWS = 11, STEP = 0.056;
const CORD = { c: [0.4, 0.35, 0.25], rough: 0.85, metal: 0, lay: 14, scl: 7, soft: 0.1 }; // layer 14: the net's own, 22, has holes in it
const RUST = iron({ seed: 5, rust: 0.9, pits: 0.5 });
// the colour of a cord: bleached where it stands out, brown with old tar in the lay, green and slimed where it lies on him
const cordLook = (t, turn, id) => {
  const [x, y, z] = t.p, g = n3(x * 22, y * 22, z * 22, 151), h = n3(x * 7, y * 7, z * 7, 152), lie = 0.5 + 0.5 * sin(turn);
  let c = V.lerp([0.15, 0.1, 0.06], [0.58, 0.46, 0.33], clamp(0.32 + 0.5 * lie + 0.4 * g));
  c = V.lerp(c, h > 0 ? [0.17, 0.15, 0.09] : [0.11, 0.085, 0.06], clamp(2.2 * abs(h) - 0.25) * 0.8);
  t.c = V.mul(c, lerp(0.42, 1.08, smooth(0.15, 0.8, t.ao)) * lerp(1, 0.5, smooth(0.2, 0.9, t.near)) * (0.8 + 0.4 * hash(id, 3, 1, 41)));
  t.rough = lerp(0.9, 0.42, clamp(0.35 + 1.2 * h)) - 0.1 * g;
};
let count = 0;
// a cord of three sides between two points, that sags. Its broad side looks away from the body, and that side alone is what the distance sees of it
const RIB = [[1, 0], [-1, 0], [0, -1.05], [1, 0]];
function cord(a, b, { r = 0.0031, sag = 0, nv = 1, end = 1, own = hang, off = 0.0055, far = true } = {}) {
  const id = ++count, long = V.len(V.sub(b, a)), mid = v => { let p = V.lerp(a, b, v); p = [p[0], p[1] - sag * 4 * v * (1 - v), p[2]]; if (v > 0 && v < 1) { const g = ground(...p); if (g < off) p = V.mad(p, slope(p), off - g); } return p; }, d = V.norm(V.sub(b, a)), S = V.norm(V.cross(d, slope(V.lerp(a, b, 0.5)))), N = V.cross(S, d);
  return { nu: 3, nv, closed: true, under: 0, seed: id % 50, paint: CORD, bones: own, sparse: far ? [[0, 1], [0, nv]] : [[0], [0]], flat: (u, v) => [u * r * 5.2 + id * 0.02, v * long],
    at: (u, v) => { const q = round(u * 3), [x, z] = RIB[q], R = r * lerp(1, end, v); return V.mad(V.mad(mid(v), S, x * R), N, (z + 0.35) * R); },
    fine: (x, y, u, v) => 0.0008 * sin((v * long * 95 + u) * TAU), last: (t, u, v) => cordLook(t, (v * long * 95 + u) * TAU, id) };
}
function knot(p, n, k = 1) {
  const id = ++count, h = q => hash(id, q, 2, 43), X = V.norm(V.cross(n, [h(1) - 0.5, 1, h(2) - 0.5])), Y = V.cross(n, X), r = 0.0075 * k * (0.85 + 0.35 * h(3)), a0 = h(4) * TAU;
  return { nu: 3, nv: 2, closed: true, under: 0, seed: id % 50, far: 0, paint: CORD, bones: hang, flat: (u, v) => [u * 0.03, v * 0.014], at: (u, v) => { const a = a0 - u * TAU, R = v === 0.5 ? r * 1.25 : 0; return V.mad(V.mad(V.mad(p, X, cos(a) * R), Y, sin(a) * R), n, (0.5 - v) * -2 * r + 0.002); }, turn: true, last: (t, u, v) => { cordLook(t, u * 19 + v * 9, id); t.c = V.mul(t.c, 0.86); } };
}
function web() {
  const out = [], K = {}, FINE = 72, N2 = COLS * 2, ways = Array.from({ length: FINE }, (_, c) => { const a = (c / FINE) * TAU, s = sin(a), k = cos(a); return lay([s * 0.162, 1.553, k * 0.16], [s, -0.12, k], STEP * ROWS * 1.06, { off: 0.007, heavy: 15, sway: 1.2 * sin(a * 2.0 + 1), n: 44 }); });
  // the knots of a row are shared out evenly along it, each a little out of its place, as in a net that hangs by accident
  for (let j = 0; j <= ROWS; j++) {
    const row = Array.from({ length: FINE + 1 }, (_, i) => along(ways[i % FINE], (j - 0.3 * noise(cos((i / FINE) * TAU) * 1.8, sin((i / FINE) * TAU) * 1.8, j * 0.5, 8) * smooth(0, 4, j)) / (ROWS * 1.06)).p), run = [0];
    for (let i = 1; i <= FINE; i++) run.push(run[i - 1] + V.len(V.sub(row[i], row[i - 1])));
    for (let c = 0; c < N2; c++) if ((c + j) % 2 === 0) { const h = q => hash(c, j, q, 45), w = clamp((c + 0.36 * (h(1) - 0.5) * (j ? 1 : 0)) / N2) * run[FINE]; let i = 1; while (i < FINE && run[i] < w) i++; const p = V.lerp(row[i - 1], row[i], clamp((w - run[i - 1]) / (run[i] - run[i - 1]))); K[c + ',' + j] = onto2([p[0], p[1] + (j ? 0.022 * (h(2) - 0.5) : 0), p[2]], 0.007); }
  }
  const gone = (x, y, z, j, h) => { const f = z > 0; if (y < 1.4 && abs(x) > 0.27 + 0.05 * noise(y * 30, z * 9, 1, 7)) return true; if (hypot((x + 0.1) / 0.075, (y - 1.24) / 0.095) < 1 && f) return true; if (hypot((x - 0.06) / 0.09, (y - 1.15) / 0.1) < 1 && !f) return true; return h < 0.05 + 0.75 * smooth(6.2, 10.6, j + 1.6 * noise(x * 6, y * 3, z * 6, 9)); };
  // which cords have held; and of those only what still hangs together with the rope at his neck
  const held = {}, all = [], tied = new Set(Array.from({ length: COLS }, (_, c) => c * 2 + ',0'));
  for (let j = 0; j < ROWS; j++) for (let c = 0; c < N2; c++) if ((c + j) % 2 === 0) for (const s of [1, -1]) {
    const from = c + ',' + j, to = ((c + s + N2) % N2) + ',' + (j + 1), a = K[from], b = K[to], m = V.lerp(a, b, 0.5), h = q => hash(c * 2 + (s > 0 ? 1 : 0), j, q, 47);
    all.push({ from, to, a, b, j, h, kept: !gone(m[0], m[1], m[2], j, h(1)) });
  }
  for (let more = true; more; ) { more = false; for (const q of all) if (q.kept && tied.has(q.from) !== tied.has(q.to)) { tied.add(q.from); tied.add(q.to); more = true; } }
  for (const { from, to, a, b, j, h, kept } of all) {
    if (kept && tied.has(from)) { const bow = h(4) < 0.6; out.push(cord(a, b, { sag: 0.003 + 0.021 * h(2) * smooth(1, 4, j), nv: bow ? 2 : 1 })); for (const k of [from, to]) held[k] = (held[k] || 0) + 1; }
    // a torn cord leaves its end hanging from the knot
    else if (held[from] && h(5) < 0.42) out.push(cord(a, onto2([a[0] + 0.02 * (h(6) - 0.5), a[1] - 0.03 - 0.04 * h(7), a[2] + 0.02 * (h(8) - 0.5)], 0.005), { nv: 1, end: 0.5, r: 0.0032, far: false }));
  }
  for (const k in held) if (!k.endsWith(',0') && held[k] > 1) out.push(knot(K[k], slope(K[k]), held[k] > 2 ? 1 : 0.8));
  return out;
}
const onto2 = (p, off) => { const g = ground(...p); return g < off ? V.mad(p, slope(p), off - g) : p; };
// the rope it hangs from
const headrope = () => { const id = ++count, n = 18, path = Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * TAU; return onto2([sin(a) * 0.163, 1.556 - 0.006 * sin(a * 3 + 1), cos(a) * 0.161], 0.007); }), long = 1.02; return { nu: 3, nv: n, closed: true, under: 0, seed: 3, sparse: [[0, 1, 2, 3], [0, 3, 6, 9, 12, 15, 18]], paint: CORD, bones: hang, flat: (u, v) => [u * 0.04, v * long], at: (u, v) => { const i = round(v * n), c = path[i], d = V.norm(V.sub(path[(i + 1) % n], path[(i + n - 1) % n])), N = [0, 1, 0], S = V.norm(V.cross(d, N)), a = -u * TAU; return V.mad(V.mad(c, S, cos(a) * 0.0075), V.cross(d, S), sin(a) * 0.0075); }, fine: (x, y, u, v) => 0.0012 * sin((v * long * 42 + u * 2) * TAU), last: (t, u, v) => cordLook(t, (v * long * 42 + u * 2) * TAU, id) }; };
// ───── corks
const ROOT = [[0.185, 1.535, -0.05], [0.105, 1.545, -0.115], [0, 1.54, -0.145], [-0.105, 1.545, -0.115], [-0.185, 1.535, -0.05]], HIGH = [0.4, 0.3, 0.455, 0.35, 0.29], WIDE = [0.13, 0.15, 0.17, 0.165, 0.11];
function cork(i) {
  const p = ROOT[i], own = 41 + i, o = V.norm([p[0], 0, p[2]]), top = [p[0] + o[0] * WIDE[i], p[1] + HIGH[i], p[2] + o[2] * WIDE[i]], out = [], n = 5, sway = V.mul(V.cross(o, [0, 1, 0]), i % 2 ? 0.022 : -0.026), way = v => { const q = V.lerp(p, top, v); return V.add(V.mad(q, o, 0.055 * sin(v * PI) * (1 - v)), V.mul(sway, sin(v * PI * 1.7))); }, long = V.len(V.sub(top, p)), W = v => (v < 0.05 ? [[3, 0.6], [own, 0.4]] : [[own, 1]]), S0 = V.cross([0, 1, 0], o), id = ++count;
  out.push({ nu: 3, nv: n, closed: true, under: 0, seed: 5 + i, sparse: [[0, 1, 2, 3], [0, 2, 5]], paint: CORD, bones: (q, u, v) => W(v), flat: (u, v) => [u * 0.018, v * long], at: (u, v) => { const c = way(v), d = V.norm(V.sub(way(min(1, v + 0.05)), way(max(0, v - 0.05)))), S = V.norm(V.cross(d, S0)), N = V.cross(d, S), a = -u * TAU; return V.mad(V.mad(c, S, cos(a) * 0.0029), N, sin(a) * 0.0029); }, fine: (x, y, u, v) => 0.0006 * sin((v * long * 105 + u) * TAU), last: (t, u, v) => cordLook(t, (v * long * 105 + u) * TAU, id) });
  // the float itself, turned on a lathe once: a barrel, a cake or a pear; bitten, with a groove for the line
  const up = V.norm(V.sub(way(1), way(0.86))), X = V.norm(V.cross(up, o)), Z = V.cross(X, up), kind = [0, 1, 2, 0, 1][i], vs = [0, 0.13, 0.36, 0.64, 0.88, 1], R = [[0.007, 0.026, 0.0315, 0.0315, 0.0255, 0.007], [0.008, 0.036, 0.0425, 0.0425, 0.035, 0.008], [0.006, 0.0175, 0.028, 0.0345, 0.028, 0.006]][kind], k = [1.05, 0.95, 1.12, 0.95, 0.9][i], tall = [0.078, 0.042, 0.082][kind] * k, red = i !== 1 && i !== 3;
  out.push({ nu: 8, nv: 5, vs, closed: true, under: 0, turn: true, seed: 12 + i, far: 22, paint: { c: [0.5, 0.38, 0.24], rough: 0.8, metal: 0, lay: 28, scl: 9, soft: 0.1 }, bones: () => [[own, 1]], flat: (u, v) => [u * 0.2 * k, v * 0.09 * k], at: (u, v, q, j) => { const a = u * TAU, J = j === undefined ? round(v * 5) : j, r = R[J] * k * (1 + 0.05 * sin(a * 2 + i) + 0.07 * (hash(q % 8, J, i, 49) - 0.5)); return V.mad(V.mad(V.mad(way(1), X, cos(a) * r), Z, sin(a) * r), up, (v - 0.42) * tall); },
    fine: (x, y, u, v) => -0.0016 * smooth(0.25, 0.5, n3(x * 90, y * 90, i, 153)) - 0.0008 * smooth(0.04, 0.0, abs(((v * 5) % 1) - 0.5) - 0.42),
    last(t, u, v) {
      const [x, y] = [u * 0.2 * k, v * 0.09 * k], pit = smooth(0.2, 0.5, n3(x * 90, y * 90, i, 153)), chip = n3(x * 30, y * 34, i, 154) + 0.5 * n3(x * 80, y * 80, i, 155), g = n3(x * 200, y * 200, i, 156), paint = smooth(0.0, 0.1, chip + 0.24 - 0.5 * smooth(0.14, 0, v) - 0.4 * smooth(0.88, 1, v)), band = smooth(0.02, 0.0, abs(v - (kind === 2 ? 0.3 : 0.5)) - (kind === 1 ? 0.13 : 0.1));
      let c = V.lerp([0.56, 0.43, 0.28], [0.25, 0.17, 0.1], clamp(0.3 + 0.6 * g + 0.7 * pit));
      c = V.lerp(c, V.mul(V.lerp(red ? [0.56, 0.065, 0.04] : [0.05, 0.055, 0.06], [0.78, 0.73, 0.6], band * (i === 3 ? 0 : 1)), 0.88 + 0.3 * g), paint * (1 - 0.8 * pit));
      c = V.lerp(c, [0.15, 0.2, 0.09], 0.55 * smooth(0.3, 0.02, v + 0.1 * g));
      t.c = V.mul(c, lerp(0.6, 1.06, t.ao)); t.rough = lerp(0.85, 0.38, paint) + 0.1 * pit;
    } });
  return out;
}
// ───── what is caught in it
const place = p => { const c = onto(p, 0.009), n = slope(c), X = V.norm(V.cross([0, 1, 0], n)); return { c, n, X, Y: V.cross(n, X) }; };
function starfish(p, big, spin) {
  const { c, n, X, Y } = place(p), prof = [0, 0.42, 1], K = 10;
  return { nu: K, nv: 2, vs: prof, closed: true, under: 0, seed: 31, far: 10, paint: { c: [0.5, 0.25, 0.12], rough: 0.55, metal: 0, lay: 9, scl: 9, soft: 0.3 }, bones: hang, flat: (u, v) => [cos(u * TAU) * v * big, sin(u * TAU) * v * big],
    at: (u, v, q, j) => { const a = u * TAU + spin, tip = round(u * K) % 2 === 0, R = v === 0 ? 0 : v < 0.9 ? big * (tip ? 0.52 : 0.2) : big * (tip ? 1 - 0.14 * sin(u * 31) : 0.3), z = v === 0 ? 0.012 : v < 0.9 ? (tip ? 0.0095 : 0.004) : tip ? 0.004 + 0.008 * sin(u * 17) : -0.004, b = a + (tip && v > 0.9 ? 0.16 * sin(u * 23) : 0); return V.mad(V.mad(V.mad(c, X, cos(b) * R), Y, sin(b) * R), n, z); },
    last(t, u, v) { const w = u * K, e = abs(w - 2 * round(w / 2)), long = v * big, dots = smooth(0.35, 0.8, sin(long * 900) * 0.5 + 0.5) * smooth(0.28, 0.05, e * v), g = n3(cos(u * TAU) * long * 160, sin(u * TAU) * long * 160, 3, 157); t.c = V.lerp(V.lerp([0.46, 0.19, 0.085], [0.6, 0.4, 0.22], clamp(0.4 + 0.8 * g)), [0.78, 0.7, 0.55], 0.75 * dots); t.c = V.lerp(t.c, [0.2, 0.13, 0.1], 0.6 * smooth(0.55, 0.95, e) * v); t.c = V.mul(t.c, lerp(0.5, 1.05, t.ao)); t.rough = 0.5 - 0.15 * g; } };
}
const bent = (pts, R, o) => { const n = pts.length - 1, ph = o.ph || 0; return { nu: o.nu, nv: n, closed: true, under: 0, bones: hang, seed: 33, far: o.far, paint: o.paint, lay: o.lay, scl: o.scl, flat: (u, v) => [u * 0.05, v * 0.09], last: o.last, fine: o.fine, at: (u, v) => { const i = round(v * n), d = V.norm(V.sub(pts[min(i + 1, n)], pts[max(i - 1, 0)])), S = V.norm(V.cross(d, o.side)), N = V.cross(d, S), a = ph - u * TAU, r = R[i]; return V.mad(V.mad(pts[i], S, cos(a) * r * (o.flatten || 1)), N, sin(a) * r); } }; };
function claw(p, k, spin) {
  const { c, n, X, Y } = place(p), at = (x, y, z) => { const a = cos(spin), b = sin(spin); return V.mad(V.mad(V.mad(c, X, (x * a - y * b) * k), Y, (x * b + y * a) * k), n, z * k + 0.006); }, look = (t, u, v) => { const g = n3(u * 9, v * 14, 2, 158), dark = smooth(0.62, 0.8, v); t.c = V.lerp(V.lerp([0.5, 0.2, 0.085], [0.66, 0.42, 0.24], clamp(0.4 + g + 0.5 * sin(u * TAU))), [0.05, 0.04, 0.045], dark); t.c = V.mul(t.c, lerp(0.5, 1.08, t.ao)); t.rough = 0.3 + 0.2 * g; }, paint = { c: [0.5, 0.2, 0.1], rough: 0.35, metal: 0, soft: 0.1 };
  return [bent([at(0, -0.05, 0), at(0, -0.03, 0.003), at(0.002, 0.0, 0.006), at(0.012, 0.026, 0.004), at(0.02, 0.045, 0.002), at(0.012, 0.066, 0.0)], [0.004, 0.013, 0.021, 0.0125, 0.0065, 0.001], { nu: 5, side: n, far: 12, paint, lay: 21, scl: 10, flatten: 1, last: look }), bent([at(-0.012, 0.012, 0.004), at(-0.021, 0.026, 0.005), at(-0.019, 0.046, 0.004), at(-0.002, 0.064, 0.002)], [0.0085, 0.0085, 0.006, 0.001], { nu: 4, side: n, far: 6, paint, lay: 21, scl: 10, last: (t, u, v) => look(t, u, 0.35 + v * 0.6) })];
}
function hook(p, k, spin) {
  const { c, n, X, Y } = place(p), at = (x, y, z = 0.003) => { const a = cos(spin), b = sin(spin); return V.mad(V.mad(V.mad(c, X, (x * a - y * b) * k), Y, (x * b + y * a) * k), n, z); };
  return bent([at(0, 0.055), at(0, 0.02), at(0.001, -0.004), at(0.008, -0.019, 0.006), at(0.021, -0.021, 0.01), at(0.029, -0.01, 0.012), at(0.031, 0.008, 0.013)], [0.0032, 0.0027, 0.0027, 0.0029, 0.0028, 0.0024, 0.0004], { nu: 3, side: n, far: 4, paint: RUST, last(t) { t.c = V.mul(t.c, lerp(0.6, 1.1, t.ao)); } });
}
export function list() {
  count = 0;
  return [...web(), headrope(), ...[0, 1, 2, 3, 4].flatMap(cork), starfish([0.115, 1.27, 0.21], 0.056, 0.4), ...claw([-0.16, 1.12, 0.19], 1, 2.5), hook([0.02, 1.33, 0.21], 1, 0.4), hook([-0.12, 1.3, -0.2], 1.05, -0.5)];
}
export const fine = 0.95, mm = 1.7;
export const bones = B;
export const poses = { swing: { 46: [22, 0, 0], 47: [15, 0, 12], 48: [-15, 0, -10], 7: [0, 0, 25], 11: [-30, 0, 0], 41: [20, 0, -25], 42: [30, 0, -10], 43: [25, 0, 10], 44: [30, 0, 10], 45: [20, 0, 25] } };
export default () => sewn(strips(list(), { tris2: 650, solid: (x, y, z) => ground(x, y, z) + 0.004 }), 0.75);
