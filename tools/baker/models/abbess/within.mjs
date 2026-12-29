// What has been looking at nothing for nineteen years. The living animal in the shell, soft and wet as an oyster, drawn over a woman's skull: the same face as the mask's,
// lower, older, half grown shut. Two eyes that are quite human, opened too late. Round it the mantle's frill in three folds: feelers on the innermost, a row of small bright
// eyes on the middle one, as scallops have them. All on the bone of her head (5).
import { Group, V, clamp, fbm, field, lerp, noise, only, ridge, smooth } from '../../sdf.mjs';
import { make, sheet, join } from '../../mesh.mjs';
import { strips } from '../../strips.mjs';
import { B, LAY } from './frame.mjs';
import { EYE, EYEX, MOUTH, RIM, ROOT, S, SCAR, bell, cap, features, mirrored, sleeping, smax, through } from './mask.mjs';
const { abs, atan2, cos, exp, floor, hypot, max, min, sin, sqrt, PI } = Math;

export const fine = p => (p[2] > 0.06 && abs(p[0]) > 0.03 && abs(p[0]) < 0.145 && abs(p[1] - 4.455) < 0.045 ? 5 : p[2] > 0.03 ? 2.6 : 0.8);
// ───── the face
const NARROW = 0.875, SHORT = 0.93, DEEP = 1.38; // how much smaller than the mask it is, and how far behind it
const own = y => (y + 1) / SHORT - 1, UP = through([[-1.42, -0.2], [-1, 0.24], [-0.35, 0.62], [0.3, 0.68], [0.9, 0.44], [1.4, -0.02]]), LOW = through([[-1.42, -0.24], [-0.9, -0.5], [0, -0.72], [0.85, -0.55], [1.4, -0.08]]);
const BALL = { r: 1.3, z: -1.42 };
// how far inside the slit between the lids a place lies; less than 0 outside it
const gapOf = (u, y) => (u < -1.42 ? -hypot(u + 1.42, y + 0.22) : u > 1.4 ? -hypot(u - 1.4, y + 0.05) : min(UP(u) - y, y - LOW(u)));
const eye = (h, u, y, q) => {
  // lids drawn over the ball, thick and swollen, and the slit between them
  const o = 1.55, e = (u * u * 0.86 + y * y) / (o * o), d = -gapOf(u, y);
  h = smax(h, BALL.z + o * 1.02 * cap(e), 0.32);
  h += 0.085 * exp(-(((d - 0.13) / 0.12) ** 2)) - 0.09 * exp(-(((d - 0.42 - 0.1 * (y > 0 ? 1 : 0)) / 0.1) ** 2)) * smooth(1.75, 1.2, abs(u));
  h += 0.06 * exp(-(((d - 0.62) / 0.16) ** 2)) * (y < 0 ? 1.3 : 0.5) * smooth(1.8, 1.2, abs(u));
  return lerp(h, min(h, BALL.z - 0.25), smooth(0.34, 0.26, d)); // the slit itself is cut wider than it is: lids() lays its edge
};
const TRAIL = through([[-11, 3.3], [-9, 3.55], [-7.5, 3.5], [-6, 3.25], [-4.5, 2.85], [-2.5, 2.3], [-1, 1.95], [-0.5, 1.9]]);
// her nose is finer than the mask's, worn narrow
const slim = (x, y) => 1 + 0.2 * smooth(-5.3, -4.4, y) * smooth(-1.4, -2.8, y) * smooth(2.6, 1.6, x);
// and the corners of her mouth have gone down
const sag = (x, y) => 0.26 * smooth(0.8, 2.4, x) * exp(-(((y + 6.9) / 1.2) ** 2));
let FLESH = null;
export const face = () => (FLESH ||= mirrored((a, y0) => {
  const y = own(y0), x = a / NARROW;
  if (y < -11.9 || x > 7) return -9;
  let h = features(x * slim(x, y), y + sag(x, y), { old: 0.5, nose: 0.58, eye, shut: 0.1, breath: 0.3 });
  h += 0.09 * bell(x - 1.25, y - 2.35, 0.4, 0.75, -0.5) - 0.06 * bell(x - 0.72, y - 2.3, 0.13, 0.6, -0.2) + 0.05 * bell(x, y - 2.5, 0.3, 0.7) + 0.09 * bell(x, y + 7.45, 1.3, 0.4) + 0.05 * bell(x - 0.45, y + 6.2, 0.6, 0.3) - 0.032 * exp(-(((y - 3.55 - 0.05 * x * x) / 0.12) ** 2)) * smooth(2.8, 1.5, x) - 0.032 * exp(-(((y - 4.35 - 0.04 * x * x) / 0.12) ** 2)) * smooth(3.4, 1.8, x);
  // where the muscle that shut the mask was cut through
  const [cx, cy, rx, ry] = SCAR, d = hypot((x - cx + 0.1) / (rx * 0.62), (y - cy + 1.45) / (ry * 0.56));
  h += 0.12 * smooth(1.05, 0.88, d) - 0.07 * exp(-(((d - 1.12) / 0.1) ** 2)) + (d < 1 ? 0.03 * noise(x * 7, y * 7, 1, 66) + 0.02 * noise(x * 17, y * 17, 2, 67) - 0.05 * smooth(0.9, 0, d) : 0);
  // channels worn by what has run out of the eyes
  const t = TRAIL(y);
  if (y < -0.6) h -= 0.075 * exp(-(((x - t) / (0.15 + 0.06 * sin(y * 1.3))) ** 2)) * smooth(-0.6, -1.2, y) * smooth(-10, -7, y);
  if (y < -1.2) h -= 0.045 * exp(-(((x - t - 0.55 - 0.25 * sin(y * 0.9)) / 0.09) ** 2)) * smooth(-1.2, -1.9, y) * smooth(-6.4, -5, y);
  // the sides slope away under the frill
  return h - DEEP - 1.6 * smooth(5.5, 6.9, x) - 0.34 * bell(x, y + 6.8, 2.2, 1.3) - 0.2 * bell(x, y + 4.3, 1.2, 0.7);
}));
const RAW = [0.56, 0.2, 0.18];
const OYSTER = { c: [0.66, 0.58, 0.57], rough: 0.3, soft: 0.7, lay: LAY.wax, scl: 1.3, fine: (x, y, z) => 0.0007 * noise(x * 60, y * 60, z * 60, 3) + 0.0005 * ridge(x * 150, y * 110, z * 150, 2, 5), look(t) {
  const [px, py, pz] = t.p, X = px / S, y0 = (py - EYE) / S, y = own(y0), a = abs(X) / NARROW, s = px < 0 ? 1 : 0, u = a - EYEX, n = fbm(px * 9, py * 9, pz * 9, 4, 51), m = fbm(px * 26, py * 26, pz * 26, 3, 52);
  t.c = V.lerp([0.88, 0.81, 0.78], [0.7, 0.635, 0.66], clamp(0.35 + 1.5 * n + 0.6 * m));
  // thin over bone it is pale and blue, in the hollows livid. Under the tip of the nose the map of heights is too steep to tell what is hollow
  const flat = 1 - smooth(1.4, 0.7, hypot(a / 0.95, (y + 4.35) / 0.55));
  t.c = V.lerp(t.c, [0.9, 0.88, 0.86], 0.6 * smooth(0.05, 0.6, t.form + 0.2 * n));
  t.c = V.lerp(t.c, [0.5, 0.36, 0.42], 0.8 * flat * smooth(0.03, 0.6, -t.form - 0.15 * n));
  const vein = smooth(0.86, 0.98, ridge(px * 13 + 0.3 * n, py * 13, pz * 13, 2, 55) * 1.33);
  t.c = V.lerp(t.c, [0.42, 0.42, 0.6], 0.75 * vein * smooth(0.1, -0.2, m));
  t.rough = 0.2 + 0.2 * clamp(0.5 + m * 1.6);
  // the lids, raw and swollen; crusts along the lashes
  const d = -gapOf(u, y), near = smooth(1.5, 0.1, d) * smooth(2.4, 1.6, abs(u));
  t.c = V.lerp(t.c, [0.5, 0.36, 0.43], 0.8 * smooth(2.1, 0.5, d) * smooth(2.9, 1.7, abs(u)) * (y < 0 ? 1 : 0.8));
  t.c = V.lerp(t.c, [0.6, 0.32, 0.33], near * 0.7);
  t.c = V.lerp(t.c, RAW, smooth(0.32, 0.02, d) * smooth(2.0, 1.5, abs(u)));
  t.rough = lerp(t.rough, 0.14, smooth(0.35, 0.05, d) * smooth(2, 1.5, abs(u)));
  const crust = smooth(0.18, 0.34, noise(X * 6, y * 6, 1, 57) * 0.6 + noise(X * 15, y * 15, s, 58) * 0.4 + 0.22 * smooth(0.6, 1.4, abs(u))) * smooth(0.42, 0.24, d) * smooth(0.02, 0.09, d);
  t.c = V.lerp(t.c, [0.66, 0.56, 0.34], crust * 0.85);
  t.rough = lerp(t.rough, 0.75, crust);
  // what ran, and dried yellow at the edges of its bed
  const tr = abs(a - TRAIL(y)), run = smooth(-0.5, -1, y) * smooth(-10, -6.5, y);
  t.c = V.lerp(t.c, [0.56, 0.44, 0.34], 0.5 * run * smooth(0.34, 0.2, tr) * smooth(0.06, 0.17, tr) * smooth(-0.3, 0.3, noise(y * 2.3, s, 1, 60)));
  t.c = V.lerp(t.c, [0.6, 0.38, 0.37], (0.5 + 0.35 * noise(y * 1.7, s, 2, 60)) * run * smooth(0.24, 0.04, tr));
  t.rough = lerp(t.rough, 0.07, run * smooth(0.26, 0.08, tr));
  // pale pressed lips, nostrils, the line of the mouth
  t.c = V.lerp(t.c, [0.72, 0.56, 0.56], 0.6 * smooth(1.05, 0.7, hypot(a / 2.4, (y + sag(a, y) + 6.85) / 1.05)));
  t.c = V.lerp(t.c, [0.13, 0.06, 0.065], 0.85 * smooth(0.1, 0.02, abs(y + sag(a, y) - MOUTH(a) + 0.02)) * smooth(2.35, 1.9, a));
  const w = a * slim(a, y);
  t.c = V.lerp(t.c, [0.2, 0.08, 0.085], smooth(0.95, 0.5, hypot(((w - 0.56) * 0.92 + (y + 4.42) * 0.39) / 0.36, ((y + 4.42) * 0.92 - (w - 0.56) * 0.39) / 0.17)));
  // the cut muscle: fibres end on, like a scallop on a plate
  const [cx, cy, rx, ry] = SCAR, q = hypot((a - cx + 0.1) / (rx * 0.62), (y - cy + 1.45) / (ry * 0.56)), k = smooth(1.03, 0.93, q);
  t.c = V.lerp(t.c, V.mul([0.93, 0.83, 0.79], 1 + 0.1 * noise(X * 17, y * 17, 2, 67) - 0.2 * smooth(0.3, 0.6, ridge(X * 2.2, y * 2.2, 1, 2, 59))), k * 0.9);
  t.rough = lerp(t.rough, 0.16, k);
  t.c = V.lerp(t.c, [0.66, 0.42, 0.43], (0.55 + 0.5 * noise(X * 3, y * 3, 3, 68)) * smooth(0.26, 0.02, abs(q - 1.1 - 0.12 * n)));
} };

