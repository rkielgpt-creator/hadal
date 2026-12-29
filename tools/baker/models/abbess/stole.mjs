// The stole: two bands of old brocade, out from under the ruff, down beside the busk, over the belt and down the gown. Gold on blue-black silk, worn to the ground where her arms
// rub it, and on it, in padded thread and seed pearls, one above the other, closed eyes; between them a moon, a fish, a small bed with somebody in it; at the ends a cross that is
// an anchor. Below her hips it is sculpted as she stands and then settled (frame.mjs), because the gown it lies on goes with her arms.
import { V, TAU, clamp, lerp, smooth, LAY, outline, hangs, settle, dim } from './frame.mjs';
import { curve, hash } from '../../sdf.mjs';
import { n3, f3 } from '../../matter.mjs';
import { strips } from '../../strips.mjs';
import { laced, carried } from './trunk.mjs';
const { sin, cos, abs, max, min, floor, hypot, atan2, sqrt, PI } = Math;
export const fine = 1.3;
const mixc = (t, c, k, rough, metal) => { k = clamp(k); t.c = V.lerp(t.c, c, k); if (rough !== undefined) t.rough = lerp(t.rough, rough, k); if (metal !== undefined) t.metal = lerp(t.metal, metal, k); };

// ───── where it hangs
const W = 0.097, FOOT = 1.43, HEAD = [[3.8, 0.17, 0.03], [3.745, 0.186, 0.13], [3.66, 0.19, 0.205], [3.56, 0.186, 0.245]];
const wayX = y => (y > 3.2 ? lerp(0.158, 0.186, smooth(3.2, 3.56, y)) : y > 2.8 ? lerp(0.124, 0.158, smooth(2.8, 3.2, y)) : y > 2.3 ? lerp(0.168, 0.124, smooth(2.3, 2.8, y)) : lerp(0.224, 0.168, smooth(FOOT, 2.3, y)));
// how far out: 1 cm off the scales, not quite into the hollow of the waist, over the tabs and the belt, then on the gown
const wayR = (y, q) => { const on = laced(q, max(y, 2.7)) + 0.02, tabs = outline(y) + 0.074, gown = outline(y) + 0.034; return y > 2.76 ? on + 0.02 * smooth(3.1, 2.85, y) * smooth(2.7, 2.8, y) : lerp(lerp(gown, tabs, smooth(2.36, 2.52, y)), laced(q, 2.76) + 0.056, smooth(2.6, 2.79, y)); };
const spot = (s, y) => { const x = wayX(y); let q = 0.5; for (let i = 0; i < 6; i++) q = Math.asin(clamp(x / wayR(y, q), 0, 0.95)); const r = wayR(y, q); return [s * sin(q) * r, y, cos(q) * r]; };
const PTS = s => [...HEAD.map(([y, x, z]) => [s * x, y, z]), ...[3.46, 3.34, 3.2, 3.05, 2.92, 2.8, 2.7, 2.6, 2.5, 2.38, 2.24, 2.08, 1.92, 1.76, 1.6, FOOT].map(y => spot(s, y))];

