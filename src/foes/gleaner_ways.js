// ───────────────────────── the Gleaner: more ways of gathering people in (gleaner.js, gleaner_moves.js) ─────────────────────────
//   sway     everybody it has gathered, let swing: once through you, and once more on the way back
//   wheel    off the floor on its floats and round, every rope flung out. The hands take hold of whatever they pass
//   sling    out of the bundle comes something heavy and wet, and it is thrown. It sticks
//   off      twelve palms, laid on you all at once. It wants you away from there; it does not look what is behind you
//   cast     whoever lies in its net is there for the others as well. And on a ledge it waits above the way, shut, until somebody walks under it
{
  const all = GLE_GUARD,
    hold = ['kL', 'kR', 'flat', 'cast', 'air', 'draw', 'let'],
    stay = (keys, was = {}) => keys.map(([t, p]) => [t, (was = { ...Object.fromEntries(hold.filter(k => k in was).map(k => [k, was[k]])), ...p })]),
    K = (n, d, keys, o) => (GLE_MOVES[n] = GLE.clip(n, d, GLE_ON, stay(keys), o)),
    both = (x, y, z, e) => ({ L: [x, y, z], R: [-x, y, z], elbow: [e, e], kL: 1, kR: 1 });
  K('sway', 3.0, [
    [0, all],
    [0.4, { up: 0.16, tilt: [6, 0], slide: [0, 0.22], swing: [-16, 0], wide: 1.1, kR: 0, drop: 0.02, face: 0.7, tap: 0 }],
    [0.92, { up: 0.24, tilt: [12, 0], slide: [0, 0.4], swing: [-52, 0], wide: 1.16, drop: 0.12, open: [0.6, 0.6] }],
    [1.02, { swing: [-54, 0] }],
    [1.16, { up: 0.1, tilt: [-2, 0], slide: [0, 0.0], swing: [4, 0] }],
    [1.3, { up: 0.12, tilt: [-14, 0], slide: [0, -0.28], swing: [60, 0], drop: 0.14, face: 0.2 }],
    [1.46, { swing: [52, 0] }],
    [1.8, { up: 0.12, tilt: [0, 0], slide: [0, 0.05], swing: [-6, 0] }],
    [2.05, { tilt: [8, 0], swing: [-34, 0], drop: 0.06 }],
    [2.4, { swing: [10, 0], up: 0, drop: 0 }],
    [3.0, all],
  ], {
    root: [[0, 0], [0.92, -0.3], [1.3, 1.0]], reach: 1.0, stop: 0, hit: [[1.12, 1.36], [1.58, 1.9]], dmg: [23, 13], kind: ['heavy', 'light'], over: true, bundle: true, trail: false, peak: 0.94, release: 1.06, hold: 0.3, swing: 'gleanerNetSwing',
    use: { near: 0, far: 2.3, arc: 0.55, w: 0.95, cost: 24, cool: 8, tags: ['patient', 'punish', 'edge', 'catch'] }, link: 2.3, next: { sweepL: 0.5 },
  });
  K('wheel', 3.2, [
    [0, all],
    [0.42, { up: -0.4, wide: 0.8, kR: 0, draw: 0.35, turn: -16, tap: 0, face: 0.2, tilt: [0, 0] }],
    [0.68, { up: -0.5, wide: 0.74, turn: -24, draw: 0.4 }],
    [0.84, { up: -0.2, air: 0.3, cast: 0.4, wide: 0.95, kR: 0, turn: 0, draw: 0.2 }],
    [1.04, { up: -0.72, air: 0.2, cast: 0.86, wide: 1.2, tilt: [3, 6], draw: 0.5 }],
    [1.6, { up: -0.78, air: 0.22, cast: 0.9, tilt: [3, -6] }],
    [2.05, { up: -0.7, air: 0.18, cast: 0.84, tilt: [2, 5] }],
    [2.28, { up: -0.3, air: 0, cast: 0.1, wide: 1.2, draw: 0, tilt: [0, 0] }],
    [2.6, { up: -0.34, wide: 1.16, kR: 0, tilt: [2, 5] }],
    [3.2, all],
  ], {
    spin: [[0.7, 0], [2.24, 760]], hit: [[0.98, 1.4], [1.62, 2.06]], dmg: [14, 14], kind: ['light', 'heavy'], ropes: true, trail: false, peak: 0.68, release: 0.74, hold: 0.25, swing: 'gleanerSwing',
    use: { near: 0, far: 2.6, arc: 3.2, w: 0.7, cost: 30, cool: 13, tags: ['answer', 'stop'], score: m => (abs(m.a) > 1.3 ? 1.9 : 1) },
  });
  K('sling', 2.35, [
    [0, all],
    [0.4, { up: 0.04, tilt: [2, -4], turn: 10, R: [-0.3, 1.05, 0.5], elbow: [0, 120], open: [0.1, 0.7], face: 0.7, tap: 0 }],
    [0.62, { R: [-0.12, 0.95, 0.42], open: [0.1, -0.9], turn: 14, swing: [-6, 0] }],
    [1.0, { up: 0.14, tilt: [-9, -10], turn: -26, slide: [0.05, -0.16], R: [-1.25, 2.7, -0.15], elbow: [0, 120], open: [0.1, -0.9], swing: [6, 6] }],
    [1.14, { up: 0.04, tilt: [10, 0], turn: 4, slide: [0, 0.2], R: [-0.4, 2.9, 1.5], elbow: [0, 150], open: [0.1, 0.8] }],
    [1.28, { tilt: [14, 3], turn: 12, R: [-0.1, 1.6, 2.1], elbow: [0, 90], open: [0.1, 1] }],
    [1.6, { R: [-0.2, 1.2, 1.8], tilt: [9, 0], turn: 8 }],
    [2.35, all],
  ], {
    root: [[0, 0], [1.0, -0.2], [1.28, 0.3]], hit: [[1.12, 1.16]], edge: false, dmg: 0, swing: false, trail: false, uses: 'armR', peak: 1.0, release: 1.1, hold: 0.3, track: 1.5,
    use: { near: 3, far: 10, arc: 0.5, w: 0.7, cost: 16, cool: 12, tags: ['deny', 'chase'], score: m => (abs(G.player.pos[1] - m.f.pos[1]) > 1.2 ? 2.6 : 1) },
  });
  K('off', 1.9, [
    [0, all],
    [0.36, { up: -0.02, tilt: [-4, 0], ...both(0.62, 1.2, 0.75, 95), open: [0.2, 0.2], slide: [0, -0.2], face: 1, tap: 0 }],
    [0.62, { up: 0.02, tilt: [-8, 0], ...both(0.7, 1.26, 0.55, 100), open: [0.7, 0.7], slide: [0, -0.32] }],
    [0.76, { up: -0.1, tilt: [12, 0], ...both(0.42, 1.15, 1.95, 90), open: [1, 1], slide: [0, 0.32] }],
    [0.88, { up: -0.12, tilt: [15, 0], ...both(0.4, 1.12, 2.15, 90), open: [1, 1], slide: [0, 0.42] }],
    [1.2, { up: -0.1, tilt: [12, 0], ...both(0.5, 1.1, 1.8, 90), open: [0.8, 0.8], slide: [0, 0.3] }],
    [1.9, all],
  ], {
    root: [[0, 0], [0.62, -0.25], [0.9, 1.5], [1.1, 1.7]], reach: 1.7, least: 0.4, stop: 0.2, hit: [[0.68, 0.94]], dmg: 11, kind: 'heavy', over: true, peak: 0.62, hold: 0.25,
    use: { near: 0, far: 2.8, arc: 0.6, w: 0.7, cost: 18, cool: 8, tags: ['edge', 'stop', 'answer'] }, next: { cast: 0.7, trawl: 0.6 }, link: 1.3,
  });
  GLE_MOVES.cast.pact = 2.0;
  GLE_MOVES.trawl.over = true;
  GLE_MOVES.trawl.use.tags.push('edge');
  GLE_MOVES.drop.use.tags.push('follows', 'quake');

  const P = Gleaner.prototype, weapon = P.weapon, does = P.does, footing = P.footing, calm = P.calm;
  P.weapon = function (m, i) {
    const p = this.sk.P;
    if (m.bundle) return [p[GLB.catch], vadd(p[GLB.belly], [0, -0.12, 0]), 0.46];
    if (m.ropes) return [0, 1, 2, 3, 4, 5].flatMap(k => (GLE_PARTS[k] && this.lost[GLE_PARTS[k]] ? [] : [[p[GLB.ropes[k] + (k < 2 ? 2 : 1)], p[GLB.ropes[k] + (k < 2 ? 4 : 3)], 0.17]]));
    return weapon.call(this, m, i);
  };
  P.footing = function (m) {
    if (m.name !== 'wheel') return footing.call(this, m);
    const w = this.p('wide') * this.size * GLE_RING, up = this.p('air');
    return GLE_ANG.map((a, i) => [sin(a) * w, up > 0.05 ? up * (0.55 + 0.25 * (i % 2)) : 0, cos(a) * w, 0, 0]);
  };
  P.does = function (m, dt) {
    const p = G.player;
    does.call(this, m, dt);
    if (m.name === 'sway') {
      this.at(0.5, 'creaks', () => Snd.play('gleanerDrag', { p: this.pos, r: 0.8 }));
      this.at(1.08, 'comes', () => Snd.play('gleanerHeavy', { p: this.pos }));
      this.at(1.24, 'through', () => (Snd.play('gleanerNetSwing', { p: this.pos, r: 0.8 }), this.drips(12 * FX.q)));
    } else if (m.name === 'wheel') {
      this.at(0.8, 'off', () => {
        Snd.play('gleanerLeap', { p: this.pos });
        FX.splashOrDust(this.pos, 1);
      });
      if (this.ct > 0.9 && this.ct < 2.1) {
        Snd.run(this, 'castWhirl', this.pos, 0.8, 0.7);
        if (random() < dt * 30 * FX.q) this.drips(1, 2);
        // it goes to him the way a top goes, whichever way its face is turned
        const a = yawOf(this.pos, p.pos), v = 2.1 * smooth(0.9, 1.15, this.ct) * sat((this.dist() - 0.15) * 2) * dt;
        this.go2(sin(a) * v, cos(a) * v, dt);
      }
      this.at(2.26, 'down', () => {
        FX.splashOrDust(this.pos, 1.3);
        Snd.play('gleanerDrop', { p: this.pos, v: 0.6 });
        G.shake(0.25);
      });
    } else if (m.name === 'sling') {
      this.at(0.6, 'takes', () => (Snd.play('gleanerWrap', { p: this.pos, v: 0.7, r: 0.9 }), this.drips(8 * FX.q)));
      if (this.ct > 0.62 && this.ct < 1.13) {
        const q = this.fist();
        FX.glows.push({ p: q, s: 0.2, c: [0.35, 1.0, 0.75] }, { p: q, s: 0.6, c: [0.07, 0.22, 0.17], t: 6, r: this.sway.t });
      }
      this.at(1.13, 'lets go', () => {
        Snd.play('gleanerNetSwing', { p: this.pos, r: 1.2 });
        Gobs.throw(this, this.fist(), { speed: 8, r: 0.17, dmg: 10 * (this.might || 1), c: [0.38, 1.15, 0.8], k: 0.8, slow: [0.5, 1.7], wide: 0.05 });
      });
    } else if (m.name === 'off') this.at(0.82, 'pushes', () => (Snd.play('gleanerSlap', { p: this.pos, r: 0.85 }), G.shake(0.12)));
  };
  // ───── on its ropes over the way, and shut: it is one more net that somebody has hung up to dry. Whoever comes under it has it on his head
  // (only one that lives on a ledge or a bridge; the others hang themselves up where they stand)
  P.calm = function (dt) {
    if (this.over_ === undefined) this.over_ = World.dk.size > 0 && this.home.y - World.land(this.home.x, this.home.z) > 2.4;
    calm.call(this, dt);
    if (!this.over_ || this.rest === 'hung' || this.restT > 0.5) return;
    this.hangUp();
  };
}
