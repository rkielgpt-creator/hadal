// The Shroud Topman. He worked aloft. When he died they sewed him into his hammock with two round shot at his feet, and put the last stitch through his nose, to be sure.
import { Group, cut } from '../sdf.mjs';
import { join, make, sheet } from '../mesh.mjs';
import { wrap } from '../atlas.mjs';
import { hang } from '../drape.mjs';
import { LAY, M, TAU, V, ball, bar, box, clamp, curve, fbm, hash, lerp, limb, mix, noise, ring, rope, smooth, stain } from './_parts.mjs';
import * as Mt from '../matter.mjs';
import { EL, EYES, KN, LE, LINK, N_CHAIN, N_SHEET, SH, SHEET, S_LINK, bones, bot, top, weigh } from './topman/_rig.mjs';
const { sin, cos, abs, max, min, exp, hypot, PI, sign } = Math, DR = +process.env.DRAFT || 1, SIDES = [1, -1];

export { bones };
const seg = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)); return hypot(x - a[0] - dx * t, y - a[1] - dy * t); };
// the whalebone that keeps the cloth spread, from his fists and his elbows to the holes in its edge
const RIBS = [[KN, [1.84, 1.16], EYES[2]], [KN, [1.4, 1.2], EYES[1]], [EL, [0.74, 1.2], EYES[0]]].map(l => l.map((p, i) => [p[0], p[1], i ? -0.012 : 0]));
const at = (p, s) => [p[0] * s, p[1], p[2]];
// how much of a bone lies behind the cloth here: he has lain against it for a very long time, and it has taken him in
export function bone(x, y) {
  const X = abs(x);
  let k = 0;
  const on = (d, r) => (k = max(k, smooth(r * 1.35, r * 0.55, d)));
  // ribs, breastbone, spine, basin
  for (let i = 0; i < 8; i++) { const y0 = 1.545 - i * 0.052, w = 0.165 - 0.004 * (i - 3) ** 2 * 0.6, f = X / w; if (f < 1.05 && (i < 6 || X > 0.05)) on(abs(y - (y0 - 0.075 * f * f + 0.02 * f)), 0.0125); }
  if (y > 1.28 && y < 1.55) on(X, 0.019);
  if (y > 1.02 && y < 1.6) on(X, 0.013 + 0.006 * (((y * 38) % 1) > 0.4 ? 1 : 0));
  on(seg(X, y, [0.02, 1.585], [0.19, 1.615]), 0.012);
  on(abs(hypot((X - 0.07) / 0.075, (y - 1.075) / 0.062) - 0.72) * 0.07, 0.02);
  on(seg(X, y, [0.05, 1.02], [0.02, 0.99]), 0.018);
  // legs, side by side
  for (const [a, b, r] of [[[0.1, 1.02], [0.055, 0.6], 0.021], [[0.052, 0.57], [0.045, 0.2], 0.014], [[0.066, 0.55], [0.055, 0.2], 0.008], [[0.055, 0.59], [0.055, 0.57], 0.03]]) on(seg(X, y, a, b), r);
  // arms and what they hold out
  for (const [a, b, r] of [[SH, EL, 0.019], [[EL[0], EL[1] + 0.008], [KN[0] - 0.1, KN[1] + 0.008], 0.011], [[EL[0], EL[1] - 0.014], [KN[0] - 0.1, KN[1] - 0.014], 0.013]]) on(seg(X, y, a, b), r);
  for (const l of RIBS) for (const i of [0, 1]) on(seg(X, y, l[i], l[i + 1]) * 1.5, 0.014);
  // a skull, with the places where nothing is
  const q = hypot(X / 0.082, (y - 1.86) / 0.1), j = hypot(X / 0.05, (y - 1.765) / 0.075);
  if (min(q, j) < 1.15) { k = max(k, 0.75 * smooth(1.12, 0.9, min(q, j))); for (const [d, r] of [[hypot(X - 0.033, (y - 1.848) * 1.1), 0.021], [hypot(x, (y - 1.815) * 0.8), 0.011], [hypot(x * 0.8, y - 1.768), 0.026]]) k *= smooth(r * 0.7, r * 1.25, d); }
  return k;
}
export default () => {
  // his stain has come through behind as well: the spine, the shoulder blades, and all of it the colour of tea
  const stained = (t, k, warm) => { t.c = t.c.map((v, i) => v * lerp(1, [0.86, 0.72, 0.5][i], warm) * lerp(1, [0.36, 0.25, 0.16][i], k)); }, damp = p => smooth(0.4, 0.62, fbm(p[0] * 5, p[1] * 3.2, p[2] * 5, 3, 8));
  const old = Mt.sailcloth({ c: [0.6, 0.56, 0.46], mildew: 0.45, salt: 0.45, dirt: 0.6, seed: 33, mark(t) {
      const [x, y] = t.p, X = abs(x), sp = y > 0.95 && y < 1.62 ? smooth(0.03, 0.012, X) * (0.55 + 0.45 * smooth(0.25, 0.5, abs(((y * 24) % 1) - 0.5) * 2)) : 0, bl = smooth(0.03, 0.012, abs(hypot((X - 0.09) / 0.055, (y - 1.46) / 0.085) - 1) * 0.06) * 0.6;
      stained(t, 0.8 * max(sp, bl, X < 0.12 && y < 1 ? 0.7 * bone(x, y) : 0, X > 0.24 ? 0.6 * bone(x, y) : 0), 0.7 * exp(-((hypot(x, (y - 1.25) * 0.5) / 0.4) ** 2)));
      t.c = t.c.map(v => v * lerp(1, 0.6, damp(t.p)));
    } }), bag = Mt.sailcloth({ c: [0.6, 0.555, 0.45], mildew: 0.3, salt: 0.35, dirt: 0.6, seed: 35, mark(t) {
      const [x, y, z] = t.p, f = smooth(0.0, 0.05, z), k = f * bone(x / 1.16, 1.8 + (y - 1.8) / 1.14), m = smooth(0.062, 0.028, hypot(x, (y - 1.764) * 0.9)) * f, e = max(...SIDES.map(s => smooth(0.036, 0.014, hypot(x - s * 0.039, (y - 1.852) * 1.2)))) * f;
      stained(t, min(1, 0.26 * k * (1 - e) + 0.8 * e + 0.97 * m + 0.35 * smooth(1.7, 1.65, y)), 0.3 + 0.35 * f);
      t.c = t.c.map(v => v * lerp(1, 0.72, damp(t.p)));
    } }), cord = Mt.hemp({ r: 0.012, tar: 0.75, salt: 0.4 }), twine = mix(M.rope, { c: [0.1, 0.075, 0.05], rough: 0.7 }), irons = Mt.iron({ rust: 0.75 }), brass = Mt.brass({ c: [0.6, 0.44, 0.2] });
  // ───── who is in there. The cloth will be let fall on him, and he is seen himself from behind
  const man = (skin, k) => {
    const L = [], o = { paint: skin, k };
    L.push(limb([0, 1.06, -0.005], [0, 1.62, -0.012], [[0, 0.135, 0.1], [0.2, 0.108, 0.078], [0.5, 0.155, 0.112], [0.8, 0.175, 0.1], [1, 0.1, 0.075]], { side: [1, 0, 0], ...o }));
    L.push(limb([0, 1.6, -0.01], [0, 1.75, 0.005], [[0, 0.06, 0.06], [1, 0.05, 0.055]], o));
    for (const s of SIDES) {
      L.push(limb([s * 0.07, 1.06, 0], [s * 0.052, 0.58, 0.035], [[0, 0.085, 0.09], [0.6, 0.058, 0.066], [1, 0.05, 0.056]], o), ball([s * 0.052, 0.585, 0.052], [0.042, 0.05, 0.045], o));
      L.push(limb([s * 0.052, 0.58, 0.03], [s * 0.042, 0.2, -0.005], [[0, 0.048, 0.054], [0.35, 0.047, 0.055], [1, 0.032, 0.036]], o));
      // toes down
      L.push(limb([s * 0.042, 0.215, -0.02], [s * 0.04, 0.085, 0.075], [[0, 0.036, 0.042], [0.6, 0.042, 0.032], [1, 0.034, 0.02]], o));
      L.push(ball(at(SH, s), [0.066, 0.062, 0.066], o));
      L.push(limb(at(SH, s), at(EL, s), [[0, 0.055, 0.058], [0.4, 0.045, 0.05], [1, 0.038, 0.04]], o), ball(at(EL, s), [0.042, 0.04, 0.046], o));
      L.push(limb(at(EL, s), [s * (KN[0] - 0.1), KN[1] + 0.005, 0.004], [[0, 0.04, 0.042], [0.3, 0.04, 0.044], [1, 0.026, 0.03]], o));
      // fists, closed on the cloth
      L.push(ball([s * (KN[0] - 0.02), KN[1], 0.012], [0.058, 0.05, 0.042], o));
      for (let i = 0; i < 4; i++) L.push(ball([s * (KN[0] + 0.035), KN[1] + 0.036 - i * 0.024, 0.026], [0.018, 0.0135, 0.02], { paint: skin, k: k * 0.4 }));
      RIBS.forEach((l, i) => L.push(rope(l.map(p => at(p, s)), t => lerp(0.0165, 0.01, t), { n: 14, paint: skin, k: k * 0.7, i })));
    }
    if (!skin) return L;
    // a face in a bag: brow, nose, cheeks, and a mouth that is trying to breathe. The folds run to where it is tied, and into his mouth
    const f = (x, y, z) => [x * 1.16, 1.8 + (y - 1.8) * 1.14, 0.004 + z * 1.16], r = (...l) => l.map(v => v * 1.16), M_ = f(0, 1.768, 0.1);
    const bump = (x, y, z) => {
      const a = Math.atan2(x, z), t = Math.atan2(x * 1.1, y - M_[1]), d = hypot(x, (y - M_[1]) * 0.9), front = smooth(0.02, 0.08, z);
      return 0.0052 * sin(a * 15 + 2.4 * noise(x * 9, y * 5, z * 9, 2)) * (smooth(1.71, 1.655, y) + 0.7 * smooth(1.9, 1.965, y)) + 0.0042 * sin(t * 9 + 3 * noise(x * 13, y * 13, 1, 4)) * front * smooth(0.03, 0.045, d) * smooth(0.105, 0.06, d)
        + 0.0026 * front * sin((x * 0.5 + abs(x) * 1.2 + (y - 1.8) * 1.6) * 120 + 5 * noise(x * 11, y * 11, 3, 6)) * smooth(0.02, 0.05, abs(x)) * smooth(0.1, 0.06, abs(x)) + 0.0024 * noise(x * 26, y * 26, z * 26, 9);
    }, P = (q, more) => ({ paint: bag, k: 0.045 * q, bump, amp: 0.012, ...more });
    L.push(ball(f(0, 1.862, -0.004), r(0.082, 0.1, 0.1), P(1)), limb(f(0, 1.87, 0.03), f(0, 1.722, 0.05), [[0, 0.079, 0.079], [0.55, 0.066, 0.061], [1, 0.044, 0.046]], P(0.8)), limb([0, 1.75, -0.005], [0, 1.6, -0.008], [[0, 0.066, 0.068], [0.6, 0.056, 0.058], [1, 0.068, 0.066]], P(0.8)));
    for (const s of SIDES) L.push(bar(f(s * 0.012, 1.876, 0.096), f(s * 0.054, 1.872, 0.074), 0.0165, 0.014, P(0.5)), ball(f(s * 0.05, 1.818, 0.07), r(0.022, 0.02, 0.022), P(0.6)), cut(ball(f(s * 0.034, 1.845, 0.116), r(0.024, 0.017, 0.032), { k: 0.022 })));
    L.push(limb(f(0, 1.874, 0.088), f(0, 1.816, 0.128), [[0, 0.013, 0.014], [0.7, 0.0165, 0.018], [1, 0.02, 0.0165]], P(0.42)), ball(f(0, 1.718, 0.08), r(0.028, 0.02, 0.023), P(0.6)));
    L.push(cut(ball(M_, r(0.027, 0.03, 0.05), { k: 0.02 })));
    return L;
  };
  const inside = new Group([...man(null, 0.03), ...SIDES.flatMap(s => [
    ...Array.from({ length: 6 }, (_, i) => { const y = 1.535 - i * 0.05; return rope([[0.012 * s, y, 0.1], [0.08 * s, y - 0.012, 0.098 + (i > 0 ? 0.008 : 0)], [0.145 * s, y - 0.045, 0.062]], 0.0105, { n: 8, k: 0.012 }); }),
    bar([s * 0.02, 1.592, 0.07], [s * 0.17, 1.625, 0.05], 0.013, 0.012, { k: 0.012 }), ball([s * 0.098, 1.105, 0.068], [0.028, 0.04, 0.026], { k: 0.02 }),
  ])], { k: 0.03 });
  if (process.env.MAN) return { topman: make(inside, { h: 0.006, tris: 30000, tris2: 0, hue: 1, touch: v => (v.c = [0.6, 0.6, 0.6]) }), topmanRig: bones };
  // ───── his hammock, let fall on him
  const Xu = (u, v = 0) => { const q = 2 * u - 1, a = abs(q); return sign(q) * (2.56 - 0.32 * v * smooth(0.55, 1, a)) * (0.42 * a + 0.58 * a ** 2.1); }, slack = (x, y) => 1.022 + 0.05 * exp(-((x / 0.34) ** 2));
  const lv = +process.env.LV || (DR > 1.3 ? 3 : 4), nu = 80, nv = 44;
  const G = hang({
    name: 'shroud', body: inside, cloth: 'wetlinen', stuff: { bend: 0.017, thick: 0.0026, cling: 6, skew: 26 }, down: [0, 0, -1], current: [0, 0, -5], levels: lv, grow: 0, cell: 0.008, steps: [500, 700, 1800],
    pieces: [{
      name: 'shroud', nu: nu / 2, nv: nv / 2,
      flat: (u, v) => { const x = Xu(u, v), a = top(Xu(u)), b = bot(Xu(u, 1)); const y = lerp(a, b, v), q = exp(-((x / 0.17) ** 4)); return [x * 1.02 + 0.024 * Math.tanh(x / 0.12), -(y - 0.9) * slack(x) - 0.03 * q * smooth(1.1, 1.62, y)]; },
      at: (u, v) => { const x = Xu(u, v), a = top(Xu(u)), b = bot(Xu(u, 1)), y = lerp(a, b, v), e = 4 * v * (1 - v); return [x, y, lerp(-0.004, 0.08 + 0.18 * exp(-((x / 0.36) ** 4)), min(1, e * 2.6))]; },
      pin: (u, v) => {
        const x = Xu(u, v), a = top(Xu(u)), b = bot(Xu(u, 1)), y = lerp(a, b, v);
        if (v === 0 || v === 1 || u === 0 || u === 1) return [x, y, -0.004 - 0.02 * smooth(1.3, 2.6, abs(x)) + (v === 0 ? 0.07 * exp(-((x / 0.105) ** 4)) : 0)];
        return false;
      },
    }],
  });
  // ───── what it looks like: panels sewn together, a man's stain, patches, the wet and the salt of all that way up
  const P2 = [[0.95, 1.2, 0.17, 0.12, 0.3, 0], [-1.62, 1.12, 0.2, 0.15, -0.2, 1], [-0.62, 0.72, 0.12, 0.16, 0.12, 0], [1.98, 0.98, 0.13, 0.11, 0.5, 1]];
  const canvas = (t, x, y, s) => {
    const X = abs(x), b = bone(x, y), n = fbm(x * 3.1, y * 3.1, 2, 4, 5), m = noise(x * 21, y * 21, 7, 3), d = min(LE(x) - y, y - bot(x)), e = smooth(0.05, 0.005, d);
    let h = 0, c = [0.6, 0.56, 0.46].map((v, i) => v * (0.8 + 0.36 * n + 0.07 * m));
    // cloths two feet wide, and the double seams between them
    const w = 0.44, q = ((x + 9 * w + 0.22) % w) - w / 2, sm = min(abs(q - 0.012), abs(q + 0.012));
    if (X > 0.3) { h += 0.0016 * smooth(0.017, 0.012, abs(q)); c = V.mul(c, 1 - 0.3 * smooth(0.004, 0.001, abs(abs(q) - 0.016)) - 0.12 * smooth(0.016, 0.012, abs(q))); if ((y * 60) % 1 < 0.55) c = V.mul(c, 1 - 0.3 * smooth(0.0035, 0.001, sm)); }
    // reef bands: a strip more of it, where the points go through
    for (const f of [0.27, 0.56]) { const r = abs(lerp(LE(x), bot(x), f) - y); if (X > 0.36 && X < 2.35) { h += 0.0014 * smooth(0.04, 0.034, r); c = V.mul(c, 1 - 0.1 * smooth(0.04, 0.034, r) - 0.25 * smooth(0.005, 0.001, abs(r - 0.036))); } }
    // patches out of something else
    for (const [px, py, pw, ph, a, k] of P2) { const dx = (x - px) * cos(a) + (y - py) * sin(a), dy = (y - py) * cos(a) - (x - px) * sin(a), r = max(abs(dx) - pw / 2, abs(dy) - ph / 2) + 0.004 * noise(x * 40, y * 40, 1, 2); if (r < 0.004) { h += 0.002; c = V.mul(k ? [0.16, 0.2, 0.27] : [0.42, 0.3, 0.17], 0.7 + 0.6 * n); } c = V.mul(c, 1 - 0.45 * smooth(0.008, 0.001, abs(r + 0.009)) * ((dx * 45 + dy * 45) % 1 > 0.4 ? 1 : 0.2)); }
    // the man in it
    c = c.map((v, i) => v * lerp(1, [0.4, 0.3, 0.2][i], 0.86 * b * (0.85 + 0.25 * m)));
    const near = exp(-((hypot(x, (y - 1.3) * 0.62) / 0.36) ** 2));
    c = c.map((v, i) => v * lerp(1, [0.86, 0.72, 0.52][i], 0.75 * near));
    // wet edges, mildew, salt
    const wet = smooth(0.35, 0.62, fbm(x * 2.2, y * 2.2, 9, 3, 8) + 0.35 * e);
    c = c.map((v, i) => v * lerp(1, [0.5, 0.52, 0.5][i], 0.6 * wet));
    const mold = smooth(0.5, 0.72, noise(x * 46, y * 46, 3, 6) * 0.6 + n * 0.7) * smooth(0.3, 0.7, fbm(x * 1.6, y * 1.6, 5, 3, 12));
    c = V.lerp(c, [0.1, 0.105, 0.075], 0.7 * mold);
    const salt = smooth(0.03, 0, abs(fbm(x * 2.6, y * 2.6, 4, 3, 21) - 0.47)) * 0.5;
    c = V.lerp(c, [0.74, 0.73, 0.68], salt * 0.55);
    t.c = c;
    t.rough = lerp(0.9, 0.5, wet * 0.7);
    t.metal = 0;
    t.soft = 0.55;
    t.lay = LAY.cloth;
    t.scl = 9;
    // his light: brightest under his ribs
    t.glow = clamp((1.05 * exp(-((hypot(x, (y - 1.4) * 0.72) / 0.33) ** 2)) + 0.34 * exp(-((X / 1.5) ** 2)) * smooth(0.1, 0.7, y) + 0.8 * exp(-((hypot(x, y - 1.8) / 0.09) ** 2))) * (1 - 0.35 * b) * (1 - 0.5 * e));
    return h;
  };
  const cloth = G.mesh({ tris: 12600 / DR, tris2: 3000, edge: 0.17, thick: 0.004, hem: 0.022, slub: 1, wear: 0.4, damp: 0.3, dirt: false, salt: false, bones: p => weigh(p),
    look: (t, k) => { const p = t.p || k.p, h = t.h || 0; const g = canvas(t, p[0], p[1], k.inside); t.h = h + g; } });
  // against his chest nobody sees the inside of it
  const hide = L => { const out = []; for (let i = 0; i < L.length; i += 3) { const v = [L[i], L[i + 1], L[i + 2]]; if (v.every(j => cloth.par[j * 3 + 2] % 4 === 1 && abs(cloth.pos[j * 3]) < (cloth.pos[j * 3 + 1] > 1.7 ? 0.085 : cloth.pos[j * 3 + 1] > 1.1 ? 0.12 : 0.07))) continue; out.push(...v); } return Uint32Array.from(out); };
  cloth.idx = hide(cloth.idx);
  if (cloth.idx2) cloth.idx2 = hide(cloth.idx2);
  // ───── the back of him, wound tight, and laced
  const L = man(old, 0.045), face = new Group(L, { k: 0.045 }), on = (x, y, dz = 0) => { let z = -0.26; for (let i = 0; i < 40 && face.d(x, y, z) > dz; i++) z += max(0.0012, (face.d(x, y, z) - dz) * 0.8); return [x, y, z]; };
  L.push(cut(box([0, 1.06, 0.4], [2.6, 0.545, 0.392], 0.004, { k: 0.006 })));
  for (let i = 0; i < 15; i++) { const y = 1.63 - i * 0.041; L.push(ball(V.add(on(0, y), [0, 0, 0.008]), [0.015, 0.014, 0.014], { paint: old, k: 0.016 })); }
  for (const s of SIDES) L.push(limb(V.add(on(s * 0.06, 1.55), [0, 0, 0.012]), V.add(on(s * 0.1, 1.38), [0, 0, 0.012]), [[0, 0.018, 0.012], [1, 0.012, 0.008]], { paint: old, k: 0.03 }));
  const Z = [];
  for (let i = 0; i <= 44; i++) { const y = 1.62 - i * 0.031, w = 0.026 * (i % 2 ? 1 : -1); Z.push(on(w + 0.03, y, 0.001)); }
  L.push(rope(Z, 0.0062, { n: 150, paint: twine, k: 0.003 }));
  // turns of line round his ankles, his knees, his waist, his throat
  for (const [y, n, r] of [[0.225, 5, 0.0115], [0.4, 3, 0.0105]]) for (let j = 0; j < n; j++) L.push(rope(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * TAU, Y = y + (j - (n - 1) / 2) * r * 1.9 + 0.004 * sin(a * 2 + j), c = [0, Y, 0.012 * (y > 0.3 ? 1 : 0)], u = [cos(a), 0, sin(a)]; let q = 0.13; for (let k = 0; k < 24; k++) { const d = face.d(...V.mad(c, u, q)); q -= max(0.0008, d * 0.8); if (d < 0.002) break; } return V.mad(c, u, q + 0.003); }), r, { n: 44, paint: cord, k: 0.003 }));
  for (const [y, n, r] of [[0.7, 2, 0.01], [1.17, 3, 0.011], [1.655, 0, 0.0095]]) for (let j = 0; j < n; j++) {
    const Y = y + (j - (n - 1) / 2) * r * 1.9, T = Array.from({ length: 13 }, (_, i) => { const a = PI * (0.06 + 0.88 * (i / 12)); return on(cos(a) * (Y < 0.3 ? 0.074 : Y < 0.7 ? 0.098 : Y < 1.3 ? 0.108 : 0.055), Y + 0.006 * sin(a * 3 + j), -0.002); });
    L.push(rope(T, r, { n: 26, paint: cord, k: 0.003 }));
  }
  // and three turns round his neck, with the bag drawn into them
  for (let j = 0; j < 3; j++) L.push(rope(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * TAU; return [cos(a) * 0.063, 1.633 + j * 0.0205 + 0.004 * sin(a * 2 + j), -0.004 + sin(a) * 0.066]; }), 0.0118, { n: 44, paint: cord, k: 0.003 }));
  for (const [x, l] of [[0.03, 0.17], [0.012, 0.11]]) L.push(rope([[x, 1.64, 0.066], [x + 0.012, 1.6, 0.095], [x + 0.03, 1.64 - l, 0.112]], t => 0.0098 - 0.002 * t, { n: 9, paint: cord, k: 0.003 }));
  // a rope sewn round the whole edge of it, and brass in the corners
  for (const s of SIDES) {
    const edge = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
    L.push(rope(edge(40, t => { const x = 0.065 + 2.495 * t; return [s * x, LE(x), -0.006 - 0.02 * smooth(1.3, 2.6, x) + 0.03 * smooth(0.16, 0.08, x)]; }), t => 0.0175 - 0.004 * t, { n: 90, paint: cord, k: 0.004 }));
    L.push(rope(edge(18, t => { const x = 2.56 - 0.32 * t; return [s * x, lerp(1.3, bot(x), smooth(0, 0.25, t)), -0.024]; }), 0.0115, { n: 40, paint: cord, k: 0.004 }));
    L.push(rope(edge(40, t => { const x = 0.11 + 2.13 * t; return [s * x, bot(x), -0.006 - 0.02 * smooth(1.3, 2.6, x)]; }), 0.0115, { n: 100, paint: cord, k: 0.004 }));
    for (const [i, [x, y]] of EYES.entries()) {
      const c = [s * x, y - 0.02, -0.008 - 0.02 * smooth(1.3, 2.6, x)];
      L.push(ring(c, i === 2 ? 0.029 : 0.021, i === 2 ? 0.012 : 0.0095, { to: [0, 0, 1], paint: brass, k: 0.004 }));
      if (i < 2) L.push(rope([V.add(c, [0, -0.012, 0]), V.add(c, [s * 0.02, -0.1, 0.01]), V.add(c, [s * 0.012, -0.24, -0.012])], t => 0.0085 - 0.003 * t, { n: 10, paint: cord, k: 0.003 }));
    }
    // reef points, on both sides of the cloth
    for (const [q, f] of [0.27, 0.56].entries()) for (let i = 0; i < 6; i++) {
      const x = 0.56 + i * 0.33 + 0.1 * q, y = lerp(LE(x), bot(x), f), l = 0.19 + 0.09 * hash(i, q, s + 3);
      if (x > 2.3) continue;
      for (const z of [1, -1]) L.push(rope([[s * x, y, -0.05 + 0.05 * z], [s * (x + 0.004), y - 0.03, -0.045 + 0.075 * z], [s * (x + 0.02 * (hash(i, q, 5) - 0.5)), y - l, -0.045 + 0.06 * z]], 0.0085, { n: 8, paint: cord, k: 0.002 }));
    }
  }
  // where it was gathered at his head: cords, and the iron they hung him up by
  for (let i = 0; i < 7; i++) { const a = (i / 6 - 0.5) * 1.7; L.push(rope([[sin(a) * 0.05, 1.972 - 0.02 * abs(sin(a)), 0.0 + 0.045 * cos(a * 1.8)], [sin(a) * 0.06, 2.06, -0.03], [0, 2.2, -0.045]], 0.0072, { n: 9, paint: cord, k: 0.003 })); }
  L.push(ring([0, 2.235, -0.047], 0.036, 0.0105, { to: [1, 0, 0.3], paint: irons, k: 0.003 }));
  // ───── the last stitch, and the seam up his front
  const S = [], Fc = (x, y, up = 0) => { let z = 0.3; for (let i = 0; i < 50 && face.d(x, y, z) > up; i++) z -= max(0.0012, (face.d(x, y, z) - up) * 0.8); return [x, y, z]; }, F = (x, y, up = 0.004) => { if (y > 1.6) return Fc(x, y, up); let u = 0.5 + x * 0.44, v = clamp((top(x) - y) / (top(x) - bot(x))), q; for (let i = 0; i < 7; i++) { q = G.at('shroud', u, v); u = clamp(u - (q.p[0] - x) * 0.4); v = clamp(v + (q.p[1] - y) * 0.5); } return V.mad(q.p, q.n[2] < 0 ? V.mul(q.n, -1) : q.n, up); };
  for (let i = 0; i < 47; i++) { const y = 0.6 + i * 0.03; if (y > 1.58) break; const w = 0.024 + 0.006 * hash(i, 1, 1); S.push(rope([F(-w, y + (i % 2 ? 0.02 : -0.02), 0), F(0, y, 0.008), F(w, y - (i % 2 ? 0.02 : -0.02) + 0.008 * hash(i, 2, 1), 0)], 0.0052, { n: 6, paint: twine, k: 0.001 })); }
  const nose = F(0, 1.8 + 0.018 * 1.14, 0.002);
  S.push(rope([V.add(nose, [-0.024, 0.004, -0.02]), V.add(nose, [-0.012, 0.004, 0.0]), V.add(nose, [0.0, 0.0, 0.007]), V.add(nose, [0.013, -0.003, 0.001]), V.add(nose, [0.025, -0.002, -0.02])], 0.0062, { n: 18, paint: twine, k: 0.002 }));
  S.push(ball(V.add(nose, [0.002, -0.002, 0.012]), 0.0115, { paint: twine, k: 0.004 }));
  for (const s of SIDES) S.push(rope([V.add(nose, [0, -0.002, 0.012]), V.add(nose, [s * 0.016, -0.03, 0.02]), V.add(nose, [s * 0.026, -0.078, 0.0])], 0.0048, { n: 9, paint: twine, k: 0.002 }));
  for (let i = 0; i < 5; i++) { const y = 1.862 + i * 0.027, w = 0.018; S.push(rope([F(-w, y + 0.008, 0), F(0, y, 0.007), F(w, y - 0.008, 0)], 0.0048, { n: 6, paint: twine, k: 0.001 })); }
  // ───── a fathom and a half of chain, and two thirty-two pound shot in nets of cord
  const C = [];
  C.push(ring([0, 0.075, 0.0], 0.034, 0.0115, { to: [0, 0, 1], paint: irons }));
  for (let i = 0; i < N_CHAIN * 2; i++) {
    const y = 0.06 - (i + 0.5) * LINK * 0.5 + 0.0, a = i % 2 ? [0, 0, 1] : [1, 0, 0], l = LINK * 0.5 * 0.68, sd = i % 2 ? [1, 0, 0] : [0, 0, 1], w = 0.023;
    C.push(rope(Array.from({ length: 13 }, (_, j) => { const t = (j / 12) * TAU; return V.add([0, y, 0], V.add(V.mul(sd, cos(t) * w), [0, sin(t) * l, 0])); }), 0.0105, { n: 22, paint: irons, k: 0.001 }));
    void a;
  }
  const shotY = 0.06 - 12 * LINK - 0.11, shot = (c, sd) => {
    C.push(ball(c, 0.098, { paint: mix(irons, {}), k: 0.002 }));
    for (let i = 0; i < 4; i++) { const a = (i / 4) * PI + sd, u = [cos(a), 0, sin(a)]; C.push(rope(Array.from({ length: 17 }, (_, j) => { const t = (j / 16) * TAU; return V.add(c, V.add(V.mul(u, sin(t) * 0.101), [0, cos(t) * 0.101, 0])); }), 0.0075, { n: 26, paint: cord, k: 0.002 })); }
    C.push(ring(V.add(c, [0, 0.012, 0]), 0.101, 0.0075, { to: [0, 1, 0], paint: cord, k: 0.002 }), ring(V.add(c, [0, 0.112, 0]), 0.018, 0.0085, { to: [1, 0, 0], paint: cord, k: 0.003 }));
  };
  const k = 0.004, back = make(new Group(L, { k }), { h: 0.0072 * DR, tris: 7600 / DR, tris2: 1500, edge: DR > 1 ? 0 : 0.14, hue: DR > 1 ? 1 : 0, name: 'back' });
  const sewn = make(new Group(S, { k: 0.001 }), { h: 0.0042 * DR, tris: 1500 / DR, tris2: 160, hue: DR > 1 ? 1 : 0, name: 'sewn' });
  shot([0, shotY, 0], 0.2);
  const one = C.splice(-6);
  const chain = make(new Group(C, { k: 0.001 }), { h: 0.0062 * DR, tris: 2300 / DR, tris2: 420, hue: DR > 1 ? 1 : 0, name: 'chain' });
  const balls = [0, 1].map(i => { const g = make(new Group(one, { k: 0.002 }), { h: 0.0075 * DR, tris: 620 / DR, tris2: 160, hue: DR > 1 ? 1 : 0, name: 'shot' }), n = g.pos.length / 3; g.bi = new Uint8Array(n * 4); g.bw = new Float32Array(n * 4); for (let j = 0; j < n; j++) { g.bi[j * 4] = 48 + i; g.bw[j * 4] = 1; if (i) { g.pos[j * 3 + 1] += 3 * LINK - 0.03; } } return g; });
  for (const m of [back, sewn, chain]) {
    const n = m.pos.length / 3;
    m.bi = new Uint8Array(n * 4);
    m.bw = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      const p = [m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]], X = abs(p[0]);
      let W = weigh(p);
      if (m === back && p[1] > 1.96) W = p[1] > 2.12 ? [[8, 1]] : [[7, smooth(1.96, 2.04, p[1])], [5, 1 - smooth(1.96, 2.04, p[1])]];
      W.forEach(([b, w], j) => { m.bi[i * 4 + j] = b; m.bw[i * 4 + j] = w; });
    }
    if (m !== back) continue;
    // and from behind it shines too, a little
    for (let i = 0; i < n; i++) { const x = m.pos[i * 3], y = m.pos[i * 3 + 1]; if (m.lay[i] === LAY.cloth) m.mat[i * 4 + 2] = 0.5 * exp(-((hypot(x, (y - 1.4) * 0.72) / 0.36) ** 2)), (m.mat[i * 4 + 3] = 0.4); }
  }
  const lines = SIDES.map((s, q) => { const g = sheet(5, 18, (u, v) => { const r = v > 0.94 ? 0.021 : 0.0125 - 0.003 * v; return [s * EYES[2][0] + cos(u * TAU) * r, EYES[2][1] - 0.03 - v * S_LINK * N_SHEET, -0.02 - sin(u * TAU) * r]; }, (u, v) => { const k = 0.7 + 0.4 * sin((u * TAU + v * 190) * 1); return { c: [0.27 * k, 0.21 * k, 0.13 * k], rough: 0.9, lay: LAY.rope, scl: 9, bones: (t => { const i = min(N_SHEET - 1, Math.floor(t)), f = t - i, b = SHEET + q * N_SHEET; return i < N_SHEET - 1 && f > 0.7 ? [[b + i, 1 - (f - 0.7) / 0.6], [b + i + 1, (f - 0.7) / 0.6]] : f < 0.3 && i ? [[b + i, 0.5 + f / 0.6], [b + i - 1, 0.5 - f / 0.6]] : [[b + i, 1]]; })(v * N_SHEET) }; }); return g; });
  const all = join(cloth, back, sewn, chain, ...balls, ...lines);
  if (DR > 1 || process.env.PLAIN) return { topman: all, topmanRig: bones };
  return { ...wrap({ topman: all }, { name: 'topmanMap', size: 1024, fine: p => (hypot(p[0], p[1] - 1.8) < 0.24 ? 2.1 : abs(p[0]) < 0.4 ? 1.35 : 0.85) }), topmanRig: bones };
};
