// A man out of the mould before he was done. What his parts share: the bones, and the metal.
// He ends at the waist, y = 0, and is sculpted upright with his arms hanging, as he stood in the clay. x + is his left
import { LAY, M, TAU, V, ball, bar, clamp, fbm, hash, lerp, limb, mix, noise, ring, rope, smooth, stain } from '../_parts.mjs';
import { cells, field } from '../../sdf.mjs';
const { sin, cos, abs, max, min, sqrt, hypot, atan2 } = Math;

export const bones = [], J = {};
const bone = (n, x, y, z, up) => {
  J[n] = bones.length;
  bones.push([x, y, z, up ? J[up] : -1]);
};
bone('root', 0, 0, 0);
bone('stump', 0, 0.06, -0.01, 'root');
bone('spine', 0, 0.24, -0.015, 'stump');
bone('chest', 0, 0.43, -0.025, 'spine');
bone('neck', 0, 0.735, -0.02, 'chest');
bone('head', 0, 0.85, 0.01, 'neck');
for (const [s, n] of [[1, 'L'], [-1, 'R']]) {
  bone('cla' + n, s * 0.06, 0.7, 0, 'chest');
  bone('arm' + n, s * 0.25, 0.665, -0.02, 'cla' + n);
  bone('for' + n, s * 0.345, 0.335, -0.055, 'arm' + n);
  bone('han' + n, s * 0.405, 0.04, 0.0, 'for' + n);
  bone('fin' + n, s * 0.432, -0.075, 0.018, 'han' + n);
}
export { LAY, M, TAU, V, ball, bar, cells, clamp, fbm, field, hash, lerp, limb, mix, noise, ring, rope, smooth, stain, sin, cos, abs, max, min, sqrt, hypot, atan2 };

// Bronze as it comes out of clay: the grain of the sand on it, black scale over most, raw and pink where that has come off.
// The light in him comes through his colours (they are multiplied by how hot he is), so where the scale has cracked it is painted bright
export const SKIN = {
  c: [0.34, 0.185, 0.09], rough: 0.6, metal: 0.62, lay: LAY.iron, scl: 6, tone: stain(0.45, 7, 8),
  fine: (x, y, z) => {
    const [p] = cells(x * 46, y * 46, z * 46, 9), [q] = cells(x * 21, y * 21, z * 21, 4);
    return 0.0004 * noise(x * 230, y * 230, z * 230, 4) + 0.0007 * noise(x * 60, y * 60, z * 60, 6) - 0.003 * smooth(0.2, 0.05, p) * smooth(0.05, 0.4, noise(x * 8, y * 8, z * 8, 5)) - 0.004 * smooth(0.14, 0.03, q) * smooth(0.15, 0.4, noise(x * 5, y * 5, z * 5, 15));
  },
  look: (t, x, y, z) => {
    const calm = smooth(0.84, 0.89, y) * smooth(1.05, 1.0, y) * smooth(-0.02, 0.04, z); // his face: nothing is to get in the way of it
    const n = fbm(x * 9, y * 9, z * 9, 4, 21) + 0.35 * fbm(x * 31, y * 31, z * 31, 3, 4), hi = clamp(smooth(0.05, 0.45, t.edge) * 0.8 + smooth(0.05, 0.4, t.form) * 0.35 + n * 0.25), low = clamp(smooth(0.02, -0.4, t.form) * 0.6 + smooth(-0.04, -0.5, t.edge) * 0.6 + smooth(0.8, 0.35, t.ao) * 0.5), scale = clamp(smooth(-0.06, 0.1, n + 0.3 * low - 0.4 * hi - 0.3 * calm));
    // plates of scale, and what shows between them: here a line, there a hair, there nothing
    const w = 0.55 * noise(x * 17, y * 17, z * 17, 3) + 0.3 * noise(x * 47, y * 47, z * 47, 5), [e, f] = cells(x * 13 + w, y * 9 - w, z * 13 + w, 17), [g, h] = cells(x * 34 + w, y * 27 + w, z * 34 - w, 18), wide = clamp(0.45 + 1.5 * fbm(x * 6, y * 6, z * 6, 2, 5)), fine = clamp(0.1 + 1.9 * fbm(x * 8, y * 8, z * 8, 2, 25));
    const crack = clamp(smooth(0.008 + 0.055 * wide, 0.003, f - e) * smooth(0, 0.3, wide) + 0.75 * smooth(0.03, 0.004, h - g) * fine) * smooth(0.3, 0.75, scale) * (1 - calm);
    for (let i = 0; i < 3; i++) t.c[i] = lerp(lerp(lerp(t.c[i], [0.62, 0.35, 0.17][i], hi * 0.75), [0.055, 0.038, 0.031][i], scale * 0.88), [0.95, 0.42, 0.1][i], crack * 0.92);
    t.metal = clamp(t.metal + hi * 0.3 - scale * 0.45);
    t.rough = clamp(t.rough - hi * 0.22 + scale * 0.2, 0.25, 1);
  },
};
// what is inside him
export const EMBER = {
  c: [1, 0.4, 0.075], rough: 0.65, glow: 1, lay: LAY.slag, scl: 7,
  look: (t, x, y, z) => {
    const n = fbm(x * 21, y * 21, z * 21, 4, 9), [a, b] = cells(x * 34, y * 34, z * 34, 6), crust = clamp(smooth(0.05, 0.42, n) * 0.7 + smooth(0.16, 0.5, a) * 0.3 - smooth(0.12, 0, b - a) * 0.8);
    for (let i = 0; i < 3; i++) t.c[i] = lerp([1, 0.42, 0.08][i], [0.34, 0.045, 0.01][i], crust * 0.8);
  },
};
export const ROD = { c: [0.12, 0.1, 0.09], rough: 0.66, metal: 0.6, lay: LAY.iron, scl: 6, tone: stain(0.6, 14, 3), fine: (x, y, z) => 0.001 * noise(x * 120, y * 120, z * 120, 6) };
export const SEAM = { ...SKIN, c: [0.95, 0.45, 0.11], rough: 0.4, metal: 0.8, look: (t, x, y, z) => { const k = smooth(0.1, 0.45, fbm(x * 16, y * 16, z * 16, 3, 8)) * 0.6; for (let i = 0; i < 3; i++) t.c[i] *= 1 - k; } };
// a seam: where the plane n·p = c goes through the body g, w wide and h proud of it, and not cleanly
export const seam = (g, n, c, w, h, o, along) => {
  const q = V.norm(n), at = (x, y, z) => {
    const m = noise(x * 19, y * 19, z * 19, 11), d = g.d(x, y, z), e = abs(q[0] * x + q[1] * y + q[2] * z - c - 0.004 * noise(x * 9, y * 9, z * 9, 3)) - w * (0.8 + 0.4 * m), f = d - (typeof h === 'number' ? h : h(x, y, z)) * clamp(0.65 + 1.1 * m + 0.5 * noise(x * 55, y * 55, z * 55, 2), 0.05, 1.5);
    return max(e, f, -d - 0.02) * 0.8;
  };
  return field([...g.around], at, { k: 0.004, paint: SEAM, ...o }, along);
};
