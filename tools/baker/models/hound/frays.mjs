// Everything that has come loose: the ruff at its neck, the hackles, the brush of its tail, brows and beard. Each end is a yarn of its own, a tube of three sides
import { strips } from '../../strips.mjs';
import { BACK, CHEST, EAR, FORE, HACKLES, HEAD, HIND, HIPS, JAW, LAY, NAPE, NECK, POLL, SLACK, TAIL, TAU, V, aged, at, clamp, curve, frame, hash, lerp, noise, smooth } from './_rig.mjs';
import { COLLAR, THROAT } from './neck.mjs';
import { hoop } from './trunk.mjs';
const { sin, cos, abs, max, min, PI, hypot, round } = Math;

const YARN = seed => ({ c: [0.62, 0.52, 0.37], rough: 0.9, soft: 0.25, lay: LAY.rope, scl: 15.9,
  fine: (x, y, z) => 0.0007 * sin(x * 2400 + y * 900),
  look(t, x, y, z) {
    // two turns of thread and a little dirt; paler toward its end
    const h = hash(seed, 3, 5, 1), n = noise(x * 90 + seed, y * 26, seed * 1.7, 3), tone = lerp([0.4, 0.31, 0.2], [0.66, 0.57, 0.43], h);
    void tone;
    for (let i = 0; i < 3; i++) t.c[i] = lerp([0.3, 0.225, 0.135][i], [0.66, 0.565, 0.415][i], clamp(0.3 + 0.55 * h + 0.45 * n + 0.18 * sin(x * 2400 + y * 900))) * (h > 0.97 ? [0.86, 0.3, 0.22][i] : h < 0.1 ? 0.42 : 1);
    t.rough = 0.9;
    aged(t, ...t.p);
  } });
