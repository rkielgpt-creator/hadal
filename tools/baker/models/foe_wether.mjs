// The Wether. It went in front, with the bell on, and four hundred went after it, on the night of the fog, over the edge. It has looked where it puts its feet ever since.
import { Group, cut } from '../sdf.mjs';
import { join, make, sheet } from '../mesh.mjs';
import { wrap } from '../atlas.mjs';
import { LAY, M, TAU, V, ball, bar, box, clamp, curve, fbm, hash, lathe, lerp, limb, mix, noise, ring, rope, smooth } from './_parts.mjs';
import * as Mt from '../matter.mjs';
import { B, FORE, HIND, LEGS, TUFT, TUFTS, bones, lockAt, side } from './wether/_rig.mjs';
const { sin, cos, abs, max, min, PI, atan2, hypot, exp } = Math, DR = +process.env.DRAFT || 1, SIDES = [1, -1];

export { bones };
const X = [1, 0, 0];
export default () => {
  const L = [], horn = { c: [0.62, 0.58, 0.5], rough: 0.34, lay: LAY.nacre, scl: 5, soft: 0.3, look: (t, x, y, z) => { const p = t.p, n = fbm(p[0] * 16, p[1] * 16, p[2] * 16, 3, 7), g = clamp(0.5 - t.form * 1.6); t.c = [0.64, 0.6, 0.52].map((v, i) => v * (0.74 + 0.42 * n) * lerp(1, [0.5, 0.42, 0.36][i], g)); t.rough = 0.3 + 0.25 * n; } };
  // wool that has been out in all of it: pale where it stands up, yellow at the roots, weed and shell caught in it below. And on its rump somebody’s red mark
  const curls = (x, y, z) => { const a = noise(x * 21, y * 21, z * 21, 11), b = noise(x * 21 + 40, y * 21, z * 21, 12); return abs(sin((a + b * 0.7) * 8.5)); };
  const pale = [0.8, 0.78, 0.72], wool = { c: pale, rough: 0.95, lay: 24, scl: 6, soft: 0.6, fine: (x, y, z) => 0.0062 * curls(x, y, z) + 0.002 * noise(x * 70, y * 70, z * 70, 13),
    look: (t, x, y, z) => {
      const p = t.p, n = fbm(p[0] * 5, p[1] * 5, p[2] * 5, 4, 8), low = smooth(2.36, 2.02, p[1]), hollow = 0.6 * (1 - curls(x, y, z)) ** 2, mark = p[0] > 0 ? smooth(0.17, 0.1, hypot((p[1] - 2.52) * 1.1, p[2] + 0.42) + 0.05 * noise(p[1] * 17, p[2] * 17, 3, 3)) : 0;
      let c = pale.map((v, i) => v * (0.78 + 0.4 * n) * lerp(1, [0.7, 0.63, 0.5][i], low) * lerp(1, [0.7, 0.62, 0.5][i], hollow));
      c = V.lerp(c, [0.5, 0.07, 0.045], 0.8 * mark * (0.7 + 0.5 * noise(p[0] * 40, p[1] * 40, p[2] * 40, 2)));
      const w = smooth(0.52, 0.66, fbm(p[0] * 9, p[1] * 4, p[2] * 9, 3, 19)) * low;
      t.c = V.lerp(c, [0.09, 0.12, 0.05], 0.75 * w);
      t.rough = 0.95;
      t.metal = 0;
    } };
  // short black hair, such as they have on their faces and their legs
  const black = { c: [0.045, 0.04, 0.04], rough: 0.62, lay: 25, scl: 7, soft: 0.2, look: (t) => { const p = t.p, n = fbm(p[0] * 14, p[1] * 7, p[2] * 14, 3, 5), s = smooth(0.55, 0.75, fbm(p[0] * 6, p[1] * 3, p[2] * 6, 3, 33)) * smooth(1.3, 0.2, p[1]); t.c = V.lerp([0.05, 0.043, 0.042].map(v => v * (0.6 + 0.9 * n)), [0.34, 0.33, 0.29], 0.55 * s); t.rough = lerp(0.6, 0.9, s); } };
  const hoof = { c: [0.12, 0.1, 0.085], rough: 0.35, lay: LAY.bone, scl: 7 }, brass = Mt.brass({ c: [0.62, 0.44, 0.19] }), strap = Mt.leather({ kind: 'belt', salt: 0.5 }), cord = Mt.hemp({ r: 0.008, tar: 0.4, salt: 0.5 });
  const curl = (x, y, z) => 0.016 * noise(x * 8, y * 8, z * 8, 14);
  // ───── what is under the wool, and the wool
  L.push(limb([0, 2.27, -0.62], [0, 2.31, 0.5], [[0, 0.13, 0.17], [0.25, 0.225, 0.25], [0.62, 0.25, 0.28], [1, 0.18, 0.24]], { side: X, paint: wool, k: 0.05, bone: [[1, 0.2], [2, 0.5], [3, 0.82]], bump: curl, amp: 0.034 }));
  L.push(limb([0, 2.44, -0.6], [0, 2.47, 0.44], [[0, 0.15, 0.15], [0.3, 0.275, 0.21], [0.7, 0.28, 0.215], [1, 0.19, 0.18]], { side: X, paint: wool, k: 0.1, bone: [[1, 0.2], [2, 0.5], [3, 0.85]], bump: curl, amp: 0.034 }));
  L.push(limb([0, 2.36, 0.42], B.neck2, [[0, 0.2, 0.21], [0.4, 0.14, 0.15], [1, 0.082, 0.09]], { side: X, paint: wool, k: 0.06, bone: [[3, 0.05], [4, 0.4], [5, 1.05]], bump: curl, amp: 0.034 }));
  L.push(limb(B.neck2, V.add(B.head, [0, 0.02, -0.06]), [[0, 0.082, 0.088], [1, 0.078, 0.084]], { paint: wool, k: 0.04, bone: [[5, 0.1], [6, 0.9]], bump: curl, amp: 0.03 }));
  // tail
  L.push(limb(B.tail, [0, 2.18, -0.86], [[0, 0.06, 0.05], [0.6, 0.055, 0.045], [1, 0.03, 0.025]], { paint: wool, k: 0.03, bone: 10, bump: curl, amp: 0.03 }));
  // ───── legs, a good deal longer than they were
  for (const [F, b0, back] of [[FORE, LEGS, 0], [HIND, LEGS + 8, 1]]) for (const [i, s] of SIDES.entries()) {
    const b = b0 + i * 4, P = F.map(p => side(p, s)), up = back ? [0.15, 0.17] : [0.115, 0.15];
    L.push(limb(P[0], P[1], [[0, up[0], up[1]], [0.5, up[0] * 0.8, up[1] * 0.82], [1, 0.072, 0.082]], { side: X, paint: wool, k: 0.06, bone: [[back ? 1 : 3, -0.1], [b, 0.25], [b, 0.9], [b + 1, 1.15]], bump: curl, amp: 0.034 }));
    L.push(limb(V.lerp(P[0], P[1], 0.72), P[2], [[0, 0.06, 0.074], [0.4, 0.04, 0.05], [0.85, 0.027, 0.032], [1, 0.033, 0.039]], { side: X, paint: black, k: 0.025, bone: [[b, 0.1], [b + 1, 0.4], [b + 1, 0.9], [b + 2, 1.08]] }));
    L.push(ball(P[2], back ? [0.036, 0.05, 0.052] : [0.041, 0.05, 0.043], { paint: black, k: 0.02, bone: [[b + 1, 0], [b + 2, 1]].slice(1) }));
    if (back) L.push(ball(V.add(P[2], [0, 0.045, -0.045]), [0.022, 0.035, 0.026], { paint: black, k: 0.02, bone: b + 2 }));
    L.push(limb(P[2], P[3], [[0, 0.031, 0.036], [0.22, 0.0205, 0.024], [0.82, 0.019, 0.0215], [1, 0.03, 0.033]], { side: X, paint: black, k: 0.015, bone: b + 2 }));
    // a tendon down the back of it
    L.push(rope([V.add(P[2], [0, -0.03, -0.034]), V.add(V.lerp(P[2], P[3], 0.5), [0, 0, -0.03]), V.add(P[3], [0, 0.02, -0.03])], 0.0095, { n: 12, paint: black, k: 0.012, bone: b + 2 }));
    L.push(ball(P[3], [0.034, 0.036, 0.039], { paint: black, k: 0.018, bone: b + 3 }));
    const h0 = V.lerp(P[3], P[4], 0.62);
    L.push(limb(P[3], V.add(h0, [0, 0.0, 0]), [[0, 0.03, 0.034], [1, 0.034, 0.038]], { side: X, paint: black, k: 0.014, bone: b + 3 }));
    for (const t of SIDES) {
      L.push(limb(V.add(h0, [t * 0.017, 0.012, 0.0]), V.add(P[4], [t * 0.023, 0.03, 0.028]), [[0, 0.023, 0.036], [0.7, 0.026, 0.042], [1, 0.021, 0.03]], { side: X, paint: hoof, k: 0.006, bone: b + 3 }));
      L.push(ball(V.add(P[3], [t * 0.018, -0.035, -0.036]), [0.011, 0.016, 0.012], { paint: hoof, k: 0.004, bone: b + 3 }));
    }
  }
  // ───── its head
  const H = B.head, f = V.norm([0, -0.5, 1]), nose = V.mad(V.add(H, [0, -0.02, 0.03]), f, 0.35), dn = V.norm(V.cross(X, f));
  L.push(ball(V.add(H, [0, 0.0, 0.0]), [0.092, 0.1, 0.108], { paint: black, k: 0.03, bone: 6 }));
  L.push(limb(V.add(H, [0, -0.012, 0.03]), nose, [[0, 0.078, 0.09], [0.4, 0.062, 0.073], [0.8, 0.045, 0.052], [1, 0.038, 0.04]], { side: X, paint: black, k: 0.03, bone: 6 }));
  L.push(ball(V.mad(nose, f, 0.012), [0.036, 0.034, 0.03], { paint: black, k: 0.02, bone: 6 }));
  // the straight ridge of its nose, its cheeks, its lids
  L.push(limb(V.add(H, [0, 0.045, 0.075]), V.add(nose, [0, 0.026, -0.03]), [[0, 0.03, 0.02], [0.5, 0.026, 0.018], [1, 0.02, 0.013]], { side: X, paint: black, k: 0.022, bone: 6 }));
  L.push(limb(V.add(H, [0, -0.075, 0.03]), V.add(nose, [0, -0.044, -0.035]), [[0, 0.046, 0.034], [0.6, 0.032, 0.024], [1, 0.023, 0.018]], { side: X, paint: black, k: 0.014, bone: 11 }));
  for (const s of SIDES) {
    const e = V.add(H, [s * 0.087, 0.014, 0.094]);
    L.push(ball(V.add(e, [-s * 0.012, 0.018, 0.002]), [0.024, 0.017, 0.036], { paint: black, k: 0.012, bone: 6 }), ball(V.add(e, [-s * 0.012, -0.02, 0.004]), [0.02, 0.012, 0.03], { paint: black, k: 0.012, bone: 6 }));
    L.push(cut(ball(V.add(nose, [s * 0.02, 0.008, 0.034]), [0.007, 0.011, 0.012], { k: 0.005 })));
    // an eye like a lamp with a slot in it
    L.push(ball(V.add(e, [s * -0.003, 0, 0]), [0.022, 0.024, 0.03], { paint: { c: [1, 0.62, 0.2], rough: 0.12, glow: 1.6, lay: LAY.glass, scl: 4 }, k: 0.001, bone: 6 }));
    L.push(box(V.add(e, [s * 0.018, 0, 0.0]), [0.0035, 0.0056, 0.0205], 0.002, { paint: { c: [0.01, 0.008, 0.007], rough: 0.2, lay: LAY.glass, scl: 4 }, k: 0.0005, bone: 6 }));
    // ears, held out and a little down
    const a = V.add(H, [s * 0.075, 0.045, -0.03]), z = V.add(H, [s * 0.265, -0.045, -0.06]);
    L.push(limb(a, z, [[0, 0.022, 0.018], [0.35, 0.044, 0.014], [0.7, 0.036, 0.01], [1, 0.009, 0.006]], { side: [0, 0.35, 1], paint: black, k: 0.012, bone: s > 0 ? 7 : 8 }));
    // horns: it has taken the ones that lie in the cliff
    const N = 64, turns = 1.62, C0 = V.add(H, [s * 0.098, -0.03, -0.1]), Q = [], R_ = t => lerp(0.049, 0.012, t ** 0.8);
    for (let i = 0; i <= N; i++) { const t = i / N, q = -0.55 - t * turns * TAU, r = 0.15 * exp(-t * 1.12) + 0.012; Q.push([C0[0] + s * (0.012 + 0.125 * t ** 0.9), C0[1] + 0.052 - r * sin(q) * -1 * 1.0, C0[2] - r * cos(q) * 1.0 + 0.0]); }
    L.push(rope(Q, R_, { n: 80, paint: horn, k: 0.006, bone: 6, bump: (x, y, z) => { const a_ = atan2(y - C0[1] - 0.052, z - C0[2]), r = hypot(y - C0[1] - 0.052, z - C0[2]); return 0.0042 * sin(a_ * 26 + r * 60); }, amp: 0.0055 }));
  }
  // a lock of it falls over its forehead
  for (let i = 0; i < 7; i++) { const a = (i / 6 - 0.5) * 1.5; L.push(rope([V.add(H, [sin(a) * 0.05, 0.085, -0.02]), V.add(H, [sin(a) * 0.06, 0.1, 0.045]), V.add(H, [sin(a) * 0.055, 0.045 - 0.02 * hash(i, 2, 2), 0.098])], t => 0.026 - 0.016 * t, { n: 9, paint: wool, k: 0.012, bone: 6, bump: curl, amp: 0.03 })); }
  // ───── a collar, and a bell off a ship
  L.push(ring(V.add(B.bell, [0, 0.13, -0.17]), 0.185, 0.026, { to: V.norm([0, 0.75, 0.62]), paint: strap, k: 0.006, bone: 4 }));
  L.push(ring(V.add(B.bell, [0, 0.03, 0.01]), 0.03, 0.0085, { to: X, paint: brass, k: 0.003, bone: 4 }));
  const at = V.add(B.bell, [0, -0.02, 0.012]);
  L.push(lathe(at, [[0.012, 0.0], [0.03, -0.006], [0.056, -0.03], [0.064, -0.07], [0.073, -0.125], [0.095, -0.175], [0.1, -0.186]], 0.0085, { paint: brass, bone: 9, k: 0.003 }));
  for (const y of [-0.05, -0.06, -0.16]) L.push(ring(V.add(at, [0, y, 0]), y < -0.1 ? 0.0905 : 0.0665, 0.0036, { paint: brass, bone: 9, k: 0.002 }));
  L.push(bar(V.add(at, [0, -0.02, 0]), V.add(at, [0, -0.17, 0]), 0.0065, 0.008, { paint: Mt.iron({ rust: 0.6 }), bone: 9 }), ball(V.add(at, [0, -0.18, 0]), 0.022, { paint: Mt.iron({ rust: 0.6 }), bone: 9 }));
  // things that were caught on the way: a ribbon, a net cork, shells
  L.push(rope([[0.26, 2.42, 0.2], [0.33, 2.3, 0.18], [0.3, 2.14, 0.22], [0.34, 2.0, 0.2]], t => 0.011 - 0.004 * t, { n: 16, paint: { c: [0.13, 0.2, 0.42], rough: 0.8, lay: LAY.cloth, scl: 8 }, k: 0.004, bone: 2 }));
  const hide = new Group(L, { k: 0.02 });
  for (let i = 0, n = 0; i < 160 && n < 26; i++) {
    const h = k => hash(i, k, 47), a = 0.4 + 2.3 * h(1), s = h(2) < 0.5 ? 1 : -1, c = [0, 2.3, lerp(-0.5, 0.42, h(3))], o = V.norm([s * sin(a), -abs(cos(a)) * 0.9, 0.2 * (h(4) - 0.5)]);
    let q = 0.6;
    for (let j = 0, d; j < 50 && (d = hide.d(...V.mad(c, o, q))) > 0.001 && q > 0; j++) q -= max(0.0012, d * 0.7);
    if (q < 0.1) continue;
    n++;
    const p = V.mad(c, o, q), r = 0.009 + 0.012 * h(6);
    L.push(ring(V.mad(p, o, r * 0.3), r * 0.62, r * 0.42, { to: o, k: 0.002, paint: M.barnacle, bone: c[2] > 0.2 ? 3 : c[2] > -0.2 ? 2 : 1 }));
  }
  const body = make(new Group(L.flat(9), { k: 0.004 }), { h: 0.0068 * DR, tris: 12500 / DR, tris2: 2200, edge: DR > 1 ? 0 : 0.13, hue: DR > 1 ? 1 : 0, name: 'wether' });
  // ───── the wool that goes up, lock by lock, and what has settled in it: a light for each of them, or that is what people say
  const W = [], Lm = [];
  TUFTS.forEach((t, i) => {
    const b = TUFT + i * 3, J = k => (k <= 2 ? lockAt(t, k) : V.add(lockAt(t, 2), V.mul(V.sub(lockAt(t, 2), lockAt(t, 1.6)), (k - 2) / 0.4))), on = [[b, 0.1], [b + 1, 0.48], [b + 2, 0.84]];
    W.push(ball(V.add(J(0), [0, -0.03, 0]), [0.15, 0.12, 0.15], { paint: wool, k: 0.05, bone: b, bump: curl, amp: 0.034 }));
    for (let j = 0; j < 8; j++) {
      const h = k => hash(i, j, k + 5), a = j * 2.4 + i, r = 0.04 + 0.09 * h(1), l = (j ? 1.1 + 1.15 * h(2) : 2.7), w = (j ? 0.034 : 0.046) + 0.014 * h(3), ph = h(4) * 6, p = q => { const u = q * l, c = J(max(0, u)); return V.add(c, [cos(a) * r * (0.75 + 0.55 * u) + 0.06 * u * sin(u * 2.6 + ph), u < 0 ? u * 0.3 : 0.02 * sin(u * 5 + a), sin(a) * r * (0.75 + 0.55 * u) + 0.06 * u * cos(u * 2.3 + ph)]); };
      const E = V.sub(p(1), p(0.9));
      W.push(rope([p(-0.12), p(0.18), p(0.36), p(0.54), p(0.72), p(0.88), p(1), V.add(p(1), [E[2] * 1.1, E[1] * 0.5, -E[0] * 1.1]), V.add(p(1), [E[2] * 1.5, -0.012, -E[0] * 0.4])], q => w * (1 - 0.9 * q ** 1.15) + 0.004, { n: 22, paint: wool, k: 0.012, bone: on, }));
    }
    // two lights to each, on a thread, a little above it all
    for (let j = 0; j < 2; j++) {
      const a = i * 1.9 + j * 2.7, from = J(j ? 2.4 : 1.7), c = V.add(from, [cos(a) * (0.09 + 0.06 * j), j ? 0.4 + 0.12 * hash(i, 3, 3) : 0.3, sin(a) * (0.09 + 0.06 * j) - 0.05]), r = 0.03 + 0.01 * hash(i, j, 77), bn = b + 2;
      const at = [from, V.add(V.lerp(from, c, 0.5), [0.03 * sin(a * 3), 0.01, 0.03]), V.add(c, [0, -r * 1.1, 0])], th = curve(at, 6), one = f => ({ ...f, bones: [[bn, 1]] });
      Lm.push(sheet(3, 6, (u, v) => { const k = min(5, Math.floor(v * 6)), q = V.lerp(th[k], th[k + 1], v * 6 - k), w = 0.0052; return [q[0] + cos(u * TAU) * w, q[1], q[2] - sin(u * TAU) * w]; }, () => one({ c: [0.5, 0.48, 0.42], rough: 0.95, lay: 14, scl: 9 })));
      Lm.push(sheet(8, 5, (u, v) => { const q = (v - 0.5) * PI * 0.998, w = r * cos(q); return [c[0] + cos(u * TAU) * w, c[1] - r * 1.15 * sin(q), c[2] + sin(u * TAU) * w]; }, (u, v) => one({ c: [1, 0.76, 0.4], rough: 0.2, glow: 1.5 - 0.7 * abs(v - 0.5), soft: 0.8, lay: LAY.wax, scl: 6 })));
      Lm.push(sheet(6, 1, (u, v) => { const w = r * lerp(0.62, 0.12, v); return [c[0] + cos(u * TAU) * w, c[1] - r * lerp(0.86, 1.36, v), c[2] + sin(u * TAU) * w]; }, () => one({ c: [0.3, 0.22, 0.12], rough: 0.5, metal: 0.7, lay: 4, scl: 6 })));
    }
  });
  const fleece = make(new Group(W.flat(9), { k: 0.004 }), { h: 0.0062 * DR, tris: 9500 / DR, tris2: 1700, edge: DR > 1 ? 0 : 0.14, hue: DR > 1 ? 1 : 0, name: 'fleece' });
  // ───── one of the four hundred, as much of it as is left
  const g = { c: [0.75, 0.78, 0.8], rough: 1, lay: 27, scl: 5, soft: 0.8 }, dk = { c: [0.16, 0.18, 0.2], rough: 1, lay: 25, scl: 5 }, G = [limb([0, 0.62, -0.3], [0, 0.64, 0.24], [[0, 0.16, 0.18], [0.5, 0.21, 0.22], [1, 0.16, 0.19]], { side: X, paint: g, k: 0.05, bump: curl, amp: 0.03 }), limb([0, 0.7, 0.26], [0, 0.88, 0.42], [[0, 0.12, 0.12], [1, 0.07, 0.08]], { paint: g, k: 0.04 }), limb([0, 0.9, 0.4], [0, 0.78, 0.62], [[0, 0.065, 0.07], [1, 0.032, 0.036]], { paint: dk, k: 0.02 })];
  for (const s of SIDES) { G.push(limb([s * 0.06, 0.9, 0.4], [s * 0.17, 0.86, 0.38], [[0, 0.02, 0.012], [0.5, 0.03, 0.01], [1, 0.008, 0.006]], { side: [0, 0.3, 1], paint: dk, k: 0.01 }), ball([s * 0.047, 0.895, 0.47], 0.014, { paint: { c: [1, 0.75, 0.4], glow: 2, rough: 0.3, lay: LAY.glass, scl: 4 }, k: 0.001 })); for (const [z, q] of [[0.18, -0.1], [-0.24, 0.12]]) G.push(limb([s * 0.1, 0.5, z], [s * 0.1, 0.02, z + q], [[0, 0.05, 0.055], [0.5, 0.025, 0.028], [1, 0.026, 0.03]], { paint: dk, k: 0.02 })); }
  const wetherLamb = make(new Group(G, { k: 0.03 }), { h: 0.013 * DR, tris: 520, tris2: 180, hue: 1, name: 'lamb' });
  if (DR > 1 || process.env.PLAIN) return { wether: join(body, fleece, ...Lm), wetherLamb, wetherRig: bones };
  return { ...wrap({ wether: join(body, fleece, ...Lm) }, { name: 'wetherMap', size: 1024, fine: p => (p[1] > 2.9 && p[2] > 0.75 ? 2 : 1) }), wetherLamb, wetherRig: bones };
};
void bar; void box; void mix; void curve; void LAY; void min;
