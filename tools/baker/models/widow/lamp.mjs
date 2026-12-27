// The lamp, and what it hangs from. The bracket held a sign over his boat shed. It is wrought iron, and iron does not bend, so it has been broken in three places and she has
// healed round the breaks: what moves there is red. The lamp was their porch light. There has been no oil in it for a long time. What burns in it burns by itself, and it has
// put roots down through the bottom
import { D, Group, LAMP, LAY, N, PI, ROD, TAU, V, abs, at, ball, bar, box, clamp, cos, curve, cut, drum, field, frame, hash, hypot, iron, lathe, lerp, max, min, mixIn, noise, ring, rope, sin, smooth } from './_rig.mjs';
import { make } from '../../mesh.mjs';
import { brass } from '../../matter.mjs';
import { GUM } from './_maw.mjs';

const IRON = iron({ rust: 0.75, wear: 0.4, seed: 6 }), BRASS = brass({ polish: 0.25, brown: 0.85, green: 0.75, wear: 0.6, grime: 0.9, seed: 12 }), RED = GUM({ c: [0.24, 0.058, 0.064] });
const R = i => N['rod' + (i + 1)], P = ROD;
// a bar between two breaks. t: twisted, as a smith does it to a plain length to show that he can
const bars = () => {
  const L = [], gap = 0.03;
  for (let i = 0; i < 4; i++) {
    const a = P[i], b = P[i + 1], d = V.norm(V.sub(b, a)), l = V.len(V.sub(b, a)), p = i ? V.mad(a, d, gap) : a, q = i < 3 ? V.mad(b, d, -gap) : b, F = frame(d, [1, 0, 0]);
    const tw = (x, y, z) => { const r = V.sub([x, y, z], a), h = V.dot(r, d), g = Math.atan2(V.dot(r, F[2]), V.dot(r, F[0])) + h * (i === 1 || i === 2 ? 46 : 3), k = smooth(0.06, 0.12, h) * smooth(l - 0.06, l - 0.12, h); return 0.0028 * cos(g * 4) * (i === 1 || i === 2 ? lerp(0.5, 1, k) : 0.55) + 0.0006 * noise(x * 90, y * 90, z * 90, 3); };
    const mid = V.add(V.lerp(p, q, 0.5), [0, 0, 0]), bow = i === 2 ? [0, 0.045, 0] : i === 1 ? [0, 0.01, -0.02] : [0, 0, 0];
    L.push(rope(curve([p, V.add(mid, bow), q], 12), [0.0145 - 0.0014 * i, 0.0132 - 0.0014 * i, 0.0125 - 0.0014 * i], { n: 16, paint: IRON, bone: R(i), k: 0.003, stiff: true, bump: tw, amp: 0.004 }));
    // the ends of the breaks are bright, and sharp
    if (i) L.push(rope([p, V.mad(V.add(p, [0.004, 0, 0]), d, -0.017)], [0.0105, 0.002], { n: 4, paint: IRON, bone: R(i), k: 0.002, stiff: true }));
    if (i < 3) L.push(rope([q, V.mad(V.add(q, [-0.004, 0.003, 0]), d, 0.019)], [0.01, 0.0015], { n: 4, paint: IRON, bone: R(i), k: 0.002, stiff: true }));
  }
  return L;
};
// scrolls, on the long arm of it: two that turn towards each other under the bar and a small one at the tip
const curl = (c, r0, r1, a0, a1, bone, thick = 0.0072) => rope(Array.from({ length: 26 }, (_, i) => { const u = i / 25, a = lerp(a0, a1, u), r = lerp(r0, r1, u ** 0.8); return V.add(c, [0, sin(a) * r, cos(a) * r]); }), [thick, thick * 0.9, thick * 0.7, thick * 1.25], { n: 60, paint: IRON, bone, k: 0.0025, stiff: true, bump: (x, y, z) => 0.0006 * noise(x * 90, y * 90, z * 90, 4) });
const scrolls = () => [
  curl([0, 2.045, 0.045], 0.098, 0.016, 2.0, 2.0 + 8.6, R(2)),
  curl([0, 1.955, 0.42], 0.088, 0.014, 1.25, 1.25 - 8.2, R(3)),
  curl([0, 1.965, 0.8], 0.046, 0.009, 3.35, 3.35 - 7.6, R(3), 0.0062),
  curl([0, 1.87, -0.405], 0.064, 0.012, -0.5, -0.5 + 8, R(1), 0.0062),
  // a leaf where they spring from
  ball([0, 2.075, 0.155], [0.011, 0.02, 0.035], { paint: IRON, bone: R(2), k: 0.004, stiff: true }), ball([0, 2.045, 0.45], [0.011, 0.019, 0.033], { paint: IRON, bone: R(3), k: 0.004, stiff: true }),
];
// what she has grown over the breaks: a knot of sinew, wound, with the ends of it running along the iron
const knots = () => {
  const L = [];
  for (let i = 1; i < 4; i++) {
    const p = P[i], a = V.norm(V.sub(p, P[i - 1])), b = V.norm(V.sub(P[i + 1], p)), d = V.norm(V.add(a, b)), F = frame(d, [1, 0, 0]), on = u => (u < 0 ? V.mad(p, a, u) : V.mad(p, b, u)), w = [[R(i - 1), 0.12], [R(i), 0.88]];
    L.push(rope([on(-0.062), on(-0.03), on(0), on(0.03), on(0.062)], [0.012, 0.0205, 0.0225, 0.0205, 0.012], { n: 18, paint: RED, bone: w, k: 0.008, bump: (x, y, z) => { const r = V.sub([x, y, z], p), h = V.dot(r, d), g = Math.atan2(V.dot(r, F[2]), V.dot(r, F[0])); return 0.0036 * abs(sin(g * 2.5 + h * 62 + 0.8 * noise(x * 40, y * 40, z * 40, i))) - 0.001; }, amp: 0.005 }));
    for (let k = 0; k < 4; k++) {
      const g = k * 1.57 + i, o = V.add(V.mul(F[0], cos(g)), V.mul(F[2], sin(g))), o2 = V.add(V.mul(F[0], cos(g + 1.6)), V.mul(F[2], sin(g + 1.6)));
      L.push(rope([V.mad(on(-0.105 + 0.02 * (k % 2)), o, 0.0125), V.mad(on(-0.05), o2, 0.018), V.mad(on(0.01), V.mul(o, -1), 0.024), V.mad(on(0.06), V.mul(o2, -1), 0.0165), V.mad(on(0.12 - 0.03 * (k % 2)), o, 0.0115)], [0.0016, 0.0042, 0.0056, 0.0042, 0.0014], { n: 22, paint: RED, bone: w, k: 0.003 }));
    }
  }
  // and where it leaves her: a collar of the same, through a split in the back seam of the bodice
  const o = P[0], d = V.norm(V.sub(P[1], P[0]));
  L.push(lathe(V.mad(o, d, -0.03), [[0.052, 0], [0.041, 0.022], [0.024, 0.048], [0.0165, 0.085]], 0.007, { to: d, paint: RED, bone: [[N.chest, 0], [N.chest, 0.4], [R(0), 1]], k: 0.012, warp: a => 0.0055 * sin(a * 6) + 0.002 * sin(a * 13 + 1), lift: a => 0.008 * sin(a * 4) }));
  return L;
};
// ───── the light itself
const [X, Y, Z] = LAMP, up = y => [X, Y + y, Z], B = N.lamp, S6 = Array.from({ length: 6 }, (_, i) => [sin((i / 6) * TAU + PI / 6), cos((i / 6) * TAU + PI / 6)]);
const LIVE = {
  c: [0.82, 0.44, 0.17], rough: 0.25, soft: 1, lay: LAY.flesh, scl: 7, glow: 1,
  look(t, x, y, z) {
    const n = noise(x * 60, y * 60, z * 60, 3), v = smooth(0.12, 0, abs(noise(x * 46, y * 38, z * 46, 5) + 0.3 * noise(x * 120, y * 120, z * 120, 6))), h = (y - Y) / 0.07;
    mixIn(t, [0.95, 0.68, 0.32], smooth(-0.2, 0.5, n) * 0.7);
    mixIn(t, [0.5, 0.1, 0.05], v * 0.9);
    // it is brightest in its middle, and the skin of it is not
    const rim = smooth(0.9, 0.2, abs(h)) * smooth(-0.4, 0.4, n + 0.35);
    t.glow = clamp((0.22 + 0.42 * rim) * (1 - 0.8 * v));
  },
};
const lantern = () => {
  const L = [], G = (o = {}) => ({ paint: BRASS, bone: B, k: 0.003, stiff: true, ...o });
  // three links, a ring, the cap with its chimney
  const top = P[4];
  L.push(ring(V.add(top, [0, -0.022, 0]), 0.0185, 0.0044, { to: [1, 0, 0], paint: IRON, bone: [[R(3), 0], [B, 0.4]], k: 0.001, stiff: true }), ring(V.add(top, [0, -0.052, 0]), 0.0165, 0.004, { to: [0, 0, 1], paint: IRON, bone: B, k: 0.001, stiff: true }), ring(V.add(top, [0, -0.081, 0]), 0.0165, 0.004, { to: [1, 0, 0], paint: IRON, bone: B, k: 0.001, stiff: true }));
  L.push(ring(up(0.248), 0.021, 0.0046, G({ to: [1, 0, 0] })));
  L.push(lathe(up(0.118), [[0.112, 0], [0.108, 0.008], [0.082, 0.032], [0.05, 0.05], [0.036, 0.062], [0.036, 0.083], [0.047, 0.089], [0.03, 0.105], [0.008, 0.113]], 0.0036, G({ to: [0, 1, 0], warp: a => 0.003 * cos(a * 6), k: 0.002 })));
  for (let i = 0; i < 6; i++) L.push(cut(ball(V.add(up(0.19), [S6[i][0] * 0.037, 0, S6[i][1] * 0.037]), [0.0062, 0.007, 0.0062]), { paint: { c: [0.05, 0.03, 0.02], rough: 0.9, bone: B }, bone: B, k: 0.001 }));
  // the frame: six bars, bent by whoever last had hold of it, and two hoops
  S6.forEach(([x, z], i) => {
    const w = i === 4 ? 0.016 : 0.004 * sin(i * 2.1), r = 0.094;
    L.push(rope([V.add(up(0.126), [x * r, 0, z * r]), V.add(up(0.01), [x * (r + w), 0, z * (r + w)]), V.add(up(-0.118), [x * r, 0, z * r])], 0.0049, G({ n: 10 })));
    L.push(ball(V.add(up(0.112), [x * (r + 0.004), 0, z * (r + 0.004)]), 0.0068, G()), ball(V.add(up(-0.104), [x * (r + 0.004), 0, z * (r + 0.004)]), 0.0068, G()));
  });
  L.push(ring(up(0.056), 0.0965, 0.0036, G({ to: [0, 1, 0] })), ring(up(-0.052), 0.0985, 0.0036, G({ to: [0, 1, 0] })));
  // its foot, which was the font for the oil, and has split
  L.push(lathe(up(-0.196), [[0.018, 0], [0.066, 0.006], [0.094, 0.024], [0.096, 0.04], [0.082, 0.056], [0.105, 0.068], [0.107, 0.078], [0.03, 0.083]], 0.0042, G({ to: [0, 1, 0], k: 0.002 })));
  // what is left of the glass: teeth of it, in the corners of the panes
  const GL = { c: [0.32, 0.42, 0.38], rough: 0.06, lay: LAY.glass, scl: 6, soft: 0.5, glow: 0.12, look(t, x, y, z) { mixIn(t, [0.1, 0.08, 0.055], smooth(0.1, 0.5, noise(x * 40, y * 40, z * 40, 3)) * 0.6); t.glow = 0.16; } };
  for (let i = 0; i < 6; i++) for (const e of [0, 1]) {
    if (hash(i, e, 3, 9) < 0.2) continue;
    const a = S6[i], b = S6[(i + 1) % 6], y = e ? 0.112 : -0.112, k = 0.018 + 0.05 * hash(i, e, 5, 9), u = hash(i, e, 7, 9) < 0.5 ? 0.06 : 0.94, c = V.add(up(y), [lerp(a[0], b[0], u) * 0.088, 0, lerp(a[1], b[1], u) * 0.088]), far = V.add(up(y), [lerp(a[0], b[0], 1 - u) * 0.088, 0, lerp(a[1], b[1], 1 - u) * 0.088]), n = V.norm([a[0] + b[0], 0, a[1] + b[1]]), dx = V.norm(V.sub(far, c));
    L.push(field([...c, 0.09], (x, yy, z) => { const q = V.sub([x, yy, z], c), h = e ? -q[1] : q[1], w = V.dot(q, dx); return max(abs(V.dot(q, n)) - 0.0016, (w / 0.05 + h / (k * 1.4) - 1) * 0.02, -h - 0.006, -w - 0.006); }, { paint: GL, bone: B, k: 0.0006, stiff: true }));
  }
  // it lives in there: a bulb of flesh as a deep fish has it, hung in its own veins
  L.push(ball(up(-0.012), [0.046, 0.057, 0.046], { paint: LIVE, bone: B, k: 0.014, bump: (x, y, z) => 0.0042 * noise(x * 52, y * 44, z * 52, 8), amp: 0.006 }), ball(up(0.052), [0.021, 0.03, 0.021], { paint: LIVE, bone: B, k: 0.02 }), ball(up(-0.07), [0.024, 0.034, 0.024], { paint: LIVE, bone: B, k: 0.018 }));
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9, h = -0.05 + 0.024 * i, r = 0.093, q = [sin(a) * r, h + 0.03 * sin(i * 2.2), cos(a) * r];
    L.push(rope([V.add(up(h * 0.6), [sin(a + 0.4) * 0.036, 0, cos(a + 0.4) * 0.036]), V.add(up(h * 0.8 - 0.012), [sin(a + 0.2) * 0.066, 0, cos(a + 0.2) * 0.066]), V.add(up(0), q)], [0.0052, 0.0028, 0.0044], { n: 10, paint: LIVE, bone: B, k: 0.006 }));
  }
  return L;
};
// three roots under it, that taste the water
const roots = () => [0, 1, 2].flatMap(i => {
  const a = at('root' + i + 'a'), b = at('root' + i + 'b'), d = V.sub(b, a), w = 0.02, bone = [[N['root' + i + 'a'], 0], [N['root' + i + 'a'], 0.25], [N['root' + i + 'b'], 0.7]], o = V.norm([a[0] - X, 0, a[2] - Z]), tip = V.add(b, V.add(V.mul(d, 0.7), V.mul(o, 0.03)));
  const T = { ...RED, look(t, x, y, z) { RED.look(t, x, y, z); const h = clamp((a[1] - y) / (a[1] - tip[1])); mixIn(t, [0.62, 0.34, 0.22], smooth(0.3, 1, h) * 0.8); t.glow = 0.75 * smooth(0.82, 0.98, h); } };
  return [rope([V.add(a, [0, 0.03, 0]), a, V.mad(V.lerp(a, b, 0.5), o, w), b, V.mad(V.lerp(b, tip, 0.55), o, -w * 0.7), tip], [0.0125, 0.0105, 0.0075, 0.0058, 0.004, 0.0052], { n: 26, paint: T, bone, k: 0.008, bump: (x, y, z) => 0.0011 * sin(y * 260 + i) + 0.0012 * noise(x * 70, y * 70, z * 70, i), amp: 0.003 }), ball(tip, 0.0082, { paint: T, bone: N['root' + i + 'b'], k: 0.004 })];
});
export default () => make(new Group([bars(), scrolls(), knots(), lantern(), roots()].flat(9), { k: 0.003 }), { h: 0.0034, tris: 4000, tris2: 700, name: 'widow, lamp', edge: 0.05, hue: 0, melt: 0 });
export const fine = p => (p[2] > 0.55 ? 1.25 : 0.9);
void D; void bar; void box; void drum; void hypot; void min;
