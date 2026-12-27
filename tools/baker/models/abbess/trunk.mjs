// Her trunk: old skin on ribs and breastbone, and a corset that was laced so tight for so long that it has become her. It has grown scales like a pangolin's, black pearl,
// small at the waist and larger towards the breast; eight whalebones stand up between them. In front the busk, nacre, with one moon carved for each year: nineteen, from new
// to full to new. Behind it is laced over the knuckles of her spine, and round the waist the strings of an apron are tied in a bow, as a nurse does it.
import { V, TAU, clamp, lerp, smooth, fbm, noise, ridge, HER, NACRE, LINEN, LAY, HIPS, WAIST, CHEST, outline, hangs, settle } from './frame.mjs';
import { Group, ball, bar, box, curve, cut, field, hash, limb, ring, rope } from '../../sdf.mjs';
import { make, join } from '../../mesh.mjs';
import { girth } from '../../armour.mjs';
import { over, n3, o3, f3, horn, brass, hemp } from '../../matter.mjs';
import { coarse, strips } from '../../strips.mjs';
const { sin, cos, abs, max, min, floor, hypot, atan2, sqrt, exp, PI } = Math;

const mixc = (t, c, k, rough) => { k = clamp(k); t.c = V.lerp(t.c, c, k); if (rough !== undefined) t.rough = lerp(t.rough, rough, k); };
const table = L => x => { let i = 0; while (i < L.length - 2 && x > L[i + 1][0]) i++; return lerp(L[i][1], L[i + 1][1], smooth(L[i][0], L[i + 1][0], x)); };
export const fine = (p, n) => (p[2] > 0.1 && abs(p[0]) < 0.06 ? 1.35 : p[1] < 2.45 ? 0.6 : 1);

// ───── her outline: how far the surface lies from her axis at a height, [y, front, side, back]
const skinned = girth([[2.28, 0.23, 0.3, 0.235], [2.42, 0.246, 0.318, 0.248], [2.55, 0.228, 0.288, 0.226], [2.68, 0.186, 0.232, 0.182], [2.8, 0.157, 0.206, 0.152], [2.92, 0.163, 0.217, 0.156], [3.08, 0.19, 0.258, 0.18], [3.24, 0.222, 0.312, 0.2], [3.38, 0.236, 0.346, 0.212], [3.5, 0.224, 0.342, 0.21], [3.6, 0.194, 0.286, 0.188], [3.68, 0.15, 0.2, 0.15], [3.74, 0.1, 0.12, 0.11]], 2.15);
const bust = (q, y) => 0.024 * exp(-(((abs(q) - 0.64) / 0.3) ** 2) - ((y - 3.33) / 0.095) ** 2);
export const laced = (q, y) => skinned(y, q) + 0.013 + bust(q, y) + 0.03 * smooth(2.74, 2.58, y);
const TOP = table([[0, 3.36], [0.34, 3.42], [0.62, 3.435], [0.84, 3.3], [1.05, 3.205], [1.3, 3.225], [1.62, 3.36], [2.1, 3.455], [2.7, 3.52], [PI, 3.5]]);
export const top = q => TOP(abs(q));
const gap = y => 0.034 + 0.012 * smooth(2.95, 3.5, y) + 0.004 * smooth(2.8, 2.6, y);
const along = (x, y) => clamp((y - 2.28) / 1.46), CARRY = [[HIPS, 0], [HIPS, 0.13], [WAIST, 0.38], [CHEST, 0.66], [CHEST, 1]];
export const carried = y => { const t = along(0, y); let i = 0; while (i < CARRY.length - 2 && t > CARRY[i + 1][1]) i++; const [a, b] = [CARRY[i], CARRY[i + 1]], k = clamp((t - a[1]) / (b[1] - a[1])); return a[0] === b[0] ? [[a[0], 1]] : [[a[0], 1 - k], [b[0], k]]; };

