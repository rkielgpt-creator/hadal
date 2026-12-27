// The starved body of a novice, one closed solid from the neck to the ankles: the cage of the ribs, a belly sunk to the spine, the crests of the hips that hold
// up the girdle, shoulder blades like wings, every vertebra. The hole in the breast is torn here; the ribs that were bent out of it and what stands in it are
// chest.mjs. Above it is head.mjs, and over it lies the hood (veil.mjs).
import { Group, V, ball, bar, clamp, cut, fbm, field, lerp, limb, noise, rope, smooth } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { arm, leg, mark } from '../../anatomy.mjs';
import { B, P, BUILD, SKIN, FLESH, SH, EL, WR, HIP, KNEE, ANK, loft, cage, rib, breast } from './frame.mjs';
const { abs, max, min, sin, cos, hypot, PI } = Math;

// the line of the back, where the spine lies under the skin
const spine = y => { const [, rz, cz] = loft(y); return cz - rz; };
// the trunk itself: a loft, asked a hundred million times and so written down once, every 4 mm
const Y0 = 0.98, Y1 = 1.87, NY = Math.ceil((Y1 - Y0) / 0.004), LT = Float32Array.from({ length: (NY + 1) * 3 }, (_, i) => loft(Y0 + ((i / 3) | 0) * 0.004)[i % 3]);
const barrel = (x, y, z) => {
  const v = clamp((y - Y0) / 0.004, 0, NY - 0.001), j = v | 0, g = v - j, q = k => LT[j * 3 + k] + (LT[j * 3 + 3 + k] - LT[j * 3 + k]) * g, rx = q(0), rz = q(1), Z = z - q(2);
  const k0 = hypot(x / rx, Z / rz), k1 = hypot(x / (rx * rx), Z / (rz * rz)), d = k1 < 1e-6 ? -rz : (k0 * (k0 - 1)) / k1;
  return max(d, 1.005 - y, y - 1.772) * 0.86;
};

// what the ribs do to the light: waxen on each, livid between, and red round the hole, where the skin has been torn and has crept back
const base = SKIN(1);
const TRUNK = { ...base, look(t, x, y, z, own) {
  base.look(t, x, y, z, own);
  const [px, py, pz] = t.p, d = abs(px) - breast(py), r = pz > 0.02 ? smooth(0.03, 0.002, d + 0.012 * fbm(px * 40, py * 40, pz * 40, 2, 4)) * smooth(1.325, 1.345, py) * smooth(1.615, 1.595, py) : 0;
  t.c = V.lerp(t.c, [0.62, 0.58, 0.44], 0.5 * smooth(0.15, 0.7, t.form + 0.5 * max(0, t.edge)));
  t.c = V.lerp(t.c, [0.2, 0.17, 0.25], 0.5 * smooth(0.15, 0.7, -t.form));
  t.c = V.lerp(t.c, [0.4, 0.16, 0.15], r * 0.75);
  // livid below, where the blood has sunk
  t.c = V.lerp(t.c, [0.24, 0.2, 0.3], 0.45 * smooth(1.24, 1.08, py) * (0.6 + 0.4 * noise(px * 14, py * 9, pz * 14, 8)));
} };

