// ───────────────────────── the air of a place: its light, its fog, what floats in it. A region or a room gives a `look`; whatever it leaves out is as below ─────────────────────────
const LOOK = {
  L: [0.3, 0.8, 0.52], // towards the sea light
  LC: [1.9, 3.5, 3.6], // its colour
  shaft: [1, 1, 1], // tint of the shafts only
  god: 1, // strength of the shafts
  fogA: [0.0032, 0.012, 0.0165], // fog away from the light, and towards it
  fogB: [0.03, 0.108, 0.122],
  fogD: 0.0195, // thickness
  haze: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // three sheets of it over the country, from 25, 55 and 105 metres on: the colour of each, and how much it hides
  low: [0, 0, 0, 0], // smoke on the ground: how it glows from the fires in it, and how much of the light from above it keeps out
  mist: [0.42, 1.7, 0.42, 0], // how the fog lies: everywhere, extra on the ground, how fast that thins upward; and how high the eye stands over the country, 0 to 1 (G.lofty): then it is dark to look down
  ambU: [0.115, 0.27, 0.285], // light from above and from below in the shade
  ambD: [0.03, 0.052, 0.05],
  ambS: [0.05, 0.07, 0.11], // the colour of the shade itself, where walls keep the light of the sea out: nothing one can walk on is ever black
  ringC: [0.25, 0.95, 1],
  exp: 1,
  sat: 1.06,
  con: 0.55, // contrast
  nets: 1, // how strong the bright threads are that the sea's light draws on the ground, against its evenness: on white ground a third is plenty
  tintS: [-0.008, 0.006, 0.013], // added to shadows, added to lights
  tintH: [0.018, 0.008, -0.014],
  skyK: 1,
  seaK: 1, // how bright the underside of the hanging sea is, against its haze. Key sees to it that it stays darker than the land
  rimK: 1, // light behind whatever is alive
  wet: 0.8,
  heat: 0, // shimmer in the distance, 0 to 1
  silt: [0.085, 0.092, 0.086],
  dust: [0, 0, 0], // what feet and falling things raise. Black: it is the silt of the place, a little lighter
  bornC: [1, 0.425, 0.1], // the seam that runs over new ground, and the colder sparks that wait in the silt ahead of it
  bornD: [0.1, 0.42, 0.46],
  stirC: [0.12, 0.72, 1.05], // the light that is in the water itself, and only seen in the dark (stir.js)
  sway: [0.9, 1], // the current: heading in radians, strength
  canopy: 0, // leaves overhead, 0 to 1: the light comes only through the holes
  // amounts in the air, 1 is plenty
  motes: 1,
  rain: 1,
  embers: 0,
  spores: 0,
  soot: 0,
  snow: 0,
  petals: 0,
  bubbles: 0,
};
// colours of what floats, if a region wants others:  look.airC = { spores: [[r,g,b],[r,g,b]] }
const AIRS = {
  // n most at once, box it lives in (m), v drift (m/s), r how much that differs, sw swirl [amount, pace], s size [least, most], st length, fl flicker, a solid (0 = light), ty shape as in sprites, c two colours
  motes: { n: 420, box: [22, 9, 22], v: [0, 0.07, 0], r: [0.1, 0.06, 0.1], sw: [0.25, 0.2], s: [0.006, 0.019], fl: 0.6, ty: 0, c: [[0.25, 0.75, 0.72], [0.9, 0.75, 0.45]] },
  rain: { n: 360, box: [26, 16, 26], v: [0, 3.2, 0], r: [0, 3.5, 0], s: [0.0045, 0.0045], st: [22, 58], ty: 2, c: [[0.143, 0.272, 0.279], [0.143, 0.272, 0.279]] },
  embers: { n: 300, box: [20, 9, 20], v: [0.15, 0.7, 0], r: [0.5, 0.8, 0.5], sw: [0.55, 0.9], s: [0.006, 0.02], fl: 0.8, ty: 0, c: [[3.2, 0.9, 0.16], [3.0, 1.7, 0.5]] },
  spores: { n: 260, box: [20, 10, 20], v: [0.12, 0.05, 0.06], r: [0.14, 0.1, 0.14], sw: [0.6, 0.25], s: [0.012, 0.045], fl: 0.35, ty: 3, c: [[0.32, 0.42, 0.1], [0.75, 0.5, 0.14]] },
  soot: { n: 300, box: [20, 10, 20], v: [0.18, -0.35, 0.05], r: [0.25, 0.3, 0.25], sw: [0.5, 0.7], s: [0.012, 0.04], a: 0.85, ty: 7, c: [[0.004, 0.004, 0.005], [0.012, 0.01, 0.009]] },
  snow: { n: 420, box: [20, 11, 20], v: [0.05, -0.16, 0.03], r: [0.1, 0.12, 0.1], sw: [0.3, 0.3], s: [0.006, 0.02], a: 0.12, ty: 0, c: [[0.34, 0.4, 0.42], [0.52, 0.55, 0.52]] },
  petals: { n: 90, box: [18, 9, 18], v: [0.25, -0.14, 0.1], r: [0.3, 0.14, 0.3], sw: [0.7, 0.6], s: [0.02, 0.05], a: 0.9, ty: 7, c: [[0.16, 0.012, 0.018], [0.3, 0.05, 0.05]] },
  bubbles: { n: 160, box: [20, 12, 20], v: [0, 0.9, 0], r: [0.05, 0.7, 0.05], sw: [0.18, 2.2], s: [0.012, 0.04], ty: 8, c: [[0.16, 0.42, 0.46], [0.3, 0.55, 0.55]] },
};
// ───── the key: every landscape comes out at the same few values, whatever its ground is painted with. A look writes only the colours of its lights, and how bright its ground
// shall be on the screen, of a hundred, in the light of the sea and in the shade of a wall (`key: [27, 9]`); how strong they must be for that is reckoned here, the way the picture is made (paint, allRound and FS_GRADE in shaders.js)
//   shade 6 to 14 of a hundred and never grey, ground in the light of the sea 18 to 35, white ground 45 at most; above 60 only lamps, windows, shafts and crests of light
const Key = {
  // what a grey light y is on the screen, 0 to 1
  show(y, con) {
    const x = clamp((Math.log2(max(y, 1e-6)) + 12.47393) / 16.5, 0, 1), t = max(0, ((((((15.5 * x - 40.14) * x + 31.96) * x - 6.868) * x + 0.4298) * x + 0.1191) * x) - 0.00232) ** 1.22;
    return clamp(t + 2 * con * t * (1 - t) * (t - 0.3), 0, 1);
  },
  light(v, con) {
    let a = -14, b = 4;
    for (let i = 0; i < 30; i++) this.show(2 ** ((a + b) / 2), con) < v ? (a = (a + b) / 2) : (b = (a + b) / 2);
    return 2 ** a;
  },
  lum: c => 0.25 * c[0] + 0.65 * c[1] + 0.1 * c[2],
  // l: a whole look, tint: the paint of its ground (terrain.tint)
  set(l, tint) {
    if (!l.key || !tint) return l;
    const f = tint.floor.map(hexRGB), g = [0, 1, 2].map(i => (f[0][i] * 0.5 + f[1][i] * 0.5) * 0.9 * (1 - 0.2 * l.wet)), y = this.lum(g), c = (1 + 0.02 / (y + 0.012)) / (1 + 1.7 * y),
      p = g.map(v => (y + (v - y) * 0.8) * c), on = q => this.lum(q.map((v, i) => v * p[i])), up = max(0.68, vnorm(l.L)[1]), // under a low light the walls are what it falls on
      round = v => on([0, 1, 2].map(i => l.ambS[i] * 1.1 * (1 - v) + (l.ambU[i] * 0.9 + l.ambD[i] * 0.1) * v)),
      a = this.light(l.key[1] / 100, l.con) / l.exp / round(0.45), s = (this.light(l.key[0] / 100, l.con) / l.exp - round(0.9) * a) / (on(l.LC) * 0.32 * up);
    for (const k of ['ambU', 'ambD', 'ambS']) l[k] = l[k].map(v => v * a);
    l.LC = l.LC.map(v => v * max(s, 0.1));
    l.seaK = min(1, this.light((l.key[0] * 0.72) / 100, l.con) / (0.27 * this.lum(l.fogA) + 0.38 * this.lum(l.fogB) + 0.0153 * this.lum(l.LC)));
    return l;
  },
};
Object.assign(R, {
  // walk the picture towards a look. Call every frame; snap when nobody can see (behind a fade)
  setAir(look, dt = 0.016, snap = false, rate = 1.1) {
    const k = snap ? 1 : 1 - exp(-rate * dt);
    for (const n in LOOK) {
      const to = look[n] === undefined ? LOOK[n] : look[n],
        now = this[n];
      if (typeof to === 'number') this[n] = typeof now === 'number' ? now + (to - now) * k : to;
      else if (!now || snap) this[n] = to.slice();
      else {
        for (let i = 0; i < to.length; i++) now[i] = now[i] + (to[i] - now[i]) * k;
        if (n === 'L') vnormTo(now, now);
      }
    }
    vnormTo(this.L, this.L);
    this.airC = look.airC || null;
  },
  drawAir(com, q) {
    const p = com(this.P.amb);
    gl.bindVertexArray(this.emptyVao);
    for (const n in AIRS) {
      const k = this[n];
      if (!(k > 0.02)) continue;
      const a = AIRS[n],
        c = (this.airC && this.airC[n]) || a.c,
        Z = [0, 0, 0];
      p.set('uBox', a.box)
        .set('uV', a.v)
        .set('uVr', a.r)
        .set('uSw', (a.sw || Z)[0], (a.sw || Z)[1])
        .set('uSz', a.s[0], a.s[1], (a.st || Z)[0], (a.st || Z)[1])
        .set('uK4', a.ty, a.fl || 0, a.a || 0, min(1, k * 1.4))
        .set('uC1', c[0])
        .set('uC2', c[1]);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, max(1, round(a.n * min(k, 2) * q)));
    }
    this.drawEmbers(com);
  },
  // what flies off the seam of gold while new ground sets
  drawEmbers(com) {
    const F = this.front;
    if (!F || !F.fan || !(this.frontK > 0.01) || F.r > 70) return;
    const p = com(this.P.ember);
    this.frontUniform(p);
    p.set('uFan', F.fan[0], F.fan[1], F.speed, F.band * 0.9)
      .set('uPx', this.cam.P[5] * this.comp.h * 0.5)
      .set('uHgt', this.hgt2 || this.hgt)
      .set('uHR', this.hgt2 ? this.hr2 : this.hr);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, [300, 1100, 3000][this.q]);
  },
});
Object.assign(R, JSON.parse(JSON.stringify(LOOK)), { L: vnorm(LOOK.L) });
