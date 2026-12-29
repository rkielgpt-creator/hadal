// Thirteen candles, one for every hour he does not trust. Tallow, set down in the last one's pool and lit from it, so that the wax of years has run together over the
// shoulder of the bell, down over the founder's prayer and on. The game lights a cold flame on each: its wick ends exactly where hermitFlames says.
import { V, clamp, lerp, smooth, TAU, FLAMES, WALL, wall, onBell, mixc, n3, f3, over, forge, wrap } from './frame.mjs';
import { relief } from './relief.mjs';
import { hash, ball, limb, bar, rope, field, cut, Group } from '../../sdf.mjs';
import { make, join } from '../../mesh.mjs';
import { wax, kelp } from '../../matter.mjs';
import { strips, coarse } from '../../strips.mjs';
const { sin, cos, abs, max, min, floor, hypot, atan2, sqrt, exp, PI } = Math;

const TALLOW = wax({ tallow: 1, dust: 0.6, seed: 9, run: 0, c: [0.67, 0.61, 0.48] });
const nearest = (x, y, z) => { let d = 9, i = 0; FLAMES.forEach((f, k) => { const e = hypot(x - f[0], z - f[2]) + 0.3 * abs(y - f[1]); if (e < d) { d = e; i = k; } }); return [i, hypot(x - FLAMES[i][0], z - FLAMES[i][2]), y - FLAMES[i][1]]; };
const MELT = {
  ...over(TALLOW, {
    fine: (x, y, z) => { const a = atan2(x, z); return 0.0019 * n3(a * 26, y * 7, 1, 171) + 0.0011 * n3(a * 60, y * 13, 2, 172) + 0.0008 * n3(x * 70, y * 26, z * 70, 173); },
    look(t, x, y, z) {
      const [, r, h] = nearest(x, y, z), g = n3(x * 140, y * 140, z * 140, 174), m = f3(x * 10, y * 6, z * 10, 175);
      // clear and yellow by the flame, white where it has chilled, grey with dust and green with bronze where it is old and low down
      mixc(t, [0.8, 0.69, 0.46], smooth(0.13, 0.03, -h) * smooth(0.08, 0.03, r) * 0.7, 0.24);
      mixc(t, [0.7, 0.68, 0.57], smooth(-0.1, 0.4, m + 0.2 * g) * 0.45, 0.44);
      mixc(t, [0.47, 0.52, 0.4], smooth(2.62, 2.3, y + 0.05 * m) * 0.5, 0.55);
      mixc(t, [0.3, 0.26, 0.18], smooth(0.25, 0.95, -t.form - t.edge * 0.7 + (1 - t.ao) * 0.5) * 0.65, 0.6);
      if (h > -0.03 && r < 0.05) mixc(t, [0.05, 0.04, 0.035], smooth(-0.024, -0.008, h) * 0.9 + smooth(0.022, 0.006, r) * smooth(-0.04, -0.02, h) * 0.6, 0.9);
    },
  }), soft: 0.55, lay: 18, scl: 4, glow: (x, y, z) => { const [, r, h] = nearest(x, y, z); return 0.09 * smooth(-0.09, -0.02, h) * smooth(0.06, 0.03, r); },
};
const lift = r => { let y = 2.62; for (let k = 0; k < 40 && wall(r, y) < 0; k++) y += 0.004; return y; };

