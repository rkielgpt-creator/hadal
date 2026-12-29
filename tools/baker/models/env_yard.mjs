// What stands about the Foundry's yard: the gates with their little bell, the crane, tubs of ore on their rails, the channels the metal runs in, clinker underfoot. Iron plate,
// angles and rivets, laid face by face (_laid.mjs).
import { V, TAU, clamp, fbm, hash, lerp, noise, smooth } from '../sdf.mjs';
import { stalk } from './_growth.mjs';
import { ANGLE, BEAM, FE, OX, SQUARE, block, bronze, chain, drawn, grain, hoop, iron, lump, mix, nearby, net, one, rivets, rod, round, sawn, turned, wood } from './_laid.mjs';
const { sin, cos, abs, max, min, sqrt, PI } = Math;
const STONE = 0, IRON = 3, WOOD = 10, SLAG = 23;
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], fe = (s, o) => x => iron(x, { s, ...o }), at = (p, L) => L.map(m => { for (let i = 0; i < m.pos.length; i++) m.pos[i] += p[i % 3]; return m; });
const say = (name, m) => (console.log(`  ${name}: ${m.idx.length / 3} → ${m.idx3.length / 3} → ${m.idx2.length / 3} triangles, ${m.lay.length} vertices`), m);
const rock = (s, o = {}) => (x, N) => ({ c: grain(x, s, o.black || 0, N[1] > 0.6 ? 0.35 : 0), rough: 0.88, lay: STONE, scl: 2.4 });
// a small bell, its lip at p, with its crown and its tongue
const bell = (p, R, H, sides = 14) => at(p, [
  turned([[H * 0.9, R * 0.2], [H * 0.8, R * 0.5], [H * 0.4, R * 0.68], [H * 0.08, R * 0.92], [0, R * 0.98], [H * 0.02, R * 1.05], [H * 0.09, R * 1.01], [H * 0.13, R * 0.95], [H * 0.3, R * 0.81], [H * 0.33, R * 0.82], [H * 0.36, R * 0.78], [H * 0.56, R * 0.68], [H * 0.74, R * 0.63], [H * 0.77, R * 0.65], [H * 0.8, R * 0.62], [H * 0.89, R * 0.52], [H * 0.95, R * 0.32], [H * 0.98, 0.001]], sides, (x, a, q) => ({ ...bronze(x, 2.4), ao: q < 4 ? 0.4 : 1 }), { far: [1, 4, 7, 12, 15, 17], mid: [0, 3, 4, 5, 7, 8, 11, 12, 15, 17] }),
  ...[0, 1].map(i => nearby(stalk(v => { const f = v * PI, r = R * 0.17; return [i ? 0 : cos(f) * r, H * 0.95 + sin(f) * r * 1.3, i ? cos(f) * r : 0]; }, () => R * 0.05, 6, () => bronze([0, 0, 0], 2)))),
  nearby(rod([0, H * 0.85, 0], [0, H * 0.02, 0], R * 0.045, fe(7))), nearby(lump([0, H * 0.02, 0], R * 0.16, 4, fe(8))),
]);

