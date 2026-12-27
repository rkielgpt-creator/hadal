// What the parts of the Tolling Hermit share: his bones, the six places where an arm goes in, the profile of his house, and what he is made of.
import { V, clamp, lerp, smooth, TAU } from '../../sdf.mjs';
import { kept } from '../../old.mjs';
import { bronze, iron, wood, n3, f3, over } from '../../matter.mjs';
import { skin } from '../../anatomy.mjs';
export { forge, hard, grain } from '../../armour.mjs';
const { sin, cos, abs, max, min, floor, hypot, atan2, sqrt, PI } = Math;

// [x, y, z, parent]: 1 the bell; arms k from the front left round: 2 + 3k upper arm, 3 + 3k forearm, 4 + 3k hand; 20 to 27 the tongue
export const B = kept('foe_hermit', 'hermitBones'), FLAMES = kept('foe_hermit', 'hermitFlames');
export const wrap = a => (a > PI ? a - TAU : a < -PI ? a + TAU : a);

// ───── the arms. They stand in pairs, as if three men stood in there back to back: the first, third and fifth are left arms, the others right ones
export const ARMS = Array.from({ length: 6 }, (_, k) => {
  const [S, E, W] = [B[2 + 3 * k], B[3 + 3 * k], B[4 + 3 * k]].map(b => b.slice(0, 3)), a = ((k + 0.5) / 6) * TAU, side = k % 2 ? -1 : 1;
  const R = [sin(a), 0, cos(a)], round = [cos(a), 0, -sin(a)]; // outward, and on round the bell
  // T: towards the breast of the man this arm belongs to
  return { k, a, side, S, E, W, R, T: V.mul(round, -side), U: [0, 1, 0], up: V.norm(V.sub(E, S)), Lu: V.len(V.sub(E, S)), Lf: V.len(V.sub(W, E)), upper: 2 + 3 * k, fore: 3 + 3 * k, hand: 4 + 3 * k };
});
// a place at a shoulder: metres towards the breast, up, and outward from the joint
export const at = (A, t, u, r) => V.add(V.mad(V.mad(A.S, A.T, t), A.R, r), [0, u, 0]);
// where the rim of the bell has worn into the arm, metres from the shoulder along it
export const GROOVE = 0.468;

