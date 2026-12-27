// Pieces that more than one sculpture uses: materials, fists, boots, barnacles, hanging cloth
import { V, TAU, ball, bar, box, clamp, curve, cut, drum, fbm, frame, hash, lathe, lerp, limb, noise, ramp, ring, rope, smooth } from '../sdf.mjs';
import { sheet } from '../mesh.mjs';
const { sin, cos, abs, max, min, atan2, hypot, floor } = Math;

export const LAY = { stone: 0, sand: 1, bone: 2, iron: 3, brass: 4, cloth: 5, leather: 6, skin: 7, slime: 8, reef: 9, wood: 10, nacre: 11, mail: 12, kelp: 13, rope: 14, flesh: 15, glass: 16, fish: 17, wax: 18, tar: 19, gilt: 20, barnacle: 21, net: 22, slag: 23, soot: 24, velvet: 25, wool: 26, ivory: 27, marrow: 28, moss: 29, leaf: 30, oilskin: 31, silver: 32, membrane: 33, plaster: 34, scale: 35, lime: 36, steel: 37 };
// colour that is never flat: broad stains and small ones
export const stain = (amount = 0.35, size = 5, seed = 1) => (x, y, z) => 1 - amount * 0.5 + amount * fbm(x * size, y * size, z * size, 4, seed);
export const M = {
  iron: { c: [0.09, 0.075, 0.068], rough: 0.62, metal: 0.85, lay: LAY.iron, scl: 5, tone: stain(0.7, 9, 3) },
  brass: { c: [0.42, 0.27, 0.095], rough: 0.36, metal: 1, lay: LAY.brass, scl: 6, tone: stain(0.6, 12, 4) },
  wood: { c: [0.13, 0.075, 0.042], rough: 0.7, lay: LAY.wood, scl: 5, tone: stain(0.5, 7, 5) },
  leather: { c: [0.06, 0.036, 0.024], rough: 0.55, lay: LAY.leather, scl: 6, tone: stain(0.5, 8, 6) },
  rope: { c: [0.3, 0.215, 0.12], rough: 0.88, lay: LAY.rope, scl: 9, tone: stain(0.5, 10, 7) },
  skin: { c: [0.4, 0.37, 0.33], rough: 0.5, soft: 0.6, lay: LAY.skin, scl: 7, tone: stain(0.35, 14, 8) },
  barnacle: { c: [0.42, 0.4, 0.35], rough: 0.85, lay: LAY.barnacle, scl: 9, tone: stain(0.4, 20, 9) },
};
export const mix = (m, o) => ({ ...m, ...o });

// a fist closed round a bar that runs along z through g. The wrist is where the arm ends; s is +1 for the left hand
export function fist(s, g, wrist, o) {
  const { bone, curl = bone, paint, r = 0.014, grip = 0.02, nails } = o, d = V.norm([g[0] - wrist[0], g[1] - wrist[1], 0]), n = [-s * d[1], s * d[0], 0], R = grip + r * 0.9, out = [];
  const P = (a, z) => V.add(V.add(g, V.add(V.mul(n, R * cos(a)), V.mul(d, R * sin(a)))), [0, 0, z]);
  const k = V.add(g, V.mul(n, R));
  out.push(limb(wrist, V.add(k, V.mul(d, -0.008)), [[0, 0.025, 0.032], [0.5, 0.021, 0.042], [1, 0.017, 0.045]], { side: n, k: 0.02, paint, bone }));
  [-0.036, -0.012, 0.012, 0.035].forEach((z, i) => {
    const q = r * [0.84, 0.98, 1.04, 0.95][i];
    out.push(rope([P(-0.25, z * 0.92), P(0.55, z), P(1.5, z), P(2.5, z), P(3.35, z * 0.97)], [q * 1.05, q * 1.12, q, q, q * 0.8], { k: 0.006, paint, bone: curl }));
    out.push(ball(P(0.42, z), q * 1.22, { k: 0.007, paint, bone: curl }));
    if (nails) out.push(ball(V.add(P(3.3, z * 0.97), V.mul(n, -q * 0.62)), [q * 0.62, q * 0.7, q * 0.3], { to: d, side: [0, 0, 1], k: 0.002, paint: nails, bone: curl }));
  });
  out.push(rope([V.add(wrist, [0, 0, 0.026]), V.add(V.mad(g, n, -R * 0.4), [0, 0, 0.055]), V.add(V.mad(g, n, -R * 1.15), [0, 0, 0.047]), V.add(V.mad(V.mad(g, n, -R * 1.2), d, 0.02), [0, 0, 0.03])], [r * 1.25, r * 1.2, r, r * 0.8], { k: 0.012, paint, bone }));
  return out;
}

