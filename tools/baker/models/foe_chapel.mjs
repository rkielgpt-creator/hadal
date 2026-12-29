// The Chapel of Ease. When the water came the parish went underneath and took it on their shoulders, and others stood on the shoulders of those. Nobody has given the word to stop.
import { Group, cut } from '../sdf.mjs';
import { join, make } from '../mesh.mjs';
import { wrap } from '../atlas.mjs';
import { arm, foot, hand, head, leg, skin } from '../anatomy.mjs';
import { LAY, M, TAU, V, ball, bar, clamp, curve, fbm, hash, lerp, limb, mix, noise, ring, rope, smooth } from './_parts.mjs';
import * as Mt from '../matter.mjs';
import { AT, CLERK, C_EL, C_SH, C_WR, DECK, FEET, MEN, N_TOWER, T0, bones, side } from './chapel/_rig.mjs';
import { house } from './chapel/house.mjs';
const { sin, cos, abs, max, min, PI, atan2 } = Math, DR = +process.env.DRAFT || 1, SIDES = [1, -1];

export { bones };
const X = [1, 0, 0];
// folds of what is worn: long ones that hang from where it is held
const folds = (n, a, y0, y1, k = 0) => (x, y, z) => { const t = clamp((y0 - y) / (y0 - y1)); return a * t * sin(atan2(x, z) * n + 2.2 * noise(x * 6, y * 5, z * 6, 3 + k)) + a * 0.4 * noise(x * 24, y * 18, z * 24, 7 + k); };
const rumpled = (a, k = 0) => (x, y, z) => a * noise(x * 13, y * 22, z * 13, 5 + k) + a * 0.7 * noise(x * 31, y * 40, z * 31, 6 + k);
function tower(v) {
  const Ls = [[], [], []], tar = Mt.hemp({ r: 0.011, tar: 0.5, salt: 0.5 }), dead = [[0.52, 0.49, 0.43], [0.5, 0.46, 0.42], [0.55, 0.5, 0.42], [0.47, 0.46, 0.43], [0.54, 0.49, 0.44], [0.52, 0.48, 0.41]];
  const C = {
    slop: Mt.linen({ c: [0.42, 0.38, 0.3], dirt: 0.7, salt: 0.4, seed: 51 }), wool: Mt.wool({ c: [0.13, 0.15, 0.19], salt: 0.4, seed: 52 }), brown: Mt.wool({ c: [0.2, 0.145, 0.1], salt: 0.35, seed: 53 }), oil: Mt.oilskin({ c: [0.3, 0.21, 0.09], cracks: 0.7, salt: 0.5, seed: 54 }),
    red: Mt.wool({ c: [0.26, 0.075, 0.06], salt: 0.3, seed: 55 }), knit: Mt.wool({ c: [0.17, 0.18, 0.2], knit: true, seed: 56 }), white: Mt.linen({ c: [0.55, 0.51, 0.43], dirt: 0.55, seed: 57 }), boot: Mt.leather({ kind: 'belt', c: [0.09, 0.07, 0.055], salt: 0.6 }), grey: Mt.wool({ c: [0.27, 0.26, 0.25], salt: 0.45, seed: 58 }),
  };
  // who stands there: [shirt, below, skirt?, hat, hair]
  const who = v ? [{ top: C.oil, low: C.knit, boots: true, hat: 'wester', wide: 1.12 }, { top: C.brown, low: C.brown, coat: true, hat: 'none', wide: 1.02, old: 0.8 }, { top: C.white, low: C.grey, skirt: 0.36, apron: true, hat: 'cap', wide: 0.88, woman: true }]
    : [{ top: null, low: C.slop, hat: 'none', wide: 1.16, bald: true }, { top: C.red, low: C.wool, skirt: 0.38, shawl: true, hat: 'kerchief', wide: 0.92, woman: true }, { top: C.white, low: C.wool, vest: true, hat: 'none', wide: 0.94 }];
  who.forEach((w, k) => {
    const L = Ls[k], m = MEN[k], b = AT[k], q = w.wide, S = skin({ tone: dead[v * 3 + k], dead: 0.75, wet: 0.7, veins: 0.7, blue: 0.4, pruned: 1, seed: 4 + k + v * 7 }), build = { gaunt: 0.55, old: w.old || 0.4, muscle: k ? 0.2 : 0.6, skin: S, seed: 5 + k + 3 * v }, nk = k ? 0.006 : 0.004;
    const B = { thL: b + 3, shL: b + 4, thR: b + (k ? 5 : 6), shR: b + (k ? 6 : 7), uaL: b + (k ? 7 : 9), faL: b + (k ? 8 : 10), uaR: b + (k ? 9 : 11), faR: b + (k ? 10 : 12) };
    void nk;
    if (w.skirt) {
      const y1 = m.pelvis[1] - w.skirt;
      L.push(limb([0, m.pelvis[1] + 0.06, 0], [0, y1 - 0.06, 0.05], [[0, 0.115, 0.095], [0.2, 0.16, 0.135], [0.6, 0.205, 0.178], [1, 0.255, 0.225]], { side: X, paint: w.low, k: 0.02, bone: [[b, 0.35]], bump: folds(9, 0.03, m.pelvis[1] + 0.05, y1, k), amp: 0.036 }));
      if (w.apron) L.push(limb([0, m.pelvis[1] + 0.04, 0.035], [0, y1 - 0.02, 0.12], [[0, 0.09, 0.075], [1, 0.15, 0.15]], { side: X, paint: C.slop, k: 0.008, bone: b, bump: folds(6, 0.016, m.pelvis[1], y1, 9), amp: 0.022 }));
      L.push(cut(limb([0, y1 - 0.45, 0.05], [0, y1 + 0.24, 0.045], [[0, 0.5, 0.5], [0.62, 0.42, 0.4], [0.655, 0.2, 0.17], [1, 0.12, 0.1]], { side: X, k: 0.012 })));
    }
    // trunk, bent under what it bears
    const cloth = w.top || S, tb = [[b, 0.18], [b + 1, 0.62]];
    L.push(limb(V.add(m.pelvis, [0, -0.05, 0]), V.add(m.neck, [0, -0.02, 0]), [[0, 0.128 * q, 0.1], [0.25, 0.118 * q, 0.092], [0.62, 0.165 * q, 0.115], [0.9, 0.17 * q, 0.095], [1, 0.075, 0.07]], { side: X, paint: cloth, k: 0.03, bone: tb, bump: w.top ? rumpled(0.007, k) : undefined, amp: 0.014 }));
    if (!w.top) {
      // a back that has done nothing else
      for (const s of SIDES) { L.push(limb([s * 0.045, m.chest[1] + 0.15, -0.125], [s * 0.05, m.pelvis[1] + 0.02, -0.105], [[0, 0.03, 0.022], [1, 0.024, 0.02]], { paint: S, k: 0.03, bone: tb }), limb([s * 0.06, m.chest[1] + 0.13, 0.07], [s * 0.15, m.chest[1] + 0.09, 0.05], [[0, 0.045, 0.03], [1, 0.03, 0.025]], { paint: S, k: 0.035, bone: b + 1 }));
        for (let i = 0; i < 5; i++) L.push(rope([[s * 0.03, m.chest[1] + 0.06 - i * 0.034, 0.1], [s * 0.1, m.chest[1] + 0.05 - i * 0.034, 0.088], [s * 0.155, m.chest[1] + 0.07 - i * 0.034, 0.02]], 0.008, { n: 7, paint: S, k: 0.013, bone: b + 1 })); }
      L.push(limb([0, m.pelvis[1] + 0.07, 0], [0, m.pelvis[1] - 0.04, 0], [[0, 0.137 * q, 0.108], [1, 0.135 * q, 0.107]], { side: X, paint: Mt.leather({ kind: 'belt', salt: 0.5 }), k: 0.006, bone: b }));
    }
    for (const s of SIDES) {
      const [th, sh, ua, fa] = s > 0 ? [B.thL, B.shL, B.uaL, B.faL] : [B.thR, B.shR, B.uaR, B.faR], hip = side(m.hip, s), kn = side(m.knee, s), an = side(m.an, s), Sh = side(m.sh, s), El = side(m.el, s), Wr = side(m.wr, s);
      // legs
      if (!w.skirt || k === 0) {
        const p = w.low;
        L.push(limb(V.add(hip, [0, 0.03, 0]), kn, [[0, 0.088, 0.092], [0.5, 0.067, 0.072], [1, 0.055, 0.06]], { paint: p, k: 0.025, bone: [[b, -0.05], [th, 0.18], [th, 0.86], [sh, 1.12]], bump: rumpled(0.006, k + 2), amp: 0.012 }));
        L.push(limb(kn, V.lerp(kn, an, w.boots ? 0.4 : 0.62), [[0, 0.054, 0.059], [0.4, 0.056, 0.062], [1, 0.054, 0.058]], { paint: p, k: 0.015, bone: [[th, -0.08], [sh, 0.12]], bump: rumpled(0.006, k + 4), amp: 0.012 }));
      } else L.push(limb(kn, V.lerp(kn, an, 0.5), [[0, 0.05, 0.055], [1, 0.045, 0.05]], { paint: C.knit, k: 0.012, bone: sh }));
      if (w.boots) L.push(limb(V.lerp(kn, an, 0.3), an, [[0, 0.075, 0.08], [0.12, 0.066, 0.072], [1, 0.05, 0.06]], { paint: C.boot, k: 0.008, bone: sh }));
      else L.push(...leg({ hip, knee: kn, ankle: an, side: s, bones: { pelvis: b, thigh: th, shin: sh }, ...build, muscle: 0.4 }).slice(-1));
      // feet: the lowest on the ground, the others on somebody’s shoulders, toes curled over
      if (!k) {
        if (w.boots) L.push(limb(V.add(an, [0, -0.03, -0.035]), V.add(an, [s * 0.02, -0.045, 0.16]), [[0, 0.046, 0.045], [0.55, 0.05, 0.04], [1, 0.034, 0.026]], { side: X, paint: C.boot, k: 0.02, bone: th + 2 }));
        else L.push(...foot({ ankle: an, heel: V.add(an, [0, -0.085, -0.05]), ball: V.add(an, [s * 0.012, -0.085, 0.115]), toe: V.add(an, [s * 0.018, -0.085, 0.185]), side: s, bones: { shin: sh, foot: th + 2, toes: th + 2 }, ...build }));
      } else L.push(...foot({ ankle: an, heel: V.add(an, [0, -0.062, -0.055]), ball: V.add(an, [s * 0.012, -0.066, 0.085]), toe: V.add(an, [s * 0.02, -0.1, 0.135]), side: s, bones: { shin: sh, foot: sh, toes: sh }, ...build }));
      // arms, up
      const sleeve = w.top && !(k === 0 && !v);
      L.push(...arm({ shoulder: Sh, elbow: El, wrist: Wr, side: s, bones: { trunk: b + 1, clavicle: b + 1, upper: ua, fore: fa, hand: fa }, ...build, muscle: k ? 0.35 : 0.8 }));
      if (sleeve) L.push(ball(Sh, [0.078 * q, 0.07, 0.078], { paint: cloth, k: 0.03, bone: b + 1 }), limb(Sh, V.lerp(Sh, El, 0.98), [[0, 0.07, 0.07], [0.5, 0.061, 0.063], [1, 0.057, 0.058]], { paint: cloth, k: 0.02, bone: [[b + 1, -0.1], [ua, 0.2], [ua, 0.9], [fa, 1.15]], bump: rumpled(0.008, k + 6), amp: 0.015 }),
        limb(El, V.lerp(El, Wr, w.coat ? 0.72 : 0.38), [[0, 0.056, 0.057], [1, w.coat ? 0.055 : 0.06, w.coat ? 0.055 : 0.06]], { paint: cloth, k: 0.014, bone: [[ua, -0.1], [fa, 0.15]], bump: rumpled(0.008, k + 8), amp: 0.015 }));
      const up = k < 2, to = up ? V.add(Wr, [-s * 0.085, 0.045, -0.055]) : V.add(Wr, [-s * 0.02, 0.09, 0.02]);
      L.push(...hand({ wrist: Wr, to, palm: up ? [-s * 0.85, -0.1, -0.5] : [0, 0.25, -1], size: 0.185, side: s, bones: fa, pose: up ? 'claw' : 'flat', ...(up ? { curl: 0.62 } : {}), gaunt: 0.5, skin: S, seed: 3 + k }));
    }
    // coat tails, a shawl
    if (w.coat) for (const s of SIDES) L.push(limb([s * 0.05, m.pelvis[1] + 0.05, -0.04], [s * 0.12, m.pelvis[1] - 0.42, -0.1], [[0, 0.09, 0.075], [0.5, 0.115, 0.07], [1, 0.12, 0.05]], { side: X, paint: cloth, k: 0.018, bone: [[b, 0.3], [s > 0 ? B.thL : B.thR, 0.95]], bump: folds(5, 0.02, m.pelvis[1], m.pelvis[1] - 0.45, 4), amp: 0.028 }));
    if (w.vest) L.push(limb(V.add(m.pelvis, [0, 0.0, 0]), V.add(m.chest, [0, 0.12, 0]), [[0, 0.128 * q, 0.105], [1, 0.166 * q, 0.118]], { side: X, paint: C.wool, k: 0.006, bone: tb }));
    if (w.shawl) L.push(limb(V.add(m.neck, [0, -0.0, -0.005]), V.add(m.chest, [0, -0.02, 0]), [[0, 0.085, 0.085], [0.45, 0.185, 0.13], [1, 0.2, 0.15]], { side: X, paint: C.grey, k: 0.012, bone: b + 1, bump: folds(7, 0.016, m.neck[1], m.chest[1], 5), amp: 0.024 }));
    // a head, bowed: what stands on them stands between their ears. All of them are singing
    const H = [0, m.head[1] + (k < 2 ? 0.075 : 0.065), m.head[2] + 0.085];
    L.push(limb(V.add(m.neck, [0, -0.04, -0.01]), V.add(m.head, [0, 0.03, 0.03]), [[0, 0.06, 0.062], [1, 0.05, 0.056]], { paint: S, k: 0.02, bone: [[b + 1, 0.2], [b + 2, 0.9]] }));
    L.push(...head({ at: H, size: 0.225 * (w.woman ? 0.95 : 1), bones: { head: b + 2, jaw: b + 2 }, jaw: 0.75, eyes: 'closed', ears: !w.woman, teeth: false, face: V.norm([0, -0.5, 1]), ...build }));
    const hair = { c: v ? [0.3, 0.27, 0.22] : [0.1, 0.075, 0.05], rough: 0.55, lay: LAY.kelp, scl: 7 };
    if (w.hat === 'wester') { L.push(limb([0, H[1] + 0.03, H[2] - 0.035], [0, H[1] + 0.115, H[2] - 0.02], [[0, 0.108, 0.115], [0.7, 0.085, 0.09], [1, 0.03, 0.035]], { side: X, paint: C.oil, k: 0.01, bone: b + 2 }), limb([0, H[1] + 0.035, H[2] + 0.02], [0, H[1] - 0.01, H[2] - 0.17], [[0, 0.125, 0.014], [0.6, 0.15, 0.012], [1, 0.11, 0.01]], { side: X, paint: C.oil, k: 0.012, bone: b + 2 })); }
    else if (w.hat === 'cap' || w.hat === 'kerchief') L.push(limb([0, H[1] - 0.03, H[2] - 0.055], [0, H[1] + 0.095, H[2] - 0.01], [[0, 0.09, 0.075], [0.45, 0.103, 0.104], [1, 0.045, 0.05]], { side: X, paint: w.hat === 'cap' ? C.white : C.red, k: 0.01, bone: b + 2, bump: rumpled(0.007, 11), amp: 0.012 }), ball([0, H[1] - 0.05, H[2] - 0.1], [0.05, 0.04, 0.035], { paint: hair, k: 0.02, bone: b + 2 }));
    else if (!w.bald) for (let i = 0; i < 15; i++) { const a = (i / 14 - 0.5) * 3.9 + PI, r = 0.088; L.push(rope([[sin(a) * r * 0.35, H[1] + 0.1, H[2] - 0.02 + cos(a) * r * 0.35], [sin(a) * r, H[1] + 0.045, H[2] - 0.012 + cos(a) * r * 1.08], [sin(a) * r * 1.02, H[1] - 0.06 - 0.03 * hash(i, 1, k), H[2] + cos(a) * r]], t => 0.021 - 0.009 * t, { n: 8, paint: hair, k: 0.008, bone: b + 2 })); }
  });
  // they were lashed together, so that nobody should let go, and after that they grew together
  for (const [k, y0] of [[0, 1.325], [1, 2.575]]) {
    const b = AT[k] + 1, up = AT[k + 1], L = Ls[k];
    for (let j = 0; j < 3; j++) L.push(rope(curve(Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * TAU + j * 0.7, r = 0.235 + 0.02 * sin(a * 2 + j); return [cos(a) * r * 0.98, y0 + 0.06 * j - 0.03 + 0.035 * sin(a + j * 2), sin(a) * r * 0.66 - 0.01]; }), 40), 0.0135, { n: 54, paint: tar, k: 0.006, bone: b }));
    for (const s of SIDES) for (let j = 0; j < 4; j++) { const c = V.add(side(MEN[k + 1].an, s), [0, 0.03 + j * 0.026, 0]); Ls[k + 1].push(ring(c, 0.052, 0.012, { to: [0.06 * s, 1, 0.1 * (j % 2 ? 1 : -1)], paint: tar, k: 0.004, bone: up + (s > 0 ? 4 : 6) })); }
    L.push(rope([[0.2, y0 + 0.03, 0.08], [0.23, y0 - 0.12, 0.12], [0.2, y0 - 0.32, 0.13]], t => 0.0115 - 0.003 * t, { n: 12, paint: tar, k: 0.003, bone: b }));
  }
  const G3 = Ls.map(L => new Group(L.flat(9), { k: 0.004 }));
  for (let i = 0, n = 0; i < 400 && n < 40; i++) {
    const h = q => hash(i, q, 61 + v), low = i % 3, s = h(5) < 0.5 ? 1 : -1, o = V.norm([h(1) - 0.5, 0.3 * (h(2) - 0.5), h(3) - 0.5]), on = G3[low ? low - 1 : 0], c = low === 0 ? [s * 0.13, 0.12 + 0.38 * h(4), 0.0] : low === 1 ? [s * 0.16, 1.32 + 0.12 * h(6), -0.02] : [s * 0.16, 2.58 + 0.1 * h(6), -0.02];
    let q = 0.32, d = 9;
    for (let j = 0; j < 40 && (d = on.d(...V.mad(c, o, q))) > 0.001 && q > 0; j++) q -= max(0.001, d * 0.8);
    if (q <= 0.03 || d > 0.02) continue;
    n++;
    const p = V.mad(c, o, q), r = 0.008 + 0.011 * h(7), bone = low === 0 ? (s > 0 ? 4 : 7) : AT[low - 1] + 1;
    Ls[low ? low - 1 : 0].push(ring(V.mad(p, o, r * 0.35), r * 0.62, r * 0.42, { to: o, k: 0.002, paint: M.barnacle, bone }));
  }
  return join(...Ls.map((L, k) => make(new Group(L.flat(9), { k: 0.004 }), { h: 0.0068 * DR, tris: 2300 / DR, tris2: 430, edge: DR > 1 ? 0 : 0.12, hue: DR > 1 ? 1 : 0, name: 'tower' + v + k })));
}
// the same people again, somewhere else: turned half round they are not known again
const put = (m, i) => {
  const o = { ...m, pos: new Float32Array(m.pos), bi: new Uint8Array(m.bi) }, [x, z] = FEET[i];
  for (let j = 0; j < o.pos.length; j += 3) (o.pos[j] += x), (o.pos[j + 2] += z);
  for (let j = 0; j < o.bi.length; j++) o.bi[j] = m.bw[j] > 0 ? T0 + i * N_TOWER + m.bi[j] : 0;
  return o;
};
// The Clerk. It was his to say when they should stand, and when they should kneel, and Amen after everything. He has forgotten nothing but the end
function clerk() {
  const L = [], gown = Mt.wool({ c: [0.055, 0.05, 0.055], salt: 0.5, seed: 71 }), white = Mt.linen({ c: [0.6, 0.57, 0.5], dirt: 0.35, seed: 72 }), S = skin({ tone: [0.62, 0.57, 0.48], dead: 0.8, wet: 0.5, veins: 0.6, blue: 0.3, seed: 73 }), wig = { c: [0.55, 0.52, 0.45], rough: 0.9, lay: LAY.rope, scl: 11 }, brass = Mt.brass({ c: [0.62, 0.45, 0.2] }), oak = Mt.wood({ kind: 'oak' });
  const [w, c, h] = CLERK;
  L.push(limb(V.add(w, [0, -0.3, 0]), V.add(h, [0, -0.02, -0.01]), [[0, 0.24, 0.2], [0.35, 0.17, 0.13], [0.72, 0.185, 0.125], [0.93, 0.15, 0.1], [1, 0.07, 0.07]], { side: X, paint: gown, k: 0.03, bone: [[4, 0.4], [5, 0.7]], bump: folds(11, 0.018, h[1] - 0.05, w[1] - 0.3, 2), amp: 0.026 }));
  // bands at his neck
  for (const s of SIDES) L.push(limb(V.add(h, [s * 0.018, 0.0, 0.075]), V.add(h, [s * 0.045, -0.17, 0.125]), [[0, 0.02, 0.008], [1, 0.034, 0.007]], { side: X, paint: white, k: 0.004, bone: [[6, 0], [5, 0.3]] }));
  for (const s of SIDES) {
    const A = side(C_SH, s), E = side(C_EL, s), W_ = side(C_WR, s), b = s > 0 ? 7 : 9;
    L.push(limb(A, E, [[0, 0.075, 0.075], [1, 0.08, 0.085]], { paint: gown, k: 0.025, bone: [[5, -0.12], [b, 0.2], [b, 0.9], [b + 1, 1.12]], bump: rumpled(0.01, 3), amp: 0.018 }));
    // sleeves like bells
    L.push(limb(E, V.lerp(E, W_, 0.72), [[0, 0.075, 0.08], [0.5, 0.098, 0.12], [1, 0.115, 0.165]], { paint: gown, k: 0.02, bone: [[b, -0.1], [b + 1, 0.16]], bump: rumpled(0.012, 5), amp: 0.02 }));
    L.push(limb(V.lerp(E, W_, 0.5), W_, [[0, 0.036, 0.036], [1, 0.024, 0.03]], { paint: S, k: 0.006, bone: b + 1 }), ring(V.lerp(E, W_, 0.84), 0.036, 0.012, { to: V.sub(W_, E), paint: white, k: 0.004, bone: b + 1 }));
    L.push(...hand({ wrist: W_, to: V.add(W_, s > 0 ? [-0.03, -0.02, 0.09] : [0.03, -0.01, 0.09]), palm: s > 0 ? [0, -1, 0] : [0.9, 0, 0.1], size: 0.2, side: s, bones: b + 1, ...(s > 0 ? { pose: 'loose', curl: 0.25 } : { curl: 0.85 }), gaunt: 0.8, skin: S, seed: 7 + s }));
  }
  // his face, and under the wig two candle ends where he has read by them so long
  const at = V.add(h, [0, 0.115, 0.035]);
  L.push(limb(V.add(h, [0, -0.07, -0.01]), V.add(h, [0, 0.05, 0.01]), [[0, 0.05, 0.052], [1, 0.045, 0.05]], { paint: S, k: 0.015, bone: 6 }), ...head({ at, size: 0.25, bones: { head: 6, jaw: 6 }, jaw: 1, eyes: 'sunken', ears: false, teeth: true, old: 0.9, gaunt: 0.9, skin: S, seed: 9 }));
  L.push(limb(V.add(at, [0, 0.07, -0.04]), V.add(at, [0, 0.115, 0.0]), [[0, 0.1, 0.1], [1, 0.07, 0.075]], { side: X, paint: wig, k: 0.02, bone: 6 }));
  for (const s of SIDES) for (let i = 0; i < 6; i++) { const y = 0.075 - i * 0.052; L.push(limb(V.add(at, [s * (0.075 + 0.012 * i), y, -0.045]), V.add(at, [s * (0.105 + 0.01 * i), y - 0.006, 0.05 + 0.004 * i]), [[0, 0.029, 0.029], [1, 0.024, 0.024]], { paint: wig, k: 0.012, bone: i > 4 ? 5 : 6, bump: (x, y_, z) => 0.0025 * sin(z * 190), amp: 0.004 })); }
  L.push(limb(V.add(at, [0, 0.06, -0.09]), V.add(at, [0, -0.2, -0.105]), [[0, 0.1, 0.05], [1, 0.12, 0.04]], { side: X, paint: wig, k: 0.02, bone: [[6, 0.5], [5, 1]], bump: (x, y, z) => 0.004 * sin(y * 110), amp: 0.006 }));
  for (const s of SIDES) L.push(ball(V.add(at, [s * 0.036, 0.012, 0.082]), 0.0125, { paint: { c: [1, 0.72, 0.34], rough: 0.3, glow: 2.2, lay: LAY.wax, scl: 6 }, k: 0.002, bone: 6 }));
  // his staff: he knocks with it
  const [sx, , sz] = side(C_WR, -1), g = [sx, 0, sz + 0.05];
  L.push(bar([g[0], DECK + 0.02, g[2]], [g[0], DECK + 2.05, g[2]], 0.0185, 0.0165, { paint: oak, k: 0.002, bone: 11 }), bar([g[0], DECK - 0.03, g[2]], [g[0], DECK + 0.13, g[2]], 0.0245, 0.022, { paint: Mt.iron({ rust: 0.5 }), k: 0.002, bone: 11 }));
  for (const [y, r] of [[2.05, 0.03], [1.62, 0.024], [0.55, 0.023]]) L.push(ring([g[0], DECK + y, g[2]], r * 0.8, 0.009, { paint: brass, k: 0.002, bone: 11 }));
  L.push(ball([g[0], DECK + 2.13, g[2]], [0.042, 0.05, 0.042], { paint: brass, k: 0.004, bone: 11 }), bar([g[0], DECK + 2.17, g[2]], [g[0], DECK + 2.34, g[2]], 0.01, 0.008, { paint: brass, k: 0.004, bone: 11 }), bar([g[0] - 0.055, DECK + 2.27, g[2]], [g[0] + 0.055, DECK + 2.27, g[2]], 0.009, 0.009, { paint: brass, k: 0.004, bone: 11 }));
  return make(new Group(L.flat(9), { k: 0.004 }), { h: 0.006 * DR, tris: 4000 / DR, tris2: 700, edge: DR > 1 ? 0 : 0.1, hue: DR > 1 ? 1 : 0, name: 'clerk' });
}
export default () => {
  if (process.env.CLERK) return { chapelClerk: clerk() };
  const A = tower(0), B = tower(1), H = process.env.FOLK ? null : house(DR);
  if (process.env.FOLK) return { chapelA: A, chapelB: B };
  if (DR > 1 || process.env.PLAIN) return { chapel: join(put(A, 0), put(B, 1), put(B, 2), put(A, 3), clerk(), H), chapelRig: bones };
  const w = wrap({ chapelA: A, chapelB: B, chapelClerk: clerk() }, { name: 'chapelMap', size: 1024 });
  return { chapelFolk: join(put(w.chapelA, 0), put(w.chapelB, 1), put(w.chapelB, 2), put(w.chapelA, 3), w.chapelClerk), chapelMap: w.chapelMap, chapelHouse: H, chapelRig: bones };
};
