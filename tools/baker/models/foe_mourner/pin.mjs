// Two things of metal that he wears for others. The brooch at the throat: under a drop of glass a plait of brown hair, round it a rosette of tarnished silver; it holds the pall.
// And the plate off a coffin, engraved tin, screwed to a ribbon so that it would not be parted from its name: a thumb has rubbed the name away. Each is made where the cloth lies
import { Group, PI, TAU, V, ball, box, clamp, fbm, field, lerp, noise, smooth, tint } from './_s.mjs';
import { make } from '../../mesh.mjs';
import { over, silver } from '../../matter.mjs';
import { sheets } from './frame.mjs';
const { min, max, abs, sin, cos, hypot, floor, sqrt, atan2 } = Math;

const axes = n => { const y = V.norm(V.sub([0, 1, 0], V.mul(n, n[1]))); return [V.cross(y, n), y, n]; };
const into = (c, F) => (x, y, z) => { const q = [x - c[0], y - c[1], z - c[2]]; return [V.dot(q, F[0]), V.dot(q, F[1]), V.dot(q, F[2])]; };
export function brooch(c, n, bone = 3) {
  const F = axes(n), T = into(c, F), H = { bone, stiff: true, k: 0.0005 }, R = 0.0205;
  const SIL = over(silver({ tarnish: 0.4, wear: 1, seed: 91 }), { look(t, x, y, z) { const [a, b] = T(x, y, z), r = hypot(a, b); t.c = V.mul(t.c, 1 - 0.55 * smooth(0.003, 0.0005, abs(r - R - 0.0015)) - 0.3 * clamp(-t.form)); } });
  // hair, plaited: two strands over two, under glass that has yellowed
  const HAIR = { c: [0.24, 0.15, 0.1], rough: 0.1, soft: 0, lay: 17, scl: 6, look(t, x, y, z) { const [a, b] = T(x, y, z), u = (a + b) * 150, v = (a - b) * 150, i = floor(u) + floor(v), w = i & 1 ? u - floor(u) : v - floor(v), s = i & 1 ? v : u, hair = noise(s * 7, floor(u) * 3.1, floor(v) * 1.7, 4), r = hypot(a, b * 0.86) / R; t.c = V.mul(V.lerp([0.13, 0.085, 0.06], [0.42, 0.3, 0.2], clamp(0.45 + 0.7 * hair)), 0.32 + 0.95 * sqrt(max(0, 1 - (2 * w - 1) ** 2))); t.c = V.lerp(t.c, [0.1, 0.07, 0.05], smooth(0.75, 1, r)); t.c = V.lerp(t.c, [0.85, 0.83, 0.76], 0.7 * smooth(0.22, 0.08, hypot(a + 0.0075, (b - 0.009) * 0.8) / R)); t.rough = 0.08; } };
  const S = [
    field([...c, 0.045], (x, y, z) => { const [a, b, d] = T(x, y, z), th = atan2(a, b), r = hypot(a, b * 0.88), petal = 0.0315 + 0.0036 * abs(cos(th * 7)) - 0.0012, body = max(r - petal, abs(d - 0.0015) - 0.0034 - 0.0022 * smooth(0.034, 0.025, r) - 0.0014 * abs(cos(th * 7))); const q = r - (R + 0.0022), rim = hypot(q, d - 0.006) - 0.0028; return min(body, rim); }, { paint: SIL, ...H }),
    field([...V.mad(c, n, 0.005), 0.026], (x, y, z) => { const [a, b, d] = T(x, y, z); return (sqrt((a / R) ** 2 + ((b * 0.88) / R) ** 2 + ((d - 0.0045) / 0.0085) ** 2) - 1) * 0.0085; }, { paint: HAIR, ...H }),
  ];
  // its pin goes through the velvet and comes out again
  return make(new Group(S, { k: 0.0005 }), { h: 0.0028, tris: 300, tris2: 40, hue: 0, melt: 0, name: 'brooch' });
}
const LETTERS = { rows: [0.026, 0.012, -0.001, -0.014, -0.027] };
export function plate(c, n, bone = 3) {
  const tilt = 0.09, F0 = axes(n), F = [V.add(V.mul(F0[0], cos(tilt)), V.mul(F0[1], sin(tilt))), V.add(V.mul(F0[0], -sin(tilt)), V.mul(F0[1], cos(tilt))), n], T = into(c, F), H = { bone, stiff: true, k: 0.0005 };
  // a shield with drawn-in sides and an urn's shoulders, as the trade sells them by the gross
  const edge = (a, b) => { const y = b / 0.052, w = 0.0375 + 0.0045 * cos(y * 5.2) - 0.02 * max(0, abs(y) - 0.72) ** 1.2; return max((abs(a) - w) * 0.93, (abs(b) - 0.056 + 0.012 * (abs(a) / 0.036) ** 2) * 0.95); };
  // what the graver cut: a border, a cherub's wings no longer legible, five lines of which the middle ones are gone
  const cutIn = (a, b) => { const e = -edge(a, b); let d = smooth(0.0011, 0.0003, abs(e - 0.0065)) * 0.9; d = max(d, smooth(0.0009, 0.0002, abs(e - 0.0092)) * 0.7); LETTERS.rows.forEach((y, i) => { const k = abs(b - y) / 0.0036; if (k < 1 && abs(a) < 0.027 - 0.004 * (i % 2)) { const u = a * 310 + i * 7.3, g = noise(floor(u) * 3.3, i, 2, 8), s = abs(u - floor(u) - 0.5) < 0.17 + 0.06 * g || (abs(abs(b - y) - 0.0026) < 0.0006 && g > 0) || (abs(b - y) < 0.0007 && g < 0) ? 1 : 0; d = max(d, s * (noise(floor(u) * 1.7, i, 5, 9) > -0.62 ? 1 : 0)); } }); return d; };
  const rubbed = (a, b) => smooth(0.03, 0.013, hypot((a - 0.003) * 0.85, (b + 0.001) * 1.2)) ;
  const TIN = over(silver({ tarnish: 0.55, wear: 0.6, dents: 0.8, seed: 93 }), {
    fine: (x, y, z) => { const [a, b, d] = T(x, y, z); return d > 0 ? -0.0011 * cutIn(a, b) * (1 - rubbed(a, b)) + 0.0009 * smooth(0.0045, 0.002, -edge(a, b)) : 0; },
    look(t, x, y, z) { const [a, b, d] = T(x, y, z), r = rubbed(a, b), k = d > 0 ? cutIn(a, b) * (1 - r) : 0, m = fbm(a * 60, b * 60, 2, 3, 7); t.c = V.lerp(tint(t.c, [0.86, 0.88, 0.92]), [0.29, 0.29, 0.29], 0.5 * smooth(0.05, 0.5, m + 0.25) * (1 - r)); t.c = V.lerp(t.c, [0.6, 0.595, 0.56], r * 0.75); t.rough = lerp(0.56, 0.4, r); t.c = V.lerp(t.c, [0.07, 0.065, 0.06], k * 0.9); t.metal = lerp(0.6, 0.75, r) * (1 - 0.6 * k); },
  });
  const S = [field([...c, 0.075], (x, y, z) => { const [a, b, d] = T(x, y, z), e = edge(a, b); return max(e, abs(d - 0.12 * a * a * 20 * 0 - 0.0028) - 0.0026 - 0.0016 * smooth(-0.006, -0.002, e)); }, { paint: TIN, ...H })];
  for (const [a, b] of [[-0.024, 0.046], [0.024, 0.046], [0, -0.049]]) { const q = V.add(c, V.add(V.mul(F[0], a), V.add(V.mul(F[1], b), V.mul(n, 0.006)))); S.push(ball(q, [0.0052, 0.0052, 0.0032], { F, paint: TIN, ...H })); }
  return make(new Group(S, { k: 0.0005 }), { h: 0.0032, tris: 210, tris2: 34, hue: 0, melt: 0, name: 'coffin plate' });
}
// the ribbon it is screwed to: watered silk, once violet. at(y) → { p, n } on the breast of the coat
export function band(at, y0, y1, bone = 3) {
  const SILK = { c: [0.13, 0.095, 0.14], rough: 0.45, lay: 5, scl: 14, soft: 0.3, fine: (x, y) => 0.0004 * sin(y * 2600) + 0.0006 * noise(x * 40, y * 14, 1, 5) }, w = 0.0235, L = y0 - y1;
  const edgeOf = (t, u, v) => { const m = noise(u * 3 + 0.6 * noise(u * 5, v * 5, 1, 2), v * 7, 3, 4); t.c = V.lerp(t.c, [0.27, 0.22, 0.28], 0.5 * smooth(0.02, 0.09, abs(((m * 5) % 1) - 0.5) < 0.12 ? 1 : 0) + 0.3 * smooth(0.12, 0.02, min(u, 1 - u))); t.c = V.lerp(t.c, [0.6, 0.59, 0.53], 0.35 * smooth(0.75, 0.95, v + 0.2 * m)); };
  return sheets([{ nu: 2, nv: 9, under: 2, sparse: [[0, 2], [0, 4, 9]], seed: 3, paint: SILK, flat: (u, v) => [(u - 0.5) * 2 * w, v * L], bones: () => [[bone, 1]], last: edgeOf,
    at: (u, v) => { const q = at(lerp(y0, y1, v) - (v > 0.99 ? 0.012 * (1 - abs(u - 0.5) * 2) * -1 : 0), (u - 0.5) * 2 * w); return V.mad(q.p, q.n, 0.004 + 0.0035 * smooth(0.62, 1, v) * (1 + sin(u * 7))); } }], { contact: false });
}