// ───── the eyes
const FRAME = s => { const g = V.norm([-s * 0.05, -0.33, 0.94]), x = V.norm(V.cross([0, 1, 0], g)); return [x, V.cross(g, x), g]; };
const middle = s => [s * EYEX * NARROW * S, EYE + ((0 + 1) * SHORT - 1) * S, ROOT + (BALL.z - DEEP) * S], RADIUS = BALL.r * S * 1.0;
const D = PI / 180, PUPIL = 15, IRIS = 30, ROWS = [[0, 0, 0.0135], [0.1, 7, 0.0125], [0.28, 12.5, 0.006], [0.34, PUPIL, 0], [0.46, 22, -0.0014], [0.6, IRIS, -0.0006], [0.68, 36, 0], [0.84, 54, 0], [1, 80, 0]];
const lid = v => { let i = 0; while (i < ROWS.length - 2 && v > ROWS[i + 1][0]) i++; const a = ROWS[i], b = ROWS[i + 1], t = clamp((v - a[0]) / (b[0] - a[0])); return [lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; };
function eyeball(s) {
  const c = middle(s), F = FRAME(s), rows = ROWS.map(r => r[0]), nv = rows.length - 1, nu = 10;
  const at = (u, v) => { const [th, deep] = lid(v), a = -u * 2 * PI, k = sin(th * D), r = RADIUS - deep; return V.add(c, V.add(V.mul(F[0], cos(a) * k * r), V.add(V.mul(F[1], sin(a) * k * r), V.mul(F[2], cos(th * D) * r)))); };
  const look = (u, v) => {
    // the ball has few corners, and a round iris on it all the same: how far from the axis a place on a flat facet really lies
    const bend = cos(PI / nu) / cos((((u * nu) % 1) - 0.5) * (2 * PI / nu)), th = Math.asin(sin(lid(v)[0] * D) * bend) / D, a = -u * 2 * PI, x = cos(a), y = sin(a);
    if (th < PUPIL - 0.3) return { c: V.mul([0.03, 0.025, 0.03], 1), rough: 0.5, lay: LAY.glass, scl: 3, ao: 0.4, bones: [[5, 1]] };
    let col, rough = 0.06;
    if (th < IRIS + 1.5) {
      // silver green, fibres running out from the pupil, a paler frill about it, a dark ring at the border
      const f = 0.5 + 0.5 * sin(a * 47 + 2.5 * noise(a * 9, th * 0.4, s, 61) + 0.15 * th), g = noise(cos(a) * 14, sin(a) * 14, th * 0.12 + s, 62), t = clamp((th - PUPIL) / (IRIS - PUPIL));
      col = V.lerp([0.32, 0.42, 0.37], [0.66, 0.75, 0.68], clamp(0.25 + 0.5 * f + 0.6 * g));
      col = V.lerp(col, [0.62, 0.55, 0.36], 0.55 * smooth(0.45, 0.12, t));
      col = V.mul(col, lerp(1, 0.16, smooth(0.72, 1.0, t)) * lerp(0.35, 1, smooth(0, 0.12, t)));
      if (th > IRIS - 1) col = V.lerp(col, [0.45, 0.36, 0.34], smooth(IRIS - 1, IRIS + 1.5, th));
    } else {
      const far = clamp((th - IRIS) / 45), side = abs(x) ** 1.5, w = noise(x * 5, y * 5, th * 0.03, 63), net = max(smooth(0.8, 0.95, ridge(a * 5.2 + 0.5 * w, th * 0.035, s * 3, 3, 64) * 1.3), smooth(0.84, 0.97, ridge(a * 11 + w, th * 0.09, s * 5, 2, 65) * 1.33));
      col = V.lerp([0.95, 0.91, 0.82], [0.84, 0.62, 0.55], clamp(0.1 + far * 0.9 + 0.3 * w));
      col = V.lerp(col, [0.62, 0.1, 0.09], net * clamp(0.25 + 1.1 * far * (0.4 + side)));
      col = V.lerp(col, [0.6, 0.22, 0.19], smooth(0.45, 1, far) * 0.7);
      rough = 0.09;
    }
    return { c: col.map(q => clamp(q)), rough, soft: 0.35, lay: LAY.glass, scl: 2, ao: 0.85, bones: [[5, 1]], h: 0 };
  };
  // its rows lie closer round the iris: laid through sheet() by its row number
  const vs = v => { const i = min(floor(v * nv), nv - 1); return lerp(rows[i], rows[i + 1], v * nv - i); }, m = sheet(nu, nv, (u, v) => at(u, vs(v)), (u, v) => look(((u % 1) + 1) % 1, vs(v)));
  m.idx2 = sub(nu, nv, [0, 2, 4, 6, 8, 10], [0, 3, 5, 8]);
  return m;
}
// the edge of the lids: a wet margin on the ball, a swollen roll, and skin that runs out into the face. Its own strip, or the slit would be as ragged as the mesh is wide
function lids(s) {
  const n = 18, F = face(), z0 = (u, y) => BALL.z + 1.55 * 1.02 * cap((u * u * 0.86 + y * y) / 2.4), sphere = (u, y) => { const q = 1.36 * 1.36 - u * u - y * y; return BALL.z + (q > 0.12 ? sqrt(q) : 0.35 + (q - 0.12) * 1.4); };
  const ring = t => { const a = t * 2, up = a < 1, k = up ? a : 2 - a, u = lerp(-1.42, 1.4, 0.5 - 0.5 * cos(k * PI)); return [u, up ? UP(u) : LOW(u), up]; };
  const at = (t0, v) => {
    const t = ((t0 % 1) + 1) % 1, [u, y] = ring(t), [u1, y1] = ring((t + 0.012) % 1), [u2, y2] = ring((t + 0.988) % 1), l = hypot(u1 - u2, y1 - y2) || 1, nx = -(y1 - y2) / l, ny = (u1 - u2) / l; // outward: the slit is gone round clockwise from the nose
    const d = [-0.05, 0.03, 0.16, 0.33, 0.62][v], U = u + nx * d, Y = y + ny * d;
    let z = [sphere(U, Y) - 0.02, lerp(sphere(U, Y), z0(U, Y), 0.65) + 0.05, z0(U, Y) + 0.09, z0(U, Y) + 0.05, 0][v];
    const X = (EYEX + U) * NARROW, H = (Y + 1) * SHORT - 1;
    z = v === 4 ? F.at(X, H) + 0.015 : v === 3 ? max(z - DEEP, F.at(X, H) + 0.02) : z - DEEP;
    return [s * X * S, EYE + H * S, ROOT + z * S];
  };
  return { nu: n, nv: 4, at: (u, v, q, j) => at(u, j), flat: (u, v) => [u * 0.2, v * 0.02], under: 0, turn: s > 0, seed: 3, bones: () => [[5, 1]], soft: 0.7, sparse: [Array.from({ length: 7 }, (_, i) => i * 3), [0, 2, 4]],
    paint: { ...OYSTER, fine: undefined, look: undefined }, last(t, u, v) { t.form = v > 0.3 && v < 0.7 ? 0.4 : 0; OYSTER.look(t); if (v < 0.3) { t.c = V.lerp(t.c, [0.66, 0.3, 0.28], 0.75); t.rough = 0.2; } } };
}
// only these columns and rows of a sheet, for the far version
const sub = (nu, nv, Q, J) => { const L = [], n = nu + 1; for (let j = 1; j < J.length; j++) for (let q = 1; q < Q.length; q++) { const a = J[j - 1] * n + Q[q - 1], b = J[j - 1] * n + Q[q], c = J[j] * n + Q[q], d = J[j] * n + Q[q - 1]; L.push(a, b, c, a, c, d); } return Uint32Array.from(L); };
// a small dome of so many sides, for lamps and little eyes: normals of a ball
export function dome(p, n, r, look, { sides = 6, high = 0.8, bones = [[5, 1]], far = true } = {}) {
  const x = V.norm(V.cross(abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], n)), y = V.cross(n, x), P = [V.mad(p, n, r * high)], N = [n], idx = [];
  for (let i = 0; i < sides; i++) { const a = (i / sides) * 2 * PI, d = V.add(V.mul(x, cos(a)), V.mul(y, sin(a))); P.push(V.mad(p, d, r)); N.push(V.norm(V.mad(d, n, 0.35))); idx.push(0, 1 + i, 1 + ((i + 1) % sides)); }
  const k = P.length, m = { pos: Float32Array.from(P.flat()), nrm: Float32Array.from(N.flat()), col: new Float32Array(k * 4), mat: new Float32Array(k * 4), lay: new Uint8Array(k).fill(look.lay), scl: new Float32Array(k).fill(look.scl || 4), idx: Uint32Array.from(idx), idx2: Uint32Array.from(far === 'all' ? idx : far ? Array.from({ length: sides - 2 }, (_, i) => [1, i + 2, i + 3]).flat() : []), bi: new Uint8Array(k * 4), bw: new Float32Array(k * 4) };
  for (let i = 0; i < k; i++) { m.col.set([...look.c, look.rough], i * 4); m.mat.set([1, 0, i ? look.glow * (look.edge === undefined ? 0.6 : look.edge) : look.glow, look.soft || 0], i * 4); bones.forEach(([b, w], c) => { m.bi[i * 4 + c] = b; m.bw[i * 4 + c] = w; }); }
  return m;
}

