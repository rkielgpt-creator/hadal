// What is in the casks and creels that break: herrings, eels, crabs. Each is a few parts that turn on one another (`on` in _crack.mjs), so that what is
// alive can flap, writhe and run off (src/game/breaks_kinds.js). They are modelled lying round c, and nobody sees them until the thing they are in gives way.
//   herring(W, { c, of, s })   two parts    eel(W, { c, of, s })   six    crab(W, { c, of, s })   nine
import { V, TAU, clamp, hash, lerp, noise, smooth } from '../sdf.mjs';
const { abs, cos, max, min, pow, sin, sqrt } = Math;

// back, flank and belly, by how high on the body a place is (h: -1 to 1); spots of scale that catch the light
const skin = (c, k, back, flank, belly, r = 0.26) => ({ c: [1, 1, 1], rough: r, scl: 9, tone: (x, y, z) => {
  const h = (y - c[1]) / k, n = noise(x * 70, y * 70, z * 70, 3) - 0.5, a = smooth(0.05, 0.5, h + n * 0.35), b = smooth(-0.35, -0.8, h + n * 0.2);
  return flank.map((v, i) => lerp(lerp(v, back[i], a), belly[i], b) * (0.86 + 0.5 * noise(x * 130, y * 190, z * 130, 8)));
} });
const EYE = { c: [0.015, 0.014, 0.013], rough: 0.12 }, IRIS = { c: [0.6, 0.55, 0.38], rough: 0.2, metal: 0.5 };
const lens = (M, p, n, r, look) => { // a small round thing seen from one side
  const X = V.norm(V.cross(n, [0, 1, 0.01])), Y = V.cross(n, X), c = M.at(V.mad(p, n, r * 0.45), n, look), R = Array.from({ length: 7 }, (_, i) => { const a = (i / 6) * TAU, d = V.add(V.mul(X, cos(a)), V.mul(Y, sin(a))); return M.at(V.mad(p, d, r), V.norm(V.add(n, V.mul(d, 0.7))), look); });
  for (let i = 0; i < 6; i++) M.tri(c, R[i], R[i + 1]);
};
// a fin: a flat fan between points, seen from both sides
const fin = (M, L, n, look) => { for (const s of [1, -1]) { const v = L.map(p => M.at(V.mad(p, n, s * 0.0006), V.mul(n, s), look)); for (let i = 1; i < v.length - 1; i++) { M.tri(v[0], v[i], v[i + 1]); M.tri(v[0], v[i], v[i + 1], 1); } } };

