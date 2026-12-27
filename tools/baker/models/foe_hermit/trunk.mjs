// What has outgrown the bell. A man's trunk that went on growing where there was no room: it hangs out under the lip folded on itself, three lengths of it side by side.
// One shows its back, with two spines grown together and the ribs that belong to them; one its belly, the navel pulled long; one its flank. Skin stretched thin over
// the folds, sores where fold lies on fold, green where it lies on bronze. And out of it all round six shoulders, as if three men stood in there back to back:
// each with collarbone, shoulder blade, armpit, and the flesh of the arm beginning.
import { V, clamp, lerp, smooth, TAU, ARMS, at, wrap, wall, WALL, GROOVE, PALE, mixc, n3, f3, over } from './frame.mjs';
import { hash, ball, bar, box, limb, rope, ring, field, only, cut, land, curve, Group } from '../../sdf.mjs';
import { make, join } from '../../mesh.mjs';
import { skin } from '../../anatomy.mjs';
import { spot, o3 } from '../../matter.mjs';
import { places, hide, flesh, along } from './arm.mjs';
const { sin, cos, abs, max, min, floor, hypot, atan2, sqrt, exp, PI } = Math;

export const fine = (p, n) => (p[1] > 1.43 ? 0.25 : p[2] > 0.5 && abs(p[0]) < 0.3 ? 1.5 : 1);

