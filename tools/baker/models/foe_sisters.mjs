// Vael and Vesper, who share a lantern. Forty years in the two towers of the Long Kelp have made each of them half of a lighthouse:
// where the eyes were there is a lens, and it is dark unless she has the lamp.
//   Vael    tall and thin, in an ochre oilskin and sou'wester, with the lamplighter's pole
//   Vesper  broad, in navy wool and an apron, with the clock weight that used to turn the light, and Vael's red gloves
import { Group, field, plate } from '../sdf.mjs';
import { join, make } from '../mesh.mjs';
import { LAY, M, TAU, V, ball, bar, barnacles, boot, box, clamp, cut, drum, fbm, fist, hash, hung, lathe, lerp, limb, mix, noise, ring, rope, rumple, smooth, stain } from './_parts.mjs';
const { sin, cos, abs, max, min, atan2, hypot, PI } = Math;

const BODY = [[0, 0, 0, -1], [0, 1.1, 0, 0], [0, 1.26, 0, 1], [0, 1.46, -0.01, 2], [0, 1.72, -0.03, 3], [0, 1.86, 0, 4], [0.04, 1.64, -0.01, 3], [0.19, 1.63, -0.02, 6], [0.42, 1.36, -0.03, 7], [0.645, 1.1, 0.01, 8], [-0.04, 1.64, -0.01, 3], [-0.19, 1.63, -0.02, 10], [-0.42, 1.36, -0.03, 11], [-0.645, 1.1, 0.01, 12], [0.095, 1.06, 0, 1], [0.125, 0.58, 0.03, 14], [0.135, 0.12, -0.04, 15], [0.145, 0.035, 0.12, 16], [-0.095, 1.06, 0, 1], [-0.125, 0.58, 0.03, 18], [-0.135, 0.12, -0.04, 19], [-0.145, 0.035, 0.12, 20]];
const chain = (from, pts) => pts.map((p, i) => [...p, i ? -2 : from]);
// 22-37 four locks of hair · 38 the chest · 39-54 four strips of the coat · 55-58 the shawl behind · 59 the fingers of the left hand · 60 the jaw
function rig(hair) {
  const B = BODY.map(b => b.slice());
  const add = L => L.forEach(b => B.push([b[0], b[1], b[2], b[3] === -2 ? B.length - 1 : b[3]]));
  hair.forEach(h => add(chain(5, h)));
  add([[0, 1.445, -0.022, 3]]);
  for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) add(chain(1, [0, 1, 2, 3].map(i => [x * (0.1 + 0.022 * i), 1.075 - 0.24 * i, z * (0.09 + 0.026 * i)])));
  add(chain(3, [[0, 1.5, -0.17], [0, 1.27, -0.2], [0, 1.05, -0.21], [0, 0.83, -0.22]]));
  add([[0.71, 1.02, 0.02, 9], [0, 1.915, 0.02, 5]]);
  return B;
}
const COAT = [39, 43, 47, 51].map((b, i) => ({ a: [0.8, -0.8, 2.35, -2.35][i], bones: [b, b + 1, b + 2, b + 3], ys: [1.075, 0.835, 0.595, 0.355] }));
const flip = { 6: 10, 7: 11, 8: 12, 9: 13, 14: 18, 15: 19, 16: 20, 17: 21 };

