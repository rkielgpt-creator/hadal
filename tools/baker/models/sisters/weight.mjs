// The weight that drove the light: iron cheeses on a rod, cast at the Foundry. It hangs from the origin, as the lamp does. Four of them took it down
// the tower in a night, and somebody had to wind it up again before morning. She does not drop it any more. She throws it
import { Group, TAU, ball, bar, box, cut, drum, field, lathe, limb, ring, rope } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { IRON, RIM, RUST, STEEL, V, clamp, growth, hash, iron, lerp, noise, over, painted, smooth, stain } from './_rig.mjs';
import { text } from '../tamsin/_rig.mjs';
const { sin, cos, abs, max, min, atan2, hypot, PI } = Math;
const R = 0.104, HALF = 0.0325, FIRST = -0.142, STEP = 0.0715, N = 4;
const cast = iron({ cast: true, rust: 0.55, wear: 0.55, pits: 0.6, seed: 31 }), NAME = text('TAMSIN · XXVIII · TAMSIN · XXVIII · ', 0.03, TAU * R, 0.0034, 0.0036);
// a slot to slip it on by, each a quarter turn from the last
function cheese(i) {
  const y0 = FIRST - i * STEP, turn = 0.5 + i * (PI / 2) + 0.12 * (hash(i, 2, 3, 4) - 0.5), r = R * [0.93, 1, 1, 0.97][i], cs = cos(turn), sn = sin(turn);
  const paint = over(painted(cast, { c: [0.045, 0.047, 0.05], under: [0.3, 0.12, 0.05], gone: 0.55, cracks: 0.6, gloss: 0.4, grime: 0.7, seed: 41 + i }), {
    fine: (x, y, z) => { const a = atan2(x, z) - turn, q = ((a / TAU) % 1 + 1) % 1; return hypot(x, z) > r * 0.9 ? NAME(q * TAU * R, y - y0 + 0.015) : 0; },
    look(t, x, y, z) {
      // the letters are rubbed to bright iron, and between two blows nobody has washed it
      const a = atan2(x, z) - turn, q = ((a / TAU) % 1 + 1) % 1, k = hypot(x, z) > r * 0.9 ? smooth(0.0012, 0.0032, NAME(q * TAU * R, y - y0 + 0.015)) : 0, n = noise(x * 30, y * 30, z * 30, 40 + i), b = smooth(0.25, 0.6, noise(x * 13, y * 13, z * 13, 50 + i) + 0.5 * n) * smooth(-0.2, 0.25, z * 6 + n * 0.4);
      for (let c = 0; c < 3; c++) t.c[c] = lerp(lerp(t.c[c], [0.36, 0.33, 0.3][c], k * 0.75), [0.085, 0.018, 0.014][c], b * 0.7);
      t.rough = lerp(lerp(t.rough, 0.38, k), 0.32, b * 0.6);
      t.metal = lerp(t.metal || 0, 0.9, k * 0.8) * (1 - b * 0.7);
    },
  });
  return field([0, y0, 0, R + HALF], (x, y, z) => {
    const u = x * cs - z * sn, v = x * sn + z * cs, q = hypot(x, z), a = q - r, b = abs(y - y0) - HALF, e = 0.007;
    let d = min(max(a + e, b + e), 0) + hypot(max(a + e, 0), max(b + e, 0)) - e;
    // hollowed on its faces, as they come from the sand
    d = max(d, -(hypot(max(abs(q - 0.062) - 0.02, 0), max(HALF - 0.0045 - abs(y - y0), 0) * 3) - 0.0065));
    // the slot
    return max(d, -max(abs(u) - 0.0135, -v - 0.012)) * 0.8;
  }, { k: 0.0008, paint });
}
export const fine = () => 1.2;
export default () => {
  const I = { paint: IRON, k: 0.002 }, G = [
    // the swivel it hangs by
    ring([0, -0.028, 0], 0.0215, 0.0078, { to: [0, 0, 1], ...I }), drum([0, -0.058, 0], 0.0145, 0.009, 0.003, { ...I, k: 0.005 }), lathe([0, -0.079, 0], [[0.0185, 0.012], [0.021, 0.004], [0.021, -0.006], [0.0165, -0.014]], 0.004, { ...I, k: 0.003 }),
    bar([0, -0.06, 0], [0, FIRST - (N - 1) * STEP - HALF - 0.055, 0], 0.0118, 0.0118, { ...I, k: 0.001 }),
    ...[0, 1, 2, 3].map(cheese),
    // washer, nut, and the spike she had put on it
    drum([0, FIRST - (N - 1) * STEP - HALF - 0.007, 0], 0.047, 0.0055, 0.002, { ...I, k: 0.001 }), cut(ball([0, 0.2, 0], 0.001)),
  ], y1 = FIRST - (N - 1) * STEP - HALF - 0.027;
  G.push(field([0, y1, 0, 0.045], (x, y, z) => { const a = atan2(x, z), s = PI / 3, q = ((a % s) + s) % s - s / 2; return max(hypot(x, z) * cos(q) - 0.0235, abs(y - y1) - 0.0135, hypot(x, z) + abs(y - y1) * 0.6 - 0.032); }, { k: 0.001, paint: RUST }));
  G.push(limb([0, y1 - 0.01, 0], [0, y1 - 0.105, 0], [[0, 0.0175, 0.0175], [0.2, 0.0155, 0.0155], [1, 0.0012, 0.0012]], { paint: STEEL, k: 0.004 }));
  // a hank of weed caught in it, and three that settled there
  G.push(rope([[0.02, FIRST + HALF + 0.004, 0.01], [0.075, FIRST + HALF + 0.007, 0.03], [0.112, FIRST + 0.01, 0.044], [0.116, FIRST - 0.07, 0.05], [0.106, FIRST - 0.15, 0.056], [0.112, FIRST - 0.215, 0.05]], [0.006, 0.0085, 0.009, 0.0085, 0.007, 0.001], { n: 24, k: 0.003, paint: { c: [0.12, 0.125, 0.035], rough: 0.35, soft: 0.3, lay: 13, scl: 6 } }));
  for (const [a, y, s] of [[2.2, 0.012, 0.0125], [2.42, -0.01, 0.0095], [2.05, -0.014, 0.0082]]) {
    const o = [sin(a), 0, cos(a)], c = V.add(V.mul(o, R * 0.99), [0, FIRST - STEP * 2 + y, 0]);
    G.push(lathe(c, [[s, 0], [s * 0.8, s * 0.6], [s * 0.42, s * 1.15]], s * 0.2, { to: o, k: 0.002, paint: { c: [0.5, 0.48, 0.41], rough: 0.85, lay: 21, scl: 9 } }));
  }
  return make(new Group(G.flat(9), { k: 0.002 }), { h: 0.0036, tris: 4600, tris2: 560, name: 'the weight', edge: 0.08, hue: 0 });
};
// ───── the chain: forged links, each the next one's quarter turn. One bone to a link, and every link made about the origin, along z
export const LINKS = 72;
export function chain() {
  const r = 0.0085, long = 0.036, half = 0.0205, U = [0, 1, 1.5, 2, 3, 3.5], round = 4, m = { pos: [], nrm: [], col: [], mat: [], lay: [], scl: [], bi: [], bw: [], idx: [], idx2: [] };
  // a stadium: a straight, a half ring, a straight, a half ring. → [x, z, which way is out]
  const way = q => { const k = Math.floor(q), f = q - k; return k === 0 ? [half, lerp(-long / 2, long / 2, f), 0] : k === 1 ? [cos(f * PI) * half, long / 2 + sin(f * PI) * half, f * PI] : k === 2 ? [-half, lerp(long / 2, -long / 2, f), PI] : [-cos(f * PI) * half, -long / 2 - sin(f * PI) * half, PI + f * PI]; };
  for (let l = 0; l < LINKS; l++) {
    const base = m.pos.length / 3, along = U.length;
    for (let i = 0; i <= along; i++) {
      const [x, z, a] = way(U[i % along]), out = [cos(a), 0, sin(a)], rust = 0.5 + 0.5 * noise(l * 3.1, i * 0.9, 2, 5);
      for (let j = 0; j <= round; j++) {
        // turned by a quarter in every second link; rubbed bright where one hangs in the next
        const b = (j / round) * TAU + PI / 4, c = cos(b), s = sin(b), rub = smooth(0.2, 1, -c) * smooth(0.6, 1, abs(z) / (long / 2 + half)), t = v => (l & 1 ? [-v[1], v[0], v[2]] : v), k = 0.8 + 0.35 * hash(l, i % along, j % round, 3);
        m.pos.push(...t([x + out[0] * c * r, s * r, z + out[2] * c * r]));
        m.nrm.push(...t([out[0] * c, s, out[2] * c]));
        m.col.push(...[0, 1, 2].map(e => lerp(lerp([0.1, 0.09, 0.085][e], [0.2, 0.09, 0.045][e], rust), [0.42, 0.4, 0.37][e], rub * 0.8) * k), lerp(0.6, 0.3, rub));
        m.mat.push(1, lerp(0.75, 0.95, rub), 0, 0);
        m.lay.push(3);
        m.scl.push(9);
        m.bi.push(l, 0, 0, 0);
        m.bw.push(1, 0, 0, 0);
      }
    }
    for (let i = 0; i < along; i++) for (let j = 0; j < round; j++) { const p = base + i * (round + 1) + j, q = p + round + 1; m.idx.push(p, p + 1, q, p + 1, q + 1, q); }
    // from far away a flat link of four sides
    for (const [i, i2] of [[0, 1], [1, 3], [3, 4], [4, 6]]) for (const [j, j2] of [[0, 2], [2, 4]]) { const p = base + i * (round + 1), q = base + i2 * (round + 1); m.idx2.push(p + j, p + j2, q + j, p + j2, q + j2, q + j); }
  }
  const F = Float32Array, B = Uint8Array;
  return { pos: F.from(m.pos), nrm: F.from(m.nrm), col: F.from(m.col), mat: F.from(m.mat), lay: B.from(m.lay), scl: F.from(m.scl), bi: B.from(m.bi), bw: F.from(m.bw), idx: Uint32Array.from(m.idx), idx2: Uint32Array.from(m.idx2) };
}
