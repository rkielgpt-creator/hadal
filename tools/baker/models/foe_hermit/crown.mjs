// What the bell hung by, and what he has made of it. The loops of its crown, cast with it; the headstock, a beam of oak black with water, bound on with iron and
// wedged; one end of it broken long, when the tower let go; the stub of the ringing wheel. The rope he has tied up out of the way, neatly. It is his house.
import { V, clamp, lerp, smooth, TAU, FLAMES, BRONZE, IRON, OAK, mixc, n3, f3, over, forge, hard } from './frame.mjs';
import { hash, ball, bar, box, limb, rope, ring, plate, field, cut, curve, frame, Group } from '../../sdf.mjs';
import { make, join, sheet } from '../../mesh.mjs';
import { hemp, wood, shellfish, net, silver, stain, soot } from '../../matter.mjs';
import { coarse } from '../../strips.mjs';
const { sin, cos, abs, max, min, floor, hypot, atan2, sqrt, exp, PI } = Math;

export const fine = 1.15;
// ───── the beam lies crooked: its own axes, and a place in it [along, up, forward]
export const O = [-0.02, 3.118, -0.024], TILT = 0.115, BX = [cos(TILT), -sin(TILT), 0.03], BF = (() => { const x = V.norm(BX), y = V.norm(V.cross([0, 0, 1], x)); return [x, y, V.cross(x, y)]; })();
export const on = (x, y, z) => V.add(V.add(V.mad(O, BF[0], x), V.mul(BF[1], y)), V.mul(BF[2], z));
const HH = 0.112, HD = 0.096, inBeam = (x, y, z) => { const p = [x - O[0], y - O[1], z - O[2]]; return BF.map(a => V.dot(p, a)); };
// how far the splinters reach where it broke: they follow the grain
const splinter = (v, w) => { const a = 0.5 + 0.62 * n3(v * 21, w * 21, 3, 151) + 0.5 * n3(v * 58, w * 52, 5, 152); return 0.4 + 0.3 * clamp(a) ** 1.6 + (w > 0 ? 0.05 : -0.02) - 0.1 * clamp(v / HH); };
const oak = OAK(41), TIMBER = { ...over({ ...oak, fine: undefined, look: undefined }, {
  fine(x, y, z) { const [u, v, w] = inBeam(x, y, z), s = Math.abs(v) / HH > Math.abs(w) / HD ? w : v; return 0.0021 * n3(u * 7, s * 120, 1, 153) + 0.0012 * n3(u * 16, s * 260, 2, 154) - 0.005 * smooth(0.13, 0.0, abs(n3(u * 2.1, s * 24, 3, 155))) * smooth(0.0, 0.4, n3(u * 3, s * 9, 4, 156) + 0.25); },
  look(t, x, y, z) {
    const [u, v, w] = inBeam(x, y, z), s = abs(v) / HH > abs(w) / HD ? w : v, g = n3(u * 16, s * 260, 2, 154), b = n3(u * 7, s * 120, 1, 153), end = abs(V.dot(t.n, BF[0])), m = f3(x * 6, y * 6, z * 6, 157);
    t.c = V.mul([0.2, 0.158, 0.118], 1 + 0.42 * b + 0.25 * g + 0.35 * m); t.rough = 0.8 - 0.18 * smooth(0.2, -0.4, m); t.metal = 0;
    mixc(t, [0.4, 0.35, 0.28], smooth(0.1, 0.7, t.edge + 0.3 * b) * 0.6); // the arrises, worn grey
    mixc(t, [0.13, 0.17, 0.1], smooth(-0.05, 0.5, m + 0.45 * t.n[1]) * 0.6, 0.9); // algae on what faces up
    mixc(t, [0.018, 0.016, 0.014], smooth(0.12, 0.02, abs(n3(u * 2.1, s * 24, 3, 155))) * smooth(0.0, 0.4, n3(u * 3, s * 9, 4, 156) + 0.25) * 0.95, 0.95);
    if (end > 0.55) { const r = hypot(v + 0.07, w - 0.02); mixc(t, V.mul([0.27, 0.215, 0.15], 0.75 + 0.45 * sin(r * 620 + 3 * n3(v * 40, w * 40, 1, 158))), 0.75, 0.9); mixc(t, [0.03, 0.024, 0.02], smooth(0.09, 0.02, abs(n3(atan2(w, v) * 3.2, 1, 2, 159))) * 0.9); } // the rings, checked from the heart
    if (u > 0.4) mixc(t, [0.45, 0.34, 0.22], smooth(0.4, 0.5, u) * (0.45 + 0.4 * b) * 0.8, 0.92); // broken wood is paler
    // the flame under it has eaten a black hollow
    for (const f of FLAMES) { const d = hypot(x - f[0], z - f[2]) + max(0, y - f[1]) * 0.55, k = smooth(0.15, 0.05, d) * (y > f[1] ? 1 : 0); mixc(t, [0.012, 0.011, 0.01], k * 0.95, 0.96); }
  },
}), lay: 10, scl: 5 };