export const M = {};
// ───── the gate: two trestles of angle iron, a girder across them, and a small bell on it that nobody goes under without looking up
M.ven_gate = () => {
  const L = [], nail = [], pin = (p, n, r = 0.03) => nail.push([p, n, r]);
  L.push(drawn(BEAM(0.17, 0.165, 0.028), [-3.7, 4.83, 0], [3.7, 4.83, 0], x => iron(x, { s: 3, d: 0.25 + (4.97 - x[1]) }), { side: Z, n: 10 }));
  for (let i = 0; i < 9; i++) for (const z of [-1, 1]) L.push(nearby(block([-3.3 + i * 0.825, 4.83, z * 0.09], [0.01, 0.137, 0.07], fe(4), { bev: 0.004, bare: ['-y', '+y', z > 0 ? '-z' : '+z'] })));
  for (let i = 0; i < 20; i++) for (const z of [-1, 1]) for (const y of [-1, 1]) if ((i * 0.38 + 0.19) % 0.825 > 0.05) pin([-3.6 + i * 0.38, 4.83 + y * 0.115, z * 0.02], [0, 0, z], 0.026);
  for (const s of [-1, 1]) {
    // its legs stand in cast shoes on a sill of stone
    const foot = z => [s * 3.35, 0.16, z * 0.76], head = z => [s * 3.02, 4.68, z * 0.1], leg = (z, y) => V.lerp(foot(z), head(z), (y - 0.16) / 4.52), out = V.norm([s, 0.07, 0]);
    L.push(block([s * 3.35, 0.0, 0], [0.33, 0.16, 1.02], rock(21 + s), { knocked: 0.05, bev: 0.05, bare: ['-y'], s: 5 + s }));
    for (const z of [-1, 1]) {
      L.push(drawn(ANGLE(0.1, 0.03).map(([x, y]) => [-x * s, y]).slice()[s > 0 ? 'reverse' : 'slice'](), foot(z), head(z), x => iron(x, { s: 9 + s, d: 0.2 + (4.7 - x[1]) * 0.25 }), { side: X, n: 6 }));
      L.push(block(V.add(foot(z), [0, 0.02, 0]), [0.17, 0.035, 0.17], fe(12), { bev: 0.012, bare: ['-y'] }), block(V.add(foot(z), [0, 0.09, 0]), [0.125, 0.06, 0.125], fe(13), { bev: 0.02, bare: ['-y'] }));
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pin(V.add(foot(z), [a * 0.13, 0.055, b * 0.13]), Y, 0.03);
    }
    // braces from one leg to the other, and the plates they are riveted to
    for (const [y, w] of [[1.2, 0.045], [2.9, 0.04]]) L.push(drawn(SQUARE(0.012, w), leg(-1, y), leg(1, y), fe(15), { side: X, n: 2, caps: true }));
    for (const [y0, y1] of [[0.34, 1.16], [1.26, 2.86], [2.96, 4.5]]) for (const z of [-1, 1]) L.push(drawn(SQUARE(0.01, 0.03), V.add(leg(z, y0), [s * 0.02 * z, 0, 0]), V.add(leg(-z, y1), [s * 0.02 * z, 0, 0]), fe(17), { side: X, n: 2, caps: true }));
    for (const y of [1.2, 2.9]) for (const z of [-1, 1]) {
      const p = leg(z, y), to = (u, v, t) => V.add(p, [s * (0.105 + t) - 0.07 * s * v * 0.07, v, -z * u]);
      L.push(sawn([[-0.09, -0.17], [0.1, -0.13], [0.2, 0], [0.1, 0.13], [-0.09, 0.17]], 0.018, to, fe(19)));
      for (const [u, v] of [[-0.05, -0.11], [-0.05, 0.11], [0.07, 0.07], [0.07, -0.07]]) pin(to(u, v, 0.008), out, 0.022);
    }
    // the knee up to the girder, with a ring in the corner behind it
    const a = [s * 3.04, 3.36, 0], b = [s * 1.86, 4.66, 0], mid = V.lerp(a, b, 0.5), bow = v => V.add(V.lerp(a, b, v), [s * 0.16 * sin(v * PI), 0.14 * sin(v * PI), 0]);
    L.push(...[0, 1, 2, 3].map(i => drawn(SQUARE(0.055, 0.022), bow(i / 4), bow((i + 1) / 4), fe(23), { side: Z, n: 1 })));
    const c = V.add(mid, [s * 0.3, 0.28, 0]);
    L.push(net(14, 3, (p, q) => { const f = (p / 14) * TAU, g = (q / 3) * TAU, o = [cos(f), sin(f), 0], n = V.add(V.mul(o, cos(g)), [0, 0, -sin(g)]); return [V.mad(V.mad(c, o, 0.2), n, 0.028), n]; }, (p, q, x) => iron(x, { s: 25 }), [[0, 3, 7, 11, 14], [0, 1, 2, 3]], [[0, 2, 4, 6, 8, 10, 12, 14], [0, 1, 2, 3]]));
    for (const p of [bow(0.06), bow(0.94)]) for (const z of [-1, 1]) pin(V.add(p, [0, 0, z * 0.05]), [0, 0, z], 0.034);
    // where the girder lies on it
    L.push(block([s * 3.02, 4.635, 0], [0.2, 0.028, 0.19], fe(27), { bev: 0.01 }));
  }
  L.push(...bell([0, 3.68, 0], 0.34, 0.6), ...chain([0, 4.28, 0], [0, 4.66, 0], fe(29), 0.15));
  // somebody has slung a block and a hook over it
  L.push(...at([-1.3, 4.38, 0], [turned([[-0.05, 0.05], [-0.05, 0.15], [-0.018, 0.105], [0.018, 0.105], [0.05, 0.15], [0.05, 0.05]], 10, fe(31))].map(m => { for (let i = 0; i < m.pos.length; i += 3) { [m.pos[i], m.pos[i + 1]] = [m.pos[i + 1], -m.pos[i]]; [m.nrm[i], m.nrm[i + 1]] = [m.nrm[i + 1], -m.nrm[i]]; } return m; })));
  L.push(nearby(block([-1.37, 4.47, 0], [0.012, 0.19, 0.045], fe(33), { bev: 0.005 })), nearby(block([-1.23, 4.47, 0], [0.012, 0.19, 0.045], fe(33), { bev: 0.005 })));
  L.push(...chain([-1.3, 4.38, 0.12], [-1.3, 3.62, 0.12], fe(35), 0.11), ...chain([-1.3, 4.38, -0.12], [-1.3, 3.95, -0.12], fe(37), 0.11), nearby(stalk(v => { const f = v * 4.3 - 0.3; return v < 0.25 ? [-1.3, 3.64 - v * 0.4, 0.12] : [-1.3, 3.47 + 0.075 * cos(f - 0.8), 0.12 + 0.075 * sin(f - 0.8)]; }, v => 0.02 * (1 - 0.6 * v), 9, (u, v) => iron([-1.3, 3.5 + v, 0], { s: 39 }))));
  L.push(rivets(nail, fe(41)));
  return say('ven_gate', one(L));
};