// ───── what every keeper of a light has under the coat
function legs(o) {
  const L = [];
  for (const s of [1, -1]) {
    const b = s > 0 ? 14 : 18, x = s;
    L.push(limb([x * 0.09, 1.08, 0], [x * 0.125, 0.58, 0.03], [[0, 0.09 * o.w, 0.1 * o.w], [0.5, 0.075 * o.w, 0.08 * o.w], [1, 0.055 * o.w, 0.06 * o.w]], { k: 0.03, paint: o.hose, bone: [[b, 0], [b, 0.8], [b + 1, 1.1]] }));
    L.push(limb([x * 0.125, 0.58, 0.03], [x * 0.135, 0.12, -0.03], [[0, 0.052 * o.w, 0.057 * o.w], [0.3, 0.054 * o.w, 0.062 * o.w], [1, 0.036 * o.w, 0.04 * o.w]], { k: 0.03, paint: o.hose, bone: b + 1 }));
    L.push(boot([x * 0.135, 0.12, -0.04], [x * 0.145, 0.035, 0.12], { shin: b + 1, foot: b + 2, toe: b + 3, paint: o.boot, up: o.up, w: o.w * 0.98 }));
  }
  return L;
}
// a face to the bridge of the nose. Above it there is only the lens
function face(o) {
  const skin = mix(M.skin, { c: o.skin, tone: (x, y, z) => {
    const k = stain(0.35, 16, 8)(x, y, z), lip = smooth(0.02, 0.006, hypot((y - 1.9) * 1.4, max(0, abs(x) - 0.018)));
    return [k * lerp(1, 0.72, lip), k * lerp(1, 0.42, lip), k * lerp(1, 0.46, lip)];
  } }), wrinkle = (x, y, z) => 0.0016 * sin((y * 1.1 + abs(x) * 0.7) * 420 + 5 * noise(x * 40, y * 40, z * 40)) * smooth(0.02, 0.05, abs(x)) + 0.0012 * noise(x * 90, y * 90, z * 90, 4);
  const S = { paint: skin, bump: wrinkle, amp: 0.003, bone: 5 }, J = { ...S, bone: 60 };
  return [
    ball([0, 1.985, -0.012], [0.082, 0.108, 0.1], S),
    ball([0, 1.94, 0.028], [0.064, 0.055, 0.066], { ...S, k: 0.03 }),
    ...[1, -1].map(s => ball([s * 0.044, 1.942, 0.062], [0.021, 0.016, 0.02], { ...S, k: 0.022 })),
    // the nose
    bar([0, 1.95, 0.098], [0, 1.937, 0.113], 0.009, 0.0125, { ...S, k: 0.014 }),
    ...[1, -1].map(s => ball([s * 0.011, 1.932, 0.107], 0.0085, { ...S, k: 0.007 })),
    ...[1, -1].map(s => cut(ball([s * 0.007, 1.927, 0.113], 0.0042), { k: 0.004 })),
    // the upper lip, then the jaw, which is a bone of its own
    ball([0, 1.912, 0.084], [0.032, 0.012, 0.024], { ...S, k: 0.014 }),
    ball([0, 1.888, 0.03], [0.053, 0.032, 0.06], { ...J, k: 0.014 }),
    ball([0, 1.868, 0.077], [0.024, 0.02, 0.022], { ...J, k: 0.026 }),
    ball([0, 1.893, 0.08], [0.027, 0.0095, 0.022], { ...J, k: 0.008 }),
    ...[1, -1].map(s => cut(rope([[s * 0.026, 1.93, 0.096], [s * 0.038, 1.908, 0.082], [s * 0.037, 1.885, 0.074]], 0.0038), { k: 0.009 })),
    // the mouth
    cut(field([0, 1.9025, 0.095, 0.05], (x, y, z) => max(abs(y - 1.9025 + x * x * 5 * o.smile) - 0.0032 * smooth(0.034, 0.02, abs(x)), abs(x) - 0.033, 0.055 - z)), { k: 0.004, paint: { c: [0.03, 0.008, 0.01], rough: 0.4, lay: LAY.flesh, scl: 8 }, bone: 60 }),
    // the neck
    limb([0, 1.62, -0.03], [0, 1.9, -0.012], [[0, 0.062, 0.062], [0.5, 0.045, 0.047], [1, 0.05, 0.055]], { paint: skin, k: 0.03, bone: [[3, 0], [4, 0.35], [5, 0.9]], bump: (x, y, z) => 0.003 * Math.pow(abs(sin(atan2(x, z) * 5)), 6), amp: 0.004 }),
  ];
}
// a Fresnel lens where the eyes were: glass steps round a bull's-eye, in a brass rim screwed to the bone
function lens(o) {
  const c = [0, 1.998, 0.078], F = [[1, 0, 0], [0, 0, 1], [0, -1, 0]], R = 0.058, tilt = V.norm([0, 0.08, 1]), at = { to: tilt, side: [1, 0, 0] };
  const step = r => (r < 0.021 ? 0.02 * (1 - (r / 0.021) ** 2 * 0.55) : (0.014 - 0.006 * (r / R)) * (0.45 + 0.75 * (1 - ((r - 0.021) / 0.0105) % 1)));
  const glass = { c: o.glass, rough: 0.12, glow: 1, soft: 0.8, lay: LAY.glass, scl: 6, tone: (x, y, z) => {
    const r = hypot(x, y - c[1]), k = 0.75 + 0.35 * smooth(0.03, 0, r);
    return o.crack ? k * (1 - 0.75 * smooth(0.0018, 0.0006, min(...o.crack.map(([a, b]) => seg(x, y - c[1], a, b))))) : k;
  } };
  const out = [
    drum(c, R + 0.011, 0.016, 0.004, { ...at, paint: M.brass, bone: 5, k: 0.004 }),
    ring(V.mad(c, tilt, 0.016), R + 0.007, 0.0065, { ...at, paint: M.brass, bone: 5, k: 0.003 }),
    field([...c, R + 0.03], (x, y, z) => {
      const p = V.sub([x, y, z], c), h = V.dot(p, tilt), r = Math.sqrt(max(0, V.dot(p, p) - h * h));
      return max((h - 0.012 - step(r)) * 0.55, r - R, -h - 0.01);
    }, { paint: glass, bone: 5, k: 0.001 }),
  ];
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * TAU, p = V.add(c, [cos(a) * (R + 0.008), sin(a) * (R + 0.008), 0.02 - 0.08 * sin(a) * (R + 0.008)]);
    out.push(ball(p, [0.0046, 0.0046, 0.0036], { paint: mix(M.iron, { c: [0.16, 0.12, 0.09] }), bone: 5, k: 0.001 }));
  }
  return out;
}
const seg = (x, y, a, b) => {
  const u = b[0] - a[0], v = b[1] - a[1], t = clamp(((x - a[0]) * u + (y - a[1]) * v) / (u * u + v * v));
  return hypot(x - a[0] - u * t, y - a[1] - v * t);
};
// hair in locks that follow their bones
function locks(H, base, o) {
  const L = [];
  H.forEach((h, i) => {
    const b = 22 + i * 4;
    for (let k = 0; k < o.n; k++) {
      const q = j => hash(i, k, j, 21) - 0.5, wide = o.wide, pts = h.map((p, j) => [p[0] + q(1) * wide * (1 + j * 0.45) + 0.012 * sin(j * 2.1 + k * 2 + i), p[1] - (j === 3 ? q(3) * 0.1 : 0), p[2] + q(2) * wide * 0.7 * (1 + j * 0.3) + 0.01 * cos(j * 1.7 + k)]), end = V.add(pts[3], [q(5) * 0.05, -0.12 - 0.09 * q(4), q(6) * 0.04]);
      L.push(rope([V.add(h[0], [q(1) * wide * 0.7, 0.02, q(2) * wide * 0.5]), ...pts.slice(1), end], [0.013, 0.015, 0.012, 0.0095, 0.002].map(r => r * (o.thin || 1) * (0.6 + 0.7 * hash(i, k, 9, 2))), { n: 12, k: 0.007, paint: o.paint, bone: [[b, 0], [b + 1, 0.25], [b + 2, 0.5], [b + 3, 0.78], [b + 3, 1]] }));
    }
  });
  return L;
}
const HAIR = { c: [0.34, 0.335, 0.32], rough: 0.55, soft: 0.3, lay: LAY.rope, scl: 13, tone: stain(0.6, 18, 12) };
const wear = o => v => {
  // edges rubbed pale, creases dark and wet
  if (o.lens && v.glow > 0.5) return;
  const k = v.edge > 0 ? 1 + v.edge * (v.metal > 0.5 ? 1.4 : 0.55) : 1 + v.edge * 0.55;
  for (let i = 0; i < 3; i++) v.c[i] *= k;
  v.rough = clamp(v.rough - max(0, v.edge) * 0.12 * (v.metal > 0.5 ? 1.6 : 0.3), 0.1, 1);
  // the tide mark: weed and slime climb from the hem
  const w = smooth(0.62, 0.1, v.p[1] + 0.12 * noise(v.p[0] * 9, v.p[1] * 5, v.p[2] * 9, 2)) * 0.6;
  v.c[0] = lerp(v.c[0], 0.035, w);
  v.c[1] = lerp(v.c[1], 0.055, w);
  v.c[2] = lerp(v.c[2], 0.038, w);
  v.rough = lerp(v.rough, 0.35, w);
};