// ───── the scales. The same number to a round everywhere, so they are small where she is narrow. A point lies on the uppermost whose rim has come down as far as it
const ROUND = 27, STEP = 0.005, ROWS = (() => { const L = [0]; for (let y = 2.4; y < 3.7; y += STEP) L.push(L[L.length - 1] + STEP / (0.78 * TAU * (laced(1.2, y) * 0.55 + laced(0, y) * 0.45) / ROUND)); return L; })();
const row = y => { const a = clamp((y - 2.4) / STEP, 0, ROWS.length - 1.001), i = floor(a); return lerp(ROWS[i], ROWS[i + 1], a - i); };
const BONES = [0.4, 0.98, 1.6, 2.2], seams = (q, y) => { let d = 9; for (const b of BONES) d = min(d, abs(abs(q) - b - 0.05 * sin((y - 2.6) * 2.2) * (b > 1 ? -1 : 1))); return d; };
const quiet = q => abs(q) > 1.6 && abs(q) < 2.2; // the panels behind her arms have none
function scale(q, y) {
  const R = laced(q, y), v = row(y), p = 0.78 * TAU * R / ROUND, u = (q / TAU) * ROUND;
  for (let k = 0; k < 3; k++) {
    const j = floor(v) - k, a = u + (j & 1 ? 0.5 : 0), i = floor(a), h = hash(((i % ROUND) + ROUND) % ROUND, j, 3, 17), x = a - i - 0.5 + (h - 0.5) * 0.08, f = 0.92 * (1 - sqrt(max(0, 1 - (abs(x) * 1.98) ** 2.3))) + (hash(i, j, 5, 18) - 0.5) * 0.12, e = v - j - f;
    if (e < 0) continue;
    if (h < 0.035 && k < 2) continue; // lost
    return { e: e * p, x: x * p * 1.28, h, i, j, k, p, gone: false };
  }
  return { e: 0.1, x: 0, h: 0, i: 0, j: 0, k: 3, p, gone: true };
}
const relief = (q, y) => {
  const R = laced(q, y), s = seams(q, y) * R;
  let h = 0;
  if (abs(sin(q) * R) > 0.043 || cos(q) < 0) {
    if (quiet(q)) h = 0.0015 + 0.0016 * sin(q * 105);
    else { const c = scale(q, y), up = c.e / c.p; h = c.gone ? -0.003 : c.p * (0.235 * smooth(-0.0004, 0.0026, c.e) * (1 - 0.86 * smooth(0.05, 1.35, up)) + 0.032 * max(0, 1 - abs(c.x) / (c.p * 0.16)) * smooth(0.9, 0.2, up)); }
  }
  // the whalebone in its casing
  if (s < 0.017) h = max(h * smooth(0.0085, 0.013, s), 0.0125 * sqrt(max(0, 1 - (s / 0.0105) ** 2)));
  return h * smooth(0, 0.03, top(q) - y);
};
const corset = () => field([0, 2.95, 0, 0.75], (x, y, z) => {
  const q = atan2(x, z), r = hypot(x, z), e = max(y - top(q), 2.588 - y);
  let d = r - laced(q, y);
  if (abs(d) < 0.03) d -= relief(q, y);
  if (e > -0.02) { const a = max(d + 0.005, 0), b = max(e + 0.005, 0); d = max(d, e) > 0 || (d > -0.005 && e > -0.005) ? hypot(a, b) - 0.005 : max(d, e); }
  if (z < 0) d = max(d, gap(y) - abs(x));
  return d * 0.72;
}, { bone: CARRY, k: 0.002, paint: HIDE }, along);
// black pearl: dark, and green, violet or grey, every plate for itself; deep in the shadow of the one above it, worn down to pale horn along the rim
const PEARL = [[0.12, 0.31, 0.3], [0.28, 0.18, 0.41], [0.31, 0.33, 0.38], [0.11, 0.23, 0.36], [0.19, 0.34, 0.28], [0.38, 0.25, 0.37]];
const HIDE = {
  c: [0.1, 0.11, 0.14], rough: 0.26, metal: 0.3, lay: LAY.ivory, scl: 6,
  fine(x, y, z) {
    const q = atan2(x, z);
    if (seams(q, y) * laced(q, y) < 0.012) return 0.0004 * n3(x * 260, y * 30, z * 260, 5);
    if (quiet(q)) return 0.0006 * n3(x * 60, y * 200, z * 60, 6);
    const c = scale(q, y);
    return c.gone ? 0.0012 * n3(x * 80, y * 80, z * 80, 7) : 0.0007 * sin(c.e * 620 + 2 * n3(x * 40, y * 40, z * 40, 8)) * smooth(0.004, 0.011, c.e) + 0.0006 * n3(x * 50, y * 50, z * 50, c.i & 63);
  },
  look(t, x, y, z) {
    const q = atan2(x, z), s = seams(q, y) * laced(q, y), g = n3(x * 70, y * 70, z * 70, 9), m = f3(x * 7, y * 7, z * 7, 10);
    if (s < 0.0135) { t.c = V.lerp([0.035, 0.026, 0.028], [0.3, 0.23, 0.18], smooth(0.1, 0.95, t.form + 0.2 * g)); t.metal = 0; t.rough = 0.2 + 0.1 * g; if (s > 0.0105) mixc(t, [0.62, 0.58, 0.5], (y * 62) % 1 < 0.45 ? 0.8 : 0, 0.8); return; }
    if (quiet(q)) { t.c = V.lerp([0.028, 0.02, 0.038], [0.13, 0.095, 0.16], clamp(0.5 + 0.5 * sin(q * 105)) * (0.6 + 0.6 * m)); t.metal = 0; t.rough = 0.42 + 0.12 * g; return; }
    const c = scale(q, y);
    if (c.gone) { t.c = [0.46, 0.34, 0.38]; t.metal = 0; mixc(t, [0.16, 0.06, 0.1], smooth(0, -0.6, t.form + 0.3 * g)); t.rough = 0.4; return; }
    const up = c.e / c.p, own = PEARL[floor(hash(c.i, c.j, 9, 3) * 5.999)], turn = clamp(0.5 + 0.9 * m + 0.35 * sin(c.x * 60 + c.h * 9));
    t.c = V.mul(V.lerp(own, [0.24, 0.14, 0.3], turn * 0.35), 1.05 + 0.5 * (c.h - 0.5) + 0.14 * sin(c.e * 620));
    mixc(t, [0.012, 0.013, 0.022], smooth(0.5, 1.0, up) * 0.93, 0.55); // under the next one
    const rim = smooth(0.0098, 0.0032, c.e); mixc(t, [0.6, 0.57, 0.54], rim * (0.62 + 0.3 * g), 0.3); t.metal *= 1 - rim * 0.8;
    mixc(t, [0.36, 0.38, 0.4], max(0, 1 - abs(c.x) / (c.p * 0.1)) * smooth(0.8, 0.3, up) * 0.3);
    t.rough = clamp(t.rough + 0.12 * g + 0.12 * (c.h - 0.5), 0.14, 0.8);
    // some have been sewn back on, with white thread
    if (c.h > 0.93 && c.e > 0.007 && c.e < 0.026 && abs(abs(c.x) - 0.0095) < 0.003) mixc(t, [0.82, 0.79, 0.72], 0.95, 0.8);
  },
};

