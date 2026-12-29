// Tamsin, who pours. What her parts share: the bones, what she is made of, and the letters that are cast into her tools.
// Three metres of her, sculpted standing straight with the arms held off. She has stood so near the fire for so long that she has taken its colour:
// the skin is bronze, rubbed bright where she wipes the sweat off, and the belly is a furnace with a door in it.
import { LAY, M, TAU, V, ball, bar, clamp, fbm, hash, lerp, limb, mix, noise, ring, rope, smooth, stain } from '../_parts.mjs';
import { cells, field, ridge } from '../../sdf.mjs';
const { sin, cos, abs, max, min, sqrt, floor, hypot, atan2 } = Math;

export const bones = [], J = {};
const bone = (n, x, y, z, up) => {
  J[n] = bones.length;
  bones.push([x, y, z, up ? J[up] : -1]);
};
bone('root', 0, 0, 0);
bone('hips', 0, 1.36, -0.02, 'root');
bone('drum', 0, 1.5, -0.03, 'hips');
bone('chest', 0, 2.08, -0.05, 'drum');
bone('neck', 0, 2.46, -0.03, 'chest');
bone('head', 0, 2.61, 0.03, 'neck');
bone('jaw', 0, 2.735, 0.055, 'head');
bone('lids', 0, 2.876, 0.187, 'head');
for (const [s, n] of [[1, 'L'], [-1, 'R']]) {
  bone('cla' + n, s * 0.11, 2.41, -0.05, 'chest');
  bone('arm' + n, s * 0.5, 2.34, -0.06, 'cla' + n);
  bone('for' + n, s * 0.8, 1.86, -0.115, 'arm' + n);
  bone('twi' + n, s * 0.91, 1.64, -0.055, 'for' + n);
  bone('han' + n, s * 1.02, 1.42, 0.005, 'for' + n);
}
for (const [s, n] of [[1, 'L'], [-1, 'R']]) {
  bone('thi' + n, s * 0.19, 1.29, -0.01, 'hips');
  bone('shi' + n, s * 0.245, 0.75, 0.045, 'thi' + n);
  bone('foo' + n, s * 0.265, 0.185, -0.03, 'shi' + n);
}
// the left hand opens and shuts: a thumb, and four fingers in two joints. A bar held in either hand runs forward, z, through its GRIP
for (const [n, p] of [['thu', [1.018, 1.38, 0.06]], ['fin', [1.073, 1.3145, 0.012]], ['tip', [1.075, 1.24, 0.012]]]) bone(n + 'L', ...p, n === 'tip' ? 'finL' : 'hanL');
export const GRIP = [1.02, 1.308, 0.012];
bone('hammer', -GRIP[0], GRIP[1], GRIP[2], 'hanR');
bone('ladle', ...GRIP, 'root'); // she lets go of it, later on
bone('door', 0.2, 1.72, 0.335, 'drum'); // on its hinge
for (const [i, y, z] of [[0, 1.4, 0.3], [1, 1.08, 0.35], [2, 0.76, 0.375]]) bone('apr' + i, 0, y, z, i ? 'apr' + (i - 1) : 'hips');
for (const [n, a] of [['A', 1.05], ['B', -1.05], ['C', 2.45], ['D', -2.45]]) for (const i of [0, 1]) bone('ski' + n + i, sin(a) * (0.33 + 0.05 * i), 1.36 - 0.34 * i, -0.02 + cos(a) * (0.29 + 0.05 * i), i ? 'ski' + n + 0 : 'hips');
bone('ker0', 0, 2.765, -0.15, 'head');
bone('ker1', 0, 2.63, -0.19, 'ker0');
bone('ring', 0, 2.33, -0.375, 'chest'); // where the chain is made fast
bone('bells', 0.4, 1.33, 0.06, 'hips'); // samples of her work, on a strap
export { LAY, M, TAU, V, ball, bar, cells, clamp, fbm, field, hash, lerp, limb, mix, noise, ridge, ring, rope, smooth, stain, sin, cos, abs, max, min, sqrt, floor, hypot, atan2 };