// ───── what is sewn on it. x across, y down from the middle of a piece, metres → { g: gold thread, p: pearl, h: height, c: another colour }
const seg = (x, y, ax, ay, bx, by) => { const ex = bx - ax, ey = by - ay, t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey)); return hypot(x - ax - ex * t, y - ay - ey * t); };
const dots = (x, y, L, r) => { let d = 9; for (const [a, b, k = 1] of L) d = min(d, hypot(x - a, y - b) / (r * k)); return d; };
const EYE = k => (x, y) => {
  // lashes hang from a heavy line; the lid above it is padded, a brow over it
  const w = 0.034 + 0.002 * (k % 3), sag = 0.0125 + 0.0025 * (k % 2), tilt = 0.12 * ((k % 5) - 2) * 0.5, yy = y - x * tilt, u = x / w, line = sag * (1 - u * u) - 0.004;
  let g = abs(u) < 1.02 ? smooth(0.0036, 0.0022, abs(yy - line) * (1 - 0.3 * u * u)) : 0, h = g * 0.0026, pad = 0;
  if (abs(u) < 1 && yy < line && yy > line - 0.021 * sqrt(max(0, 1 - u * u))) { pad = smooth(0, 0.004, line - yy); h = max(h, 0.0036 * sqrt(max(0, 1 - u * u)) * smooth(-0.001, 0.007, line - yy)); }
  for (let i = -3; i <= 3; i++) { const a = i / 3.5, x0 = a * w, y0 = sag * (1 - a * a) - 0.004, long = 0.0155 - 0.0022 * abs(i) + 0.003 * hash(i, k, 1, 5), d = seg(x, yy, x0, y0, x0 + a * 0.011, y0 + long); const e = smooth(0.0022, 0.0011, d); g = max(g, e); h = max(h, e * 0.0018); }
  const brow = abs(x) < 0.031 ? smooth(0.0024, 0.0013, abs(yy + 0.0235 - 0.0062 * (x / 0.031) ** 2)) : 0;
  g = max(g, brow); h = max(h, brow * 0.0016);
  return { g, pad, h, p: dots(x, yy, [[-w - 0.0015, -0.003], [w + 0.0015, -0.003], [0, -0.0315, 0.9]], 0.0036) };
};
const MOON = (x, y) => { const a = hypot(x, y) - 0.027, b = hypot(x - 0.012, y + 0.004) - 0.0215, d = max(a, -b), g = smooth(0.0012, -0.001, d); return { g, h: 0.003 * g * smooth(0.001, -0.006, d) + 0.001 * g, p: dots(x, y, [[0.014, -0.004], [0.026, -0.021, 0.7], [0.031, 0.013, 0.7], [-0.034, 0.022, 0.6]], 0.0042) }; };
const FISH = (x, y) => { const u = x + 0.005, b = 0.0125 * sqrt(max(0, 1 - (u / 0.029) ** 2)), body = smooth(0.0012, -0.0006, abs(y) - b), tail = u > 0.022 && u < 0.041 ? smooth(0.0012, -0.0006, abs(y) - 0.0145 * (u - 0.021) / 0.019 + 0.006 * smooth(0.034, 0.041, u) * (abs(y) < 0.005 ? 1 : 0)) : 0, line = smooth(0.0016, 0.0006, abs(hypot(u + 0.052, y) - 0.037)), sc = 0.5 + 0.5 * sin(u * 900) * cos(y * 900); return { g: max(body * (1 - line * 0.7), tail), h: 0.0032 * body * sqrt(max(0, 1 - (y / (b + 1e-4)) ** 2)) + 0.0014 * tail + 0.0004 * sc * body, p: dots(x, y, [[-0.026, -0.0025, 0.75]], 0.0036) }; };
const BED = (x, y) => { const post = (a, t, b) => seg(x, y, a, t, a, b), f = min(post(-0.034, -0.02, 0.02), post(0.034, -0.006, 0.02), seg(x, y, -0.034, 0.009, 0.034, 0.009), seg(x, y, -0.034, -0.011, -0.028, -0.011)), g0 = smooth(0.0028, 0.0016, f), bump = 0.0105 * Math.exp(-(((x - 0.006) / 0.017) ** 2)) + 0.0045, quilt = x > -0.018 && x < 0.032 ? smooth(0.0012, -0.0006, max(-(y + bump - 0.006), y - 0.0065)) : 0, st = smooth(0.0011, 0.0003, abs(((x + y) * 130 + 50) % 1 - 0.5) / 130); return { g: max(g0, quilt * st * 0.8), pad: quilt, h: 0.002 * g0 + quilt * 0.0032, p: dots(x, y, [[-0.0235, -0.0035, 1.25], [-0.034, -0.0235, 0.7], [0.034, -0.0095, 0.7]], 0.0042) }; };
const ANCHOR = (x, y) => { const r = hypot(x, y - 0.008), arc = y > 0.012 ? abs(r - 0.029) : 9, fl = min(seg(x, y, -0.029, 0.012, -0.036, 0.022), seg(x, y, -0.029, 0.012, -0.0195, 0.019), seg(x, y, 0.029, 0.012, 0.036, 0.022), seg(x, y, 0.029, 0.012, 0.0195, 0.019)), d = min(seg(x, y, 0, -0.042, 0, 0.037) - 0.0008, seg(x, y, -0.021, -0.02, 0.021, -0.02) - 0.0004, arc, fl), g = smooth(0.0046, 0.0032, d); return { g, h: 0.0036 * smooth(0.005, 0.0012, d), p: dots(x, y, [[0, -0.02, 1.2], [-0.026, -0.02, 0.8], [0.026, -0.02, 0.8], [0, -0.0475, 0.9], [0, 0.043, 0.8]], 0.0042) }; };
const ORDER = [EYE(0), EYE(1), MOON, EYE(2), EYE(3), FISH, EYE(4), BED, EYE(5), EYE(6), MOON, EYE(7), EYE(8), FISH, EYE(9)];
const art = (s, x, y, L) => {
  // the cross stands above the hem; the rest are counted upward from it
  const end = L - 0.075; if (abs(y - end) < 0.062) return ANCHOR(x, y - end);
  const every = 0.141, k = Math.round((end - 0.135 - y) / every), c = end - 0.135 - k * every, f = ORDER[(k + (s > 0 ? 0 : 6)) % ORDER.length];
  return k >= 0 && abs(y - c) < 0.056 && y > 0.1 ? f(x * (s > 0 ? 1 : -1), y - c) : { g: 0, h: 0, p: 9 };
};
// the weave: small lozenges with a point in each
const woven = (x, y) => { const a = ((x + y) / 0.0165 % 1 + 1) % 1, b = ((x - y) / 0.0165 % 1 + 1) % 1, l = min(abs(a - 0.5), abs(b - 0.5)) * 0.0165, m = hypot(((x / 0.0165) % 1 + 1.5) % 1 - 0.5, ((y / 0.0165) % 1 + 1.5) % 1 - 0.5) * 0.0165; return max(smooth(0.0019, 0.0009, l) * 0.8, smooth(0.0026, 0.0014, m)); };