// P: where it runs. r: at its root. bones: [[bone, t], …] along it
function yarn(P, r, bones, seed, nv = 3) {
  const C = curve(P, 24), run = [0];
  for (let i = 1; i < C.length; i++) run.push(run[i - 1] + V.len(V.sub(C[i], C[i - 1])));
  const len = run[24], F0 = frame(V.sub(P[1], P[0]), [0.3, 0.2, 1]), turn = hash(seed, 1, 2, 3) * TAU, spot = v => { const f = clamp(v) * 24, i = min(23, Math.floor(f)); return [V.lerp(C[i], C[i + 1], f - i), V.norm(V.sub(C[i + 1], C[i]))]; };
  const vs = Array.from({ length: nv + 1 }, (_, j) => j / nv), paint = YARN(seed);
  return { nu: 3, nv, closed: true, vs, paint, seed, soft: 0.25, scl: 15.9, far: 4,
    at(u, v) {
      const [p, d] = spot(v), x = V.norm(V.sub(F0[0], V.mul(d, V.dot(F0[0], d)))), z = V.cross(x, d), a = u * TAU + turn, w = r * (v < 0.7 ? 1 - 0.22 * v : 0.846 * (1 - (v - 0.7) / 0.3) + 0.06);
      return V.add(p, V.add(V.mul(x, cos(a) * w), V.mul(z, sin(a) * w)));
    },
    flat: (u, v) => [u * TAU * r, v * len],
    bones(p, u, v) {
      if (bones.length === 1) return [[bones[0][0], 1]];
      let i = 0;
      while (i < bones.length - 2 && v > bones[i + 1][1]) i++;
      const k = clamp((v - bones[i][1]) / (bones[i + 1][1] - bones[i][1] || 1));
      return [[bones[i][0], 1 - k], [bones[i + 1][0], k]];
    } };
}
export const mm = 2;
export default () => {
  const L = [], q = (i, j, k = 0) => hash(i, j, k, 77), n = (i, j, k = 0) => q(i, j, k) * 2 - 1;
  let id = 0;
  // from p, out along o and then over toward d, drooping by `fall`
  const end = (p, o, d, len, r, bones, { fall = 0.25, wild = 0.35, nv = 3 } = {}) => {
    const i = id++, l = len * (0.7 + 0.6 * q(i, 1)), a = V.norm(V.add(o, [n(i, 2) * wild, n(i, 3) * wild, n(i, 4) * wild])), b = V.norm(V.add(d, [n(i, 5) * wild, n(i, 6) * wild - fall, n(i, 7) * wild])), p1 = V.mad(p, a, l * 0.34), p2 = V.mad(p1, V.norm(V.lerp(a, b, 0.7)), l * 0.34), p3 = V.mad(p2, V.norm(V.add(b, [0, -fall, 0])), l * 0.36);
    L.push(yarn([V.mad(p, a, -r * 1.2), p1, p2, p3], r * (0.75 + 0.5 * q(i, 8)), bones, i + 1, nv));
  };
  // ───── the ruff: round the neck in three rows, long under the throat
  for (let row = 0; row < 3; row++) for (let i = 0; i < 17; i++) {
    const a = ((i + (row & 1) * 0.5 + 0.35 * n(i, row, 3)) / 17) * TAU, u = [0.9, 0.7, 0.5][row] + 0.05 * n(i, row, 4), p0 = curve(THROAT, 30), k = min(29, Math.floor(u * 30)), c = p0[k], d = V.norm(V.sub(p0[k + 1], c)), F = frame(d, [1, 0, 0]), o = V.add(V.mul(F[0], sin(a)), V.mul(F[2], cos(a))), down = clamp(-o[1] * 0.7 + 0.45), w = [0.05, 0.066, 0.078][row];
    const b = row === 0 ? POLL : row === 1 ? NAPE : NECK, front = o[1] < -0.2;
    end(V.mad(c, o, w), o, V.mad(V.mul(d, -1), [0, -1, 0], 0.5), lerp(0.075, 0.15, down) * [0.85, 1, 1.05][row], 0.0062, front ? [[b, 0], [SLACK + (row === 0 ? 2 : 1), 0.9]] : [[b, 0]], { fall: 0.45 });
  }
  // ───── the hackles: nape, withers and back, lying back till it is angry
  [[NAPE, [[0, 1.02, 0.47], [0, 0.93, 0.345]], 13], [CHEST, [[0, 0.905, 0.31], [0, 0.858, 0.14]], 14], [BACK, [[0, 0.862, 0.1], [0, 0.862, -0.12]], 12]].forEach(([b, [A, Z], m], g) => {
    for (let i = 0; i < m; i++) {
      const u = (i + 0.5 * q(i, g, 21)) / m, p = V.add(V.lerp(A, Z, u), [0.022 * n(i, g, 22), 0.004, 0]), o = V.norm([p[0] * 12, 1, -0.75]);
      end(p, o, [0, 0.12, -1], [0.095, 0.105, 0.075][g] * (0.75 + 0.5 * sin(PI * u)), 0.0058, [[HACKLES + g, 0]], { fall: 0.02, wild: 0.24 });
    }
  });
  // ───── the brush
  for (let i = 0; i < 25; i++) { const a = i * 2.4, r = Math.sqrt((i + 0.5) / 25), c = V.lerp(at(TAIL + 4), at(TAIL + 5), 0.1 + 0.25 * (1 - r)), d = V.norm(V.sub(at(TAIL + 5), at(TAIL + 4))), F = frame(d, [1, 0, 0]), o = V.add(V.mul(F[0], cos(a)), V.mul(F[2], sin(a))); end(V.mad(c, o, 0.013 * r), V.norm(V.mad(d, o, 0.95 * r)), d, 0.19, 0.0066, [[TAIL + 4, 0], [TAIL + 5, 0.42]], { fall: 0.16, wild: 0.2 }); }
  for (const s of [1, -1]) {
    // ───── ears, brows, whiskers, beard
    for (let i = 0; i < 5; i++) end([s * (0.13 + 0.004 * n(i, s, 31)), 0.998 + 0.008 * n(i, s, 32), 0.507 + (i - 2) * 0.012], [s * 0.15, -1, 0], [s * 0.1, -1, 0.1], 0.062, 0.0048, [[EAR(s) + 1, 0]], { fall: 0.3, wild: 0.3, nv: 3 });
    for (let i = 0; i < 6; i++) { const u = i / 5; end([s * lerp(0.026, 0.06, u), lerp(1.034, 1.024, u), lerp(0.668, 0.612, u)], [s * 0.5, 0.75, 0.55], [s * 0.85, -0.25, 0.25], 0.04, 0.0036, [[HEAD, 0]], { fall: 0.3, wild: 0.35, nv: 2 }); }
    for (let i = 0; i < 6; i++) { const u = i / 5; end([s * lerp(0.0265, 0.052, u), lerp(0.94, 0.948, u), lerp(0.79, 0.625, u)], [s * 0.9, -0.15, 0.1], [s * 0.35, -0.75, -0.75], lerp(0.035, 0.06, u), 0.0036, [[HEAD, 0]], { fall: 0.35, wild: 0.3, nv: 2 }); }
    for (let i = 0; i < 7; i++) { const u = i / 6; end([s * lerp(0.004, 0.034, u), lerp(0.888, 0.905, u), lerp(0.79, 0.675, u)], [s * 0.2, -1, 0.1], [0, -1, -0.45], lerp(0.075, 0.05, u), 0.0042, [[JAW, 0]], { fall: 0.4, wild: 0.3, nv: 2 }); }
    // behind the jaw
    for (let i = 0; i < 5; i++) end([s * 0.058, 0.955 - 0.011 * i, 0.53 - 0.004 * i], [s * 1, 0, -0.35], [s * 0.2, -0.6, -1], 0.07, 0.0046, [[HEAD, 0]], { fall: 0.35, wild: 0.35, nv: 3 });
    // ───── feathers: behind the elbow, down the forearm, under the hock
    const f = FORE(s), h = HIND(s), E = at(f.fore), W = at(f.hand), K = at(h.shank), Q = at(h.hock);
    for (let i = 0; i < 8; i++) { const u = i / 7, p = V.add(V.lerp(E, W, u * 0.72), [s * 0.004 * n(i, s, 41), 0.012, -0.036 + 0.006 * u]); end(p, [s * 0.15, -0.2, -1], [0, -1, -0.45], lerp(0.095, 0.045, u), 0.0048, [[f.fore, 0]], { fall: 0.5, wild: 0.3, nv: 2 }); }
    for (let i = 0; i < 7; i++) { const u = i / 6, p = V.lerp([s * 0.075, 0.66, -0.5], [s * 0.105, 0.47, -0.44], u); end(p, [s * 0.3, -0.2, -1], [0, -1, -0.4], lerp(0.1, 0.06, u), 0.0052, [[u < 0.3 ? HIPS : h.thigh, 0], [h.thigh, 0.5]], { fall: 0.5, wild: 0.3, nv: 2 }); }
    for (let i = 0; i < 4; i++) end(V.add(Q, [s * 0.006 * n(i, s, 51), 0.016 - 0.02 * i, -0.036 + 0.004 * i]), [0, -0.1, -1], [0, -1, -0.3], 0.05, 0.0042, [[h.hock, 0]], { fall: 0.5, wild: 0.35, nv: 3 });
    void K;
    // ───── the two hoops that have parted
    const [g, to] = s > 0 ? [7, 0.56] : [5, 0.56], R = hoop(g, s, to), p = V.add(R[R.length - 1], [s * 0.016, -0.012, -0.01]);
    for (let i = 0; i < 7; i++) end(p, [s * 0.5, -0.8, -0.2], [s * 0.4, -1, -0.2], 0.055, 0.0046, [[BACK, 0]], { fall: 0.3, wild: 0.75, nv: 3 });
  }
  // ───── under the belly, along the slack line, and odd ends down its back
  for (let i = 0; i < 9; i++) { const u = i / 8, p = curve([[0, 0.45, -0.02], [0, 0.49, -0.1], [0, 0.545, -0.17], [0, 0.57, -0.245], [0, 0.61, -0.32]], 20)[round(u * 20)]; end(V.add(p, [0.014 * n(i, 3, 61), -0.008, 0]), [0.2 * n(i, 4, 61), -1, 0], [0, -1, -0.35], 0.075, 0.0046, [[u < 0.25 ? BACK : SLACK, 0]], { fall: 0.4, wild: 0.35, nv: 2 }); }
  for (let i = 0; i < 9; i++) { const z = lerp(-0.14, -0.46, i / 8), a = 1.1 * n(i, 5, 71); end([sin(a) * 0.04, 0.812 + cos(a) * 0.036 - 0.055 * smooth(-0.25, -0.46, z), z], [sin(a), cos(a), -0.6], [sin(a) * 0.4, 0, -1], 0.05, 0.0042, [[z < -0.3 ? HIPS : z < -0.2 ? 2 : BACK, 0]], { fall: 0.15, wild: 0.4, nv: 2 }); }
  console.log('  hound, frays: ' + L.length + ' ends');
  return strips(L, { cell: 0.016, far: 0.12, floor: 0.35, amount: 0.7, contact: false, tris2: 600 });
};
export { bones } from './_rig.mjs';
