// The tongue that swore never to speak: two metres of it, thick as a thigh where it comes out between his teeth. Above, papillae and the furrow down the middle; the
// great ones in a row near the root; below, the frenulum with a dark vein on either side. It has been bitten, and it has been burnt on candles.
import { V, clamp, lerp, smooth, TAU, mixc, n3, f3, over } from './frame.mjs';
import { hash, ball, limb, rope, field, cut, Group } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { skin } from '../../anatomy.mjs';
import { spot, o3 } from '../../matter.mjs';
const { sin, cos, abs, max, min, floor, hypot, atan2, sqrt, exp, PI } = Math;

export const Z0 = 0.34, Y = 1.18;
export const spine = z => { const t = clamp((z - 0.1) / 0.28, 0, 6.999), i = floor(t), f = t - i; return [[20 + i, 1 - f * f * (3 - 2 * f)], [21 + i, f * f * (3 - 2 * f)]]; };
// half its width and half its height on the way out
const table = L => z => { let i = 0; while (i < L.length - 2 && z > L[i + 1][0]) i++; const [a, b] = [L[i], L[i + 1]], t = smooth(a[0], b[0], z); return [lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; };
export const girth = table([[0.3, 0.1, 0.075], [0.7, 0.108, 0.083], [0.95, 0.103, 0.081], [1.3, 0.087, 0.071], [1.62, 0.074, 0.063], [1.85, 0.078, 0.068], [2.05, 0.105, 0.095], [2.2, 0.14, 0.13]]);
const RAW = skin({ tone: [0.43, 0.14, 0.148], dead: 0, wet: 1, red: 0.6, veins: 0.6, wrinkles: 0.5, seed: 120 });
const SCARS = [[1.12, 0.5, 0.075, 0.25], [1.18, 0.42, 0.06, 0.3], [1.46, -0.7, 0.07, -0.2], [0.93, 1.5, 0.08, 0.15], [1.71, 0.2, 0.05, 0.4]]; // [along, angle, long, lean]
const scar = (z, a) => { let d = 1; for (const [c, b, l, k] of SCARS) { const u = (a - b) * 0.09, v = z - c - k * u; d = min(d, hypot(max(abs(u) - l / 2, 0), v)); } return d; };
const lines = (x, y, z, s, w) => smooth(w, 0, abs(o3(x, y, z, s)));
export const TONGUE = {
  ...over(RAW, {
    fine(x, y, z) {
      const a = atan2(x, y - Y), up = cos(a);
      let h = 0.0006 * n3(x * 60, y * 60, z * 40, 121);
      // the muscle under the skin runs across it; papillae lie over that like the pile of a carpet, coarser at the sides
      h += 0.0013 * n3(sin(a) * 9, up * 9, z * 9, 122) + 0.0009 * sin(a * 23 + 4 * n3(x * 11, y * 11, z * 5, 122)) * smooth(0.3, -0.2, abs(up) - 0.5);
      if (up > -0.35) { const d = spot(x * 125, y * 125, z * 105, 123); h += 0.0016 * smooth(-0.35, 0.1, up) * (1 - smooth(0.1, 0.5, d)); }
      const s = scar(z, a); if (s < 0.012) h += 0.002 * smooth(0.012, 0.004, s) - 0.0045 * smooth(0.0035, 0.0, s);
      if (up < 0.1) h += 0.0024 * lines(x * 11, y * 11, z * 7, 124, 0.06) * smooth(0.1, -0.4, up);
      return h;
    },
    look(t, x, y, z) {
      const a = atan2(x, y - Y), up = cos(a), g = n3(x * 150, y * 150, z * 150, 125), m = f3(x * 9, y * 9, z * 6, 126);
      mixc(t, [0.33, 0.085, 0.115], smooth(-0.1, 0.45, m + 0.3 * g) * 0.7);
      // the top is furred and dry in the middle, the sides wet, the underside smooth, dark and blue
      if (up > -0.35) { const d = spot(x * 125, y * 125, z * 105, 123); mixc(t, [0.7, 0.36, 0.33], smooth(0.4, 0.1, d) * smooth(-0.35, 0.3, up) * 0.6, 0.36); }
      mixc(t, [0.62, 0.45, 0.35], smooth(0.75, 0.98, up + 0.12 * m) * smooth(2.1, 1.2, z) * 0.45, 0.5);
      mixc(t, [0.36, 0.09, 0.17], smooth(0.0, -0.7, up) * 0.6, 0.15);
      mixc(t, [0.2, 0.09, 0.24], lines(x * 11, y * 11, z * 7, 124, 0.08) * smooth(0.15, -0.35, up) * 0.75);
      const s = scar(z, a); mixc(t, [0.74, 0.5, 0.46], smooth(0.014, 0.005, s) * 0.7, 0.3); mixc(t, [0.22, 0.03, 0.04], smooth(0.004, 0, s) * 0.9, 0.2);
      mixc(t, [0.15, 0.03, 0.045], smooth(0.25, 0.9, -t.form - t.edge * 0.6 + (1 - t.ao) * 0.6) * 0.8);
      t.rough = clamp(t.rough - 0.08 * smooth(0, 0.6, m), 0.12, 0.6);
    },
  }), soft: 0.6, lay: 15, scl: 7,
};
export const flesh = (o = {}) => {
  const P = { paint: TONGUE, bone: 20, k: 0.01 }, body = field([0, Y, 1.28, 1.05], (x, y, z) => {
    const [rx, ry] = girth(z), u = x / rx, v = (y - Y) / ry, k0 = sqrt(u * u + v * v), k1 = hypot(u / rx, v / ry), e = max(Z0 - z, z - 2.2), d = k1 < 1e-5 ? -ry : (k0 * (k0 - 1)) / k1;
    return max(d * 0.95, e);
  }, { ...P, amp: 0.016, bump(x, y, z) {
    const a = atan2(x, y - Y), up = cos(a);
    // four strings of muscle, thick here and thin there, as something is that pulls itself along
    return 0.0075 * n3(z * 5.5, sin(a) * 2.4, up * 2, 127) + 0.0045 * max(0, sin(a * 3 + 0.9 * sin(z * 6))) - 0.011 * smooth(0.024, 0.004, abs(x + 0.006 * sin(z * 9))) * smooth(0.55, 0.9, up) + 0.006 * n3(sin(a) * 3.1 + 4, up * 3.1, z * 13, 128) - 0.004 * smooth(0.16, 0.0, abs(n3(sin(a) * 1.6, up * 1.6, z * 8.5, 129)));
  } });
  body.far = (x, y, z) => max(hypot(max(abs(x) - 0.12, 0), max(abs(y - Y) - 0.11, 0)), Z0 - z, z - 2.2, 0) * 0.9;
  const at = (a, z, off = 0) => { const [rx, ry] = girth(z); return [sin(a) * (rx + off), Y + cos(a) * (ry + off), z]; }, G = [body];
  // below: the frenulum, a fold like a keel that ends halfway, and a fringe on either side of the two dark veins
  G.push(rope([at(PI, 0.62, 0.012), at(PI, 0.84, 0.02), at(PI + 0.05, 1.05, 0.013), at(PI, 1.3, 0.002), at(PI, 1.45, -0.006)], [0.012, 0.014, 0.011, 0.009, 0.004], { n: 14, ...P }));
  for (const s of [-1, 1]) {
    G.push(rope([0.66, 0.8, 0.95, 1.1, 1.26, 1.42, 1.58, 1.75].map((z, i) => at(PI - s * (0.52 + 0.1 * sin(i * 2.1 + s)), z, 0.001)), [0.0125, 0.013, 0.0115, 0.0105, 0.009, 0.0075, 0.006, 0.004], { n: 28, ...P, k: 0.006 }));
    G.push(rope([0.7, 0.85, 1.0, 1.15, 1.32].map((z, i) => at(PI - s * (0.92 + 0.07 * sin(i * 1.7 + s)), z, 0.003)), 0.0055, { n: 18, ...P, k: 0.004 }));
  }
  // above, where it leaves the mouth: the great papillae in a V, each in its own ditch
  for (let i = 0; i < 9; i++) { const u = (i - 4) / 4, a = u * 0.95, z = 0.93 + 0.12 * (1 - abs(u)); const p = at(a, z, 0), n = V.norm([sin(a), cos(a), 0]); G.push(cut(ball(p, 0.0165), { k: 0.006 }), ball(V.mad(p, n, -0.002), [0.0095, 0.0085, 0.0095], { to: n, ...P, k: 0.002 })); }
  return G;
};
export const bones = p => spine(p[2]);