// ───── Vael
function vael() {
  const HL = [[[0.05, 1.93, -0.075], [0.075, 1.7, -0.13], [0.085, 1.47, -0.16], [0.09, 1.24, -0.17]], [[-0.05, 1.93, -0.075], [-0.075, 1.7, -0.13], [-0.085, 1.47, -0.16], [-0.09, 1.24, -0.17]], [[0.083, 1.95, 0.005], [0.105, 1.74, 0.035], [0.115, 1.55, 0.085], [0.11, 1.36, 0.1]], [[-0.083, 1.95, 0.005], [-0.105, 1.74, 0.035], [-0.115, 1.55, 0.085], [-0.11, 1.36, 0.1]]];
  const oil = { c: [0.4, 0.215, 0.045], rough: 0.4, lay: LAY.oilskin, scl: 3.4, tone: (x, y, z) => {
    const k = stain(0.6, 5, 2)(x, y, z), g = smooth(0.52, 0.72, fbm(x * 7, y * 4, z * 7, 4, 31));
    return [k * lerp(1, 0.42, g), k * lerp(1, 0.52, g), k * lerp(1, 1.1, g)];
  } }, lining = mix(M.leather, { c: [0.05, 0.055, 0.06], lay: LAY.wool });
  const fold = (f, a) => (x, y, z) => a * sin(atan2(x, z) * f + y * 9 + 2.5 * noise(x * 7, y * 5, z * 7, 6)) + a * 0.7 * noise(x * 16, y * 13, z * 16, 9);
  const trunk = [[1, 0], [2, 0.32], [3, 0.7]];
  const B = [
    legs({ w: 0.92, hose: { c: [0.12, 0.11, 0.1], rough: 0.95, lay: LAY.wool, scl: 7, tone: stain(0.4, 9, 1) }, boot: mix(M.leather, { c: [0.05, 0.034, 0.026] }), up: 0.27 }),
    limb([0, 1.03, 0], [0, 1.64, -0.012], [[0, 0.145, 0.115], [0.25, 0.122, 0.1], [0.68, 0.155, 0.118], [0.9, 0.15, 0.095], [1, 0.1, 0.075]], { paint: oil, k: 0.03, bone: trunk, bump: fold(5, 0.005), amp: 0.01 }),
    // buttoned flap down the front
    box([0.028, 1.33, 0.108], [0.034, 0.25, 0.012], 0.008, { paint: oil, k: 0.01, bone: trunk, bump: (x, y, z) => 0.004 * noise(x * 20, y * 16, z * 9), amp: 0.005 }),
    ...[1.15, 1.28, 1.41, 1.54].map((y, i) => [box([0.05, y, 0.126], [0.026, 0.0055, 0.0045], 0.003, { paint: M.rope, k: 0.002, bone: i < 1 ? 1 : i < 2 ? 2 : 3 }), bar([0.028, y - 0.02, 0.127], [0.028, y + 0.02, 0.127], 0.0075, 0.0075, { paint: M.wood, k: 0.002, bone: i < 1 ? 1 : i < 2 ? 2 : 3 })]),
    // belt, with the scissors for the wick
    ring([0, 1.115, 0], 0.13, 0.012, { paint: M.leather, k: 0.004, bone: 1 }),
    box([-0.02, 1.115, 0.137], [0.026, 0.021, 0.006], 0.004, { paint: M.brass, k: 0.002, bone: 1 }),
    ...[-1, 1].map(s => [bar([-0.142 + s * 0.014, 0.93, 0.055], [-0.142 - s * 0.008, 1.05, 0.06], 0.003, 0.006, { paint: M.iron, k: 0.003, bone: 1 }), ring([-0.142 - s * 0.018, 1.075, 0.06], 0.014, 0.004, { to: [1, 0, 0.4], paint: M.brass, k: 0.002, bone: 1 })]),
    // collar up
    lathe([0, 1.63, -0.02], [[0.1, -0.03], [0.088, 0.03], [0.1, 0.1]], [0.012, 0.01, 0.007], { paint: oil, k: 0.018, bone: [[3, 0], [3, 0.4], [4, 1]], warp: (a, y) => 0.012 * sin(a * 3) - 0.03 * smooth(0.5, 0, abs(a)) * smooth(0, 0.1, y), reach: 0.04 }),
  ];
  const cape = lathe([0, 1.42, -0.012], [[0.262, -0.01], [0.238, 0.06], [0.178, 0.19], [0.085, 0.25]], [0.007, 0.007, 0.01], { paint: oil, k: 0.012, warp: (a, y) => 0.02 * abs(sin(a)) - 0.075 * cos(a) ** 2 * smooth(0.25, 0, y) + 0.012 * sin(a * 9 + 1) * smooth(0.2, 0, y), reach: 0.14, lift: a => -0.05 * cos(a) ** 2 + 0.02 * noise(a * 3 + 9, 1, 2) + 0.012 * sin(a * 11), bone: 3 });
  B.push(cape);
  for (const s of [1, -1]) {
    const c = s > 0 ? 6 : 10;
    B.push(
      limb([s * 0.14, 1.62, -0.018], [s * 0.42, 1.36, -0.03], [[0, 0.075, 0.078], [0.5, 0.064, 0.066], [1, 0.054, 0.056]], { paint: oil, k: 0.045, bone: [[c, 0], [c + 1, 0.28], [c + 1, 0.85], [c + 2, 1.15]], bump: rumple(0.0065), amp: 0.01 }),
      limb([s * 0.42, 1.36, -0.03], [s * 0.612, 1.138, 0.004], [[0, 0.055, 0.058], [0.4, 0.052, 0.056], [0.86, 0.062, 0.07], [1, 0.066, 0.076]], { paint: oil, k: 0.022, bone: c + 2, bump: rumple(0.006, 52), amp: 0.01 }),
      cut(bar([s * 0.6, 1.15, 0.004], [s * 0.66, 1.08, 0.012], 0.052, 0.062), { k: 0.004, paint: lining, bone: c + 2 }),
      bar([s * 0.55, 1.21, -0.004], [s * 0.645, 1.1, 0.01], 0.031, 0.024, { paint: mix(M.skin, { c: [0.36, 0.33, 0.3] }), k: 0.004, bone: [[c + 2, 0], [c + 3, 1]] }),
    );
  }
  // the rope for the lamp, coiled from the right shoulder to the left hip
  for (let i = 0; i < 5; i++) {
    const t = i / 4 - 0.5, n = V.norm([0.62, 0.72, 0.1 * t]);
    B.push(ring([0.012 + 0.03 * t, 1.36 + 0.055 * t, 0.002], 0.232 + 0.006 * sin(i * 2.4), 0.0105, { to: n, k: 0.003, paint: M.rope, bone: 3, F: undefined }));
  }
  B.push(barnacles(26, (i, q) => {
    const a = 1.2 + q(1) * 2.4, y = q(2);
    return [[sin(a) * lerp(0.255, 0.16, y), 1.44 + y * 0.17, cos(a) * lerp(0.2, 0.12, y) - 0.012], V.norm([sin(a), 0.6, cos(a)]), 3];
  }, { r: 0.013 }));
  const body = make(new Group(B, { k: 0.006 }), { h: 0.0072, tris: 13500, tris2: 2100, name: 'vael, body', touch: wear({}) });
  // coat tails, split behind and open in front
  const skirt = side => hung({
    strands: COAT, root: 1, top: 1.125, foot: 0.3, from: side > 0 ? 0.16 : PI + 0.05, to: side > 0 ? PI - 0.05 : TAU - 0.16, nu: 30, nv: 13, belt: 0.16,
    radius: (v, a) => [lerp(0.138, 0.262, max(v, 0) ** 0.8), lerp(0.112, 0.235, max(v, 0) ** 0.8)],
    folds: (a, v) => (0.02 * sin(a * 7 + 0.6) + 0.011 * sin(a * 13 + 2)) * smooth(0.05, 0.8, v),
    hem: a => 0.05 * noise(a * 3, 2, 1) + 0.035 * abs(sin(a * 9)) + 0.05 * smooth(0.9, 0, abs(a > PI ? a - TAU : a)),
    look: (u, v, s, a) => {
      const p = [sin(a) * 0.2, 1.1 - v * 0.8, cos(a) * 0.2], t = oil.tone(...p), w = smooth(0.45, 1, v + 0.2 * noise(p[0] * 9, p[1] * 5, p[2] * 9, 2)) * 0.65, c = s ? lining.c : oil.c.map((q, i) => q * t[i]), f = sin(a * 7 + 0.6);
      return { c: [lerp(c[0], 0.03, w), lerp(c[1], 0.045, w), lerp(c[2], 0.032, w)], rough: s ? 0.9 : lerp(0.4, 0.3, w), ao: s ? 0.35 : 0.72 + 0.28 * smooth(-0.8, 0.6, f), lay: s ? LAY.wool : LAY.oilskin, scl: 3.4, soft: 0.05 };
    },
  });
  // the head
  const brim = lathe([0, 2.035, -0.012], [[0.002, 0.098], [0.05, 0.088], [0.086, 0.045], [0.097, 0], [0.122, -0.016], [0.142, -0.045]], [0.009, 0.008, 0.0065], { to: V.norm([0, 1, -0.2]), paint: oil, k: 0.006, bone: 5, reach: 0.2, lift: a => 0.03 * smooth(1.3, 0, abs(a)), warp: (a, y) => 0.15 * smooth(1.2, 3.0, abs(a)) * smooth(0.02, -0.045, y) + 0.004 * sin(a * 6 + y * 40) });
  const H = new Group([face({ skin: [0.44, 0.4, 0.35], smile: 0.7 }), lens({ glass: [0.2, 0.135, 0.055] }), locks(HL, 0, { n: 8, wide: 0.06, paint: HAIR }), brim,
    ...[0, 1, 2, 3, 4, 5].map(i => bar(V.add([0, 2.035, -0.012], [sin((i / 6) * TAU) * 0.092, 0.03, cos((i / 6) * TAU) * 0.092]), [0, 2.136, -0.022], 0.0035, 0.003, { paint: oil, k: 0.006, bone: 5 })),
    ring([0, 2.042, -0.013], 0.1, 0.0055, { to: V.norm([0, 1, -0.2]), paint: M.leather, k: 0.003, bone: 5 }),
    // the strap under the chin
    ...[1, -1].map(s => rope([[s * 0.094, 2.02, 0.01], [s * 0.078, 1.93, 0.02], [s * 0.04, 1.862, 0.04], [0, 1.848, 0.052]], 0.0045, { paint: M.leather, k: 0.003, bone: [[5, 0], [5, 0.4], [60, 0.8]] })),
  ], { k: 0.004 });
  const head = make(H, { h: 0.0042, tris: 9500, tris2: 1400, name: 'vael, head', touch: wear({ lens: 1 }) });
  // hands, and the pole that lights a lamp and puts it out
  const gR = [-0.723, 1.01, 0.024], gL = [0.723, 1.01, 0.024], bare = mix(M.skin, { c: [0.42, 0.385, 0.34] }), nail = { c: [0.2, 0.17, 0.13], rough: 0.35, lay: LAY.ivory, scl: 9 };
  const z = d => [gR[0], gR[1], gR[2] + d], T = [
    fist(-1, gR, [-0.645, 1.1, 0.01], { bone: 13, paint: bare, r: 0.0125, grip: 0.0165, nails: nail }), fist(1, gL, [0.645, 1.1, 0.01], { bone: 9, curl: 59, paint: bare, r: 0.0125, grip: 0.0165, nails: nail }),
    bar(z(-0.62), z(1.13), 0.0165, 0.0135, { paint: M.wood, bone: 13, bump: (x, y, q) => 0.0012 * noise(x * 60, y * 60, q * 9), amp: 0.002 }),
    ...[-0.6, -0.16, 0.14, 0.62, 1.06].map(d => drum(z(d), 0.02, d > 1 ? 0.075 : 0.016, 0.003, { to: [0, 0, 1], paint: M.brass, bone: 13, k: 0.002 })),
    ball(z(-0.64), 0.025, { paint: M.brass, bone: 13, k: 0.006 }),
    ...[0, 1, 2, 3, 4, 5].map(i => ring(z(-0.1 + i * 0.012 + 0.16), 0.0175, 0.005, { to: [0.1, 0, 1], paint: M.rope, bone: 13, k: 0.002 })),
    // the pike for the wick, the hook for the lamp, the cone to put it out
    limb(z(1.1), z(1.44), [[0, 0.013, 0.013], [0.18, 0.02, 0.011], [0.7, 0.012, 0.006], [1, 0.002, 0.002]], { paint: M.iron, bone: 13, k: 0.006 }),
    rope([z(1.12), V.add(z(1.19), [0, -0.05, 0]), V.add(z(1.16), [0, -0.105, 0]), V.add(z(1.09), [0, -0.105, 0]), V.add(z(1.06), [0, -0.075, 0])], [0.011, 0.01, 0.009, 0.007, 0.002], { paint: M.iron, bone: 13, k: 0.006 }),
    bar(z(1.1), V.add(z(1.1), [0, 0.07, 0]), 0.007, 0.007, { paint: M.brass, bone: 13, k: 0.006 }),
    lathe(V.add(z(1.1), [0, 0.078, 0]), [[0.004, 0.0], [0.016, 0.022], [0.026, 0.066], [0.034, 0.075]], 0.003, { to: [0, 0.25, 1], paint: M.brass, bone: 13, k: 0.004 }),
  ];
  const tool = make(new Group(T, { k: 0.004 }), { h: 0.0046, tris: 4600, tris2: 700, name: 'vael, hands and pole', touch: wear({}) });
  return [join(body, skirt(1), skirt(-1), head, tool), rig(HL)];
}