export default () => {
  const IR = IRON(42, { rust: 0.8, wear: 0.55 }), BZ = BRONZE(43, { green: 0.62, brown: 0.9, wear: 0.7 }), WB = hard(TIMBER, 1), W = hard(OAK(44, { c: [0.24, 0.185, 0.13] }), 1), I = hard(IR, 1);
  // ── the crown of the bell: six loops round a post, moulded like rope
  const loops = [ball([0, 2.75, 0], [0.16, 0.05, 0.16], { ...hard(BZ, 1), k: 0.03 }), bar([0, 2.72, 0], [0, 2.955, 0], 0.055, 0.047, { ...hard(BZ, 1), k: 0.02 })];
  for (let i = 0; i < 6; i++) { const a = (i + 0.5) / 6 * TAU, p = (r, y) => [sin(a) * r, y, cos(a) * r]; loops.push(rope([p(0.196, 2.72), p(0.222, 2.8), p(0.198, 2.896), p(0.125, 2.944), p(0.05, 2.905)], [0.033, 0.027, 0.0265, 0.027, 0.03], { n: 16, ...hard(BZ, 1), k: 0.016, bump: (x, y, z) => 0.0045 * max(0, cos((atan2(x, z) - a) * hypot(x, z) * 190)), amp: 0.006 })); }
  // ── the beam
  const beam = field([...on(0, 0, 0), 0.78], (x, y, z) => { const [u, v, w] = inBeam(x, y, z), q = 0.006 * n3(u * 3, v * 9, w * 9, 161), a = abs(v) - HH + q + 0.012, b = abs(w) - HD + q + 0.012, side = hypot(max(a, 0), max(b, 0)) + min(max(a, b), 0) - 0.012; return max(side, -u - 0.63 + 0.004 * n3(v * 30, w * 30, 1, 162), (u - splinter(v, w)) * 0.42); }, { ...WB, k: 0.001 });
  const split = (u0, u1, v, w, deep) => cut(box(on((u0 + u1) / 2, v, w), [(u1 - u0) / 2, 0.0055, deep], 0.002, { F: BF, paint: { c: [0.02, 0.017, 0.014], rough: 0.95, lay: 10, scl: 6 }, bone: 1, k: 0.004 }));
  const char = FLAMES[7], timber = new Group([beam, split(-0.64, -0.3, 0.03, HD, 0.045), split(0.02, 0.5, -0.02, HD, 0.05), split(-0.6, 0.2, 0.035, -HD, 0.04), cut(ball([char[0], char[1] + 0.105, char[2]], [0.07, 0.05, 0.062], { k: 0.02 }))], { k: 0.001 });
  // ── iron: three straps over it and down through the loops, nuts on top; a cap at the good end with its gudgeon; the other gudgeon hangs by what is left of its strap
  const iron = [], wedges = [];
  for (const [u, w, lean] of [[-0.335, 0.029, 0.02], [-0.03, 0.033, -0.015], [0.255, 0.029, 0.05]]) {
    const t = 0.0052, q = (v, z) => on(u + lean * v, v, z), F = [V.norm(V.add(BF[0], V.mul(BF[1], lean * -1))), BF[1], BF[2]];
    iron.push(box(q(HH + t, 0), [w, t, HD + 2 * t], 0.0016, { F, ...I }));
    for (const s of [1, -1]) {
      iron.push(box(q(-0.004, s * (HD + t)), [w, HH + 0.012, t], 0.0016, { F, ...I }), ball(q(0.055, s * (HD + 2.6 * t)), [0.0145, 0.0145, 0.009], { F, ...I }), ball(q(-0.06, s * (HD + 2.6 * t)), [0.0145, 0.0145, 0.009], { F, ...I }));
      // the stirrup under a loop of the crown
      if (abs(u) < 0.3) { const e = q(-HH - 0.01, s * (HD + t)), g = [clamp(e[0], -0.13, 0.13), 2.868, s * 0.146]; iron.push(rope([e, V.add(V.lerp(e, g, 0.6), [0, -0.012, s * 0.02]), g, [g[0] * 0.86, 2.842, s * 0.1]], 0.0125, { n: 9, ...I })); }
      iron.push(bar(q(HH, s * 0.055), q(HH + 0.036, s * 0.055), 0.0095, 0.0095, I), box(q(HH + 0.0185, s * 0.055), [0.0165, 0.0085, 0.0165], 0.002, { F: [V.norm(V.add(F[0], V.mul(F[2], 0.4 * s))), F[1], V.norm(V.add(F[2], V.mul(F[0], -0.4 * s)))], ...I }));
    }
    wedges.push(box(q(-HH - 0.016, 0.02), [0.02, 0.013, 0.12], 0.003, { F: frame(V.add(BF[1], V.mul(BF[2], 0.1)), BF[0]), ...W }));
  }
  iron.push(box(on(-0.6, 0, HD + 0.0045), [0.034, HH * 0.9, 0.0045], 0.0016, { F: BF, ...I }), box(on(-0.6, 0, -HD - 0.0045), [0.034, HH * 0.9, 0.0045], 0.0016, { F: BF, ...I }), box(on(-0.6, HH + 0.0045, 0), [0.034, 0.0045, HD + 0.008], 0.0016, { F: BF, ...I }), box(on(-0.6, -HH - 0.0045, 0), [0.034, 0.0045, HD + 0.008], 0.0016, { F: BF, ...I }));
  iron.push(bar(on(-0.6, 0, 0), on(-0.728, 0.002, 0), 0.032, 0.026, I), ring(on(-0.645, 0, 0), 0.034, 0.011, { to: BF[0], ...I }));
  { const a = on(0.37, 0.05, HD + 0.008), b = on(0.5, 0.015, HD + 0.02), c = on(0.55, -0.075, HD + 0.016), d = on(0.585, -0.165, HD - 0.005); for (const [p, q] of [[a, b], [b, c], [c, d]]) iron.push(box(V.lerp(p, q, 0.5), [V.len(V.sub(p, q)) / 2 + 0.006, 0.0215, 0.0045], 0.0014, { F: (() => { const x = V.norm(V.sub(q, p)), z = V.norm(V.sub(BF[2], V.mul(x, V.dot(x, BF[2])))); return [x, V.cross(z, x), z]; })(), ...I })); iron.push(ball(a, [0.013, 0.013, 0.013], I), bar(V.add(d, [-0.03, 0.02, 0]), V.add(d, [0.05, -0.09, 0.012]), 0.027, 0.023, I), ring(V.add(d, [0.0, -0.022, 0.004]), 0.03, 0.009, { to: [0.08, -0.11, 0.012], ...I })); }
  // hooks for his things
  const hooks = [[0.165, -0.045], [0.33, -0.03], [0.435, -0.05]].map(([u, v]) => on(u, v, HD + 0.002));
  for (const h of hooks) iron.push(rope([V.add(h, [0, 0.004, -0.02]), V.add(h, [0, 0.004, 0.022]), V.add(h, [0, -0.012, 0.036]), V.add(h, [0, -0.012, 0.05]), V.add(h, [0, 0.008, 0.053])], 0.0048, { n: 10, ...I }));
  // ── the wheel: its two boards on the beam, two spokes, a hand's length of rim
  const wx = -0.485, wheel = [], sp = (dir, L, o = {}) => { const d = V.norm(dir), a = on(wx, 0, 0), s = V.norm(V.cross(d, BF[0])); return field([...V.mad(a, d, L / 2), L / 2 + 0.05], (x, y, z) => { const p = V.sub([x, y, z], a), u = V.dot(p, d), v = V.dot(p, s), w = V.dot(p, BF[0]); return max(hypot(max(abs(v) - 0.023, 0), max(abs(w) - 0.013, 0)) - 0.004, (u - L * (0.72 + 0.45 * clamp(0.5 + 0.8 * n3(v * 90, w * 90, L * 9, 163)))) * 0.45, 0.05 - u) * 0.95; }, { ...W, k: 0.001 }); };
  for (const s of [1, -1]) wheel.push(box(on(wx, s * (HH + 0.024), 0), [0.022, 0.026, 0.215], 0.004, { F: BF, ...W }));
  wheel.push(sp([0, 0.12, 1], 0.46), sp([0, 0.86, -0.5], 0.27));
  { const L = Array.from({ length: 6 }, (_, i) => { const f = 1.27 + i * 0.105; return on(wx, cos(f) * 0.36 + 0.01, sin(f) * 0.36); }); wheel.push(rope(L, t => 0.026 * (1 - 0.35 * smooth(0.7, 1, t) - 0.3 * smooth(0.25, 0, t)), { n: 10, ...W }), cut(rope(L.map(p => V.add(p, V.mul(V.norm(V.sub(p, on(wx, 0, 0))), 0.024))), 0.0125, { n: 10, k: 0.002 }))); }
  // ── the rope: four long turns over a peg, three round their waist, and the frayed end let hang
  const RP = hard(hemp({ r: 0.0115, strands: 3, lay: 0.07, fray: 0.7, salt: 0.4, wet: 0.35, c: [0.5, 0.42, 0.29], seed: 45 }), 1), coil = [], pg = hooks[0], cx = pg[0] + 0.006, cz = pg[2] + 0.042, top = pg[1] + 0.006;
  const turns = 4, NP = 57, path = Array.from({ length: NP }, (_, i) => { const t = i / (NP - 1) * turns, f = t * TAU, k = floor(t), q = 0.045 + 0.007 * k, L = 0.335 - 0.022 * k + 0.012 * sin(k * 5.1), c = cos(f), y = (1 - c) / 2; return [cx + sin(f) * q * (0.55 + 0.75 * y) + (k - 1.5) * 0.006 + 0.004 * sin(f * 2 + k), top - 0.006 - y * L, cz + (k - 1.5) * 0.0135 * (1 - 0.5 * y) + 0.055 * y * y + 0.004 * cos(f * 3 + k)]; });
  coil.push(rope(path, 0.0115, { n: 112, ...RP, k: 0.0015 }));
  const wy = top - 0.115, wrapAt = Array.from({ length: 31 }, (_, i) => { const f = i / 30 * 3 * TAU; return [cx + sin(f) * 0.05, wy - 0.034 + i / 30 * 0.066, cz + 0.008 + cos(f) * 0.04]; });
  coil.push(rope(wrapAt, 0.0115, { n: 60, ...RP, k: 0.0015 }));
  const e0 = wrapAt[0], tail = [e0, V.add(e0, [0.03, -0.05, 0.03]), V.add(e0, [0.036, -0.15, 0.055]), V.add(e0, [0.03, -0.235, 0.095]), V.add(e0, [0.034, -0.3, 0.122])];
  coil.push(rope(tail, [0.0115, 0.0115, 0.0112, 0.0118, 0.013], { n: 14, ...RP, k: 0.0015 }));
  for (let i = 0; i < 6; i++) { const q = tail[4], f = i / 6 * TAU; coil.push(rope([q, V.add(q, [sin(f) * 0.012, -0.03, 0.006 + cos(f) * 0.01]), V.add(q, [sin(f) * 0.022 + 0.004, -0.066 - 0.02 * hash(i, 1, 1, 164), 0.016 + cos(f) * 0.015])], [0.0058, 0.005, 0.0026], { n: 4, ...RP, k: 0.0015 })); }
  // ── a tin cup by its handle, a spoon by the hole in it
  const TIN = hard(silver({ tarnish: 0.75, wear: 0.5, dents: 0.9, seed: 46, c: [0.55, 0.56, 0.54] }), 1), SP = hard(wood({ kind: 'pine', c: [0.45, 0.32, 0.19], wear: 0.8, seed: 47 }), 1), cup = [], hc = V.add(hooks[1], [0, -0.008, 0.044]), hs = V.add(hooks[2], [0, -0.008, 0.043]);
  { const y = V.norm([0.42, 0.88, 0.2]), F = frame(y, [1, -0.4, 0]), b = V.add(hc, V.add(V.mul(F[0], 0.066), V.mul(y, -0.01))), P = (u, v, w) => V.add(V.add(V.mad(b, F[0], u), V.mul(y, v)), V.mul(F[2], w)); cup.push(bar(P(0, -0.034, 0), P(0, 0.034, 0), 0.036, 0.0395, { ...TIN, k: 0.001 }), cut(bar(P(0, -0.024, 0), P(0, 0.12, 0), 0.031, 0.036, { k: 0.001, paint: { ...TIN.paint, c: [0.2, 0.2, 0.19] }, bone: 1 })), cut(box(P(0, 0.077, 0), [0.07, 0.03, 0.07], 0.001, { F })), ring(P(0, 0.047, 0), 0.0385, 0.0032, { to: y, ...TIN }), rope([P(-0.034, 0.026, 0), P(-0.062, 0.026, 0), P(-0.068, 0, 0), P(-0.058, -0.022, 0), P(-0.033, -0.026, 0)], 0.0042, { n: 12, ...TIN })); }
  cup.push(limb(V.add(hs, [0, 0.016, 0]), V.add(hs, [0.012, -0.135, 0.006]), [[0, 0.0135, 0.0045], [0.12, 0.0125, 0.0042], [0.4, 0.0068, 0.0052], [1, 0.0075, 0.006]], { side: [1, 0, 0], ...SP }), ball(V.add(hs, [0.015, -0.168, 0.008]), [0.0255, 0.039, 0.0115], { to: [-0.08, 1, -0.04], side: [1, 0, 0], ...SP, k: 0.006 }), cut(ball(V.add(hs, [0.015, -0.168, 0.0195]), [0.0205, 0.033, 0.0115], { to: [-0.08, 1, -0.04], side: [1, 0, 0], k: 0.002 })), cut(ball(V.add(hs, [0, 0.0, 0]), [0.006, 0.006, 0.02], { k: 0.001 })));
  // ── a string of knots for prayers, over the gudgeon; the big one is where he begins
  const CORD = hard(hemp({ r: 0.0045, strands: 2, lay: 0.02, c: [0.62, 0.55, 0.42], salt: 0.3, seed: 48 }), 1), g = on(-0.69, 0, 0), beads = [], ST = curve([[0, 0.03, 0], [0.012, 0.012, 0.034], [0.01, -0.12, 0.042], [0.004, -0.27, 0.03], [-0.004, -0.325, 0.004], [-0.004, -0.26, -0.026], [0.004, -0.11, -0.036], [0.004, 0.014, -0.032], [0, 0.03, 0]].map(p => V.add(g, p)), 48);
  beads.push(rope(ST, 0.0042, { n: 48, ...CORD, k: 0.002 }));
  for (let i = 5; i < 44; i += 3) beads.push(ball(ST[i], i === 23 ? [0.0155, 0.018, 0.0155] : [0.0095, 0.0085, 0.0095], { ...CORD, k: 0.002, bump: (x, y, z) => 0.0012 * sin(y * 900 + x * 500), amp: 0.002 }));
  beads.push(rope([ST[24], V.add(ST[24], [0.004, -0.05, 0.004]), V.add(ST[24], [-0.002, -0.095, 0.002])], [0.0048, 0.004, 0.0062], { n: 5, ...CORD }));
  // ── behind: a scrap of net, and in it two shells he could not throw back
  const nx = on(0.1, -0.03, -HD - 0.012), NET = net({ c: [0.42, 0.4, 0.3], scl: 5.5, seed: 49 }), bag = sheet(9, 6, (u, v) => { const a = (u - 0.5) * 2, k = sin(v * PI * 0.62); return V.add(nx, [a * (0.03 + 0.1 * k) * (1 - 0.35 * v * v), 0.02 - 0.27 * v + 0.05 * a * a * v, -0.012 - 0.07 * k * (1 - a * a * 0.7) - 0.02 * v]); }, (u, v) => ({ c: V.mul([0.4, 0.38, 0.29], 0.7 + 0.5 * v), rough: 0.9, lay: 22, scl: 5.5, bones: [[1, 1]] }), 0.004), shells = [];
  for (const [dx, dy, dz, r, s] of [[-0.022, -0.2, -0.066, 0.042, 50], [0.034, -0.165, -0.072, 0.034, 51]]) shells.push(ball(V.add(nx, [dx, dy, dz]), [r, r * 0.95, r * 0.36], { to: [s === 50 ? 0.5 : -0.4, 0.8, 0.2], side: [1, 0, 0.3], ...hard(shellfish({ kind: 'scallop', beak: [0, -r * 0.95, 0], seed: s, c: s === 50 ? [0.62, 0.42, 0.33] : [0.6, 0.55, 0.44] }), 1) }));

  const all = [new Group(loops, { k: 0.016 }), timber, new Group(iron, { k: 0.0012 }), new Group([...wheel, ...wedges], { k: 0.0012 }), new Group(coil, { k: 0.0015 }), new Group(cup, { k: 0.0012 }), new Group(beads, { k: 0.002 }), new Group(shells, { k: 0.001 })], rest = i => new Group(all.filter((_, j) => j !== i), { k: 0.001 });
  const C = [['loops', 0.0055, 680, 140], ['beam', 0.0068, 880, 170], ['iron', 0.0042, 820, 160, 1], ['wheel', 0.005, 380, 90, 1], ['coil', 0.0044, 840, 200, 2], ['cup', 0.0026, 330, 60], ['prayers', 0.0036, 300, 70, 2], ['shells', 0.004, 110, 30]];
  const M = all.map((G, i) => { const [name, h, tris, tris2, way] = C[i], m = forge(G, { name, h, tris, tris2, reach: max(0.006, h * 1.4), shade: rest(i) }); return way === 2 ? coarse(m, 0.02, tris2, { sticks: true }) : way ? coarse(m, 0.024, tris2) : m; });
  return join(...M, bag);
};
