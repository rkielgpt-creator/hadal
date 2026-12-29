// Its head: the eye of the hawser, that used to go over a bollard. The loop runs from the nape over the brow, along the muzzle, round the nose and back under for a
// lip. In it sits the iron thimble that kept it from wearing through, and that is where it has its teeth: every hook that ever caught in it
import { Group, ball, box, cut, field, limb, ring, rope } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { BRASS, EAR, HEAD, HEMP, HOOKS, IRON, JAW, LAY, OAKUM, SERVED, STRAND, TARDIP, TARRED, TAU, TONGUE, V, at, clamp, fan, frame, hash, hawser, lash, lerp, line, noise, over, smooth } from './_rig.mjs';
const { sin, cos, abs, max, min, PI, hypot } = Math;
export const EYE = s => ({ p: [s * 0.0465, 1.007, 0.634], out: V.norm([s * 0.74, 0.14, 0.66]) });
export const fine = 1.5;
export const mm = 1.3;
const H = { bone: HEAD }, J = { bone: JAW };
export default () => {
  const G = [];
  // ───── what it is packed with, and the plug it sits in its neck by
  G.push(ball([0, 1.0, 0.565], [0.056, 0.047, 0.068], { ...H, paint: OAKUM, k: 0.01 }), limb([0, 0.99, 0.545], [0, 0.945, 0.462], [[0, 0.043, 0.045], [1, 0.034, 0.036]], { ...H, side: [1, 0, 0], paint: OAKUM, k: 0.014 }));
  G.push(limb([0, 0.976, 0.61], [0, 0.948, 0.832], [[0, 0.043, 0.034], [0.3, 0.035, 0.029], [1, 0.0215, 0.0165]], { ...H, side: [1, 0, 0], paint: OAKUM, k: 0.016 }));
  for (const s of [1, -1]) G.push(ball([s * 0.043, 0.965, 0.58], [0.022, 0.036, 0.042], { ...H, paint: OAKUM, k: 0.014 }));
  // the roof of the mouth is hollow
  G.push(cut(limb([0, 0.925, 0.66], [0, 0.925, 0.8], [[0, 0.024, 0.011], [1, 0.014, 0.008]], { side: [1, 0, 0], paint: { c: [0.09, 0.035, 0.028], rough: 0.25, lay: LAY.flesh, scl: 8 }, k: 0.006 })));
  // where the eyes lie deep
  for (const s of [1, -1]) G.push(cut(ball(V.mad(EYE(s).p, EYE(s).out, 0.006), [0.02, 0.017, 0.02], { paint: OAKUM, k: 0.006 })));
  for (const s of [1, -1]) {
    // ───── the loop
    G.push(rope([[s * 0.02, 1.012, 0.485], [s * 0.031, 1.038, 0.525], [s * 0.034, 1.047, 0.588], [s * 0.023, 1.022, 0.654], [s * 0.0165, 1.0, 0.73], [s * 0.0145, 0.975, 0.812], [s * 0.017, 0.953, 0.841], [s * 0.0245, 0.9365, 0.818], [s * 0.034, 0.942, 0.74], [s * 0.046, 0.949, 0.665], [s * 0.057, 0.957, 0.605], [s * 0.055, 0.965, 0.545]], [0.0125, 0.0155, 0.016, 0.0135, 0.0128, 0.012, 0.0115, 0.0112, 0.0118, 0.0126, 0.0125, 0.011], { ...H, paint: HEMP(0.013, { seed: 121 + s }), k: 0.0025, n: 54 }));
    // a strand that fills the side of the muzzle, under the eye
    G.push(rope([[s * 0.06, 0.985, 0.562], [s * 0.059, 0.982, 0.61], [s * 0.043, 0.984, 0.662], [s * 0.029, 0.978, 0.72], [s * 0.0235, 0.962, 0.79], [s * 0.019, 0.953, 0.825]], [0.0095, 0.0115, 0.0112, 0.0105, 0.0092, 0.0075], { ...H, paint: HEMP(0.0105, { seed: 124 + s, tar: 0.75 }), k: 0.0025, n: 26 }));
    // ───── the brow stands over the eye
    G.push(rope([[s * 0.064, 0.988, 0.585], [s * 0.0635, 1.017, 0.603], [s * 0.05, 1.034, 0.634], [s * 0.03, 1.029, 0.662], [s * 0.0165, 1.014, 0.682]], [0.0085, 0.0118, 0.0135, 0.0125, 0.0085], { ...H, paint: HEMP(0.0125, { seed: 127 + s }), k: 0.0025, n: 20 }));
    // ───── the jaw muscle: a flemish coil, laid flat
    const c = [s * 0.0595, 0.957, 0.565], out = V.norm([s, 0.02, 0.12]), F = frame(out, [0, 0, 1]), L = [], n = 46;
    for (let i = 0; i <= n; i++) { const a = (i / n) * 2.55 * TAU, r = lerp(0.006, 0.0385, i / n); L.push(V.add(c, V.add(V.mul(F[0], sin(a) * r), V.add(V.mul(F[2], cos(a) * r), V.mul(F[1], 0.009 * (1 - (r / 0.04) ** 2)))))); }
    G.push(rope(L, 0.0077, { ...H, paint: HEMP(0.0077, { seed: 131 + s, dye: false }), k: 0.0012, n: 60 }), ball(V.mad(c, out, -0.002), [0.037, 0.008, 0.037], { ...H, to: out, paint: OAKUM, k: 0.003 }));
    // ───── the eye: a brass grommet, and in it what is left alight
    const { p, out: o } = EYE(s);
    G.push(ring(V.mad(p, o, -0.001), 0.0142, 0.0046, { ...H, to: o, stiff: true, paint: BRASS, k: 0.0008 }));
    G.push(ball(V.mad(p, o, -0.006), 0.0132, { ...H, stiff: true, k: 0.0005, paint: { c: [1, 0.5, 0.12], rough: 0.08, glow: 1, soft: 0.4, lay: LAY.glass, scl: 7, look(t, x, y, z) {
      // amber, darker at its rim, with a pupil that is not quite in the middle of it
      const q = V.sub([x, y, z], V.mad(p, o, -0.006)), l = V.len(q), d = Math.acos(clamp(V.dot(q, V.norm(V.add(o, [0, 0.0, 0.18]))) / l, -1, 1)), k = smooth(0.26, 0.36, d), rim = smooth(0.62, 0.95, d);
      for (let i = 0; i < 3; i++) t.c[i] = lerp([0.03, 0.012, 0.004][i], lerp([1, 0.56, 0.13][i], [0.45, 0.13, 0.02][i], rim), k);
      t.rough = 0.08;
    } } }));
    // ───── the iron of the thimble shows along the lip
    G.push(rope([[s * 0.05, 0.9395, 0.632], [s * 0.0395, 0.9345, 0.69], [s * 0.029, 0.929, 0.755], [s * 0.02, 0.9255, 0.81], [s * 0.007, 0.9265, 0.834]], [0.0042, 0.0062, 0.006, 0.0055, 0.005], { ...H, paint: IRON, k: 0.0015, n: 20, stiff: true }));
    G.push(rope([[s * 0.047, 0.9255, 0.632], [s * 0.034, 0.917, 0.7], [s * 0.0225, 0.909, 0.76], [s * 0.014, 0.905, 0.797], [s * 0.004, 0.905, 0.807]], [0.004, 0.0056, 0.0054, 0.005, 0.0046], { ...J, paint: IRON, k: 0.0015, n: 18, stiff: true }));
    // ───── hooks: the long ones first, each with its barb
    const hook = (P, r, bone, barb) => {
      G.push(rope(P, [r, r * 0.95, r * 0.66, 0.0007], { bone, stiff: true, paint: HOOKS, k: 0.0008, n: 12 }));
      if (barb) { const a = V.lerp(P[2], P[3], 0.42), d = V.norm(V.sub(P[2], P[3])); G.push(bar_(a, V.add(V.mad(a, d, 0.0105), [0, 0, -0.0052]), r * 0.5, 0.0006, bone)); }
    };
    hook([[s * 0.0205, 0.929, 0.803], [s * 0.0245, 0.913, 0.812], [s * 0.0255, 0.895, 0.811], [s * 0.0245, 0.8775, 0.8]], 0.0058, HEAD, 1);
    hook([[s * 0.0155, 0.906, 0.785], [s * 0.0205, 0.92, 0.7885], [s * 0.021, 0.934, 0.786], [s * 0.0205, 0.9475, 0.779]], 0.0048, JAW, 0);
    for (let i = 0; i < 5; i++) {
      const u = i / 4, z = lerp(0.782, 0.662, u), x = lerp(0.0255, 0.0435, u), y = lerp(0.9275, 0.9355, u), l = [0.014, 0.0165, 0.0225, 0.02, 0.0145][i];
      hook([[s * x, y, z], [s * (x + 0.0012), y - l * 0.45, z + 0.0035], [s * (x + 0.0008), y - l * 0.8, z + 0.0015], [s * x, y - l, z - 0.0035]], 0.0042 + (i === 2 ? 0.0008 : 0), HEAD, i === 2);
      if (i < 4) { const z2 = z - 0.014, x2 = lerp(0.021, 0.0395, u), y2 = lerp(0.909, 0.9225, u); hook([[s * x2, y2, z2], [s * (x2 + 0.001), y2 + l * 0.4, z2 + 0.002], [s * x2, y2 + l * 0.72, z2 + 0.0008], [s * x2, y2 + l * 0.92, z2 - 0.0025]], 0.0038, JAW, 0); }
    }
    hook([[s * 0.0065, 0.925, 0.828], [s * 0.0068, 0.918, 0.832], [s * 0.0068, 0.912, 0.8325], [s * 0.0068, 0.905, 0.831]], 0.0033, HEAD, 0);
    // ───── the jaw: one strand each side, that meet at the chin
    G.push(rope([[s * 0.056, 0.952, 0.558], [s * 0.05, 0.93, 0.61], [s * 0.0375, 0.915, 0.685], [s * 0.0235, 0.9025, 0.752], [s * 0.0125, 0.896, 0.79], [0, 0.8945, 0.8]], [0.0105, 0.0125, 0.0122, 0.0115, 0.0108, 0.0108], { ...J, paint: HEMP(0.012, { seed: 134 + s }), k: 0.0025, n: 28 }));
    G.push(rope([[s * 0.026, 0.922, 0.56], [s * 0.021, 0.905, 0.63], [s * 0.013, 0.894, 0.71], [s * 0.005, 0.888, 0.775]], [0.0115, 0.0122, 0.0112, 0.0085], { ...J, paint: HEMP(0.0115, { seed: 137 + s, tar: 0.8 }), k: 0.0025, n: 20 }));
    // ───── an ear: the end of a rope that came unlaid. It stands at its root and folds over
    const e = EAR(s);
    for (let i = 0; i < 4; i++) {
      const d = i - 1.5, q = j => 0.006 * (hash(i, j, s + 3, 9) - 0.5);
      G.push(rope([[s * (0.04 + 0.002 * i), 1.033, 0.541 + d * 0.0125], [s * 0.066, 1.062 - abs(d) * 0.003 + q(1), 0.53 + d * 0.0165], [s * 0.095, 1.069 - abs(d) * 0.004 + q(2), 0.514 + d * 0.0185], [s * 0.121, 1.043 + q(3), 0.505 + d * 0.018], [s * (0.133 + q(4)), 0.998 - 0.008 * (i % 2), 0.507 + d * 0.0145]], [0.0095, 0.0112, 0.0112, 0.0098, 0.0072], { paint: HEMP(0.0105, { seed: 141 + i + s * 5, tar: i === 0 ? 0.8 : 0.1 }), k: 0.0045, n: 20, bone: [[HEAD, 0], [HEAD, 0.06], [e, 0.32], [e, 0.5], [e + 1, 0.72]] }));
    }
  }
  // the bridge of the nose
  G.push(rope([[0, 1.034, 0.492], [0, 1.049, 0.55], [0, 1.044, 0.615], [0, 1.013, 0.672], [0, 0.999, 0.745], [0, 0.977, 0.818]], [0.0105, 0.0125, 0.0125, 0.0118, 0.0108, 0.0082], { ...H, paint: HEMP(0.0118, { seed: 144, tar: 0 }), k: 0.0025, n: 28 }));
  // ───── the nose: a knot dipped in tar
  G.push(ball([0, 0.9605, 0.8475], [0.0185, 0.0145, 0.0135], { ...H, paint: TARDIP, k: 0.005 }), ball([0, 0.948, 0.8455], [0.0125, 0.01, 0.009], { ...H, paint: TARDIP, k: 0.004 }));
  for (const s of [1, -1]) G.push(cut(ball([s * 0.0095, 0.9595, 0.859], [0.0052, 0.0044, 0.0075], { paint: { c: [0.01, 0.008, 0.007], rough: 0.5, lay: LAY.tar, scl: 5 }, k: 0.002 })));
  // ───── the floor of the mouth, and the tongue: a strip of red bunting
  G.push(limb([0, 0.924, 0.572], [0, 0.896, 0.785], [[0, 0.04, 0.016], [0.5, 0.028, 0.0125], [1, 0.013, 0.009]], { ...J, side: [1, 0, 0], paint: OAKUM, k: 0.008 }));
  const flag = { c: [0.46, 0.045, 0.035], rough: 0.7, lay: LAY.cloth, scl: 12, soft: 0.3, fine: (x, y, z) => 0.0004 * sin(x * 1500) * sin(z * 1500) + 0.0008 * noise(x * 90, y * 60, z * 60, 4), look(t, x, y, z) { const n = noise(x * 60, y * 60, z * 60, 14), e = smooth(0.012, 0.018, abs(x)); for (let i = 0; i < 3; i++) t.c[i] = lerp(t.c[i] * (0.8 + 0.5 * n), [0.5, 0.42, 0.32][i], e * 0.6); t.rough = 0.35; } };
  G.push(field([0, 0.926, 0.72, 0.115], (x, y, z) => {
    // flat, hollow along its middle, and torn at the end
    const u = clamp((z - 0.615) / 0.215), yy = lerp(0.9335, 0.915, u) + 0.006 * sin(u * 5.5) - 0.016 * smooth(0.8, 1.05, u), w = lerp(0.017, 0.0195, smooth(0, 0.7, u)) * (1 - 0.35 * smooth(0.86, 1, u)), zz = max(0.615 - z, z - 0.826 - 0.007 * noise(x * 160, 3, 1, 5));
    return max(hypot(max(abs(x) - w + 0.003, 0), max(abs(y - yy - 26 * x * x) - 0.0012, 0)) - 0.003, zz) * 0.62;
  }, { paint: flag, k: 0.0015, bone: [[JAW, 0]] }));
  const g = new Group(G.flat(9), { k: 0.003 });
  const m = make(g, { h: 0.0027, tris: 5600, tris2: 480, name: 'hound, head', edge: 0.04, hue: 0, melt: 0.008 });
  // the tongue bends where its two bones are
  for (let i = 0; i < m.lay.length; i++) if (m.lay[i] === LAY.cloth) {
    const z = m.pos[i * 3 + 2], a = smooth(0.64, 0.69, z), b = smooth(0.72, 0.775, z), W = [[JAW, 1 - a], [TONGUE, a * (1 - b)], [TONGUE + 1, a * b]].filter(q => q[1] > 0.004);
    for (let c = 0; c < 4; c++) { m.bi[i * 4 + c] = W[c] ? W[c][0] : 0; m.bw[i * 4 + c] = W[c] ? W[c][1] : 0; }
  }
  return m;
};
const bar_ = (a, b, r1, r2, bone) => rope([a, V.lerp(a, b, 0.5), b], [r1, r1 * 0.7, r2], { bone, stiff: true, paint: HOOKS, k: 0.0006, n: 3 });
export { bones } from './_rig.mjs';
