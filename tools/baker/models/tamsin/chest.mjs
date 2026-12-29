// Tamsin from the bellows up: a chest as broad as a door, in linen that has seen sparks, and the harness that has held a bell for nineteen years
import { Group, box, cut, drum, land, lathe } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { BRASS, DARK, EMBER, HIDE, IRON, J, LAY, SKIN, TAU, V, abs, atan2, ball, bar, clamp, cos, field, hash, hypot, lerp, limb, max, min, mix, noise, ring, rope, sin, smooth, sqrt } from './_rig.mjs';
import { C, D, LINEN, PLEAT, strap } from './_trunk.mjs';

// cloth hangs in ridges, not in waves: sharp above, round below
const ruck = u => {
  const q = 1 - abs(sin(u));
  return q * q * (3 - 2 * q);
};
// pulled from the armpits, bunched where the harness holds it down, slack over the bellows
const wrinkle = (x, y, z) => {
  const X = abs(x), n = noise(x * 5, y * 5, z * 5, 6), m = noise(x * 11, y * 11, z * 11, 16), dx = X - 0.36, dy = y - 2.17, r = hypot(dx, dy, z * 0.35), a = atan2(dy, dx);
  return 0.018 * ruck(a * 4.2 + 2.6 * n + (z > 0 ? 0 : 1.3)) * smooth(0.03, 0.1, r) * smooth(0.36, 0.12, r) + 0.014 * ruck(y * 27 + 4.5 * n + X * 9) * smooth(2.28, 2.13, y) * smooth(0.42, 0.3, X) + 0.011 * ruck(X * 26 + y * 9 + 4 * n) * smooth(0.2, 0.3, X) * smooth(0.5, 0.36, X) * smooth(2.25, 2.4, y) + 0.005 * m + 0.002 * noise(x * 40, y * 30, z * 40, 5);
};
const open = y => lerp(0.012, 0.115, smooth(2.27, 2.47, y)); // how wide the shirt stands open
export const fine = (p, n) => (n[2] < -0.4 ? 0.85 : 1);
export default () => {
  const L = [];
  // ───── the bellows between belly and chest: she breathes with it
  const pleat = field([0, 2.03, -0.03, 0.42], (x, y, z) => {
    const t = clamp((y - 1.96) / 0.17), r = 0.33 + 0.026 * abs(sin(t * Math.PI * 3.5)) - 0.006;
    return max(hypot(x, (z + 0.03) / 0.88) - r, abs(y - 2.045) - 0.09) * 0.75;
  }, { paint: PLEAT, k: 0.004, bone: [[D, 0.1], [C, 0.9]] }, (x, y) => clamp((y - 1.96) / 0.17));
  L.push(pleat);
  // ───── the chest
  const T = { paint: LINEN, bone: C, bump: wrinkle, amp: 0.034 };
  const chest = [
    limb([0, 2.1, -0.05], [0, 2.46, -0.06], [[0, 0.335, 0.272], [0.45, 0.375, 0.275], [0.8, 0.335, 0.215], [1, 0.17, 0.13]], { ...T, k: 0.03 }),
    ...[1, -1].map(s => ball([s * 0.145, 2.22, 0.105], [0.165, 0.13, 0.138], { ...T, k: 0.07 })),
    ...[1, -1].map(s => ball([s * 0.17, 2.28, -0.21], [0.16, 0.18, 0.1], { ...T, k: 0.07 })), // the shoulder blades
    ...[1, -1].map(s => limb([s * 0.1, 2.485, -0.07], [s * 0.44, 2.4, -0.07], [[0, 0.07, 0.07], [0.6, 0.082, 0.09], [1, 0.095, 0.1]], { ...T, side: [0, 0, 1], k: 0.05, bone: [[C, 0], [s > 0 ? J.claL : J.claR, 0.8]] })),
    // shoulders, and sleeves rolled as far as they will go
    ...[1, -1].flatMap(s => {
      const c = s > 0 ? J.claL : J.claR, a = s > 0 ? J.armL : J.armR, S0 = [s * 0.47, 2.35, -0.06], E = [s * 0.8, 1.86, -0.115], P = t => V.lerp(S0, E, t);
      return [
        limb([s * 0.38, 2.365, -0.06], [s * 0.53, 2.325, -0.062], [[0, 0.12, 0.13], [0.5, 0.138, 0.146], [1, 0.125, 0.13]], { ...T, side: [0, 1, 0], k: 0.06, bone: [[c, 0], [a, 0.9]] }),
        limb(P(0.02), P(0.36), [[0, 0.13, 0.136], [0.6, 0.136, 0.142], [1, 0.133, 0.138]], { ...T, k: 0.04, bone: [[c, -0.25], [a, 0.35]] }),
      ];
    }),
  ];
  const body = new Group(chest.map(q => Object.assign(Object.create(q), { bump: null, amp: 0 })), { k: 0.03 });
  const trunk = new Group([0, 1, 2, 3, 4, 5, 6].map(i => Object.assign(Object.create(chest[i]), { bump: null, amp: 0 })), { k: 0.03 }); // without the arms
  L.push(...chest);
  for (const s of [1, -1]) {
    // the roll of the sleeve: three turns, none of them neat
    const a = s > 0 ? J.armL : J.armR, S0 = [s * 0.47, 2.35, -0.06], E = [s * 0.8, 1.86, -0.115], P = t => V.lerp(S0, E, t), ax = V.norm(V.sub(E, S0));
    for (const i of [0, 1, 2]) L.push(ring(P(0.342 + 0.03 * i), 0.131 - 0.004 * i, 0.0215 - 0.002 * i, { to: V.norm(V.add(ax, [0.05 * (i - 1), 0.06 * (1 - i), 0.05 * (i % 2)])), paint: LINEN, k: 0.005, bone: a, bump: (x, y, z) => 0.005 * ruck(atan2(z + 0.08, (x * s - 0.62) * 0.83 + (y - 2.16) * 0.56) * 5 + i * 2 + 2 * noise(x * 9, y * 9, z * 9)) + 0.002 * noise(x * 40, y * 40, z * 40), amp: 0.008 }));
  }
  // ───── the shirt stands open at the neck. What is under it: collarbones, and sun that was never sun
  const vee = (x, y, z) => max(abs(x) - open(y), 2.27 - y, -z * 0.5) * 0.85;
  L.push(cut(field([0, 2.42, 0.08, 0.24], (x, y, z) => max(vee(x, y, z), -(body.d(x, y, z) + 0.026)), { paint: SKIN, bone: C }), { k: 0.006, paint: SKIN, bone: C }));
  for (const s of [1, -1]) {
    const q = land(body, [s * 0.05, 2.44, 0], [s * 0.2, 0.1, 1], 0.3), r = land(body, [s * 0.1, 2.462, 0], [s * 0.4, 0.4, 1], 0.3);
    L.push(rope([V.add(land(body, [s * 0.017, 2.442, 0], [0, 0, 1], 0.3), [0, 0, -0.022]), V.add(q, [0, 0.008, -0.021]), V.add(r, [0, 0.002, -0.022])], [0.0165, 0.0125, 0.012], { n: 10, paint: SKIN, bone: C, k: 0.018 }));
    // the edge of it, folded back
    const edge = [2.275, 2.33, 2.39, 2.445, 2.485].map(y => land(body, [s * (open(y) + 0.012), y, 0], [s * 0.3, 0.05, 1], 0.32));
    for (let i = 0; i < 4; i++) L.push(limb(edge[i], edge[i + 1], [[0, [0.016, 0.026, 0.034, 0.04][i], 0.0085], [1, [0.026, 0.034, 0.04, 0.034][i], 0.0085]], { side: V.norm([s, 0.25, -0.35]), paint: LINEN, k: 0.01, bone: C, bump: wrinkle, amp: 0.034 }));
    // the collar goes round behind
    L.push(rope([edge[4], [s * 0.145, 2.525, -0.02], [s * 0.1, 2.553, -0.115], [0, 2.555, -0.15]], [0.026, 0.022, 0.021, 0.022], { n: 14, paint: LINEN, k: 0.014, bone: C, bump: wrinkle, amp: 0.034 }));
  }
  // ───── the harness
  for (const s of [1, -1]) L.push(strap(trunk, [s * 0.97, 0.2, 0], 0.97 * 0.232 + 0.2 * 2.3, 0.034, 0.0115, { bone: C }));
  L.push(strap(trunk, [0, 1, 0.1], 2.13, 0.034, 0.0125, { bone: C }));
  const solid = new Group([trunk, L[L.length - 1], L[L.length - 2], L[L.length - 3]], { k: 0.02 });
  for (const s of [1, -1]) {
    // buckles
    const q = land(solid, [s * 0.255, 2.235, 0.05], [s * 0.3, 0.05, 1], 0.4), F = V.norm([s * 0.38, 0.12, 1]), up = V.norm([-s * 0.2, 0.97, 0]), X = V.norm(V.cross(up, F)), Y = V.cross(F, X);
    const at = (u, v, w) => V.mad(V.mad(V.mad(q, X, u), Y, v), F, w);
    for (const [a, b] of [[[-0.046, -0.036], [0.046, -0.036]], [[0.046, -0.036], [0.046, 0.036]], [[0.046, 0.036], [-0.046, 0.036]], [[-0.046, 0.036], [-0.046, -0.036]]]) L.push(bar(at(a[0], a[1], 0.006), at(b[0], b[1], 0.006), 0.0088, 0.0088, { paint: BRASS, bone: C, k: 0.003 }));
    L.push(bar(at(0, -0.036, 0.01), at(0, 0.038, 0.012), 0.0062, 0.005, { paint: BRASS, bone: C, k: 0.002 }));
    // the tongue of the strap, hanging where it was let out
    L.push(limb(at(0.004, -0.04, 0.012), at(0.012, -0.125, 0.017), [[0, 0.026, 0.0065], [0.8, 0.026, 0.006], [1, 0.012, 0.005]], { side: X, paint: HIDE, bone: C, k: 0.002 }));
  }
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * TAU + 0.07;
    if (cos(a) < -0.96) continue;
    L.push(ball(V.mad(land(solid, [0, 2.13 - 0.03 * cos(a), -0.05], [sin(a), 0, cos(a)], 0.6), [sin(a), 0, cos(a)], 0.002), [0.0105, 0.0105, 0.0105], { paint: BRASS, bone: C, k: 0.001 }));
  }
  // ───── the shoulder she swings from: three laps of ox hide, and what has splashed on them
  {
    const S0 = [-0.47, 2.35, -0.06], ax = V.norm(V.sub([-0.8, 1.86, -0.115], S0)), o0 = [-0.82, 0.57, 0.05], out = V.norm(V.mad(o0, ax, -V.dot(o0, ax))), fw = V.cross(ax, out), OX = mix(PLEAT, { c: [0.13, 0.066, 0.038] });
    const size = (i, h) => {
      const u = clamp((h - (-0.1 + 0.088 * i)) / 0.125);
      return 0.151 + 0.007 * (2 - i) + 0.012 * u * u * u - (i ? 0 : 0.1 * smooth(0.02, -0.13, h) ** 2);
    };
    const at = (i, a, h, q = 0) => V.add(V.mad(S0, ax, h), V.add(V.mul(out, cos(a) * (size(i, h) + q)), V.mul(fw, sin(a) * (size(i, h) + q))));
    for (const i of [2, 1, 0]) {
      const h0 = -0.1 + 0.088 * i, B = i ? J.armR : J.claR;
      L.push(field([...V.mad(S0, ax, h0 + 0.06), 0.24], (x, y, z) => {
        const p = V.sub([x, y, z], S0), h = V.dot(p, ax), u = V.dot(p, out), w = V.dot(p, fw), r = hypot(u, w), a = atan2(w, u), e = max(h0 - h, h - h0 - 0.112 - 0.011 * abs(cos(a * 3.5)), (abs(a) - 1.62 + 0.9 * abs(h - h0 - 0.06)) * 0.14), f = abs(r - size(i, h) - 0.002 * noise(x * 30, y * 30, z * 30, 4)) - 0.0068;
        return max(e, f) * 0.8;
      }, { paint: OX, bone: B, k: 0.002 }));
      for (let j = 0; j < 9; j++) L.push(ball(at(i, -1.4 + 0.35 * j, h0 + 0.095, 0.006), [0.0085, 0.0085, 0.0085], { paint: BRASS, bone: B, k: 0.001 }));
      // bronze that landed there and stayed
      for (let j = 0; j < 5; j++) {
        const a = -1.2 + 2.4 * hash(i, j, 41), h = h0 + 0.02 + 0.07 * hash(i, j, 42), q = 0.008 + 0.012 * hash(i, j, 43);
        L.push(ball(at(i, a, h, 0.005), [q, q * 0.9, q * 0.55], { to: ax, side: V.cross(ax, V.add(V.mul(out, cos(a)), V.mul(fw, sin(a)))), paint: BRASS, bone: B, k: 0.004 }));
        if (hash(i, j, 44) > 0.4) L.push(limb(at(i, a, h, 0.005), at(i, a, h + 0.03 + 0.03 * hash(i, j, 45), 0.006), [[0, q * 0.5], [0.8, q * 0.4], [1, q * 0.5]], { paint: BRASS, bone: B, k: 0.004 }));
      }
    }
    // and the strap that keeps it there, under the arm
    L.push(strap(new Group(chest.slice(7, 8).concat(chest.slice(8)).filter(q => q.around[0] < 0).map(q => Object.assign(Object.create(q), { bump: null, amp: 0 })), { k: 0.03 }), ax, V.dot(ax, V.mad(S0, ax, 0.062)), 0.018, 0.009, { bone: J.armR }));
  }
  // ───── behind: a spreader of iron on a pad, and the eye the chain goes to
  const back = land(solid, [0, 2.33, -0.1], [0, 0, -1], 0.5);
  L.push(limb([0, 2.45, back[2] + 0.014], [0, 2.19, back[2] + 0.018], [[0, 0.085, 0.018], [0.5, 0.125, 0.02], [1, 0.07, 0.018]], { paint: HIDE, bone: C, k: 0.004 }));
  for (const s of [1, -1])
    for (const [y, x] of [[2.455, 0.225], [2.19, 0.22]]) {
      const q = land(solid, [s * x, y, -0.1], [0, 0.1, -1], 0.5);
      L.push(rope([[s * 0.02, 2.33, back[2] - 0.016], V.add(V.lerp([0, 2.33, back[2]], q, 0.55), [0, 0, -0.03]), V.add(q, [0, 0, -0.006])], [0.02, 0.0165, 0.013], { n: 10, paint: IRON, bone: C, k: 0.006 }), ball(q, [0.03, 0.03, 0.014], { paint: IRON, bone: C, k: 0.006 }), ball(V.add(q, [0, 0, -0.014]), [0.0115, 0.0115, 0.009], { paint: BRASS, bone: C, k: 0.001 }));
    }
  L.push(drum([0, 2.33, back[2] - 0.022], 0.05, 0.017, 0.005, { to: [0, 0, 1], paint: IRON, bone: C, k: 0.004 }), ring([0, 2.345, back[2] - 0.052], 0.028, 0.0135, { to: [1, 0, 0], paint: IRON, bone: C, k: 0.003 }));
  L.push(ring([0, 2.415, back[2] - 0.08], 0.055, 0.0145, { to: V.norm([0.05, 0.2, 1]), paint: DARK, bone: J.ring, k: 0.001 }));
  // ───── the flue: out between the shoulder blades on the left, and up past her ear
  const f0 = [0.2, 2.2, -0.24], f1 = [0.265, 2.36, -0.355], f2 = [0.29, 2.6, -0.365], f3 = [0.3, 3.03, -0.34], PIPE = mix(IRON, { look: (t, x, y, z) => { IRON.look(t, x, y, z); const k = smooth(2.75, 3.02, y + 0.05 * noise(x * 20, y * 20, z * 20)) * 0.85; for (let i = 0; i < 3; i++) t.c[i] = lerp(t.c[i], [0.016, 0.014, 0.014][i], k); t.rough = lerp(t.rough, 0.95, k); } });
  L.push(ring(V.add(land(solid, f0, [0.3, 0.2, -1], 0.4), [0, 0, 0.004]), 0.078, 0.017, { to: V.norm([0.3, 0.45, -1]), paint: DARK, bone: C, k: 0.004 }));
  L.push(rope([f0, f1, f2, f3], 0.058, { n: 26, paint: PIPE, bone: C, k: 0.004 }));
  for (const t of [f1, V.lerp(f1, f2, 0.55), f2, V.lerp(f2, f3, 0.42), V.lerp(f2, f3, 0.88)]) L.push(ring(t, 0.06, 0.0075, { to: t === f1 ? V.norm([0.2, 0.75, -0.6]) : V.norm([0.03, 1, 0.05]), paint: DARK, bone: C, k: 0.003 }));
  L.push(cut(bar(V.add(f3, [0, -0.03, 0]), V.add(f3, [0, 0.1, 0.004]), 0.046, 0.046, { paint: mix(EMBER, { glow: 0.8 }), bone: C, k: 0.001 })));
  for (let i = 0; i < 4; i++) { // the cowl stands on four legs
    const a = (i / 4) * TAU + 0.6;
    L.push(bar(V.add(f3, [sin(a) * 0.056, -0.02, cos(a) * 0.056]), V.add(f3, [sin(a) * 0.066, 0.1, cos(a) * 0.066]), 0.0065, 0.0055, { paint: PIPE, bone: C, k: 0.002 }));
  }
  L.push(lathe(V.add(f3, [0.004, 0.09, 0.004]), [[0.002, 0.066], [0.05, 0.04], [0.103, 0]], [0.007, 0.006, 0.0055], { paint: PIPE, bone: C, k: 0.003, warp: (a, y) => 0.006 * sin(a * 3 + 1) * smooth(0.04, 0, y), reach: 0.02 }), ball(V.add(f3, [0.004, 0.16, 0.004]), 0.013, { paint: PIPE, bone: C, k: 0.004 }));
  L.push(cut(box([0, 1.7, 0], [0.5, 0.262, 0.7], 0.004, { paint: PLEAT, bone: C })));
  for (const s of [1, -1]) {
    // an open end, and the dark inside it
    const S0 = [s * 0.47, 2.35, -0.06], E = [s * 0.8, 1.86, -0.115], P = t => V.lerp(S0, E, t), a = s > 0 ? J.armL : J.armR;
    L.push(cut(bar(P(0.71), P(0.95), 0.17, 0.17, { paint: LINEN, bone: a })), cut(drum(P(0.62), 0.2, 0.123, 0.004, { to: V.sub(E, S0), paint: LINEN, bone: a }), { k: 0.006 }), cut(drum(P(0.5), 0.112, 0.085, 0.004, { to: V.sub(E, S0), paint: mix(LINEN, { c: [0.06, 0.05, 0.04] }), bone: a }), { k: 0.006 }));
  }
  return make(new Group(L, { k: 0.003 }), { h: 0.0058, tris: 11000, tris2: 1300, name: 'tamsin, chest', edge: 0.036, hue: 0.2, ao: 0.4 });
};