// ───── what she is made of
const own3 = (x, y, z, f, s) => fbm(x * f, y * f, z * f, 3, s);
// bronze that sweats: a thick dark skin, polished on what sticks out, soot and a breath of green in the folds
export const SKIN = {
  c: [0.29, 0.158, 0.088], rough: 0.5, metal: 0.4, soft: 0.12, lay: LAY.skin, scl: 7, tone: stain(0.45, 6, 8),
  // cast, then worn: leather's net of creases, pits where the metal boiled
  fine: (x, y, z) => {
    const [a, b] = cells(x * 92, y * 92, z * 92, 3), [p] = cells(x * 31, y * 31, z * 31, 9);
    return 0.0004 * smooth(0, 0.25, b - a) + 0.0004 * noise(x * 170, y * 170, z * 170, 4) + 0.0006 * noise(x * 45, y * 45, z * 45, 6) - 0.0012 * smooth(0.2, 0.05, p) * smooth(0, 0.3, noise(x * 7, y * 7, z * 7, 5));
  },
  look: (t, x, y, z) => {
    const n = own3(x, y, z, 9, 21), hi = clamp(smooth(0.03, 0.42, t.form) * 0.75 + smooth(0.06, 0.5, t.edge) * 0.55 + n * 0.5), low = clamp(smooth(0.02, -0.4, t.form) * 0.8 + smooth(-0.04, -0.5, t.edge) * 0.6 + smooth(0.75, 0.3, t.ao) * 0.5 - n * 0.3);
    const gold = [0.6, 0.36, 0.15], soot = [0.032, 0.024, 0.022], green = [0.075, 0.125, 0.105], g = smooth(0.05, 0.4, own3(x, y, z, 5, 33)) * 0.5;
    for (let i = 0; i < 3; i++) t.c[i] = lerp(lerp(t.c[i], gold[i], hi * 0.62), lerp(soot[i], green[i], g), low * 0.85);
    t.metal = clamp(t.metal + hi * 0.42 - low * 0.4);
    t.rough = clamp(t.rough - hi * 0.2 + low * 0.3 + n * 0.12, 0.16, 1);
  },
};
export const LIP = mix(SKIN, { c: [0.2, 0.082, 0.058], rough: 0.38, tone: stain(0.3, 30, 2) });
const iron = (c, rough) => ({
  c, rough, metal: 0.66, lay: LAY.iron, scl: 5, tone: stain(0.6, 7, 3),
  fine: (x, y, z) => 0.0009 * noise(x * 95, y * 95, z * 95, 6) + 0.0014 * noise(x * 34, y * 34, z * 34, 7) - 0.0016 * smooth(0.16, 0.04, cells(x * 42, y * 42, z * 42, 5)[0]),
  look: (t, x, y, z) => {
    const n = own3(x, y, z, 11, 14), hi = clamp(smooth(0.06, 0.5, t.edge) + n * 0.35), low = clamp(smooth(-0.02, -0.4, t.edge) * 0.7 + smooth(0.8, 0.35, t.ao) * 0.5), rust = clamp(smooth(0.02, 0.42, n + low * 0.35 - hi * 0.4));
    const bright = [0.5, 0.475, 0.45], red = [0.24, 0.092, 0.04], soot = [0.026, 0.023, 0.022];
    for (let i = 0; i < 3; i++) t.c[i] = lerp(lerp(lerp(t.c[i], red[i] * (0.7 + 0.6 * abs(n)), rust * 0.8), soot[i], low * 0.6), bright[i], hi * 0.6);
    t.metal = clamp(t.metal - rust * 0.6 - low * 0.3 + hi * 0.2);
    t.rough = clamp(t.rough + rust * 0.3 + low * 0.2 - hi * 0.28, 0.2, 1);
  },
});
export const IRON = iron([0.155, 0.138, 0.126], 0.55), DARK = iron([0.098, 0.09, 0.087], 0.6);
export const BRASS = {
  c: [0.46, 0.29, 0.1], rough: 0.34, metal: 1, lay: LAY.brass, scl: 6, tone: stain(0.5, 12, 4),
  fine: (x, y, z) => 0.0006 * noise(x * 120, y * 120, z * 120, 6) + 0.0008 * noise(x * 40, y * 40, z * 40, 7),
  look: (t, x, y, z) => {
    const n = own3(x, y, z, 14, 5), hi = clamp(smooth(0.05, 0.5, t.edge) + smooth(0.05, 0.5, t.form) * 0.5 + n * 0.3), low = clamp(smooth(0, -0.4, t.edge) * 0.8 + smooth(0.8, 0.35, t.ao) * 0.6 - n * 0.3);
    for (let i = 0; i < 3; i++) t.c[i] = lerp(lerp(t.c[i], [0.085, 0.075, 0.05][i], low * 0.85), [0.86, 0.6, 0.26][i], hi * 0.6);
    t.metal = clamp(1 - low * 0.45);
    t.rough = clamp(0.36 - hi * 0.16 + low * 0.4, 0.14, 1);
  },
};
const hide = (c, rough, o = {}) => ({
  c, rough, lay: LAY.leather, scl: 5, tone: stain(0.6, 7, 6),
  fine: (x, y, z) => {
    const [a, b] = cells(x * 95, y * 95, z * 95, 2);
    return 0.0008 * smooth(0, 0.25, b - a) + 0.0012 * noise(x * 26, y * 26, z * 26, 8) - 0.0014 * smooth(0.12, 0, abs(noise(x * 13, y * 19, z * 13, 4)));
  },
  look: (t, x, y, z) => {
    const n = own3(x, y, z, 10, 17), hi = clamp(smooth(0.05, 0.45, t.edge) + n * 0.3), low = clamp(smooth(-0.02, -0.4, t.edge) * 0.7 + smooth(0.8, 0.4, t.ao) * 0.4), burn = o.burn ? o.burn(x, y, z) : 0;
    for (let i = 0; i < 3; i++) t.c[i] = lerp(lerp(lerp(t.c[i], t.c[i] * 2.4 + 0.04, hi * 0.6), t.c[i] * 0.35, low * 0.7), [0.012, 0.01, 0.01][i], burn * 0.9);
    t.rough = clamp(t.rough - hi * 0.14 + low * 0.2 + burn * 0.35, 0.25, 1);
  },
});
export const HIDE = hide([0.062, 0.038, 0.026], 0.5), hideOf = hide;
const weave = (f, a) => (x, y, z) => a * (0.5 + 0.5 * sin(x * f + z * f * 0.6)) * (0.5 + 0.5 * sin(y * f * 1.03)) + a * 0.8 * noise(x * 60, y * 60, z * 60, 3);
export const clothOf = (c, o = {}) => ({
  c, rough: 0.94, lay: LAY.cloth, scl: 6, tone: stain(0.4, 6, 14), fine: weave(o.f || 900, o.a || 0.0006), ...o,
  look: (t, x, y, z) => {
    const n = own3(x, y, z, 6, 41), hi = clamp(smooth(0.05, 0.5, t.edge) * 0.8 + n * 0.2), low = clamp(smooth(0, -0.45, t.form) * 0.6 + smooth(0.85, 0.4, t.ao) * 0.5 + smooth(0.02, 0.45, n) * 0.5), burn = o.burn ? o.burn(x, y, z) : 0;
    for (let i = 0; i < 3; i++) t.c[i] = lerp(lerp(lerp(t.c[i], min(1, t.c[i] * 1.5 + 0.03), hi * 0.5), t.c[i] * [0.34, 0.31, 0.3][i], low * 0.75), [0.02, 0.014, 0.01][i], burn * 0.92);
    if (o.print) o.print(t, x, y, z);
    t.rough = 0.94;
    t.metal = 0;
  },
});
// white-hot in the deep of it, and a skin of dross that drifts
export const EMBER = {
  c: [1, 0.4, 0.075], rough: 0.65, glow: 1, lay: LAY.slag, scl: 7,
  look: (t, x, y, z) => {
    const n = fbm(x * 21, y * 21, z * 21, 4, 9), [a, b] = cells(x * 34, y * 34, z * 34, 6), crust = clamp(smooth(0.05, 0.42, n) * 0.9 + smooth(0.16, 0.5, a) * 0.35 - smooth(0.12, 0, b - a) * 0.8), hot = smooth(0.0, -0.4, n);
    for (let i = 0; i < 3; i++) t.c[i] = lerp(lerp([1, 0.36, 0.06][i], [1, 0.62, 0.2][i], hot), [0.3, 0.035, 0.008][i], crust * 0.85);
  },
};