// ───── skin that was never meant to cover so much
export const MOUTH = { c: [0, 1.155, 0.735], d: V.norm([0, -0.2, 0.98]), up: V.norm([0, 0.98, 0.2]), w: 0.158, h: 0.122 };
export const lipAt = (f, out = 0, r = 1) => { const { c, d, up, w, h } = MOUTH, x = sin(f) * w * r, y = cos(f) * h * r; return V.add(V.add(V.mad(c, d, out - 0.075 * abs(sin(f)) ** 3 - 0.012 * max(0, cos(f)) * abs(sin(f * 2))), [x, 0, 0]), V.mul(up, y + 0.01 * cos(2 * f) * max(0, cos(f)))); };
const NAVEL = [0.025, 0.957, -0.13];
const TONE = skin({ tone: [0.76, 0.55, 0.5], dead: 0.15, wet: 0.85, blue: 0.15, red: 0.7, veins: 1, wrinkles: 0.7, seed: 71 });
const lines = (x, y, z, s, w) => smooth(w, 0, abs(o3(x, y, z, s)));
export const BODY = {
  ...over(TONE, {
    fine(x, y, z) {
      const r = hypot(x, z), a = atan2(x, z), n = hypot((x - NAVEL[0]) * 1.6, z - NAVEL[2]);
      let h = 0.0009 * n3(x * 42, y * 42, z * 42, 72) + 0.0005 * n3(x * 120, y * 120, z * 120, 73);
      // stretch marks run out from the navel and lie across the shoulders: furrows with a shine
      const q = f3(x * 5, y * 5, z * 5, 74), st = smooth(0.42, 0.2, n) * smooth(1.1, 0.98, y) + smooth(0.16, 0.34, q) * 0.8;
      if (st > 0) { const f = n < 0.42 ? atan2(x - NAVEL[0], z - NAVEL[2]) * 21 : a * 46, e = n3(f + 1.5 * n3(x * 14, y * 14, z * 14, 75), r * 9 + y * 6, 3, 76); h -= 0.0017 * st * smooth(0.12, 0.42, e); }
      // veins
      h += 0.0021 * lines(x * 6.4 + 0.3 * n3(x * 20, y * 20, z * 20, 78), y * 6.4, z * 6.4, 77, 0.055) + 0.001 * lines(x * 15, y * 15, z * 15, 79, 0.075);
      return h;
    },
    look(t, x, y, z) {
      const r = hypot(x, z), a = atan2(x, z), g = n3(x * 170, y * 170, z * 170, 80), m = f3(x * 6.5, y * 6.5, z * 6.5, 81), n = hypot((x - NAVEL[0]) * 1.6, z - NAVEL[2]), deep = clamp(-t.form * 0.85 - t.edge * 0.55 + (0.7 - t.ao) * 0.55);
      // livid underneath, waxen and shining where it is stretched, raw in the folds
      mixc(t, [0.56, 0.39, 0.47], smooth(0.15, -0.75, t.n[1] + 0.55 * m) * 0.62, 0.33);
      mixc(t, [0.87, 0.75, 0.64], smooth(0.08, 0.6, t.form + 0.3 * m) * 0.6, 0.24);
      mixc(t, [0.78, 0.46, 0.43], smooth(0.08, 0.5, f3(x * 11 + 4, y * 11, z * 11, 82)) * 0.4);
      const v = max(lines(x * 6.4 + 0.3 * n3(x * 20, y * 20, z * 20, 78), y * 6.4, z * 6.4, 77, 0.06), 0.6 * lines(x * 15, y * 15, z * 15, 79, 0.085));
      mixc(t, [0.33, 0.23, 0.36], v * 0.5 * smooth(-0.5, 0.25, n3(x * 4.3, y * 4.3, z * 4.3, 70)));
      const q = f3(x * 5, y * 5, z * 5, 74), st = smooth(0.42, 0.2, n) * smooth(1.1, 0.98, y) + smooth(0.16, 0.34, q) * 0.8;
      if (st > 0) { const f = n < 0.42 ? atan2(x - NAVEL[0], z - NAVEL[2]) * 21 : a * 46, e = n3(f + 1.5 * n3(x * 14, y * 14, z * 14, 75), r * 9 + y * 6, 3, 76), k = st * smooth(0.1, 0.4, e); mixc(t, m > 0 ? [0.86, 0.74, 0.68] : [0.5, 0.2, 0.28], k * 0.6, 0.2); }
      mixc(t, [0.5, 0.13, 0.12], smooth(0.4, 0.85, deep + 0.3 * m) * 0.8, 0.24);
      mixc(t, [0.13, 0.035, 0.045], smooth(0.75, 1.25, deep) * 0.9, 0.3);
      // sores where fold rubs on fold: an open middle with a yellow rim
      const s = spot(x * 5.2, y * 5.2, z * 5.2, 83) + 0.12 * n3(x * 34, y * 34, z * 34, 84), sore = smooth(0.32, 0.72, deep + 0.25 * n3(x * 4, y * 4, z * 4, 85));
      mixc(t, [0.72, 0.58, 0.33], smooth(0.36, 0.3, s) * sore * 0.8, 0.3); mixc(t, [0.36, 0.05, 0.05], smooth(0.29, 0.23, s) * sore * 0.95, 0.16);
      // green where it lies on bronze, and it has been so for years: the stain has gone in
      const rub = smooth(0.75, 0.9, r) * smooth(1.2, 1.34, y + 0.05 * m);
      mixc(t, [0.24, 0.42, 0.34], rub * smooth(-0.35, 0.25, m + 0.3 * g) * 0.62, 0.5); mixc(t, [0.09, 0.2, 0.16], rub * smooth(0.25, 0.8, deep) * 0.8, 0.5);
      const old = smooth(0.95, 1.0, r) * smooth(1.32, 1.37, y); if (old > 0) { mixc(t, [0.5, 0.41, 0.35], old * 0.6, 0.5); mixc(t, [0.17, 0.27, 0.22], old * (0.45 * smooth(-0.3, 0.4, m + 0.3 * g) + 0.7 * smooth(0.02, 0.0, wall(r, y))), 0.62); mixc(t, [0.3, 0.09, 0.08], old * smooth(0.25, 0.7, -t.form - 0.4 * t.edge) * 0.6, 0.4); }
      const w = smooth(0.1, 0.6, m + 0.35 * g); t.rough = clamp(t.rough - 0.1 * w, 0.13, 0.7);
    },
  }), soft: 0.66, lay: 7, scl: 9,
};
const LIP = over(BODY, {
  fine: (x, y, z) => { const p = V.sub([x, y, z], MOUTH.c), f = atan2(p[0] / MOUTH.w, V.dot(p, MOUTH.up) / MOUTH.h); return -0.0022 * smooth(0.35, 0.95, sin(f * 62 + 3 * n3(x * 24, y * 24, z * 24, 86))) * smooth(-0.6, 0.2, n3(x * 13, y * 13, z * 13, 87) + 0.3); },
  look(t, x, y, z) { const g = n3(x * 70, y * 70, z * 70, 88), p = V.sub([x, y, z], MOUTH.c), f = atan2(p[0] / MOUTH.w, V.dot(p, MOUTH.up) / MOUTH.h); mixc(t, [0.4, 0.16, 0.19], 0.68 + 0.2 * g, 0.24); mixc(t, [0.66, 0.42, 0.38], smooth(0.3, 0.8, t.form + 0.3 * g) * 0.5, 0.2); mixc(t, [0.15, 0.03, 0.04], smooth(0.35, 0.95, sin(f * 62 + 3 * n3(x * 24, y * 24, z * 24, 86))) * 0.55); },
});
const THROAT = { ...BODY, fine: (x, y, z) => 0.003 * sin(hypot(x, y - 1.16) * 160 + 4 * n3(x * 14, y * 14, z * 14, 89)), look(t, x, y, z) { const d = V.dot(V.sub([x, y, z], MOUTH.c), MOUTH.d); t.c = V.lerp([0.03, 0.006, 0.01], [0.4, 0.1, 0.1], smooth(-0.16, -0.01, d)); t.rough = 0.2; }, lay: 15 };