// ───── the busk
const [B0, B1] = [2.36, 3.35], half = y => 0.0465 * sqrt(clamp((y - B0) / 0.13)) ** 0.9 * smooth(B1 + 0.028, B1 - 0.01, y) ** 0.5, ahead = y => max(laced(0, y) + 0.011, y < 2.77 ? lerp(laced(0, 2.77) + 0.011, outline(y) + 0.044, smooth(2.77, 2.62, y)) : 0);
const PITCH = (B1 - 0.05 - (B0 + 0.09)) / 18, moonAt = y => { const k = clamp(Math.round((y - B0 - 0.09) / PITCH), 0, 18); return [k, y - B0 - 0.09 - k * PITCH]; };
const S = 0.0203, phase = (x, y) => { const [k, b] = moonAt(y), r = hypot(x, b), a = (k / 18) * TAU, t = cos(a) * sqrt(max(0, S * S - b * b)); return [r, k <= 9 ? x - t : -x - t, k]; }; // how far from its middle, how far into the light
const carving = (x, y) => {
  const w = half(y) - abs(x), [r, lit] = phase(x, y), inside = smooth(S + 0.001, S - 0.0006, r);
  return 0.0034 * smooth(0.0102, 0.0078, w) - 0.0016 * smooth(0.0032, 0.001, abs(w - 0.012)) + inside * (-0.0026 + 0.0078 * smooth(-0.001, 0.0016, lit) * sqrt(max(0, 1 - (r / (S * 1.1)) ** 2))) + 0.0014 * smooth(0.002, 0.0006, abs(r - S - 0.0026));
};
const busk = () => {
  const paint = {
    ...NACRE(5, { stained: 0.15 }), c: [0.78, 0.76, 0.73], rough: 0.24, soft: 0.45, lay: LAY.ivory, scl: 5,
    fine: (x, y, z) => 0.0005 * sin(y * 420 + 60 * x * x * 40 + 3 * n3(x * 30, y * 12, z * 30, 3)) + 0.0004 * n3(x * 90, y * 90, z * 90, 4),
    look(t, x, y) {
      const w = half(y) - abs(x), [r, lit] = phase(x, y), g = n3(x * 60, y * 60, 3, 5), m = n3(x * 16, y * 7, 1, 6), a = n3(x * 24 + 3, y * 13, 4, 7), inside = smooth(S + 0.0008, S - 0.0012, r), light = inside * smooth(-0.0014, 0.0014, lit);
      t.c = [0.7, 0.685, 0.665]; mixc(t, [0.57, 0.68, 0.72], smooth(-0.1, 0.55, m) * 0.62); mixc(t, [0.8, 0.6, 0.63], smooth(-0.05, 0.6, -m) * 0.5); mixc(t, [0.66, 0.74, 0.6], smooth(0.15, 0.6, a) * 0.35);
      mixc(t, [0.1, 0.115, 0.17], inside * (1 - light) * 0.9, 0.42); mixc(t, [0.96, 0.94, 0.9], light * 0.85, 0.14);
      mixc(t, [0.17, 0.12, 0.12], smooth(0.0046, 0.001, abs(r - S - 0.0004)) * 0.55 + smooth(0.0045, 0.001, abs(w - 0.0125)) * 0.6 + clamp(-t.edge) * 0.4, 0.55); mixc(t, [0.92, 0.89, 0.84], smooth(0.0095, 0.004, w) * 0.6, 0.18);
      t.rough = clamp(t.rough + 0.08 * g, 0.12, 0.6);
    },
  };
  return field([0, 2.86, 0.27, 0.56], (x, y, z) => {
    if (y < B0 - 0.1 || y > B1 + 0.1) return hypot(max(0, abs(x) - 0.04), y < 2.8 ? B0 - y : y - B1, max(0, abs(z - 0.28) - 0.13)) + 0.01;
    const yy = clamp(y, B0 + 0.001, B1), zc = ahead(yy) - x * x * 3.2, ex = abs(x) - half(yy), ey = y < B0 ? B0 - y : y > B1 + 0.02 ? y - B1 - 0.02 : 0, u = z - zc - (ex < 0.002 ? carving(x, yy) : 0), dz = max(u, -u - 0.016), a = max(ex, 0), b = max(dz, 0);
    return (hypot(a, b, ey) + min(0, max(ex, dz))) * 0.7;
  }, { paint, bone: CARRY, k: 0.0008 }, along);
};

