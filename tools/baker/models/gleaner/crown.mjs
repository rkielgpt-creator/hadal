// The head of the net: the head rope, wound up like a turban, with the corks still on it, and the throat of the net drawn through it and tied off. The floats that
// have kept their lift stand up from there on their lines
import { Group } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { coarse } from '../../strips.mjs';
import { BUOYS, CATCH, CROWN, ENDS, FLOATS, HEMP, LAY, SERVED, STRAND, TARRED, TAU, TOP, V, abs, at, atan2, ball, bar, clamp, cos, curve, floor, frame, hash, hawser, joint, lathe, lerp, limb, mixIn, noise, ring, rope, sin, smooth } from './_rig.mjs';
import { brass, glass, iron, lead, leather, painted, tar, wood } from '../../matter.mjs';

// cork: bitten, with the old paint of whoever's boat it was off. band: a stripe round its middle
const BOATS = [[0.52, 0.08, 0.05], [0.72, 0.69, 0.6], [0.06, 0.16, 0.24], [0.6, 0.42, 0.1]];
const CORK = (seed, c, o, d) => ({ c: [0.5, 0.36, 0.22], rough: 0.85, lay: LAY.wood, scl: 9, soft: 0.1,
  fine: (x, y, z) => -0.0022 * smooth(0.2, 0.55, noise(x * 85, y * 85, z * 85, seed)) - 0.001 * smooth(0.1, 0.5, noise(x * 190, y * 190, z * 190, seed + 1)),
  look(t, x, y, z) {
    const n = noise(x * 85, y * 85, z * 85, seed), g = noise(x * 160, y * 160, z * 160, seed + 2), m = noise(x * 34, y * 34, z * 34, seed + 4), pit = smooth(0.2, 0.5, n), l = V.dot(V.sub([x, y, z], o), d);
    for (let i = 0; i < 3; i++) t.c[i] = lerp([0.58, 0.43, 0.27][i], [0.2, 0.13, 0.075][i], clamp(0.3 + 0.55 * g + 0.8 * pit));
    if (c) { const k = smooth(-0.05, 0.12, m + 0.25 - 0.6 * smooth(0, 0.5, t.edge)) * (1 - 0.8 * pit); mixIn(t, abs(l) < 0.011 ? BOATS[1] : c, 0.92 * k, lerp(0.85, 0.4, k)); }
    mixIn(t, [0.11, 0.14, 0.06], 0.6 * smooth(0.1, -0.8, t.n[1] + 0.5 * m), 0.4);
  } });
