// What the founder put on the bell, written once into a table all round it: height in metres, and how near the edge of an ornament a place lies, for the gold.
// Mouldings in threes; under the shoulder a line of letters, I SPEAK FOR THOSE THAT KEEP SILENCE; on the waist his mark, a handbell, and at the back a boat with one light;
// over the lip a procession of mourners carrying candles, all walking the same way round, so that they never arrive.
// And what the hermit put on it: the days he has not spoken, in fives, scratched over all of that as far as an arm can reach.
import { V, clamp, lerp, smooth, TAU, WALL, wrap, n3 } from './frame.mjs';
import { hash, curve } from '../../sdf.mjs';
const { sin, cos, abs, max, min, floor, hypot, sqrt, round, PI } = Math;

// ───── drawing: everything answers how far inside a stroke or a shape a place lies, in units of its own
const seg = (x, y, ax, ay, bx, by, r0, r1 = r0) => { const ex = bx - ax, ey = by - ay, t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1)); return lerp(r0, r1, t) - hypot(x - ax - ex * t, y - ay - ey * t); };
const poly = (x, y, P) => { let d = 1e9, s = -1; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [ax, ay] = P[i], [bx, by] = P[j], ex = bx - ax, ey = by - ay, wx = x - ax, wy = y - ay, t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1)); d = min(d, (wx - ex * t) ** 2 + (wy - ey * t) ** 2); const p = y >= ay, q = y < by, w = ex * wy > ey * wx; if ((p && q && w) || (!p && !q && !w)) s = -s; } return s * sqrt(d); };
const egg = (x, y, cx, cy, a, b) => { const k = hypot((x - cx) / a, (y - cy) / b); return (1 - k) * min(a, b); };