// ───── the folds, seen from below as he hangs
const FOLD = { paint: BODY, bone: 20 };
const under = (a, b, prof, k = 0.014) => limb(a, b, prof, { side: [1, 0, 0], ...FOLD, k });
const P1 = [[-0.45, 1.115, 0.46], [-0.35, 1.095, -0.5]], P2 = [[0.0, 1.085, -0.53], [0.03, 1.085, 0.35]], P3 = [[0.44, 1.11, 0.4], [0.38, 1.1, -0.46]];
const lengths = () => new Group([
  under(...P1, [[0, 0.17, 0.115], [0.3, 0.21, 0.132], [0.7, 0.2, 0.128], [1, 0.16, 0.115]]),
  under(...P3, [[0, 0.17, 0.12], [0.35, 0.2, 0.128], [0.7, 0.185, 0.13], [1, 0.15, 0.11]]),
  under(...P2, [[0, 0.17, 0.115], [0.3, 0.205, 0.13], [0.6, 0.2, 0.129], [1, 0.17, 0.11]], 0.012),
  // where it turns back on itself
  ball([-0.19, 1.09, -0.605], [0.31, 0.118, 0.135], { ...FOLD, k: 0.012 }), ball([0.25, 1.09, 0.535], [0.27, 0.112, 0.115], { ...FOLD, k: 0.012 }),
  ball([-0.2, 1.1, 0.545], [0.2, 0.108, 0.1], { ...FOLD, k: 0.012 }), ball([0.31, 1.1, -0.6], [0.2, 0.108, 0.11], { ...FOLD, k: 0.012 }),
], { k: 0.012 });
// two spines side by side: they come out from under the front, run the length of the back and go in under the rear fold
const SPINE = curve([[-0.33, 0, 0.55], [-0.41, 0, 0.36], [-0.42, 0, 0.1], [-0.38, 0, -0.16], [-0.35, 0, -0.38], [-0.28, 0, -0.56]], 21);