const LEADS = lead({ seed: 5 }), BRASS = brass({ polish: 0.4, brown: 0.5, green: 0.55, seed: 7 });
export function head() {
  const L = [], C = joint(CROWN);
  // what is gathered: thirty folds of netting, drawn in through the ring, tied, and opening again above the tie
  L.push(lathe([0, 2.2, 0], [[0.255, 0], [0.24, 0.07], [0.175, 0.145], [0.1, 0.215], [0.058, 0.275], [0.048, 0.31], [0.07, 0.36], [0.112, 0.4], [0.098, 0.43]], 0.012, { bone: CROWN, k: 0.004, reach: 0.03, paint: { ...TARRED(0.006, { seed: 5 }), fine: (x, y, z) => { const a = atan2(x, z), q = (a * 17) / TAU * 2, s = y * 46; return 0.0022 * abs(sin((q + s) * TAU / 2)) + 0.0022 * abs(sin((q - s) * TAU / 2)); } },
    warp: (a, y) => (0.013 * sin(a * 15 + 2 * sin(a * 2)) + 0.007 * sin(a * 31 + 1)) * smooth(0.0, 0.05, y) * (0.5 + 0.6 * smooth(0.22, 0.1, y) + 0.9 * smooth(0.33, 0.4, y)), lift: a => 0.018 * sin(a * 5) + 0.012 * sin(a * 11 + 1) }));
  L.push(limb([0, 2.462, 0], [0, 2.525, 0], [[0, 0.064, 0.064], [0.3, 0.068, 0.068], [0.7, 0.068, 0.068], [1, 0.06, 0.06]], { paint: SERVED(0.0085), k: 0.002, bone: CROWN }));
  // the head rope, three turns of it, and its end tucked in
  for (let k = 0; k < 2; k++) L.push(ring([0.006 * k, 2.262 + 0.058 * k, -0.008 * k], 0.268 - 0.03 * k, 0.0315 - 0.003 * k, { to: V.norm([0.03 * (k ? 1 : -1), 1, 0.05 * k]), paint: { ...STRAND(0.03, { seed: 13 + k, tar: k ? 0.7 : 0.1 }) }, k: 0.003, bone: CROWN, bump: (x, y, z) => { const a = atan2(x, z); return 0.0055 * abs(sin(a * 21 + (atan2(y - 2.262 - 0.058 * k, Math.hypot(x, z) - 0.268 + 0.03 * k)) * 1.0)); }, amp: 0.006 }));
  L.push(rope([[0.16, 2.35, 0.16], [0.24, 2.33, 0.04], [0.245, 2.29, -0.12], [0.31, 2.18, -0.17], [0.33, 2.06, -0.16]], [0.017, 0.019, 0.019, 0.018, 0.014], { n: 16, paint: HEMP(0.019, { seed: 17 }), k: 0.003, bone: CROWN }));
  // the corks. Two are gone, and somebody holds on where they were
  const N = 13;
  for (let i = 0; i < N; i++) {
    if (i === 4 || i === 10) continue;
    const a = (i / N) * TAU + 0.1 + 0.05 * (hash(i, 1, 1, 71) - 0.5), w = hash(i, 2, 1, 71), c = at(a, 0.304 + 0.008 * w, 2.253 + 0.012 * (w - 0.5)), d = V.norm([cos(a), 0.1 * (w - 0.5), -sin(a)]), big = 0.85 + 0.35 * hash(i, 3, 1, 71), col = [null, BOATS[0], BOATS[2], null, BOATS[3], BOATS[0]][(i * 5) % 6];
    const F = frame(d, [0, 1, 0]);
    L.push(limb(V.mad(c, d, -0.042 * big), V.mad(c, d, 0.042 * big), [[0, 0.033 * big, 0.033 * big], [0.25, 0.044 * big, 0.044 * big], [0.75, 0.044 * big, 0.044 * big], [1, 0.034 * big, 0.034 * big]], { paint: CORK(21 + i, col, c, d), k: 0.002, bone: CROWN }));
    L.push(ring(c, 0.0445 * big, 0.0045, { to: V.norm(V.add(d, V.mul(F[0], 0.12 * (w - 0.5)))), paint: TARRED(0.0045), k: 0.001, bone: CROWN }));
  }
  // and the rope the catch hangs by, down through the middle of it all
  L.push(hawser([[0, 2.3, 0.0], [0.006, 2.12, 0.01], [0.0, 1.93, 0.01]], [0.036, 0.034, 0.036], [[CROWN, 0], [CROWN, 0.25], [CATCH, 0.7]], { turns: 1.6, n: 16, paint: { seed: 23 } }));
  for (let k = 0; k < 3; k++) L.push(ring([0, 1.915 + 0.026 * k, 0.01], 0.05 - 0.006 * k, 0.0135, { to: V.norm([0.12 * (k - 1), 1, 0.08]), paint: HEMP(0.0135, { seed: 25 + k, tar: 0.6 }), k: 0.002, bone: CATCH }));
  void C; void floor;
  return L;
}
// glass out of the old man's own kiln, with his breath in it, and what has come to live in that
const SEA = [[0.12, 0.42, 0.33], [0.2, 0.3, 0.42], [0.5, 0.36, 0.12]];
const GLASS = (c, r, hue, seed) => ({ ...glass({ seed }), c: SEA[hue], rough: 0.1, soft: 0.6, lay: LAY.glass, scl: 6, glow: (x, y, z) => clamp(0.35 + 0.55 * smooth(0.6 * r, -0.9 * r, y - c[1]) + 0.25 * noise(x * 40, y * 40, z * 40, seed)),
  look(t, x, y, z) {
    const q = [(x - c[0]) / r, (y - c[1]) / r, (z - c[2]) / r], sw = noise(q[0] * 2.2 + 2 * q[1], q[1] * 4, q[2] * 2.2, seed), low = smooth(0.3, -0.9, q[1] + 0.3 * sw), b = smooth(0.42, 0.5, noise(x * 260, y * 260, z * 260, seed + 2));
    for (let i = 0; i < 3; i++) t.c[i] = lerp(SEA[hue][i] * lerp(0.35, 1.1, clamp(0.5 + sw)), [0.8, 0.98, 0.72][i], 0.75 * low * low + 0.25 * b);
    mixIn(t, [0.2, 0.22, 0.15], 0.7 * smooth(0.25, 0.75, noise(x * 45, y * 45, z * 45, seed + 4) + 0.4 * q[1]), 0.75);
  } });