// ───── Vesper
function vesper() {
  const plait = [[0, 1.9, -0.1], [0.03, 1.68, -0.185], [0.05, 1.45, -0.215], [0.055, 1.22, -0.225]], HL = [plait, [[-0.04, 1.93, -0.07], [-0.09, 1.76, -0.1], [-0.12, 1.6, -0.11], [-0.13, 1.46, -0.11]], [[0.07, 1.96, 0.045], [0.093, 1.8, 0.075], [0.1, 1.66, 0.105], [0.1, 1.54, 0.11]], [[-0.07, 1.96, 0.045], [-0.093, 1.8, 0.075], [-0.1, 1.66, 0.105], [-0.1, 1.54, 0.11]]];
  const rib = (f, a) => (x, y, z) => a * abs(sin(atan2(x, z) * f));
  const navy = { c: [0.036, 0.062, 0.115], rough: 0.92, lay: LAY.wool, scl: 5, tone: stain(0.6, 5, 2) }, shawl = { c: [0.27, 0.255, 0.25], rough: 0.95, lay: LAY.wool, scl: 4, tone: (x, y, z) => {
    const k = stain(0.45, 6, 3)(x, y, z), b = smooth(0.35, 0.45, abs((((y * 13 + abs(x) * 5) % 1) + 1) % 1 - 0.5));
    return [k * lerp(1, 0.4, b), k * lerp(1, 0.46, b), k * lerp(1, 0.66, b)];
  } }, red = { c: [0.4, 0.05, 0.035], rough: 0.95, lay: LAY.wool, scl: 9, tone: stain(0.45, 14, 5) }, linen = { c: [0.42, 0.39, 0.32], rough: 0.9, lay: LAY.cloth, scl: 5, tone: stain(0.7, 6, 14) };
  const trunk = [[1, 0], [2, 0.32], [3, 0.7]];
  const B = [
    legs({ w: 1.02, hose: { c: [0.05, 0.05, 0.055], rough: 0.95, lay: LAY.wool, scl: 7, tone: stain(0.4, 9, 1) }, boot: mix(M.leather, { c: [0.045, 0.034, 0.03] }), up: 0.17 }),
    limb([0, 1.02, 0], [0, 1.64, -0.012], [[0, 0.165, 0.14], [0.28, 0.155, 0.135], [0.62, 0.172, 0.148], [0.9, 0.16, 0.108], [1, 0.11, 0.08]], { paint: navy, k: 0.03, bone: trunk, bump: rib(22, 0.004), amp: 0.006 }),
    ring([0, 1.12, 0.002], 0.158, 0.0125, { paint: linen, k: 0.004, bone: 1 }),
    // everything she might need on watch: the keys, the mug, the soup pot
    ring([-0.165, 1.04, 0.07], 0.034, 0.0035, { to: [1, 0, 0.35], paint: M.iron, k: 0.002, bone: 1 }),
    ...[0, 1, 2, 3].map(i => {
      const x = -0.172 + 0.006 * i, a = [x, 1.008, 0.05 + 0.013 * i], b = [x - 0.004, 0.9 - 0.012 * (i % 2), 0.035 + 0.02 * i];
      return [bar(a, b, 0.0045, 0.004, { paint: i & 1 ? M.brass : M.iron, k: 0.002, bone: 1 }), box(V.add(b, [0, 0.012, 0.012]), [0.003, 0.012, 0.012], 0.001, { paint: i & 1 ? M.brass : M.iron, k: 0.002, bone: 1 }), ring(a, 0.011, 0.0035, { to: [1, 0, 0], paint: i & 1 ? M.brass : M.iron, k: 0.002, bone: 1 })];
    }),
    lathe([0.2, 0.93, -0.085], [[0.004, 0], [0.068, 0.006], [0.082, 0.05], [0.074, 0.098], [0.085, 0.106]], 0.006, { paint: mix(M.iron, { c: [0.05, 0.05, 0.052], rough: 0.5 }), k: 0.003, bone: 1 }),
    lathe([0.2, 1.036, -0.085], [[0.004, 0.022], [0.05, 0.012], [0.082, 0]], 0.005, { paint: mix(M.iron, { c: [0.07, 0.065, 0.06] }), k: 0.002, bone: 1 }),
    ball([0.2, 1.068, -0.085], 0.011, { paint: M.wood, k: 0.003, bone: 1 }),
    rope([[0.2, 1.02, -0.0], [0.19, 1.1, -0.03], [0.17, 1.13, -0.08], [0.19, 1.1, -0.14], [0.2, 1.02, -0.17]], 0.005, { paint: M.iron, k: 0.002, bone: 1 }),
    // roll of the jersey at the neck
    lathe([0, 1.66, -0.022], [[0.085, 0], [0.078, 0.03], [0.074, 0.06]], [0.016, 0.018, 0.014], { paint: navy, k: 0.012, bone: [[3, 0], [4, 1]], warp: (a, y) => 0.003 * abs(sin(a * 14)), reach: 0.02 }),
    // the shawl: over both shoulders, crossed on the chest and tucked in
    lathe([0, 1.4, -0.012], [[0.265, 0], [0.25, 0.09], [0.19, 0.2], [0.095, 0.265]], [0.011, 0.012, 0.016], { paint: shawl, k: 0.016, warp: (a, y) => 0.024 * abs(sin(a)) - 0.07 * cos(a) ** 2 * smooth(0.25, 0, y) + 0.012 * sin(a * 8) * smooth(0.22, 0, y), reach: 0.16, lift: a => -0.085 * cos(a) ** 2 + 0.012 * sin(a * 5), bone: 3 }),
    ...[1, -1].map(s => limb([s * 0.135, 1.6, 0.05], [-s * 0.07, 1.16, 0.142], [[0, 0.075, 0.022], [0.5, 0.07, 0.024], [1, 0.045, 0.018]], { side: [1, 0.35 * s, 0], paint: shawl, k: 0.012, bone: [[1, 0.9], [2, 0.7], [3, 0.35]], bump: (x, y, z) => 0.005 * sin((x * s + y * 0.45) * 95 + 2 * noise(x * 9, y * 9, z * 9)), amp: 0.007 })),
    box([0, 1.4, 0.163], [0.021, 0.021, 0.005], 0.004, { to: [1, 1, 0], side: [1, -1, 0], paint: M.brass, k: 0.004, bone: 38 }),
    ball([0, 1.4, 0.168], [0.014, 0.014, 0.009], { paint: { c: [0.1, 0.2, 0.34], rough: 0.1, glow: 0.25, soft: 0.5, lay: LAY.glass, scl: 6 }, k: 0.002, bone: 38 }),
  ];
  for (const s of [1, -1]) {
    const c = s > 0 ? 6 : 10, R = rumple(0.006, 40);
    B.push(
      limb([s * 0.14, 1.62, -0.018], [s * 0.42, 1.36, -0.03], [[0, 0.085, 0.092], [0.5, 0.075, 0.08], [1, 0.063, 0.066]], { paint: navy, k: 0.045, bone: [[c, 0], [c + 1, 0.28], [c + 1, 0.85], [c + 2, 1.15]], bump: R, amp: 0.01 }),
      limb([s * 0.42, 1.36, -0.03], [s * 0.6, 1.152, 0.002], [[0, 0.064, 0.067], [0.45, 0.066, 0.07], [1, 0.045, 0.05]], { paint: navy, k: 0.022, bone: c + 2, bump: R, amp: 0.01 }),
      // rolled cuff, and the long knitted cuffs of gloves that are not hers
      ring([s * 0.565, 1.193, -0.002], 0.05, 0.015, { to: [s * 0.65, -0.755, 0.1], paint: navy, k: 0.01, bone: c + 2 }),
      limb([s * 0.57, 1.187, 0], [s * 0.645, 1.1, 0.01], [[0, 0.042, 0.046], [1, 0.029, 0.034]], { paint: red, k: 0.004, bone: [[c + 2, 0], [c + 3, 1]], bump: (x, y, z) => 0.0025 * sin((abs(x) * 0.65 - y * 0.76) * 420), amp: 0.003 }),
    );
  }
  B.push(barnacles(30, (i, q) => {
    const a = -1.2 - q(1) * 2.6, y = q(2);
    return [[sin(a) * lerp(0.285, 0.18, y), 1.42 + y * 0.18, cos(a) * lerp(0.225, 0.13, y) - 0.012], V.norm([sin(a), 0.6, cos(a)]), 3];
  }, { r: 0.015, seed: 9 }));
  // fringe
  for (let i = 0; i < 34; i++) {
    const a = (i / 34) * TAU + 0.05, r = 0.27 + 0.024 * abs(sin(a)) - 0.07 * cos(a) ** 2 + 0.012 * sin(a * 8), l = 0.045 + 0.02 * hash(i, 1, 1), y = 1.397 - 0.085 * cos(a) ** 2 + 0.012 * sin(a * 5);
    if (abs(a > PI ? a - TAU : a) < 0.5) continue;
    B.push(bar([sin(a) * r, y, cos(a) * r - 0.012], [sin(a) * (r + 0.008), y - l, cos(a) * (r + 0.008) - 0.012], 0.0065, 0.004, { paint: shawl, k: 0.004, bone: 3 }));
  }
  const body = make(new Group(B, { k: 0.006 }), { h: 0.0074, tris: 14000, tris2: 2100, name: 'vesper, body', touch: wear({}) });
  const wet = (c, p, v) => {
    const w = smooth(0.45, 1, v + 0.2 * noise(p[0] * 9, p[1] * 5, p[2] * 9, 2)) * 0.65;
    return [lerp(c[0], 0.03, w), lerp(c[1], 0.045, w), lerp(c[2], 0.034, w)];
  };
  const skirt = hung({
    strands: COAT, root: 1, top: 1.12, foot: 0.24, nu: 52, nv: 13, belt: 0.14,
    radius: v => [lerp(0.16, 0.3, max(v, 0) ** 0.75), lerp(0.14, 0.275, max(v, 0) ** 0.75)],
    folds: (a, v) => (0.021 * sin(a * 10) + 0.009 * sin(a * 17 + 2)) * smooth(0.03, 0.6, v), hem: a => 0.02 * noise(a * 4, 5, 1) + 0.02 * abs(sin(a * 7)),
    look: (u, v, s, a) => {
      const p = [sin(a) * 0.2, 1.1 - v * 0.8, cos(a) * 0.2], k = navy.tone(...p);
      return { c: wet(navy.c.map(q => q * k), p, v), rough: 0.9, ao: s ? 0.35 : 0.65 + 0.35 * smooth(-0.8, 0.7, sin(a * 10)), lay: LAY.wool, scl: 5 };
    },
  });
  const apron = hung({
    strands: COAT, root: 1, top: 1.125, foot: 0.38, from: -0.95, to: 0.95, nu: 26, nv: 12, belt: 0.12,
    radius: v => [lerp(0.172, 0.325, max(v, 0) ** 0.75), lerp(0.154, 0.3, max(v, 0) ** 0.75)],
    folds: (a, v) => (0.021 * sin(a * 10) + 0.006 * sin(a * 23)) * smooth(0.03, 0.6, v), hem: a => 0.03 * noise(a * 6, 1, 4) + 0.05 * a * a,
    look: (u, v, s, a) => {
      const p = [sin(a) * 0.2, 1.1 - v * 0.8, cos(a) * 0.2], k = linen.tone(...p), oil = smooth(0.5, 0.7, fbm(p[0] * 11, p[1] * 9, p[2] * 11, 4, 40));
      return { c: wet([linen.c[0] * k * lerp(1, 0.35, oil), linen.c[1] * k * lerp(1, 0.28, oil), linen.c[2] * k * lerp(1, 0.2, oil)], p, v), rough: lerp(0.9, 0.5, oil), ao: s ? 0.4 : 0.7 + 0.3 * smooth(-0.8, 0.7, sin(a * 10)), lay: LAY.cloth, scl: 5, soft: 0.15 };
    },
  });
  // the head, in a knitted kerchief knotted under the chin
  const ker = { paint: mix(shawl, { c: [0.115, 0.13, 0.17], scl: 6 }), bone: 5 };
  const H = new Group([
    face({ skin: [0.36, 0.37, 0.36], smile: -0.7 }), lens({ glass: [0.075, 0.12, 0.19], crack: [[[-0.055, 0.03], [-0.012, 0.004]], [[-0.012, 0.004], [0.022, -0.03]], [[-0.012, 0.004], [0.004, 0.05]], [[0.022, -0.03], [0.05, -0.03]]] }),
    field([0, 1.985, -0.02, 0.2], (x, y, z) => {
      const X = x / 0.107, Y = (y - 1.985) / 0.138, Z = (z + 0.022) / 0.13, k0 = Math.sqrt(X * X + Y * Y + Z * Z), d = (k0 - 1) * 0.107, open = Math.max(z - 0.05 + 0.35 * max(0, y - 2.06), 0);
      return max(abs(d) - 0.009, hypot(x / 0.082, (y - 1.968) / 0.105) < 1 ? open * 0.9 : -1, (z - 0.068) * 0.9, 1.86 - y) * 0.8;
    }, { ...ker, k: 0.008, bump: (x, y, z) => 0.0032 * sin((y + abs(z) * 0.6) * 150 + 2 * noise(x * 12, y * 12, z * 12)), amp: 0.005 }),
    rope([[0.082, 1.93, 0.045], [0.08, 2.0, 0.062], [0.055, 2.068, 0.066], [0, 2.09, 0.066], [-0.055, 2.068, 0.066], [-0.08, 2.0, 0.062], [-0.082, 1.93, 0.045]], 0.0125, { ...ker, k: 0.01 }),
    ...[1, -1].map(s => rope([[s * 0.084, 1.94, 0.04], [s * 0.066, 1.87, 0.045], [s * 0.012, 1.835, 0.068]], [0.016, 0.017, 0.012], { ...ker, k: 0.01, bone: [[5, 0], [5, 0.4], [60, 1]] })),
    ball([0, 1.833, 0.072], [0.019, 0.015, 0.015], { ...ker, k: 0.006, bone: 60 }),
    ...[1, -1].map(s => limb([s * 0.008, 1.83, 0.074], [s * 0.045, 1.755, 0.1], [[0, 0.01, 0.006], [0.6, 0.021, 0.006], [1, 0.012, 0.004]], { ...ker, k: 0.006, bone: 4 })),
    // a plait as thick as a mooring line
    ...[0, 1, 2].map(i => {
      const n = 26, pts = [];
      for (let j = 0; j <= n; j++) {
        const t = (j / n) * 3.55, k = min(2, Math.floor(t)), u = t - k, p = t > 3 ? V.add(plait[3], [0.004, -(t - 3) * 0.22, 0]) : V.lerp(plait[k], plait[k + 1], u), a = t * 5.4 + (i * TAU) / 3, r = 0.02 * (1 - 0.35 * (t / 3.55));
        pts.push(V.add(p, [sin(a) * r * 1.35, 0, sin(a * 2) * r * 0.55]));
      }
      return rope(pts, [0.02, 0.019, 0.017, 0.013], { n: 40, paint: HAIR, k: 0.003, bone: [[22, 0], [23, 0.28], [24, 0.56], [25, 0.85]] });
    }),
    ring([0.059, 1.118, -0.226], 0.019, 0.007, { paint: red, k: 0.003, bone: 25 }),
    ball([0.06, 1.075, -0.227], [0.018, 0.045, 0.015], { paint: HAIR, k: 0.008, bone: 25, bump: (x, y, z) => 0.003 * sin(atan2(x - 0.06, z + 0.227) * 7), amp: 0.004 }),
    locks(HL.slice(2), 0, { n: 5, wide: 0.034, thin: 0.62, paint: HAIR }).map((s, i) => Object.assign(s, { bone: s.bone.map(([b, t]) => [b + 8, t]) })),
    rope([HL[1][0], HL[1][1], HL[1][2], HL[1][3], V.add(HL[1][3], [0, -0.1, 0])], [0.01, 0.011, 0.009, 0.007, 0.002], { paint: HAIR, k: 0.006, bone: [[26, 0], [27, 0.25], [28, 0.5], [29, 0.78], [29, 1]] }),
  ], { k: 0.004 });
  const head = make(H, { h: 0.0044, tris: 9500, tris2: 1400, name: 'vesper, head', touch: wear({ lens: 1 }) });
  const gR = [-0.723, 1.01, 0.024], gL = [0.723, 1.01, 0.024], z = d => [gR[0], gR[1], gR[2] + d], cast = mix(M.iron, { c: [0.075, 0.066, 0.062], bump: (x, y, q) => 0.0022 * noise(x * 40, y * 40, q * 40) + 0.0012 * noise(x * 110, y * 110, q * 110, 5), amp: 0.004 });
  const T = [
    fist(-1, gR, [-0.645, 1.1, 0.01], { bone: 13, paint: red, r: 0.0155, grip: 0.018 }), fist(1, gL, [0.645, 1.1, 0.01], { bone: 9, curl: 59, paint: red, r: 0.0155, grip: 0.018 }),
    // the drive weight of the clock: a stack of iron cheeses on a rod, the chain still on it
    bar(z(-0.3), z(0.62), 0.0175, 0.0175, { paint: M.iron, bone: 13 }),
    ring(z(-0.34), 0.032, 0.0095, { to: [1, 0, 0], paint: M.iron, bone: 13, k: 0.006 }),
    ...[0, 1, 2, 3].map(i => [drum(z(0.235 + i * 0.079), 0.1 - 0.004 * (i === 3 ? 2 : 0), 0.0365, 0.009, { to: [0, 0, 1], paint: cast, bone: 13, k: 0.003 }), cut(box(V.add(z(0.235 + i * 0.079), [0.062 * sin(i * 2.1), 0.062 * cos(i * 2.1), 0]), [0.011, 0.045, 0.06], 0.004, { F: [[cos(i * 2.1), -sin(i * 2.1), 0], [sin(i * 2.1), cos(i * 2.1), 0], [0, 0, 1]] }), { k: 0.004, paint: M.iron, bone: 13 })]),
    ...[0.19, 0.518].map(d => drum(z(d), 0.045, 0.011, 0.003, { to: [0, 0, 1], paint: M.brass, bone: 13, k: 0.003 })),
    box(z(0.555), [0.026, 0.026, 0.017], 0.004, { paint: M.brass, bone: 13, k: 0.003 }),
    limb(z(0.57), z(0.665), [[0, 0.02, 0.02], [1, 0.003, 0.003]], { paint: M.iron, bone: 13, k: 0.004 }),
    ...Array.from({ length: 15 }, (_, i) => {
      const t = i / 14, a = t * 9.5, p = V.add(z(lerp(-0.3, 0.17, t)), [cos(a) * 0.031, sin(a) * 0.031, 0]), d = V.norm([-sin(a) * 0.75, cos(a) * 0.75, 0.65]);
      return abs(lerp(-0.3, 0.17, t)) < 0.06 ? null : rope([V.mad(p, d, -0.018), V.add(p, V.mul([cos(a), sin(a), 0], i & 1 ? 0.008 : 0.002)), V.mad(p, d, 0.018)], 0.006, { paint: M.iron, bone: 13, k: 0.002, n: 4 });
    }),
  ];
  const tool = make(new Group(T, { k: 0.004 }), { h: 0.0052, tris: 4600, tris2: 700, name: 'vesper, gloves and weight', touch: wear({}) });
  return [join(body, skirt, apron, head, tool), rig(HL)];
}

