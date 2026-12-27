// Two things of metal that he wears for others. The brooch at the throat: under a drop of glass a plait of brown hair, round it a rosette of tarnished silver; it holds the pall.
// And the plate off a coffin, a shield of tin with a cross, a name and a year, screwed to a ribbon so that the sleeper would not be parted from it: a thumb has rubbed the name away
import { Group, PI, V, ball, clamp, fbm, field, lerp, noise, smooth } from './_s.mjs';
import { make } from '../../mesh.mjs';
import { over, silver } from '../../matter.mjs';
import { sheets, written } from './frame.mjs';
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
  return make(new Group(S, { k: 0.0005 }), { h: 0.0028, tris: 260, tris2: 44, hue: 0, melt: 0, name: 'brooch' });
}
// The shield: its upper edge drawn up to three points, straight sides, a point below. Metres outside it, a across, b up
const shield = (a, b) => { const x = abs(a), low = clamp((-0.008 - b) / 0.059), w = 0.0455 * (1 - low ** 1.9) - 0.0015 * smooth(0.05, 0.0, abs(b - 0.02)), top = 0.0605 - 0.0075 * sin(clamp(x / 0.0455) * PI) ** 1.2; return max((x - w) * lerp(1, 0.72, low), b - top, -0.067 - b); };
// what the graver cut: a small cross, two lines of a name of which a thumb has left the ends, and the year
const graved = (a, b) => {
  const e = -shield(a, b), y = b - 0.037, thumb = smooth(0.034, 0.017, hypot(a * 0.72, (b + 0.0005) * 1.15));
  let d = max(smooth(0.0008, 0.0002, abs(e - 0.0098)) * 0.8, smooth(0.0007, 0.0002, abs(e - 0.0116)) * 0.6);
  const flare = 0.0014 + 0.0016 * smooth(0.004, 0.0105, max(abs(a), abs(y) * 0.8));
  d = max(d, smooth(0.0004, -0.0004, min(max(abs(a) - flare, abs(y) - 0.0135), max(abs(y - 0.0022) - flare, abs(a) - 0.0095))));
  let n = -1;
  n = max(n, written('MARIEHANNE', a + 0.0322, 0.0165 - b, 0.0115, 0.2, 0.62), written('BRENTISTER', a + 0.0322, -0.0025 - b, 0.0115, 0.2, 0.62));
  d = max(d, smooth(-0.0002, 0.0004, n) * (1 - thumb) * 0.95, smooth(-0.0002, 0.0004, written('1783', a + 0.0195, -0.0225 - b, 0.0135, 0.22, 0.74)));
  return [d, thumb];
};
export function plate(c, n, bone = 3) {
  const tilt = 0.07, F0 = axes(n), F = [V.add(V.mul(F0[0], cos(tilt)), V.mul(F0[1], sin(tilt))), V.add(V.mul(F0[0], -sin(tilt)), V.mul(F0[1], cos(tilt))), n], T0 = into(c, F), H = { bone, stiff: true, k: 0.0005 };
  // it has taken the curve of the breast, and one lower corner has been bent up and pressed flat again
  const T = (x, y, z) => { const [a, b, d] = T0(x, y, z); return [a, b, d + 2.7 * a * a - 0.004 * smooth(0.012, 0.045, a - b * 0.6 - 0.02) + 0.0012 * smooth(0.012, 0.0, hypot(a + 0.026, b - 0.004))]; };
  const TIN = { c: [0.6, 0.6, 0.595], rough: 0.46, metal: 0.5, lay: 32, scl: 3,
    fine: (x, y, z) => { const [a, b, d] = T(x, y, z); if (d < 0) return 0; const e = -shield(a, b), [k, th] = graved(a, b); return -0.0009 * k + 0.0014 * smooth(0.0075, 0.006, e) * smooth(0.0, 0.0012, e) + 0.0002 * (1 - th) * noise(a * 700, b * 700, 1, 5); },
    look(t, x, y, z) {
      const [a, b, d] = T(x, y, z), e = -shield(a, b), [k, th] = d > 0 ? graved(a, b) : [0, 0], m = fbm(a * 55, b * 55, 2, 3, 7), g = noise(a * 420, b * 420, 3, 6), hair = noise((a * 0.8 + b * 0.6) * 1500, (b * 0.8 - a * 0.6) * 90, 1, 8);
      // tin pest: grey blooms and dark specks; where the thumb goes it is bright, with fine scratches all one way
      t.c = V.lerp([0.56, 0.56, 0.55], [0.35, 0.355, 0.355], clamp(0.35 + 1.3 * m)); t.c = V.lerp(t.c, [0.18, 0.175, 0.165], 0.7 * smooth(0.3, 0.6, g + 0.6 * m)); t.rough = 0.6; t.metal = 0.3;
      t.c = V.lerp(t.c, V.mul([0.84, 0.83, 0.79], 0.92 + 0.16 * hair), th * 0.92); t.rough = lerp(t.rough, 0.27, th); t.metal = lerp(t.metal, 0.6, th);
      const r = smooth(0.0075, 0.0055, e) * smooth(0.0, 0.0015, e); t.c = V.lerp(t.c, [0.6, 0.6, 0.58], r * 0.55 * clamp(0.6 + m)); t.rough = lerp(t.rough, 0.42, r * 0.7); t.metal = lerp(t.metal, 0.5, r * 0.6);
      t.c = V.lerp(t.c, [0.045, 0.043, 0.042], k * 0.92); t.metal *= 1 - 0.8 * k; t.rough = lerp(t.rough, 0.8, k);
    } };
  const S = [field([...c, 0.085], (x, y, z) => { const [a, b, d] = T(x, y, z), e = shield(a, b); return max(e, d - 0.0016 - 0.0013 * smooth(-0.0075, -0.0055, e), -0.0045 - d) * 0.9; }, { paint: TIN, ...H })];
  for (const [a, b] of [[-0.036, 0.0505], [0.036, 0.0505], [0, -0.0545]]) S.push(ball(V.add(c, V.add(V.mul(F[0], a), V.add(V.mul(F[1], b), V.mul(n, 0.0032 - 2.7 * a * a)))), [0.0044, 0.0044, 0.0026], { F, paint: { ...TIN, fine: undefined, c: [0.5, 0.42, 0.28], look(t) { t.c = V.mul(t.c, 0.8); } }, ...H }));
  return make(new Group(S, { k: 0.0005 }), { h: 0.0032, tris: 230, tris2: 40, hue: 0, melt: 0, name: 'coffin plate' });
}
// the ribbon it is screwed to: watered silk, once violet. at(y) → { p, n } on the breast of the coat
export function band(at, y0, y1, bone = 3) {
  const SILK = { c: [0.12, 0.085, 0.125], rough: 0.72, lay: 5, scl: 14, soft: 0.3, fine: (x, y) => 0.0004 * sin(y * 2600) + 0.0006 * noise(x * 40, y * 14, 1, 5) }, w = 0.0235, L = y0 - y1;
  const edgeOf = (t, u, v) => { const m = noise(u * 3 + 0.6 * noise(u * 5, v * 5, 1, 2), v * 7, 3, 4); t.c = V.lerp(t.c, [0.27, 0.22, 0.28], 0.5 * smooth(0.02, 0.09, abs(((m * 5) % 1) - 0.5) < 0.12 ? 1 : 0) + 0.3 * smooth(0.12, 0.02, min(u, 1 - u))); t.c = V.lerp(t.c, [0.6, 0.59, 0.53], 0.35 * smooth(0.75, 0.95, v + 0.2 * m)); };
  return sheets([{ nu: 2, nv: 9, under: 2, sparse: [[0, 2], [0, 4, 9]], seed: 3, paint: SILK, flat: (u, v) => [(u - 0.5) * 2 * w, v * L], bones: () => [[bone, 1]], last: edgeOf,
    at: (u, v) => { const q = at(lerp(y0, y1, v) - (v > 0.99 ? 0.012 * (1 - abs(u - 0.5) * 2) * -1 : 0), (u - 0.5) * 2 * w); return V.mad(q.p, q.n, 0.004 + 0.0035 * smooth(0.62, 1, v) * (1 + sin(u * 7))); } }], { contact: false });
}