// ───── the frill, between flesh and shell
// the rim of the mask, seen from the front, by the angle round it: how far it is from (0, -1.5)
let ROUND = null;
export const rimAt = f => {
  ROUND ||= Array.from({ length: 181 }, (_, i) => { const a = (i / 180) * PI, x = sin(a), y = cos(a), F = sleeping(); let r = 3; while (r < 12 && F.at(x * r, -1.5 + y * r) > RIM(-1.5 + y * r)) r += 0.02; return r; });
  const a = abs(((f + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI) / PI * 180, i = min(floor(a), 179);
  return lerp(ROUND[i], ROUND[i + 1], a - i);
};
// a place by the angle, how far in from the rim, how far forward of it (cm)
export const about = (f, d, z) => { const r = rimAt(f) - d, y = -1.5 + cos(f) * r; return [sin(f) * r * S, EYE + y * S, ROOT + (RIM(-1.5 + cos(f) * rimAt(f)) + z) * S]; };
const MANTLES = [
  // [root: in, forward], [free edge: in, forward], waves, how high they go, colours
  { r: [1.0, -1.15], e: [0.45, -0.66], n: 9, h: 0.16, c: [[0.5, 0.37, 0.45], [0.2, 0.11, 0.18]], seed: 1 },
  { r: [1.65, -0.75], e: [0.85, -0.24], n: 11, h: 0.22, c: [[0.64, 0.48, 0.52], [0.3, 0.16, 0.22]], seed: 2 },
  { r: [2.15, -0.3], e: [1.3, 0.12], n: 12, h: 0.24, c: [[0.84, 0.72, 0.69], [0.56, 0.37, 0.39]], seed: 3 },
];
const fold = (M, u, v) => {
  const f = u * 2 * PI, w = sin(f * M.n + 2.2 * noise(sin(f) * 2, cos(f) * 2, M.seed, 4)) * (0.75 + 0.5 * noise(sin(f) * 3, cos(f) * 3, M.seed, 6)), k = v * (2 - v) * 0.6 + v * 0.4, d = lerp(M.r[0], M.e[0], k) + w * M.h * v * v, p = about(f, d, lerp(M.r[1], M.e[1], v) + 0.7 * M.h * v * cos(f * M.n + 2.2 * noise(sin(f) * 2, cos(f) * 2, M.seed, 4)));
  // never under the skin of the face
  if (M.seed === 3) p[2] = max(p[2], ROOT + (face().at(p[0] / S, (p[1] - EYE) / S) + 0.34 * sqrt(v) - 0.06 + 0.3 * smooth(2.3, 2.8, abs(((f + PI) % (2 * PI)) - PI))) * S);
  return p;
};
const frill = M => ({
  nu: 46, nv: M.seed > 1 ? 2 : 1, vs: M.seed > 1 ? [0, 0.6, 1] : [0, 1], at: (u, v) => fold(M, u, v), flat: (u, v) => [u * 1.45, v * 0.045], under: 2, thick: 0.0022, seed: M.seed, bones: () => [[5, 1]], soft: 0.7,
  sparse: [[...Array.from({ length: 16 }, (_, i) => i * 3), 46], [0, M.seed > 1 ? 2 : 1]],
  paint: { c: M.c[0], rough: 0.34, lay: LAY.wax, scl: 2.2, fine: (x, y) => 0.0009 * sin(x * 300 + 4 * noise(x * 50, y * 40, M.seed, 3)) * smooth(0, 0.03, y) },
  last(t, u, v, side) {
    const x = u * 1.45, n = noise(x * 40, v * 3, M.seed, 71), rib = 0.5 + 0.5 * sin(x * 300 + 4 * noise(x * 50, v * 1.8, M.seed, 3)), blot = smooth(0.12, 0.4, noise(x * 26, v * 2.4, M.seed, 72));
    t.c = V.lerp(M.c[1], M.c[0], clamp(0.15 + 0.7 * v + 0.3 * n + 0.5 * (rib - 0.5)));
    t.c = V.lerp(t.c, V.mul(M.c[1], 0.8), 0.6 * blot * smooth(1, 0.8, v)); // marbled like a scallop's
    t.c = V.lerp(t.c, [0.86, 0.78, 0.74], 0.75 * smooth(0.86, 0.97, v)); // pale where it is thinnest
    t.c = V.lerp(t.c, [0.12, 0.06, 0.1], 0.5 * smooth(0.45, 0, v));
    if (M.seed === 2) { const d = near2(u, v); t.c = V.lerp(t.c, [0.05, 0.03, 0.05], smooth(0.0125, 0.0095, d)); }
    t.rough = 0.3 + 0.18 * n;
  },
});
const SEE = 30, spotU = i => (i + 0.5 + 0.22 * noise(i * 3.3, 1, 1, 81)) / SEE;
const near2 = (u, v) => { const i = floor(u * SEE); let d = 9; for (const k of [i - 1, i, i + 1]) d = min(d, hypot((u - spotU((k + SEE) % SEE)) * 1.45, (v - 0.78) * 0.045)); return d; };
function littleEyes() {
  const M = MANTLES[1];
  return Array.from({ length: SEE }, (_, i) => {
    const u = spotU(i), e = 0.004, p = fold(M, u, 0.78), n = V.norm(V.cross(V.sub(fold(M, u + e, 0.78), fold(M, u - e, 0.78)), V.sub(fold(M, u, 0.7), fold(M, u, 0.86)))), out = n[2] < 0 ? V.mul(n, -1) : n, r = 0.0052 + 0.0014 * (0.5 + 0.5 * noise(i * 2.7, 2, 1, 82)), q = 0.5 + 0.5 * noise(i * 5.1, 1, 3, 83);
    return dome(V.mad(p, out, 0.002), out, r, { c: V.lerp([0.12, 0.5, 0.62], [0.35, 0.8, 0.72], q), rough: 0.08, glow: 0.55 + 0.3 * q, edge: 0.12, lay: LAY.glass, scl: 3 }, { high: 0.85, sides: 5 });
  });
}
// feelers along the lip of the inner fold, groping outward over the row of eyes
const feelers = () => Array.from({ length: 30 }, (_, i) => {
  const u = (i + 0.5 + 0.3 * noise(i * 1.9, 5, 1, 84)) / 30, a = noise(i * 4.3, 1, 2, 85), l = 0.56 + 0.34 * noise(i * 2.9, 3, 2, 86), M = MANTLES[2], f = u * 2 * PI, o = fold(M, u, 0.97), P = t => { const q = about(f + a * 0.12 * t * t, M.e[0] - l * t, M.e[1] - 0.5 * l * t * t), g = about(f, M.e[0], M.e[1]); return V.add(V.lerp(o, V.add(q, V.sub(o, g)), 1), [0, 0, 0.06 * S * sin(t * PI)]); };
  return { nu: 1, nv: 3, at: (x, t) => { const p = P(t), d = V.norm(V.sub(P(t + 0.02), p)), side = V.norm(V.cross(d, [0, 0, 1])), w = 0.0044 * (1 - 0.72 * t); return V.mad(p, side, (x - 0.5) * 2 * w); }, flat: (x, t) => [x * 0.008, t * l * S], under: 0, turn: true, seed: i, bones: () => [[5, 1]], soft: 0.7, sparse: [[0, 1], [0, 3]],
    paint: { c: [0.72, 0.6, 0.58], rough: 0.3, lay: LAY.wax, scl: 3 }, last(t, x, v) { t.c = V.lerp([0.62, 0.42, 0.45], [0.93, 0.86, 0.82], v); t.rough = 0.26; } };
});

export default () => {
  const F = face(), g = new Group([field([0, 4.42, 0.05, 0.36], (x, y, z) => F.d(x, y, z), { paint: OYSTER, bone: 5 }), only(field([0, 4.42, 0, 9], (x, y, z) => max(0.012 - z, y - 4.72), {}))]);
  const skull = make(g, { h: 0.0033, tris: 920, tris2: 205, edge: 0.07, hue: 0, name: 'the face within' });
  const folds = strips([lids(1), lids(-1), ...MANTLES.map(frill), ...feelers()], { shade: false });
  const lamps = [1, -1].map(s => { const c = middle(s), f = FRAME(s)[2]; return dome(V.mad(c, f, RADIUS - 0.0122), f, 0.0036, { c: [0.75, 0.9, 0.95], rough: 0.4, glow: 0.45, edge: 0.02, lay: LAY.glass }, { high: 0.3, sides: 8 }); });
  return join(skull, eyeball(1), eyeball(-1), folds, ...littleEyes(), ...lamps);
};
export const bones = B;