// ───── letters, broad and thin as a goose quill makes them: rows of [x, y, half width]
const L = {
  I: [0.36, [[0.18, 0, 0.085], [0.18, 1, 0.085]], [[0.03, 0.015, 0.03], [0.33, 0.015, 0.03]], [[0.03, 0.985, 0.03], [0.33, 0.985, 0.03]]],
  S: [0.56, [[0.5, 0.8, 0.035], [0.4, 0.95, 0.045], [0.22, 0.95, 0.06], [0.11, 0.78, 0.075], [0.2, 0.6, 0.085], [0.38, 0.42, 0.088], [0.46, 0.24, 0.078], [0.36, 0.06, 0.06], [0.18, 0.04, 0.045], [0.06, 0.18, 0.035]]],
  P: [0.6, [[0.13, 0, 0.08], [0.13, 1, 0.08]], [[0.13, 0.97, 0.03], [0.34, 0.96, 0.05], [0.5, 0.76, 0.088], [0.38, 0.54, 0.055], [0.13, 0.5, 0.03]], [[0, 0.015, 0.028], [0.28, 0.015, 0.028]]],
  E: [0.58, [[0.48, 0.87, 0.045], [0.32, 0.98, 0.05], [0.14, 0.8, 0.08], [0.09, 0.5, 0.095], [0.14, 0.2, 0.08], [0.32, 0.02, 0.05], [0.5, 0.13, 0.035]], [[0.09, 0.5, 0.028], [0.45, 0.5, 0.034]], [[0.51, 0.9, 0.017], [0.53, 0.1, 0.017]]],
  A: [0.64, [[0.3, 0.97, 0.03], [0.07, 0, 0.042]], [[0.3, 0.97, 0.05], [0.56, 0, 0.09]], [[0.13, 0.36, 0.026], [0.44, 0.36, 0.026]], [[0.1, 0.985, 0.032], [0.5, 0.985, 0.032]]],
  K: [0.62, [[0.13, 0, 0.08], [0.13, 1, 0.08]], [[0.14, 0.46, 0.028], [0.36, 0.72, 0.04], [0.5, 0.96, 0.062]], [[0.2, 0.52, 0.045], [0.56, 0, 0.088]]],
  F: [0.52, [[0.13, 0, 0.08], [0.13, 1, 0.08]], [[0.1, 0.97, 0.036], [0.5, 0.96, 0.066]], [[0.1, 0.54, 0.028], [0.4, 0.54, 0.05]], [[0, 0.015, 0.028], [0.28, 0.015, 0.028]]],
  O: [0.64, [[0.32, 0.985, 0.032], [0.14, 0.82, 0.07], [0.08, 0.5, 0.092], [0.14, 0.18, 0.07], [0.32, 0.015, 0.032], [0.5, 0.18, 0.07], [0.56, 0.5, 0.092], [0.5, 0.82, 0.07], [0.32, 0.985, 0.032]]],
  R: [0.62, [[0.13, 0, 0.08], [0.13, 1, 0.08]], [[0.13, 0.97, 0.03], [0.34, 0.96, 0.05], [0.48, 0.77, 0.085], [0.36, 0.56, 0.05], [0.13, 0.52, 0.03]], [[0.26, 0.54, 0.045], [0.57, 0, 0.088]]],
  T: [0.62, [[0.03, 0.9, 0.05], [0.08, 0.965, 0.036], [0.54, 0.965, 0.036], [0.6, 0.9, 0.05]], [[0.4, 0.96, 0.03], [0.2, 0.8, 0.07], [0.13, 0.48, 0.09], [0.2, 0.16, 0.07], [0.38, 0.03, 0.045], [0.55, 0.14, 0.032]]],
  H: [0.6, [[0.12, 0, 0.08], [0.12, 1, 0.08]], [[0.12, 0.52, 0.028], [0.3, 0.62, 0.055], [0.49, 0.48, 0.085], [0.5, 0.2, 0.08], [0.38, -0.05, 0.035]]],
  L: [0.52, [[0.13, 0, 0.08], [0.13, 1, 0.08]], [[0.1, 0.03, 0.036], [0.42, 0.04, 0.056], [0.51, 0.17, 0.03]], [[0, 0.985, 0.028], [0.27, 0.985, 0.028]]],
  N: [0.6, [[0.12, 0, 0.08], [0.12, 0.95, 0.075]], [[0.12, 0.8, 0.028], [0.29, 0.97, 0.05], [0.47, 0.82, 0.08], [0.49, 0.45, 0.085], [0.48, 0, 0.08]]],
  C: [0.56, [[0.48, 0.84, 0.05], [0.33, 0.98, 0.048], [0.14, 0.8, 0.078], [0.09, 0.5, 0.095], [0.14, 0.2, 0.078], [0.32, 0.02, 0.048], [0.5, 0.14, 0.032]]],
  '+': [0.5, [[0.25, 0.5, 0.022], [0.25, 0.72, 0.075]], [[0.25, 0.5, 0.022], [0.25, 0.28, 0.075]], [[0.25, 0.5, 0.022], [0.06, 0.5, 0.075]], [[0.25, 0.5, 0.022], [0.44, 0.5, 0.075]]],
};
// round where a hand would draw them round
for (const k in L) L[k] = [L[k][0], ...L[k].slice(1).map(s => (s.length > 2 ? curve(s, (s.length - 1) * 4) : s))];
const TEXT = 'I+SPEAK+FOR+THOSE+THAT+KEEP+SILENCE+'.repeat(1), GAP = 0.2, LINE = [];
{
  let x = 0;
  for (const c of TEXT) { LINE.push([x + GAP / 2, L[c]]); x += L[c][0] + GAP; }
  LINE.wide = x;
}
const letter = (u, v) => { // u, v in letter heights
  if (v < -0.12 || v > 1.12) return -1;
  let best = -1;
  for (const [x0, [w, ...S]] of LINE) {
    const x = u - x0;
    if (x < -0.12 || x > w + 0.12) continue;
    for (const s of S) for (let i = 0; i + 1 < s.length; i++) best = max(best, seg(x, v, s[i][0], s[i][1], s[i + 1][0], s[i + 1][1], s[i][2], s[i + 1][2]));
  }
  return best;
};