// ───── the flesh
function flesh() {
  const SK = HER(11, { veins: 0.8 }), G = [], both = f => { for (const s of [1, -1]) G.push(f(s)); }, c = { paint: SK, bone: CHEST };
  // ribs slant down from the spine and come up again to the breastbone
  const cage = (x, y, z) => {
    const ax = abs(x), front = z > 0 ? 1 : 0, ph = (y - 3.02 + (front ? 0.5 * max(0, 0.13 - ax) - 0.32 * z : -0.36 * z) - 0.12 * ax) / 0.062, r = 0.5 + 0.5 * cos(ph * TAU);
    return 0.0115 * (r ** 1.6 - 0.45) * smooth(0.03, 0.075, ax) * smooth(3.0, 3.12, y) * smooth(3.64, 3.52, y);
  };
  const SKIN = over(SK, {
    fine(x, y, z) { // skin gathered round the roots of the smaller arms
      let h = 0;
      for (const s of [1, -1]) { const d = [x - s * 0.26, y - 3.3, z - 0.15], r = hypot(...d); if (r < 0.17) h += 0.0013 * smooth(0.17, 0.1, r) * smooth(0.055, 0.085, r) * sin(atan2(d[1], d[0] * s - 0.4 * d[2]) * 11 + 14 * r + 5 * n3(x * 16, y * 16, z * 16, 3)); }
      return h + 0.0005 * n3(x * 60, y * 60, z * 60, 4);
    },
    look(t, x, y, z) {
      const m = f3(x * 9, y * 9, z * 9, 12);
      for (const s of [1, -1]) { const r = hypot(x - s * 0.26, y - 3.3, z - 0.15) + 0.02 * m; mixc(t, [0.66, 0.45, 0.5], smooth(0.15, 0.1, r) * smooth(0.05, 0.08, r) * 0.42, 0.4); { const d = hypot(x - s * 0.277, y - 3.262, z - 0.167); mixc(t, [0.62, 0.36, 0.41], smooth(0.085, 0.05, d) * smooth(0.35, -0.5, t.form) * 0.6, 0.42); } mixc(t, [0.8, 0.7, 0.68], smooth(0.1, 0.06, r) * 0.7); }
      mixc(t, [0.4, 0.31, 0.46], smooth(0.1, -0.6, t.form + 0.2 * m) * 0.5);
    },
  });
  const body = field([0, 3.0, 0, 0.85], (x, y, z) => { const r = hypot(x, z); return max(r - skinned(clamp(y, 2.28, 3.74), atan2(x, z)), 2.3 - y, y - 3.735) * 0.8; }, { paint: SKIN, bone: CARRY, bump: cage, amp: 0.012, k: 0.02 }, along);
  G.push(body);
  const q = { ...c, paint: SKIN };
  G.push(bar([0, 3.64, 0.172], [0, 3.37, 0.232], 0.017, 0.013, { ...q, k: 0.022 }));
  both(s => new Group([
    // the great shoulder: collarbone, the slope of the neck, the ball of the joint that the arm turns on
    rope([[s * 0.03, 3.645, 0.168], [s * 0.15, 3.675, 0.142], [s * 0.3, 3.695, 0.05], [s * 0.45, 3.73, -0.005]], [0.0195, 0.0155, 0.0145, 0.02], { n: 9, ...q, bone: [[CHEST, 0], [CHEST, 0.25], [s > 0 ? 6 : 10, 0.6], [s > 0 ? 6 : 10, 1]], k: 0.018 }),
    limb([s * 0.08, 3.68, -0.04], [s * 0.45, 3.67, -0.02], [[0, 0.075, 0.07], [0.5, 0.056, 0.062], [1, 0.07, 0.074]], { ...q, bone: [[CHEST, 0], [s > 0 ? 6 : 10, 0.55], [s > 0 ? 6 : 10, 1]], k: 0.03 }),
    // what folds over into the armpit: before, the breast muscle in two strings, behind, the broad one of the back
    rope([[s * 0.05, 3.56, 0.196], [s * 0.18, 3.6, 0.186], [s * 0.36, 3.605, 0.075], [s * 0.55, 3.52, 0.01]], [0.016, 0.03, 0.034, 0.016], { n: 10, ...q, bone: [[CHEST, 0], [CHEST, 0.35], [s > 0 ? 6 : 10, 0.66], [s > 0 ? 7 : 11, 1]], k: 0.024 }),
    rope([[s * 0.09, 3.46, 0.222], [s * 0.22, 3.5, 0.198], [s * 0.37, 3.545, 0.08], [s * 0.565, 3.5, 0.005]], [0.014, 0.027, 0.029, 0.015], { n: 10, ...q, bone: [[CHEST, 0], [CHEST, 0.4], [s > 0 ? 6 : 10, 0.7], [s > 0 ? 7 : 11, 1]], k: 0.018 }),
    rope([[s * 0.17, 3.2, -0.165], [s * 0.31, 3.38, -0.118], [s * 0.42, 3.52, -0.075], [s * 0.57, 3.5, -0.045]], [0.022, 0.033, 0.034, 0.018], { n: 10, ...q, bone: [[CHEST, 0], [CHEST, 0.45], [s > 0 ? 6 : 10, 0.72], [s > 0 ? 7 : 11, 1]], k: 0.026 }),
    // shoulder blade: a triangle that stands off the ribs, and its spine
    ball([s * 0.19, 3.48, -0.182], [0.075, 0.115, 0.022], { to: [s * 0.22, 1, 0.12], side: [1, 0, s * 0.42], ...q, bone: s > 0 ? 6 : 10, k: 0.022 }), bar([s * 0.105, 3.56, -0.2], [s * 0.43, 3.715, -0.058], 0.0125, 0.018, { ...q, bone: s > 0 ? 6 : 10, k: 0.018 }), bar([s * 0.11, 3.57, -0.2], [s * 0.175, 3.355, -0.19], 0.012, 0.014, { ...q, bone: s > 0 ? 6 : 10, k: 0.016 }),
    // the smaller shoulder below it: a ball, its own little collarbone laid on the ribs, a string of muscle, a cord down to the side
    ball([s * 0.255, 3.295, 0.14], [0.062, 0.066, 0.06], { ...q, k: 0.024 }),
    // skin gathered round it like the neck of a purse
    ring([s * 0.277, 3.262, 0.167], 0.0535, 0.0125, { to: [s * 0.16, -0.36, 0.26], ...q, k: 0.014, bump: (x, y, z) => 0.0042 * sin(atan2(x * s - 0.277, y - 3.262) * 13 + 3 * n3(x * 20, y * 20, z * 20, 5)), amp: 0.005 }),
    rope([[s * 0.036, 3.425, 0.232], [s * 0.1, 3.455, 0.24], [s * 0.18, 3.425, 0.222], [s * 0.262, 3.36, 0.158]], [0.0145, 0.0105, 0.0105, 0.0155], { n: 9, ...q, k: 0.011 }),
    rope([[s * 0.07, 3.37, 0.238], [s * 0.16, 3.36, 0.23], [s * 0.255, 3.315, 0.185]], [0.012, 0.024, 0.02], { n: 7, ...q, k: 0.018 }), rope([[s * 0.25, 3.1, -0.02], [s * 0.305, 3.22, 0.05], [s * 0.285, 3.29, 0.13]], [0.014, 0.022, 0.02], { n: 7, ...q, k: 0.022 }),
  ], { k: 0.022 }));
  // the spine: a knuckle for each bone, a cord on both sides
  for (let i = 0; i < 17; i++) { const y = 2.58 + i * 0.0655; G.push(ball([0.002 * sin(i * 5), y, -skinned(y, PI) - 0.002], [0.0135, 0.0185, 0.0165], { paint: SKIN, bone: carried(y).sort((a, b) => b[1] - a[1])[0][0], k: 0.009 })); }
  both(s => rope([[s * 0.036, 2.5, -0.222], [s * 0.036, 2.8, -0.146], [s * 0.038, 3.1, -0.176], [s * 0.034, 3.5, -0.2]], [0.018, 0.017, 0.018, 0.012], { n: 12, paint: SKIN, bone: CARRY.map(([b, t]) => [b, clamp((t - 0.15) / 0.68)]), k: 0.02 }));
  return new Group(G, { k: 0.02 });
}

