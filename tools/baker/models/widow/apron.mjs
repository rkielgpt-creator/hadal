// Her apron: a true piece of cloth, gathered at the waist and laid over what is below. Its lace is the last thing one sees before one sees what it hangs in front of
import { Group, LIP, N, V, abs, clamp, cos, lerp, max, min, mixIn, noise, sin, smooth } from './_rig.mjs';
import { join, make } from '../../mesh.mjs';
import { hang } from '../../drape.mjs';
import { CRAPE, GUM, HIDE, apronTop, crape, polar, upper } from './_maw.mjs';
import { lips } from './_lips.mjs';
import { hull } from './trunk.mjs';

const B = [[N.body, 0], [N.body, 0.1], [N.up, 0.34]], LONG = 0.8, dip = a => -0.33 * (1 - cos(a));
const jaw = (sink = 0) => new Group([upper(HIDE(), 1, { bone: B }, sink), upper(GUM(), -1, { bone: N.up, k: 0.0012 }, sink), ...lips(LIP, N.up, 0.019, 1, 3)], { k: 0.004 });
// lace, along the hem: a net with a running wave in it, and a scalloped edge
export const lace = (s, h) => {
  const w = 0.052, u = s / w, f = u - Math.floor(u) - 0.5, e = h - 0.006 * cos(f * Math.PI * 2), leaf = Math.hypot(f * 1.25, (h - 0.03) / 0.03), eye = Math.hypot(f * 2.4, (h - 0.03) / 0.012), m = Math.min(abs((((s + h) * 150) % 1 + 1) % 1 - 0.5), abs((((s - h) * 150) % 1 + 1) % 1 - 0.5));
  return max(smooth(0.42, 0.36, abs(leaf - 0.62) + 0.3), smooth(0.9, 0.7, eye), 0.45 * smooth(0.2, 0.1, m), smooth(0.0035, 0.002, abs(e - 0.0035)), smooth(0.0035, 0.002, abs(h - 0.062)));
};
export const laceBand = (wide = 0.066, make = lace) => k => {
  if (k.hem > wide) return { a: 0 };
  const l = make(k.along, k.hem, wide);
  return { a: smooth(wide, wide - 0.003, k.hem) * 0.92, c: [0, 1, 2].map(i => lerp([0.014, 0.013, 0.018][i], [0.4, 0.385, 0.37][i] * (0.75 + 0.3 * noise(k.s * 40, k.t * 40, 2, 3)), l)), rough: 0.7, h: 0.0011 * l };
};
// another, for the veil: black, in fans, with a flower between one fan and the next
export const fans = (s, h, wide) => {
  const w = wide * 1.05, u = s / w, f = (u - Math.floor(u) - 0.5) * w, r = Math.hypot(f, wide * 0.86 - h) / (wide * 0.8), th = Math.atan2(f, wide * 0.86 - h), rib = smooth(0.3, 0.12, abs((((th * 3.4) % 1) + 1) % 1 - 0.5)), g = Math.hypot(w / 2 - abs(f), h - wide * 0.72) / (wide * 0.2), petal = smooth(0.15, 0.0, abs(g - 0.62 - 0.3 * cos(6 * Math.atan2(w / 2 - abs(f), h - wide * 0.72)))), net = max(smooth(0.16, 0.05, abs((((s + h) * 95) % 1 + 1) % 1 - 0.5)), smooth(0.16, 0.05, abs((((s - h) * 95) % 1 + 1) % 1 - 0.5)));
  const fan = r < 1.06 && abs(th) < 1.35 ? max(rib * smooth(0.2, 0.3, r) * smooth(1.0, 0.94, r), smooth(0.05, 0.02, abs(r - 0.98)), smooth(0.045, 0.02, abs(r - 0.66)), smooth(0.2, 0.14, r)) : 0;
  return max(fan, petal, r > 1.06 || abs(th) >= 1.35 ? net * 0.45 : 0, smooth(0.0032, 0.0018, abs(h - wide * 0.96)));
};
export const blackLace = wide => {
  const f = laceBand(wide, fans);
  return k => { const o = f(k); if (o.a) o.c = o.c.map((c, i) => lerp([0.01, 0.0095, 0.013][i], [0.25, 0.235, 0.24][i], clamp((c - 0.014) / 0.38))); return o; };
};
// Cut as they were worn: drawn up at both hips and tied behind, so that it falls across her in deep curves. The hem hangs lowest in the middle
const HALF = 1.6, on = u => lerp(-HALF, HALF, u), side = u => 1 - smooth(0, 0.14, min(u, 1 - u));
const over = (a, q, up) => {
  const l = LIP(a), r = Math.hypot(l[0], l[2] + 0.13), k = min(q, 1), x = sin(a) * r, z = cos(a) * r;
  return [x * q, apronTop(x * k, -0.13 + z * k) + up - 1.9 * max(0, q - 1), -0.13 + z * q];
};
// where it has caught on something from the inside: [metres to her left, how far up from the hem, how wide]
const RENTS = [[-0.52, 0.15, 0.03], [-0.19, 0.1, 0.022], [0.09, 0.2, 0.04], [0.47, 0.12, 0.026], [0.78, 0.16, 0.03], [-0.86, 0.09, 0.02]];
const rents = (s, up, long) => {
  const w = 0.008 * noise(s * 30, up * 30, 2, 6) + 0.004 * noise(s * 90, up * 90, 3, 6);
  let g = 0.006 + 0.008 * noise(s * 9, 1, 4, 6) + w * 0.6 - up;
  for (const [x, h, r] of RENTS) if (up < h) g = max(g, r * (1 - up / h) ** 0.7 + w - abs(s - x - 0.02 * sin(up * 30 + x * 9)));
  // and moths
  for (const [x, y, r] of [[0.3, 0.33, 0.016], [-0.36, 0.42, 0.012], [-0.68, 0.24, 0.018], [0.62, 0.38, 0.011]]) g = max(g, r - Math.hypot(s - x, up - y) + w);
  void long;
  return g;
};
const cloth = () => {
  const long = u => LONG * (1 + dip(on(u))), H = 0.0115 * 4;
  return hang({
    name: 'apron', body: new Group([...jaw().list, ...hull()], { k: 0.01 }), cloth: 'silk', stuff: { bend: 0.0165, cling: 2.5, rub: 0.6, set: 0.25 }, fine: 0.0115, seed: 5, log: false, grow: 0.004, steps: [400, 700, 2600],
    pieces: [{
      name: 'apron', nu: Math.round((2 * HALF * 0.6 * 1.16) / H), nv: Math.round(LONG / H), hem: 1,
      flat: (u, v) => [(u - 0.5) * 2 * HALF * lerp(0.21, 0.6, v ** 0.8) * 1.16, v * long(u)],
      // it is laid out over the jaw, a hand's breadth above it, and let go
      at: (u, v) => over(on(u), lerp(0.2, 1.12, v ** 0.85), v < 1e-6 ? 0.006 : 0.03 + 0.03 * v + 0.014 * v * cos(on(u) * 23) + 0.016 * sin(v * 30) * side(u)),
      pin: (u, v) => {
        if (v < 1e-6) return true;
        if (u > 1e-6 && u < 1 - 1e-6) return null;
        // gathered at the hip: folded, and folded again, and held
        const k = v * 0.74;
        return over(on(u), lerp(0.2, 1.0, k ** 0.9), 0.012 + 0.009 * (1 - cos(v * 6 * Math.PI * 2)) * smooth(0.05, 0.2, v));
      },
      gone: (u, v, s, t) => rents(s, long(u) - t, long(u)),
    }],
  });
};
export const bones = p => { const k = smooth(0.24, 0.5, polar(LIP, p[0], p[2])[1]); return [[N.body, 1 - k], [N.up, k]]; };
export default () => join(
  make(jaw(0.024), { h: 0.0072, tris: 2100, tris2: 440, name: 'widow, upper jaw', edge: 0.055, hue: 0 }),
  cloth().mesh({ tris: 2900, tris2: 460, edge: 0.09, bones, ...crape, hem: 0.006, stitch: false, art: [laceBand()], lining: { c: [0.03, 0.028, 0.034], rough: 0.6, sky: 0.35 } }),
);
void CRAPE; void V; void mixIn;
