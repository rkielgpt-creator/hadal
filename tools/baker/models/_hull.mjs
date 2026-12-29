// Ships as shipwrights think of them: a keel, frames that spring from it, and strakes laid over the frames. What is left of one is a matter of a few numbers.
import { TAU, V, clamp, fbm, hash, lerp, noise, smooth } from '../sdf.mjs';
import { sheet } from '../mesh.mjs';
import { rod, timber, wood } from './_laid.mjs';
const { sin, cos, abs, max, min, pow, PI, sqrt } = Math;
// where a hull is: s from the stern (0) to the stem (1), t from the keel (0) to the rail (1), q which side. L long, B wide, D deep, out: how far beyond that skin
export function lines({ L = 20, B = 6, D = 4.5, full = 0.42 }) {
  const wide = s => (B / 2) * (s > 0.46 ? 1 - pow((s - 0.46) / 0.54, 2.5) : 1 - 0.42 * pow((0.46 - s) / 0.46, 2)) + 0.05, rise = s => D * (0.42 * pow(max(0, (s - 0.8) / 0.2), 2) + 0.22 * pow(max(0, (0.16 - s) / 0.16), 1.6)), sheer = s => D * 0.24 * pow(abs(2 * s - 0.94), 2.2);
  return (s, t, q, out = 0) => { const b = wide(s) * pow(clamp(t), full) * (1 - 0.1 * t * t * t) + out, y = rise(s) * (1 - t) + (D + sheer(s)) * t; return [q * b, y, L * (s - 0.5) + 0.07 * L * t * smooth(0.72, 1, s) - 0.03 * L * t * smooth(0.2, 0, s)]; };
}
// o: ribs: how many frames, strakes: how many planks high, whole(s, t, q): is it still there, from/to: which part of its length, hue(s, t, q): its paint, thick, deck: height of a deck, or none
export function hull(o) {
  const { L = 20, B = 6, D = 4.5, ribs = 18, strakes = 9, runs = 5, whole = () => true, bare = () => true, from = 0.02, to = 0.98, hue = null, s: S = 1, r = 0.11, deck = 0, keel = true, nu = 3, full = 0.42 } = o, P = lines({ L, B, D, full }), out = [];
  const tarred = (s, t, q, i) => (p, N) => { const l = wood(i, [0, 0, 1])(p, N), c = hue ? hue(s, t, q) : t < 0.5 ? [0.1, 0.09, 0.085] : [0.27, 0.22, 0.17], worn = smooth(0.0, 0.4, fbm(p[0] * 1.6, p[1] * 1.6, p[2] * 0.7, 3, S + 5)); return { ...l, c: V.mul(c.map((v, k) => lerp(v, [0.3, 0.27, 0.23][k], worn * 0.8)), 0.8 + 0.35 * hash(i, 3, S)), rough: 0.72 }; };
  if (keel) for (let i = 0, n = 6; i < n; i++) { const a = lerp(from, to, i / n), b = lerp(from, to, (i + 1) / n); out.push(timber(V.add(P(a, 0, 0), [0, -0.12, 0]), V.add(P(b, 0, 0), [0, -0.12, 0]), r * 1.5, r * 1.9, wood(i + 3, [0, 0, 1], { c: [0.17, 0.13, 0.1] }))); }
  if (to > 0.94) { const pts = [0, 0.3, 0.6, 1.0].map(t => P(0.985, t, 0)); for (let i = 0; i < 3; i++) out.push(timber(pts[i], V.mad(pts[i + 1], V.sub(pts[i + 1], pts[i]), i === 2 ? 0.16 : 0), r * 1.4, r * 2, wood(i + 9, [0, 1, 0], { c: [0.2, 0.15, 0.11] }))); }
  for (let i = 0; i < ribs; i++) { const s = lerp(from, min(to, 0.96), (i + 0.5) / ribs); for (const q of [-1, 1]) { let top = 1.06; for (let t = 0.12; t < 1.06; t += 0.08) if (!bare(s, t, q)) { top = t; break; } if (top < 0.16) continue; const n = 5; out.push(sheet(4, n, (u, v) => { const t = max(0.0001, v * top), p = P(s, t, q, -r * 0.7), a = u * TAU + 0.785, k = r * (1 - 0.35 * v) * 1.25; const e = V.norm(V.sub(P(s, t + 0.03, q), P(s, max(0, t - 0.03), q))), N = [e[1], -e[0], 0]; return V.mad([p[0], p[1], p[2] + cos(a) * k], N, sin(a) * k); }, (u, v) => ({ ...wood(i * 2 + (q > 0 ? 1 : 0), [0, 1, 0], { c: [0.23, 0.18, 0.13] })([s * 9, v * 4, q]), ao: 0.85 }))); } }
  for (const q of [-1, 1]) for (let k = 0; k < strakes; k++) for (let i = 0; i < runs; i++) {
    const t0 = 0.06 + (k / strakes) * 0.94, t1 = 0.06 + ((k + 0.96) / strakes) * 0.94, off = ((k * 0.37) % 1) / runs; let a = lerp(from, to, clamp(i / runs + off - 0.5 / runs)), b = lerp(from, to, clamp((i + 1) / runs + off - 0.5 / runs)); if (i === runs - 1) b = to; if (i === 0) a = from; if (b - a < 0.02) continue;
    // a plank is there or not, and one that is broken ends somewhere else
    const mid = (a + b) / 2, tm = (t0 + t1) / 2; if (!whole(mid, tm, q)) { if (whole(a, tm, q)) b = lerp(a, b, 0.25 + 0.4 * hash(k, i, 7, S)); else if (whole(b, tm, q)) a = lerp(a, b, 0.75 - 0.4 * hash(k, i, 8, S)); else continue; }
    const loose = hash(k, i, q + 5, S) > 0.86 ? 0.16 : 0; out.push(sheet(max(2, Math.round(nu * (b - a) * runs * 0.8)), 1, (u, v) => { const s = lerp(a, b, u), t = lerp(t0, t1, v); return P(s, t, q, 0.045 + (k & 1 ? 0.012 : 0) + loose * u * u); }, (u, v) => tarred(lerp(a, b, u), lerp(t0, t1, v), q, k * 31 + i * 7 + (q > 0 ? 3 : 0))(P(lerp(a, b, u), lerp(t0, t1, v), q), null), q > 0 ? 0.05 : -0.05)); }
  if (deck) for (let i = 0; i < 9; i++) { const s0 = lerp(max(from, 0.06), min(to, 0.9), i / 9), s1 = lerp(max(from, 0.06), min(to, 0.9), (i + 0.94) / 9), y = deck; if (!whole((s0 + s1) / 2, 0.9, 0)) continue; const w = q => P((s0 + s1) / 2, clamp(y / (D * 1.05)), q)[0]; out.push(sheet(4, 1, (u, v) => [lerp(w(-1), w(1), u), y + 0.07 * D * sin(u * PI) * 0.4, L * (lerp(s0, s1, v) - 0.5)], (u, v) => wood(i + 40, [0, 0, 1], { c: [0.33, 0.28, 0.21] })([u * 5, 0, v * 3 + i], null), 0.06)); }
  return out;
}
// laid over, pitched, turned and set down: heel about its length, pitch: bow up, yaw, then where
export function laid(m, { heel = 0, pitch = 0, yaw = 0, at = [0, 0, 0] }) {
  for (const [A, move] of [[m.pos, 1], [m.nrm, 0]]) for (let i = 0; i < A.length; i += 3) { let [x, y, z] = [A[i], A[i + 1], A[i + 2]]; [x, y] = [x * cos(heel) - y * sin(heel), x * sin(heel) + y * cos(heel)]; [y, z] = [y * cos(pitch) + z * sin(pitch), z * cos(pitch) - y * sin(pitch)]; [x, z] = [x * cos(yaw) + z * sin(yaw), z * cos(yaw) - x * sin(yaw)]; A[i] = x + move * at[0]; A[i + 1] = y + move * at[1]; A[i + 2] = z + move * at[2]; }
  return m;
}
