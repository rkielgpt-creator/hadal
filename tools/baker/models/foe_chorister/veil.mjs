// The hood below the chin: the mantle over the shoulders and upper arms, its torn points, the long wet tail behind (bones 55 to 58), and the lacing of
// sinew and small bones that holds its front edges together over the breastbone. Above the chin it is head.mjs; the hide itself is hide.mjs.
import { Group, V, ball, bar, box, clamp, fbm, field, lerp, limb, noise, only, rope, smooth } from '../../sdf.mjs';
import { make, join } from '../../mesh.mjs';
import { strips } from '../../strips.mjs';
import { B, P, BONE, HOOD, ROPE, LAY, tidy, dim } from './frame.mjs';
import { hide, HIDE, SEAM, seam, outer, matter, hang } from './hide.mjs';
const { abs, max, min, sin, cos, PI } = Math;

// sinew: dried to amber cord, darker where it is knotted
const SINEW = { c: [0.5, 0.4, 0.27], rough: 0.5, soft: 0.3, lay: LAY.rope, scl: 16, look(t) { t.c = V.mul(t.c, 0.75 + 0.5 * noise(t.p[0] * 90, t.p[1] * 90, t.p[2] * 90, 2)); } };

// the tail: the longest of its points, heavy with water: three folds that have wrung themselves together on the way down, split at the end; a shorter one beside it
const TAIL = [[1.5, -0.118], [1.34, -0.13], [1.21, -0.158], [1.1, -0.19], [0.84, -0.212], [0.54, -0.222]], ztail = y => { let i = 0; while (i < 4 && y < TAIL[i + 1][0]) i++; return lerp(TAIL[i][1], TAIL[i + 1][1], clamp((TAIL[i][0] - y) / (TAIL[i][0] - TAIL[i + 1][0]))); };
const swing = p => { const J = [55, 56, 57, 58].map(b => [b, P(b)[1]]), y = p[1]; if (y > J[0][1]) { const k = smooth(1.5, J[0][1], y); return [[3, 1 - k * 0.55], [55, k * 0.55]]; } for (let i = 0; i < 3; i++) if (y > J[i + 1][1]) { const t = (J[i][1] - y) / (J[i][1] - J[i + 1][1]); return [[J[i][0], 1 - t], [J[i + 1][0], t]]; } return [[58, 1]]; };
const cusp = v => 2 * abs(cos(v)) - 1.1;
function tail() {
  const W = HOOD(7, { damp: 1, worn: 0.75, salt: 0.5 }), out = [];
  for (const [x0, y0, y1, w0, w1, z0, k, nu, nv] of [[-0.012, 1.36, 0.5, 0.085, 0.013, 0, 0, 6, 13], [0.056, 1.33, 0.86, 0.044, 0.008, 0.012, 3, 4, 7]]) {
    const L = y0 - y1, at = (u, v) => {
      const y = lerp(y0, y1, v), q = (u - 0.5) * 2, w = lerp(w0, w1, v ** 1.25) * (1 + 0.2 * noise(v * 6, q > 0 ? 3 : 7, k, 5)), tw = 1.15 * sin(v * 3.3 + k) * smooth(0.1, 0.6, v), x = x0 * (1 - v * 0.5) + 0.02 * sin(v * 5 + k), d = -0.013 * cusp(q * 3.1 + 0.8 * sin(v * 4)) * (1 - 0.55 * v) + 0.012 * sin(v * 8 + k);
      const p = [x + q * w * cos(tw), y - 0.06 * smooth(0.86, 1, v) * abs(q) * (0.6 + 0.5 * noise(q * 3, k, 1, 8)) - 0.02 * abs(q) * v, ztail(y) - z0 + d + q * w * sin(tw)];
      return p;
    };
    out.push({ nu, nv, at, turn: true, flat: (u, v) => [(u - 0.5) * 2 * w0, v * L], paint: W, seed: k + 1, under: 2, thick: 0.0065, bones: swing, last(t, u, v) {
      // rubbed pale along its edges, green and black below
      const e = smooth(0.13, 0.0, min(u, 1 - u)) + smooth(0.95, 1, v), y = t.p[1];
      t.c = V.lerp(t.c, [0.3, 0.32, 0.26], clamp(e * (0.35 + 0.4 * noise(t.p[0] * 60, y * 60, k, 3))));
      t.c = V.mul(t.c, lerp(0.55, 1, smooth(0.55, 1.3, y)) * (1 + 0.5 * cusp((u - 0.5) * 6.2) * 0.35));
      t.c = V.lerp(t.c, [0.05, 0.1, 0.06], 0.5 * smooth(0.1, 0.45, fbm(t.p[0] * 13, y * 7, t.p[2] * 13, 3, 23)));
      t.rough = lerp(t.rough, 0.32, smooth(0.0, 0.4, fbm(t.p[0] * 30, y * 4, 3, 3, 24)));
    } });
  }
  return strips(out, { tris2: 150 });
}