// ───── the mourners. One unit is a grown one's height; they walk towards +x. Answers [inside, folds, light]
const ROBE = [[-0.235, 0], [0.165, 0], [0.15, 0.13], [0.125, 0.34], [0.12, 0.5], [0.105, 0.66], [0.07, 0.73], [-0.06, 0.73], [-0.105, 0.62], [-0.125, 0.42], [-0.17, 0.18]];
const HOOD = [[-0.075, 0.68], [0.075, 0.69], [0.115, 0.755], [0.12, 0.84], [0.075, 0.905], [0, 0.925], [-0.06, 0.9], [-0.125, 0.8], [-0.105, 0.73]];
function mourner(x, y, kind, s) {
  x -= [0.12, 0.05, 0.2, 0.08][kind] * y * y * (0.7 + 0.5 * s); // bent under it
  let d = max(poly(x, y, ROBE), poly(x, y, HOOD) - 0.004), light = -1;
  const hx = [0.24, 0.27, 0.25, 0.25][kind], hy = [0.6, 0.62, 0.5, 0.56][kind];
  d = max(d, seg(x, y, 0.02, 0.6, hx - 0.03, hy, 0.05, 0.03), poly(x, y, [[0.05, 0.62], [hx - 0.05, hy + 0.02], [hx - 0.07, hy - 0.1], [0.08, 0.36]])); // the arm, its sleeve
  if (kind === 1) { // a lantern on a pole
    d = max(d, seg(x, y, 0.16, 0.3, 0.33, 1.02, 0.013), seg(x, y, 0.33, 1.02, 0.4, 1.0, 0.012));
    light = max(poly(x, y, [[0.36, 0.8], [0.44, 0.8], [0.45, 0.93], [0.4, 0.98], [0.35, 0.93]]), -1);
  } else if (kind === 2) { d = max(d, seg(x, y, 0.27, 0, 0.27, 0.86, 0.016), egg(x, y, 0.27, 0.88, 0.035, 0.04)); light = max(egg(x, y, 0.1, 0.42, 0.045, 0.055), -1); } // a staff, and a light held low
  else { d = max(d, seg(x, y, hx, hy - 0.05, hx, hy + 0.2, 0.021)); light = egg(x, y, hx, hy + 0.27, 0.03, 0.058); }
  const face = egg(x, y, 0.088, 0.8, 0.036, 0.062); // where the face would be
  const f1 = abs(x + 0.02 + 0.11 * (0.66 - y) + 0.012 * sin(y * 16 + s * 9)), f2 = abs(x - 0.055 + 0.02 * (0.6 - y)), f3 = abs(x + 0.075 + 0.21 * (0.62 - y));
  const folds = max(smooth(0.024, 0.002, f1) * smooth(0.66, 0.5, y), smooth(0.02, 0.002, f2) * smooth(0.45, 0.33, y), smooth(0.02, 0.002, f3) * smooth(0.6, 0.45, y), smooth(0.016, 0, abs(poly(x, y, HOOD) - 0.008)) * 0.8);
  return [max(d, light), folds, light, face];
}

// ───── the founder's mark, and the boat
const BELL = [[-0.056, -0.052], [0.056, -0.052], [0.05, -0.034], [0.036, -0.004], [0.029, 0.03], [0.02, 0.043], [-0.02, 0.043], [-0.029, 0.03], [-0.036, -0.004], [-0.05, -0.034]];
const frameOf = (x, y) => { const r = hypot(x, y), b = Math.atan2(y, x) / TAU * 44; return max(0.006 - abs(r - 0.118), 0.0032 - abs(r - 0.099), r > 0.1 && r < 0.118 ? 0.0052 - hypot(r - 0.1085, (b - round(b)) * 0.0155) : -1); };
const mark = (x, y) => max(frameOf(x, y), max(poly(x, y, BELL), -1), seg(x, y, 0, 0.04, 0, 0.066, 0.0075), 0.0065 - abs(hypot(x, y - 0.077) - 0.0115), 0.0105 - hypot(x, y + 0.066));
const boat = (x, y) => max(frameOf(x, y), poly(x, y, [[-0.07, -0.02], [-0.045, -0.03], [0.045, -0.03], [0.075, -0.012], [0.05, -0.052], [-0.045, -0.052]]), seg(x, y, 0.005, -0.03, 0.005, 0.045, 0.004), 0.009 - hypot(x - 0.005, y - 0.052), poly(x, y, [[-0.035, -0.025], [-0.014, -0.025], [-0.016, 0.005], [-0.024, 0.02], [-0.034, 0.004]]), ...[-1, 0, 1].map(i => 0.0032 - abs(y + 0.066 + i * 0.0085 + 0.0035 * sin(x * 150 + i * 2)) - max(abs(x) - 0.06 + abs(i) * 0.012, 0)), ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * PI / 4; return seg(x, y, 0.005 + cos(a) * 0.015, 0.052 + sin(a) * 0.015, 0.005 + cos(a) * 0.028, 0.052 + sin(a) * 0.028, 0.002); }));

