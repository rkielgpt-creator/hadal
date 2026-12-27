// Her mouth: the shapes that both jaws are cut from, and what they are made of
import { D, JAW, LAY, LIP, N, PI, REACH, TAU, V, abs, clamp, cos, fbm, field, hash, hypot, lerp, max, min, mixIn, noise, over, ridge, sin, smooth, sqrt } from './_rig.mjs';
const Z0 = -0.13;
// where a point stands under a lip: round it, how far out (1 is the lip), and how high the lip is there
const polar = (L, x, z) => {
  const a = Math.atan2(x, z - Z0), l = L(clamp(a, -REACH - 0.5, REACH + 0.5)), r = hypot(l[0], l[2] - Z0);
  return [a, hypot(x, z - Z0) / r, l[1], r];
};
// ───── cloth that has been wet for twenty years: crape, crimped across, which held its black when nothing else did
const crimp = (x, y, z) => 0.0009 * noise(x * 150, y * 210, z * 150, 3) + 0.0011 * noise(x * 62, y * 120, z * 62, 5);
export const BLACK = [0.058, 0.054, 0.066], RUST = [0.12, 0.082, 0.06], GREYED = [0.2, 0.196, 0.205];
export const CRAPE = (o = {}) => ({
  c: o.c || BLACK, rough: 0.62, soft: 0.12, lay: LAY.cloth, scl: 13,
  fine: o.plain ? undefined : crimp,
  look(t, x, y, z) {
    const n = noise(x * 13, y * 9, z * 13, 11), m = noise(x * 48, y * 40, z * 48, 12), up = clamp(t.form * 0.8 + t.edge * 0.35), low = clamp(-t.form * 0.8 + (1 - (t.ao === undefined ? 1 : t.ao)) * 0.7);
    // black that has gone brown where it was worn, grey where salt has dried in it, and is wet in its folds
    mixIn(t, RUST, 0.45 * smooth(0.0, 0.5, n) * (1 - low), 0.72);
    mixIn(t, GREYED, clamp(up * 0.62 + 0.18 * smooth(0.15, 0.6, m)) * 0.75, 0.6);
    mixIn(t, [0.02, 0.02, 0.026], low * 0.8, 0.34);
    if (o.look) o.look(t, x, y, z);
  },
});
// the skin of a thing that has never been in any light but its own: black, slimed, with pale scars in it
export const HIDE = (o = {}) => ({
  c: [0.088, 0.078, 0.096], rough: 0.36, soft: 0.45, lay: LAY.slime, scl: 7,
  fine: (x, y, z) => 0.0012 * noise(x * 70, y * 70, z * 70, 7) + 0.0016 * smooth(0.25, 0.6, noise(x * 38, y * 38, z * 38, 8)) + 0.0004 * noise(x * 210, y * 210, z * 210, 9),
  look(t, x, y, z) {
    const n = noise(x * 9, y * 9, z * 9, 21), m = noise(x * 31, y * 31, z * 31, 22), low = clamp(-t.form * 0.8 + (1 - (t.ao === undefined ? 1 : t.ao)) * 0.6), pit = smooth(0.35, 0.6, noise(x * 52, y * 52, z * 52, 24));
    mixIn(t, [0.19, 0.13, 0.15], 0.55 * smooth(0.05, 0.5, n));
    mixIn(t, [0.36, 0.33, 0.33], 0.4 * pit * smooth(0, 0.4, m), 0.3);
    mixIn(t, [0.03, 0.022, 0.034], low * 0.75, 0.24);
    if (o.look) o.look(t, x, y, z);
  },
});
export const GUM = (o = {}) => ({
  c: o.c || [0.235, 0.085, 0.098], rough: 0.2, soft: 0.85, lay: LAY.flesh, scl: 6,
  fine: (x, y, z) => 0.0011 * ridge(x * 26, y * 26, z * 26, 2, 4) + 0.0005 * noise(x * 120, y * 120, z * 120, 6),
  look(t, x, y, z) {
    const n = noise(x * 22, y * 22, z * 22, 31), v = smooth(0.09, 0, abs(noise(x * 26, y * 26, z * 26, 33) + 0.3 * noise(x * 70, y * 70, z * 70, 34))), low = clamp(-t.form * 0.7 - t.edge * 0.3 + (1 - (t.ao === undefined ? 1 : t.ao)) * 0.75);
    mixIn(t, [0.5, 0.29, 0.28], clamp(t.form * 0.6 + t.edge * 0.4) * 0.5, 0.16);
    mixIn(t, [0.15, 0.045, 0.1], 0.55 * v);
    mixIn(t, [0.4, 0.22, 0.2], 0.3 * smooth(0.1, 0.5, n));
    mixIn(t, [0.05, 0.014, 0.026], low * 0.9, 0.2);
    if (o.look) o.look(t, x, y, z);
  },
});

