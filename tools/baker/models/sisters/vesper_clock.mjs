// The clockwork that used to turn the light. When the oil ran out she took it down and put it on her back, and it has not been allowed to stop since:
// three wheels in a cast frame, the barrel its chain winds on, and over her shoulder the two brass balls that keep it from running away
import { Group, TAU, ball, bar, box, cut, drum, field, lathe, limb, ring, rope } from '../../sdf.mjs';
import { join, make } from '../../mesh.mjs';
import { meets } from '../../drape.mjs';
import { BELT, BRASS, CHEST, HIPS, IRON, LAY, PAPER, RIM, RUST, STEEL, V, WAIST, clamp, hash, lerp, noise, over, painted, smooth, strap, wood } from './_rig.mjs';
import { FLY, SECOND, SPIN, TEETH, THIRD, WHEEL } from './vesper_chains.mjs';
import { dressed } from './vesper_body.mjs';
const { sin, cos, abs, max, min, atan2, hypot, sqrt, PI } = Math;

// oil has crept out of every bearing and the dust of the tower has stuck in it
const oiled = (paint, at, r = 0.03) => over(paint, { look(t, x, y, z) {
  let k = 0;
  for (const p of at) k = max(k, smooth(r, r * 0.15, hypot(x - p[0], y - p[1]) + 0.006 * noise(x * 90, y * 90, 3, 5)), smooth(r * 0.4, 0, abs(x - p[0]) + 0.004 * noise(x * 90, y * 50, 6, 5)) * smooth(-r * 3.2, 0, y - p[1]) * (y < p[1] ? 0.7 : 0));
  for (let i = 0; i < 3; i++) t.c[i] = lerp(t.c[i], [0.03, 0.022, 0.012][i], k * 0.8);
  t.rough = lerp(t.rough, 0.24, k * 0.7);
  if (t.metal) t.metal *= 1 - 0.6 * k;
} });
// ───── a wheel: rim, teeth, and arms bent like a sickle, as they were cut when nobody was in a hurry. d(x, y) flat, then as thick as you like
function gear(c, [R, n], o) {
  const { deep = 0.0085, rim = 0.0125, arms = 5, hub = 0.017, arm = 0.0062, thick = 0.0042, turn = 0 } = o, inner = R - deep - rim;
  return field([c[0], c[1], c[2], R + thick + 0.004], (x, y, z) => {
    const u = x - c[0], v = y - c[1], w = z - c[2], r = hypot(u, v), a = atan2(v, u) + turn;
    if (r > R + 0.02) return r - R;
    // teeth: flanks that lean, a flat top
    const q = abs((((a * n) / TAU) % 1 + 1) % 1 - 0.5) * 2, tip = R - deep * smooth(0.36, 0.72, q);
    let d = max(r - tip, inner - r);
    if (arms) {
      const b = ((((a + 5.5 * (r - hub) * (o.bend === undefined ? 1 : o.bend)) * arms) / TAU) % 1 + 1) % 1 - 0.5, e = abs(b) * (TAU / arms) * r - lerp(arm * 1.35, arm, clamp((r - hub) / (inner - hub)));
      const s = max(e * 0.8, r - inner - 0.002), k = 0.007, h = max(k - abs(d - s), 0) / k;
      d = min(d, s) - h * h * k * 0.25;
    } else d = min(d, r - inner);
    d = min(d, r - hub);
    const f = abs(w) - (r < hub ? thick * 1.9 : thick);
    return (max(d, f) < 0 ? max(d, f) : hypot(max(d, 0), max(f, 0))) * 0.8;
  }, { k: 0.001, stiff: true, bone: o.bone, paint: o.paint });
}
const Z1 = -0.35, Z0 = -0.206; // the frame behind the wheels, and the board at her back
// ───── the frame: a cast arch, green once, with a gilt line
const arch = (x, y) => (y < 1.46 ? max(abs(x) - 0.165, 1.222 - y) : (hypot(x / 0.165, (y - 1.46) / 0.208) - 1) * 0.165 * 0.95);
const seg = (x, y, a, b, r0, r1) => { const u = b[0] - a[0], v = b[1] - a[1], t = clamp(((x - a[0]) * u + (y - a[1]) * v) / (u * u + v * v)); return hypot(x - a[0] - u * t, y - a[1] - v * t) - lerp(r0, r1, t); };
const soft = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
const frame2 = (x, y) => {
  const o = arch(x, y);
  let d = max(o, -(o + 0.024));
  const w = WHEEL, s = SECOND, t = THIRD;
  for (const [a, b, r0, r1] of [[w, [0.158, 1.4], 0.0105, 0.009], [w, [-0.158, 1.4], 0.0105, 0.009], [w, [-0.03, 1.23], 0.0105, 0.009], [s, [0.138, 1.575], 0.009, 0.01], [t, [0, 1.66], 0.0085, 0.01]]) d = soft(d, seg(x, y, a, b, r0, r1), 0.022);
  for (const [p, r] of [[w, 0.0215], [s, 0.0165], [t, 0.014]]) d = soft(d, hypot(x - p[0], y - p[1]) - r, 0.008);
  return d;
};
const GREEN = over(painted(IRON, { c: [0.045, 0.105, 0.075], under: [0.33, 0.12, 0.05], gone: 0.3, cracks: 0.5, gloss: 0.5, grime: 0.6, seed: 5 }), { look(t, x, y, z) {
  const o = arch(x, y), l = smooth(0.0019, 0.0009, abs(o + 0.0165)) + smooth(0.0011, 0.0005, abs(o + 0.0205));
  const k = clamp(l) * smooth(-0.35, 0.1, noise(x * 40, y * 40, z * 40, 7)) * (z < Z1 ? 1 : 0);
  for (let i = 0; i < 3; i++) t.c[i] = lerp(t.c[i], [0.52, 0.36, 0.13][i], k * 0.85);
  t.rough = lerp(t.rough, 0.35, k);
} });
function works() {
  const B = { bone: CHEST, stiff: true }, G = [], hubs = [WHEEL, SECOND, THIRD], at = (p, z) => [p[0], p[1], z];
  // the board it is screwed to, out of a door
  G.push(box([0, 1.41, Z0], [0.152, 0.192, 0.0095], 0.004, { ...B, k: 0.002, paint: over(wood({ kind: 'drift', worm: 0.4, checks: 0.6, wear: 0.6, c: [0.3, 0.23, 0.15], seed: 9 }), { fine: x => -0.0016 * smooth(0.0022, 0.0006, abs(abs(x) - 0.051)) }) }));
  G.push(field([0, 1.445, Z1, 0.31], (x, y, z) => { const d = frame2(x, y), f = abs(z - Z1) - 0.0052; return (max(d, f) < 0 ? max(d, f) : hypot(max(d, 0), max(f, 0))) * 0.85; }, { ...B, k: 0.001, paint: oiled(GREEN, hubs, 0.036) }));
  // four pillars, turned
  for (const s of [1, -1]) for (const y of [1.236, 1.548]) {
    const x = s * (y > 1.4 ? 0.134 : 0.15), L = Z0 - Z1;
    G.push(lathe([x, y, Z1], [[0.0135, 0.004], [0.0135, 0.012], [0.0075, 0.018], [0.0095, 0.03], [0.011, L * 0.5], [0.0095, L - 0.03], [0.0075, L - 0.018], [0.013, L - 0.01]], 0.0045, { ...B, to: [0, 0, 1], k: 0.002, paint: BRASS }), ball([x, y, Z1 - 0.0075], [0.0105, 0.0105, 0.0062], { ...B, k: 0.001, paint: RIM }));
  }
  // bushes and pivots; the square at the end of the great arbor, for the key
  for (const [p, r] of [[WHEEL, 0.013], [SECOND, 0.0095], [THIRD, 0.0085]]) G.push(drum(at(p, Z1 - 0.0065), r, 0.0035, 0.001, { ...B, to: [0, 0, 1], k: 0.001, paint: RIM }), ball(at(p, Z1 - 0.0105), [r * 0.42, r * 0.42, 0.003], { ...B, k: 0.0005, paint: STEEL }));
  G.push(box(at(WHEEL, Z1 - 0.022), [0.0068, 0.0068, 0.0145], 0.001, { bone: 61, stiff: true, k: 0.0005, paint: STEEL }));
  // ───── the governor: a bracket from the arch, a spindle, a crown on it to hang the arms from
  const S = SPIN, top = V.add(S, [0, FLY.up, 0]);
  G.push(rope([[-0.146, 1.5, Z1 + 0.004], [-0.16, 1.55, Z1 + 0.05], [-0.168, 1.585, SPIN[2] - 0.03], [-0.168, 1.592, SPIN[2]]], [0.0105, 0.0095, 0.0085, 0.0115], { ...B, n: 14, k: 0.006, paint: GREEN }));
  G.push(lathe([S[0], 1.592, S[2]], [[0.0125, 0], [0.013, 0.008], [0.0082, 0.014], [0.0082, 0.03], [0.0105, 0.036]], 0.004, { ...B, k: 0.002, paint: BRASS }));
  const P = { bone: 63, stiff: true };
  G.push(bar([S[0], 1.62, S[2]], top, 0.0052, 0.0046, { ...P, k: 0.001, paint: STEEL }), gear([S[0], S[1] - 0.012, S[2]], [0.021, 14], { deep: 0.005, rim: 0.004, arms: 0, hub: 0.01, thick: 0.005, bone: 63, paint: RIM }));
  G.push(lathe(V.add(top, [0, -0.012, 0]), [[0.007, -0.006], [0.0115, 0], [0.0115, 0.01], [0.006, 0.016], [0.0075, 0.022], [0.001, 0.034]], 0.003, { ...P, k: 0.001, paint: RIM }), box(top, [0.0165, 0.0042, 0.0062], 0.002, { ...P, k: 0.001, paint: BRASS }));
  G.push(lathe(V.add(S, [0, 0.075, 0]), [[0.0085, -0.012], [0.011, -0.01], [0.0085, -0.004], [0.0085, 0.006], [0.0115, 0.01], [0.0088, 0.013]], 0.0028, { ...P, k: 0.001, paint: BRASS }));
  for (const s of [1, -1]) {
    const a = V.add(top, [s * FLY.out, 0, 0]), d = [s * sin(FLY.rest), -cos(FLY.rest), 0], e = V.mad(a, d, FLY.long), A = { bone: s > 0 ? 64 : 65, stiff: true };
    G.push(bar(a, e, 0.0042, 0.0036, { ...A, k: 0.001, paint: STEEL }), ball(a, 0.0062, { ...A, k: 0.001, paint: RIM }), ball(e, 0.0255, { ...A, k: 0.0015, paint: over(RIM, { fine: (x, y) => -0.0008 * smooth(0.0014, 0.0004, abs((x - e[0]) * d[0] + (y - e[1]) * d[1] + 0.004)) }) }), ball(V.mad(e, d, 0.026), 0.006, { ...A, k: 0.001, paint: BRASS }));
  }
  return G;
}
function wheels() {
  const G = [], arbor = (p, b, r) => bar([p[0], p[1], Z0 - 0.006], [p[0], p[1], Z1 + 0.002], r, r, { bone: b, stiff: true, k: 0.001, paint: STEEL });
  // the great wheel and the barrel, with what is wound on it
  G.push(gear(WHEEL, TEETH.great, { arms: 5, thick: 0.0048, bone: 61, paint: oiled(RIM, [WHEEL], 0.05) }), arbor(WHEEL, 61, 0.0095));
  const C = [WHEEL[0], WHEEL[1], -0.258], W = { bone: 61, stiff: true };
  G.push(drum(C, 0.0545, 0.0335, 0.002, { ...W, to: [0, 0, 1], k: 0.001, paint: BRASS }));
  for (const s of [1, -1]) G.push(drum(V.add(C, [0, 0, s * 0.036]), 0.0735, 0.0034, 0.0015, { ...W, to: [0, 0, 1], k: 0.001, paint: oiled(BRASS, [WHEEL], 0.04) }));
  for (let i = 0; i < 4; i++) G.push(ring(V.add(C, [0, 0, -0.0255 + i * 0.0165]), 0.0605, 0.0066, { ...W, to: [0.03, 0, 1], k: 0.0015, paint: RUST, amp: 0.0045, bump: (x, y) => 0.0042 * sin(atan2(y - C[1], x - C[0]) * 15 + i * 2) }));
  G.push(gear([SECOND[0], SECOND[1], WHEEL[2]], TEETH.pinion, { deep: 0.007, arms: 0, hub: 0.012, thick: 0.0085, bone: 62, paint: STEEL }), gear(SECOND, TEETH.second, { arms: 4, rim: 0.01, deep: 0.0075, hub: 0.0135, arm: 0.0052, thick: 0.0038, bone: 62, bend: 1.5, paint: oiled(RIM, [SECOND], 0.035) }), arbor(SECOND, 62, 0.0068));
  G.push(gear([THIRD[0], THIRD[1], SECOND[2]], [0.022, 9], { deep: 0.006, arms: 0, hub: 0.01, thick: 0.007, bone: 66, paint: STEEL }), gear(THIRD, TEETH.third, { arms: 4, rim: 0.0072, deep: 0.006, hub: 0.0105, arm: 0.0042, thick: 0.0034, bone: 66, bend: 2, paint: oiled(RIM, [THIRD], 0.025) }), arbor(THIRD, 66, 0.0055));
  return G;
}
// ───── what holds it on her: two straps over the shoulders that cross on her breast, one round the waist
function straps({ sk, apron, j }) {
  const G = [], all = [sk, apron, j], onto = (p, o, d = 0.0045) => { const n = V.norm(V.sub(p, o)), far = V.mad(o, n, 0.6), h = meets(null, all, far, V.mul(n, -1), /^sleeve/); return [V.mad(far, n, -h + d), n]; };
  // pulled tight: over a hollow it goes straight
  const taut = (L, times) => { for (let r = 0; r < times; r++) for (let i = 1; i < L.length - 1; i++) { const m = V.lerp(L[i - 1][0], L[i + 1][0], 0.5), lift = V.dot(V.sub(m, L[i][0]), L[i][1]); if (lift > 0) L[i][0] = V.mad(L[i][0], L[i][1], lift); } for (let r = 0; r < 3; r++) for (let i = 1; i < L.length - 1; i++) L[i][1] = V.norm(V.add(L[i][1], V.add(L[i - 1][1], L[i + 1][1]))); return L; };
  const curve = (P, n) => Array.from({ length: n + 1 }, (_, i) => { const q = (i / n) * (P.length - 1), k = min(Math.floor(q), P.length - 2), f = q - k, a = P[max(k - 1, 0)], b = P[k], c = P[k + 1], d = P[min(k + 2, P.length - 1)]; return [0, 1, 2].map(e => 0.5 * (2 * b[e] + (c[e] - a[e]) * f + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * f * f + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * f * f * f)); });
  const cross = [];
  for (const s of [1, -1]) {
    const P = curve([[s * 0.105, 1.585, -0.15], [s * 0.112, 1.64, -0.06], [s * 0.112, 1.64, 0.02], [s * 0.1, 1.54, 0.09], [s * 0.014, 1.33, 0.12], [-s * 0.09, 1.215, 0.12], [-s * 0.155, 1.158, 0.07]], 24);
    const L = P.map(p => onto(p, [p[0] * 0.55, min(p[1], 1.5), -0.012], s > 0 ? 0.0045 : 0.0052));
    taut(L, 5);
    cross.push(L.slice(10, 21).reduce((a, b) => (abs(b[0][0]) < abs(a[0][0]) ? b : a)));
    G.push(strap([[[s * 0.108, 1.585, Z0 + 0.004], [0, 0.3, -1]], ...L], 0.0168, 0.0034, BELT, { bone: t => (t < 0.66 ? CHEST : WAIST), step: 5 }));
    // a buckle on each, below the breast
    const [q, n] = L[19], t = V.norm(V.sub(L[20][0], L[18][0])), u = V.norm(V.cross(t, n)), o = V.mad(q, n, 0.004);
    G.push(field([...o, 0.04], (x, y, z) => { const p = V.sub([x, y, z], o), a = abs(V.dot(p, u)), b = abs(V.dot(p, t)), w = V.dot(p, n); return max(max(a - 0.0235, b - 0.0185), -max(a - 0.0172, b - 0.0122), abs(w - 0.002) - 0.0032); }, { stiff: true, bone: WAIST, k: 0.001, paint: RIM }), bar(V.mad(V.mad(o, t, -0.015), n, 0.004), V.mad(V.mad(o, t, 0.018), n, 0.005), 0.0024, 0.002, { stiff: true, bone: WAIST, k: 0.0005, paint: STEEL }));
  }
  // where they cross: a brass boss with a lamp cut in it
  { const [p, n] = cross[0], c = V.mad(p, n, 0.0075), m = [0, 0, 0];
    G.push(drum(c, 0.0265, 0.0032, 0.0016, { stiff: true, to: V.norm([m[0], n[1] * 0.6, n[2]]), k: 0.001, bone: CHEST, paint: over(RIM, { fine: (x, y) => { const u = x - c[0], v = y - c[1]; return -0.0009 * max(smooth(0.0016, 0.0006, abs(hypot(u, v) - 0.0205)), smooth(0.0016, 0.0005, abs(hypot(u * 1.4, v + 0.002) - 0.0085)), smooth(0.0012, 0.0004, abs(u)) * smooth(0.016, 0.0145, abs(v - 0.001))); } }) })); }
  // round the waist, over the wool
  const W = Array.from({ length: 49 }, (_, i) => { const a = -PI + (i / 48) * TAU, y = 1.152; return onto([sin(a) * 0.15, y, cos(a) * 0.12 - 0.01], [0, y, -0.01]); });
  taut(W, 30);
  G.push(strap(W, 0.0205, 0.0036, BELT, { bone: WAIST, step: 4 }));
  { const [p, n] = W[24], o = V.mad(p, n, 0.005);
    G.push(field([...o, 0.05], (x, y, z) => { const u = abs(x - o[0]), v = abs(y - o[1]), w = z - o[2]; return max(max(u - 0.026, v - 0.029), -max(u - 0.0185, v - 0.0215), abs(w - 0.002) - 0.0038); }, { stiff: true, bone: WAIST, k: 0.001, paint: BRASS }), bar(V.add(o, [-0.022, 0, 0.004]), V.add(o, [0.022, 0, 0.006]), 0.003, 0.0026, { stiff: true, bone: WAIST, k: 0.0005, paint: STEEL }), limb(V.add(o, [-0.03, -0.002, 0.004]), V.add(o, [-0.052, -0.1, 0.006]), [[0, 0.018, 0.0032], [0.88, 0.0165, 0.003], [1, 0.006, 0.003]], { side: V.norm([1, -0.2, 0]), k: 0.004, bone: [[WAIST, 0], [HIPS, 1]], paint: BELT })); }
  return [G, onto];
}
// ───── every word that ever came across with the lamp, kept: folded small, on a string round her neck
function letters(onto) {
  const G = [], wax = { c: [0.42, 0.045, 0.03], rough: 0.4, lay: LAY.wax, scl: 6 }, N = 8;
  const L = Array.from({ length: N }, (_, i) => { const u = (i / (N - 1) - 0.5) * 2, x = u * 0.086, y = 1.448 + 0.165 * abs(u) ** 2.4; return onto([x, y, 0.09 - 0.05 * u * u], [x * 0.7, min(y, 1.5) - 0.02, -0.012], 0.0095); });
  G.push(rope([V.add(L[0][0], [-0.002, 0.045, -0.05]), ...L.map(l => l[0]), V.add(L[N - 1][0], [0.002, 0.045, -0.05])], 0.0026, { n: 34, k: 0.0005, bone: CHEST, paint: { c: [0.42, 0.055, 0.04], rough: 0.95, lay: LAY.wool, scl: 9 } }));
  L.forEach(([p, n], i) => {
    if (i % (N - 1) === 0) return;
    // a sheet folded twice, a corner turned up; some still have their wax
    const q = j => hash(i, j, 5, 9) - 0.5, down = V.norm([q(1) * 0.55 + (3.5 - i) * 0.06, -1, 0.05]), f = V.norm(V.sub(n, V.mul(down, V.dot(n, down)))), side = V.norm(V.cross(down, f)), h = 0.0205 + 0.007 * hash(i, 3, 3, 3), w = 0.0145 + 0.0045 * hash(i, 4, 3, 3), c = V.mad(V.mad(p, down, h + 0.003), f, 0.003 + 0.004 * (i & 1)), tone = 0.8 + 0.35 * hash(i, 6, 1, 1), P = { ...PAPER, c: PAPER.c.map((v, e) => v * tone * (e === 2 ? 0.92 : 1)) };
    G.push(field([...c, h + w], (x, y, z) => { const r = V.sub([x, y, z], c), u = V.dot(r, side), v = V.dot(r, down), e = V.dot(r, f) - 0.0035 * smooth(0, h, v) ** 2 * (q(7) + 0.7) - 0.0025 * sin(u * 120 + i); return max(abs(e) - 0.0019, abs(u) - w, abs(v) - h, (abs(u) + abs(v) * 0.6 - w * 1.45) * 0.8) * 0.85; }, { stiff: true, bone: CHEST, k: 0.0003, paint: P }));
    G.push(field([...V.mad(c, f, 0.003), h + w], (x, y, z) => { const r = V.sub([x, y, z], V.mad(c, f, 0.0031)), u = abs(V.dot(r, side)), v = V.dot(r, down); return max(abs(V.dot(r, f)) - 0.0012, -(v + h), u - w * 0.97, (v + u * 0.9 - h * 0.05) * 0.7) * 0.85; }, { stiff: true, bone: CHEST, k: 0.0003, paint: { ...P, c: P.c.map(v => v * 0.86) } }));
    if (i & 1) G.push(ball(V.mad(V.mad(c, f, 0.0044), down, -h * 0.02), [0.0056, 0.0056, 0.0024], { stiff: true, bone: CHEST, k: 0.0005, paint: wax }));
  });
  return G;
}
export const fine = p => (p[2] < -0.2 ? 1.25 : 1.15);
export default () => {
  const d = dressed(), [S, onto] = straps(d), o = { edge: 0.06, hue: 0 };
  return join(
    make(new Group(works().flat(9), { k: 0.002 }), { ...o, h: 0.0032, tris: 3300, tris2: 520, name: 'vesper, frame' }),
    make(new Group(wheels().flat(9), { k: 0.001 }), { ...o, h: 0.003, tris: 3300, tris2: 520, name: 'vesper, wheels' }),
    make(new Group([S, letters(onto)].flat(9), { k: 0.002 }), { ...o, h: 0.0034, tris: 2300, tris2: 380, name: 'vesper, straps and letters' }),
  );
};