// ───── what is sewn, laced and tied
const STUFF = { c: [0.1, 0.11, 0.14], rough: 0.28, metal: 0.25, lay: LAY.ivory, scl: 6 };
function tabs() {
  const n = 14, L = [], W = 0.068, H = 0.225;
  for (let i = 1; i < n; i++) {
    const c = (i / n) * TAU, w = (TAU / n) * 1.14, dn = 0.014 * (hash(i, 3, 5, 7) - 0.5), lift = i & 1 ? 0.009 : 0, own = PEARL[floor(hash(i, 8, 5, 7) * 5.999)];
    const at = (u, v) => { const x = 2 * u - 1, q = c + 0.5 * x * w * lerp(0.98, 0.94, v), y = lerp(2.742, 2.492 + dn + 0.082 * x * x, v), r = lerp(laced(q, y) + 0.012, outline(y) + 0.036 + lift, smooth(0.05, 0.75, v)) + 0.011 * (1 - x * x); return [sin(q) * r, y, cos(q) * r]; };
    const e = (x, y) => min(W - abs(x), H - y - 0.076 * (x / W) ** 2);
    L.push({ nu: 4, nv: 2, vs: [0, 0.45, 1], sparse: [[0, 2, 4], [0, 2]], at, flat: (u, v) => [(u - 0.5) * 2 * W, v * (H - 0.076 * (2 * u - 1) ** 2)], paint: STUFF, seed: i, under: 1, thick: 0.006, turn: true, bones: p => carried(p[1]),
      fine: (x, y) => { const d = e(x, y); return 0.0042 * smooth(0.0145, 0.009, d) + 0.0011 * sin(d * 420 + 1.5 * n3(x * 30, y * 30, i, 3)) * smooth(0.012, 0.02, d) + 0.0022 * max(0, 1 - abs(x) / 0.006); },
      last(t, u, v, side, F) { const d = e(F[0], F[1]), g = n3(F[0] * 60, F[1] * 60, i, 5); t.c = V.mul(V.lerp(own, [0.24, 0.14, 0.32], 0.45), 0.66 + 0.18 * sin(d * 420) + 0.3 * g); mixc(t, [0.47, 0.44, 0.42], smooth(0.0145, 0.007, d) * (0.6 + 0.3 * g), 0.3); mixc(t, [0.012, 0.012, 0.02], smooth(0.0205, 0.0145, d) * smooth(0.0105, 0.0145, d) * 0.7 + smooth(0.4, 0.05, v) * 0.8, 0.5); } });
  }
  return strips(L, { tris2: 60, contact: false });
}
// her corset ends above in a hem of bobbin lace, as if it had been put on this morning
function hem() {
  const L = [], P = 0.047, H = 0.043, thread = (s, w) => { const x = ((((s / P) % 1) + 1) % 1 - 0.5) * P, r = hypot(x, w - 0.0195); return w > 0.0195 && r > 0.0235 ? -1 : min(smooth(0.0082, 0.0108, r), smooth(0.0036, 0.006, hypot(abs(x) - P / 2, w - 0.0165))); };
  for (const s of [1, -1]) {
    const n = 17, Q = u => s * lerp(0.17, 2.96, u), len = [0]; for (let i = 1; i <= n; i++) { const a = Q((i - 1) / n), b = Q(i / n); len.push(len[i - 1] + hypot(sin(a) * laced(a, top(a)) - sin(b) * laced(b, top(b)), cos(a) * laced(a, top(a)) - cos(b) * laced(b, top(b)), top(a) - top(b))); }
    L.push({ nu: n, nv: 1, at: (u, v) => { const q = Q(u), y = top(q) + 0.034 - v * H, r = laced(q, min(y, top(q))) + 0.006 + 0.011 * (1 - v) + 0.012 * smooth(0.35, 0.1, abs(abs(q) - 1.05)); return [sin(q) * r, y, cos(q) * r]; }, flat: (u, v) => { const i = min(n - 1, floor(u * n)); return [lerp(len[i], len[i + 1], u * n - i), (1 - v) * H]; }, paint: { ...LINEN(71, { c: [0.8, 0.77, 0.72] }), lay: LAY.cloth, scl: 14 }, seed: 71, under: 1, thick: 0.002, turn: s < 0, bones: p => carried(p[1]),
      fine: (x, w) => 0.002 * clamp(thread(x, w)), last(t, u, v, side, F) { const k = thread(F[0], F[1]); mixc(t, k < 0 ? [0.62, 0.55, 0.6] : [0.05, 0.035, 0.06], (1 - clamp(k)) * 0.9, 0.7); } });
  }
  return strips(L, { tris2: 40, contact: false });
}
// what is too small to be seen from afar has no version for it
const bare = m => ({ ...m, idx2: new Uint32Array(0) });
function lacing() {
  const L = [], n = 16, y = i => 2.735 + i * 0.0475, side = (i, s) => { const h = y(i); return [s * (gap(h) + 0.014), h, -sqrt(max(0, laced(PI - 0.2, h) ** 2 - (gap(h) + 0.014) ** 2)) - 0.009]; };
  for (let i = 0; i < n; i++) for (const s of [1, -1]) {
    const a = side(i, s), b = side(i + 1, -s), bow = -0.0065 - (s > 0 ? 0.005 : 0), mid = V.add(V.lerp(a, b, 0.5), [0, 0, bow]), d = V.norm(V.sub(b, a)), w = V.norm(V.cross(d, [0, 0, -1])), c = v => V.lerp(V.lerp(a, mid, v), V.lerp(mid, b, v), v);
    L.push({ nu: 1, nv: 2, at: (u, v) => V.add(V.mad(c(v), w, (u - 0.5) * 0.015), [0, 0, -0.001]), flat: (u, v) => [(u - 0.5) * 0.013, v * 0.1], own: (x, l) => [x * 220, l, 0.0055], paint: { ...hemp({ r: 0.006, c: [0.66, 0.6, 0.5], fray: 0.2, seed: 3 }) }, seed: i, turn: true, under: 0, bones: p => carried(p[1]) });
  }
  return bare(strips(L, { tris2: 34, contact: false }));
}
// the brass eyes it goes through, each on its own little plate
const eyelets = () => {
  const L = [];
  for (let i = 0; i < 17; i++) for (const s of [1, -1]) {
    const h = 2.735 + i * 0.0475, r = 0.0135, at = (u, v) => { const x = s * (gap(h) + 0.017) + (u - 0.5) * 2 * r * s, y = h + (0.5 - v) * 2 * r; return [x, y, -sqrt(max(0, laced(PI - 0.2, h) ** 2 - x * x)) - 0.0065]; };
    L.push({ nu: 1, nv: 1, at, flat: (u, v) => [(u - 0.5) * 2 * r, (v - 0.5) * 2 * r], paint: { ...brass({ green: 0.5, seed: 4 }) }, seed: i, turn: s > 0, under: 0, bones: p => carried(p[1]), fine: (x, y) => { const d = hypot(x, y); return 0.0026 * sqrt(max(0, 1 - ((d - 0.0085) / 0.0042) ** 2)) - 0.003 * smooth(0.0055, 0.004, d); },
      last(t, u, v, side, [x, y]) { const d = hypot(x, y); mixc(t, [0.01, 0.01, 0.012], smooth(0.0062, 0.0045, d), 0.7); if (d > 0.0122) { t.c = [0.04, 0.032, 0.05]; t.metal = 0; t.rough = 0.5; } } });
  }
  return bare(strips(L, { tris2: 34, contact: false }));
};
// a ribbon of linen along a line of points, w wide, that turns to face `out`
const ribbon = (pts, w, out, bones, seed, o = {}) => { const C = curve(pts, 24), at = v => { const k = clamp(v) * 24, i = min(23, floor(k)); return V.lerp(C[i], C[i + 1], k - i); }, long = C.slice(1).reduce((s, p, i) => s + V.len(V.sub(p, C[i])), 0);
  return { nu: o.nu || 2, nv: o.nv || 9, at: (u, v) => { const p = at(v), d = V.norm(V.sub(at(v + 0.03), at(v - 0.03))), n = V.norm(out(v)), x = V.norm(V.cross(d, n)), f = (u - 0.5) * w * (o.wide ? o.wide(v) : 1); return V.add(V.mad(p, x, f), V.mul(n, (o.curl || 0.006) * sin(PI * u * 2 + v * 7 + seed))); }, flat: (u, v) => [(u - 0.5) * w, v * long], paint: { ...LINEN(seed, { c: [0.76, 0.74, 0.69], dirt: 0.1 }), lay: LAY.cloth, scl: 14 }, seed, under: 2, thick: 0.004, turn: o.turn, bones,
    fine: (x, y) => 0.0011 * smooth(0.006, 0.0035, w / 2 - abs(x)) + 0.0022 * n3(x * 26, y * 5, seed, seed) + 0.0012 * n3(x * 90, y * 12, seed, seed + 1), last(t, u, v, s, F) { mixc(t, [0.36, 0.33, 0.31], smooth(0.25, -0.35, n3(F[0] * 26, F[1] * 5, seed, seed)) * 0.55); } }; };