export function shoulder(P, SK) {
  const { up_: u, T, R, Yu, Zu, FU, upper } = P, A = P, S20 = { paint: BODY, bone: 20 }, q = (t, v, r) => at(A, t, v, r), G = [], U = [0, 1, 0];
  const [gu] = flesh(P, SK), band = (a, b, prof, side, k) => limb(a, b, prof, { side, ...S20, k });
  // the flesh of the arm as far as the lip of the bell
  G.push(new Group([gu, only(field([...P.S, 3], (x, y, z) => along(P, x, y, z) - GROOVE - 0.003, {}))], { k: 0.035 }));
  // the roof of the shoulder in its three parts, meeting in a point halfway down the arm
  for (const [x, z, w] of [[0, -0.056, 1], [0.062, -0.014, 0.95], [-0.062, -0.016, 1]]) { const c = u(0.105, x, z), to = V.sub(u(0.42, x * 0.2, z * 0.45), u(-0.03, x * 1.2, z * 1.05)); G.push(ball(c, [0.054 * w, 0.215, 0.057 * w], { to, side: T, paint: BODY, bone: upper, k: 0.011 })); }
  // collarbone, with the hollow over it, down to the notch where it meets the next man's
  G.push(cut(ball(q(0.15, 0.17, -0.02), [0.095, 0.05, 0.052], { F: [T, U, R] }), { k: 0.045 }));
  const front = P.k === 0 || P.k === 5 ? 0.215 : 0.29;
  G.push(rope([q(-0.005, 0.084, 0.01), q(0.08, 0.106, 0.045), q(0.18, 0.098, 0.066), q(front, 0.068, 0.074)], [0.022, 0.016, 0.017, 0.026], { n: 12, ...S20, k: 0.009 }));
  // the breast: three broad straps from the breastbone, twisting into one before they reach the arm. The lowest is the front wall of the armpit
  const mid = front - 0.01, end = u(0.19, 0.055, 0.012);
  G.push(band(q(mid, 0.035, 0.03), u(0.15, 0.062, -0.012), [[0, 0.045, 0.026], [0.5, 0.05, 0.042], [1, 0.036, 0.034]], U, 0.03), band(q(mid, -0.03, 0.025), end, [[0, 0.046, 0.028], [0.5, 0.054, 0.05], [1, 0.034, 0.034]], U, 0.03), band(q(mid - 0.01, -0.09, 0.0), u(0.24, 0.042, 0.03), [[0, 0.036, 0.028], [0.45, 0.05, 0.047], [0.8, 0.036, 0.034], [1, 0.02, 0.022]], U, 0.026));
  // the shoulder blade: its spine, its inner edge, its lower corner, standing off the back as they do on the starved; and the straps that run from it under the arm
  G.push(ball(q(-0.14, -0.015, 0.045), [0.12, 0.1, 0.045], { F: [T, U, R], ...S20, k: 0.022 }));
  G.push(rope([q(0.0, 0.086, 0.005), q(-0.09, 0.076, 0.055), q(-0.18, 0.045, 0.078), q(-0.25, 0.018, 0.066)], [0.022, 0.016, 0.0135, 0.0115], { n: 12, ...S20, k: 0.008 }));
  G.push(rope([q(-0.235, 0.075, 0.05), q(-0.265, 0.0, 0.066), q(-0.232, -0.09, 0.086), q(-0.2, -0.125, 0.09)], [0.0115, 0.0145, 0.0175, 0.02], { n: 12, ...S20, k: 0.009 }));
  G.push(band(q(-0.21, -0.05, 0.045), u(0.15, -0.062, -0.012), [[0, 0.036, 0.026], [0.5, 0.045, 0.042], [1, 0.036, 0.034]], U, 0.026), band(q(-0.23, -0.12, 0.02), u(0.24, -0.046, 0.026), [[0, 0.036, 0.034], [0.45, 0.05, 0.052], [0.8, 0.037, 0.037], [1, 0.02, 0.022]], U, 0.024));
  // the bony corner of the shoulder, and the armpit
  G.push(ball(q(0.002, 0.094, 0.02), [0.038, 0.022, 0.034], { F: [T, U, R], ...S20, k: 0.012 }));
  G.push(cut(ball(u(0.1, 0, 0.125), [0.046, 0.1, 0.06], { F: FU, bone: 20, paint: { ...BODY, look(t, x, y, z, own) { BODY.look(t, x, y, z, own); mixc(t, [0.3, 0.12, 0.15], 0.45); } } }), { k: 0.04 }));
  return G;
}
// any weights I like: for every vertex the bones and their shares
export const weigh = (m, f) => { for (let i = 0; i < m.lay.length; i++) { const L = f([m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]], i).filter(q => q[1] > 0.004).sort((a, b) => b[1] - a[1]).slice(0, 4), s = L.reduce((a, q) => a + q[1], 0); for (let c = 0; c < 4; c++) { m.bi[i * 4 + c] = L[c] ? L[c][0] : 0; m.bw[i * 4 + c] = L[c] ? L[c][1] / s : 0; } } return m; };
// How much of a place belongs to an arm: none inside the shoulder, all of it past the armpit. The lips go with the tongue that fills them (22). All the rest must go
// where the bell goes and yet count as flesh when it is struck: the game takes whatever hangs mostly on bone 1 for bronze. Bone 20 will not do alone, for when he falls
// the bell rolls over and 20 stays upright, 97 degrees out of it. So the bell's share is written down in two or three equal parts, each a little lighter than 20's.
export const pull = p => {
  let arm = null, near = 0, off = 9;
  for (const A of ARMS) {
    const s = along(A, ...p), d = V.len(V.sub(p, V.mad(A.S, A.up, s))), u = smooth(0.1, 0.27, s), w = smooth(-0.05, 0.25, s) * smooth(lerp(0.2, 0.135, u), lerp(0.09, 0.105, u), d);
    if (w > 0.004 && (!arm || w > arm[1])) arm = [A.upper, w];
    near = max(near, smooth(-0.18, -0.07, s) * smooth(0.33, 0.21, d)); if (s > 0) off = min(off, d);
  }
  const m = V.len(V.sub(p, MOUTH.c)), r = hypot(p[0], p[2]);
  // skin that has grown over the lip sits on the bronze itself
  const on = smooth(1.33, 1.37, p[1]) * smooth(0.92, 0.97, r) * smooth(0.082, 0.1, off);
  if (arm) { arm[1] *= 1 - on; if (arm[1] < 0.004) arm = null; }
  let k = (1 - on) * 0.96 * smooth(0.4, 0.16, m) * max(0, 1 - 5 * (arm ? arm[1] : 0)); if (k < 0.004) k = 0;
  const L = []; if (arm) L.push(arm); if (k) L.push([22, k]); if (L.length > 1) L.sort((a, b) => b[1] - a[1]).length = 1;
  const rest = 1 - L.reduce((a, q) => a + q[1], 0), keep = lerp(0.262, 0.346, max(near, smooth(0.52, 0.4, m))) * (1 - on), n = 3 - L.length;
  L.push([20, rest * keep]); for (let i = 0; i < n; i++) L.push([1, (rest * (1 - keep)) / n]);
  return L;
};

