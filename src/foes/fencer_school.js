// ───────────────────────── Captain Sepp: the rest of the school (fencer.js) ─────────────────────────
//   passata   by you, close enough to feel the cloth, with the edge; and there is still your back
//   pioggia   rain. Four that only want to be counted, and one that is meant. To the side, not back
//   bind      his blade round yours, and aside. It costs you your breath and not your blood; what comes after costs that
//   pommel    you came too near. The other end of it, and then he has room again. Mind what is behind you
//   spazzata  down on one hand, and a boot round at the height of the ankle. That is not in the book
//   mezza     two half moons, one after the other, and the second waits for the end of your roll
// The light runs before each of them as it always does: gold for the point, red for what goes far, blue for what is asked of your blade.
{
  const all = FEN_GUARD,
    K = (n, d, keys, o) => {
      const c = (FEN_MOVES[n] = new Clip(n, d, P_FEN, keys, o));
      c.left = c.tr.some(t => t.c === GROUPS.lh.o);
      if (c.dmg && !c.uses) c.uses = 'armR';
      return c;
    };
  K('passata', 2.45, [
    [0, all],
    [0.24, { hip: [0, -0.22, -0.06], hipR: [6, 26, 0], ch: [8, -14, 6], hd: [-8, -10, 0], rh: [-0.42, 0.04, 0.08], sw: [-82, 8] }],
    [0.46, { hip: [-0.02, -0.32, -0.12], hipR: [8, 12, 0], ch: [14, -32, 8], hd: [-14, 14, 0], rh: [-0.5, 0.06, -0.1], sw: [-116, 8], lf: [0.12, 0, -0.3], rf: [-0.1, 0, 0.14] }],
    [0.58, { hip: [0, -0.34, 0.12], ch: [22, 0, 0], hipR: [12, 24, 0], hd: [-22, -20, 0], rh: [-0.24, -0.02, 0.5], sw: [-34, 0], rf: [-0.08, 0, 0.5] }],
    [0.72, { hip: [0, -0.32, 0.1], ch: [20, 46, -6], hipR: [10, 40, 0], hd: [-18, -74, 0], rh: [0.24, -0.06, 0.46], sw: [84, -6], lf: [0.1, 0, 0.2] }],
    [0.86, { rh: [0.3, -0.04, 0.3], sw: [112, -4], ch: [16, 52, -6] }],
    [1.02, { hip: [0, -0.24, 0], ch: [8, 40, -4], rh: [0.1, -0.1, 0.42], sw: [50, 0], hd: [-8, -60, 0] }],
    [1.24, { hip: [0, -0.18, -0.09], hipR: [3, 34, 0], ch: [2, 8, -5], hd: [-6, -36, 3], rh: [-0.25, -0.09, 0.18], sw: [3, 8], lf: [0.07, 0, -0.27], rf: [-0.05, 0, 0.27], re: [18] }],
    [1.46, { rh: [-0.07, -0.02, 0.88], sw: [0, 1], ch: [14, 44, 0], hipR: [8, 47, 0], hip: [0, -0.21, 0.13], hd: [-17, -80, 0], rf: [-0.05, 0, 0.48], rfR: [0, 0], lfR: [82, 30], re: [40] }],
    [1.56, { rh: [-0.07, -0.03, 0.9], ch: [15, 46, 0] }],
    [1.85, { rh: [-0.13, -0.11, 0.58], sw: [1, 6], ch: [6, 28, -2], hip: [0, -0.17, 0.03], hd: [-8, -60, 2], rf: [-0.05, 0, 0.36] }],
    [2.45, all],
  ], {
    root: [[0, 0], [0.46, -0.16], [0.54, 0.2], [0.86, 3.5], [1.0, 3.7], [1.34, 3.6], [1.47, 4.3]], wide: 0.55, reach: 0.35, least: 0.5, most: 1.8, stop: -9, hit: [[0.54, 0.84], [1.36, 1.54]], dmg: [11, 14], peak: 0.46, release: 0.52, track: 2.6, cut: true, hue: 'gold', hold: 0.25,
    use: { near: 1.0, far: 3.4, arc: 0.5, w: 0.85, cost: 26, cool: 10, tags: ['answer', 'stop', 'catch', 'opener'] },
  });
  const jab = (t, x, y, z = 0.84) => [
    [t - 0.09, { rh: [-0.2 + x * 0.4, -0.08 + y * 0.4, 0.34], sw: [2, 5], ch: [4 + 20 * y, 26, -2], hip: [0, -0.17, 0], x1: [0.2] }],
    [t, { rh: [-0.07 + x, -0.02 + y, z], sw: [-x * 40, y * 40], ch: [12, 42, 0], hip: [0, -0.19, 0.08], x1: [0.5] }],
  ];
  K('pioggia', 2.75, [
    [0, all],
    [0.3, { rh: [-0.22, 0.02, 0.24], sw: [2, 12], ch: [0, 10, -4], hip: [0, -0.12, -0.08], hd: [-4, -36, 4], re: [22] }],
    [0.56, { rh: [-0.26, 0.05, 0.14], sw: [2, 14], ch: [-3, 4, -6], hip: [0, -0.13, -0.12], hipR: [3, 34, 0] }],
    ...jab(0.7, 0.08, 0.16),
    ...jab(0.9, -0.12, -0.08),
    ...jab(1.1, 0.12, -0.22),
    ...jab(1.3, -0.06, 0.12),
    [1.5, { rh: [-0.26, -0.08, 0.14], sw: [3, 8], ch: [2, 4, -5], hip: [0, -0.2, -0.1], rf: [-0.05, 0.05, 0.3] }],
    [1.64, { rh: [-0.06, -0.02, 0.92], sw: [0, 1], ch: [16, 48, 0], hipR: [9, 48, 0], hip: [0, -0.24, 0.17], hd: [-18, -82, 0], rf: [-0.05, 0, 0.56], lfR: [82, 34], re: [40], x1: [0.9] }],
    [1.8, { rh: [-0.06, -0.03, 0.92] }],
    [2.1, { rh: [-0.14, -0.11, 0.56], sw: [1, 6], ch: [6, 28, -2], hip: [0, -0.17, 0.03], x1: [0] }],
    [2.75, all],
  ], {
    root: [[0, 0], [0.56, -0.1], [0.72, 0.3], [1.3, 0.6], [1.5, 0.6], [1.66, 1.2]], reach: 1.62, least: 0.2, most: 1.5, hit: [[0.66, 0.74], [0.86, 0.94], [1.06, 1.14], [1.26, 1.34], [1.58, 1.72]], dmg: [4, 4, 4, 4, 12], kind: ['light', 'light', 'light', 'light', 'heavy'], peak: 0.56, track: 0.9, hue: 'gold', hold: 0.3,
    use: { near: 0.5, far: 2.6, arc: 0.45, w: 0.65, cost: 28, cool: 13, tags: ['punish', 'patient'] }, next: { hop: 0.6 }, link: 2.2,
  });
  K('bind', 1.75, [
    [0, all],
    [0.26, { rh: [0.0, -0.08, 0.42], sw: [18, 34], ch: [0, 24, -2], hip: [0, -0.12, -0.06], hd: [-4, -50, 0] }],
    [0.48, { rh: [0.03, -0.02, 0.4], sw: [26, 46], ch: [-3, 20, -3], hip: [0, -0.1, -0.09] }],
    [0.58, { rh: [0.02, -0.14, 0.62], sw: [6, -18], ch: [8, 30, 0], hip: [0, -0.18, 0.05], rf: [-0.05, 0, 0.42] }],
    [0.68, { rh: [-0.24, -0.06, 0.66], sw: [-34, 2], ch: [10, 12, 0], hip: [0, -0.18, 0.08] }],
    [0.8, { rh: [-0.46, 0.18, 0.4], sw: [-66, 34], ch: [4, -6, 4], hd: [-8, -20, 0] }],
    [1.02, { rh: [-0.4, 0.08, 0.3], sw: [-34, 20], ch: [3, 2, 2] }],
    [1.75, all],
  ], {
    root: [[0, 0], [0.48, -0.06], [0.62, 0.55], [0.8, 0.6]], reach: 1.35, least: 0, most: 1.5, hit: [[0.54, 0.76]], dmg: 5, kind: 'heavy', binds: true, cut: true, peak: 0.48, hue: 'blue', hold: 0.3,
    use: { near: 0.3, far: 2.2, arc: 0.5, w: 0.7, cost: 14, cool: 11, tags: ['stop', 'patient', 'answer'] }, next: { thrust: 1.4, lunge: 1 }, link: 0.94,
  });
  K('pommel', 1.2, [
    [0, all],
    [0.2, { rh: [-0.34, 0.1, 0.1], sw: [66, 60], ch: [-2, 4, -4], hipR: [2, 30, 0], hip: [0, -0.15, -0.08], hd: [-4, -30, 0] }],
    [0.44, { rh: [-0.35, 0.13, 0.06], sw: [72, 64], ch: [-5, -2, -5] }],
    [0.54, { rh: [-0.03, 0.04, 0.6], sw: [104, 40], ch: [18, 42, 0], hipR: [10, 46, 0], hip: [0, -0.2, 0.16], hd: [-18, -72, 0], rf: [-0.05, 0, 0.44] }],
    [0.68, { rh: [-0.02, 0.03, 0.6], ch: [19, 42, 0] }],
    [1.2, all],
  ], {
    root: [[0, 0], [0.44, -0.05], [0.56, 0.55]], reach: 0.55, stop: 0.25, hit: [[0.49, 0.62]], dmg: 9, kind: 'heavy', hilt: true, over: true, trail: false, peak: 0.44, hue: 'gold', hold: 0,
    use: { near: 0, far: 1.0, arc: 0.8, w: 1.1, cost: 10, cool: 6, tags: ['stop', 'edge', 'answer'] }, next: { lunge: 1.1, hop: 0.4 }, link: 0.8,
  });
  K('spazzata', 1.75, [
    [0, all],
    [0.26, { hip: [0, -0.3, -0.04], hipR: [10, 26, 0], ch: [26, 0, 6], hd: [-24, -20, 0], rh: [-0.4, 0.04, 0.12], sw: [-60, 30], lh: [0.2, -0.4, 0.2], la: [60, -40] }],
    [0.48, { hip: [0, -0.52, -0.06], hipR: [16, 10, 0], ch: [46, -10, 10], hd: [-40, 0, 0], rh: [-0.42, 0.12, 0.04], sw: [-80, 44], lh: [0.24, -0.62, 0.3], la: [40, -70], lf: [0.12, 0, -0.06], lfR: [40, 40], rf: [-0.16, 0.05, 0.4], air: [0] }],
    [0.56, { rf: [-0.08, 0.12, 0.98], rfR: [0, -20], lf: [0.1, 0, -0.1], ch: [44, -4, 14], hip: [0, -0.54, -0.06], air: [1] }],
    [0.88, { rf: [-0.04, 0.12, 0.98], ch: [44, 4, 14], air: [1] }],
    [1.02, { air: [0], rf: [-0.08, 0, 0.4], rfR: [0, 0], hip: [0, -0.44, 0], ch: [34, 8, 4], lh: [0.2, -0.4, 0.1], rh: [-0.34, -0.02, 0.24], sw: [-30, 20] }],
    [1.75, all],
  ], {
    spin: [[0.46, 0], [0.94, 360]], hit: [[0.56, 0.9]], dmg: 9, kind: 'slam', boot: true, trail: false, uses: 'legR', peak: 0.46, hue: 'red', hold: 0.15, swing: 'fencerSwing',
    use: { near: 0, far: 1.2, arc: 3.2, w: 0.38, cost: 20, cool: 14, tags: ['answer', 'stop'], score: m => (abs(m.a) > 1 ? 1.7 : 0.9) }, next: { thrust: 0.7, hop: 0.5 }, link: 1.15,
  });
  K('mezza', 2.3, [
    [0, all],
    [0.28, { rh: [-0.46, 0.1, 0.04], sw: [-92, 20], ch: [2, -18, 6], hipR: [4, 16, 0], hip: [0, -0.16, -0.08], hd: [-6, 0, 0] }],
    [0.52, { rh: [-0.5, 0.2, -0.14], sw: [-134, 30], ch: [0, -38, 9], hipR: [3, 6, 0], hip: [0, -0.18, -0.12], hd: [-6, 22, -4], lf: [0.12, 0, -0.24], rf: [-0.1, 0, 0.16] }],
    [0.64, { rh: [-0.2, 0.0, 0.58], sw: [-14, 0], ch: [14, 14, 0], hipR: [6, 28, 0], hip: [0, -0.26, 0.08], rf: [-0.08, 0, 0.42] }],
    [0.74, { rh: [0.22, -0.12, 0.5], sw: [66, -14], ch: [18, 50, -6], hipR: [8, 42, 0], hd: [-16, -80, 0] }],
    [1.0, { rh: [0.32, 0.06, 0.16], sw: [126, 10], ch: [8, 62, -8], hip: [0, -0.2, 0.0], lf: [0.1, 0, 0.1] }],
    [1.28, { rh: [0.32, 0.1, 0.12], sw: [132, 14], ch: [6, 64, -8], hip: [0, -0.2, -0.04] }],
    [1.4, { rh: [0.0, 0.0, 0.62], sw: [20, 2], ch: [16, 26, 0], hipR: [8, 24, 0], hip: [0, -0.28, 0.12], hd: [-16, -50, 0], lf: [0.12, 0, 0.4], rf: [-0.1, 0, -0.1] }],
    [1.52, { rh: [-0.42, -0.06, 0.4], sw: [-76, -4], ch: [16, -26, 6], hipR: [8, 4, 0], hd: [-16, 10, 0] }],
    [1.75, { rh: [-0.46, -0.08, 0.28], sw: [-92, -6], ch: [12, -28, 6], hip: [0, -0.22, 0.06] }],
    [2.3, all],
  ], {
    root: [[0, 0], [0.52, -0.1], [0.74, 1.0], [1.26, 1.05], [1.52, 2.5]], reach: 1.2, least: 0.3, most: 1.3, hit: [[0.58, 0.76], [1.34, 1.54]], dmg: [11, 15], kind: ['light', 'heavy'], peak: 0.52, track: 2.2, cut: true, hue: 'red', hold: 0.25,
    use: { near: 0.4, far: 3.0, arc: 0.7, w: 0.85, cost: 24, cool: 9, tags: ['catch', 'chase', 'opener'] }, next: { fleche: 0.3, hop: 0.4 }, link: 1.8,
  });
  FEN_MOVES.lunge.use.tags.push('deny', 'follows');
  FEN_MOVES.sotto.use.tags.push('stop');
  FEN_MOVES.volte.use.tags.push('catch');

  const P = Fencer.prototype, weapon = P.weapon, onLanded = P.onLanded, perform = P.perform;
  P.flights = 0; // he steps back, and the colour goes out of him. He does not run
  P.perform = function (name, o) {
    if (name === 'passata') {
      // by on the side where there is more room
      const q = G.player.pos, a = yawOf(this.pos, q), gap = s => {
        const x = q[0] + sin(a + s * 0.5) * 2.2, z = q[2] + cos(a + s * 0.5) * 2.2, [u, v] = World.collide(x, z, this.r, -1e9, 1e9, this.pos[1]);
        return hyp(u - x, v - z);
      }, l = gap(1), r = gap(-1);
      this.goesTo = abs(l - r) > 0.05 ? (l < r ? 1 : -1) : random() < 0.5 ? 1 : -1;
    } else this.goesTo = 1;
    return perform.call(this, name, o);
  };
  P.weapon = function (m, i) {
    const p = this.rig.P;
    if (m.boot) return [[p[19], p[20], 0.13], [p[20], p[21], 0.14]];
    if (m.hilt) return [p[12], this.along(-0.14), 0.16];
    return weapon.call(this, m, i);
  };
  // turning, he shifts towards him, whichever way he is turned
  const over = P.over;
  P.over = function (P_, dt) {
    const m = this.clip;
    if (this.state === 'attack' && m && m.boot && this.ct > 0.2 && this.ct < 0.8) {
      const a = yawOf(this.pos, G.player.pos), v = 2.6 * sat((this.dist() - 0.05) * 3) * dt;
      this.go2(sin(a) * v, cos(a) * v, dt);
    }
    over.call(this, P_, dt);
  };
  P.onLanded = function (m, i) {
    onLanded.call(this, m, i);
    if (!m.binds) return;
    // the anchor is somewhere else now, and his arm with it
    const p = G.player, q = vlerp(this.along(this.blade[1] * 0.7), p.body.blade(0.5), 0.5);
    p.st = max(0, p.st - 32);
    p.stT = 0.9;
    Snd.play('fencerClash', { p: q });
    FX.sparks(q, 26, vadd(dirY(this.yaw), [0, 0.7, 0]), [2.4, 2.2, 1.6], 6);
    this.mind.breath = min(100, this.mind.breath + 12);
  };
}
