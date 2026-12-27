// The skirts of the coat. They are sewn into the waist, lap over each other two fingers wide in front and are cut away from there in a long curve, so as not to get wet; behind they
// hang to the calf in deep pleats from two hip buttons, with a vent between. Wool that has been wet for thirty years does not wave: it stands in few folds, each a hard ridge
// with slack planes on both sides, straight down from where it is held. At the sides somebody has slit them with a knife, for the oars. Lined with silk that was dark red.
import { Group, PI, TAU, V, ball, clamp, fbm, hash, lerp, limb, noise, smooth } from './_s.mjs';
import { join, make } from '../../mesh.mjs';
import { hang, strands, torn } from '../../drape.mjs';
import { over, wool } from '../../matter.mjs';
import { BLACK, SKIRTS, WINE, creased, sheets, tide, weathered } from './frame.mjs';
const { min, max, abs, sin, cos, hypot, floor, sqrt, exp } = Math;

const WAIST = 2.988, LONG = 1.3, OAR = PI / 2;
// the hull the valleys lie on: out over the hips, then slowly wider
const RX = t => 0.126 + 0.036 * smooth(-0.02, 0.15, t) + 0.1 * (t / LONG) ** 0.95, RZ = t => 0.09 + 0.033 * smooth(-0.02, 0.17, t) + 0.095 * (t / LONG) ** 0.9;
const hull = (a, t) => 1 / hypot(sin(a) / RX(t), cos(a) / RZ(t));
// its two front edges by depth, radians from the front: the left laps over the right
const sweep = v => smooth(0.05, 1.12, v) ** 1.1, EL = v => -0.2 + 1.12 * sweep(v), ER = v => TAU + 0.1 - 1.06 * sweep(v);
// the folds: [radians at the waist, at the hem, height at the waist, at the hem, half its width at the waist, at the hem, where it is highest]
const FOLDS = [
  [0.02, 0.1, 0.005, 0.036, 0.024, 0.036], [0.33, 0.42, 0.013, 0.058, 0.02, 0.04], [0.72, 0.84, 0.012, 0.062, 0.021, 0.045], [1.1, 1.18, 0.006, 0.044, 0.024, 0.044],
  [1.96, 1.95, 0.004, 0.042, 0.03, 0.05], [2.27, 2.29, 0.007, 0.05, 0.026, 0.05], [2.6, 2.63, 0.017, 0.062, 0.022, 0.052], [2.93, 2.96, 0.008, 0.044, 0.02, 0.04],
  [3.37, 3.34, 0.007, 0.046, 0.02, 0.042], [3.68, 3.66, 0.017, 0.06, 0.022, 0.055], [4.02, 4.05, 0.007, 0.047, 0.027, 0.05], [4.33, 4.36, 0.004, 0.038, 0.028, 0.046],
  [5.16, 5.08, 0.007, 0.048, 0.024, 0.046], [5.52, 5.44, 0.013, 0.062, 0.02, 0.043], [5.92, 5.84, 0.011, 0.054, 0.02, 0.04], [6.22, 6.18, 0.004, 0.032, 0.026, 0.04],
].map((f, i) => [...f, hash(i, 3, 8, 4) * 9, hash(i, 5, 8, 4), f[3] < 0.05 && f[0] > 1.5 && f[0] < 4.8 ? 0.06 + 0.26 * hash(i, 7, 8, 4) : 0]); // (the lesser ones begin somewhere below the hip, no two at one height)
const fold = (a, t) => {
  const v = clamp(t / LONG), r = hull(a, t);
  let p = 0, q = 0;
  for (const [a0, a1, A0, A1, w0, w1, ph, k, v0] of FOLDS) {
    const grow = smooth(v0 - 0.02, v0 * 0.5 + 0.62, v) ** 0.8, c = lerp(a0, a1, v) + 0.055 * v * sin(t * 4.1 + ph), x = (a - c) * r, w = lerp(w0, w1, v ** 0.7), side = (x > 0) === (k > 0.5) ? 0.68 : 1.22, d = abs(x) / (w * side);
    if (d > 4.5) continue;
    const e = lerp(0.12, 0.26, v), h = lerp(A0, A1, grow) * (0.9 + 0.1 * sin(t * 6 + ph * 2)) * smooth(-0.005, 0.03, t) * exp(-1.35 * (sqrt(d * d + e * e) - e));
    if (h > p) { q = p; p = h; } else if (h > q) q = h;
  }
  return p - q < 0.003 && q > 0 ? p + (0.003 - p + q) ** 2 / 0.012 : p;
};
// across the cloth in metres, folds and all
const FULL = 1.42, wide = (a, t) => (a - PI) * lerp(0.115, 0.255, clamp(t / LONG)) * FULL;
const angle = (u, v) => lerp(EL(v), ER(v), u);
// how low it hangs: to the knee in front, to the calf behind
const foot = a => lerp(0.97, LONG, smooth(0.75, 2.5, a > PI ? TAU - a : a));
const rags = torn(LONG, { long: 0.3, wide: 0.12, gap: 0.02, holes: 3.2, size: 0.013, seed: 12, w: 1.9 });
const gone = (u, v, s, t) => {
  const a = angle(u, v), r = hull(a, t), slit = c => (t > 0.165 ? (0.047 + 0.035 * smooth(0.2, 1.1, t)) * sqrt(clamp((t - 0.165) / 0.05)) * (1 - 0.25 * smooth(0.1, 0.5, noise(t * 9, c, 1, 6))) - abs(a - c) * r : -1);
  const vent = t > 0.4 ? 0.003 + 0.026 * smooth(0.45, 1.2, t) - abs(a - PI - 0.03) * r : -1;
  return max(slit(OAR), slit(TAU - OAR), vent, rags(u, v, s, t + LONG - foot(a)));
};
const under = new Group([limb([0, 3.02, -0.002], [0, 1.62, -0.012], [[0, 0.1, 0.07], [0.1, 0.12, 0.09], [1, 0.2, 0.18]], { k: 0.01, bone: 1 })]);
export const settle = () => hang({
  name: 'skirts', body: under, cloth: 'wool', stuff: { bend: 0.03, thick: 0.0046 }, fine: 0.0115, levels: 1, steps: [0, 0, 0], grow: 0, seed: 6,
  pieces: [{
    name: 'skirts', nu: 156, nv: 104, hem: 1, raw: ['bottom'], gone,
    flat: (u, v) => [wide(angle(u, v), v * LONG), v * LONG],
    at: (u, v) => {
      const a = angle(u, v), t = v * LONG, r0 = hull(a, t), e = min(a - EL(v), ER(v) - a) * r0;
      // the left one lies over the right; further down both edges stand off and turn out, so that the silk is seen
      const lap = a < 1 ? 0.007 * smooth(0.5, 0.1, a) : 0, curl = 0.03 * smooth(0.05, 0, e) ** 1.6 * smooth(0.2, 0.75, v);
      const r = r0 + fold(a, t) + lap + curl + 0.004 * noise(a * 3.1, t * 5, 2, 7) * smooth(0, 0.2, t);
      return [sin(a) * r, WAIST - 0.978 * t + 0.004 * sin(a * 5), cos(a) * r - 0.003 - 0.012 * v];
    },
  }],
});
const bones = strands(SKIRTS, { root: 1, hold: 0.09 });
export const dressed = g => g.mesh({
  tris: 2520, tris2: 482, edge: 0.17, c: BLACK, rough: 0.95, lay: 5, scl: 13, thick: 0.0062, lining: { c: WINE, rough: 0.62, lay: 5, sky: 0.5 }, hem: 0.017, wear: 0.15, damp: 0.25, slub: 0.5, dirt: { c: [0.15, 0.15, 0.1], top: 0.36, amount: 0.45 }, salt: false, stitch: { c: [0.3, 0.27, 0.23] }, fray: { every: 0.085, long: 0.05, wide: 0.0026, c: [0.125, 0.12, 0.12] }, bones,
  art: [(k, px) => (k.inside ? null : { h: 0.0016 * noise(k.s * 26, k.t * 9, 3, 84) + 0.0011 * noise(k.s * 60, k.t * 34, 4, 85) })],
  look(t, k) {
    const y = k.p[1], low = smooth(2.12, 1.72, y + 0.07 * noise(k.p[0] * 7, 1, k.p[2] * 7, 5));
    if (k.inside) {
      // watered silk, rotted along the folds: here and there only the threads are left
      const m = fbm(k.s * 9, k.t * 5, 3, 3, 8), q = noise(k.s * 14, k.t * 70, 4, 9);
      t.c = V.mul(V.lerp(WINE, [0.13, 0.05, 0.05], clamp(0.35 + 1.2 * m)), (0.85 + 0.35 * q) * lerp(1, 0.55, low)); t.rough = 0.62 + 0.2 * m;
      tide(t, k.p, 0.35); return;
    }
    weathered(t, k, 0.4 * smooth(2.8, 2.98, y), low);
    const a = angle(k.u, k.v), r = hull(a, k.t); creased(t, (x, y) => fold(a + x / r, y), 0, k.t, 0.5, 0.6, 0.015);
    tide(t, k.p, 0.8);
  },
});
// flaps over pockets he has nothing to put in: three points below, edged with braid of the same black, the left one turned up at its corner
function flaps(g) {
  const CLOTH_ = { c: [0.19, 0.182, 0.182], rough: 0.94, lay: 5, scl: 13, fine: (x, y) => 0.0008 * noise(x * 50, y * 50, 1, 4) }, q = g.C.grids[0].p.name, L = [];
  for (const [u0, s] of [[0.172, 1], [0.832, -1]]) {
    const n = 4, half = 0.052, C = [0, -0.01], rows = [0.03, 0.058, 0.09], R = rows.map(v => Array.from({ length: 2 * n + 1 }, (_, i) => { const p = g.at(q, u0 + (i / n - 1) * half, v).p; return hypot(p[0] - C[0], p[2] - C[1]); }));
    const turnOf = u => { const p = g.at(q, u, rows[1]).p; return Math.atan2(p[0] - C[0], p[2] - C[1]); }, E = [turnOf(u0 - half), turnOf(u0 + half)], Y = [rows[0], rows[2]].map(v => (g.at(q, u0 - half / 2, v).p[1] + g.at(q, u0 + half / 2, v).p[1]) / 2);
    const top = R.map((r, j) => r.map((_, i) => max(...r.map((x, k) => x - 0.0035 * (k - i) ** 2), ...(j ? [R[j - 1][i]] : [])))), P = (u, v) => { const x = u * 2 * n, i = min(2 * n - 1, floor(x)), f = x - i, w = v * 2, j = min(1, floor(w)), e = w - j, a = lerp(E[0], E[1], u), r = lerp(lerp(top[j][i], top[j][i + 1], f), lerp(top[j + 1][i], top[j + 1][i + 1], f), e); return [a, r, lerp(Y[0], Y[1], v)]; };
    const A0 = P(0, 0.5), A1 = P(1, 0.5), W2 = abs(A1[0] - A0[0]) * A0[1];
    L.push({ nu: 4, nv: 2, under: 2, turn: false, sparse: [[0, 2, 4], [0, 2]], seed: s + 2, paint: CLOTH_, bones: p => bones(p, 0, 0, q, 0), flat: (u, v) => [(u - 0.5) * W2, v * 0.08],
      at: (u, v) => { const [a, r, y] = P(u, v), x = u * 2 - 1, out = r + 0.0055 + 0.005 * v + (s > 0 ? 0.018 * smooth(0.4, 1, x) * v * v : 0), point = v > 0.99 ? 0.009 * (abs(x) < 0.1 ? 1 : abs(x) > 0.9 ? 0.4 : 0) : 0; return [C[0] + sin(a) * out, y - point + 0.004 * x * s, C[1] + cos(a) * out]; },
      last(t, u, v) { const d = min((1 - abs(u * 2 - 1)) * W2 * 0.5, (1 - v) * 0.075); t.c = V.mul(t.c, lerp(0.6, 1.05, t.ao)); t.c = V.lerp(t.c, [0.42, 0.385, 0.335], smooth(0.0045, 0, d) * 0.65); if (abs(d - 0.0085) < 0.0012) t.c = V.lerp(t.c, [0.36, 0.335, 0.3], ((u * 50 + v * 20) % 1) < 0.6 ? 0.8 : 0); if (hypot((u - 0.5) * W2, (v - 0.68) * 0.075) < 0.0085) t.c = [0.09, 0.085, 0.09]; } });
  }
  return sheets(L, { contact: true });
}
// the two buttons behind, from which the pleats hang
const hips = g => { const S = []; for (const a of [2.6, TAU - 2.6]) { const v = 0.006, u = (a - EL(v)) / (ER(v) - EL(v)), q = g.at('skirts', u, v), n = V.norm([sin(a), 0.15, cos(a)]); S.push(ball(V.mad(q.p, n, 0.0065), [0.0125, 0.0062, 0.0125], { to: n, paint: over(wool({ c: [0.27, 0.25, 0.235], worn: 0.9, seed: 95 }), {}), bone: 1, k: 0.0006, stiff: true })); } return make(new Group(S, { k: 0.0006 }), { h: 0.0025, tris: 72, tris2: 16, hue: 0, melt: 0, name: 'hip buttons' }); };
export default () => { const g = settle(); return join(dressed(g), flaps(g), hips(g)); };