// three strands laid round each other from a to b by way of pts: r is the thickness of the whole line
export function laid(pts, r, o = {}) {
  const P = curve(pts, 40), len = P.slice(1).reduce((s, p, i) => s + V.len(V.sub(p, P[i])), 0), rad = ramp(r), turns = o.turns || len / (rad(0.5) * 9), n = o.n || max(10, Math.round(turns * 5));
  return [0, 1, 2].map(k => {
    const L = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, f = u * 40, j = min(39, floor(f)), p = V.lerp(P[j], P[j + 1], f - j), F = frame(V.sub(P[j + 1], P[j]), [0.3, 0.2, 1]), a = u * turns * TAU + (k * TAU) / 3, q = rad(u) * 0.52;
      L.push(V.add(p, V.add(V.mul(F[0], cos(a) * q), V.mul(F[2], sin(a) * q))));
    }
    return rope(L, t => rad(t) * 0.56, { n, k: o.k || 0.004, paint: o.paint || M.rope, bone: o.bone, bump: o.bump, amp: o.amp });
  });
}
// a lump of a knot
export const knot = (c, r, o = {}) =>
  [[1, 0.25, 0.1], [0.75, 0.6, 0.5], [0.1, 1, 0.3], [-0.5, 0.55, 0.8], [0.4, -0.2, 1]].slice(0, (o.n || 3) + 2).map((d, i) => ring(V.add(c, [0, (i % 3 - 1) * r * 0.22, 0]), r * (0.66 + 0.08 * (i % 2)), r * 0.25, { to: V.norm(d), k: 0.003, paint: o.paint || M.rope, bone: o.bone }));

// a heavy boot. Ankle a, toe t, sole on the ground
export function boot(a, t, o) {
  const { shin, foot, toe, paint, sole = M.leather, up = 0.2, w = 1 } = o, f = V.norm([t[0] - a[0], 0, t[2] - a[2]]), side = [f[2], 0, -f[0]], heel = V.add(a, [-f[0] * 0.05, 0.045 - a[1], -f[2] * 0.05]), tip = V.add(t, [f[0] * 0.05, 0.043 - t[1], f[2] * 0.05]);
  const ball0 = V.add(t, [-f[0] * 0.02, 0.05 - t[1], -f[2] * 0.02]), S = [], L = V.len(V.sub(tip, heel));
  S.push(limb(V.add(a, [0, up, 0]), a, [[0, 0.066 * w, 0.07 * w], [0.5, 0.056 * w, 0.062 * w], [1, 0.052 * w, 0.064 * w]], { paint: mix(paint, { bump: (x, y, z) => 0.0035 * sin(y * 95 + 3 * sin(atan2(x - a[0], z - a[2]) * 2)), amp: 0.004 }), bone: [[shin, 0], [shin, 0.7], [foot, 1]] }));
  S.push(limb(heel, ball0, [[0, 0.043 * w, 0.045], [0.45, 0.042 * w, 0.058], [1, 0.05 * w, 0.045]], { side, k: 0.03, paint, bone: foot }));
  S.push(limb(ball0, tip, [[0, 0.05 * w, 0.045], [0.6, 0.05 * w, 0.042], [1, 0.036 * w, 0.034]], { side, k: 0.02, paint, bone: toe }));
  S.push(ring(V.add(a, [0, up, 0]), 0.066 * w, 0.0085, { k: 0.004, paint, bone: shin }));
  const mid = V.lerp(heel, tip, 0.36), fore = V.lerp(heel, tip, 0.85);
  S.push(box([mid[0], 0.011, mid[2]], [0.043 * w, 0.011, L * 0.44], 0.009, { F: [side, [0, 1, 0], f], k: 0.003, paint: sole, bone: foot }));
  S.push(box([fore[0], 0.011, fore[2]], [0.05 * w, 0.011, L * 0.24], 0.01, { F: [side, [0, 1, 0], f], k: 0.003, paint: sole, bone: toe }));
  S.push(box([heel[0], 0.018, heel[2]], [0.04 * w, 0.018, 0.032], 0.008, { F: [side, [0, 1, 0], f], k: 0.003, paint: sole, bone: foot }));
  return S;
}