export default () => {
  const cut = field([0, 1.2, -0.02, 0.75], (x, y, z) => -seam(x, y, z), {});
  const mantle = tidy(hang(make(new Group([field([0, 1.6, -0.03, 0.72], hide(0.0068), { paint: HIDE, bone: 3, k: 0.001 }), only(cut)]), { h: 0.0058, tris: 2000, tris2: 580, edge: 0.08, hue: 0, melt: 0, touch: matter, name: 'the mantle' })));
  const T = dim(tail(), () => 0.5);
  // the lacing: five crossings of sinew, each over a small bone that serves as a toggle; crooked, and one of them broken
  const lace = [], zf = y => 0.083 + 0.1 * (1.72 - y) * (y > 1.6 ? 1 : 0.6);
  for (let i = 0; i < 5; i++) {
    const y = 1.735 - i * 0.031, q = noise(i * 3.7, 2, 1, 21), z = zf(y) + 0.01, a = [-0.058 - 0.008 * q, y + 0.012 * q, z - 0.016], b = [0.06 + 0.006 * q, y - 0.01 - 0.01 * q, z - 0.016], m = [0.01 * q, y + 0.004, z + 0.006];
    // the fourth has torn out of the left edge and hangs
    if (i === 3) lace.push(rope([a, V.lerp(a, m, 0.6), [m[0] - 0.012, m[1] - 0.03, m[2] + 0.004]], 0.0024, { n: 8, paint: SINEW, bone: 3, k: 0.001 }));
    else lace.push(rope([a, V.lerp(a, m, 0.55), m, V.lerp(b, m, 0.5), b], 0.0024, { n: 10, paint: SINEW, bone: 3, k: 0.001 }));
    // a finger bone with its two heads, or the keel of a gull
    const d = V.norm([0.25 * q, 1, 0.1]), c = i === 3 ? [m[0] - 0.012, m[1] - 0.04, m[2] + 0.004] : m, L = 0.017 + 0.004 * q;
    if (i === 1) lace.push(ball(c, [0.016, 0.0034, 0.0105], { to: [0.3, 0.2, 1], side: [0.2, 1, 0], paint: BONE(), bone: 3, k: 0.001, stiff: true }));
    else lace.push(bar(V.mad(c, d, -L), V.mad(c, d, L), 0.0033, 0.0029, { paint: BONE(), bone: 3, k: 0.001, stiff: true }), ball(V.mad(c, d, -L), 0.0052, { paint: BONE(), bone: 3, k: 0.002, stiff: true }), ball(V.mad(c, d, L), [0.0046, 0.004, 0.0046], { paint: BONE(), bone: 3, k: 0.002, stiff: true }));
  }
  const L = make(new Group(lace), { h: 0.0022, tris: 320, tris2: 60, hue: 0, name: 'the lacing' });
  // The hood was sewn to the mantle once, over a cord. It runs where the two meshes meet, all the way round from one front edge to the other
  const cord = [];
  for (let i = 0; i <= 44; i++) {
    const a = lerp(0.42, 2 * PI - 0.42, i / 44), at = r => { const z = -0.03 + r * cos(a); return [r * sin(a), SEAM - 0.45 * (z + 0.03), z]; };
    let r = 0.36;
    for (let k = 0; k < 160; k++) { const q = outer(...at(r)); if (q < 0.0004) break; r -= max(q * 0.6, 0.0006); }
    cord.push(at(r + 0.0012));
  }
  const TWINE = ROPE(12, { r: 0.0052, c: [0.17, 0.15, 0.115], wet: 0.8 }), sewn = hang(make(new Group([rope(cord, cord.map((_, i) => 0.0052 + 0.0012 * noise(i * 0.9, 3, 1, 4)), { n: 88, paint: TWINE, bone: 3, k: 0.001 })]), { h: 0.0028, tris: 300, tris2: 90, hue: 0, name: 'the seam' }));
  return join(mantle, T, L, sewn);
};
export const bones = B;