function trunk() {
  const L = [], lines = [], add = q => (L.push(q), q), o = { bone: 3 };
  // the cage, the waist, the basin
  add(field([0, 1.425, -0.02, 0.46], barrel, { bone: [[1, 0.1], [2, 0.31], [3, 0.52], [3, 0.72], [4, 0.84], [5, 1]], k: 0.02 }, (x, y) => clamp((y - 1.0) / 0.86)));
  // the bar of the shoulders: what is left of the muscle from joint to joint
  add(limb(SH[1], SH[0], [[0, 0.03, 0.034], [0.2, 0.034, 0.044], [0.5, 0.03, 0.045], [0.8, 0.034, 0.044], [1, 0.03, 0.034]], { side: [0, 1, 0], bone: [[10, 0], [3, 0.3], [3, 0.7], [6, 1]], k: 0.03 }));
  for (const s of [1, -1]) {
    const cl = s > 0 ? 6 : 10;
    // ten ribs, round from the spine to the front; the lowest three end in the arch they hang from
    for (let i = 0; i < 10; i++) {
      const front = i > 6 ? 0.62 + (i - 6) * 0.17 : 0.5, pts = [];
      for (let j = 0; j <= 7; j++) pts.push(rib(i, lerp(2.95, front, j / 7), s, i > 1 ? 0.0006 : -0.0015));
      add(rope(pts, [0.0076, 0.0078, 0.0074, 0.0066, 0.0058], { n: 14, bone: 3, k: 0.006 }));
    }
    add(rope([cage(0.14, 1.365, s), cage(0.55, 1.332, s, 0.002), cage(0.95, 1.303, s, 0.003), cage(1.35, 1.283, s, 0.003), cage(1.8, 1.279, s)], [0.0095, 0.0095, 0.009, 0.008, 0.0065], { n: 14, bone: 3, k: 0.009 }));
    // collarbone, an S from the notch of the throat to the point of the shoulder; the cord of the neck that ends beside it
    const top = V.add(SH[s > 0 ? 0 : 1], [-s * 0.012, 0.026, 0.004]);
    add(rope([[s * 0.017, 1.622, 0.05], [s * 0.062, 1.632, 0.058], [s * 0.118, 1.652, 0.036], [s * 0.152, 1.66, 0.004], top], [0.0105, 0.0085, 0.008, 0.009, 0.0115], { n: 12, bone: [[3, 0], [cl, 0.4], [cl, 1]], k: 0.01 }));
    add(rope([[s * 0.064, 1.84, -0.024], [s * 0.05, 1.77, 0.006], [s * 0.028, 1.69, 0.035], [s * 0.014, 1.626, 0.05]], [0.0115, 0.0105, 0.0085, 0.007], { n: 9, bone: [[5, 0], [4, 0.4], [3, 1]], k: 0.008 }));
    // the slope of the neck, what is left of the breast muscle: a cord round the armpit; the broad muscle of the back in a thin sheet
    add(limb([s * 0.03, 1.74, -0.045], V.add(SH[s > 0 ? 0 : 1], [-s * 0.006, 0.006, -0.012]), [[0, 0.03, 0.034], [0.5, 0.026, 0.034], [1, 0.03, 0.03]], { bone: [[4, 0], [3, 0.3], [cl, 1]], k: 0.03 }));
    add(rope([[s * 0.056, 1.535, 0.071], [s * 0.1, 1.538, 0.057], [s * 0.142, 1.565, 0.03], [s * 0.178, 1.592, 0.006]], [0.008, 0.0125, 0.0125, 0.012], { n: 10, bone: [[3, 0], [3, 0.55], [cl, 1]], k: 0.017 }));
    add(rope([[s * 0.168, 1.585, -0.05], [s * 0.135, 1.51, -0.058], [s * 0.112, 1.42, -0.055], [s * 0.076, 1.3, -0.06]], [0.013, 0.012, 0.0085, 0.006], { n: 10, bone: [[cl, 0], [3, 0.35], [3, 1]], k: 0.02 }));
    // the shoulder blade: a thin plate that stands off the ribs like a wing, its inner edge sharp, its spine running out to the shoulder
    add(ball([s * 0.088, 1.515, -0.107], [0.046, 0.082, 0.0085], { to: [s * 0.16, 1, 0.08], side: [1, 0, -s * 0.42], bone: cl, k: 0.012 }));
    add(ball([s * 0.108, 1.535, -0.074], [0.048, 0.088, 0.042], { bone: [[3, 0], [3, 1]], k: 0.025 }));
    add(rope([[s * 0.052, 1.585, -0.112], [s * 0.05, 1.52, -0.126], [s * 0.066, 1.44, -0.122]], [0.007, 0.0085, 0.01], { n: 8, bone: cl, k: 0.008 }));
    add(rope([[s * 0.054, 1.578, -0.116], [s * 0.11, 1.612, -0.098], [s * 0.168, 1.65, -0.052], top], [0.007, 0.009, 0.01, 0.011], { n: 9, bone: cl, k: 0.01 }));
    // the two long cords either side of the spine, thin enough to count the bones between them
    add(rope([[s * 0.03, 1.08, spine(1.08) + 0.012], [s * 0.026, 1.2, spine(1.2) + 0.008], [s * 0.03, 1.34, spine(1.34) + 0.01], [s * 0.028, 1.52, spine(1.52) + 0.012]], [0.014, 0.0145, 0.0125, 0.009], { n: 12, bone: [[1, 0], [2, 0.3], [3, 0.62], [3, 1]], k: 0.014 }));
    // the hip bone: its crest from the dimple at the back over the side to the point in front, that holds up the rope
    add(rope([cage(2.75, 1.115, s, 0.001), cage(2.2, 1.142, s, 0.007), cage(1.6, 1.148, s, 0.012), cage(1.15, 1.125, s, 0.009), cage(0.82, 1.092, s, 0.006)], [0.0105, 0.0125, 0.0125, 0.0115, 0.0135], { n: 14, bone: 1, k: 0.013 }));
    add(rope([cage(0.82, 1.092, s, 0.004), cage(0.55, 1.045, s, 0.002), [s * 0.016, 0.995, 0.034]], [0.0085, 0.007, 0.009], { n: 7, bone: 1, k: 0.016 }));
    // the seat, wasted to the bone
    add(ball([s * 0.062, 1.03, -0.038], [0.048, 0.062, 0.036], { bone: 1, k: 0.03 }));
    // the straight muscle of the belly, two flat straps from the ribs to the groin
    add(rope([cage(0.36, 1.345, s, -0.006), cage(0.4, 1.27, s, -0.007), cage(0.36, 1.18, s, -0.007), cage(0.2, 1.05, s, -0.006)], [0.0125, 0.013, 0.012, 0.009], { n: 10, bone: [[3, 0], [2, 0.4], [1, 0.85]], k: 0.012 }));
    // blue veins over the breast and the side of the belly
    lines.push({ p: [[s * 0.13, 1.56, 0.05], [s * 0.108, 1.5, 0.06], [s * 0.112, 1.44, 0.06], [s * 0.09, 1.37, 0.06], [s * 0.075, 1.29, 0.05], [s * 0.06, 1.2, 0.03]], n: [s * 0.7, 0, 0.7], w: 0.0028, h: 0.0009, c: [0.6, 0.62, 0.86], deep: 0.05 });
    lines.push({ p: [[s * 0.108, 1.5, 0.06], [s * 0.09, 1.47, 0.07], [s * 0.095, 1.42, 0.06]], n: [s * 0.6, 0, 0.8], w: 0.002, h: 0.0006, c: [0.66, 0.66, 0.88], deep: 0.05 });
  }
  // each vertebra
  for (let i = 0; i < 21; i++) { const y = 1.75 - i * 0.0335; add(ball([0.002 * sin(i * 2.1), y, spine(y) + 0.0005], [0.0085, 0.0095, 0.0115], { bone: y > 1.68 ? 4 : y > 1.33 ? 3 : y > 1.18 ? 2 : 1, k: 0.006 })); }
  // the end of the breastbone, split like the rest of it, closes the arch under the hole
  add(ball(cage(0, 1.333, 1, -0.004), [0.021, 0.02, 0.0115], { bone: 3, k: 0.014 }));
  // the pit of the throat, the navel, the furrow down the belly and the skin folded where he stoops
  add(cut(ball([0, 1.632, 0.066], [0.016, 0.019, 0.017]), { k: 0.012, bone: 3 }));
  add(cut(ball([0, 1.19, 0.022], [0.0065, 0.0095, 0.009]), { k: 0.007, bone: 2 }));
  lines.push({ p: [[0, 1.285, 0.04], [0, 1.22, 0.04], [0, 1.09, 0.05]], n: [0, 0, 1], w: 0.006, h: -0.001, c: [0.84, 0.8, 0.84], deep: 0.06 });
  for (const [y, k] of [[1.232, 1], [1.214, 0.7], [1.156, 0.9]]) lines.push({ p: [[-0.07, y + 0.012, 0.0], [-0.03, y, 0.04], [0.03, y - 0.002, 0.04], [0.07, y + 0.009, 0.0]], n: [0, 0, 1], w: 0.0026, h: -0.0011 * k, c: [0.74, 0.68, 0.74], deep: 0.05 });
  const M = mark(TRUNK, lines);
  for (const q of L) if (q.op !== 'cut') q.paint = M;
  return L;
}