// ───── the crane: a mast in a cast foot, a girder that swings on it, a cage of stones to hold it down behind, a wheel and a hook before
M.ven_crane = () => {
  const L = [], nail = [], pin = (p, n, r = 0.03) => nail.push([p, n, r]);
  L.push(turned([[-0.05, 0.7], [0.07, 0.7], [0.1, 0.66], [0.13, 0.42], [0.42, 0.3], [0.56, 0.27], [0.58, 0.33], [0.68, 0.33], [0.71, 0.29], [0.71, 0.2]], 16, (x, a, q) => ({ ...iron(x, { s: 51, d: 0.4 }), ao: q === 3 || q === 5 ? 0.6 : 1 }), { far: [1, 3, 5, 7, 9], mid: [0, 1, 2, 3, 5, 6, 7, 8, 9] }));
  for (const a of round(8, a => a)) {
    const N = [sin(a), 0, cos(a)], T = [cos(a), 0, -sin(a)];
    L.push(sawn([[0.3, 0.11], [0.62, 0.1], [0.62, 0.14], [0.33, 0.5], [0.28, 0.5]], 0.035, (r, y, z) => V.add(V.mad(V.mul(N, r), T, z), [0, y, 0]), fe(53)));
    pin(V.add(V.mul([sin(a + 0.39), 0, cos(a + 0.39)], 0.57), [0, 0.1, 0]), Y, 0.05);
  }
  // the mast, in three lengths that are bolted flange to flange
  const wide = y => lerp(0.2, 0.115, (y - 0.7) / 5.5);
  L.push(turned([0.7, 1.4, 2.1, 2.8, 3.5, 4.2, 4.9, 5.5, 6.1, 6.2, 6.3].map((y, i) => [y, i > 9 ? 0.001 : i > 8 ? 0.09 : wide(y)]), 10, x => iron(x, { s: 55, d: 0.3 + ((2.6 - ((x[1] - 0.2) % 2.6)) % 2.6) * 0.5 }), { far: [0, 5, 8, 10], mid: [0, 2, 4, 6, 8, 9, 10] }));
  for (const y of [2.55, 4.35]) { L.push(hoop(wide, y, fe(57), { n: 10, half: 0.06, out: 0.06 })); pin([0, y, wide(y) + 0.06], Z, 0.03); pin([0, y, -wide(y) - 0.06], [0, 0, -1], 0.03); }
  // the girder and what holds it up
  L.push(drawn(BEAM(0.12, 0.17, 0.028), [0, 5.7, -1.18], [0, 5.7, 4.1], x => iron(x, { s: 59, d: 0.2 + (5.87 - x[1]) }), { side: X, n: 8, swell: v => [1, v > 0.3 ? lerp(1, 0.55, (v - 0.3) / 0.7) : 1] }));
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) L.push(nearby(block([s * 0.07, 5.7, 0.55 + i * 0.6], [0.05, 0.14 - i * 0.012, 0.01], fe(60), { bev: 0.004, bare: ['-y', '+y', s > 0 ? '-x' : '+x'] })));
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) pin([s * 0.022, 5.7 + (i & 1 ? 0.07 : -0.07), 0.35 + i * 0.4], [s, 0, 0], 0.026);
  L.push(block([0, 5.7, 0], [0.19, 0.23, 0.21], fe(61), { bev: 0.02 }));
  for (const s of [-1, 1]) L.push(drawn(SQUARE(0.016, 0.06), [s * 0.1, 3.5, 0.12], [s * 0.06, 5.55, 2.62], fe(63), { side: X, n: 4, caps: true }));
  for (let i = 1; i < 5; i++) L.push(nearby(rod(V.lerp([-0.1, 3.5, 0.12], [-0.06, 5.55, 2.62], i / 5), V.lerp([0.1, 3.5, 0.12], [0.06, 5.55, 2.62], (i + 0.5) / 5), 0.014, fe(64))));
  L.push(hoop(wide, 3.5, fe(65), { n: 10, half: 0.09, out: 0.05 }));
  for (const s of [-1, 1]) L.push(rod([s * 0.05, 6.2, 0.02], [s * 0.07, 5.84, 3.55], 0.018, fe(66)), rod([s * 0.05, 6.2, -0.02], [s * 0.07, 5.87, -1.08], 0.018, fe(66)));
  L.push(turned([[6.12, 0.13], [6.16, 0.16], [6.24, 0.16], [6.3, 0.1], [6.314, 0.001]], 10, fe(67)));
  // the cage of stones
  for (const [x, y, z, a, b, c, s] of [[-0.12, 5.12, -1.05, 0.17, 0.13, 0.24, 1], [0.17, 5.1, -0.95, 0.13, 0.12, 0.2, 2], [0.04, 5.34, -0.98, 0.24, 0.1, 0.25, 3], [0.1, 5.1, -1.24, 0.17, 0.11, 0.1, 4]]) L.push(block([x, y, z], [a, b, c], rock(30 + s), { knocked: 0.14, bev: 0.03, s, F: [[cos(s), 0, -sin(s) * 0.2], [0, 1, 0], [sin(s) * 0.2, 0, cos(s)]].map(V.norm) }));
  for (const [x, z] of [[-0.31, -1.34], [0.31, -1.34], [-0.31, -0.72], [0.31, -0.72]]) L.push(drawn(SQUARE(0.018, 0.018), [x, 4.94, z], [x * 0.35, 5.56, z], fe(69), { n: 1 }));
  for (const y of [4.95, 5.2]) for (const [a, b] of [[[-0.32, y, -1.36], [0.32, y, -1.36]], [[0.32, y, -1.36], [0.32, y, -0.7]], [[0.32, y, -0.7], [-0.32, y, -0.7]], [[-0.32, y, -0.7], [-0.32, y, -1.36]]]) L.push(drawn(SQUARE(0.012, 0.03), a, b, fe(70), { side: V.norm(V.cross(V.sub(b, a), Y)), n: 1 }));
  L.push(block([0, 4.94, -1.03], [0.33, 0.014, 0.34], fe(71), { bev: 0.006 }));
  // the wheel at its nose, the chain over it, the hook
  const spin = m => { for (const k of ['pos', 'nrm']) for (let i = 0; i < m[k].length; i += 3) [m[k][i], m[k][i + 1]] = [m[k][i + 1], -m[k][i]]; return m; };
  L.push(...at([0, 5.6, 3.7], [spin(turned([[-0.06, 0.03], [-0.06, 0.24], [-0.045, 0.25], [-0.02, 0.19], [0.02, 0.19], [0.045, 0.25], [0.06, 0.24], [0.06, 0.03]], 12, (x, a, q) => ({ ...iron(x, { s: 73, dry: 0.1 }), ao: q === 3 || q === 4 ? 0.6 : 1 })))]));
  L.push(rod([-0.14, 5.6, 3.7], [0.14, 5.6, 3.7], 0.035, fe(74)), ...chain([0, 5.55, 3.92], [0, 3.32, 3.92], fe(75), 0.21));
  L.push(rod([0, 5.81, 3.62], [0.32, 1.6, 0.12], 0.016, fe(76)));
  L.push(lump([0, 3.25, 3.92], 0.12, 7, fe(77)), stalk(v => { const f = v * 4.6; return v < 0.2 ? [0, 3.22 - v * 0.9, 3.92] : [0, 2.86 + 0.17 * cos(f - 0.92), 3.92 - 0.17 * sin(f - 0.92) * -1]; }, v => 0.05 * (0.75 + 0.9 * v * (1 - v)) * (v > 0.8 ? 1 - (v - 0.8) * 4 : 1), 12, (u, v) => iron([0, 3 + v, 1], { s: 78, dry: 0.15 })));
  // the winch
  L.push(...at([0.3, 1.35, 0], [spin(turned([[-0.12, 0.05], [-0.12, 0.25], [-0.1, 0.25], [-0.09, 0.15], [0.09, 0.15], [0.1, 0.25], [0.12, 0.25], [0.12, 0.05]], 12, (x, a, q) => ({ ...iron(x, { s: 79, dry: 0.05 }), ao: q === 3 || q === 4 ? 0.7 : 1 })))]));
  for (const y of [1.08, 1.62]) L.push(block([0.2, y, 0], [0.24, 0.025, 0.05], fe(80), { bev: 0.008 }));
  const teeth = round(12, a => nearby(block([0.44, 1.35 + cos(a) * 0.21, sin(a) * 0.21], [0.025, 0.03, 0.022], fe(81), { F: [X, [0, cos(a), sin(a)], [0, -sin(a), cos(a)]], bev: 0.006, bare: ['-y'] })));
  L.push(...at([0.44, 1.35, 0], [spin(turned([[-0.025, 0.03], [-0.025, 0.19], [0.025, 0.19], [0.025, 0.03]], 12, fe(82)))]), ...teeth);
  L.push(rod([0.42, 1.35, 0], [0.62, 1.35, 0], 0.026, fe(83)), drawn(SQUARE(0.012, 0.024), [0.61, 1.33, 0], [0.61, 1.73, 0.13], fe(84), { n: 1, caps: true }), rod([0.6, 1.72, 0.125], [0.7, 1.72, 0.125], 0.028, wood(85, X)));
  L.push(rivets(nail, fe(87)));
  return say('ven_crane', one(L));
};

