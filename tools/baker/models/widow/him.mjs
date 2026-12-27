// Her husband, for whom she keeps the lamp. He came home the first winter, up the drain and in at the back door, and she was at the window looking the other way. He has
// taken hold of her as the male of an anglerfish does, with his mouth, and she has grown over his face. What he still has is a rower's back, and arms, and he uses them to
// carry her to whoever is coming. She talks of him in the past
import { AXES, Group, HELBOW, HHANDS, HSHOULDER, HWRIST, LAY, N, STAND, TAIL, TAU, V, abs, ball, box, clamp, cos, field, frame, hypot, knuckles, lathe, leather, lerp, limb, max, min, mixIn, nail, noise, only, ring, rope, sin, skin, smooth, wool } from './_rig.mjs';
import { make, join } from '../../mesh.mjs';
import { arm, foot, head, neck, torso } from '../../anatomy.mjs';
import { hang, strands } from '../../drape.mjs';
import { land } from '../../sdf.mjs';
import { brass } from '../../matter.mjs';
import { GUM } from './_maw.mjs';
import { hull } from './trunk.mjs';

const flat = L => L.flat(9).flatMap(g => (g.list ? flat(g.list) : [g]));
const PALE = skin({ tone: [0.47, 0.41, 0.36], dead: 0.6, wet: 0.7, blue: 0.4, red: 0.25, veins: 0.8, wrinkles: 0.5, pruned: 1, seed: 11 });
const DOWN = V.norm([0, -0.26, -0.35]), BACK = V.norm([0, 0.35, -0.26]), O = [0, 0.84, -0.6]; // along his spine, and out of it
const along = p => V.dot(V.sub(p, O), DOWN), SPINE = t => V.mad(O, DOWN, t);
const body = () => torso({ pelvis: [0, 0.5, -1.03], waist: [0, 0.6, -0.9], chest: [0, 0.705, -0.755], neck: [0, 0.83, -0.61], shoulders: [HSHOULDER(1), HSHOULDER(-1)], hips: [[0.085, 0.47, -1.06], [-0.085, 0.47, -1.06]], front: V.mul(BACK, -1), bones: { pelvis: N.hips, waist: N.his, chest: N.his, clavicles: [N.his, N.his] }, muscle: 0.6, gaunt: 0.35, skin: PALE, seed: 5 });
const upper = s => limb(V.mad(HSHOULDER(s), V.norm(V.sub(HELBOW(s), HSHOULDER(s))), -0.03), V.lerp(HSHOULDER(s), HELBOW(s), 0.7), [[0, 0.07, 0.07], [0.3, 0.073, 0.074], [0.7, 0.062, 0.063], [1, 0.058, 0.058]], { paint: SHIRT, bone: [[N.his, 0], [N[s > 0 ? 'armhL' : 'armhR'], 0.3]], k: 0.02, bump: folds(s), amp: 0.012 });
// blue stripes on white, and it was a good shirt. There is as much of him in it now as cotton
const STRIPE = [0.17, 0.2, 0.3], stripe = u => smooth(0.17, 0.12, abs((((u / 0.031) % 1) + 1) % 1 - 0.5));
const folds = s => { const S = HSHOULDER(s), d = V.norm(V.sub(HELBOW(s), S)), F = frame(d, [0, 0, 1]); return (x, y, z) => { const q = V.sub([x, y, z], S), h = V.dot(q, d), a = Math.atan2(V.dot(q, F[2]), V.dot(q, F[0])), n = noise(h * 8, cos(a), sin(a) + s * 4, 3); return 0.0105 * (1 - abs(sin(h * 17 + 1.2 * sin(a) + 2.2 * n))) ** 2 * smooth(0.0, 0.12, h) * smooth(-0.3, 0.3, noise(h * 6, cos(a), sin(a) + s, 9)) + 0.005 * (1 - abs(sin(h * 31 - 1.9 * cos(a) + 3 * n))) ** 2 * smooth(-0.1, 0.4, noise(h * 9, cos(a) + 4, sin(a), 8)) - 0.0015 + 0.0016 * noise(x * 40, y * 40, z * 40, 5); }; };
const SHIRT = {
  c: [0.47, 0.455, 0.42], rough: 0.5, soft: 0.35, lay: LAY.cloth, scl: 17,
  look(t, x, y, z) {
    const s = x > 0 ? 1 : -1, S = HSHOULDER(s), d = V.norm(V.sub(HELBOW(s), S)), F = frame(d, [0, 0, 1]), q = V.sub([x, y, z], S), a = Math.atan2(V.dot(q, F[2]), V.dot(q, F[0])), n = noise(x * 14, y * 14, z * 14, 5);
    mixIn(t, STRIPE, stripe(a * 0.064) * 0.62);
    mixIn(t, [0.27, 0.235, 0.17], 0.45 * smooth(0, 0.5, n));
    mixIn(t, [0.12, 0.115, 0.11], clamp(-t.form * 0.9 + (1 - (t.ao === undefined ? 1 : t.ao)) * 0.7) * 0.75, 0.35);
  },
};
// ───── the shirt on his back: a real one, soaked, so that the bones of him stand out through it, and split down the middle by what has grown there
const WIDE = [[0, 0.15, 0.105], [0.12, 0.2, 0.135], [0.3, 0.185, 0.13], [0.42, 0.165, 0.12], [0.56, 0.18, 0.13], [0.75, 0.17, 0.13]], ROUND = 2.2, SL = 0.74, SW = 0.86, Gs = 0.0105;
const girth = t => { let i = 0; while (i < WIDE.length - 2 && t > WIDE[i + 1][0]) i++; const [a, b] = [WIDE[i], WIDE[i + 1]], k = clamp((t - a[0]) / (b[0] - a[0])); return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; };
const SPLIT = [0.13, 0.4];
const brace = k => {
  // braces, crossed between the shoulder blades and let down to one button
  const y = k.t, x = abs(k.s), at = y < 0.2 ? lerp(0.085, 0.03, y / 0.2) : lerp(0.03, 0.075, clamp((y - 0.2) / 0.34)), d = abs(x - at), w = 0.0165;
  if (d > w || y > 0.55) return { a: 0 };
  const e = smooth(w, w - 0.003, d), rib = 0.5 + 0.5 * cos(d * 2600), end = y > 0.5;
  return { a: e, c: end ? [0.16, 0.1, 0.062] : V.lerp([0.2, 0.085, 0.07], [0.12, 0.05, 0.045], rib * 0.6), rough: end ? 0.5 : 0.75, h: 0.0022 * e + 0.0004 * rib };
};
export const shirt = () => {
  const B = new Group([...flat(body()), ...flat(legs()), upper(1), upper(-1), ...hull()], { k: 0.01 });
  return hang({
    name: 'his shirt', body: B, cloth: 'wetlinen', stuff: { bend: 0.0125, thick: 0.0015, skew: 12, rub: 0.75, cling: 7, set: 0.15 }, cell: 0.0065, fine: Gs, seed: 9, log: false, grow: 0, steps: [500, 700, 2400],
    pieces: [{
      name: 'his shirt', nu: Math.round(SW / Gs / 4), nv: Math.round(SL / Gs / 4), hem: 1, out: 1,
      flat: (u, v) => [(u - 0.5) * SW * lerp(0.82, 1.06, smooth(0, 0.3, v)), v * SL],
      at: (u, v, s, t) => { const a = (u - 0.5) * 2 * ROUND, l = t * 0.94, [w, d] = girth(l); return V.add(V.mad(SPINE(l), BACK, cos(a) * (d + 0.022) + 0.01), [sin(a) * (w + 0.022), 0, 0]); },
      pin: (u, v, s, t) => (t < 0.012 || ((u < 1e-6 || u > 1 - 1e-6) && t < 0.46) ? true : null),
      gone: (u, v, s, t) => {
        const w = 0.007 * noise(s * 34, t * 34, 2, 8) + 0.004 * noise(s * 95, t * 95, 3, 8), k = clamp((t - SPLIT[0]) / (SPLIT[1] - SPLIT[0])), slit = 0.026 * sin(k * Math.PI) ** 0.6 - abs(s + 0.006 * sin(t * 40)) + w * 0.7;
        const hole = 0.074 - hypot((abs(s) - 0.262) * 0.85, t - 0.115); // where his arms go
        return max(k > 0 && k < 1 ? slit : -1, hole, 0.006 + w + 0.02 * noise(s * 11, 3, 1, 8) - (SL - t), 0.03 - hypot(s - 0.15, t - 0.44) + w * 2, 0.022 - hypot(s + 0.11, t - 0.34) + w * 2);
      },
    }],
  });
};
const tails = strands(['L', 'R'].map(q => [0, 1].map(i => [N['shirt' + q + i], BONE('shirt' + q + i)])), { root: N.hips });
function BONE(n) { return at_(N[n]); }
import { bones as B_ } from './_rig.mjs';
function at_(b) { return B_[b].slice(0, 3); }
const worn = p => {
  const t = along(p), k = smooth(0.24, 0.44, t), low = smooth(0.52, 0.62, t) * smooth(0.02, 0.09, abs(p[0])), W = new Map(), add = (b, w) => w > 0 && W.set(b, (W.get(b) || 0) + w);
  add(N.his, 1 - k);
  add(N.hips, k * (1 - low));
  for (const [b, w] of tails(p)) add(b, w * k * low);
  return [...W].sort((a, b) => b[1] - a[1]);
};
// ───── below the belt: two legs in one pair of trousers, and then not two
const SERGE = wool({ c: [0.075, 0.085, 0.115], wet: 0.7, salt: 0.35, dirt: 0.5, seed: 8 });
const wrinkle = (x, y, z) => { const n = noise(x * 9, y * 9, z * 7, 4); return 0.008 * (1 - abs(sin(z * 34 + 2 * n + x * 9))) ** 2 * smooth(-0.2, 0.3, noise(x * 7, y * 7, z * 9, 9)) + 0.003 * noise(x * 34, y * 34, z * 34, 5) - 0.001; };
function legs() {
  const P = [[0, 0.5, -1.0], ...TAIL], b = [N.hips, N.tail0, N.tail1, N.tail2, N.tail3], r = [[0.105, 0.112], [0.086, 0.094], [0.062, 0.07], [0.047, 0.05]], L = [];
  for (const s of [1, -1]) for (let i = 0; i < 3; i++) {
    const w = i => s * [0.082, 0.062, 0.043, 0.035][i], p = V.add(P[i], [w(i), 0, 0]), q = V.add(P[i + 1], [w(i + 1), 0, 0]);
    L.push(limb(p, q, [[0, ...r[i]], [1, ...r[i + 1]]], { paint: SERGE, bone: [[b[i], 0.1], [b[i + 1], 0.95]], k: 0.045, bump: wrinkle, amp: 0.01 }));
  }
  return L;
}
const flesh = GUM({ c: [0.19, 0.078, 0.092] });
// a fin that has come up through his back, where the shirt gave way
const fin = () => {
  const L = [], n = 6;
  const rays = Array.from({ length: n }, (_, i) => { const u = i / (n - 1), t = lerp(SPLIT[0] + 0.02, SPLIT[1] - 0.02, u), l = 0.115 * sin(lerp(0.32, 0.97, u) * Math.PI) ** 0.7 + 0.012, a = V.mad(SPINE(t), BACK, 0.075), d = V.norm(V.add(BACK, V.mul(DOWN, 0.55 + 0.35 * u))); return [a, V.mad(V.mad(a, d, l * 0.6), DOWN, 0.004), V.mad(V.mad(a, d, l + 0.02), DOWN, 0.02)]; });
  const b = i => (i < 3 ? N.his : N.hips), RAY = { c: [0.36, 0.3, 0.25], rough: 0.3, soft: 0.5, lay: LAY.ivory, scl: 9, look(t, x, y, z) { mixIn(t, [0.2, 0.08, 0.085], smooth(0.13, 0.085, V.dot(V.sub([x, y, z], O), BACK)) * 0.8); } };
  rays.forEach((r, i) => L.push(rope(r, [0.0068, 0.0048, 0.0018], { n: 10, paint: RAY, bone: b(i), k: 0.006 })));
  L.push(field([...SPINE(0.27), 0.26], (x, y, z) => {
    const q = V.sub([x, y, z], O), t = V.dot(q, DOWN), h = V.dot(q, BACK) - 0.075, sk = t - 0.72 * h, u = clamp((sk - SPLIT[0] - 0.02) / (SPLIT[1] - SPLIT[0] - 0.04)), l = 0.103 * sin(lerp(0.32, 0.97, u) * Math.PI) ** 0.7, f = ((u * (n - 1)) % 1 + 1) % 1, top = l * (0.86 - 0.3 * sin(f * Math.PI) - 0.1 * noise(u * 9, 1, 2, 3));
    return max(abs(x - 0.002 * sin(t * 70)) - 0.0034, h * 0.8 - top * 0.8, (SPLIT[0] + 0.02 - sk) * 0.7, (sk - SPLIT[1] + 0.02) * 0.7, -0.03 - h);
  }, { paint: { c: [0.3, 0.19, 0.17], rough: 0.25, soft: 0.9, lay: LAY.membrane, scl: 6, look(t, x, y, z) { mixIn(t, [0.15, 0.055, 0.075], smooth(0.1, 0.0, abs(noise(x * 30, y * 34, z * 34, 6))) * 0.7); } }, bone: [[N.his, 0], [N.hips, 0]], k: 0.004 }, (x, y, z) => smooth(0.2, 0.36, along([x, y, z]))));
  return L;
};
// ink, on his left forearm: a swallow. A sailor has it done so that he will come home
const swallow = (u, v) => { const a = abs(u); return max(smooth(1, 0.8, hypot(u / 0.17, (v - 0.08) / 0.5)), a < 1 ? smooth(0.05, 0.0, abs(v - 0.34 + 0.95 * (a - 0.35) ** 2 - 0.12 * a) - 0.17 * (1 - a) ** 0.8) : 0, v < -0.25 && v > -1 ? smooth(0.07, 0.03, abs(a - 0.05 - 0.34 * clamp((-0.25 - v) / 0.75))) : 0); };
const limbs = s => {
  const S = HSHOULDER(s), E = HELBOW(s), W = HWRIST(s), t = s > 0 ? 'hL' : 'hR', d = V.norm(V.sub(W, E)), up = V.norm(V.sub(E, S)), g = N['grip' + t], e = N['ends' + t], stand = STAND(s, 1), F = frame(d, V.norm(V.add(BACK, [s * 0.9, 0.4, 0])));
  const SK = { ...PALE, look(q, x, y, z, own) {
    PALE.look(q, x, y, z, own);
    const h = q.p[1], n = noise(x * 13, y * 9, z * 13, 5), r = V.sub(q.p, V.mad(E, d, 0.16)), v = -V.dot(r, d) / 0.052, a = Math.atan2(V.dot(r, F[2]), V.dot(r, F[0]));
    mixIn(q, [0.25, 0.24, 0.24], 0.4 * smooth(-0.1, 0.5, noise(x * 24, y * 17, z * 24, 15)));
    mixIn(q, [0.35, 0.23, 0.21], 0.4 * smooth(0.1, 0.5, noise(x * 11, y * 11, z * 11, 16)));
    mixIn(q, [0.19, 0.17, 0.2], 0.5 * smooth(0.07, 0, abs(noise(x * 15, y * 11, z * 15, 21) + 0.35 * noise(x * 41, y * 30, z * 41, 22))) * smooth(-0.3, 0.2, noise(x * 6, y * 6, z * 6, 23)), 0.36);
    mixIn(q, [0.26, 0.15, 0.17], smooth(0.3, 0.05, h + 0.12 * n) * 0.6, 0.34);
    mixIn(q, [0.12, 0.08, 0.09], smooth(0.05, 0.015, h) * 0.6, 0.34);
    if (s > 0 && abs(v) < 1.1) mixIn(q, [0.1, 0.14, 0.23], swallow((a * 0.045) / 0.052, v) * 0.72);
  } };
  const [top, ...rest] = arm({ shoulder: S, elbow: E, wrist: W, side: s, fold: V.norm(V.sub(V.lerp(S, W, 0.5), E)), palm: stand.palm, thick: 1.16, muscle: 0.85, gaunt: 0.2, deltoid: false, skin: SK, nails: nail({ c: [0.3, 0.25, 0.22], dirt: 0.9 }), seed: 16 + s, bones: { trunk: N['arm' + t], upper: N['arm' + t], fore: N['fore' + t], hand: N['hand' + t] },
    hand: { ...stand, bones: { hand: N['hand' + t], fingers: [0, 1, 2, 3].map(() => [g, e, e]), thumb: [N['hand' + t], N['thumb' + t], N['thumb' + t]] } } });
  const l = V.len(V.sub(E, S)), L = [new Group([...top.list, only(field([...E, 0.25], (x, y, z) => l * 0.42 - V.dot(V.sub([x, y, z], S), up)))], { k: top.k }), ...rest, upper(s)];
  // rolled above the elbow, twice
  const c = V.mad(S, up, l * 0.68);
  for (const [h, r, w] of [[0, 0.0615, 0.013], [0.019, 0.0635, 0.011]]) L.push(ring(V.mad(c, up, h), r - 0.006, w, { to: V.norm(V.add(up, [0.08, 0.05, 0])), paint: SHIRT, bone: N['arm' + t], k: 0.004, bump: (x, y, z) => 0.0028 * noise(x * 46, y * 46, z * 46, 3 + h * 99), amp: 0.004 }));
  if (s > 0) {
    // the other ring
    const K = knuckles(stand), J = K[2].J;
    L.push(ring(V.lerp(J[0], J[1], 0.42), 0.0122, 0.0028, { to: V.norm(V.sub(J[1], J[0])), paint: brass({ polish: 0.85, brown: 0.25, green: 0, wear: 0.7, grime: 0.3, seed: 4 }), bone: g, k: 0.0006, stiff: true }));
  }
  return L;
};
// ───── his head, as far as there is any of it
const SK = [0, 0.9, -0.53], HAIR = { c: [0.055, 0.05, 0.046], rough: 0.3, soft: 0.2, lay: 12, scl: 9, look(t, x, y, z) { mixIn(t, [0.2, 0.19, 0.175], smooth(0.15, 0.55, noise(x * 60, y * 22, z * 22, 5)) * 0.55); } };
const crown = () => [
  head({ at: SK, face: V.norm([0, -0.1, 1]), up: V.norm([0, 1, 0.1]), size: 0.24, bones: { head: N.face }, eyes: 'closed', ears: true, skin: PALE, seed: 6 }),
  // wet, and combed by nobody
  ball(V.add(SK, [0, 0.022, -0.022]), [0.0835, 0.092, 0.098], { paint: HAIR, bone: N.face, k: 0.005, bump: (x, y, z) => { const q = V.sub([x, y, z], SK), a = Math.atan2(q[0], q[1] + 0.02), w = q[2] * 14; return 0.0036 * noise(a * 11 + 0.8 * sin(w), w * 0.7, 3, 6) + 0.002 * noise(a * 30 + sin(w), w * 1.4, 5, 6) - 0.007 * smooth(-0.02, -0.075, q[1]); }, amp: 0.008 }),
  ...Array.from({ length: 9 }, (_, i) => { const a = (i - 4) * 0.36, r = 0.083, p = V.add(SK, [sin(a) * r, -0.012, -0.03 - cos(a) * r * 0.86]), w = 0.012 * sin(i * 2.7); return rope([V.add(p, [0, 0.05, 0.012]), p, V.add(p, [w, -0.045 - 0.018 * abs(sin(i * 1.7)), -0.004]), V.add(p, [w * 1.8, -0.075 - 0.03 * abs(sin(i * 1.7)), -0.012])], [0.012, 0.012, 0.0075, 0.002], { n: 10, paint: HAIR, bone: N.face, k: 0.005 }); }),
  neck({ from: [0, 0.79, -0.66], to: [0, 0.855, -0.56], front: V.mul(BACK, -1), bones: { neck: N.his, head: N.face }, thick: 1.12, skin: PALE, seed: 7 }),
];
// and what holds him: it was the crape of her sash once. It has gone into him like roots into a wall
const roots = g => {
  const L = [], W = { ...flesh, look(t, x, y, z) { flesh.look(t, x, y, z); mixIn(t, [0.045, 0.04, 0.05], smooth(-0.76, -0.5, z + 0.05 * noise(x * 18, y * 18, z * 18, 4)) * 0.92, 0.5); } };
  const from = [[0.03, 0.97, -0.34], [0.085, 0.93, -0.36], [0.15, 0.885, -0.39], [0.21, 0.83, -0.43], [0.265, 0.75, -0.48]], to = [[0.05, 0.74, -0.83], [0.125, 0.74, -0.8], [0.19, 0.76, -0.74], [0.235, 0.71, -0.71], [0.25, 0.64, -0.71]];
  // laid on him from outside
  const lay = p => land(g, p, [p[0], p[1] - 0.6, -0.12 - 0.3 * smooth(-0.6, -0.8, p[2])], 0.2);
  for (const s of [1, -1]) from.forEach((a, i) => {
    const b = to[i], m = (u, w) => { const p = V.lerp(a, b, u); return lay([s * (p[0] + w), p[1] + 0.03 * sin(u * Math.PI), p[2]]); }, P = [0, 0.2, 0.4, 0.6, 0.8, 1].map((u, k) => m(u, 0.018 * sin(i * 2.3 + k * 1.9 + s)));
    const bone = [[N.loins, 0], [N.loins, 0.25], [N.his, 0.7]], r = 0.0165 - 0.0014 * i;
    L.push(rope(P, [r * 1.25, r, r * 0.8, r * 0.62, r * 0.42, r * 0.15], { n: 22, paint: W, bone, k: 0.012, bump: (x, y, z) => 0.0016 * noise(x * 60, y * 60, z * 60, i), amp: 0.002 }));
    // each of them forks
    const f = P[3], e = lay(V.add(V.lerp(f, P[5], 0.9), [s * (i % 2 ? 0.045 : -0.035), 0.02, 0]));
    L.push(rope([f, lay(V.add(V.lerp(f, e, 0.5), [0, 0.01, 0])), e], [r * 0.6, r * 0.42, r * 0.12], { n: 12, paint: W, bone: N.his, k: 0.01 }));
  });
  return L;
};
// ───── his feet, which he no longer uses. One of them kept its boot
const feet = () => {
  const L = [], A = V.add(TAIL[2], [0.042, 0.012, 0.02]), d = V.norm([0.16, -0.2, -1]), u = V.norm(V.sub([0.12, -1, 0], V.mul(d, V.dot([0.12, -1, 0], d)))), heel = V.mad(V.mad(A, u, -0.062), d, -0.05);
  const SK = { ...PALE, look(q, x, y, z, own) { PALE.look(q, x, y, z, own); mixIn(q, [0.27, 0.22, 0.22], 0.3 + 0.5 * smooth(0, 0.5, noise(x * 22, y * 22, z * 22, 3))); } };
  L.push(foot({ ankle: A, heel, toe: V.mad(heel, d, 0.245), side: 1, bones: { shin: N.tail2, foot: N.tail3, toes: N.tail3 }, skin: SK, nails: nail({ dirt: 1 }), seed: 3 }));
  // the boot: greased hide, a turned-down top, hobnails in the sole, which lies uppermost
  const LE = leather({ c: [0.075, 0.062, 0.052], wet: 0.7, worn: 0.6, seed: 4 }), a = V.add(TAIL[2], [-0.05, 0.016, 0.03]), f = V.norm([-0.1, -0.17, -1]), sole = V.norm(V.sub([0, 1, 0], V.mul(f, f[1]))), top = V.add(V.lerp(TAIL[0], TAIL[1], 0.55), [-0.056, 0, 0]), b = [[N.tail1, 0.1], [N.tail2, 0.75]], X = V.cross(f, sole);
  L.push(limb(top, V.mad(a, f, 0.01), [[0, 0.083, 0.09], [0.35, 0.074, 0.083], [0.8, 0.053, 0.062], [1, 0.052, 0.064]], { paint: LE, bone: b, k: 0.02, bump: (x, y, z) => 0.0055 * (1 - abs(sin(z * 62 + 2.2 * noise(x * 12, y * 12, z * 8, 7)))) ** 2 * smooth(-1.6, -1.7, z), amp: 0.007 }));
  L.push(lathe(V.mad(top, V.norm(V.sub(a, top)), -0.012), [[0.082, 0], [0.093, 0.004], [0.098, 0.03], [0.094, 0.062]], 0.0045, { to: V.norm(V.sub(a, top)), paint: LE, bone: N.tail1, k: 0.004, warp: q => 0.004 * sin(q * 5), lift: q => 0.008 * noise(cos(q) * 2, sin(q) * 2, 1, 5) }));
  L.push(limb(V.mad(V.mad(a, f, -0.05), sole, 0.012), V.mad(a, f, 0.2), [[0, 0.036, 0.044], [0.25, 0.043, 0.052], [0.62, 0.053, 0.044], [0.88, 0.047, 0.036], [1, 0.03, 0.024]], { side: X, paint: LE, bone: N.tail3, k: 0.02 }));
  const SO = leather({ c: [0.11, 0.08, 0.055], worn: 1, wet: 0.5, seed: 9 }), P = q => V.mad(V.mad(a, f, q[0]), sole, q[1]);
  L.push(limb(P([-0.055, 0.052]), P([0.205, 0.034]), [[0, 0.034, 0.008], [0.2, 0.04, 0.008], [0.42, 0.036, 0.007], [0.7, 0.054, 0.008], [1, 0.034, 0.007]], { side: X, paint: SO, bone: N.tail3, k: 0.003 }));
  L.push(limb(P([-0.055, 0.062]), P([0.01, 0.062]), [[0, 0.034, 0.01], [1, 0.038, 0.01]], { side: X, paint: SO, bone: N.tail3, k: 0.002 }));
  for (let i = 0; i < 14; i++) { const u = 0.07 + 0.024 * (i >> 1) * 0.72, x = (i % 2 ? 1 : -1) * (0.016 + 0.014 * sin((i >> 1) * 1.1)); L.push(ball(V.mad(P([u, 0.049 - (u - 0.05) * 0.05]), X, x), 0.0052, { paint: { c: [0.36, 0.3, 0.25], rough: 0.4, metal: 0.8, lay: LAY.iron || 16, scl: 8 }, bone: N.tail3, k: 0.0008 })); }
  return L;
};
export default () => {
  const B = body(), LG = legs(), base = new Group([...flat(B), ...flat(LG), upper(1), upper(-1), ...hull(), ...flat(crown())], { k: 0.012 }), g = shirt(), under = new Group(flat(B), { k: 0.012 });
  // of what lies beneath the shirt only the back and the belt are ever seen
  const solid = make(new Group([...B, ...LG, ...crown(), ...limbs(1), ...limbs(-1), ...fin(), ...roots(base), ...feet()].flat(9), { k: 0.005 }), { h: 0.0056, tris: 6000, tris2: 1050, name: 'widow, her husband', edge: 0.06, hue: 0 });
  const cloth = g.mesh({
    tris: 1800, tris2: 320, edge: 0.07, bones: worn, c: [0.47, 0.455, 0.42], rough: 0.5, lay: LAY.cloth, scl: 17, wear: 0.4, damp: 0.6, hem: 0.006, art: [brace], lining: { c: [0.25, 0.23, 0.2], rough: 0.6, sky: 0.5 }, fray: false,
    look(t, k) {
      if (k.inside) return;
      const p = k.p, d = under.d(...p), touch = smooth(0.0095, 0.0025, d), st = stripe(k.s), n = noise(k.s * 9, k.t * 9, 2, 5), l = along(p), rib = V.dot(V.sub(p, O), BACK);
      for (let i = 0; i < 3; i++) t.c[i] = lerp(lerp(t.c[i], STRIPE[i], st * 0.62), [0.27, 0.235, 0.17][i], 0.5 * smooth(0, 0.5, n));
      // the skin of his back comes through where it lies close, and red where the roots go in
      for (let i = 0; i < 3; i++) t.c[i] = lerp(t.c[i], [0.42, 0.33, 0.3][i], touch * 0.42);
      const w = smooth(0.17, 0.02, l + 0.05 * noise(p[0] * 20, p[2] * 20, 1, 4)) + 0.7 * smooth(0.05, 0.015, abs(k.s)) * smooth(0.1, 0.16, k.t) * smooth(0.45, 0.38, k.t);
      for (let i = 0; i < 3; i++) t.c[i] = lerp(t.c[i], [0.14, 0.045, 0.045][i], clamp(w) * 0.62);
      t.rough = lerp(t.rough, 0.28, touch);
      void rib;
    },
  });
  return join(solid, cloth);
};
export const fine = p => (abs(p[0]) > 0.5 && p[1] < 0.2 ? 1.2 : p[2] < -1.45 ? 0.8 : 1);
void AXES; void HHANDS; void TAU; void box; void min;