export function floats() {
  const L = [];
  BUOYS.forEach(({ p, r, kind, c }, i) => {
    const b = FLOATS + i * 2, m = joint(b), d = V.norm(V.sub(p, m)), end = V.mad(p, d, -r * 1.02), F = frame(d, [1, 0, 0.3]), B = [[CROWN, 0], [CROWN, 0.05], [b, 0.5], [b + 1, 1]];
    L.push(rope([V.add(TOP, [d[0] * 0.03, -0.03, d[2] * 0.03]), V.lerp(TOP, m, 0.5), m, V.lerp(m, end, 0.5), end], [0.0085, 0.0075, 0.007, 0.007, 0.008], { n: 14, paint: i % 2 ? TARRED(0.0075) : HEMP(0.0075, { seed: 41 + i }), k: 0.001, bone: B }));
    if (kind === 'glass') {
      L.push(ball(p, r, { paint: GLASS(p, r, c, 51 + i), bone: b + 1, stiff: true, k: 0.001 }));
      // each in a little net of its own
      for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU / 2 + i; L.push(ring(p, r + 0.0015, 0.0052, { to: V.add(V.mul(F[0], cos(a)), V.mul(F[2], sin(a))), paint: TARRED(0.0052), bone: b + 1, k: 0.001 })); }
      for (const h of [0.55, 0, -0.5]) L.push(ring(V.mad(p, d, r * h), Math.sqrt(1 - h * h) * r + 0.0015, 0.0048, { to: d, paint: TARRED(0.0048), bone: b + 1, k: 0.001 }));
      L.push(ball(end, 0.018, { paint: HEMP(0.012, { seed: 5 }), bone: b + 1, k: 0.004 }));
    } else if (kind === 'buoy') {
      const w = painted(wood({ kind: 'drift', wear: 0.6, seed: 61 }), { c: BOATS[0], under: [0.6, 0.57, 0.5], gone: 0.45, cracks: 0.5, grime: 0.5, seed: 62 });
      L.push(lathe(V.mad(p, d, -r * 1.35), [[0.012, 0], [r * 0.72, r * 0.35], [r, r * 1.15], [r * 0.96, r * 1.6], [r * 0.5, r * 2.5], [0.013, r * 2.9]], 0.008, { to: d, paint: { ...w, look(t, x, y, z, own) { w.look(t, x, y, z, own); const l = V.dot(V.sub([x, y, z], p), d) / r; if (abs(l - 0.25) < 0.28) mixIn(t, [0.7, 0.67, 0.58], 0.8 * smooth(-0.1, 0.2, noise(x * 40, y * 40, z * 40, 63) + 0.35), 0.6); } }, bone: b + 1, k: 0.001 }), ball(V.mad(p, d, r * 0.35), r * 0.86, { paint: w, bone: b + 1, k: 0.004 }), bar(V.mad(p, d, r * 1.4), V.mad(p, d, r * 2.2), 0.0085, 0.007, { paint: w, bone: b + 1, k: 0.004 }));
    } else L.push(limb(V.mad(p, d, -r * 1.05), V.mad(p, d, r * 1.05), [[0, r * 0.72, r * 0.72], [0.25, r, r], [0.75, r * 0.97, r * 0.97], [1, r * 0.7, r * 0.7]], { paint: CORK(71 + i, c ? BOATS[0] : BOATS[3], p, d), bone: b + 1, k: 0.001 }), ring(p, r * 1.01, 0.0045, { to: d, paint: TARRED(0.0045), bone: b + 1, k: 0.001 }));
  });
  return L;
}
// ───── what they had tied on: sinkers, the ferry bell, a house key and a spoon, a shoe
export function ends() {
  const L = [];
  const on = i => { const a = joint(ENDS + i * 2), b = joint(ENDS + i * 2 + 1), c = V.add(b, [0, -0.1, 0]); L.push(rope([V.add(a, [0, 0.26, 0]), a, V.lerp(a, b, 0.5), b, c], [0.007, 0.0075, 0.007, 0.007, 0.007], { n: 12, paint: i % 2 ? TARRED(0.0075) : HEMP(0.0075, { seed: 81 + i }), k: 0.001, bone: [[ENDS + i * 2, 0], [ENDS + i * 2, 0.5], [ENDS + i * 2 + 1, 0.85]] })); return { c, bone: ENDS + i * 2 + 1 }; };
  { // the bell of the ferry
    const { c, bone } = on(0);
    L.push(lathe(V.add(c, [0, -0.105, 0]), [[0.056, 0], [0.049, 0.016], [0.037, 0.045], [0.034, 0.072], [0.024, 0.093], [0.004, 0.1]], u => lerp(0.0062, 0.0042, u), { paint: BRASS, k: 0.001, bone }), ring(V.add(c, [0, 0.004, 0]), 0.012, 0.0042, { to: [1, 0, 0], paint: BRASS, k: 0.002, bone }), bar(V.add(c, [0, -0.03, 0]), V.add(c, [0.006, -0.108, 0]), 0.004, 0.011, { paint: iron({ seed: 9 }), k: 0.001, bone }));
  }
  { // three sinkers
    const { c, bone } = on(1);
    for (let k = 0; k < 3; k++) L.push(limb(V.add(c, [0.004 * k, 0.05 - k * 0.062, 0]), V.add(c, [0.003, 0.0 - k * 0.062, 0]), [[0, 0.016, 0.016], [0.5, 0.0225, 0.0225], [1, 0.016, 0.016]], { paint: LEADS, k: 0.001, bone }));
  }
  { // whoever these belonged to meant to go home, and to eat
    const { c, bone } = on(2), K = iron({ rust: 0.7, seed: 12 }), S = brass({ polish: 0.7, brown: 0.2, seed: 14 });
    L.push(ring(V.add(c, [0, -0.016, 0]), 0.0165, 0.0035, { to: [0, 0, 1], paint: K, k: 0.001, bone }), bar(V.add(c, [0, -0.032, 0]), V.add(c, [0.002, -0.112, 0]), 0.0042, 0.004, { paint: K, k: 0.002, bone }));
    for (const y of [-0.094, -0.108]) L.push(bar(V.add(c, [0.002, y, 0]), V.add(c, [0.023, y, 0]), 0.0035, 0.0035, { paint: K, k: 0.001, bone }));
    L.push(bar(V.add(c, [-0.01, 0.01, 0.006]), V.add(c, [-0.022, -0.1, 0.012]), 0.0036, 0.0042, { paint: S, k: 0.002, bone }), ball(V.add(c, [-0.025, -0.128, 0.013]), [0.0165, 0.027, 0.006], { paint: S, k: 0.003, bone }));
  }
  { // one good shoe
    const { c, bone } = on(3), P = leather({ c: [0.13, 0.05, 0.035], seed: 15 });
    L.push(limb(V.add(c, [0, -0.02, 0]), V.add(c, [0.01, -0.075, 0.005]), [[0, 0.028, 0.034], [1, 0.029, 0.036]], { paint: P, k: 0.003, bone }), limb(V.add(c, [0.008, -0.082, -0.03]), V.add(c, [0.0, -0.13, 0.125]), [[0, 0.028, 0.026], [0.45, 0.031, 0.023], [0.8, 0.036, 0.019], [1, 0.026, 0.014]], { side: [1, 0, 0], paint: P, k: 0.016, bone }), limb(V.add(c, [0.005, -0.112, -0.034]), V.add(c, [0.002, -0.118, -0.018]), [[0, 0.024, 0.013], [1, 0.026, 0.013]], { side: [1, 0, 0], paint: tar({ seed: 3 }), k: 0.002, bone }));
  }
  return L;
}
export const mm = 1.8;
export default () => coarse(make(new Group([...head(), ...floats(), ...ends()].flat(9), { k: 0.003 }), { h: 0.0052, tris: 3500, tris2: 0, name: 'gleaner, crown', edge: 0.11, hue: 0, melt: 0.015 }), 0.036, 480, { sticks: true });
export { bones } from './_rig.mjs';
