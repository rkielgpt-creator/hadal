// The bass: broad and slow. The right arm goes into the mouth of a great whelk and does not come out again. On the back a reef, bass_reef.mjs, and in the reef
// five pipes of an organ, bass_pipes.mjs.
import { Group, TAU, V, clamp, cut, field, hash, lerp, limb, noise, rope, smooth } from '../../sdf.mjs';
import { join, make } from '../../mesh.mjs';
import { f3, n3, over } from '../../matter.mjs';
import { strips } from '../../strips.mjs';
import { B, LAY } from './frame.mjs';
import { EL, HILT, SWOLLEN, WR, barnacle, mixc, only } from './grown.mjs';
import pipes from './bass_pipes.mjs';
import reef from './bass_reef.mjs';
const { abs, max, min, sin, cos, sqrt, floor, round, hypot, atan2, log, PI } = Math;

// ───── the whelk, wound as a whelk winds: every whorl is Q times the last, in height and width, from the point it strikes with (z .626) back to the wrist.
// N counts the whorls, 0 at the lip, less than nothing toward the point; F runs from one seam (0) over the shoulder to the next (1), and on (> 1) down the last whorl
const APEX = 0.626, TALL = 0.806, Q = 1.6, R0 = 0.15, H0 = 0.42, MOUTH = 0.35, SHOULDER = 0.3, LQ = log(Q);
let N = 0, F = 0;
const TAPER = [[0, 1], [0.1, 1.045], [0.28, 1.0], [0.5, 0.82], [0.72, 0.52], [0.88, 0.33], [1, 0.23]];
const taper = g => { let i = 1; while (i < TAPER.length - 1 && TAPER[i][0] < g) i++; return lerp(TAPER[i - 1][1], TAPER[i][1], smooth(TAPER[i - 1][0], TAPER[i][0], g)); };
function girth(x, y, z) {
  const s = clamp((APEX - z) / TALL, 0.004, 1.02) * TALL, t = ((((atan2(y - HILT[1], x - HILT[0]) - MOUTH) / TAU) % 1) + 1) % 1, w = log(s / H0) / LQ;
  N = floor(w - t) + t;
  if (N > 0) N -= Math.ceil(N);
  F = w - N;
  if (N + 1 > 0 && F > 1) { // the last whorl: nothing covers it
    const s0 = H0 * Q ** (N + 1);
    return R0 * Q ** N * lerp(1.0, taper(clamp((s - H0 * Q ** (N + SHOULDER)) / (TALL - H0 * Q ** (N + SHOULDER)))), 1);
  }
  const r = R0 * Q ** N;
  if (F < SHOULDER) return lerp((r / Q) * 0.985, r, smooth(0, SHOULDER, F) ** 0.75);
  return N + 1 > 0 ? r * taper(clamp((s - H0 * Q ** (N + SHOULDER)) / (TALL - H0 * Q ** (N + SHOULDER)))) : r * (1 + 0.045 * sin(clamp((F - SHOULDER) / (1 - SHOULDER)) * PI) - 0.035 * smooth(0.9, 1, F));
}
const flare = () => 0.02 * smooth(-0.16, -0.01, N) * smooth(SHOULDER * 0.4, 1, F) + 0.0035 * smooth(0.6, 1, sin(N * TAU * 3.0 + 1)) * smooth(-1.2, -0.7, N); // the lip turns out, and older lips have left their ridges
const OVER = [cos(MOUTH - 0.004), sin(MOUTH - 0.004)], PAST = [cos(MOUTH + 0.004), sin(MOUTH + 0.004)];
const whorls = (x, y, z) => {
  const r = hypot(x - HILT[0], y - HILT[1]), g = girth(x, y, z) + flare(), n = N;
  let d = r - g;
  // at the lip the wall ends, and there is a step down onto the whorl before: how far that is, along the way round
  if (n + 1 < 0.1 && n + 1 >= 0) { const high = girth(HILT[0] + OVER[0] * r, HILT[1] + OVER[1] * r, z) + flare(); if (d > 0) d = min(d, max((n + 1) * TAU * r, r - high)); }
  else if (n > -0.1) { const low = girth(HILT[0] + PAST[0] * r, HILT[1] + PAST[1] * r, z) + flare(); if (r > low) d = max(d, n * TAU * r); }
  return max(d * 0.78, z - APEX, APEX - TALL - z);
};
const LIGHTLY = [0.72, 0.6, 0.43], SHELL = { c: LIGHTLY, rough: 0.55, metal: 0, soft: 0.15, lay: LAY.bone, scl: 15,
  fine(x, y, z) { girth(x, y, z); const f = clamp(F, 0, 2.2), n = N; return 0.0011 * sin(f * 40 + 1.5 * n3(f * 2, n * 3, 2, 180)) * smooth(SHOULDER * 0.8, SHOULDER * 1.2, f) + 0.0011 * (((((n * 34 + 0.5 * n3(f * 3, n * 9, 1, 181)) % 1) + 1) % 1) - 0.5) + 0.0009 * n3(x * 130, y * 130, z * 130, 182) - 0.0016 * smooth(0.07, 0.01, F) ; },
  look(t) {
    const [x, y, z] = t.p; girth(x, y, z);
    const f = F, n = N, g = n3(x * 300, y * 300, z * 300, 183), b = f3(x * 17, y * 17, z * 17, 184), cord = 0.5 + 0.5 * sin(f * 40 + 1.5 * n3(f * 2, n * 3, 2, 180)), grow = (((n * 34 + 0.5 * n3(f * 3, n * 9, 1, 181)) % 1) + 1) % 1, worn = clamp(1.2 * max(0, t.edge) + 0.8 * max(0, t.form) - 0.1 + 0.4 * b);
    // cream, with brown flames that run down each whorl, and every spiral cord a little paler
    const flame = smooth(0.15, 0.55, n3(n * 9 + 0.35 * sin(f * 5), f * 1.2, 1, 185) + 0.25 * b);
    let c = V.lerp([0.68, 0.56, 0.4], [0.36, 0.19, 0.1], 0.85 * flame);
    c = V.lerp(c, [0.82, 0.74, 0.58], 0.28 * cord * smooth(0.2, 0.5, f)); c = V.mul(c, 0.88 + 0.16 * grow);
    // weed in the seams and under the shoulders, on whatever has not been struck clean
    const deep = smooth(0.16, 0.02, f < 1 ? min(f, 1.02 - f) : f - 1.0 + (n + 1 > 0 ? 9 : 0)) + smooth(0.05, 0.5, -t.form), weed = smooth(0.25, 0.75, deep * 0.75 + 0.6 * b + 0.25 * smooth(0.5, 0.15, z)) * smooth(0.52, 0.3, z);
    c = V.lerp(c, V.lerp([0.1, 0.13, 0.045], [0.2, 0.21, 0.08], clamp(0.5 + g)), 0.88 * weed);
    c = V.lerp(c, [0.45, 0.26, 0.28], 0.6 * smooth(0.12, 0.4, n3(x * 21, y * 21, z * 21, 186)) * smooth(0.35, 0.1, z) * (1 - weed));
    c = V.lerp(c, [0.9, 0.85, 0.74], 0.75 * smooth(0.15, 0.6, worn) * (1 - 0.6 * weed));
    // the glaze: the inside of the lip, and what the living animal laid over the old whorl in front of it
    const fresh = n + 1 >= 0 && n + 1 < 0.3 ? smooth(0.2, 0.09, n + 1 + 0.04 * b + 0.12 * smooth(0.16, 0.32, z)) : smooth(-0.022, -0.006, n), pink = V.lerp([0.86, 0.77, 0.64], [0.7, 0.5, 0.37], n + 1 > 0.5 ? 0.2 : smooth(0.11, 0.0, n + 1)); c = V.lerp(c, pink, 0.9 * fresh);
    // chalk white and scored where it has met stone
    const hit = smooth(0.34, 0.5, z + 0.05 * b); c = V.lerp(c, [0.86, 0.81, 0.72], 0.75 * hit * (0.55 + 0.45 * cord));
    const sc = smooth(0.7, 0.9, n3(x * 90 + z * 140, y * 90, z * 16, 187)) * hit; c = V.lerp(c, [0.35, 0.3, 0.27], 0.7 * sc);
    t.c = V.mul(c, (0.94 + 0.13 * g) * lerp(0.42, 1.04, t.ao)); t.rough = lerp(clamp(lerp(0.62, 0.34, max(hit, worn)) + 0.12 * b + 0.2 * weed, 0.2, 0.92), 0.16, 0.9 * fresh);
  } };