// ───── the table
const WIRES = [[1.452, 0.0075, 0.007], [1.4735, 0.012, 0.014], [1.496, 0.0075, 0.007], [1.592, 0.0065, 0.007], [1.611, 0.0105, 0.0125], [1.63, 0.0065, 0.007], [1.8875, 0.006, 0.0065], [1.906, 0.01, 0.012], [1.9245, 0.006, 0.0065], [2.352, 0.0055, 0.006], [2.37, 0.009, 0.011], [2.5165, 0.009, 0.011], [2.534, 0.0055, 0.006], [2.58, 0.013, 0.013]];
export const FEET = 1.648, TALL = 0.205, CROWD = 26, MARKS = [[0.06, 2.135, mark], [PI + 0.5, 2.14, boat]];
const NA = 3072, YA = 1.42, YB = 2.62, HY = 0.0025, NYY = Math.ceil((YB - YA) / HY), T = new Float32Array((NA + 1) * (NYY + 1)), G = new Float32Array((NA + 1) * (NYY + 1)).fill(-0.03);
const rise = (d, edge, high, wide) => (d <= -edge ? 0 : high * smooth(-edge, edge, d) * (0.62 + 0.38 * sqrt(1 - (1 - clamp(d / wide)) ** 2)));
{
  const y0 = 2.393, Hl = 0.101;
  for (let j = 0; j <= NYY; j++) {
    const y = YA + j * HY, R = WALL(y);
    let w = 0;
    for (const [c, r, h] of WIRES) { const d = abs(y - c); if (d < r + 0.002) w = max(w, h * smooth(r + 0.002, r - 0.002, d) * sqrt(max(0.15, 1 - (d / r) ** 2 * 0.85))); }
    for (let i = 0; i <= NA; i++) {
      const a = (i / NA) * TAU - PI, k = j * (NA + 1) + i;
      let h = w, g = -0.03;
      if (y > y0 - 0.014 && y < y0 + Hl + 0.014) { const u = ((a - 2.35 + 2 * TAU) % TAU) / TAU * LINE.wide, d = letter(u, (y - y0) / Hl) * Hl; if (d > -0.03) { h = max(h, rise(d, 0.0016, 0.0095, 0.007)); g = max(g, d); } }
      if (y > FEET - 0.006 && y < FEET + TALL * 1.1) {
        const cell = (a / TAU) * CROWD, c = floor(cell), wide = (TAU * R) / CROWD;
        for (let q = c - 1; q <= c + 1; q++) {
          const id = ((q % CROWD) + CROWD) % CROWD, s = hash(id, 3, 1, 7), kind = [0, 3, 1, 0, 2, 3, 0, 1, 3, 2, 0, 3, 0][id % 13], small = id % 7 === 4 ? 0.62 : 0.93 + 0.1 * s, x = ((cell - q - 0.45 - 0.1 * (s - 0.5)) * wide) / (TALL * small), v = (y - FEET) / (TALL * small);
          if (x < -0.35 || x > 0.6 || v < -0.05 || v > 1.12) continue;
          const [d, f, light, face] = mourner(x, v, kind, s), D = d * TALL * small;
          h = max(h, rise(D, 0.0016, 0.0155, 0.017) * (1 - 0.4 * f * smooth(0, 0.004, D)) * (1 - 0.75 * smooth(-0.004, 0.008, face * TALL)) + rise(light * TALL * small, 0.0015, 0.004, 0.006));
          g = max(g, D);
        }
        // the ground they walk on
        h = max(h, 0.006 * smooth(FEET + 0.002, FEET - 0.002, y) * (y > FEET - 0.006 ? 1 : 0));
      }
      for (const [b, v, f] of MARKS) { const x = wrap(a - b) * R, z = y - v; if (hypot(x, z) < 0.13) { const d = f(x, z); h = max(h, rise(d, 0.0015, 0.011, 0.008), hypot(x, z) < 0.099 ? 0.0022 : 0); g = max(g, d); } }
      T[k] = h;
      G[k] = g;
    }
  }
}
const ask = (A, a, y, none) => {
  if (y <= YA || y >= YB) return none;
  const u = clamp((a + PI) / TAU, 0, 0.999999) * NA, v = clamp((y - YA) / HY, 0, NYY - 0.001), i = floor(u), j = floor(v), f = u - i, g = v - j, k = j * (NA + 1) + i;
  return (A[k] * (1 - f) + A[k + 1] * f) * (1 - g) + (A[k + NA + 1] * (1 - f) + A[k + NA + 2] * f) * g;
};
export const relief = (a, y) => ask(T, a, y, 0), gold = (a, y) => ask(G, a, y, -0.03);

