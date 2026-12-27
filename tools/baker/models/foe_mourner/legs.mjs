// Black breeches, buckled at the knee; stockings that were white once, darned by somebody with other wool, a ladder in the right one; and a dead man's best shoes, high in the tongue,
// silver in the buckle, red in the heel. The shoes are the one clean thing in the deep: he has kept them dry all these years.
import { Group, V, ball, bar, box, clamp, cut, drum, fbm, field, hash, lerp, limb, mirror, noise, rope, smooth } from './_s.mjs';
import { join, make } from '../../mesh.mjs';
import { over, silver, stitches, wool } from '../../matter.mjs';
import { RIGHT, RUBBED, creased, folds, hard } from './frame.mjs';
const { min, max, abs, sin, cos, hypot, floor, sqrt, atan2 } = Math;

// ───── breeches
const HIP = [0.092, 2.95, -0.002], KNEE = [0.1095, 2.386, -0.004], about = y => { const t = (HIP[1] - y) / (HIP[1] - KNEE[1]); return [lerp(HIP[0], KNEE[0], t), lerp(HIP[2], KNEE[2], t)]; };
// How the cloth of them hangs: [metres round from the front (+ outward), metres below the hip, …]. Long drags from the fork to the outside of the knee; a bag that has slid down over the
// band and lies on it; and from the band upward the gathers into which it is sewn
const HANG = folds([[-0.1, 0.05, 0.07, 0.2, 0.027, 0.0165, 0.012], [-0.105, 0.09, 0.05, 0.31, 0.027, 0.0175, 0.012], [-0.11, 0.15, 0.0, 0.42, 0.027, 0.016, 0.01], [0.11, 0.06, 0.075, 0.36, 0.03, 0.0135], [0.16, 0.1, 0.13, 0.4, 0.027, 0.0135], [-0.14, 0.08, -0.17, 0.34, 0.027, 0.015], [0.19, 0.2, 0.17, 0.46, 0.024, 0.0125],
  [-0.09, 0.485, 0.09, 0.462, 0.023, 0.017, -0.014], [0.11, 0.44, -0.03, 0.408, 0.022, 0.0135, 0.008], [0.12, 0.5, 0.2, 0.47, 0.02, 0.0145], [-0.1, 0.44, -0.18, 0.485, 0.02, 0.0145],
  ...Array.from({ length: 13 }, (_, i) => { const x = -0.18 + i * 0.03 + 0.012 * (hash(i, 1, 4, 4) - 0.5); return [x, 0.536, x + 0.02 * (hash(i, 2, 4, 4) - 0.5), 0.5 - 0.03 * hash(i, 3, 4, 4), 0.0095, 0.008]; })], 1, 1, 0.18);
const ruck = (x, y, z) => { const [cx, cz] = about(y), a = atan2(x - cx, z - cz); return HANG(a * 0.0625, 2.95 - y) * smooth(2.402, 2.412, y) + 0.0016 * noise(x * 26, y * 20, z * 26, 4); };
const BREECHES = s => over({ ...wool({ c: [0.158, 0.153, 0.16], worn: 0.5, dirt: 0.4, salt: 0.15, seed: 21 + s }), lay: 5, scl: 13 }, { bump: ruck, amp: 0.019, look(t, x, y, z) {
  const [cx, cz] = about(y), n = fbm(x * 9, y * 7, z * 9, 3, 23), g = noise(x * 240, y * 240, z * 240, 24);
  // brown over the knees and the seat, where he has knelt; wet and nearly black low down
  t.c = V.lerp(t.c, RUBBED, 0.5 * smooth(2.55, 2.47, y) * smooth(0.0, 0.05, z) * clamp(0.6 + n));
  t.c = V.lerp(t.c, [0.23, 0.215, 0.2], 0.5 * clamp(0.15 + n));
  t.c = V.mul(t.c, (1 + 0.1 * g) * lerp(0.55, 1.05, smooth(0.15, 0.7, t.ao === undefined ? 1 : t.ao)));
  creased(t, HANG, atan2(x - cx, z - cz) * 0.0625, 2.95 - y);
  t.rough = 0.94 - 0.05 * clamp(n + 0.2);
} });
const SILVER = silver({ tarnish: 0.2, wear: 1, seed: 25 });
function breeches(s) {
  const P = BREECHES(s), B = [[1, -0.12], [24, 0.14], [24, 0.8], [25, 1.05]], S = [], b0 = [KNEE[0], 2.404, KNEE[2]];
  S.push(limb(HIP, KNEE, [[0, 0.038, 0.056], [0.14, 0.049, 0.062], [0.32, 0.0605, 0.0665], [0.6, 0.0605, 0.063], [0.8, 0.062, 0.066], [0.89, 0.0625, 0.0675], [0.945, 0.058, 0.0615], [0.972, 0.049, 0.05], [1, 0.045, 0.046]], { paint: P, bone: B, k: 0.02 }));
  // the band, and its buckle on the outside
  S.push(drum(b0, 0.0535, 0.0165, 0.004, { to: [0.02, 1, 0], paint: stitches({ ...P, bump: null }, { on: { round: 0.0535 }, rows: [-0.0115, 0.0115], every: 0.007, thread: [0.32, 0.29, 0.25] }), bone: [[25, 0], [25, 1]], k: 0.003 }));
  const F = [[0, 0, -1], [0, 1, 0], [1, 0, 0]], c = [b0[0] + 0.0555, 2.404, 0.012];
  for (const [x, y, w, h] of [[-0.0135, 0, 0.0022, 0.0135], [0.0135, 0, 0.0022, 0.0135], [0, 0.0115, 0.0145, 0.0022], [0, -0.0115, 0.0145, 0.0022], [0.001, 0, 0.0014, 0.0115]]) S.push(box(V.add(c, [0, y, -x]), [w, h, 0.0021], 0.001, { F, ...hard(SILVER, 25, 0.0005) }));
  return S;
}