export default () => {
  const DULL = { tone: [0.25, 0.285, 0.23], wet: 0.45 }; // arms and legs are darker and duller than the face: that is where one should look
  const T = 0.82, thin = { gaunt: 1, muscle: 0.02, old: 0.6, deltoid: false }, raw = FLESH(2, { c: [0.19, 0.045, 0.045] });
  const ridgy = (x, y, z) => 1 - 2 * abs(fbm(x, y, z, 2, 46));
  // what the legs were: grooves where one muscle has shrunk away from the next, veins that stand out of the shin
  const SHANK = [0, 1].map(i => {
    const s = i ? -1 : 1, H = HIP[i], K = KNEE[i], A = ANK[i], G = { h: -0.0042, w: 0.0075, c: [0.66, 0.6, 0.68], deep: 0.035 }, at = (P, x, y, z) => [P[0] + s * x, y, P[2] + z];
    const base = SKIN(5 + i), kneel = V.add(K, [0, 0.004, 0.036]);
    return mark({ ...base, look(t, x, y, z, own) {
      base.look(t, x, y, z, own);
      const [px, py, pz] = t.p, n = fbm(px * 13, py * 8, pz * 13, 3, 44 + i);
      // the blood has sunk into the shins; the thighs are green with what grows in the dark of the skirt
      t.c = V.lerp(t.c, [0.19, 0.155, 0.175], 0.7 * smooth(0.66, 0.42, py + 0.16 * n) * smooth(0.13, 0.4, py + 0.16 * n));
      t.c = V.lerp(t.c, [0.13, 0.165, 0.115], 0.6 * smooth(0.72, 0.95, py + 0.2 * n));
      // thirty years on his knees: horn, split and brown, with raw flesh in the splits
      const d = V.len(V.sub(t.p, kneel)) + 0.01 * noise(px * 60, py * 60, pz * 60, 45), sore = smooth(0.046, 0.026, d), split = smooth(0.62, 0.9, ridgy(px * 34, py * 34, pz * 34));
      t.c = V.lerp(t.c, V.lerp([0.34, 0.235, 0.15], [0.27, 0.06, 0.055], split), sore * 0.85);
      t.rough = lerp(t.rough, lerp(0.8, 0.25, split), sore * 0.8);
      t.c = V.lerp(V.mul(t.c, lerp(0.72, 0.95, smooth(0.42, 0.15, py))), [0.34, 0.37, 0.31], 0.55 * smooth(0.3, 0.13, py + 0.1 * n));
      t.rough = max(t.rough, 0.5);
    } }, [
      { ...G, p: [at(H, 0.04, 0.98, 0.045), at(H, 0.02, 0.84, 0.05), at(K, -0.012, 0.68, 0.04)], n: [0, 0, 1] },
      { ...G, p: [at(H, 0.055, 0.96, 0.0), at(H, 0.055, 0.8, 0.012), at(K, 0.034, 0.65, 0.0)], n: [s, 0, 0.2] },
      { ...G, p: [at(H, -0.02, 0.94, 0.035), at(K, -0.034, 0.76, 0.012), at(K, -0.03, 0.63, 0.0)], n: [-s, 0, 0.5] },
      { ...G, p: [at(K, 0.013, 0.52, 0.03), at(K, 0.012, 0.38, 0.014), at(A, 0.014, 0.2, 0.026)], n: [s * 0.5, 0, 1], h: -0.0036, w: 0.006 },
      { ...G, p: [at(K, -0.02, 0.5, 0.01), at(K, -0.02, 0.36, -0.006), at(A, -0.02, 0.2, 0.0)], n: [-s, 0, 0.2], h: -0.0036, w: 0.006 },
      { p: [at(K, -0.02, 0.55, 0.02), at(K, -0.024, 0.45, 0.012), at(K, -0.012, 0.37, 0.02), at(A, -0.022, 0.26, 0.02), at(A, -0.012, 0.17, 0.028)], n: [-s * 0.7, 0, 0.7], w: 0.0026, h: 0.0011, c: [0.62, 0.64, 0.88], deep: 0.03 },
      { p: [at(K, -0.024, 0.45, 0.012), at(K, -0.004, 0.41, 0.026), at(K, 0.012, 0.34, 0.02)], n: [0, 0, 1], w: 0.002, h: 0.0009, c: [0.66, 0.67, 0.9], deep: 0.03 },
    ]);
  });
  const list = [
    ...trunk(),
    limb([0, 1.768, -0.03], [0, 1.6, -0.036], [[0, 0.034, 0.038], [0.4, 0.036, 0.04], [1, 0.05, 0.05]], { paint: SKIN(2), bone: [[4, 0], [4, 0.35], [3, 1]], k: 0.014 }),
    // the windpipe, ring over ring
    rope([[0, 1.765, 0.012], [0, 1.71, 0.018], [0, 1.64, 0.028]], 0.0125, { n: 8, paint: SKIN(2), bone: [[4, 0], [4, 0.6], [3, 1]], k: 0.012, bump: (x, y) => 0.0012 * sin(y * 620), amp: 0.002 }),
    arm({ shoulder: SH[0], elbow: EL[0], wrist: WR[0], bones: { trunk: 3, clavicle: 6, upper: 7, fore: 8, hand: 9 }, ...BUILD(3), ...thin, skin: SKIN(3, DULL), thick: 0.77 }),
    arm({ shoulder: SH[1], elbow: EL[1], wrist: WR[1], bones: { trunk: 3, clavicle: 10, upper: 11, fore: 12, hand: 13 }, ...BUILD(4), ...thin, skin: SKIN(4, DULL), thick: 0.77 }),
    leg({ hip: HIP[0], knee: KNEE[0], ankle: ANK[0], bones: { pelvis: 1, thigh: 14, shin: 15 }, ...BUILD(5), ...thin, thick: T, skin: SHANK[0] }),
    leg({ hip: HIP[1], knee: KNEE[1], ankle: ANK[1], bones: { pelvis: 1, thigh: 18, shin: 19 }, ...BUILD(6), ...thin, thick: T, skin: SHANK[1] }),
  ];
  // the shoulder: the knob of the joint, and the muscle over it a strap
  for (const i of [0, 1]) {
    const s = i ? -1 : 1, S = BUILD(3 + i).skin, b = i ? 11 : 7;
    list.push(ball(V.add(SH[i], [s * 0.004, 0.002, 0]), [0.03, 0.03, 0.031], { paint: S, bone: b, k: 0.016 }), limb(V.add(SH[i], [s * 0.006, 0.0, 0]), V.lerp(SH[i], EL[i], 0.5), [[0, 0.022, 0.026], [0.4, 0.021, 0.024], [1, 0.018, 0.019]], { paint: S, bone: b, k: 0.014 }));
  }
  // shin: its edge, sharp under the skin; the tendon that stands out from the calf
  for (const i of [0, 1]) {
    const K = KNEE[i], A = ANK[i], b = i ? 19 : 15, S = SHANK[i], s = i ? -1 : 1, up = i ? 18 : 14;
    // the knee is the thickest thing on it: the cap, the two heads of the thigh bone, the knob the tendon ends in, and what is left of the calf
    list.push(ball(V.add(K, [0, 0.008, 0.031]), [0.0185, 0.0225, 0.0125], { paint: S, bone: [[up, 0], [b, 1]], k: 0.009 }), ball(V.add(K, [0.025, 0.012, 0.004]), [0.0125, 0.0195, 0.022], { paint: S, bone: up, k: 0.012 }), ball(V.add(K, [-0.025, 0.012, 0.004]), [0.0125, 0.0195, 0.022], { paint: S, bone: up, k: 0.012 }));
    list.push(ball(V.add(K, [-s * 0.003, -0.05, 0.029]), [0.0095, 0.0145, 0.0095], { paint: S, bone: b, k: 0.009 }), ball([K[0], 0.44, K[2] - 0.038], [0.019, 0.066, 0.018], { paint: S, bone: b, k: 0.018 }));
    list.push(rope([[K[0] - s * 0.004, K[1] - 0.06, K[2] + 0.033], [K[0] - s * 0.007, K[1] - 0.2, K[2] + 0.02], [A[0] - s * 0.006, A[1] + 0.13, A[2] + 0.03], [A[0] - s * 0.012, A[1] + 0.02, A[2] + 0.024]], [0.0085, 0.0075, 0.007, 0.0085], { n: 9, paint: S, bone: b, k: 0.007 }));
  }
  // the hole in the breast, as deep as the ribs allow
  list.push(cut(field([0, 1.468, 0.05, 0.17], (x, y, z) => max(abs(x) - breast(y) * lerp(1.12, 1, smooth(0.03, 0.07, z)) - 0.003 * fbm(x * 60, y * 60, z * 60, 2, 9), 0.004 + 1.8 * x * x - z) * 0.75, { paint: raw }), { k: 0.004, bone: 3 }));
  return make(new Group(list), { h: 0.005, tris: 3900, tris2: 880, edge: 0.047, hue: 0, name: 'the body' });
};
// the breast is looked at closely
export const fine = p => (hypot(p[0], p[1] - 1.45, p[2] - 0.08) < 0.19 ? 1.35 : 1);
export const bones = B;