export function herring(W, { c, of = 0, s = 1, seed = 0 }) {
  const L = 0.27 * s * (0.86 + 0.28 * hash(seed, 3, 1, 1)), k = L * 0.125, S = skin(c, k, [0.045, 0.085, 0.105], [0.5, 0.52, 0.5], [0.72, 0.7, 0.62], 0.2), F = { c: [0.2, 0.21, 0.19], rough: 0.4 };
  // u: 0 its nose, 1 the root of its tail. How deep it is there; it is a third as thick as it is deep
  const deep = u => k * (u < 0.36 ? pow(sin((u / 0.36) * TAU / 4), 0.62) : 1 - 0.74 * pow((u - 0.36) / 0.64, 1.5)), X = u => c[0] + L * (0.5 - u * 0.86), at = (u, a) => [X(u), c[1] + cos(a) * deep(u) * (cos(a) < 0 ? 1.08 : 0.92), c[2] + sin(a) * deep(u) * 0.42];
  const tube = (M, U, N = 8) => {
    const R = U.map(u => Array.from({ length: N + 1 }, (_, i) => { const a = (i / N) * TAU, p = at(u, a), e = 0.01, t = V.sub(at(min(1, u + e), a), at(max(0, u - e), a)), q = V.sub(at(u, a + 0.1), at(u, a - 0.1)); let n = V.cross(t, q); if (V.dot(n, [0, cos(a), sin(a)]) < 0) n = V.mul(n, -1); return [M.at(p, V.norm(V.add(n, [0, 1e-6, 0])), S, 0.8 + 0.2 * cos(a)), i]; }));
    for (let i = 0; i < R.length - 1; i++) { M.zip(R[i], R[i + 1]); if (i % 2 === 0) { const j = min(R.length - 1, i + 2), few = q => [0, 2, 4, 6, 8].map(k => q[k]); M.zip(few(R[i]), few(R[j]), 1); } }
    return R;
  };
  W.part({ kind: 'fish', mat: 'flesh', of, in: 1 }, M => {
    tube(M, [0.002, 0.03, 0.09, 0.18, 0.3, 0.42, 0.54, 0.62]);
    for (const q of [1, -1]) {
      const u = 0.1, a = q * 1.05, p = at(u, a), n = V.norm([0.25, 0.25, q]);
      lens(M, p, n, L * 0.02, IRIS);
      lens(M, V.mad(p, n, L * 0.004), n, L * 0.0125, EYE);
      fin(M, [at(0.24, q * 2.2), V.add(at(0.33, q * 2.3), [0, -0.004, q * 0.009]), V.add(at(0.36, q * 2.6), [0, -0.012, q * 0.006])], V.norm([0, 0.4, q]), F);
    }
    fin(M, [at(0.44, 0), V.add(at(0.47, 0), [0, k * 0.62, 0]), V.add(at(0.56, 0), [0, k * 0.22, 0]), at(0.57, 0)], [0, 0, 1], F);
  });
  W.part({ kind: 'tail', mat: 'flesh', of, in: 1, on: 1, at: [X(0.6), c[1], c[2]] }, M => {
    tube(M, [0.58, 0.68, 0.78, 0.89, 1]);
    const r = at(1, 0), b = at(1, TAU / 2), x = -L * 0.17;
    fin(M, [[r[0], c[1], c[2]], r, [r[0] + x, c[1] + k * 1.05, c[2]], [r[0] + x * 0.42, c[1], c[2]], [r[0] + x, c[1] - k * 1.1, c[2]], b], [0, 0, 1], F);
    fin(M, [at(0.72, TAU / 2), V.add(at(0.78, TAU / 2), [0, -k * 0.3, 0]), at(0.92, TAU / 2)], [0, 0, 1], F);
  });
}
export function eel(W, { c, of = 0, s = 1, seed = 0 }) {
  const L = 0.62 * s * (0.85 + 0.3 * hash(seed, 5, 1, 1)), k = 0.021 * s, S = skin(c, k, [0.035, 0.042, 0.028], [0.13, 0.12, 0.06], [0.52, 0.46, 0.3], 0.16), N = 6, F = { c: [0.05, 0.055, 0.035], rough: 0.3 };
  const r = u => k * (u < 0.12 ? 0.52 + 0.48 * sin((u / 0.12) * TAU / 4) : 1 - 0.78 * pow((u - 0.12) / 0.88, 1.9)), X = u => c[0] + L * (0.5 - u);
  for (let j = 0; j < N; j++)
    W.part({ kind: j ? 'coil' : 'eel', mat: 'flesh', of, in: 1, ...(j ? { on: 1, at: [X(j / N), c[1], c[2]] } : {}) }, M => {
      // where one goes over into the next its skin hangs on both, so it bends without a corner
      const U = [0, 1, 2, 3].map(i => clamp((j + i / 3) / N, 0.001, 1)), R = U.map(u => Array.from({ length: 7 }, (_, i) => { const a = (i / 6) * TAU, d = [0, cos(a), sin(a)]; return [M.at([X(u), c[1] + d[1] * r(u) * 1.15, c[2] + d[2] * r(u)], d, S, 0.85 + 0.15 * d[1]), i]; }));
      for (let i = 0; i < 3; i++) M.zip(R[i], R[i + 1]);
      const few = q => [0, 2, 4, 6].map(k => q[k]);
      M.zip(few(R[0]), few(R[3]), 1);
      for (const [i, b] of [[0, -1], [3, 1]]) if (j + b >= 0 && j + b < N) for (const [v] of R[i]) M.half.set(v, M.bone + b);
      if (!j) {
        const n = M.at([X(-0.012), c[1] - k * 0.1, c[2]], [1, 0, 0], S);
        for (let i = 0; i < 6; i++) M.tri(n, R[0][i][0], R[0][i + 1][0]);
        for (const q of [1, -1]) lens(M, [X(0.035), c[1] + k * 0.42, c[2] + q * k * 0.52], V.norm([0.2, 0.55, q]), k * 0.24, EYE);
      }
      if (j > 1) for (const q of [1, -1]) if (q > 0 || j > 3) fin(M, [U[0], U[3], U[3], U[0]].map((u, i) => [X(u), c[1] + q * r(u) * (i > 1 ? 1.1 + 0.55 * sin(min(1, u) * 2.6) : 1.0), c[2]]), [0, 0, 1], F);
    });
}
// a shore crab. Its back is up (y); it goes the way of z, sideways, as they do
export function crab(W, { c, of = 0, s = 1, seed = 0 }) {
  const k = 0.062 * s * (0.8 + 0.45 * hash(seed, 7, 1, 1)), red = hash(seed, 7, 2, 1), B = red > 0.6 ? [0.33, 0.125, 0.06] : [0.13, 0.15, 0.07], P = V.add(c, [0, 0, 0]);
  const S = { c: B, rough: 0.34, scl: 10, tone: (x, y, z) => (0.6 + 0.8 * noise(x * 90, y * 90, z * 90, 4)) * (y > P[1] ? 1 : 1.5) }, T = { c: B.map(v => v * 1.15 + 0.03), rough: 0.38, tone: (x, y, z) => 0.7 + 0.6 * noise(x * 120, y * 120, z * 120, 6) }, D = { c: [0.05, 0.035, 0.03], rough: 0.4 };
  W.part({ kind: 'crab', mat: 'shell', of, in: 1 }, M => {
    // the shell: wider than long, broadest in front, flat below, with teeth along its front edge
    const N = 14, rim = Array.from({ length: N }, (_, i) => { const a = (i / N) * TAU, x = cos(a), z = sin(a), q = x > 0 ? 0.86 + (i % 2 ? 0.07 : 0) : 0.62 + 0.16 * abs(z); return [x * q * 0.82, z * (x > -0.2 ? 1.08 : 0.94)]; });
    const top = M.at(V.add(P, [0.02 * k, 0.42 * k, 0]), [0, 1, 0], S), bot = M.at(V.add(P, [0, -0.26 * k, 0]), [0, -1, 0], T), R = [[0.62, 0.33, 0.6], [1, 0.02, 0.5], [0.72, -0.24, -1]].map(([f, y, up]) => rim.map(([x, z]) => M.at(V.add(P, [x * f * k, y * k, z * f * k]), V.norm([x * 0.8, up, z * 0.8]), y < -0.1 ? T : S, y > 0.2 ? 1 : 0.8)));
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      M.tri(top, R[0][i], R[0][j]);
      M.tri(bot, R[2][i], R[2][j]);
      for (const q of [0, 1]) { M.tri(R[q][i], R[q][j], R[q + 1][i]); M.tri(R[q][j], R[q + 1][j], R[q + 1][i]); }
      if (i % 2 === 0) { const l = (i + 2) % N; M.tri(top, R[1][i], R[1][l], 1); M.tri(bot, R[1][i], R[1][l], 1); }
    }
    for (const z of [0.2, -0.2]) { M.rod({ path: [[0.74, 0.1, z], [0.86, 0.26, z * 1.3]].map(q => V.mad(P, q, k)), r: 0.035 * k, sides: 4, look: T, ends: 'none' }); lens(M, V.mad(P, [0.87, 0.28, z * 1.32], k), V.norm([0.8, 0.5, z]), 0.075 * k, EYE); }
  });
  const limb = (M, L, r, look = T) => M.rod({ path: L.map(q => V.mad(P, q, k)), r: (i, u) => r * k * (1 - 0.72 * u), sides: 5, look, skip: 2, flat: 0.8 });
  for (const q of [1, -1]) {
    W.part({ kind: 'claw', mat: 'shell', of, in: 1, on: q > 0 ? 1 : 5, at: V.mad(P, [0.5, -0.05, q * 0.72], k) }, M => {
      const big = q > 0 ? 1 : 0.78;
      limb(M, [[0.45, -0.06, q * 0.66], [0.72, 0.05, q * 1.12], [1.05, 0.02, q * 1.1]], 0.13, S);
      M.rod({ path: [[0.98, 0.02, q * 1.12], [1.18, 0.03, q * 1.02], [1.4, 0.03, q * 0.84], [1.62, 0.02, q * 0.66]].map(p => V.mad(P, p, k)), r: (i) => [0.12, 0.22, 0.17, 0.03][i] * big * k, sides: 6, look: S, skip: 3 });
      M.rod({ path: [[1.28, 0.05, q * 0.78], [1.42, 0.06, q * 0.62], [1.56, 0.04, q * 0.58]].map(p => V.mad(P, p, k)), r: (i) => [0.09, 0.08, 0.02][i] * big * k, sides: 5, look: D, skip: 2 });
    });
    // four legs to a side, in two pairs that swing against each other
    for (const h of [0, 1])
      W.part({ kind: 'legs', mat: 'shell', of, in: 1, on: (q > 0 ? 2 : 6) + h, at: V.mad(P, [0.05, -0.08, q * 0.8], k) }, M => { for (const i of [h, h + 2]) { const a = lerp(0.34, -0.62, i / 3), l = 1 - 0.1 * abs(i - 1.2); limb(M, [[a * 0.8, -0.06, q * 0.72], [a * 1.25, 0.26 * l, q * (0.9 + 0.55 * l)], [a * 1.7, 0.1, q * (1.05 + 0.95 * l)], [a * 1.95, -0.34, q * (1.05 + 1.25 * l)]], 0.085); } });
    if (q > 0) W.part({ kind: 'mouth', mat: 'shell', of, in: 1, on: 4, at: V.mad(P, [0.7, -0.1, 0], k) }, M => M.rod({ path: [[0.7, -0.08, -0.16], [0.78, -0.12, 0], [0.7, -0.08, 0.16]].map(p => V.mad(P, p, k)), r: 0.06 * k, sides: 4, look: D }));
  }
}
export const wriggle = { herring: 2, eel: 6, crab: 8 };