// ───── stockings
const DARN = [[0.6, 2.27, 0.024, 0.03], [-1.7, 2.16, 0.02, 0.022], [2.3, 2.06, 0.02, 0.02]];
const KNIT = right => {
  const W = { ...wool({ knit: true, c: [0.6, 0.585, 0.54], worn: 0.5, dirt: 0.6, salt: 0.2, seed: right ? 28 : 27 }), lay: 26, scl: 9 };
  return over(W, {
    fine(x, y, z) { const a = atan2(x - 0.112, z + 0.03); return 0.0006 * cos(a * 46) + 0.0022 * smooth(0.1, 0.6, noise(a * 1.4, y * 24, 2, 9)) * smooth(2.2, 1.98, y); },
    look(t, x, y, z) {
      const a = atan2(x - 0.112, z + 0.03), n = fbm(x * 12, y * 12, z * 12, 3, 5);
      t.c = V.lerp(t.c, [0.3, 0.285, 0.22], clamp(0.25 + n) * 0.6);
      t.c = V.mul(t.c, 0.8 + 0.32 * (0.5 + 0.5 * cos(a * 46)));
      for (const [q, h, w, l] of right ? DARN.slice(1) : DARN.slice(0, 2)) { const d = min(w - abs((a - q) * 0.045), l - abs(y - h)); if (d > 0) { const g = (floor(a * 0.045 / 0.0028) + floor(y / 0.0028)) & 1; t.c = V.lerp(t.c, g ? [0.33, 0.25, 0.2] : [0.45, 0.4, 0.32], smooth(0, 0.003, d) * 0.9); } }
      if (right) {
        // the ladder: the wales have let go, and only the rungs are left over grey skin
        const w = 0.0075 * smooth(2.0, 2.05, y) * smooth(2.36, 2.24, y) * (0.8 + 0.4 * noise(y * 40, 1, 1, 7)), d = abs((a - 2.1 - 0.1 * sin(y * 11)) * 0.045);
        if (d < w) t.c = V.lerp(t.c, (y * 230) % 1 < 0.42 ? [0.42, 0.41, 0.37] : [0.25, 0.265, 0.29], smooth(w, w - 0.0015, d));
      }
    },
  });
};
const stocking = right => {
  const P = KNIT(right), B = [[25, 0], [25, 1]];
  return [
    limb([0.1125, 1.925, -0.028], [0.111, 2.13, -0.036], [[0, 0.0285, 0.034], [0.18, 0.027, 0.031], [0.6, 0.034, 0.037], [1, 0.0425, 0.044]], { paint: P, bone: B, k: 0.02 }),
    limb([0.111, 2.1, -0.036], [0.1095, 2.41, -0.004], [[0, 0.041, 0.043], [0.4, 0.0475, 0.049], [0.8, 0.0425, 0.0435], [1, 0.036, 0.036]], { paint: P, bone: [[25, 0], [25, 0.8], [24, 1.3]], k: 0.03 }),
    // the calf and the shin under it
    ball([0.114, 2.235, -0.05], [0.035, 0.085, 0.035], { paint: P, bone: 25, k: 0.03 }), bar([0.108, 2.36, 0.03], [0.111, 1.97, -0.003], 0.012, 0.01, { paint: P, bone: 25, k: 0.025 }),
    ball([0.085, 1.962, -0.02], 0.0135, { paint: P, bone: 25, k: 0.014 }), ball([0.139, 1.957, -0.028], 0.0135, { paint: P, bone: 25, k: 0.014 }),
  ];
};