// ───── letters, the way they are cast: strokes in a box one high. text(words, high, across) → (u, v) → metres of relief, u along the line, v up from its foot
const arc = (x, y, rx, ry, a, b, n = 9) => Array.from({ length: n + 1 }, (_, i) => [x + rx * cos(lerp(a, b, i / n)), y + ry * sin(lerp(a, b, i / n))]), Q = Math.PI / 2;
const ABC = {
  A: [0.72, [[0, 0], [0.36, 1], [0.72, 0]], [[0.14, 0.36], [0.58, 0.36]]], C: [0.68, arc(0.38, 0.5, 0.38, 0.5, 0.75, 2 * Math.PI - 0.75)], D: [0.68, [[0, 0], [0, 1], [0.25, 1]], arc(0.25, 0.5, 0.43, 0.5, Q, -Q), [[0, 0], [0.25, 0]]], E: [0.5, [[0.5, 1], [0, 1], [0, 0], [0.5, 0]], [[0, 0.5], [0.4, 0.5]]],
  G: [0.72, arc(0.38, 0.5, 0.38, 0.5, 0.75, 2 * Math.PI - 0.6), [[0.45, 0.42], [0.72, 0.42], [0.7, 0.1]]], I: [0.1, [[0.05, 0], [0.05, 1]]], L: [0.48, [[0, 1], [0, 0], [0.48, 0]]], M: [0.84, [[0, 0], [0.08, 1], [0.42, 0.25], [0.76, 1], [0.84, 0]]], N: [0.68, [[0, 0], [0, 1], [0.68, 0], [0.68, 1]]],
  O: [0.8, arc(0.4, 0.5, 0.4, 0.5, 0, 2 * Math.PI, 16)], P: [0.55, [[0, 0], [0, 1], [0.28, 1]], arc(0.28, 0.74, 0.27, 0.26, Q, -Q, 7), [[0.28, 0.48], [0, 0.48]]], R: [0.6, [[0, 0], [0, 1], [0.28, 1]], arc(0.28, 0.74, 0.27, 0.26, Q, -Q, 7), [[0, 0.48], [0.28, 0.48], [0.6, 0]]], S: [0.54, arc(0.28, 0.75, 0.25, 0.25, 0.5, 3 * Q, 8).concat(arc(0.27, 0.25, 0.27, 0.25, Q, -2.6, 8))],
  F: [0.5, [[0.5, 1], [0, 1], [0, 0]], [[0, 0.5], [0.4, 0.5]]], U: [0.66, [[0, 1], [0, 0.3]], arc(0.33, 0.3, 0.33, 0.3, 2 * Q, 4 * Q, 8), [[0.66, 0.3], [0.66, 1]]], Y: [0.7, [[0, 1], [0.35, 0.48], [0.7, 1]], [[0.35, 0.48], [0.35, 0]]],
  T: [0.64, [[0, 1], [0.64, 1]], [[0.32, 1], [0.32, 0]]], V: [0.72, [[0, 1], [0.36, 0], [0.72, 1]]], X: [0.66, [[0, 0], [0.66, 1]], [[0, 1], [0.66, 0]]], H: [0.66, [[0, 0], [0, 1]], [[0.66, 0], [0.66, 1]], [[0, 0.5], [0.66, 0.5]]], '·': [0.16, [[0.07, 0.48], [0.09, 0.52]]], ' ': [0.3],
};
export function text(words, high, across, deep = 0.004, thick = 0.0052) {
  const G = [];
  let x = 0;
  for (const c of words) {
    const [w, ...L] = ABC[c];
    G.push([x, x + w, L.flatMap(l => l.slice(1).map((p, i) => [l[i], p]))]);
    x += w + 0.24;
  }
  const k = across / x; // as wide as it must be to go all the way
  return (u, v) => {
    const q = v / high;
    if (q < -0.3 || q > 1.3) return 0;
    let d = 1;
    for (const [a, b, L] of G) {
      if (u < (a - 0.3) * k || u > (b + 0.3) * k) continue;
      for (const [p, r] of L) {
        const px = (a + p[0]) * k, py = p[1] * high, ex = (a + r[0]) * k - px, ey = r[1] * high - py, t = clamp(((u - px) * ex + (v - py) * ey) / (ex * ex + ey * ey || 1));
        d = min(d, hypot(u - px - ex * t, v - py - ey * t));
      }
    }
    return deep * smooth(thick + 0.0016, thick - 0.0016, d);
  };
}