// ───── the days. Rows that sag and climb; five strokes to a week he counts his own way. → [how deep into a scratch 0..1, how new it is 0..1]
const PITCH = 0.079, ROW = 0.0735;
export function days(a, y, out) {
  out[0] = out[1] = 0;
  if (y < 1.64 || y > 2.33) return out;
  const R = 0.72, j0 = (y - 1.672 - 0.017 * n3(a * 1.9, 3, 1, 41) - 0.006 * n3(a * 6.1, 5, 2, 42)) / ROW, jm = floor(j0);
  for (let j = max(jm, 0); j <= jm; j++) {
    if (j > 8) break;
    const off = hash(j, 1, 5, 9), pitch = PITCH * (0.9 + 0.25 * off), u = (a * R) / pitch + off * 7, i0 = floor(u);
    for (let i = i0 - 1; i <= i0; i++) {
      const c = ((i - off * 7 + 0.4) * pitch) / R, keep = n3(c * 0.9 + 20, j * 0.42, 1, 43) + 0.55 * n3(c * 3.3, j * 0.9, 2, 44) - [0.06, -0.2, -0.38, -0.4, -0.3, -0.1, 0.04, 0.2, 0.4][j];
      // none where nothing can reach, and he has left the two marks alone, for the most part
      if (keep < 0) continue;
      const n = hash(i, j, 3, 45) < 0.12 ? 3 : hash(i, j, 3, 45) < 0.17 ? 2 : 5, x = (u - i) * pitch, z = (j0 - j) * ROW, age = hash(j, floor(i / 9), 1, 46), h0 = 0.004 + 0.006 * hash(i, j, 1, 47), tall = 0.05 + 0.01 * hash(i, j, 2, 48);
      for (let s = 0; s < n; s++) {
        const q = hash(i, j, s, 49) - 0.5, e = hash(i, j, s, 50) - 0.5;
        const d = s < 4 ? seg(x, z, 0.0075 + s * 0.0142 + q * 0.004, h0 + e * 0.008, 0.0085 + s * 0.0142 + q * 0.006 + e * 0.006, h0 + tall + q * 0.01, 0.0023, 0.0031) : seg(x, z, -0.001 + q * 0.005, h0 + 0.012 + e * 0.012, 0.0625 + e * 0.007, h0 + tall - 0.012 + q * 0.014, 0.0021, 0.0032);
        if (d > -0.0014) { const k = smooth(-0.0014, 0.0012, d); if (k > out[0]) { out[0] = k; out[1] = clamp(0.25 + age * 0.9 + q * 0.3); } }
      }
    }
  }
  return out;
}