export default () => {
  const down = [0, -1, 0], folds = lengths(), G = [
    ball([0, 1.27, 0], [0.8, 0.2, 0.8], { ...FOLD, k: 0.03 }), ring([0, 1.35, 0], 0.815, 0.098, { ...FOLD, k: 0.05, bump: (x, y, z) => { const a = atan2(x, z); return 0.018 * n3(a * 5, y * 6, 1, 91) - 0.02 * smooth(0.16, 0, abs(n3(a * 4.2, 1, 5, 92))); }, amp: 0.03 }),
    folds,
  ];
  // ribs under the back, slanting forward from the two spines, and under the flank
  const on = (x, z) => land(folds, [x, 1.0, z], down, 0.12);
  for (let i = 0; i < 7; i++) {
    const z = 0.36 - i * 0.105, s = SPINE.reduce((a, p) => (abs(p[2] - z) < abs(a[2] - z) ? p : a));
    for (const side of [-1, 1]) {
      const L = [0.05, 0.1, 0.145, 0.18].map((d, j) => { const p = on(s[0] + side * d, z + 0.055 * (d / 0.18) ** 1.4); return [p[0], p[1] + 0.004 + (j === 3 ? 0.007 : 0), p[2]]; });
      G.push(rope(L, [0.011, 0.0145, 0.0135, 0.0105], { n: 10, ...FOLD, k: 0.014 }));
    }
    if (i < 6) { const L = [0.27, 0.35, 0.43, 0.51, 0.57].map((x, j) => { const p = on(x, 0.26 - i * 0.098 - 0.05 * j / 4); return [p[0], p[1] + 0.005, p[2]]; }); G.push(rope(L, [0.0095, 0.0135, 0.014, 0.0125, 0.009], { n: 10, ...FOLD, k: 0.014 })); }
  }
  // the furrow the spines lie in, and their knobs, two by two
  G.push(cut(rope(SPINE.slice(1, 19).map(p => { const q = on(p[0], p[2]); return [q[0], q[1] - 0.012, q[2]]; }), 0.024, { n: 26 }), { k: 0.045 }));
  for (let i = 0; i < SPINE.length; i++) {
    const p = SPINE[i], t = V.norm(V.sub(SPINE[min(i + 1, 21)], SPINE[max(i - 1, 0)])), s = [t[2], 0, -t[0]];
    for (const d of [-1, 1]) { const e = 0.024 + 0.004 * (hash(i, d, 1, 93) - 0.5), z = d * 0.009 + 0.008 * (hash(i, d, 2, 93) - 0.5), q = on(p[0] + s[0] * d * e + t[0] * z, p[2] + s[2] * d * e + t[2] * z); G.push(ball([q[0], q[1] + 0.001, q[2]], [0.0135, 0.0165, 0.0185], { F: [s, [0, 1, 0], t], ...FOLD, k: 0.011 })); }
  }
  // the belly: folded twice across, the navel dragged into a slit with a swollen rim
  G.push(cut(rope([on(-0.16, 0.12), on(-0.05, 0.075), on(0.08, 0.085), on(0.2, 0.13)], [0.006, 0.013, 0.013, 0.006], { n: 12 }), { k: 0.05 }), cut(rope([on(-0.17, -0.33), on(-0.05, -0.36), on(0.08, -0.35), on(0.17, -0.31)], [0.006, 0.012, 0.012, 0.006], { n: 12 }), { k: 0.045 }));
  G.push(ball([NAVEL[0], NAVEL[1] + 0.012, NAVEL[2]], [0.047, 0.018, 0.1], { ...FOLD, k: 0.03 }), cut(ball([NAVEL[0], NAVEL[1] - 0.004, NAVEL[2]], [0.0125, 0.05, 0.066], { side: [1, 0, 0.12], to: [0, 1, 0], bone: 20, paint: { ...BODY, look(t, x, y, z, own) { BODY.look(t, x, y, z, own); mixc(t, [0.16, 0.05, 0.06], 0.7); } } }), { k: 0.014 }));
  // every arm has a hole of its own in the rim of flesh, as a crab's leg has in its shell: it must be able to turn there without dragging the rim along
  for (const A of ARMS) G.push(cut(bar(V.mad(A.S, A.up, 0.27), V.mad(A.S, A.up, 0.62), 0.142, 0.17, { k: 0.03 }), { k: 0.03 }));
  // the shoulders
  for (let k = 0; k < 6; k++) { const P = places(k); G.push(...shoulder(P, hide(P))); }
  // breastbones, where two collarbones meet, with the root of a neck that never grew
  for (const a of [TAU / 3, (2 * TAU) / 3]) { const R = [sin(a), 0, cos(a)], T = [cos(a), 0, -sin(a)], p = (t, y, r) => V.add(V.add(V.mul(R, r), V.mul(T, t)), [0, y, 0]); G.push(ball(p(0, 1.085, 0.685), [0.05, 0.1, 0.03], { F: [T, [0, 1, 0], R], ...FOLD, k: 0.02 }), cut(ball(p(0, 1.235, 0.735), [0.036, 0.042, 0.034], { F: [T, [0, 1, 0], R] }), { k: 0.03 })); for (const s of [1, -1]) G.push(rope([p(s * 0.05, 1.17, 0.7), p(s * 0.09, 1.25, 0.74), p(s * 0.12, 1.33, 0.79)], [0.017, 0.02, 0.024], { n: 6, ...FOLD, k: 0.014 }), ball(p(s * 0.17, 1.045, 0.708), [0.019, 0.019, 0.011], { F: [T, [0, 1, 0], R], ...FOLD, k: 0.014 }), ball(p(s * 0.17, 1.045, 0.717), 0.0065, { ...FOLD, k: 0.004 })); }
  // skin that has grown up over the lip of the bell, as bark does over a fence: a slow roll with a thick rounded edge, highest where nothing has rubbed it. In front the tongue beats, and there it has never taken
  for (const [a0, w, up, th, i] of [[2.09, 0.31, 0.062, 0.03, 0], [3.15, 0.27, 0.04, 0.026, 1], [4.2, 0.32, 0.078, 0.032, 2], [5.22, 0.28, 0.05, 0.028, 3]]) {
    const f = field([sin(a0), 1.36, cos(a0), 0.44], (x, y, z) => {
      const r = hypot(x, z), a = wrap(atan2(x, z) - a0) * 1.03, top = up * (0.55 + 0.45 * sqrt(max(0, 1 - (a / w) ** 2))) * (1 + 0.75 * n3(a * 9, i, 1, 96) + 0.35 * n3(a * 27, i, 2, 95)), v = y - 1.352, e = r > min(0.985, WALL(max(y, 1.42)) - 0.035) ? max(v, 0) / max(top, 0.008) : max(y - 1.385, 0) / 0.05, q = hypot(a / (w * (1 + 0.12 * n3(y * 15, i, 2, 94))), e);
      const t = q < 1 ? th * (1 - q ** 5) ** 0.5 * (1 + 0.3 * n3(x * 13, y * 13, z * 13, 97) + 0.22 * sin(e * 7 + 4 * n3(a * 7, i, 4, 98))) : -0.09 * min(q - 1, 1);
      return (wall(r, y) - t) * 0.6 + max(0, 1.3 - y) * 0.5;
    }, { ...FOLD, k: 0.02 });
    f.far = (x, y, z) => max(V.len(V.sub([x, y, z], [sin(a0), 1.37, cos(a0)])) - 0.4, 0);
    G.push(f);
  }
  // the mouth. A muzzle pushed out round it, the lips drawn to a ring, cut hollow
  const { c, d, up } = MOUTH;
  G.push(ball(V.mad(c, d, -0.1), [0.245, 0.19, 0.13], { F: [[1, 0, 0], up, d], ...FOLD, k: 0.05 }));
  const N = 24, loop = Array.from({ length: N + 1 }, (_, i) => lipAt((i / N) * TAU)), thick = t => { const f = t * TAU, lower = max(0, -cos(f)), upper = max(0, cos(f)); return 0.0205 + 0.0145 * lower + 0.008 * upper * (0.6 + 0.4 * cos(4 * f)) - 0.003 * abs(sin(f)) ** 4; };
  G.push(rope(loop, thick, { n: 36, paint: LIP, bone: 20, k: 0.014 }));
  for (const s of [-1, 1]) G.push(rope([V.add(lipAt(0.12 * s, 0.006, 1.2), [0, 0, 0]), V.add(V.mad(c, d, 0.0), V.add([s * 0.022, 0, 0], V.mul(up, 0.205)))], [0.0085, 0.006], { n: 3, ...FOLD, k: 0.014 }));
  G.push(cut(ball(V.mad(c, d, 0.01), [MOUTH.w - 0.021, MOUTH.h - 0.021, 0.19], { F: [[1, 0, 0], up, d], paint: THROAT, bone: 20 }), { k: 0.012 }));
  // the skin of the cheeks is dragged into pleats by the weight of the tongue: they run from the lips out over the fold behind
  for (const s of [-1, 1]) for (const [f, y1, z1, x2, y2, z2, r] of [[0.75, 1.235, 0.63, 0.4, 1.2, 0.5, 0.013], [1.2, 1.175, 0.665, 0.43, 1.135, 0.55, 0.0155], [1.62, 1.115, 0.66, 0.42, 1.07, 0.54, 0.0165], [2.05, 1.06, 0.62, 0.4, 1.02, 0.47, 0.014]]) {
    const a = lipAt(s * f, -0.02, 1.2), b = [s * 0.29, y1, z1], c = [s * x2, y2, z2];
    G.push(rope([a, V.add(V.lerp(a, b, 0.5), [0, 0.008 * s, 0.012]), b, V.add(V.lerp(b, c, 0.5), [0, -0.008, 0.008]), c], [0.007, r, r * 1.1, r * 0.9, 0.005], { n: 14, ...FOLD, k: 0.02 }));
  }
  // cords of the neck, stretched from the corners of the mouth back into the folds
  for (const s of [-1, 1]) G.push(rope([lipAt(s * 1.95, -0.02, 1.16), [s * 0.23, 1.02, 0.62], [s * 0.26, 0.995, 0.5]], [0.013, 0.017, 0.02], { n: 8, ...FOLD, k: 0.02 }), rope([lipAt(s * 2.55, -0.015, 1.2), [s * 0.1, 0.99, 0.6], [s * 0.1, 0.985, 0.47]], [0.01, 0.013, 0.014], { n: 8, ...FOLD, k: 0.018 }));
  const body = new Group(G, { k: 0.02 });
  return weigh(make(body, { name: 'trunk', h: 0.0082, tris: 6700, tris2: 1200, edge: 0.09, hue: 0, ao: 0.32, reach: 0.014, log: true }), pull);
};