function band(s) {
  const C = curve(PTS(s), 150), acc = [0]; for (let i = 1; i < C.length; i++) acc.push(acc[i - 1] + V.len(V.sub(C[i], C[i - 1])));
  const L = acc[acc.length - 1], at0 = l => { let i = 0; l = clamp(l, 0, L - 1e-6); while (acc[i + 1] < l) i++; return V.lerp(C[i], C[i + 1], (l - acc[i]) / (acc[i + 1] - acc[i])); };
  const seed = s > 0 ? 3 : 8;
  // it curls a little along its length and swings from side to side: heavy cloth, not a board
  const place = (u, v) => {
    const l = v * L, p = at0(l), d = V.norm(V.sub(at0(l + 0.03), at0(l - 0.03))), r = V.norm([p[0], 0, p[2]]), out = V.norm(V.lerp([0, 0, 1], r, p[1] > 2.75 ? 0.5 + 0.25 * smooth(3.5, 3.1, p[1]) : 0.92)), x0 = V.norm(V.cross(d, out)), n = V.norm(V.cross(x0, d)), free = smooth(0.35, 1, v), x = (u - 0.5) * W;
    const curl = 0.007 * sin(l * 5.2 + seed) * (u - 0.5) * 2 + 0.0055 * (1 + sin(l * 3.1 + seed * 2)) * (2 * u - 1) ** 2 - 0.0035, wave = 0.007 * free * sin(l * 6.5 + seed);
    return V.add(V.mad(p, x0, x + 0.006 * free * sin(l * 4 + seed)), V.mul(n, curl + wave));
  };
  const bones = p => (p[1] > 2.72 ? carried(p[1]) : hangs(p)), ground = { c: [0.045, 0.05, 0.095], rough: 0.5, lay: LAY.cloth, scl: 15.9 };
  // the gold is gone where forearms rub, at the belt, and along the folds
  const worn = (x, y) => clamp(0.12 + 0.55 * f3(x * 14, y * 9, seed, 31) + 0.45 * smooth(0.14, 0.03, abs(y - 0.78)) + 0.4 * smooth(0.12, 0.02, abs(y - 1.3)) + 0.3 * smooth(0.12, 0, L - y));
  const darn = (x, y) => (abs(x - 0.012 * s) < 0.019 && abs(y - 1.62 - 0.12 * (s > 0 ? 1 : 0)) < 0.024 && s > 0 ? 1 : 0);
  const face = {
    nu: 4, nv: 30, sparse: [[0, 2, 4], [0, 3, 6, 9, 12, 15, 18, 21, 24, 27, 30]], at: place, flat: (u, v) => [(u - 0.5) * W, v * L], paint: ground, seed, turn: true, under: 1, bones,
    fine(x, y, u, v, side) {
      if (side) return 0.0004 * n3(x * 200, y * 200, 1, 2);
      const e = W / 2 - abs(x), foot = L - y, A = art(s, x, y, L), w = worn(x, y);
      if (darn(x, y)) return 0.0009 * sin(x * 900) * sin(y * 900);
      const cord = min(e, foot);
      let h = 0.0009 * woven(x, y) * (1 - w) + A.h * (1 - 0.3 * w) + 0.0005 * n3(x * 220, y * 40, seed, 4);
      if (A.p < 1) h = max(h, 0.0048 * sqrt(1 - A.p * A.p));
      if (cord < 0.0062) h = 0.0032 * sqrt(max(0, 1 - ((cord - 0.0031) / 0.0033) ** 2)) + 0.0007 * sin((x + y) * 1100);
      else if (e < 0.0115 && e > 0.0085) h += 0.0012;
      return h + 0.0016 * n3(x * 18, y * 11, seed, 6);
    },
    last(t, u, v, side, [x, y]) {
      const n = n3(x * 160, y * 160, seed, 9), m = f3(x * 10, y * 8, seed, 10);
      if (side) { t.c = [0.16, 0.12, 0.13]; t.rough = 0.8; return; }
      const e = W / 2 - abs(x), foot = L - y, A = art(s, x, y, L), w = worn(x, y), GOLD = [0.86, 0.66, 0.34], DULL = [0.5, 0.36, 0.18];
      mixc(t, [0.09, 0.1, 0.17], smooth(0.1, 0.6, w + 0.3 * n) * 0.8, 0.75);
      const thread = (k, c = 0.5) => { const g = V.lerp(GOLD, DULL, clamp(0.35 + 0.8 * m + 0.4 * n)); mixc(t, g, k, 0.36 + 0.15 * n, 1); };
      thread(woven(x, y) * smooth(0.62, 0.3, w + 0.25 * n) * 0.8);
      if (A.pad) { mixc(t, V.lerp([0.62, 0.56, 0.5], [0.42, 0.38, 0.46], clamp(0.5 + m)), A.pad * 0.92, 0.55, 0); mixc(t, [0.4, 0.33, 0.27], A.pad * smooth(0.0012, 0.0004, abs((y * 420 % 1 + 1) % 1 - 0.5) / 420) * 0.6); }
      if (A.g) thread(A.g * smooth(0.95, 0.6, w + 0.2 * n));
      if (A.p < 1.25) { mixc(t, [0.03, 0.03, 0.05], smooth(1.25, 1, A.p) * 0.8, 0.7, 0); if (A.p < 1) mixc(t, V.lerp([0.86, 0.82, 0.78], [0.6, 0.63, 0.72], A.p * A.p), 1, 0.2, 0); }
      if (min(e, foot) < 0.0066) { thread(1); t.rough = 0.42; mixc(t, [0.08, 0.05, 0.04], smooth(0.2, 0.9, sin((x + y) * 1100)) * 0.5); }
      else if (min(e, foot) < 0.0084) mixc(t, [0.02, 0.02, 0.03], 0.7, 0.8, 0);
      else if (e < 0.0115) thread(0.9);
      if (darn(x, y)) { t.c = V.mul([0.5, 0.47, 0.43], 0.85 + 0.25 * sin(x * 900) * sin(y * 900)); t.rough = 0.85; t.metal = 0; }
      mixc(t, [0.02, 0.025, 0.045], smooth(0.25, -0.4, m) * 0.28);
    },
  };
  // the fringe: twisted gold, a few threads gone
  const F = [], N = 13;
  for (let i = 0; i < N; i++) {
    if (hash(i, seed, 4, 6) < 0.07) continue;
    const u = (i + 0.5) / N, a = place(u, 1), d = V.norm(V.sub(place(u, 1), place(u, 0.985))), x = V.norm(V.sub(place(min(1, u + 0.1), 1), place(max(0, u - 0.1), 1))), n = V.norm(V.cross(x, d)), long = 0.094 * (0.9 + 0.2 * hash(i, seed, 1, 6)), sw = (hash(i, seed, 2, 6) - 0.5) * 0.02;
    F.push({ nu: 1, nv: 3, sparse: [[0], [0]], at: (p, v) => V.add(V.mad(V.mad(a, d, v * long - 0.004), x, (p - 0.5) * (0.0078 - 0.0022 * v) + sw * v * v), V.mul(n, 0.004 * sin(v * 4 + i) * v - 0.002)), flat: (p, v) => [(p - 0.5) * 0.0075, v * long], paint: { c: [0.72, 0.53, 0.25], rough: 0.42, metal: 1, lay: LAY.rope, scl: 12 }, seed: i, under: 1, bones, blade: false, fine: (p, l) => 0.0014 * sin(l * 900 + p * 500), last(t, p, v, side, q) { mixc(t, [0.2, 0.12, 0.07], smooth(0.2, 1, sin(q[1] * 900 + q[0] * 500)) * 0.7 + 0.3 * smooth(0.7, 1, v), 0.6, 0.5); } });
  }
  return [face, ...F];
}
export const asWorn = () => strips([...band(1), ...band(-1)], { tris2: 100, contact: false });
export default () => settle(asWorn());