// ───── the lamp itself: hung from the origin, so that it swings from the hand
function lamp() {
  const y = -0.33, g = new Group([
    ring([0, -0.035, 0], 0.032, 0.0045, { to: [0, 0, 1], paint: M.iron }),
    rope([[-0.074, y + 0.13, 0], [-0.062, y + 0.21, 0], [0, y + 0.262, 0], [0.062, y + 0.21, 0], [0.074, y + 0.13, 0]], 0.0045, { paint: M.iron, k: 0.003 }),
    lathe([0, y + 0.1, 0], [[0.02, 0.11], [0.03, 0.095], [0.028, 0.08], [0.05, 0.055], [0.078, 0.03], [0.083, 0.012]], 0.004, { paint: M.brass, k: 0.004 }),
    drum([0, y + 0.213, 0], 0.026, 0.005, 0.002, { paint: M.brass }),
    drum([0, y + 0.105, 0], 0.074, 0.009, 0.003, { paint: M.brass }),
    drum([0, y - 0.105, 0], 0.08, 0.012, 0.004, { paint: M.brass }),
    lathe([0, y - 0.18, 0], [[0.03, 0], [0.066, 0.014], [0.07, 0.05], [0.05, 0.068]], 0.004, { paint: M.brass, k: 0.004 }), drum([0, y - 0.177, 0], 0.062, 0.006, 0.002, { paint: M.brass }),
    ...[0, 1, 2, 3, 4, 5].map(i => bar([sin((i / 6) * TAU) * 0.074, y - 0.1, cos((i / 6) * TAU) * 0.074], [sin((i / 6) * TAU) * 0.07, y + 0.1, cos((i / 6) * TAU) * 0.07], 0.0042, 0.0042, { paint: M.brass, k: 0.004 })),
    ring([0, y, 0], 0.075, 0.0036, { paint: M.brass, k: 0.003 }),
    lathe([0, y - 0.095, 0], [[0.05, 0], [0.059, 0.05], [0.061, 0.095], [0.055, 0.15], [0.043, 0.19]], 0.005, { paint: { c: [0.9, 0.62, 0.24], rough: 0.12, glow: 0.55, soft: 0.9, lay: LAY.glass, scl: 5, tone: (x, q) => 0.55 + 0.7 * smooth(0.13, 0, abs(q - y)) }, warp: (a, q) => 0.0022 * Math.cos(q * 420), reach: 0.01 }),
    limb([0, y - 0.09, 0], [0, y + 0.05, 0], [[0, 0.012, 0.012], [0.35, 0.026, 0.026], [1, 0.002, 0.002]], { paint: { c: [1, 0.75, 0.35], rough: 0.5, glow: 1, lay: LAY.wax, scl: 5 }, k: 0.002 }),
    // somebody has tied a label to it
    rope([[0.07, y + 0.12, 0.02], [0.083, y + 0.08, 0.03], [0.086, y + 0.05, 0.034]], 0.0016, { paint: M.rope }),
    box([0.089, y + 0.012, 0.036], [0.018, 0.034, 0.0016], 0.001, { to: [0.1, 1, 0], side: [0.4, 0, -0.9], paint: { c: [0.6, 0.52, 0.36], rough: 0.9, lay: LAY.cloth, scl: 7 } }),
  ], { k: 0.003 });
  return make(g, { h: 0.0036, tris: 4200, tris2: 500, name: 'the lamp', touch: wear({ lens: 1 }) });
}
// the line it travels on: 24 joints along z, one to a bone
function line() {
  const n = 24, r = 0.013, sides = 6, m = { pos: [], nrm: [], col: [], mat: [], lay: [], scl: [], bi: [], bw: [], idx: [] };
  for (let j = 0; j < n; j++) for (let i = 0; i <= sides; i++) {
    const a = (i / sides) * TAU, k = 0.75 + 0.4 * hash(j, i % sides, 2);
    m.pos.push(cos(a) * r, sin(a) * r, j / (n - 1));
    m.nrm.push(cos(a), sin(a), 0);
    m.col.push(...M.rope.c.map(v => v * k), 0.9);
    m.mat.push(1, 0, 0.12, 0.1);
    m.lay.push(LAY.rope);
    m.scl.push(9);
    m.bi.push(j, 0, 0, 0);
    m.bw.push(1, 0, 0, 0);
    if (i < sides && j < n - 1) {
      const p = j * (sides + 1) + i, q = p + sides + 1;
      m.idx.push(p, p + 1, q, p + 1, q + 1, q);
    }
  }
  return { ...m, pos: Float32Array.from(m.pos), nrm: Float32Array.from(m.nrm), col: Float32Array.from(m.col), mat: Float32Array.from(m.mat), lay: Uint8Array.from(m.lay), scl: Float32Array.from(m.scl), bi: Uint8Array.from(m.bi), bw: Float32Array.from(m.bw), idx: Uint32Array.from(m.idx) };
}

import { parts } from '../parts.mjs';
import { rig as rig2 } from './sisters/_rig.mjs';
import { HAIR as H2, BEHIND as B2 } from './sisters/vael_chains.mjs';
export default async () => {
  const [b, rb] = vesper();
  return {
    ...(await parts(import.meta.url, {
      sisVael: ['./sisters/vael_body.mjs', './sisters/vael_cape.mjs', './sisters/vael_head.mjs', './sisters/vael_gallery.mjs', './sisters/vael_hair.mjs', './sisters/vael_legs.mjs', './sisters/vael_kit.mjs', './sisters/vael_hands.mjs'],
      sisLamp: './sisters/lamp.mjs',
    }, { name: 'sisMap', size: 2048 })),
    sisVaelRig: rig2(H2, B2), sisVesper: b, sisVesperRig: rb, sisLine: line(),
  };
};
