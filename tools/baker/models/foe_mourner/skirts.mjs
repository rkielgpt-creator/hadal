// The skirts of the coat, sewn into the waist in deep pipes: cut away in front so as not to get wet, long behind, split up the back as a riding coat is, and torn along the hem
// into tongues. They hang over a cone nobody sees, which stands for the water that holds them off the legs, and swing on six chains of four bones.
import { Group, PI, TAU, V, clamp, hash, lerp, limb, noise, smooth } from './_s.mjs';
import { join } from '../../mesh.mjs';
import { skirt, strands, torn } from '../../drape.mjs';
import { strips } from '../../strips.mjs';
import { wool } from '../../matter.mjs';
import { BLACK, PLUM, SKIRTS, creased, tide, weathered, worn } from './frame.mjs';
const { min, max, abs, sin, cos, hypot, floor } = Math;

const WAIST = 2.99, LONG = 1.27, OPEN = 0.3, W = [0.112, 0.082], FULL = 1.36, FLARE = 2.3;
const girth = (() => { let s = 0; for (let i = 0; i < 200; i++) { const a = lerp(OPEN, TAU - OPEN, i / 200), b = lerp(OPEN, TAU - OPEN, (i + 1) / 200), p = q => { const r = hypot(sin(q) * W[0], cos(q) * W[1]); return [sin(q) * r, cos(q) * r]; }, [x, y] = p(a), [X, Y] = p(b); s += hypot(X - x, Y - y); } return s; })(), CLOTH = girth * FULL;
const rags = torn(LONG, { long: 0.36, wide: 0.115, gap: 0.021, holes: 4, size: 0.013, seed: 12, w: CLOTH * FLARE });
// how far the front edge has been cut back, by height; and the vent behind
const back = t => 0.012 + 0.36 * smooth(0.04, 1.0, t) ** 1.2;
const gone = (u, v, s, t) => {
  const half = (CLOTH * lerp(1, FLARE, v)) / 2, e = half - abs(s), vent = (0.004 + 0.03 * smooth(0.5, 1.2, t)) * smooth(0.36, 0.42, t);
  // and the two corners at the waist, which would stand up in front of the coat
  return max(back(t) * (s > 0 ? 1 : 0.9) - e, min(0.052 - t, 0.07 - e), t > 0.36 ? vent - abs(s - 0.012) : -1, rags(u, v, s, t));
};
const under = new Group([limb([0, 3.02, -0.002], [0, 1.62, -0.012], [[0, 0.11, 0.08], [0.1, 0.134, 0.102], [0.35, 0.2, 0.162], [1, 0.272, 0.232]], { k: 0.01, bone: 1 })]);
export const settle = (o = {}) => skirt({
  name: 'skirts', body: under, at: [0, WAIST, -0.002], radius: W, from: OPEN, to: TAU - OPEN, long: LONG, full: FULL, flare: FLARE, pipes: 11, uneven: 0.9, slope: 0.13, cloth: 'wool', stuff: { bend: 0.019, thick: 0.0036, skew: 9 }, fine: 0.0145, seed: 6, gap: 0.003, gone, raw: true, ...o,
});
// the pipes: each a long crest from the waist down, narrow where it is sewn in, wide and lazy at the hem; two of them run into one, one dies out at the thigh
const PIPES = Array.from({ length: 15 }, (_, i) => { const h = k => hash(i, k, 21, 6), c = (i + 0.5 + 0.35 * (h(1) - 0.5)) / 15 - 0.5; return { c, lean: 0.05 * (h(2) - 0.5), w: 0.8 + 0.5 * h(3), A: 0.7 + 0.6 * h(4), end: h(5) < 0.2 ? 0.75 : 9, k: h(6) * 9 }; });
export const pipes = (s, t) => {
  const v = clamp(t / LONG), wide = CLOTH * lerp(1, FLARE, v);
  let up = 0;
  for (const p of PIPES) {
    const x = s - (p.c + p.lean * v) * wide - 0.012 * v * sin(t * 5.5 + p.k), w = lerp(0.017, 0.043, v ** 0.8) * p.w, z = x / w;
    if (abs(z) > 2.4) continue;
    up += p.A * lerp(0.012, 0.036, smooth(0, 0.65, v)) * (0.82 + 0.18 * sin(t * 7 + p.k * 3)) * smooth(p.end + 0.2, p.end - 0.2, t) * Math.exp(-z * z * 1.5);
  }
  return up - 0.0085 - 0.012 * v;
};
const bones = strands(SKIRTS, { root: 1, hold: 0.09 });
export const dressed = g => g.mesh({
  tris: 3230, tris2: 584, edge: 0.17, c: BLACK, rough: 0.9, lay: 5, scl: 13, thick: 0.0044, lining: { c: PLUM, rough: 0.5, lay: 5 }, hem: 0.016, wear: 0.6, damp: 0.7, slub: 0.5, dirt: { c: [0.15, 0.15, 0.1], top: 0.42, amount: 0.5 }, salt: false, stitch: { c: [0.3, 0.27, 0.23] }, fray: { every: 0.07, long: 0.045, wide: 0.0026, c: [0.2, 0.19, 0.18] }, bones,
  look(t, k) {
    const y = k.p[1], low = smooth(2.06, 1.72, y + 0.05 * noise(k.p[0] * 7, 1, k.p[2] * 7, 5));
    if (k.inside) { t.c = V.mul(t.c, lerp(1.05, 0.55, low)); tide(t, k.p, 0.45); return; }
    creased(t, 0.5 * pipes(k.s, k.t));
    weathered(t, k, 0.35 * smooth(2.8, 2.98, y), low);
    tide(t, k.p, 1);
  },
});
// flaps over pockets he has nothing to put in: three points below, edged with braid of the same black, the left one turned up at its corner
function flaps(g) {
  const CLOTH_ = { c: [0.19, 0.182, 0.182], rough: 0.7, lay: 5, scl: 13, fine: (x, y) => 0.0006 * noise(x * 50, y * 50, 1, 4) }, q = g.C.grids[0].p.name, L = [];
  for (const [u0, s] of [[0.155, 1], [0.845, -1]]) {
    const n = 4, half = 0.055, C = [0, -0.01], rows = [0.034, 0.064, 0.098], R = rows.map(v => Array.from({ length: 2 * n + 1 }, (_, i) => { const p = g.at(q, u0 + (i / n - 1) * half, v).p; return hypot(p[0] - C[0], p[2] - C[1]); }));
    const turnOf = u => { const p = g.at(q, u, rows[1]).p; return Math.atan2(p[0] - C[0], p[2] - C[1]); }, E = [turnOf(u0 - half), turnOf(u0 + half)], Y = [rows[0], rows[2]].map(v => (g.at(q, u0 - half / 2, v).p[1] + g.at(q, u0 + half / 2, v).p[1]) / 2);
    const hull = R.map((r, j) => r.map((_, i) => max(...r.map((x, k) => x - 0.0035 * (k - i) ** 2), ...(j ? [R[j - 1][i]] : [])))), P = (u, v) => { const x = u * 2 * n, i = min(2 * n - 1, floor(x)), f = x - i, w = v * 2, j = min(1, floor(w)), e = w - j, a = lerp(E[0], E[1], u), r = lerp(lerp(hull[j][i], hull[j][i + 1], f), lerp(hull[j + 1][i], hull[j + 1][i + 1], f), e); return [a, r, lerp(Y[0], Y[1], v)]; };
    const A0 = P(0, 0.5), A1 = P(1, 0.5), W2 = abs(A1[0] - A0[0]) * A0[1];
    L.push({ nu: 4, nv: 2, under: 2, turn: false, sparse: [[0, 2, 4], [0, 2]], seed: s + 2, paint: CLOTH_, bones: p => bones(p, 0, 0, q, 0), flat: (u, v) => [(u - 0.5) * W2, v * 0.08],
      at: (u, v) => { const [a, r, y] = P(u, v), x = u * 2 - 1, out = r + 0.0055 + 0.005 * v + (s > 0 ? 0.018 * smooth(0.4, 1, x) * v * v : 0), point = v > 0.99 ? 0.009 * (abs(x) < 0.1 ? 1 : abs(x) > 0.9 ? 0.4 : 0) : 0; return [C[0] + Math.sin(a) * out, y - point + 0.004 * x * s, C[1] + Math.cos(a) * out]; },
      last(t, u, v) { const d = min((1 - abs(u * 2 - 1)) * W2 * 0.5, (1 - v) * 0.075); t.c = V.mul(t.c, lerp(0.6, 1.05, t.ao)); t.c = V.lerp(t.c, [0.42, 0.385, 0.335], smooth(0.0045, 0, d) * 0.75); if (abs(d - 0.0085) < 0.0012) t.c = V.lerp(t.c, [0.36, 0.335, 0.3], ((u * 50 + v * 20) % 1) < 0.6 ? 0.8 : 0); if (hypot((u - 0.5) * W2, (v - 0.68) * 0.075) < 0.0085) t.c = [0.09, 0.085, 0.09]; } });
  }
  return strips(L, { contact: true });
}
export default () => { const g = worn(settle(), (piece, s, t) => pipes(s, t) * smooth(0.02, 0.11, t) - 0.017 * smooth(0.085, 0.045, t) * smooth(0.17, 0.07, (CLOTH * lerp(1, FLARE, t / LONG)) / 2 - abs(s)) + 0.0016 * noise(s * 17, t * 17, 3, 84)); return join(dressed(g), flaps(g)); };