const PEARL = { c: [0.84, 0.8, 0.78], rough: 0.17, metal: 0, soft: 0.3, lay: LAY.nacre, scl: 4, fine: (x, y, z) => 0.0007 * n3(x * 90, y * 90, z * 30, 188), look(t) { const [x, y, z] = t.p, b = f3(x * 30, y * 30, z * 30, 189), g = n3(x * 260, y * 260, z * 260, 190); t.c = V.lerp([0.9, 0.86, 0.83], [0.72, 0.55, 0.52], clamp(0.35 + 0.8 * b)); mixc(t, [0.32, 0.26, 0.22], 0.75 * smooth(0.55, 0.85, n3(x * 90 + z * 140, y * 90, z * 16, 187))); mixc(t, [0.2, 0.15, 0.12], 0.8 * smooth(0.0, 0.5, -t.form)); t.c = V.mul(t.c, 0.95 + 0.1 * g); t.rough = 0.16 + 0.15 * max(0, b); } };
const INSIDE = { c: [0.6, 0.36, 0.26], rough: 0.24, metal: 0, soft: 0.4, lay: LAY.ivory, scl: 14, fine: (x, y, z) => 0.0008 * sin(atan2(y - HILT[1], x - HILT[0]) * 60) + 0.0005 * n3(x * 80, y * 80, z * 80, 191), look(t) { const [x, y, z] = t.p, b = f3(x * 26, y * 26, z * 26, 192), r = hypot(x - HILT[0], y - HILT[1]); t.c = V.lerp([0.2, 0.09, 0.065], [0.8, 0.62, 0.47], smooth(0.06, 0.13, r + 0.02 * b)); t.c = V.mul(t.c, lerp(0.35, 1.05, t.ao)); t.rough = 0.16 + 0.12 * b; } };
// spikes stand on the shoulder of the last whorl, and get smaller toward the point; the oldest are stumps
const SPIKES = Array.from({ length: 17 }, (_, i) => { const n = -0.06 - i * 0.112 - 0.012 * hash(i, 1, 1, 193), a = MOUTH + n * TAU, r = R0 * Q ** n, z = APEX - H0 * Q ** (n + SHOULDER * 0.93); return { i, n, a, r, z, long: (i < 9 ? 0.064 : 0.034) * lerp(0.8, 1.15, hash(i, 2, 1, 193)) * (hash(i, 3, 1, 193) < 0.2 && i > 0 ? 0.42 : 1) * Q ** (n * 0.35) }; });
function spike({ i, n, a, r, z, long }) {
  const O = [cos(a), sin(a), 0], D = V.norm([O[0], O[1], 0.42]), S = [-O[1], O[0], 0], base = [HILT[0] + O[0] * (r - 0.014), HILT[1] + O[1] * (r - 0.014), z], w = long * 0.36, blunt = long < 0.03;
  return { nu: 4, nv: 2, vs: [0, 0.45, 1], closed: true, under: 0, sparse: [[0, 2, 4], [0, 2]], seed: i, paint: SHELL, lay: LAY.bone, scl: 6, soft: 0.2, bones: only(13), at: (u, v) => { const q = u * TAU, k = [1.3, 0.72, blunt ? 0.25 : 0.05], j = v < 0.45 ? 0 : 1, R = lerp(k[j], k[j + 1], clamp((v - [0, 0.45][j]) / [0.45, 0.55][j])) * w, c = V.add(V.mad(base, D, v * (long + 0.014)), [0, 0, 0.012 * v * v]); return V.mad(V.mad(c, S, cos(q) * R), V.cross(S, D), sin(q) * R * (sin(q) < 0 ? 0.75 : 1.1)); }, flat: (u, v) => [u * w * 5, v * long], fine: (x, y) => 0.0006 * sin(y * 900) + 0.0006 * n3(x * 90, y * 90, i, 194), last(t, u, v) { const g = n3(u * 30, v * 30, i, 195); t.c = V.lerp(V.lerp([0.5, 0.36, 0.22], [0.93, 0.88, 0.76], smooth(0.2, 0.85, v + 0.15 * g)), [0.14, 0.15, 0.06], 0.7 * smooth(0.35, 0.05, v + 0.2 * g)); t.c = V.mul(t.c, lerp(0.5, 1.05, t.ao)); t.rough = 0.4 + 0.15 * g; } };
}
// ───── the arm: it swells until it fills the mouth of the shell, and laps over the lip in folds, as the whelk's own foot did
const ENTRY = V.norm(V.sub(EL, WR)), MOUTHED = V.mad(WR, ENTRY, 0.088);
const FOOT = over(SWOLLEN(53, p => smooth(0.0075, 0.0005, whorls(...p) + 0.003 * noise(p[0] * 40, p[1] * 40, p[2] * 40, 5))), {
  fine: (x, y, z) => 0.0012 * n3(x * 120, y * 120, z * 120, 176) + 0.0006 * n3(x * 300, y * 300, z * 300, 177),
  look(t) {
    const [x, y, z] = t.p, h = V.dot(V.sub(t.p, WR), ENTRY), g = n3(x * 260, y * 260, z * 260, 178), b = f3(x * 34, y * 34, z * 34, 179), on = smooth(0.17, 0.09, h + 0.03 * b), low = smooth(0.034, 0.012, whorls(x, y, z));
    mixc(t, V.lerp([0.42, 0.38, 0.31], [0.25, 0.235, 0.215], clamp(0.5 + b)), 0.85 * on, 0.3);
    mixc(t, [0.4, 0.3, 0.34], 0.4 * on * smooth(0.0, 0.35, -b), 0.3);
    // specks and blots, close together toward the edge, which itself is pale
    mixc(t, [0.045, 0.045, 0.05], 0.85 * on * smooth(0.17, 0.27, n3(x * 165, y * 165, z * 165, 175) + 0.12 * low - 0.02 + 0.1 * b), 0.28);
    mixc(t, [0.62, 0.55, 0.43], 0.8 * smooth(0.016, 0.006, whorls(x, y, z)) * smooth(-0.1, 0.4, t.form + 0.3), 0.26);
    t.c = V.mul(t.c, lerp(0.55, 1.06, t.ao));
  },
});
function flesh() {
  const S = FOOT, up = V.norm(V.cross(ENTRY, [0, 0, 1])), a = V.lerp(EL, WR, 0.4), list = [
    // wrung like a wet cloth where it goes in
    limb(a, V.mad(WR, ENTRY, 0.03), [[0, 0.029, 0.029], [0.3, 0.034, 0.033], [0.6, 0.044, 0.041], [1, 0.062, 0.054]], { paint: S, side: [0, 0, 1], bone: [[12, 0], [12, 0.45], [13, 0.9]], k: 0.01, bump: (x, y, z) => { const d = V.sub([x, y, z], WR), h = V.dot(d, ENTRY), q = atan2(V.dot(d, up), d[2]); return 0.0042 * sin(q * 6 + h * 34 + 1.5 * noise(x * 20, y * 20, z * 20, 6)) * smooth(0.02, 0.06, h) * smooth(0.3, 0.16, h); }, amp: 0.005 }),
    // a frill of it over the rim
    field([...MOUTHED, 0.16], (x, y, z) => { const d = V.sub([x, y, z], MOUTHED), A = d[2], C = V.dot(d, up), q = atan2(C, A), r = hypot(A / 1.42, C), R = 0.05 + 0.007 * sin(q * 3 + 1) + 0.0055 * sin(q * 9 + 2 * sin(q * 2)), w = whorls(x, y, z), lap = 0.007 * max(0, sin(q * 9 + 2 * sin(q * 2) + 0.9)) * smooth(R - 0.02, R + 0.006, r); return (hypot(max(r - R, 0) * 0.9 + max(R - 0.034 - r, 0), w - 0.0035 - lap) - 0.0095) * 0.6; }, { paint: S, bone: 13, k: 0.016 }),
  ];
  for (const [q, r] of [[0.3, 0.0048], [1.5, 0.004], [2.7, 0.0045], [4.1, 0.0046]]) { const o = V.add(V.mul([0, 0, 1], cos(q)), V.mul(up, sin(q))), w = V.add(V.mul([0, 0, 1], -sin(q)), V.mul(up, cos(q))), at = (t, k, s = 0) => V.mad(V.mad(V.lerp(a, MOUTHED, t), o, k), w, s); list.push(rope([at(0.02, 0.028), at(0.3, 0.0345, 0.006), at(0.6, 0.0425, -0.005), at(0.92, 0.058, 0.004)], [r * 0.6, r, r, r * 0.6], { n: 9, paint: S, bone: [[12, 0], [12, 0.5], [13, 1]], k: 0.004 })); }
  return make(new Group(list), { h: 0.0044, tris: 360, tris2: 90, hue: 0, reach: 0.009, name: 'the arm' });
}
function whelk() {
  const at = [HILT[0], HILT[1], 0.22, 0.47], A = [cos(MOUTH - 0.42), sin(MOUTH - 0.42)], cutAt = (x, y, z) => { const d = [x - HILT[0], y - HILT[1], z], e = V.sub(d, [ENTRY[0] * 0.118, ENTRY[1] * 0.118, -0.005]), rad = e[0] * ENTRY[0] + e[1] * ENTRY[1], tan = -e[0] * ENTRY[1] + e[1] * ENTRY[0]; return (hypot(rad / 0.095, tan / 0.062, e[2] / 0.125) - 1) * 0.06; };
  const jag = (x, y, z) => 0.47 + 0.05 * noise(x * 26, y * 26, z * 12, 12) + 0.02 * noise(x * 80, y * 80, z * 30, 13), G = new Group([
    field(at, (x, y, z) => max(whorls(x, y, z), z - jag(x, y, z)), { paint: SHELL, bone: 13, k: 0.001, stiff: true }),
    field(at, (x, y, z) => max(whorls(x, y, z), jag(x, y, z) - z), { paint: PEARL, bone: 13, k: 0.001, mk: 0.004, stiff: true }),
    cut(field([HILT[0] + ENTRY[0] * 0.118, HILT[1] + ENTRY[1] * 0.118, -0.005, 0.14], cutAt, {}), { paint: INSIDE, k: 0.012, mk: 0.004, bone: 13 }),
  ]);
  return make(G, { h: 0.0058, tris: 760, tris2: 200, hue: 0, reach: 0.011, name: 'the whelk' });
}
// what lives on it, away from where it strikes
const living = () => Array.from({ length: 7 }, (_, i) => { const h = k => hash(i, k, 2, 196), a = [0.12, 5.95, 5.3, 4.6, 3.7, 3.95, 5.0][i], z = [0.1, 0.02, 0.06, -0.02, 0.05, -0.05, 0.12][i], g = girth(HILT[0] + cos(a) * 0.1, HILT[1] + sin(a) * 0.1, z) + flare(); return barnacle([HILT[0] + cos(a) * g, HILT[1] + sin(a) * g, z], V.norm([cos(a), sin(a), 0.15]), lerp(0.011, 0.021, h(1)), 40 + i, { grade: h(1) > 0.6 ? 1 : 0, bones: only(13) }); }).flat();
export const weapon = () => join(whelk(), flesh(), strips([...SPIKES.map(spike), ...living()], { cell: 0.01 }));
export const bones = B;
// the shell and the mouths of the pipes are looked at from near, the heap is a heap
export const fine = p => (p[0] < -0.4 ? 1.2 : p[1] > 1.84 ? 1.12 : 0.92);
export default () => join(weapon(), reef(), pipes());