// ───── the upper jaw: what lies over it is cloth, gathered into the waist; what lies under it is a palate
const WAIST = 0.95, HOLD = 0.115;
// how high the apron stands at a point, and how high the roof of the mouth is
const pleat = (a, q) => {
  // knife-edged where they are gathered, and rounder as they fall. No two as wide as each other
  const u = a * 7.6 + 0.55 * noise(a * 3.1, 2, 1, 41) + 0.18 * sin(q * 5 + a * 3), f = u - Math.floor(u), i = Math.floor(u), w = 0.7 + 0.6 * hash(i, 4, 1, 7);
  return (smooth(0, 0.62, f) * smooth(1, 0.66, f) - 0.45) * w * smooth(0.12, 0.6, q) * lerp(1, 0.72, smooth(0.75, 1, q));
};
export const apronTop = (x, z, bump = 0.004) => {
  const [a, q, y] = polar(LIP, x, z), k = clamp((q - 0.17) / 0.83), front = 0.5 + 0.5 * cos(a), f = (1 - k) ** lerp(1.9, 1.55, front);
  return y + 0.034 + (WAIST + 0.03 - y - 0.034) * f + 0.05 * smooth(0.25, 0.65, k) * smooth(1, 0.7, k) * front + bump * pleat(a, q);
};
export const roof = (x, z) => {
  const [a, q, y] = polar(LIP, x, z);
  return y - 0.012 + 0.135 * (1 - min(1, q) ** 2.6) * (0.55 + 0.45 * smooth(-0.32, 0.1, z)) + 0.0065 * cos((z + 0.35 * x * x) * 95) * smooth(0.9, 0.7, q) * smooth(0.0, 0.03, abs(x)) + 0.007 * smooth(0.02, 0.004, abs(x)) - 0 * a;
};
// side: 1 what lies over it, -1 what lies under it, so that each can be made of its own stuff
// sink: how far below the cloth the flesh has shrunk since it was laid there
export const upper = (paint, side, extra = {}, sink = 0) => field([0, 0.8, 0.02, 0.74], (x, y, z) => {
  const [a, q, , r] = polar(LIP, x, z), T = apronTop(x, z) - sink * smooth(1.02, 0.94, q), R = roof(x, z), mid = lerp(R, T, 0.45), top = (y - (side > 0 ? T : mid)) * 0.6, under = ((side > 0 ? mid : R) - y) * 0.8;
  return max(top, under, (q - 1.0) * r * 0.9, (abs(a) - REACH) * max(0.05, q * r) * 0.9);
}, { paint, ...extra }, (x, y, z) => clamp((polar(LIP, x, z)[1] - 0.16) / 0.84));

// ───── the lower jaw: a bowl, as deep as a lap, and pleated beneath as a whale is, because it has to open
export const BOTTOM = 0.285;
const bowl = (x, y, z, inn) => {
  const [a, q, h, r] = polar(JAW, x, z), foot = BOTTOM + (inn ? 0.085 : 0) + 0.03 * smooth(0.1, -0.25, z), d = clamp((h - y) / (h - foot + 1e-6), -0.4, 1.4), R = inn ? 0.93 : 1.035 + 0.02 * smooth(0.0, 0.35, d) * smooth(0.7, 0.35, d), w = d < 0 ? R : R * (1 - clamp(d) ** 2.7) ** 0.42;
  return [q - w, r, d, h, a];
};
// which way round the belly a point lies, for the pleats: they run back from the chin side by side
const round = (x, y) => Math.atan2(x, 0.56 - y);
export const pleats = (x, y, z) => {
  // some of them fork, none is as wide as the next. 1 in the groove, 0 on the ridge
  const b = round(x, y), u = b * 5.4 + 0.5 * noise(b * 2.3, 3, 1, 45) + 0.16 * noise(z * 4, x * 3, 1, 44) + 0.5 * smooth(0.18, 0.32, z + 0.12 * noise(b * 6, 1, 1, 46)) * smooth(0.0, 0.5, noise(b * 3.1, 7, 2, 47)), f = abs((((u % 1) + 1) % 1) - 0.5) * 2;
  return f;
};
export const lower = (paint, side, extra = {}) => field([0, 0.46, 0.02, 0.72], (x, y, z) => {
  const [o, r, d, h, a] = bowl(x, y, z, false), foot = BOTTOM + 0.03 * smooth(0.1, -0.25, z), groove = 0.016 * smooth(0.45, 1, pleats(x, y, z)) * smooth(0.12, 0.4, d + 0.08 * noise(x * 9, z * 9, 2, 48));
  const out = max(o * r * 0.75, (foot - y) * 0.9) + groove, inn = max(bowl(x, y, z, true)[0] * r, foot + 0.085 - y) * 0.8, both = max((y - h) * 0.9, (abs(a) - REACH) * 0.5);
  return side > 0 ? max(out, 0.012 - inn, both) : max(out + 0.034, -inn, both);
}, { paint, ...extra }, (x, y, z) => clamp(polar(JAW, x, z)[1]));
export { polar, Z0, D, N, PI, TAU, V, hash, over, sqrt, fbm };
// the same crape, for cloth that has really hung (drape.mjs)
export const crape = { c: BLACK, rough: 0.6, lay: LAY.cloth, scl: 13, soft: 0.12, wear: 0.55, damp: 0.7, slub: 0.4, dirt: false, salt: false, look(t, k) {
  if (k.inside) return;
  const [x, y, z] = k.p, n = noise(x * 13, y * 9, z * 13, 11), m = noise(k.s * 48, k.t * 90, 3, 12), up = clamp((k.form || 0) * 0.9), w = smooth(0.2, 0.05, abs((((k.t * 260 + 0.9 * noise(k.s * 70, k.t * 40, 2, 7)) % 1) + 1) % 1 - 0.5));
  for (let i = 0; i < 3; i++) t.c[i] = lerp(lerp(lerp(t.c[i], RUST[i], 0.4 * smooth(0, 0.5, n)), GREYED[i], clamp(up * 0.6 + 0.16 * smooth(0.1, 0.6, m)) * 0.8), t.c[i] * 0.6, w * 0.4);
} };
