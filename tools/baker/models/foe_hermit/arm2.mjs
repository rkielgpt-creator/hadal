// The third arm has been hurt, and he has seen to it himself: linen, wound with one hand and pulled tight with the teeth. It has wept through, and it was a long time ago.
import { part, places, round } from './arm.mjs';
import { smooth, mixc, n3, V, clamp, lerp } from './frame.mjs';
import { limb, field, Group } from '../../sdf.mjs';
import { bandage } from '../../matter.mjs';
import { strips } from '../../strips.mjs';
const { sin, cos, abs, max, min, floor, hypot, PI } = Math, P = places(2), A = 0.3, B = 0.6, LINEN = bandage({ width: 0.05, seep: 0.7, dirt: 0.75, seed: 221 });
// turns that lie over one another like the slates of a roof, none quite parallel
const turns = (a, f) => { const u = (f + 0.05 * (a / (2 * PI)) + 0.012 * sin(a + f * 30)) / 0.05, i = floor(u); return [u - i, i]; };
export { fine } from './arm.mjs';
export default () => part(2, {
  look(t, x, y, z, f, s, { m }) { mixc(t, [0.55, 0.32, 0.36], smooth(0.09, 0.0, max(P.Lf * A - f, f - P.Lf * B)) * 0.4); },
  shapes: () => [new Group([limb(P.fp(A, 0.014, -0.012), P.fp(B, 0.012, -0.015), [[0, 0.075, 0.069], [0.3, 0.067, 0.06], [0.65, 0.058, 0.049], [1, 0.053, 0.043]], { side: P.T, bone: P.fore, k: 0.0015, amp: 0.012,
    paint: { ...LINEN, fine: (x, y, z) => { const [a, f] = round(P, x, y, z), [u] = turns(a, f); return 0.0011 * n3(x * 60, y * 200, z * 60, 222) + 0.0009 * n3(x * 240, y * 60, z * 240, 223); }, look(t, x, y, z) {
      const [a, f] = round(P, x, y, z), [u, i] = turns(a, f), g = n3(x * 190, y * 190, z * 190, 224), m = n3(x * 13, y * 9, z * 13, 225), b = hypot((a - 0.6) * 0.06, f - 0.62) + 0.03 * m;
      t.c = V.mul([0.52, 0.48, 0.38], 0.86 + 0.16 * g + 0.25 * m + 0.12 * n3(i, 1, 1, 226)); t.rough = 0.88; t.metal = 0;
      mixc(t, [0.12, 0.1, 0.075], smooth(0.13, 0.0, u) * 0.75 + smooth(0.92, 1, u) * 0.3); mixc(t, [0.62, 0.58, 0.48], smooth(0.75, 0.9, u) * 0.35);
      mixc(t, [0.47, 0.31, 0.13], smooth(0.17, 0.12, b) * 0.6); mixc(t, [0.27, 0.075, 0.05], smooth(0.115, 0.06, b) * 0.85, 0.6); mixc(t, [0.12, 0.03, 0.025], smooth(0.05, 0.02, b) * 0.7, 0.4);
      mixc(t, [0.2, 0.22, 0.15], smooth(0.2, 0.6, n3(x * 6, y * 6, z * 6, 227) - 0.3 * t.n[1]) * 0.45);
    } }, bump: (x, y, z) => { const [a, f] = round(P, x, y, z), [u] = turns(a, f); return 0.0062 * u - 0.002 + 0.003 * n3(x * 22, y * 40, z * 22, 228); } })], { k: 0.0015 })],
  // the end he could not tuck in
  with() {
    const a = -1.1, R = V.add(V.mul(P.T, sin(a)), V.mul(P.Zf, cos(a))), side = V.cross(P.Yf, R), p0 = V.mad(P.fp(0.57, 0.012, -0.015), R, 0.047);
    return [strips([{ nu: 2, nv: 7, under: 2, thick: 0.004, far: 20, paint: LINEN, seed: 3, flat: (u, v) => [u * 0.045, v * 0.3], bones: () => [[P.fore, 1]], at: (u, v) => { const w = (u - 0.5) * 0.044 * (1 - 0.25 * v), out = 0.03 * sin(v * 2.6) + 0.008 * sin(v * 9), tw = 0.9 * v; return V.add(V.add(p0, V.mul(R, out)), V.add(V.mul(V.add(V.mul(side, cos(tw)), V.mul(R, sin(tw))), w), [0, -0.27 * v, 0])); } }], { cell: 0.02 })];
  },
});
