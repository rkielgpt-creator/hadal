// Her skirt, which is more patch than skirt, and the apron: cut out of the canvas mark of her own tower when the tower went. Red lead, point up, a white bar.
// In line with her sister's cape it is the one mark there was to steer by
import { join } from '../../mesh.mjs';
import { CHALK, LAY, LEAD, clamp, hangs, hash, lerp, noise, skirts, smooth } from './_rig.mjs';
import { dressed } from './vesper_body.mjs';
import { WORKS } from './vesper_chains.mjs';
const { abs, max, min, sin, cos, hypot } = Math;

// ───── patches: whatever wool came to hand. [across, down, half its width, half its height, askew, colour, stripes]
const PATCH = [[0.43, 0.5, 0.075, 0.09, 0.1, [0.3, 0.2, 0.075], 0], [-0.47, 0.37, 0.085, 0.075, -0.08, [0.1, 0.135, 0.17], 1], [0.68, 0.66, 0.1, 0.075, 0.05, [0.12, 0.13, 0.095], 0], [-0.76, 0.6, 0.08, 0.1, 0.14, [0.27, 0.09, 0.055], 0], [-0.44, 0.67, 0.07, 0.07, 0.02, [0.33, 0.27, 0.18], 2], [0.56, 0.27, 0.06, 0.07, -0.12, [0.17, 0.085, 0.09], 1], [-0.62, 0.18, 0.07, 0.055, 0.07, [0.24, 0.2, 0.14], 0], [0.81, 0.36, 0.065, 0.1, -0.04, [0.09, 0.12, 0.15], 2], [0.3, 0.72, 0.075, 0.06, -0.06, [0.2, 0.1, 0.06], 0]];
const patched = k => {
  if (k.inside) return null;
  let best = null;
  for (let i = 0; i < PATCH.length; i++) {
    const [a, b, w, h, r, c, kind] = PATCH[i], x = (k.s - a) * cos(r) + (k.t - b) * sin(r), y = (k.t - b) * cos(r) - (k.s - a) * sin(r), e = 0.0035 * noise(x * 40, y * 40, i, 3), d = max(abs(x) - w, abs(y) - h) + e;
    if (d < 0.008 && (!best || d < best.d)) best = { d, x, y, c, kind, i, along: abs(x) - w > abs(y) - h ? y : x };
  }
  return best;
};
const sewn = (k, px, high) => {
  const b = patched(k);
  if (!b) return { a: 0 };
  // it lies on top, a little puckered, and the stitches run over its edge
  const on = smooth(0.0015, -0.0015, b.d), q = b.along / 0.0135, f = q - Math.floor(q), st = smooth(0.1, 0.2, f) * smooth(0.52, 0.4, f) * smooth(-0.0125, -0.0105, b.d) * smooth(0.0065, 0.0045, b.d);
  if (high) return { h: 0.0017 * on + 0.0009 * on * noise(b.along * 90, b.d * 60, b.i, 4) * smooth(-0.03, 0, b.d) + 0.0011 * st - 0.0008 * smooth(0.002, 0, abs(b.d)) };
  const line = b.kind === 1 ? smooth(0.5, 0.75, sin(b.x * 420)) * 0.5 : b.kind === 2 ? max(smooth(0.8, 0.95, sin(b.x * 260)), smooth(0.8, 0.95, sin(b.y * 260))) * 0.55 : 0, n = noise(b.x * 60, b.y * 60, b.i, 7);
  const c = b.c.map(v => v * (1 - line) * (1 + 0.25 * n) * (0.75 + 0.25 * smooth(0, -0.012, b.d)));
  return { a: max(on, st), c: c.map((v, i) => lerp(v, [0.52, 0.46, 0.34][i], st)) };
};
// a plaid, from when it was new: broad bars of green gone black, and thin ones that were yellow
const plaid = k => {
  if (k.inside) return { a: 0 };
  const f = (v, w) => abs((((v / 0.098) % 1) + 1) % 1 - 0.5) * 0.098 - w, x = f(k.s, 0.0185), y = f(k.t, 0.0185), bar = 0.5 * smooth(0.0015, -0.0015, x) + 0.5 * smooth(0.0015, -0.0015, y), thin = max(smooth(0.0022, 0.0012, abs(x - 0.0155)), smooth(0.0022, 0.0012, abs(y - 0.0155))), n = 0.7 + 0.3 * noise(k.s * 90, k.t * 90, 2, 3);
  return { a: clamp(bar * 0.8 + thin * 0.5) * n, c: thin > bar ? [0.27, 0.19, 0.08] : [0.05, 0.068, 0.05] };
};
// tucks to let down, for somebody who was going to grow
const tucks = k => {
  let h = 0;
  for (const t of [0.555, 0.61]) h += 0.0032 * smooth(0, 0.004, k.t - t) * smooth(0.02, 0.012, k.t - t);
  return { h: k.inside ? 0 : h };
};
// ───── the mark
const mark = k => {
  if (k.inside) return { a: 0 };
  const x = k.s - 0.01, y = k.t - 0.135, top = 0.055, foot = 0.485, w = 0.235 * clamp((y - top) / (foot - top)), d = min(w - abs(x), foot - y, y - top), n = noise(x * 34, y * 34, 5, 3) * 0.6 + noise(x * 90, y * 90, 2, 4) * 0.4, bar = smooth(0.031, 0.027, abs(y - 0.315)), crease = clamp(abs(k.form || 0) * 0.8);
  const gone = smooth(0.12, 0.42, n + 0.34 * noise(x * 11, y * 11, 8, 6) + crease * 0.4 + 0.25 * smooth(0.4, 0.6, y) - 0.06);
  return { a: smooth(0.001, 0.005, d + n * 0.004) * (1 - gone * 0.9), c: [0, 1, 2].map(i => lerp(LEAD[i] * 0.92, CHALK[i], bar) * (1 + 0.2 * n)), rough: 0.62, h: 0.0004 };
};
// canvas is joined from narrow cloths; and this one has been wiped on, for years, by hands with oil on them
const canvas = (k, px, high) => {
  const q = (((k.s + 0.2) / 0.31) % 1 + 1) % 1 * 0.31, d = min(q, 0.31 - q), line = smooth(0.0022, 0.0008, abs(d - 0.007)) * (abs(((k.t * 120) % 1) - 0.5) < 0.32 ? 1 : 0);
  if (high) return { h: 0.0012 * smooth(0.0095, 0.0075, d) - 0.0007 * line };
  const o = smooth(0.62, 0.1, hypot((k.s - 0.16) * 3.2, (k.t - 0.34) * 2.4) + 0.4 * noise(k.s * 14, k.t * 14, 3, 5)) + 0.8 * smooth(0.5, 0.05, hypot((k.s + 0.17) * 3.6, (k.t - 0.43) * 2.6) + 0.4 * noise(k.s * 14, k.t * 14, 7, 5));
  return { a: max(clamp(o) * 0.62, line * 0.5, 0.35 * smooth(0.003, 0, d)), c: [0.13, 0.095, 0.055], rough: 0.6 };
};
export default () => {
  const { sk, apron: a, j } = dressed();
  return join(
    sk.mesh({
      tris: 3300, tris2: 640, edge: 0.11, under: [a, j], bones: hangs(sk, skirts(WORKS.length), { belt: 1.12, over: 0.12 }), c: [0.205, 0.125, 0.082], rough: 0.97, lay: LAY.cloth, scl: 9, slub: 1.6, hem: 0.024, stitch: { c: [0.4, 0.34, 0.25] }, wear: 0.55, damp: 0.35, dirt: { c: [0.05, 0.052, 0.03], top: 0.3, amount: 0.85 }, salt: { c: CHALK, at: [0.2, 0.31], amount: 0.6 }, art: [plaid, tucks, sewn], fray: { every: 0.05, long: 0.05 },
      lining: { c: [0.07, 0.055, 0.045], rough: 0.95 },
    }),
    a.mesh({
      tris: 1400, tris2: 340, edge: 0.11, under: [j], bones: hangs(a, skirts(WORKS.length), { belt: 1.12, over: 0.1 }), c: [0.46, 0.41, 0.31], rough: 0.88, lay: LAY.cloth, scl: 9, hem: 0.02, stitch: { c: [0.3, 0.24, 0.16] }, wear: 0.7, damp: 0.75, dirt: { c: [0.09, 0.085, 0.05], top: 0.34, amount: 0.8 }, salt: { c: CHALK, at: [0.12], amount: 0.5 }, art: [mark, canvas], fray: { every: 0.05, long: 0.05 },
      lining: { c: [0.3, 0.27, 0.2], rough: 0.95 },
    }),
  );
};