// the way cloth breaks along a sleeve that runs out and down from the shoulder: crooked rings, deepest at the elbow
export const rumple = (amp, f = 46) => {
  const at = (x, y, z) => {
    const l = abs(x) * 0.65 - y * 0.76, n = noise(x * 8, y * 8, z * 8, 3), w = 0.35 + 0.65 * Math.exp(-(((l + 0.76) / 0.1) ** 2));
    return amp * (w * sin(l * f + 9 * n + 1.3 * atan2(z, y - 1.4)) * smooth(-0.3, 0.5, noise(x * 11, y * 11, z * 13, 8) + n * 0.5) + 0.7 * noise(x * 17, y * 17, z * 17, 5));
  };
  return at;
};

// barnacles over the patch of a surface near c: at(i) must give [point, outward]
export const barnacles = (n, at, o = {}) =>
  Array.from({ length: n }, (_, i) => {
    const [p, out, bone] = at(i, k => hash(i, k, 3, o.seed || 7)), r = (o.r || 0.012) * (0.5 + 0.9 * hash(i, 1, 2, 5)), h = r * (0.7 + 0.5 * hash(i, 4, 2, 5));
    return [lathe(V.mad(p, out, -r * 0.25), [[r, 0], [r * 0.72, h * 0.7], [r * 0.42, h]], r * 0.2, { to: out, k: 0.003, paint: M.barnacle, bone: bone === undefined ? o.bone : bone }), ball(V.mad(p, out, h * 0.2), r * 0.5, { k: 0.002, paint: mix(M.barnacle, { c: [0.06, 0.05, 0.05] }), bone: bone === undefined ? o.bone : bone })];
  });

// strips of cloth hung round a waist. strands: [{ a: which way it faces (0 front, + left), bones: [4], ys: [4] }]. Weights slide from strip to strip and from joint to joint
export function hung(o) {
  const { strands, root, top, foot, radius, from = -Math.PI, to = Math.PI, nu = 48, nv = 12, folds = () => 0, look, hem = () => 0, two = 0.004, centre = [0, 0] } = o;
  const turn = a => atan2(sin(a), cos(a));
  const f = (u, v) => {
    const a = lerp(to, from, u), y1 = foot + hem(a), y = lerp(top, y1, v), [rx, rz] = radius(v, a), w = folds(a, v);
    return [centre[0] + sin(a) * (rx + w), y, centre[1] + cos(a) * (rz + w)];
  };
  return sheet(nu, nv, f, (u, v, s) => {
    const a = lerp(to, from, u), y = f(u, v)[1], near = strands.map(t => [t, abs(turn(a - t.a))]).sort((p, q) => p[1] - q[1]).slice(0, 2), sum = near[0][1] + near[1][1] || 1, W = new Map();
    near.forEach(([t, d], i) => {
      const w = smooth(0, 1, 1 - d / sum);
      let k = 0;
      while (k < 3 && y < t.ys[k + 1]) k++;
      const q = k < 3 ? clamp((t.ys[k] - y) / (t.ys[k] - t.ys[k + 1])) : 0, hold = smooth(top - (o.belt || 0.12), top, y);
      W.set(root, (W.get(root) || 0) + w * hold);
      W.set(t.bones[k], (W.get(t.bones[k]) || 0) + w * (1 - q) * (1 - hold));
      if (k < 3) W.set(t.bones[k + 1], (W.get(t.bones[k + 1]) || 0) + w * q * (1 - hold));
    });
    return { ...look(u, v, s, a), bones: [...W].sort((p, q) => q[1] - p[1]) };
  }, two);
}
export { V, TAU, ball, bar, box, clamp, curve, cut, drum, fbm, frame, hash, lathe, lerp, limb, noise, ramp, ring, rope, smooth };