// ───── a tub of ore on its rails
M.ven_tub = () => {
  const L = [], nail = [], T = 1.17, B = 0.4, half = (y, i) => lerp([0.36, 0.66][i], [0.58, 0.88][i], (y - B) / (T - B));
  // four sides, out and in, in three plates each, and the angle round its rim
  for (const [n, u, i, j] of [[X, Z, 0, 1], [V.mul(X, -1), V.mul(Z, -1), 0, 1], [Z, V.mul(X, -1), 1, 0], [V.mul(Z, -1), X, 1, 0]])
    for (const inside of [0, 1]) {
      const k = inside ? -1 : 1, P = 6;
      L.push(net(P, 3, (p, q) => { const y = lerp(B, T, q / 3), w = ((p / P) * 2 - 1) * half(y, j) * -k, o = half(y, i) - inside * 0.03 + 0.012 * noise(p * 1.7 + i * 5, q * 1.3, k * 3 + n[0] * 2 + n[2], 5); return [V.add(V.add(V.mul(n, o), V.mul(u, w)), [0, y, 0]), V.add(V.mul(n, k), [0, -0.28 * k, 0])]; }, (p, q, x) => ({ ...iron(x, { s: 101 + i, d: (T - x[1]) * 0.6, soot: inside ? 0.5 : 0 }), ao: inside ? 0.35 + 0.2 * q : 0.75 + 0.08 * q }), [[0, 3, 6], [0, 3]], [[0, 2, 4, 6], [0, 3]]));
      if (inside) continue;
      for (const y of [B + 0.05, T - 0.05]) { const w = half(y, j), o = half(y, i) + 0.014; L.push(drawn(SQUARE(0.014, 0.035), V.add(V.mad(V.mul(n, o), u, -w), [0, y, 0]), V.add(V.mad(V.mul(n, o), u, w), [0, y, 0]), fe(105), { side: n, n: 3 })); for (let q = 0; q < 6; q++) nail.push([V.add(V.mad(V.mul(n, o + 0.012), u, ((q + 0.5) / 3 - 1) * w), [0, y, 0]), n, 0.022]); }
      for (const w of j ? [-0.33, 0.33] : [0]) { const a = V.add(V.mad(V.mul(n, half(B, i) + 0.012), u, w * 0.8), [0, B, 0]), b = V.add(V.mad(V.mul(n, half(T, i) + 0.012), u, w), [0, T, 0]); L.push(drawn(SQUARE(0.012, 0.04), a, b, fe(107), { side: n, n: 2 })); for (const v of [0.25, 0.5, 0.75]) nail.push([V.mad(V.lerp(a, b, v), n, 0.012), n, 0.022]); }
      L.push(drawn(ANGLE(0.035, 0.012).map(([p, q]) => [p, q]), V.add(V.mad(V.mul(n, half(B, i)), u, half(B, j)), [0, B, 0]), V.add(V.mad(V.mul(n, half(T, i)), u, half(T, j)), [0, T, 0]), fe(109), { side: n, n: 2 }));
    }
  L.push(net(1, 1, (p, q) => [[(p ? 1 : -1) * 0.36, B, (q ? 1 : -1) * 0.66], [0, -1, 0]], () => ({ c: [0.05, 0.05, 0.05], rough: 0.9, ao: 0.3, lay: IRON, scl: 3 }), [[0, 1], [0, 1]]));
  // the ore: broken lumps with brimstone on them, one or two not cold yet
  const ore = (s, h) => (x, N, f) => { const g = hash(s, f, 3), y = smooth(0.15, 0.7, N[1] / (V.len(N) || 1)) * smooth(0.45, 0.8, hash(s, 5, 7)); return { c: mix(mix([0.1, 0.085, 0.085], [0.27, 0.19, 0.16], g), h ? [0.95, 0.25, 0.04] : [0.42, 0.34, 0.1], h ? 0.25 + 0.4 * g : 0.6 * y), rough: 0.55 + 0.35 * g, metal: 0.15, glow: h * (0.5 + 0.5 * g), ao: clamp(0.55 + (x[1] - 1.0) * 1.6, 0.3), lay: h ? SLAG : STONE, scl: 2.8 }; };
  L.push(net(3, 4, (p, q) => [[(p / 1.5 - 1) * 0.55, 1.0 + 0.09 * sin((p / 3) * PI) * sin((q / 4) * PI), (1 - q / 2) * 0.85], [0, 1, 0]], () => ({ c: [0.075, 0.065, 0.07], rough: 0.9, ao: 0.4, lay: STONE, scl: 3 }), [[0, 3], [0, 4]]));
  for (let i = 0; i < 24; i++) { const a = i * 2.39996, q = sqrt((i + 0.5) / 24), k = lerp(0.19, 0.125, q) * lerp(0.8, 1.25, hash(i, 1, 4)); L.push((i > 11 ? nearby : m => m)(lump([sin(a) * q * 0.47, 1.08 + 0.17 * (1 - q * q) + 0.02 * hash(i, 2, 4), cos(a) * q * 0.76], k, i * 5 + 2, ore(i, i === 3 || i === 10 ? 1 : 0), { worn: 0.2 }))); }
  // wheels, axles, rails and what they lie on
  const spin = m => { for (const k of ['pos', 'nrm']) for (let i = 0; i < m[k].length; i += 3) [m[k][i], m[k][i + 1]] = [m[k][i + 1], -m[k][i]]; return m; };
  for (const z of [-0.52, 0.52]) {
    L.push(rod([-0.6, 0.23, z], [0.6, 0.23, z], 0.03, fe(111)));
    for (const s of [-1, 1]) { const line = [[0.01, 0.05], [0.005, 0.19], [-0.045, 0.2], [-0.045, 0.24], [-0.02, 0.24], [-0.015, 0.2], [0.045, 0.195], [0.05, 0.15], [0.025, 0.13], [0.03, 0.07], [0.06, 0.06], [0.065, 0.001]]; L.push(...at([s * 0.5, 0.23, z], [spin(turned(s > 0 ? line : line.map(([y, r]) => [-y, r]).reverse(), 12, (x, a, q) => { const w = s > 0 ? q : 11 - q; return { ...iron(x, { s: 113, dry: w === 5 || w === 6 ? 0.3 : 0 }), ao: w === 8 || w === 1 ? 0.55 : 1 }; }, { far: s > 0 ? [0, 3, 5, 7, 11] : [0, 4, 6, 8, 11] }))])); }
    L.push(block([0, 0.33, z], [0.34, 0.07, 0.05], fe(115), { bev: 0.01, bare: ['+y'] }));
  }
  for (const x of [-0.5, 0.5]) L.push(drawn([[-0.05, -0.06], [0.05, -0.06], [0.05, -0.045], [0.014, -0.03], [0.014, 0.01], [0.03, 0.02], [0.03, 0.045], [-0.03, 0.045], [-0.03, 0.02], [-0.014, 0.01], [-0.014, -0.03], [-0.05, -0.045]].map(([a, b]) => [-a, b]).reverse(), [x, -0.02, -1.497], [x, -0.02, 1.497], y => iron(y, { s: 117, dry: 0.12 }), { side: X, n: 4 }));
  for (let i = 0; i < 4; i++) L.push(block([0.02 * (i & 1), -0.09, -1.12 + i * 0.75], [0.745, 0.045, 0.11], wood(121 + i, X, { c: [0.17, 0.12, 0.09], ao: 0.8 }), { bev: 0.016, knocked: 0.05, bare: ['-y'], s: i + 2 }));
  // the ring they hitch it by
  for (const s of [-1, 1]) L.push(nearby(net(8, 3, (p, q) => { const f = (p / 8) * TAU, g = (q / 3) * TAU, o = [0, cos(f), sin(f)], n = V.add(V.mul(o, cos(g)), [-sin(g), 0, 0]); return [V.mad(V.mad([0, 0.45, s * 0.79], o, 0.075), n, 0.014).map((v, k) => v), V.mul(n, 1)]; }, (p, q, x) => iron(x, { s: 119 }))));
  L.push(rivets(nail, fe(123)));
  return say('ven_tub', one(L));
};