function apron() {
  const L = [], y0 = 2.79, r = q => laced(q, y0) + 0.014, B = p => carried(p[1]);
  L.push({ nu: 24, nv: 1, at: (u, v) => { const q = u * TAU + PI, h = y0 + (0.5 - v) * 0.036 + 0.006 * sin(q * 2), k = laced(q, h) + 0.0155 + 0.002 * sin(u * 40); return [sin(q) * k, h, cos(q) * k]; }, flat: (u, v) => [u * 1.2, v * 0.036], paint: { ...LINEN(81), lay: LAY.cloth, scl: 14 }, turn: true, under: 0, bones: B, fine: (x, y) => 0.0016 * n3(x * 5, y * 60, 2, 5) + 0.001 * smooth(0.005, 0.003, min(y, 0.036 - y)) });
  const z = -r(PI) - 0.02, back = () => [0, 0.05, -1];
  for (const s of [1, -1]) {
    // a loop: out, round, and back under itself; and an end that hangs down over the gown
    L.push(ribbon([[s * 0.01, y0 + 0.004, z - 0.012], [s * 0.1, y0 + 0.05, z - 0.048], [s * 0.22, y0 + 0.02, z - 0.058], [s * 0.315, y0 - 0.075, z - 0.034], [s * 0.3, y0 - 0.125, z - 0.024], [s * 0.2, y0 - 0.085, z - 0.03], [s * 0.09, y0 - 0.026, z - 0.014], [s * 0.01, y0 - 0.004, z - 0.002]], 0.088, v => [s * 0.35 * sin(v * PI * 2), 0.55 * cos(v * PI * 2 + 0.4), -1], B, 82 + s, { nv: 12, wide: v => 0.42 + 0.6 * sin(PI * clamp(v)) ** 0.7, turn: s < 0, curl: 0.012 }));
    const far = (y, a) => { const R = outline(y) + 0.098; return [sin(PI + a) * R, y, cos(PI + a) * R]; };
    L.push(ribbon([[s * 0.008, y0 - 0.01, z - 0.012], [s * 0.045, y0 - 0.09, z - 0.06], ...[2.55, 2.38, 2.2, 2.05, s > 0 ? 1.93 : 2.0].map((y, i) => V.add(far(y, s * (0.2 + 0.055 * i)), [0, 0, -0.012 * sin(i * 2 + s)]))], 0.092, v => [s * -0.1, 0.25, -1], p => hangs(p), 86 + s, { nv: 8, wide: v => 0.5 + 0.5 * smooth(0, 0.35, v), turn: s < 0, curl: 0.011 }));
  }
  const knot = make(new Group([ball([0, y0 - 0.004, z - 0.018], [0.03, 0.036, 0.024], { paint: LINEN(89), bone: WAIST, bump: (x, y) => 0.003 * sin(x * 260 + y * 60), amp: 0.004 })]), { name: 'knot', h: 0.005, tris: 44, tris2: 12, hue: 0 });
  return [strips(L, { tris2: 80, contact: false }), knot];
}

export default () => {
  const b = new Group([flesh(), corset()], { k: 0.003 }), front = busk(), all = new Group([b, front], { k: 0.001 });
  const m = make(b, { name: 'trunk', h: 0.0068, tris: 1900, tris2: 340, edge: 0.085, hue: 0, ao: 0.35, melt: 0.05, reach: 0.014 }), n = make(front, { name: 'busk', h: 0.0034, tris: 190, tris2: 40, edge: 0.16, hue: 0, reach: 0.007, shade: b });
  return join(m, n, tabs(), hem(), lacing(), eyelets(), ...apron());
};
