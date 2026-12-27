// The Gleaner. A net that every household in the parish knotted a fathom of, walking on its own ropes with the people who would not let go of it.
import { Group, put } from '../sdf.mjs';
import { join, make, sheet } from '../mesh.mjs';
import { LAY, M, TAU, V, ball, bar, barnacles, box, clamp, drum, fbm, fist, frame, hash, knot, laid, lathe, lerp, limb, mix, noise, ring, rope, smooth, stain } from './_parts.mjs';
const { sin, cos, abs, max, min, PI } = Math;

// 0 root · 1 the crown · 2 the heart · 3-26 six ropes: hip, knee, wrist, fingers · 27-44 six hanging ends of three
export const ANG = [0.62, -0.62, 1.62, -1.62, 2.55, -2.55];
const at = (a, r, y) => [sin(a) * r, y, cos(a) * r], CROWN = 2.35;
const bones = [[0, 0, 0, -1], [0, CROWN, 0, 0], [0, 2.1, 0.03, 1]];
ANG.forEach((a, i) => {
  const b = 3 + i * 4;
  bones.push([...at(a, 0.34, 2.28), 1], [...at(a, 1.02, 1.46), b], [...at(a, 1.12, 0.17), b + 1], [...at(a, 1.2, 0.1), b + 2]);
});
const TAILS = [0, PI, 1.1, -1.1, 2.1, -2.1];
TAILS.forEach((a, i) => {
  const b = 27 + i * 3;
  for (let k = 0; k < 3; k++) bones.push([...at(a, 0.86 + 0.02 * k, 1.98 - 0.3 * k), k ? b + k - 1 : 1]);
});

const wet = (c, y, n) => {
  const w = smooth(0.7, 0, y + 0.2 * n) * 0.7;
  return [lerp(c[0], 0.04, w), lerp(c[1], 0.055, w), lerp(c[2], 0.035, w)];
};
const line = mix(M.rope, { c: [0.27, 0.19, 0.105] }), tarred = mix(M.rope, { c: [0.07, 0.052, 0.036] }), blue = mix(M.rope, { c: [0.08, 0.13, 0.15] });
const glass = c => ({ c, rough: 0.1, glow: 0.5, soft: 0.6, lay: LAY.glass, scl: 5, tone: (x, y, z) => 0.7 + 0.5 * noise(x * 8, y * 8, z * 8) });
const dead = mix(M.skin, { c: [0.56, 0.57, 0.52] }), nail = { c: [0.16, 0.15, 0.13], rough: 0.4, lay: LAY.ivory, scl: 9 };

// a hand that has hold of a line at p running along d, with what is left of its sleeve
function holding(p, d, seed, bone) {
  const F0 = frame(d, [0.2, 1, 0.3]), a = hash(seed, 1, 1) * TAU, X = V.add(V.mul(F0[0], cos(a)), V.mul(F0[2], sin(a))), Y = V.cross(V.norm(d), X), F = [X, Y, V.norm(d)], s = seed % 2 ? 1 : -1, wr = [-0.04 * s, 0.082, 0];
  const cloth = [{ c: [0.12, 0.13, 0.17] }, { c: [0.25, 0.2, 0.15] }, { c: [0.2, 0.06, 0.045] }][seed % 3], L = [
    fist(s, [0, 0, 0], wr, { bone: 0, paint: dead, r: 0.0155, grip: 0.034, nails: nail }),
    limb(wr, [-0.09 * s, 0.21, 0.02], [[0, 0.026, 0.031], [1, 0.036, 0.04]], { bone: 0, paint: dead, k: 0.012 }),
    lathe([-0.07 * s, 0.155, 0.013], [[0.047, 0], [0.052, 0.06], [0.036, 0.13], [0.004, 0.17]], 0.006, { to: V.norm([-0.35 * s, 1, 0.12]), bone: 0, k: 0.006, paint: { ...cloth, rough: 0.9, lay: LAY.cloth, scl: 6, tone: stain(0.6, 9, seed) }, warp: (q, y) => 0.006 * sin(q * 5 + y * 40), reach: 0.02, lift: q => 0.012 * sin(q * 4 + seed) }),
  ];
  return put(L, p, F, bone);
}

