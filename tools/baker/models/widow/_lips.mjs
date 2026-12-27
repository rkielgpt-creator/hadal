// The edge of her mouth: not a ring of rubber but the skin itself, turned in over the gum and cracked where it turns, with the sockets of the teeth behind it
import { Group, N, PI, REACH, V, abs, ball, clamp, cos, hash, hypot, max, mixIn, noise, rope, sin, smooth } from './_rig.mjs';
import { HIDE } from './_maw.mjs';
export const rim = (L, n, inn = 0, down = 0) => Array.from({ length: n + 1 }, (_, i) => {
  const a = (i / n - 0.5) * 2 * REACH, p = L(a);
  return [p[0] - sin(a) * inn, p[1] + down, p[2] - cos(a) * inn];
});
// it lies in folds along the mouth, and has split across them in a few places
const FOLD = (a, y) => a * 8 + 0.9 * noise(a * 4, y * 14, 2, 3);
const split = (a, y) => { const u = FOLD(a, y), i = Math.floor(u); return smooth(0.16, 0.02, abs(u - i - 0.5)) * (hash(i, 5, 2, 2) < 0.45 ? 1 : 0); };
const SKIN = HIDE({ look(t, x, y, z) {
  const a = Math.atan2(x, z + 0.13), w = split(a, y), in_ = clamp(-(t.n[0] * sin(a) + t.n[2] * cos(a)) * 1.4 + 0.35);
  mixIn(t, [0.17, 0.07, 0.085], in_ * 0.85, 0.2);
  mixIn(t, [0.27, 0.21, 0.215], 0.35 * clamp(t.form) * (1 - in_), 0.25);
  mixIn(t, [0.1, 0.02, 0.03], w * 0.6, 0.2);
} });
export const lips = (L, bone, thick, up, seed) => {
  const n = 24, bump = (x, y, z) => { const a = Math.atan2(x, z + 0.13), r = hypot(x, z + 0.13); return 0.0055 * noise(a * 4, y * 9, seed, 4) + 0.0022 * sin((r * 160 + y * 190) + 2 * noise(a * 5, y * 6, seed, 5)) - 0.004 * split(a, y); };
  const out = rim(L, n, 0.004, up * 0.002), inn = rim(L, n, 0.03, up * 0.014), body = (P, k) => P.map((_, i) => k * thick * (0.55 + 0.45 * sin((i / n) * PI)));
  return [rope(out, body(out, 1), { n: 72, paint: SKIN, bone, k: 0.016, bump, amp: 0.01 }), rope(inn, body(inn, 1.05), { n: 72, paint: SKIN, bone, k: 0.02, bump, amp: 0.01 })];
};
void Group; void N; void V; void ball; void max;
