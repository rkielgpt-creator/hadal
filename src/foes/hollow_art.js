// ───────────────────────── what the fourteen still wear on their backs ─────────────────────────
// Each cape is sewn for the one who wears it (the key of HOLLOWS), by the painter that sews the Fathomer's own (actors/heroart.js): metres on the cloth, x across from
// its middle, y down from the neck. It is the last thing on them that was theirs, so it says who they were.
//
// w: how wide at the neck, fl: how much wider at the hem, h: how long, all in metres. kind: 0 wool, 1 oilskin, 2 sailcloth. sea: where the wet begins, salt, silt, how ragged
// the hem is. rot: how much of it is gone. dye and fray as in HeroArt.sheet
const CAPES = {
  oxblood: { w: 0.5, fl: 0.6, h: 1.2, rot: 0.55, kind: 0, sea: [0.72, 1.25, 0.95, 1.2], dye: [[0.13, 0.034, 0.042], [0.3, 0.088, 0.068], [0.2, 0.068, 0.086], [0.38, 0.175, 0.135], [0.47, 0.27, 0.205]], fray: [0.29, 0.14, 0.11] },
  black: { w: 0.5, fl: 0.42, h: 1.14, rot: 0.2, kind: 1, sea: [0.5, 0.7, 0.6, 0.5], dye: [[0.066, 0.072, 0.064], [0.158, 0.156, 0.128], [0, 0, 0], [0, 0, 0], [0.42, 0.385, 0.3]], fray: [0.27, 0.25, 0.2] },
  slate: { w: 0.48, fl: 0.5, h: 1.1, rot: 0.5, kind: 0, sea: [0.6, 1.1, 0.8, 1], dye: [[0.118, 0.142, 0.155], [0.245, 0.275, 0.285], [0.165, 0.17, 0.2], [0.3, 0.325, 0.325], [0.43, 0.45, 0.435]], fray: [0.27, 0.29, 0.285] },
  white: { w: 0.5, fl: 0.7, h: 1.26, rot: 0.35, kind: 0, sea: [0.66, 0.8, 1.25, 1], dye: [[0.36, 0.34, 0.285], [0.6, 0.575, 0.49], [0.45, 0.435, 0.34], [0.47, 0.445, 0.37], [0.7, 0.67, 0.58]], fray: [0.55, 0.52, 0.43] },
  sail: { w: 0.56, fl: 0.3, h: 1.0, rot: 0.45, kind: 2, sea: [0.55, 0.9, 1.1, 1.1], dye: [[0.3, 0.25, 0.175], [0.475, 0.41, 0.3], [0.245, 0.215, 0.15], [0, 0, 0], [0.6, 0.55, 0.44]], fray: [0.47, 0.41, 0.3] },
  kelp: { w: 0.44, fl: 0.4, h: 1.05, rot: 0.6, kind: 2, sea: [0.45, 0.3, 0.8, 1.2], dye: [[0.075, 0.07, 0.04], [0.15, 0.135, 0.075], [0.09, 0.1, 0.055], [0, 0, 0], [0.26, 0.23, 0.14]], fray: [0.2, 0.17, 0.1] },
  rust: { w: 0.46, fl: 0.5, h: 0.92, rot: 0.55, kind: 0, sea: [0.5, 1, 1, 1.1], dye: [[0.175, 0.092, 0.058], [0.37, 0.2, 0.12], [0.24, 0.155, 0.1], [0.4, 0.26, 0.175], [0.55, 0.4, 0.28]], fray: [0.37, 0.235, 0.155] },
  blue: { w: 0.52, fl: 0.62, h: 1.24, rot: 0.25, kind: 0, sea: [0.8, 0.95, 0.65, 0.8], dye: [[0.052, 0.074, 0.125], [0.125, 0.17, 0.255], [0.1, 0.105, 0.18], [0.2, 0.245, 0.315], [0.33, 0.375, 0.42]], fray: [0.17, 0.205, 0.265] },
};
const HollowArt = {
  made: new Map(), // who → { art, art2, worn: by how many just now }
  // more yarns than HeroArt's
  SILVER: { c: [0.66, 0.69, 0.68], rough: 0.38, metal: 0.8, grain: 0.14 },
  ROPE: { c: [0.47, 0.385, 0.255], rough: 0.92, metal: 0, grain: 0.3 },
  RED: { c: [0.4, 0.085, 0.06], rough: 0.88, metal: 0, grain: 0.25 },
  TAR: { c: [0.085, 0.072, 0.055], rough: 0.55, metal: 0, grain: 0.25 },
  CREAM: { c: [0.54, 0.48, 0.37], rough: 0.92, metal: 0, grain: 0.25 },
  DARK: { c: [0.13, 0.085, 0.07], rough: 0.94, metal: 0, grain: 0.3 },
  DULL: { c: [0.42, 0.35, 0.24], rough: 0.7, metal: 0.15, grain: 0.2 },
  // letters as a child sews them, in the manner of HeroArt.DIGIT
  LETTER: { J: '202313040302', O: '10212314030110', R: '000410211202;1224', Y: '0012;201214' },
  // who has been given it: { art, art2 }. It is kept a while after he has gone, for he will be back
  take(who, c) {
    let q = this.made.get(who);
    if (!q) {
      const w = [256, 384, 512][R.q] || 512,
        cut = [c.w, c.w + c.fl, c.h],
        S = HeroArt.sheet(w, w * 2, cut, 11 + 37 * HOLLOWS.findIndex(h => h.key === who), Array.from({ length: 10 }, (_, i) => i / 9), c.kind, c);
      S.ravel = { c: c.fray, rough: 0.95, metal: 0, grain: 0.3 };
      S.darn = { ...S.ravel, c: c.dye[2].map((v, i) => 0.5 * v + 0.35 * c.fray[i]) };
      S.own = 7.3 * HOLLOWS.findIndex(h => h.key === who) + 5;
      if (this[who]) this[who](S);
      this.ruin(S, c);
      q = { ...HeroArt.finish(S, c.sea), worn: 0 };
      for (const [k, o] of this.made) if (this.made.size > 3 && !o.worn) (this.made.delete(k), o.art.free(), o.art2.free());
    }
    this.made.delete(who); // the last one asked for stands last
    this.made.set(who, q);
    q.worn++;
    return { art: q.art, art2: q.art2 };
  },
  drop(who) {
    const q = this.made.get(who);
    if (q) q.worn--;
  },
  // ───── lines to sew along: down the side d metres from the edge, and across at depth y
  down: (S, q, d, y0 = 0, y1 = S.cut[2]) => Array.from({ length: 31 }, (_, i) => lerp(y0, y1, i / 30)).map(y => [q * (S.W(y) / 2 - d), y]),
  across: (S, y, d = 0.004, wave = 0.002) => Array.from({ length: 25 }, (_, i) => [(i / 12 - 1) * (S.W(y) / 2 - d), y + wave * sin(i * 1.7 + y * 40)]),
  // whipped down where the sides are turned over
  whip(S, m) {
    const r = S.r;
    for (const q of [-1, 1]) for (let y = 0.004; y < S.cut[2]; y += 0.0088) if (r() > 0.1) HeroArt.yarn(S.on, r, q * (S.W(y) / 2 - 0.0165), y + 0.003, q * (S.W(y) / 2 - 0.0105), y, max(0.0012, S.px * 1.35), 0.46, m, 0.7 + 0.4 * r());
  },
  // big figures and letters, each stroke laid from a few broad threads: strokes as in HeroArt.DIGIT
  mark(S, runs, x, y, s, m, o = {}) {
    runs.forEach((d, i) => {
      for (const run of d.split(';')) {
        const P = [];
        for (let k = 0; k + 1 < run.length; k += 2) P.push([x + (i * 3 + +run[k]) * s * 0.8 + (o.shaky || 0) * (S.r() - 0.5), y + +run[k + 1] * s + (o.shaky || 0) * (S.r() - 0.5)]);
        if (o.running) HeroArt.running(S, P, m, o);
        else HeroArt.laid(S, P, o.rows || 4, m, { couch: null, ...o });
      }
    });
  },
  // a small rope that hangs from (x, y): a few turns of it, and an end that has come open
  rope(S, x, y, l, m, w, lean = 0) {
    const r = S.r, n = 7;
    let [px, py] = [x, y], d = lean;
    for (let i = 0; i < n; i++) {
      d = d * 0.75 + (r() - 0.5) * 0.5;
      const qx = px + (sin(d) * l) / n, qy = py + (cos(d) * l) / n;
      HeroArt.yarn(S.on, r, px, py + 0.003, qx, qy + 0.004, w * 1.7, 0.33, HeroArt.INK, 0.5, 0); // the shade it throws
      HeroArt.yarn(S.on, r, px, py, qx, qy, w, 0.62, m, 0.9 + 0.2 * r(), 0, 130);
      (px = qx), (py = qy);
    }
    for (let i = 0; i < 6; i++) HeroArt.loose(S, px + (r() - 0.5) * w, py, 0.014 + 0.012 * r(), m, max(0.0011, S.px * 1.3), 0.7, (i - 2.5) * 0.25);
  },
  // what is gone: moth holes, tears up from the hem along the threads, ribbons, ends that hang
  ruin(S, c) {
    const A = HeroArt, { r, W } = S, H = c.h, M = S.ravel, hard = c.kind === 1;
    if (!hard) A.running(S, this.across(S, H - 0.045, 0.02), M, { step: 0.0095, fill: 0.55 });
    for (let i = 0; i < 34 * c.rot; i++) {
      const y = lerp(0.12, H * 0.97, sqrt(r())), x = (r() - 0.5) * 0.92 * W(y);
      A.hole(S, x, y, 0.0014 + 0.0085 * c.rot * r() ** 3, r() * 3, 1 + r());
    }
    // two or three that nobody stitched
    for (let i = 0; i < 1 + 4 * c.rot; i++) {
      const x = ((i + 0.25 + 0.5 * r()) / (1 + 4 * c.rot) - 0.5) * W(H) * 0.9, y = H * (0.86 - 0.42 * c.rot * r()), w = 0.012 + 0.03 * c.rot * r(), k = W(y) / W(H);
      A.tear(S, x, H + 0.01, w, x * k + (r() - 0.5) * 0.02, y, 0.0045, hard ? 0.3 : 0.6);
      for (let j = 0; j < 9 * !hard; j++) {
        const v = lerp(y, H, 0.1 + 0.85 * r()), t = (v - y) / (H - y), q = lerp(x * k, x, t), s = r() < 0.5 ? -1 : 1;
        A.loose(S, q + s * w * 0.5 * t, v, 0.012 + 0.03 * r(), M, S.px * 1.6, 0.6, s * -0.7);
      }
    }
    for (let i = 0; i < 17; i++) {
      const x = ((i + 0.2 + 0.6 * r()) / 17 - 0.5) * W(H), d = H * (0.015 + c.rot * (0.2 * r() * r() + 0.08 * abs(sin(i * 1.9 + c.h * 9))));
      A.tear(S, x, H + 0.01, 0.006 + 0.022 * r(), x + (r() - 0.5) * 0.014, H - d, 0.0045);
    }
    if (hard) return;
    for (let i = 0; i < 44; i++) {
      const y = H - 0.012 - 0.16 * c.rot * r() * r();
      A.loose(S, (r() - 0.5) * 0.98 * W(y), y, 0.02 + 0.055 * r(), M, S.px * 1.7, 0.45);
    }
  },
  // ───── the last one: the order's own cape, as the Fathomer's. Where the name stood somebody has taken out every stitch
  last(S) {
    const A = HeroArt, { GOLD, OLD } = A, H = S.cut[2], r = S.r;
    S.lost = 0.13;
    for (const q of [-1, 1]) {
      A.laid(S, this.down(S, q, 0.0195), 1, GOLD, { z: 0.46, turn: 200, fat: 1.35, every: 3 });
      A.laid(S, this.down(S, q, 0.053), 2, OLD, { z: 0.44, every: 3 });
      const n = 22, P = H / n;
      A.scroll(S, (t, b) => [q * (S.W(t * P) / 2 - 0.0265 - b * 0.034), t * P], n, 0.0066, GOLD);
      for (let i = 1; i < 40; i++) { const y = (i / 40) * H, l = i % 4 ? 0.008 : 0.017; A.laid(S, [[q * (S.W(y) / 2 - 0.0585), y], [q * (S.W(y) / 2 - 0.0585 - l), y]], i % 4 ? 1 : 2, OLD, { z: 0.42, couch: null }); }
    }
    A.sign(S, 0, 0.43, 0.105, { line: 0.004, few: R.q < 1 });
    for (const q of [-1, 1]) A.waves(S, (t, b) => [q * (0.27 - t * 0.056), 0.75 - b * 0.052], 4, OLD, { lean: q * 1.15, z: 0.48 });
    // the wool under the name never saw the sun: it is as red as on the first day, and holes stand where the needle went
    for (let i = 0; i < 11; i++) {
      const x = (i - 5) * 0.024 + (i > 4 ? 0.012 : -0.006), y = 0.172 + 0.003 * sin(i);
      for (const [a, b, c, d] of [[-0.007, -0.014, -0.006, 0.014], [0.006, -0.014, 0.007, 0.013], [-0.007, i % 2 ? 0 : -0.013, 0.006, i % 3 ? 0.001 : 0.012]]) {
        A.yarn(S.on, r, x + a, y + b, x + c, y + d, 0.0046, 0.24, { c: [0.41, 0.085, 0.07], rough: 0.96, metal: 0, grain: 0.1 }, 0.9 + 0.2 * r());
        for (const [u, v] of [[a, b], [c, d]]) A.hole(S, x + u, y + v, 0.0011, r() * 3);
      }
      if (r() < 0.4) A.loose(S, x, y + 0.012, 0.018 + 0.02 * r(), GOLD, max(0.0012, S.px * 1.4), 0.7);
    }
    A.patch(S, -0.2, 0.92, 0.09, 0.1, 0.12, [0.3, 0.27, 0.21], 1, A.TWINE);
    A.patch(S, 0.29, 0.62, 0.06, 0.075, -0.1, [0.15, 0.17, 0.17], 2, A.LINEN);
    this.whip(S, A.TWINE);
  },
  // ───── nothing to use against him: a night sky, every star where it belongs, and no ornament that is not one
  rafe(S) {
    const A = HeroArt, { SILVER } = this, { r, W } = S, H = S.cut[2], stars = [];
    S.lost = 0.02;
    for (const q of [-1, 1]) {
      A.laid(S, this.down(S, q, 0.019), 2, SILVER, { z: 0.46, every: 3 });
      A.laid(S, this.down(S, q, 0.046), 1, SILVER, { z: 0.44, turn: 200, fat: 1.4, every: 3 });
      for (let y = 0.012; y < H; y += 0.0165) A.yarn(S.on, r, q * (W(y) / 2 - 0.0255), y, q * (W(y) / 2 - 0.041), y + 0.011, S.g * 1.5, 0.5, SILVER, 0.75 + 0.3 * r());
    }
    for (let k = 0; k < 900 && stars.length < 64; k++) {
      const y = lerp(0.07, H * 0.93, r()), x = (r() - 0.5) * (W(y) - 0.15), big = r();
      if (stars.every(s => hypot(s[0] - x, s[1] - y) > 0.058)) stars.push([x, y, big > 0.86 ? 0.03 : big > 0.5 ? 0.015 : 0.009]);
    }
    // lines from each to the next one of its figure
    const taken = new Set();
    stars.forEach(([x, y, s], i) => {
      if (s < 0.012 && r() < 0.4) return;
      const near = stars.map((q, j) => [hypot(q[0] - x, q[1] - y), j]).filter(q => q[1] !== i && !taken.has(min(i, q[1]) * 99 + max(i, q[1]))).sort((a, b) => a[0] - b[0]).slice(0, 1 + (s > 0.02));
      for (const [d, j] of near) if (d < 0.15) { taken.add(min(i, j) * 99 + max(i, j)); const [u, v] = stars[j]; A.running(S, [[lerp(x, u, 0.018 / d), lerp(y, v, 0.018 / d)], [lerp(u, x, 0.014 / d), lerp(v, y, 0.014 / d)]], SILVER, { step: 0.0105, fill: 0.55, w: max(0.0012, S.px * 1.2) }); }
    });
    for (const [x, y, s] of stars) {
      const a0 = r() * 0.5;
      if (s > 0.02) for (let k = 0; k < 8; k++) { const a = a0 + (k / 8) * TAU, L = k % 2 ? s * 0.62 : s, at = (b, d) => [x + sin(b) * d, y - cos(b) * d]; A.satin(S, [at(a, L), at(a + 0.42, s * 0.3), [x, y], at(a - 0.42, s * 0.3)], a + 0.8, k % 2 ? SILVER : A.GOLD, { z: 0.54, k: 1.05, whole: 1 }); }
      else for (let k = 0; k < 3; k++) { const a = a0 + (k / 3) * PI, l = s * (k ? 0.8 : 1.1); A.yarn(S.on, r, x - sin(a) * l, y - cos(a) * l, x + sin(a) * l, y + cos(a) * l, max(0.0017, S.px * 1.6), 0.5 + 0.04 * k, SILVER, 0.9 + 0.25 * r()); }
    }
    // the moon of the night he went down
    const X = 0.03, Y = 0.3, R0 = 0.062, arc = (R1, dx, from, to) => Array.from({ length: 25 }, (_, i) => { const a = lerp(from, to, i / 24); return [X + dx + sin(a) * R1, Y - cos(a) * R1]; });
    A.satin(S, [...arc(R0, 0, -0.35, PI + 0.35), ...arc(R0 * 0.86, -0.034, PI + 0.1, -0.1)], 0.5, A.GOLD, { z: 0.54 });
    A.laid(S, arc(R0 * 1.05, 0, -0.35, PI + 0.35), 1, A.OLD, { z: 0.6, every: 3 });
    A.darn(S, 0.2, 0.82, 0.03, 0.036);
    this.whip(S, A.TWINE);
  },
  // ───── the other side: Ilse wears it inside out. All one sees of the sign is the back of it, knots and long threads from one figure to the next
  ilse(S) {
    const { SILVER, DULL, CREAM } = this, A = Object.assign(Object.create(HeroArt), { GOLD: DULL, OLD: { ...DULL, c: [0.32, 0.27, 0.19] }, BROWN: { ...DULL, c: [0.24, 0.2, 0.15] }, LIGHT: { ...DULL, c: [0.55, 0.49, 0.35] }, INK: HeroArt.PAD }), { r, W } = S, H = S.cut[2], Y = 0.36, s = 0.092;
    S.lost = 0.06;
    A.sign(S, 0, Y, s, { few: 1, line: 0.004 });
    for (let i = 0; i < 130; i++) {
      const a = r() * TAU, b = a + (r() - 0.5) * 2.4, p = (0.35 + 1.35 * r()) * s, q = (0.35 + 1.35 * r()) * s, x = sin(a) * p, y = Y - cos(a) * p;
      A.yarn(S.on, r, x, y, sin(b) * q, Y - cos(b) * q, max(0.0013, S.px * 1.35), 0.55, r() < 0.7 ? DULL : CREAM, 0.75 + 0.4 * r(), 1);
      if (i % 4 === 0) { A.satin(S, A.circle(x, y, 0.0036, 8), a, DULL, { z: 0.64, whole: 1 }); A.loose(S, x, y, 0.012 + 0.024 * r(), DULL, max(0.0012, S.px * 1.3), 0.9, (r() - 0.5) * 2); }
    }
    // the seams she was never meant to show: a raw edge, felted, and the stitches over it
    for (const x of [-0.118, 0.124]) {
      const line = Array.from({ length: 31 }, (_, i) => { const y = (i / 30) * H; return [x * (W(y) / W(0)) + 0.002 * sin(i), y]; });
      A.laid(S, line, 5, { ...S.ravel, c: S.stuff.dye[1] }, { couch: null, z: 0.4, g: 0.0032, fat: 1.35 });
      const P = A.even(line, 0.0105);
      for (const [u, v] of P) if (r() > 0.06) A.yarn(S.on, r, u - 0.0105, v + 0.004, u + 0.0095, v - 0.003, max(0.0013, S.px * 1.35), 0.6, SILVER, 0.6 + 0.3 * r());
    }
    // the stripes of the cloth itself
    for (const [y, n, m] of [[H - 0.3, 3, CREAM], [H - 0.272, 9, S.stuff.dye[0]], [H - 0.23, 3, CREAM], [H - 0.13, 2, CREAM]]) HeroArt.laid({ ...S, lost: -0.35 }, this.across(S, y, 0.013, 0.0012), n, m.c ? m : { c: m, rough: 0.95, metal: 0, grain: 0.15 }, { couch: null, z: 0.32, g: 0.0032 });
    A.patch(S, 0.02, 0.075, 0.075, 0.034, 0.02, [0.5, 0.46, 0.36], 0, HeroArt.TWINE);
    HeroArt.number(S, -0.004, 0.067, 34, 0.0034, HeroArt.INK);
    A.patch(S, -0.21, 0.79, 0.07, 0.095, -0.12, [0.2, 0.17, 0.13], 2, HeroArt.LINEN);
  },
  // ───── a knot, a step, a breath: Maud's own line, sewn on from her neck to the ground. Beside every knot a stitch for the step and a ring for the breath. The last ones have no ring
  maud(S) {
    const A = HeroArt, { ROPE, RED } = this, { r, W } = S, H = S.cut[2];
    S.lost = 0.02;
    for (const q of [-1, 1]) {
      A.laid(S, this.down(S, q, 0.021), 3, RED, { z: 0.44, couch: null });
      A.laid(S, this.down(S, q, 0.062), 1, RED, { z: 0.44, couch: null, fat: 1.5 });
      const n = 34;
      for (let i = 0; i < n; i++) { const y = ((i + 0.5) / n) * H, e = q * (W(y) / 2 - 0.029), f = q * (W(y) / 2 - 0.056), k = (H / n) * 0.42; A.satin(S, [[e, y - k], [f, y], [e, y + k]], 0.1, RED, { z: 0.44, k: 0.95 }); }
    }
    const way = A.bend([[0.07, 0.01], [0.015, 0.13], [0.1, 0.28], [0.03, 0.42], [-0.13, 0.52], [-0.05, 0.68], [0.14, 0.78], [0.08, 0.93], [-0.11, 1.0], [-0.09, 1.13], [0.02, 1.25]], 90);
    A.laid(S, way.map(([x, y]) => [x + 0.0035, y + 0.0045]), 3, { ...A.PAD, c: [0.2, 0.175, 0.13] }, { z: 0.3, couch: null, g: 0.0042, fat: 1.5 });
    A.laid({ ...S, lost: -0.5 }, way, 2, ROPE, { z: 0.6, turn: 115, g: 0.0043, fat: 1.35, couch: null });
    const K = A.even(way, 0.118);
    K.forEach(([x, y], i) => {
      if (!i) return;
      A.satin(S, A.circle(x, y, 0.0135, 18, 1.15), 0.7, ROPE, { z: 0.72, whole: 1 });
      A.satin(S, A.circle(x + 0.002, y - 0.001, 0.0075, 12, 1.4), -0.7, ROPE, { z: 0.8, whole: 1, k: 1.12 });
      for (const d of [-0.004, 0.0035]) A.yarn(S.on, r, x - 0.016, y + d * 2, x + 0.016, y - d, max(0.0021, S.px * 1.9), 0.86, RED, 1 + 0.2 * r());
      A.loose(S, x - 0.015, y + 0.004, 0.022 + 0.016 * r(), RED, max(0.0015, S.px * 1.5), 0.6, -0.5);
      const u = x + (x > 0 ? -0.052 : 0.05);
      for (const d of [0, 0.0105]) A.yarn(S.on, r, u - 0.009, y + d - 0.004, u + 0.007, y + d - 0.006, max(0.0026, S.px * 2), 0.5, RED, 0.9 + 0.2 * r());
      if (i < K.length - 4) A.laid({ ...S, lost: -0.3 }, A.circle(u + (x > 0 ? -0.031 : 0.031), y, 0.0095, 16), 1, RED, { z: 0.48, couch: null, fat: 1.35 });
    });
    A.darn(S, 0.21, 0.55, 0.036, 0.03);
    A.patch(S, -0.27, 0.86, 0.075, 0.09, 0.15, [0.42, 0.37, 0.27], 1, A.TWINE);
    this.whip(S, A.TWINE);
  },
  // ───── everything gets the pole first: the corner of a sail, with its seams, its reefing lines and the number of the boat. And holes, all of one size, where she tried it out
  aldith(S) {
    const A = HeroArt, { ROPE, TAR } = this, { r, W } = S, H = S.cut[2], CLOTH = { c: [0.46, 0.4, 0.29], rough: 0.92, metal: 0, grain: 0.2 };
    S.lost = -0.12;
    // number first: paint, long before the cloth was cut
    this.mark({ ...S, lost: 0.03 }, [A.DIGIT[4], A.DIGIT[1], A.DIGIT[7]], -0.17, 0.4, 0.043, TAR, { rows: 5, z: 0.31, g: 0.0042, fat: 1.25 });
    for (const x of [-0.19, 0, 0.19]) {
      const line = d => Array.from({ length: 21 }, (_, i) => [x * (1 + (i / 20) * 0.35) + d + 0.0012 * sin(i * 1.3 + x * 9), (i / 20) * H]);
      A.laid(S, line(0), 1, CLOTH, { couch: null, z: 0.36, fat: 1, g: 0.021 });
      for (const d of [-0.0085, 0.0085]) A.running(S, line(d), A.TWINE, { step: 0.0105, fill: 0.62, w: max(0.0014, S.px * 1.4), z: 0.52 });
    }
    // the rope along the edges, held with a turn round each strand
    for (const q of [-1, 1]) {
      A.laid({ ...S, lost: -0.6 }, this.down(S, q, 0.009), 1, ROPE, { z: 0.66, turn: 95, g: 0.012, fat: 1, couch: null });
      for (let y = 0.01; y < H; y += 0.021) if (r() > 0.08) A.yarn(S.on, r, q * (W(y) / 2 - 0.0165), y + 0.004, q * (W(y) / 2 - 0.0015), y - 0.003, max(0.0017, S.px * 1.6), 0.8, A.TWINE, 0.8 + 0.3 * r());
    }
    for (const y of [0.245, 0.66]) {
      A.patch(S, 0, y, W(y) - 0.045, 0.047, 0, [0.44, 0.385, 0.285], 1, A.TWINE);
      const n = y < 0.5 ? 5 : 6;
      for (let i = 0; i < n; i++) {
        const x = ((i + 0.5) / n - 0.5) * (W(y) - 0.1) + 0.006 * (r() - 0.5);
        A.laid({ ...S, lost: -0.6 }, A.circle(x, y, 0.0098, 18), 2, ROPE, { z: 0.6, g: 0.0036, couch: null });
        A.hole(S, x, y, 0.0045, 0, 1);
        if (r() < 0.78) this.rope(S, x, y + 0.004, 0.1 + 0.09 * r(), ROPE, 0.0082, (r() - 0.5) * 0.5);
      }
    }
    for (const [x, y] of [[0.07, 0.4], [0.105, 0.468], [0.035, 0.505], [0.142, 0.545], [-0.232, 0.52], [-0.09, 0.795], [0.215, 0.36], [0.05, 0.86]]) A.hole(S, x, y, 0.0105, r(), 1.02);
    A.patch(S, -0.235, 0.86, 0.1, 0.11, 0.08, [0.33, 0.3, 0.235], 1, TAR);
    A.patch(S, 0.24, 0.8, 0.085, 0.075, -0.13, [0.22, 0.21, 0.18], 2, A.LINEN);
  },
  // ───── so good at this: a blanket from home. Every patch by another hand, and the sign, his own work, for he was too young to be given one
  jory(S) {
    const A = HeroArt, { CREAM, DARK, RED } = this, r = S.r, H = S.cut[2];
    S.lost = -0.1;
    this.stripes(S, [[H - 0.25, 5, DARK], [H - 0.215, 3, CREAM], [H - 0.18, 5, DARK]]);
    A.patch(S, 0.17, 0.2, 0.1, 0.115, 0.1, [0.42, 0.38, 0.29], 2, RED);
    A.patch(S, -0.21, 0.36, 0.085, 0.075, -0.18, [0.15, 0.2, 0.22], 0, A.LINEN);
    A.patch(S, -0.17, 0.6, 0.13, 0.105, 0.07, [0.3, 0.09, 0.075], 1, A.LINEN);
    A.patch(S, 0.24, 0.52, 0.08, 0.12, 0.05, [0.24, 0.245, 0.17], 2, A.TWINE);
    A.patch(S, 0.1, 0.71, 0.12, 0.085, -0.09, [0.38, 0.33, 0.24], 0, A.TWINE);
    A.patch(S, -0.27, 0.79, 0.07, 0.07, 0.2, [0.17, 0.16, 0.19], 1, A.LINEN);
    // the lamp and the winds, as well as he could
    const o = { step: 0.0135, fill: 0.76, w: max(0.0036, S.px * 2.2) }, X = 0, Y = 0.345, at = (a, d) => [X + sin(a) * d + 0.004 * (r() - 0.5), Y - cos(a) * d + 0.004 * (r() - 0.5)];
    A.running(S, Array.from({ length: 19 }, (_, i) => at((i / 17) * TAU, 0.052 + 0.005 * sin(i * 2.2))), CREAM, o);
    for (let k = 0; k < 8; k++) A.running(S, [at((k / 8) * TAU + 0.08 * sin(k * 5), 0.064), at((k / 8) * TAU + 0.08 * sin(k * 5), k % 2 ? 0.094 : 0.118)], CREAM, o);
    A.running(S, [[X - 0.018, Y + 0.024], [X - 0.021, Y - 0.014], [X, Y - 0.034], [X + 0.021, Y - 0.012], [X + 0.018, Y + 0.025], [X - 0.02, Y + 0.024]], RED, o);
    A.yarn(S.on, r, X, Y - 0.012, X + 0.002, Y + 0.012, max(0.006, S.px * 3), 0.6, A.LIGHT, 0.55, 1);
    this.mark(S, ['J', 'O', 'R', 'Y'].map(l => this.LETTER[l]), -0.122, 0.105, 0.0165, CREAM, { running: 1, step: 0.0105, fill: 0.8, w: max(0.0034, S.px * 2.1), shaky: 0.007 });
    this.fringe(S);
  },
  // ───── saving it: a cup, and in the cup one swallow of light. Under it how often he did not drink
  edric(S) {
    const A = HeroArt, { CREAM, DARK } = this, { r, W } = S, H = S.cut[2], X = 0.012, Y = 0.3, cup = v => lerp(0.066, 0.03, smooth(0.15, 1, v) ** 1.6);
    S.lost = -0.02;
    this.stripes(S, [[0.055, 2, DARK], [H - 0.3, 4, CREAM], [H - 0.262, 7, DARK], [H - 0.22, 2, CREAM], [H - 0.12, 4, DARK]]);
    const side = q => Array.from({ length: 17 }, (_, i) => [X + q * cup(i / 16), Y + (i / 16) * 0.088]);
    A.satin(S, [...side(-1), ...side(1).reverse()], 0.25, { ...A.OLD, c: [0.42, 0.29, 0.15] }, { z: 0.46 });
    for (const q of [-1, 1]) A.laid(S, side(q), 2, A.GOLD, { z: 0.6, every: 3 });
    A.laid(S, A.circle(X, Y, 0.0125, 40, 5.3), 2, A.GOLD, { z: 0.62, every: 3 });
    A.satin(S, A.circle(X, Y + 0.0015, 0.0095, 30, 5.6), 1.57, { ...A.INK, c: [0.05, 0.045, 0.04] }, { z: 0.42, whole: 1 });
    A.satin(S, A.circle(X + 0.006, Y + 0.0045, 0.0052, 20, 4.6), 1.5, A.LIGHT, { z: 0.5, whole: 1 });
    A.laid(S, [[X, Y + 0.088], [X, Y + 0.135]], 5, A.GOLD, { z: 0.56 });
    A.satin(S, A.circle(X, Y + 0.108, 0.012, 16, 1.25), 0.3, A.OLD, { z: 0.66 });
    A.satin(S, [[X - 0.045, Y + 0.152], [X - 0.016, Y + 0.133], [X + 0.016, Y + 0.133], [X + 0.045, Y + 0.152], [X + 0.04, Y + 0.158], [X - 0.04, Y + 0.158]], 0.1, A.GOLD, { z: 0.54 });
    for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) {
      const y = 0.515 + j * 0.043, x = (i - 3) * 0.042 + 0.006 * (r() - 0.5);
      if (j === 3 && i > 3) continue;
      for (let k = 0; k < 4; k++) A.yarn(S.on, r, x + k * 0.0068 - 0.011, y - 0.012 + 0.002 * r(), x + k * 0.0068 - 0.011 + 0.002 * (r() - 0.5), y + 0.012, max(0.0019, S.px * 1.7), 0.46, CREAM, 0.75 + 0.35 * r());
      if (j < 3 || i < 3) A.yarn(S.on, r, x - 0.017, y + 0.009, x + 0.016, y - 0.008, max(0.0019, S.px * 1.7), 0.52, CREAM, 0.75 + 0.35 * r());
    }
    A.patch(S, -0.22, 0.55, 0.075, 0.11, 0.06, [0.33, 0.29, 0.21], 0, A.TWINE);
    A.patch(S, 0.24, 0.27, 0.07, 0.07, -0.14, [0.12, 0.14, 0.15], 1, A.LINEN);
    A.darn(S, 0.2, 0.68, 0.04, 0.04);
    this.fringe(S);
  },
  stripes(S, L) {
    for (const [y, n, m] of L) HeroArt.laid({ ...S, lost: -0.35 }, this.across(S, y, 0.006, 0.0012), n, { ...m, grain: 0.12 }, { couch: null, z: 0.33, g: 0.0034, fat: 1.15 });
  },
  // a blanket's own end: its warp knotted in small bunches
  fringe(S) {
    const A = HeroArt, { r, W } = S, H = S.cut[2];
    for (let i = 0; i < 40; i++) if (r() > 0.25) { const x = ((i + 0.5) / 40 - 0.5) * W(H) * 0.97, y = H - 0.05; A.yarn(S.on, r, x - 0.004, y, x + 0.004, y + 0.001, 0.0062, 0.62, S.ravel, 1.1, 1); for (let k = 0; k < 3; k++) A.yarn(S.on, r, x + (k - 1) * 0.0025, y + 0.003, x + (k - 1) * 0.006 + 0.003 * (r() - 0.5), H, max(0.0022, S.px * 1.7), 0.52, S.ravel, 0.85 + 0.35 * r(), 0, 210); }
  },
  // ───── wants to be in close: dried weed tied on in rows, like thatch, on an old net. It keeps the cold out and nobody hears him come
  tobias(S) {
    const A = HeroArt, { r, W } = S, H = S.cut[2], ROWS = 9;
    const C = [[0.165, 0.145, 0.06], [0.245, 0.195, 0.08], [0.31, 0.225, 0.1], [0.12, 0.13, 0.06], [0.2, 0.12, 0.055], [0.37, 0.31, 0.17]];
    for (let j = ROWS - 1; j >= 0; j--) {
      const y0 = 0.012 + (j / ROWS) * H * 0.95, n = round(W(y0) / 0.0135), low = H / ROWS;
      for (let i = 0; i < n; i++) {
        const c = C[(r() * r() * C.length) | 0], m = { c, rough: 0.34 + 0.3 * r(), metal: 0, grain: 0.22 }, x0 = ((i + 0.5 + 0.7 * (r() - 0.5)) / n - 0.5) * W(y0), l = low * (1.25 + 0.7 * r()), w = 0.0085 + 0.0075 * r(), k = (W(y0 + l) / W(y0) - 1) * x0, bow = (r() - 0.5) * 0.02, N = 4, z = 0.4 + 0.12 * r(), b = 0.75 + 0.5 * r();
        const at = t => [x0 + k * t + bow * sin(t * 2.6 + i), y0 + l * t];
        // the shade it throws on the row below
        A.yarn(S.on, r, ...at(0.6).map((v, a) => v + 0.003 * !a), ...at(1.0).map((v, a) => v + 0.004), w * 1.3, 0.2, { ...A.INK, c: [0.05, 0.044, 0.025] }, 1, 0);
        for (let q = 0; q < N; q++) {
          const [ax, ay] = at(q / N), [bx, by] = at((q + 1) / N), t = q / N;
          A.yarn(S.on, r, ax, ay, bx, by, w * (0.75 + 0.45 * sin(PI * (t + 0.12))) * (q === N - 1 ? 0.62 : 1), z + 0.08 * t, m, b * (0.6 + 0.75 * t), 0);
          if (w > 0.011) A.yarn(S.on, r, ax, ay, bx, by, max(0.0014, S.px * 1.1), z + 0.12 * t + 0.02, m, b * 0.55, 0);
        }
      }
      // the cord each row is tied to
      A.laid({ ...S, lost: -0.6 }, this.across(S, y0 + 0.006, 0.006, 0.003), 1, this.ROPE, { couch: null, z: 0.62, g: 0.005, turn: 150 });
      for (let i = 0; i < n; i += 2) if (r() > 0.2) { const x = ((i + 0.5) / n - 0.5) * W(y0); A.yarn(S.on, r, x - 0.003, y0 + 0.012, x + 0.004, y0 - 0.001, max(0.0018, S.px * 1.5), 0.72, this.ROPE, 0.7 + 0.4 * r()); }
    }
  },
  // ───── manners: an old master's oilskin. One stripe for every ten years, buttons polished until the last morning, mended before it was torn
  osmund(S) {
    const A = HeroArt, { TAR } = this, { r, W } = S, H = S.cut[2], EDGE = { c: [0.13, 0.13, 0.112], rough: 0.34, metal: 0, grain: 0.12 };
    S.lost = -0.3;
    // the shoulder cape over it: its edge, and the shade under that
    const lip = d => Array.from({ length: 33 }, (_, i) => { const u = i / 16 - 1; return [u * W(0.36) * 0.5, 0.375 - 0.05 * u * u + d + 0.0015 * sin(i * 1.9)]; });
    A.laid(S, lip(0.011), 3, A.INK, { couch: null, z: 0.24, g: 0.0075, fat: 1.4 });
    A.laid(S, lip(0), 1, EDGE, { couch: null, z: 0.66, g: 0.0095, fat: 1.2 });
    A.running(S, lip(-0.0125), A.TWINE, { step: 0.0072, fill: 0.62, z: 0.5 });
    A.running(S, lip(-0.0185), A.TWINE, { step: 0.0072, fill: 0.62, z: 0.5 });
    // the seam down the back, and the buttons that close the vent
    const back = d => Array.from({ length: 21 }, (_, i) => [d + 0.001 * sin(i * 1.7), lerp(0.4, H, i / 20)]);
    A.laid(S, back(0), 1, EDGE, { couch: null, z: 0.46, g: 0.017, fat: 1 });
    A.laid(S, back(0.0095), 1, A.INK, { couch: null, z: 0.24, g: 0.005 });
    for (const d of [-0.0065, 0.0055]) A.running(S, back(d), A.TWINE, { step: 0.0075, fill: 0.62, z: 0.52 });
    for (let i = 0; i < 4; i++) {
      const x = -0.026, y = 0.64 + i * 0.105;
      A.satin(S, A.circle(x + 0.0015, y + 0.003, 0.0145, 20), 0.4, A.INK, { z: 0.3, whole: 1 });
      A.satin(S, A.circle(x, y, 0.0125, 20), 0.9, { ...A.GOLD, c: [0.72, 0.53, 0.25] }, { z: 0.62, whole: 1 });
      A.laid(S, A.circle(x, y, 0.0112, 18), 1, A.GOLD, { z: 0.78, couch: null, fat: 1.3 });
      A.yarn(S.on, r, x + 0.013, y, x + 0.034, y + 0.001, 0.0045, 0.6, TAR, 1.2, 1);
    }
    for (let i = 0; i < 4; i++) for (const q of [-1, 1]) A.laid(S, [[0.19 + q * 0.044, 0.79 + i * 0.022], [0.19, 0.807 + i * 0.022]], 3, i === 3 ? { ...A.OLD, metal: 0.4 } : A.OLD, { z: 0.52, every: 3 });
    A.patch(S, -0.19, 0.76, 0.078, 0.1, 0.02, [0.105, 0.108, 0.092], 0, A.TWINE);
    A.patch(S, 0.2, 0.56, 0.06, 0.055, -0.03, [0.12, 0.116, 0.095], 0, A.TWINE);
    for (const q of [-1, 1]) for (const d of [0.012, 0.019]) A.running(S, this.down(S, q, d), A.TWINE, { step: 0.0075, fill: 0.62, z: 0.46 });
    A.running(S, this.across(S, H - 0.035, 0.012), A.TWINE, { step: 0.0075, fill: 0.62, z: 0.46 });
  },
};