function ropes() {
  const L = [];
  ANG.forEach((a, i) => {
    const b = 3 + i * 4, thick = i < 2 ? 0.062 : 0.05, hip = at(a, 0.3, 2.3), knee = at(a, 1.02, 1.46), wrist = at(a, 1.12, 0.2), out = at(a, 1, 0), side = [cos(a), 0, -sin(a)];
    L.push(laid([hip, V.add(V.lerp(hip, knee, 0.5), [0, 0.06, 0]), knee], [thick, thick, thick * 1.05], { paint: i % 3 === 1 ? tarred : line, bone: [[1, 0], [b, 0.1], [b, 0.9], [b + 1, 1.05]] }));
    L.push(laid([knee, V.add(V.lerp(knee, wrist, 0.5), V.mul(out, 0.05)), wrist], [thick * 1.05, thick * 0.9, thick * 0.86], { paint: i % 3 === 1 ? tarred : line, bone: [[b, -0.05], [b + 1, 0.08], [b + 1, 0.92], [b + 2, 1.05]] }));
    L.push(knot(knee, thick * 2.05, { paint: line, bone: b + 1 }), knot(V.lerp(knee, wrist, 0.52), thick * 1.6, { n: 2, paint: tarred, bone: b + 1 }));
    // the hand it made for itself: a palm of coils, and fingers with knots for knuckles
    const big = i < 2 ? 1.25 : 0.95, palm = V.add(at(a, 1.15, 0.1), [0, 0, 0]);
    L.push(ball(palm, [0.075 * big, 0.042 * big, 0.085 * big], { F: [side, [0, 1, 0], out], paint: line, k: 0.02, bone: b + 2 }));
    for (let k = 0; k < 3; k++) L.push(ring(V.add(palm, [0, 0.022 - 0.02 * k, 0]), 0.066 * big - 0.005 * k, 0.019 * big, { F: [side, [0, 1, 0], out], paint: k === 1 ? tarred : line, k: 0.005, bone: b + 2 }));
    for (let f = 0; f < 5; f++) {
      const t = f === 4, sp = t ? -1.55 : (f - 1.5) * 0.36, d = V.add(V.mul(out, cos(sp)), V.mul(side, sin(sp))), l = (t ? 0.15 : [0.2, 0.235, 0.225, 0.18][f]) * big, r = 0.021 * big, p0 = V.mad(palm, d, 0.055 * big), p1 = V.add(V.mad(p0, d, l * 0.45), [0, 0.055 * big, 0]), p2 = V.add(V.mad(p0, d, l * 0.95), [0, -0.055, 0]);
      L.push(laid([p0, p1, p2], [r, r, r * 0.75], { turns: 3.2, n: 13, paint: f & 1 ? line : blue, k: 0.003, bone: [[b + 2, 0], [b + 3, 0.22]] }), knot(p1, r * 1.55, { n: 2, paint: line, bone: b + 3 }), limb(p2, V.add(V.mad(p2, d, 0.045), [0, -0.022, 0]), [[0, r * 0.75, r * 0.75], [1, 0.003, 0.003]], { paint: mix(M.iron, { c: [0.12, 0.1, 0.08] }), k: 0.004, bone: b + 3 }));
    }
    if (i !== 3) L.push(holding(V.lerp(hip, knee, 0.62), V.sub(knee, hip), i + 2, b), holding(V.lerp(knee, wrist, 0.26), V.sub(wrist, knee), i * 3 + 1, b + 1));
  });
  // the crown, where all of it is made fast, and the ring rope round the edge of the net
  for (let k = 0; k < 4; k++) L.push(ring([0, 2.28 + 0.045 * k, 0], 0.3 - 0.055 * k, 0.034, { paint: k & 1 ? tarred : line, k: 0.008, bone: 1 }));
  L.push(ball([0, 2.35, 0], [0.24, 0.1, 0.24], { paint: line, k: 0.03, bone: 1, bump: (x, y, z) => 0.012 * sin(Math.atan2(x, z) * 13 + y * 60), amp: 0.014 }), knot([0, 2.47, 0], 0.09, { bone: 1 }));
  return make(new Group(L, { k: 0.004 }), { h: 0.0105, tris: 12500, tris2: 2100, name: 'gleaner, ropes', touch: v => {
    const k = 1 + (v.edge > 0 ? 0.5 : 0.7) * v.edge;
    v.c = wet(v.c.map(q => q * k), v.p[1], noise(v.p[0] * 6, v.p[1] * 6, v.p[2] * 6));
  } });
}
// what hangs in the middle: everything they tied on to keep it afloat, and what is asleep inside
function heart() {
  const c = [0, 1.62, 0.03], L = [ball(c, [0.24, 0.31, 0.22], { bone: 2, paint: { c: [0.13, 0.115, 0.09], rough: 0.6, soft: 0.3, lay: LAY.kelp, scl: 5, tone: stain(0.7, 7, 3) }, bump: (x, y, z) => 0.02 * noise(x * 9, y * 9, z * 9), amp: 0.022 }), laid([[0, 2.3, 0], [0.02, 2.1, 0.02], [0, 1.88, 0.03]], 0.05, { bone: [[1, 0], [2, 0.6]], paint: line }), knot([0, 1.93, 0.03], 0.085, { bone: 2 })];
  const F = 15;
  for (let i = 0; i < F; i++) {
    const y = 1 - (2 * (i + 0.5)) / F, a = i * 2.39996, r = Math.sqrt(1 - y * y), n = [sin(a) * r, y, cos(a) * r], p = [c[0] + n[0] * 0.235, c[1] + n[1] * 0.3, c[2] + n[2] * 0.215], R = 0.062 + 0.04 * hash(i, 2, 1);
    if (i % 4 === 3) L.push(drum(p, 0.055, 0.03, 0.008, { to: V.norm([n[2], 0.5, -n[0]]), bone: 2, k: 0.004, paint: { c: [0.32, 0.17, 0.08], rough: 0.85, lay: LAY.wood, scl: 7, tone: stain(0.6, 15, i) } }));
    else {
      L.push(ball(p, R, { bone: 2, k: 0.002, paint: glass([[0.05, 0.16, 0.12], [0.16, 0.09, 0.03], [0.05, 0.1, 0.16]][i % 3]) }));
      const T = frame(n, [0, 1, 0]);
      for (const t of [T[0], T[2]]) L.push(ring(p, R + 0.002, 0.0055, { to: t, bone: 2, k: 0.002, paint: tarred }));
    }
  }
  // round and round it, and the hands that did not let go
  for (let k = 0; k < 6; k++) {
    const n = V.norm([sin(k * 1.9), 0.35 * cos(k * 2.6), cos(k * 1.3)]);
    L.push(ring(c, 0.285, 0.013, { to: n, bone: 2, k: 0.005, paint: k & 1 ? line : blue }));
  }
  [[0.2, 0.55], [2.4, 0.1], [4.2, 0.35], [5.4, -0.35], [1.2, -0.3], [3.3, -0.45]].forEach(([a, y], i) => {
    const r = Math.sqrt(1 - y * y), n = [sin(a) * r, y, cos(a) * r];
    L.push(holding(V.add(c, [n[0] * 0.285, n[1] * 0.3, n[2] * 0.285]), V.cross(n, [0.3, 1, 0.1]), i * 5 + 2, 2));
  });
  // a child's shoe, a spoon, a house key, a bell
  L.push(put([limb([0, 0, 0], [0, 0, 0.09], [[0, 0.024, 0.028], [0.6, 0.027, 0.022], [1, 0.022, 0.016]], { bone: 2, paint: mix(M.leather, { c: [0.2, 0.045, 0.03] }) }), lathe([0, 0.012, 0.0], [[0.024, 0], [0.026, 0.04]], 0.004, { bone: 2, paint: mix(M.leather, { c: [0.2, 0.045, 0.03] }), k: 0.01 })], [0.17, 1.27, 0.16], frame([0.2, 0.6, -0.7])));
  L.push(bar([-0.15, 1.33, 0.17], [-0.16, 1.22, 0.18], 0.005, 0.004, { bone: 2, paint: M.brass }), ball([-0.162, 1.2, 0.182], [0.02, 0.028, 0.008], { bone: 2, paint: M.brass }));
  L.push(lathe([0.03, 1.2, -0.13], [[0.05, 0], [0.036, 0.03], [0.03, 0.06], [0.006, 0.08]], 0.005, { bone: 2, paint: M.brass }), ball([0.03, 1.205, -0.13], 0.014, { bone: 2, paint: M.iron }));
  return make(new Group(L, { k: 0.004 }), { h: 0.0082, tris: 7500, tris2: 1000, name: 'gleaner, heart', touch: v => {
    const k = 1 + (v.edge > 0 ? 0.4 : 0.65) * v.edge;
    if (v.glow < 0.3) v.c = v.c.map(q => q * k);
  } });
}
// the net itself. Between the ropes it sags; past them it hangs in rags
function net() {
  const N = 72, gap = a => {
    let i = 0, d = 9;
    ANG.forEach((q, k) => {
      const e = abs(Math.atan2(sin(a - q), cos(a - q)));
      if (e < d) (d = e), (i = k);
    });
    return [i, d];
  };
  const order = ANG.map((a, i) => [(a + TAU) % TAU, i]).sort((a, b) => a[0] - b[0]);
  const between = a => {
    a = ((a % TAU) + TAU) % TAU;
    let k = order.findIndex(q => q[0] > a);
    if (k < 0) k = 0;
    const [a1, i1] = order[k], [a0, i0] = order[(k + 5) % 6], w = (a1 - a0 + TAU) % TAU;
    return [i0, i1, ((a - a0 + TAU) % TAU) / w];
  };
  const f = (u, v) => {
    const a = u * TAU, [, , t] = between(a), s = sin(PI * clamp(t)), up = v < 0.62 ? v / 0.62 : 1, down = max(0, v - 0.62) / 0.38, r = lerp(0.18, 0.98 - 0.2 * s, up), y = lerp(2.4, 1.62, up ** 1.35) - 0.12 * s * up;
    const len = 0.36 + 0.3 * abs(noise(a * 1.7, 3, 1)) + 0.12 * sin(a * 11);
    return [sin(a) * (r + 0.05 * sin(down * 5 + a * 6) * down), y - down * max(0.1, len), cos(a) * (r + 0.05 * sin(down * 5 + a * 6) * down)];
  };
  return sheet(N, 14, f, (u, v, s) => {
    const a = u * TAU, p = f(u, v), [i0, i1, t] = between(a), up = min(1, v / 0.62), k = 0.6 + 0.7 * fbm(p[0] * 5, p[1] * 5, p[2] * 5, 3, 7), w = smooth(0.15, 0.95, up), e = smooth(0, 1, t), g = smooth(0.55, 0.72, fbm(p[0] * 3, p[1] * 3, p[2] * 3, 3, 19)) * 0.6;
    const c = [0.23 * k, 0.17 * k, 0.1 * k];
    return { c: [lerp(c[0], 0.05, g), lerp(c[1], 0.09, g), lerp(c[2], 0.04, g)], rough: 0.8, lay: LAY.net, scl: 3.6, ao: s ? 0.45 : 0.9, soft: 0.25, bones: [[1, 1 - w], [3 + i0 * 4, w * (1 - e)], [3 + i1 * 4, w * e]].filter(b => b[1] > 0.001) };
  }, 0.004);
}
// ends that trail: line, cork, weed and a little lead
function ends() {
  const L = [];
  TAILS.forEach((a, i) => {
    const b = 27 + i * 3, p = k => at(a, 0.86 + 0.02 * k, 1.98 - 0.3 * k), B = [[b, 0], [b + 1, 0.4], [b + 2, 0.8]];
    L.push(rope([p(0), p(1), p(2), at(a, 0.92, 1.12)], [0.014, 0.013, 0.012, 0.01], { paint: i & 1 ? tarred : line, bone: B, n: 14 }));
    L.push(drum(p(1.15), 0.045, 0.026, 0.007, { to: V.norm([0.2, 1, 0.1]), bone: b + 1, paint: { c: [0.32, 0.17, 0.08], rough: 0.85, lay: LAY.wood, scl: 7 } }), ball(at(a, 0.92, 1.1), [0.03, 0.045, 0.03], { bone: b + 2, paint: mix(M.iron, { c: [0.13, 0.135, 0.15] }) }));
    if (i & 1) L.push(ball(p(2), 0.05, { bone: b + 2, paint: glass([0.05, 0.16, 0.12]) }), ring(p(2), 0.051, 0.005, { bone: b + 2, paint: tarred }), ring(p(2), 0.051, 0.005, { to: [1, 0, 0], bone: b + 2, paint: tarred }));
  });
  return make(new Group(L, { k: 0.004 }), { h: 0.009, tris: 1700, tris2: 300, name: 'gleaner, ends' });
}
export default () => ({ gleaner: join(ropes(), heart(), net(), ends()), gleanerRig: bones });
