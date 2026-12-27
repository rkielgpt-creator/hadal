// Tamsin's belly: a cupola furnace. Riveted iron, a grate in a door, brick behind it, and what boils there
import { Group, box, cut, drum } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { BRASS, DARK, EMBER, IRON, J, LAY, TAU, V, abs, atan2, ball, bar, cos, field, hash, hypot, limb, max, min, mix, noise, ring, rope, sin, smooth, sqrt, text } from './_rig.mjs';
import { BRICK, D, FLAT, HOT, R, side, wall } from './_trunk.mjs';

export const fine = p => (p[2] < -0.1 ? (Math.hypot(p[0], p[1] - 1.72) < 0.15 ? 1.25 : 0.9) : p[2] > 0.1 && Math.abs(p[0]) < 0.3 ? 1.2 : 1);
export default () => {
  const L = [];
  // ───── the drum
  L.push(field([0, 1.71, -0.03, 0.56], (x, y, z) => {
    const d = wall(x, y, z), a = max(d, 0), e = max(abs(y - 1.7125) - 0.2875, 0);
    return min(max(d, abs(y - 1.7125) - 0.2875), 0) + sqrt(a * a + e * e) - 0.004;
  }, { paint: HOT, bone: D, k: 0.002 }));
  // its plates overlap, and are riveted where they do
  const seam = [0.95, -0.95, 2.35, -2.35];
  for (const a of seam) {
    L.push(field([...side(a, 1.71), 0.3], (x, y, z) => {
      const p = atan2(x, (z + 0.03) / FLAT), w = abs(atan2(sin(p - a), cos(p - a))) * 0.38 - 0.032;
      return max(abs(wall(x, y, z) - 0.004) - 0.0075, w, abs(y - 1.7125) - 0.27) * 0.8;
    }, { paint: HOT, bone: D, k: 0.0015 }));
    for (let i = 0; i < 9; i++) for (const s of [1, -1]) L.push(ball(side(a + s * 0.052, 1.505 + 0.052 * i, 0.012), [0.0105, 0.0105, 0.009], { paint: IRON, bone: D, k: 0.0015 }));
  }
  // hoops
  for (const [y, h, w] of [[1.468, 0.024, 0.019], [1.965, 0.024, 0.02], [1.9, 0.009, 0.01], [1.533, 0.009, 0.01]]) {
    L.push(field([0, y, -0.03, 0.46], (x, q, z) => {
      const a = abs(wall(x, q, z) - 0.004) - w, b = abs(q - y) - h, X = max(a, 0), Y = max(b, 0);
      return min(max(a, b), 0) + sqrt(X * X + Y * Y) - 0.002;
    }, { paint: DARK, bone: D, k: 0.0015 }));
    if (h > 0.01) for (let i = 0; i < 26; i++) L.push(ball(side((i / 26) * TAU + 0.12, y, w + 0.005), [0.0115, 0.0115, 0.0095], { paint: IRON, bone: D, k: 0.0015 }));
  }
  // where it was made: a plate behind, with a bell on it and its founders' name round the bell
  const Z = z => -(z + 0.03) - 0.38, plate = [[0, 'TAMSIN'], [1, 'FOUNDRY']].map(([low, w]) => text(w, 0.026, low ? 0.19 : 0.17, 0.0042, 0.0038));
  L.push(field([0, 1.72, -0.41, 0.19], (x, y, z) => {
    if (z > -0.2) return 0.2;
    // it follows the curve of the belly
    const d = wall(x, y, z), v = y - 1.72, o = hypot(x / 1.05, v) - 0.132, bell = max(hypot(x, max(v - 0.028, 0)) - (0.034 + 0.028 * smooth(0.03, -0.055, v) + 0.012 * smooth(-0.036, -0.056, v)), -0.058 - v), clap = hypot(x, v + 0.062) - 0.013, ear = abs(hypot(x, v - 0.071) - 0.011) - 0.0045;
    let h = 0.0105 + 0.006 * smooth(0.0035, -0.0035, abs(o + 0.01) - 0.005) + 0.012 * smooth(0.004, -0.007, min(bell, clap, ear));
    const u = -x, up = plate[0](u + 0.085, v - 0.0905 + 0.6 * x * x), dn = plate[1](u + 0.095, v + 0.1165 - 0.6 * x * x);
    h += 0.95 * max(up, dn) - 0.0016 * smooth(0.0, 0.003, bell) * smooth(0.004, 0, abs(abs(v) - 0.082) - 0.001);
    return max(d - h, o, -d - 0.02) * 0.7;
  }, { paint: BRASS, bone: D, k: 0.0015 }));
  void Z;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + TAU / 16, x = sin(a) * 0.128, y = 1.72 + cos(a) * 0.122, r = side(TAU / 2, y)[2];
    L.push(ball([x, y, -0.03 - FLAT * sqrt(max(0, ((r + 0.03) / FLAT) ** 2 - x * x)) - 0.014], [0.0085, 0.0085, 0.0075], { paint: IRON, bone: D, k: 0.0015 }));
  }
  // the mouth
  L.push(cut(drum([0, 1.72, 0.3], R + 0.006, 0.16, 0.004, { to: [0, 0, 1], paint: BRICK, bone: D, k: 0.002 })));
  // the hearth: a dome of brick, and what boils in it
  L.push(cut(ball([0, 1.735, 0.08], [0.255, 0.225, 0.215], { paint: mix(EMBER, { glow: 0.85, lay: LAY.stone }), bone: D, k: 0.004 })));
  for (let i = 0; i < 15; i++) {
    // arch bricks round the mouth
    const a = (i / 15) * TAU, c = [sin(a) * (R + 0.012), 1.72 + cos(a) * (R + 0.012), 0.302];
    L.push(box(c, [0.034, 0.026, 0.05], 0.006, { to: [sin(a), cos(a), 0], side: [cos(a), -sin(a), 0], paint: mix(BRICK, { c: [0.4, 0.2, 0.11].map(v => v * (0.75 + 0.5 * hash(i, 2, 3))) }), bone: D, k: 0.0015 }));
  }
  const hearth = (x, y, z) => (hypot(x / 0.255, (y - 1.735) / 0.225, (z - 0.08) / 0.215) - 1) * 0.215;
  L.push(field([0, 1.6, 0.08, 0.27], (x, y, z) => max(hearth(x, y, z) - 0.012, y - (1.618 + 0.012 * noise(x * 17, z * 17, 3) + 0.02 * smooth(0.1, 0.24, hypot(x, z - 0.08)))) * 0.8, { paint: mix(EMBER, { c: [1, 0.5, 0.12] }), bone: D, k: 0.01 }));
  for (let i = 0; i < 17; i++) {
    const a = i * 2.4, r = 0.17 * sqrt(hash(i, 1, 5));
    L.push(ball([sin(a) * r, 1.625 + 0.014 * hash(i, 4, 5), 0.09 + cos(a) * r * 0.85], [0.03 + 0.03 * hash(i, 2, 5), 0.02 + 0.02 * hash(i, 5, 5), 0.028 + 0.024 * hash(i, 3, 5)], { to: V.norm([hash(i, 6, 5) - 0.5, 1, hash(i, 7, 5) - 0.5]), paint: EMBER, bone: D, k: 0.008, bump: (x, y, z) => 0.005 * noise(x * 60, y * 60, z * 60, 3), amp: 0.007 }));
  }
  // the frame of the door
  L.push(ring([0, 1.72, 0.352], R + 0.03, 0.019, { to: [0, 0, 1], paint: HOT, bone: D, k: 0.003 }), drum([0, 1.72, 0.336], R + 0.055, 0.014, 0.004, { to: [0, 0, 1], paint: HOT, bone: D, k: 0.003 }), cut(drum([0, 1.72, 0.35], R + 0.002, 0.06, 0.003, { to: [0, 0, 1], paint: HOT, bone: D, k: 0.001 })));
  for (let i = 0; i < 14; i++) L.push(ball([sin((i / 14) * TAU + 0.1) * (R + 0.045), 1.72 + cos((i / 14) * TAU + 0.1) * (R + 0.045), 0.353], [0.0095, 0.0095, 0.008], { paint: IRON, bone: D, k: 0.0015 }));
  // ───── the door: a grate, and a hand's breadth of iron round it
  const dz = 0.385, gate = new Group([
    drum([0, 1.72, dz], R + 0.014, 0.013, 0.005, { to: [0, 0, 1], paint: HOT, bone: J.door }),
    ring([0, 1.72, dz + 0.01], R - 0.012, 0.0125, { to: [0, 0, 1], paint: HOT, bone: J.door, k: 0.004 }),
    ...[-2, -1, 0, 1, 2].map(i => cut(field([i * 0.056, 1.72, dz, 0.2], (x, y, z) => {
      const h = sqrt(max(0.0001, 0.136 ** 2 - (i * 0.056) ** 2)) - 0.017, u = x - i * 0.056, v = max(abs(y - 1.72) - h, 0);
      return max(hypot(u, v) - 0.0165, abs(z - dz) - 0.05);
    }, { paint: HOT, bone: J.door }), { k: 0.004 })),
    ...[-1, 1].map(s => box([0, 1.72 + s * 0.062, dz + 0.012], [0.148, 0.0085, 0.0075], 0.003, { paint: HOT, bone: J.door, k: 0.003 })),
    // the handle, on her right, wound with rope: it is never cold
    rope([[-0.115, 1.655, dz + 0.016], [-0.122, 1.665, dz + 0.052], [-0.122, 1.775, dz + 0.052], [-0.115, 1.785, dz + 0.016]], 0.0085, { n: 16, paint: IRON, bone: J.door, k: 0.003 }),
    ...[0, 1, 2, 3, 4, 5, 6].map(i => ring([-0.122, 1.69 + i * 0.01, dz + 0.052], 0.0095, 0.0055, { to: [0.1, 1, 0], paint: { c: [0.2, 0.14, 0.08], rough: 0.9, lay: LAY.rope, scl: 9 }, bone: J.door, k: 0.002 })),
    // hinges and the latch
    ...[-1, 1].map(s => [box([0.17, 1.72 + s * 0.085, dz + 0.012], [0.05, 0.015, 0.0075], 0.003, { paint: DARK, bone: J.door, k: 0.002 }), ...[0.13, 0.17].map(x => ball([x, 1.72 + s * 0.085, dz + 0.021], [0.008, 0.008, 0.006], { paint: IRON, bone: J.door, k: 0.001 }))]),
    box([-0.2, 1.72, dz + 0.012], [0.036, 0.013, 0.008], 0.003, { paint: DARK, bone: J.door, k: 0.002 }),
  ], { k: 0.002 });
  for (const s of [-1, 1]) L.push(bar([0.222, 1.72 + s * 0.085 - 0.03, dz - 0.012], [0.222, 1.72 + s * 0.085 + 0.03, dz - 0.012], 0.0145, 0.0145, { paint: DARK, bone: D, k: 0.002 }), box([0.24, 1.72 + s * 0.085, dz - 0.035], [0.02, 0.022, 0.03], 0.004, { paint: DARK, bone: D, k: 0.002 }));
  L.push(box([-0.236, 1.72, dz - 0.02], [0.013, 0.026, 0.035], 0.004, { paint: DARK, bone: D, k: 0.002 }));
  L.push(gate);
  return make(new Group(L, { k: 0.003 }), { h: 0.0058, tris: 9500, tris2: 900, name: 'tamsin, belly', edge: 0.06, hue: 0.4, ao: 0.4 });
};
