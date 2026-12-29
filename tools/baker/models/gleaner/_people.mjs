// Those who held on. The parish was a harbour, and there were all sorts in it. Each entry: what their skin is like, how they were built, and what they had on
import { DROWNED, lip, nail, skin } from '../../anatomy.mjs';
import { linen, leather, oilskin, over, wool } from '../../matter.mjs';
import { LAY, V, abs, atan2, clamp, cos, frame, lerp, mixIn, noise, sin, smooth } from './_rig.mjs';

// where they stand in the water, and where the net has rubbed on them
const sea = (S, low = 0.12) => over(S, { look(t) {
  const p = t.p, n = noise(p[0] * 40, p[1] * 40, p[2] * 40, 8), m = noise(p[0] * 12, p[1] * 12, p[2] * 12, 9);
  mixIn(t, [0.12, 0.14, 0.09], 0.55 * smooth(low, 0.0, p[1] + 0.03 * n) * smooth(-0.5, 0.4, m), 0.35);
} });
const who = (o, build) => { const s = skin(o); return { skin: { ...sea(s), is: s.is }, ...build }; };
export const PEOPLE = [
  // a drifterman of fifty, with arms like that
  who({ ...DROWNED, tone: [0.5, 0.41, 0.34], dead: 0.6, veins: 1, wrinkles: 0.6, seed: 3 }, { muscle: 0.75, gaunt: 0.25, seed: 3 }),
  // a net girl
  who({ ...DROWNED, tone: [0.6, 0.55, 0.5], dead: 0.72, blue: 0.4, red: 0.2, veins: 0.5, seed: 5 }, { muscle: 0.2, gaunt: 0.06, fat: 0.12, seed: 5, long: 1.06 }),
  // somebody's grandfather
  who({ ...DROWNED, tone: [0.54, 0.46, 0.37], dead: 0.55, veins: 1, wrinkles: 1, seed: 7 }, { muscle: 0.2, gaunt: 0.8, old: 0.9, seed: 7 }),
  // a stoker off the ferry, from further south than anybody else here
  who({ ...DROWNED, tone: [0.27, 0.195, 0.15], dead: 0.4, blue: 0.2, veins: 0.8, seed: 9 }, { muscle: 0.6, gaunt: 0.3, seed: 9 }),
  // who had lain a week already when the net came up with him
  who({ ...DROWNED, tone: [0.46, 0.49, 0.41], dead: 1, blue: 0.5, veins: 1, seed: 11 }, { muscle: 0.3, swollen: 0.55, seed: 11 }),
  // the schoolmistress
  who({ ...DROWNED, tone: [0.56, 0.5, 0.43], dead: 0.7, blue: 0.25, veins: 0.6, seed: 13 }, { muscle: 0.2, gaunt: 0.45, old: 0.3, seed: 13 }),
];
export const NAILS = nail({ c: [0.52, 0.5, 0.44], dirt: 0.6 }), LIP = lip({ c: [0.36, 0.27, 0.3] });
export const CLOTHES = [
  wool({ c: [0.115, 0.14, 0.2], knit: true }), linen({ c: [0.5, 0.45, 0.36], dirt: 0.6 }), oilskin({ c: [0.5, 0.33, 0.1] }), wool({ c: [0.24, 0.07, 0.055], knit: true }), wool({ c: [0.17, 0.165, 0.15] }), linen({ c: [0.2, 0.26, 0.29], dirt: 0.7 }), leather({ c: [0.16, 0.1, 0.06] }),
];

// cloth that has lain wet round somebody for years. Folds start on one side of the limb, run slantwise round it and lose themselves; they crowd together where it bends:
// at a if pinch[0], at b if pinch[1]
export const folds = (a, b, amp, s = 1, pinch = [0.5, 0.8]) => {
  const d = V.norm(V.sub(b, a)), long = V.len(V.sub(b, a)), F = frame(d, [0.3, 0.1, 1]);
  return (x, y, z) => {
    const q = [x - a[0], y - a[1], z - a[2]], l = V.dot(q, d), t = l / long, X = V.dot(q, F[0]), Z = V.dot(q, F[2]), g = atan2(X, Z), body = smooth(0.012, 0.05, Math.hypot(X, Z)), k = pinch[0] * smooth(0.5, 0, t) + pinch[1] * smooth(0.5, 1, t), n = noise(x * 9, y * 9, z * 9, s + 3), m = noise(x * 21, y * 21, z * 21, s);
    let h = 0;
    for (const [from, slant, wide] of [[s * 1.9, 0.052, 34], [s * 1.9 + 2.6, -0.045, 41]]) {
      const e = atan2(sin(g - from), cos(g - from)), w = 1 - abs(sin((l + slant * e) * wide + 2.4 * n + s));
      h += (w * w * w - 0.12) * smooth(2.3, 0.4, abs(e)) * (0.7 + 0.8 * m);
    }
    return amp * (h * body * (0.4 + 1.3 * k) + 0.8 * m + 0.4 * noise(x * 50, y * 50, z * 50, s + 1));
  };
};
export const dressed = (i, a, b, s, amp = 0.0055, pinch) => ({ ...CLOTHES[i], bump: folds(a, b, amp, s, pinch), amp: amp * 2.4 });
// wet hair. Each lock is some hundred hairs, that run along it, part and close again
const hairs = (a, l) => { const w = 1.4 * noise(l * 7, a, 3, 6), c = cos(a + w), s = sin(a + w); return 0.6 * noise(c * 5, s * 5, l * 4.5, 31) + 0.4 * noise(c * 13, s * 13, l * 7, 32); };
export const locks = (c, weed = 0.25) => ({ c, rough: 0.36, soft: 0.2, lay: LAY.wax, scl: 6,
  fine: (x, y, z, own) => { const [a, l] = own(); return 0.0016 * hairs(a, l); },
  look(t, x, y, z, own) {
    const [a, l] = own(), k = clamp(0.5 + 1.1 * hairs(a, l)), n = noise(x * 14, y * 5, z * 14, 7), g = clamp(weed * (0.4 + 0.9 * n));
    for (let i = 0; i < 3; i++) t.c[i] = lerp(t.c[i] * lerp(0.4, 1.3, k) * (1 + 0.18 * n), [0.12, 0.15, 0.06][i] * lerp(0.5, 1.25, k), g);
    t.rough = lerp(0.28, 0.46, k);
  } });