// ───── a channel the metal runs in, between two rows of stones. It joins end to end along z, three metres to a piece
M.ven_runnel = () => {
  const L = [], LONG = 3.05, H = LONG / 2, ring = (z, f) => { const t = (z / LONG) * TAU, r = (LONG / TAU) * f; return [cos(t) * r, sin(t) * r]; };
  // rafts of skin drift on it
  const raft = (x, z) => { const [a, b] = ring(z, 1.7); return smooth(-0.1, 0.16, noise(x * 3.4, a, b, 5) + 0.3 * noise(x * 9, a * 2.4, b * 2.4, 7)); };
  L.push(net(6, 14, (p, q) => { const x = (p / 3 - 1) * 0.33, z = H - (q / 14) * LONG, [a, b] = ring(z, 1.7); return [[x, 0.045 + 0.012 * noise(x * 5, a * 1.6, b * 1.6, 9) + 0.02 * raft(x, z) - (p % 6 ? 0 : 0.012), z], [0.25 * noise(x * 5 + 3, a, b, 3), 1, 0.25 * noise(x * 5, a + 4, b, 4)]]; }, (p, q, x) => { const k = raft(x[0], x[2]) * (p % 6 ? 1 : 0.6); return { c: mix([1, 0.5, 0.12], [0.2, 0.06, 0.05], k), rough: 0.42, glow: 1 - 0.72 * k, lay: SLAG, scl: 1.5 }; }, [[0, 3, 6], [0, 7, 14]], [[0, 2, 4, 6], [0, 2, 4, 6, 8, 10, 12, 14]]));
  for (const s of [-1, 1]) {
    let z = -H + 0.012;
    const n = 5, len = i => (LONG / n) * (1 + 0.24 * (i % 2 ? -1 : 1) * (hash(i >> 1, s + 3, 5)) * (i === 4 ? 0 : 1));
    for (let i = 0; i < n; i++) {
      const l = i === n - 1 ? H - 0.012 - z : len(i) - 0.024, w = 0.13 + 0.012 * hash(i, s, 7), h = 0.155 + 0.02 * hash(i, s, 9);
      L.push(block([s * (0.415 + 0.02 * (hash(i, s, 11) - 0.5)), 0.03 + 0.012 * hash(i, s, 13), z + l / 2], [w, h, l / 2], (x, N) => {
        const near = smooth(0.34, 0.27, abs(x[0])) * smooth(0.24, 0.02, x[1]), top = N[1] > 0.6 ? 0.3 : 0;
        return { c: mix(grain(x, i * 3 + s + 60, 0.4, top), [1, 0.3, 0.05], near * 0.75), rough: 0.88, glow: near * 0.55, lay: STONE, scl: 2.6 };
      }, { bev: 0.03, knocked: 0.045, bare: ['-y'], s: i * 2 + s + 9 }));
      z += l + 0.024;
    }
  }
  // what slopped over
  const hot = k => (x, N, f) => ({ c: mix([0.07, 0.06, 0.07], [0.95, 0.24, 0.04], 0.55 * k * (0.4 + 0.6 * hash(f, 3, 7))), rough: 0.4 + 0.3 * hash(f, 5), glow: k * (0.4 + 0.6 * hash(f, 3, 7)), lay: SLAG, scl: 4 });
  for (const [x, z, r, k] of [[0.47, 0.35, 0.09, 1], [0.52, 0.5, 0.055, 0], [-0.5, -0.8, 0.075, 0.6], [-0.44, 1.0, 0.05, 0], [0.5, -1.1, 0.06, 0.4]]) L.push(nearby(lump([x, 0.0 + (abs(x) < 0.48 ? 0.2 : 0.02), z], r, x * 97 + z * 31, hot(k))));
  return say('ven_runnel', one(L));
};