// ───── the bell: the outline of its wall, cut through from the axis outward [radius, height]
const OUT = [[0.985, 1.331], [1.006, 1.332], [1.024, 1.34], [1.034, 1.356], [1.033, 1.38], [1.013, 1.414], [0.976, 1.452], [0.93, 1.494], [0.884, 1.538], [0.84, 1.575], [0.8, 1.612], [0.745, 1.7], [0.7, 1.8], [0.659, 1.9], [0.62, 2], [0.587, 2.1], [0.557, 2.2], [0.529, 2.3], [0.502, 2.4], [0.479, 2.5], [0.465, 2.56], [0.452, 2.6], [0.436, 2.632], [0.408, 2.662], [0.362, 2.692], [0.3, 2.716], [0.22, 2.734], [0.12, 2.744], [0, 2.748]];
const INNER = [[0, 2.69], [0.2, 2.68], [0.3, 2.655], [0.36, 2.62], [0.395, 2.565], [0.414, 2.5], [0.444, 2.4], [0.492, 2.25], [0.547, 2.1], [0.607, 1.95], [0.668, 1.8], [0.73, 1.67], [0.79, 1.575], [0.85, 1.492], [0.905, 1.425], [0.952, 1.366], [0.97, 1.34]];
const table = L => y => { let i = 0; while (i < L.length - 2 && y > L[i + 1][1]) i++; const [a, b] = [L[i], L[i + 1]]; return lerp(a[0], b[0], clamp((y - a[1]) / (b[1] - a[1] || 1))); };
export const WALL = table(OUT.slice(3)), HOLLOW = table(INNER.slice().reverse());
// asked a hundred million times: written down once, every 3 mm
const R0 = 0, R1 = 1.14, Y0 = 1.23, Y1 = 2.85, ST = 0.003, NR = Math.ceil((R1 - R0) / ST), NY = Math.ceil((Y1 - Y0) / ST), D = new Float32Array((NR + 1) * (NY + 1));
{
  const P = [...OUT, ...INNER];
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NR; i++) {
    const x = R0 + i * ST, y = Y0 + j * ST;
    let d = 1e9, s = 1;
    for (let n = 0, m = P.length - 1; n < P.length; m = n++) {
      const [ax, ay] = P[n], [bx, by] = P[m], ex = bx - ax, ey = by - ay, wx = x - ax, wy = y - ay, t = m === P.length - 1 || n === OUT.length ? -1 : clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1));
      if (t >= 0) d = min(d, (wx - ex * t) ** 2 + (wy - ey * t) ** 2);
      const p = y >= ay, q = y < by, w = ex * wy > ey * wx;
      if ((p && q && w) || (!p && !q && !w)) s = -s;
    }
    // the short side under the lip closes it, the one on the axis does not
    const [ax, ay] = OUT[0], [bx, by] = INNER[INNER.length - 1], ex = bx - ax, ey = by - ay, t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey));
    d = min(d, (x - ax - ex * t) ** 2 + (y - ay - ey * t) ** 2);
    D[j * (NR + 1) + i] = s * sqrt(d);
  }
}
// metres from the wall of the bell, negative inside the bronze
export const wall = (r, y) => {
  const u = clamp(r / ST, 0, NR - 0.001), v = clamp((y - Y0) / ST, 0, NY - 0.001), i = floor(u), j = floor(v), f = u - i, g = v - j, k = j * (NR + 1) + i, over = max(r - R1, 0) + max(Y0 - y, 0) + max(y - Y1, 0);
  return (D[k] * (1 - f) + D[k + 1] * f) * (1 - g) + (D[k + NR + 1] * (1 - f) + D[k + NR + 2] * f) * g + over * 0.7;
};
// a place on its outside, and which way it faces there
export const onBell = (a, y, off = 0) => { const s = (WALL(y + 0.01) - WALL(y - 0.01)) / 0.02, l = hypot(1, s), n = [sin(a) / l, -s / l, cos(a) / l]; return { p: V.mad([sin(a) * WALL(y), y, cos(a) * WALL(y)], n, off), n }; };
// the crack, on his left front: angle of its line at a height, and half its width in metres
export const CRACK = 0.95;
export const crackAt = y => CRACK + 0.1 * sin((y - 1.42) * 9) * smooth(1.33, 1.6, y) + 0.05 * n3(y * 14, 1, 2, 3) + 0.018 * n3(y * 47, 4, 2, 5);
export const gape = y => 0.0165 * clamp((2.2 - y) / 0.85) ** 0.8 + 0.004 * n3(y * 33, 7, 1, 9) * smooth(2.2, 2.0, y);

// ───── matter
export const BRONZE = (seed, o) => ({ ...bronze({ polish: 0.3, green: 0.72, brown: 0.75, wear: 0.4, dents: 0.35, grime: 0.6, ...o, seed }), scl: 9 });
export const IRON = (seed, o) => ({ ...iron({ rust: 0.75, wear: 0.35, pits: 0.8, hammer: 0.6, grime: 0.7, ...o, seed }), scl: 9 });
export const OAK = (seed, o) => wood({ kind: 'oak', c: [0.25, 0.195, 0.145], checks: 0.95, worm: 0.55, green: 0.35, wear: 0.4, ...o, seed });
// his skin. Old, bloodless, kept under a stone
export const PALE = (seed, o) => skin({ tone: [0.69, 0.635, 0.56], dead: 0.55, wet: 0.45, blue: 0.25, red: 0.42, veins: 1, wrinkles: 0.9, dirt: 0.12, pruned: 0.7, ...o, seed });
export const mixc = (t, c, k, rough, metal) => { if (k <= 0) return; k = min(k, 1); for (let i = 0; i < 3; i++) t.c[i] += (c[i] - t.c[i]) * k; if (rough !== undefined) t.rough += (rough - t.rough) * k; if (metal !== undefined) t.metal += (metal - t.metal) * k; };
export { V, clamp, lerp, smooth, TAU, n3, f3, over };