export default () => {
  const W = { paint: MELT, bone: 1, stiff: true }, G = [], H = i => n => hash(i, n, 4, 176);
  // the old pools, one over the other
  for (let i = 0; i < 16; i++) { const h = H(50 + i), a = 2.25 + (i / 15) * 4.05, r = 0.335 + 0.06 * (h(1) - 0.5), p = [sin(a) * r, lift(r) + 0.004, cos(a) * r]; G.push(ball(p, [0.09 + 0.03 * h(2), 0.026 + 0.03 * h(3), 0.075], { F: [[cos(a), 0, -sin(a)], [0, 1, 0], [sin(a), 0, cos(a)]], ...W, k: 0.03 })); }
  FLAMES.forEach((f, i) => {
    const h = H(i), a = atan2(f[0], f[2]), r = hypot(f[0], f[2]), top = f[1] - 0.021, R = 0.019 + 0.0125 * h(1) ** 1.4, lean = 0.045 * (h(2) - 0.4), side = 0.05 * (h(3) - 0.5), rb = min(max(r + lean, 0.29), 0.4), ab = a + side / r, base = [sin(ab) * rb, lift(rb), cos(ab) * rb], T = [f[0] + (h(4) - 0.5) * 0.004, top, f[2] + (h(5) - 0.5) * 0.004];
    // older ones under it, melted into a heap
    const L0 = T[1] - base[1], rise = 0.16 + 0.3 * h(12);
    G.push(limb(base, V.lerp(base, T, rise), [[0, 0.07], [0.35, 0.052], [0.75, 0.034 + R * 0.35], [1, R * 1.3]], { ...W, k: 0.035, bump: (x, y, z) => 0.009 * n3(x * 23, y * 9, z * 23, 178 + i), amp: 0.011 }));
    G.push(limb(base, T, [[0, R * 1.45], [0.16, R * 1.22], [0.42, R * 1.08], [0.8, R * 1.02], [1, R * 0.98]], { ...W, k: 0.02, bump: (x, y, z) => 0.004 * n3(atan2(x - T[0], z - T[2]) * 2.2 + i * 7, y * 13, 1, 177), amp: 0.005 }));
    // burnt hollow, one side of the rim gone lower than the other, with the wick standing in it
    const L = h(6) * TAU, low = [sin(L) * R * 0.75, 0, cos(L) * R * 0.75];
    G.push(cut(ball([T[0], top + R * 0.12 + 0.006, T[2]], [R * 0.8, R * 0.62, R * 0.8], { k: 0.004 })), cut(ball([T[0] + low[0], top + 0.01, T[2] + low[2]], R * 0.55, { k: 0.006 })));
    // what runs over there goes down that side, and others before it
    const v = V.sub(base, T);
    for (let j = 0; j < 3; j++) { const b = j ? L + 1.9 * j + h(7 + j) : L, len = [0.92, 0.45 + 0.3 * h(10), 0.3 + 0.3 * h(11)][j], P = [0.02, 0.3, 0.65, 1].map(u => { const q = V.mad(T, v, u * len), w = R * (0.93 + 0.3 * u * len + 0.5 * (u * len) ** 3); return [q[0] + sin(b + u * 0.3) * w, q[1], q[2] + cos(b + u * 0.3) * w]; }); G.push(rope(P, [0.0055, 0.0075, 0.0085, 0.0115], { n: 8, ...W, k: 0.008 })); }
  });
  // What ran over the edge has set as a skin on the shoulder: one curtain in folds, longest under the thickest candles, thin enough at its hem for the letters to show
  const arc = a => (a < 0 ? a + TAU : a), hem = a => { const b = arc(a), e = smooth(2.05, 2.5, b) * smooth(6.45, 6.0, b); return 2.8 - e * (0.24 + 0.075 * (1 + sin(b * 3.3 + 1)) + 0.085 * n3(b * 5, 1, 1, 179) + 0.1 * max(0, n3(b * 17, 2, 1, 180)) + 0.02 * n3(b * 47, 3, 1, 181)); };
  G.push(field([0, 2.52, 0, 0.62], (x, y, z) => {
    const r = hypot(x, z), a = atan2(x, z), e = hem(a), up = y - e, fold = 0.5 + 0.5 * sin(arc(a) * 31 + 2.6 * n3(arc(a) * 6, y * 2.2, 1, 182));
    const t = lerp(-0.012, 0.0085 + 0.0095 * fold * fold + 0.004 * n3(arc(a) * 12, y * 8, 2, 183) + (r > 0.42 && y < 2.62 ? 1.1 * max(relief(a, y), 0) * smooth(0.0, 0.06, up) : 0), smooth(-0.002, 0.03, up)) + 0.0045 * exp(-(((up - 0.022) / 0.014) ** 2)) * smooth(2.62, 2.56, e), w = wall(r, y);
    return max(w - t, -0.014 - w, y - 2.735, 0.3 - r) * 0.7;
  }, { ...W, k: 0.02 }));
  // and where a fold carried more than its share, a thread has run on over founder and medallion, each ending in a drop
  for (let i = 0; i < 19; i++) {
    const h = H(100 + i), a = 2.3 + (i / 18) * 3.9 + 0.16 * (h(1) - 0.5), y0 = hem(a) + 0.05, end = y0 - 0.06 - 0.27 * h(3) ** 2.2, P = [], w = 0.0075 + 0.0075 * h(4), n = 7;
    for (let j = 0; j < n; j++) { const u = j / (n - 1), y = lerp(y0, end, u), b = a + 0.02 * n3(y * 9, i, 1, 178) * u; P.push(onBell(b, y, 0.002 + relief(b, y) * 0.7).p); }
    G.push(rope(P, t => w * (1.15 - 0.55 * t) * (t > 0.94 ? 1.55 : 1), { n: 16, ...W, k: 0.012 }));
  }
  // wicks
  const WICK = { c: [0.05, 0.04, 0.035], rough: 0.95, lay: 14, scl: 12, glow: (x, y, z) => { let d = 9; for (const f of FLAMES) d = min(d, V.len(V.sub([x, y, z], f))); return smooth(0.008, 0.002, d) * 0.8; }, look(t) { let d = 9; for (const f of FLAMES) d = min(d, V.len(V.sub(t.p, f))); mixc(t, [1, 0.55, 0.2], smooth(0.007, 0.001, d) * 0.9); } };
  const wicks = FLAMES.map((f, i) => { const h = H(200 + i), q = [f[0] + (h(1) - 0.5) * 0.008, f[1] - 0.03, f[2] + (h(2) - 0.5) * 0.008]; return rope([q, V.add(V.lerp(q, f, 0.55), [(h(3) - 0.5) * 0.007, 0, (h(4) - 0.5) * 0.007]), f], [0.0028, 0.0026, 0.0022], { n: 4, paint: WICK, bone: 1, stiff: true, k: 0.0008 }); });
  const melt = new Group(G, { k: 0.014 }), a = make(melt, { name: 'wax', h: 0.0062, tris: 3050, tris2: 640, hue: 0, ao: 0.22, reach: 0.009, log: true });
  coarse(a, 0.04, 640);
  // the side of it that lies in the bronze is nobody's business
  const hid = i => wall(hypot(a.pos[i * 3], a.pos[i * 3 + 2]), a.pos[i * 3 + 1]) < -0.0045, open = L => { const q = []; for (let i = 0; i < L.length; i += 3) if (!(hid(L[i]) && hid(L[i + 1]) && hid(L[i + 2]))) q.push(L[i], L[i + 1], L[i + 2]); return Uint32Array.from(q); };
  a.idx = open(a.idx); a.idx2 = open(a.idx2);
  const b = forge(new Group(wicks, { k: 0.0008 }), { name: 'wicks', h: 0.0022, tris: 110, tris2: 100, reach: 0.004 });
  // ── weed at the shoulder, on the side the wax has left free, and one long blade that has found the letters
  const blades = [];
  for (let i = 0; i < 12; i++) {
    const h = H(300 + i), a0 = 0.95 + (i / 11) * 1.5 + 0.1 * (h(1) - 0.5) + (i > 9 ? 2.6 : 0), len = 0.13 + 0.3 * h(2) ** 1.6, w = 0.011 + 0.012 * h(3), y0 = 2.612 - 0.05 * h(4);
    blades.push({ nu: 2, nv: 6, blade: true, under: 1, seed: i, paint: kelp({ width: w * 2, seed: i, yellow: 0.35, holes: 0.3, wet: 0.7, c: i % 3 ? [0.15, 0.2, 0.09] : [0.23, 0.2, 0.09] }), flat: (u, v) => [(u - 0.5) * w * 2, v * len], bones: () => [[1, 1]],
      at: (u, v) => { const y = y0 - v * len, b = a0 + 0.05 * sin(v * 4 + i) * v, k = sin(PI * clamp(0.12 + 0.88 * v)) ** 0.7 * (v > 0.98 ? 0.1 : 1), q = onBell(b + ((u - 0.5) * 2 * w * k) / WALL(y), y, 0.012 + 0.012 * sin(v * 9 + i * 2) * v + (u === 0.5 ? 0.006 : 0) + 0.02 * v * h(5)); return q.p; } });
  }
  return join(a, b, strips(blades, { cell: 0.02 }));
};