// ───── clinker, underfoot
M.ven_clinker = () => {
  const L = [];
  for (let i = 0; i < 24; i++) {
    const a = i * 2.39996 + 0.4, q = sqrt((i + 0.3) / 24), k = lerp(0.115, 0.04, q) * lerp(0.75, 1.3, hash(i, 1, 9)), h = i % 5 === 1 ? 1 : 0;
    L.push((i > 15 ? nearby : i > 9 ? m => Object.assign(m, { idx2: new Uint32Array(0) }) : m => m)(lump([sin(a) * q * 0.55, k * 0.3, cos(a) * q * 0.53], k, i * 11 + 5, (x, N, f) => { const g = hash(i, f, 9); return { c: h ? mix([0.12, 0.05, 0.045], [1, 0.3, 0.05], 0.25 + 0.35 * g) : mix([0.055, 0.05, 0.062], [0.19, 0.145, 0.13], g * g), rough: 0.3 + 0.45 * g, glow: h * (0.5 + 0.5 * g), ao: clamp(0.5 + x[1] * 6, 0.4), lay: SLAG, scl: clamp(0.45 / k, 3, 8) }; })));
  }
  return say('ven_clinker', one(L));
};

export default () => {
  const want = (process.env.ONLY || '').split(',').filter(Boolean), out = {};
  for (const k in M) if (!want.length || want.includes(k)) out[k] = M[k]();
  return out;
};