// ───── the shoe. In its own metres: the peg at y 0, the toe at +z
const TURN = 0.12, SO = [0.113, 1.861, -0.02], CT = cos(TURN), ST = sin(TURN), out = (x, y, z) => [SO[0] + x * CT + z * ST, SO[1] + y, SO[2] - x * ST + z * CT], into = (x, y, z) => { const a = x - SO[0], b = z - SO[2]; return [a * CT - b * ST, y - SO[1], a * ST + b * CT]; };
const FF = [[CT, 0, -ST], [0, 1, 0], [ST, 0, CT]], lift = z => 0.034 * smooth(0.055, -0.022, z);
// the outline of the foot from above
const plan = (x, z) => { const h = clamp((z + 0.042) / 0.162), r = lerp(0.0275, 0.0385, smooth(0.15, 0.85, h)) - 0.006 * smooth(0.25, 0.45, h) * smooth(0.7, 0.45, h), d = hypot(x - 0.005 * h, z + 0.042 - h * 0.162) - r, tz = z - 0.12, toe = hypot(x - 0.006, tz * 0.66) - 0.0355; return min(d, max(toe, -tz)) ; };
const POLISH = { c: [0.055, 0.05, 0.052], rough: 0.13, lay: 6, scl: 15.9, fine(x, y, z) { const [X, Y, Z] = into(x, y, z); return -0.0009 * smooth(0.0011, 0.0003, abs(Z - 0.122 + 0.3 * (X * X) / 0.04)) + 0.00055 * sin((Z - 0.055) * 420 + 2 * noise(x * 40, y * 40, z * 40, 3)) * smooth(0.04, 0.06, Z) * smooth(0.1, 0.085, Z) * smooth(0.03, 0.045, Y); }, look(t, x, y, z) { const n = fbm(x * 18, y * 18, z * 18, 3, 6); t.c = V.mul(t.c, 1 + 0.6 * n); t.c = V.lerp(t.c, [0.2, 0.185, 0.18], 0.35 * clamp(t.edge) + 0.22 * smooth(0.35, 0.8, n)); t.rough = clamp(0.12 + 0.12 * n + 0.1 * clamp(-t.form), 0.07, 0.4); const [X, Y, Z] = into(x, y, z); if (abs(abs(Z - 0.122 + 0.3 * (X * X) / 0.04) - 0.0024) < 0.0006 && ((X * 330) % 1 + 1) % 1 < 0.6) t.c = [0.3, 0.27, 0.24]; } };
const WELT = { c: [0.32, 0.22, 0.14], rough: 0.5, lay: 6, scl: 13, look(t) { t.c = V.mul(t.c, 0.8 + 0.4 * noise(t.p[0] * 60, t.p[1] * 200, t.p[2] * 60, 5)); } }, RED = { c: [0.56, 0.075, 0.06], rough: 0.22, lay: 6, scl: 15.9, look(t) { t.c = V.lerp(t.c, [0.25, 0.05, 0.04], 0.6 * clamp(-t.form) + 0.3 * noise(t.p[0] * 50, t.p[1] * 50, t.p[2] * 50, 5)); t.c = V.lerp(t.c, [0.68, 0.45, 0.34], 0.6 * smooth(0.45, 0.9, t.edge)); } };
function shoe() {
  const S = [], b = 25, o = (paint, k = 0.0008) => hard(paint, b, k), F = FF, at = (f, r) => field([...out(0, 0.05, 0.05), r], (x, y, z) => f(...into(x, y, z)), {});
  const put = (f, r, opt) => S.push(field([...out(0, 0.045, 0.05), r], (x, y, z) => f(...into(x, y, z)), opt));
  // heel: curved in like a waist, covered in red leather
  S.push(limb(out(0, 0.037, -0.04), out(0, -0.002, -0.047), [[0, 0.028, 0.03], [0.45, 0.0195, 0.021], [0.85, 0.0205, 0.0215], [1, 0.0225, 0.0235]], { ...o(RED), side: F[0] }), cut(box(out(0, -0.02, -0.045), [0.05, 0.02, 0.05], 0.001, { F, k: 0.0008, paint: WELT, bone: b })));
  put((x, y, z) => max(plan(x, z) - 0.0026, abs(y - lift(z) - 0.0042) - 0.0034), 0.17, o(WELT));
  // the upper: one skin of blacked calf over a last, high at the instep, tight at the heel
  put((x, y, z) => {
    const h = y - lift(z) - 0.0075, w = plan(x, z), top = lerp(0.1, 0.03, smooth(0.0, 0.135, z)) + 0.012 * smooth(-0.035, -0.075, z) - 0.018 * smooth(0.05, 0.0, z) * smooth(-0.07, -0.02, z), k = clamp(h / max(top, 0.01)), inn = (0.0305 * k ** 2.1) * smooth(-0.075, 0.03, z) + 0.004 * k, d = w + inn + 0.0012;
    const q = sqrt(max(d + 0.012, 0) ** 2 + max(h - top + 0.012, 0) ** 2) - 0.012 + min(max(d + 0.012, h - top + 0.012), 0);
    return max(q, -h) * 0.8;
  }, 0.17, { ...o(POLISH), stiff: true });
  // it opens round the ankle
  S.push(cut(ball(out(0, 0.118, -0.034), [0.0255, 0.035, 0.036], { F, k: 0.002, bone: b, paint: { c: [0.05, 0.04, 0.035], rough: 0.8, lay: 6, scl: 9 } })));
  // the tongue stands up and curls over; the two straps cross it under the buckle
  const N = V.norm([0, 0.83, 0.56]), T = V.norm(V.cross([1, 0, 0], N)), turn = v => [v[0] * CT + v[2] * ST, v[1], -v[0] * ST + v[2] * CT], fr = [turn([1, 0, 0]), turn([0, T[1] < 0 ? -T[1] : T[1], T[1] < 0 ? -T[2] : T[2]]), turn(N)];
  S.push(limb(out(0, 0.084, 0.052), out(0, 0.137, 0.026), [[0, 0.021, 0.005], [0.6, 0.025, 0.0042], [1, 0.029, 0.0038]], { ...o(POLISH, 0.004), side: F[0] }), bar(out(-0.024, 0.139, 0.0285), out(0.024, 0.139, 0.0285), 0.0052, 0.0052, o(POLISH, 0.004)));
  const c = out(0, 0.0905, 0.0585);
  S.push(rope([out(0.036, 0.055, 0.02), out(0.029, 0.078, 0.046), out(0.012, 0.0925, 0.056), out(-0.012, 0.0925, 0.056), out(-0.029, 0.078, 0.046), out(-0.036, 0.055, 0.02)], [0.008, 0.01, 0.0095, 0.0095, 0.01, 0.008], { ...o(POLISH, 0.004), n: 12 }));
  for (const [x, y, w, h] of [[-0.0215, 0, 0.0032, 0.0175], [0.0215, 0, 0.0032, 0.0175], [0, 0.0158, 0.0225, 0.0032], [0, -0.0158, 0.0225, 0.0032], [0, 0, 0.0018, 0.016]]) S.push(box(V.add(c, V.add(V.add(V.mul(fr[0], x), V.mul(fr[1], y)), V.mul(fr[2], 0.0085 - 9 * x * x))), [w, h, 0.0026], 0.0014, { F: fr, ...hard(silver({ tarnish: 0.08, wear: 1, seed: 31 }), b, 0.0008) }));
  return S;
}
export const fine = p => (p[1] < 2.02 ? 1.25 : 1);
export default () => {
  const seat = [ball([0, 2.95, -0.006], [0.098, 0.07, 0.076], { paint: BREECHES(3), bone: 1, k: 0.03 })];
  const flesh = mirrored => [1, -1].map(s => limb([s * 0.088, 2.93, -0.002], [s * 0.1095, 2.43, -0.004], [[0, 0.03], [0.3, 0.048], [0.5, 0.05], [1, 0.04]], { paint: { c: [0.42, 0.42, 0.42], rough: 0.4, soft: 0.5, lay: 7, scl: 12 }, bone: s > 0 ? [[1, -0.1], [24, 0.14], [24, 0.82], [25, 1.05]] : [[1, -0.1], [27, 0.14], [27, 0.82], [28, 1.05]] }));
  const two = f => [new Group(f(0), { k: 0.004 }), mirror(new Group(f(1), { k: 0.004 }), RIGHT)];
  return join(
    make(new Group([...seat, ...two(breeches)], { k: 0.03 }), { h: 0.0046, tris: 1040, tris2: 190, edge: 0.062, hue: 0, name: 'breeches' }),
    ...two(stocking).map(g => make(g, { h: 0.0042, tris: 250, tris2: 50, edge: 0.08, hue: 0, name: 'stocking' })),
    ...two(shoe).map(g => make(g, { h: 0.0028, tris: 330, tris2: 88, hue: 0, melt: 0, name: 'shoe' })),
    ...flesh().map(l => make(new Group([l]), { h: 0.009, tris: 200, tris2: 34, edge: 0.062, hue: 0, name: 'thigh' })),
  );
};
