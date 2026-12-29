// ───────────────────────── the Stilt Mourner: rites (mourner.js) ─────────────────────────
//   pluck    down comes a long arm, and you are taken up by the harness to where the jar is, to see whether it is you (regard). It is not, and it lets go of you.
//            If there is an edge near it, it lets go of you over that
//   pour     whoever hides at its feet has what is in the jar on his head: seawater, very old, and no lantern burns in it
//   march    the slow march, as for the dead. The floor answers every step, and rotten planks do not bear it
//   knell    three knocks with the crutch. They are not meant for you: whoever is in earshot and can still walk comes to the burial
{
  const S = MO_STAND,
    K = (n, d, k, o) => (MO_MOVES[n] = MOURN.clip(n, d, P_MO, kept(k), o)),
    tall = m => !m.f.low,
    down = { ch: [52, 14, 0], hipR: [70, 8, 0], wide: 2.9 };
  K('pluck', 2.4, [
    [0, S],
    [0.36, { lh: [0.46, 0.02, 0.4], la: [10, 14, 0], curl: 0.1, point: 0, ch: [4, -14, 0], hip: [0, 0, -0.06], jar: [12, 0, 8], wide: 2.0 }],
    [0.84, { lh: [0.54, 0.3, 0.26], la: [8, 40, 0], curl: 0, ch: [-6, -26, 0], hip: [0, 0, -0.14], jar: [16, 0, 12], wide: 2.9 }],
    [1.0, { lh: [0.55, 0.32, 0.22], ch: [-8, -28, 0], wide: 2.9 }],
    [1.18, { ...down, lh: [0.2, -0.7, 0.68], rh: [-0.6, 0.2, 0.12], la: [0, -50, 0], hip: [0, 0, 0.16], jar: [4, 0, 0], curl: 0.05 }],
    [1.3, { ...down, ch: [57, 18, 0], hipR: [76, 10, 0], lh: [0.08, -0.84, 0.62], la: [-6, -52, 0], hip: [0, 0, 0.22], jar: [6, 0, 0], curl: 0.85 }],
    [1.62, { ...down, ch: [54, 16, 2], hipR: [70, 9, 0], lh: [0.1, -0.76, 0.56], curl: 0.9, hip: [0, 0, 0.14] }],
    [2.4, S],
  ], {
    hit: [[1.12, 1.38]], dmg: 5, kind: 'light', hand: true, snuff: false, plucks: true, hold: 0.35, release: 1.06, track: 1, swing: 'mournerReach', trail: false,
    use: { near: 0.4, far: 2.5, arc: 0.6, w: 0.75, cost: 20, cool: 17, tags: ['deny', 'patient', 'punish', 'edge'], when: tall },
  });
  K('regard', 3.5, [
    [0, { ...down, ch: [57, 18, 0], hipR: [76, 10, 0], lh: [0.08, -0.84, 0.62], rh: [-0.6, 0.2, 0.12], la: [-6, -52, 0], hip: [0, 0, 0.22], jar: [6, 0, 0], curl: 0.95, oar: 0 }],
    [0.72, { ch: [4, 6, 0], hipR: [4, 0, 0], wide: 2.6, lh: [0.16, 0.1, 0.74], la: [-4, 10, 0], rh: [-0.42, -0.3, 0.3], hip: [0, 0.02, -0.06], jar: [8, 0, 4], curl: 1 }],
    [1.2, { ch: [2, 8, 2], lh: [0.14, 0.14, 0.7], jar: [12, 10, 18], wide: 2.6 }],
    [1.7, { ch: [6, 4, -2], lh: [0.17, 0.1, 0.72], jar: [12, -12, -14], wide: 2.6 }],
    [2.15, { ch: [2, -8, 0], lh: [0.34, 0.08, 0.86], jar: [-6, 0, 0], wide: 2.6 }],
    // no
    [2.36, { lh: [0.36, 0.02, 0.9], curl: 0, la: [10, -20, 0], jar: [-10, 8, 0], wide: 2.4 }],
    [2.7, { lh: [0.38, -0.2, 0.6], ch: [10, 0, 0], jar: [14, 0, 0], wide: 1.4 }],
    [3.5, S],
  ], { hit: [[2.3, 2.34]], edge: false, dmg: 0, swing: false, trail: false, holds: true, track: 0, hold: 0, peak: 0.05, release: 0.1 });
  K('pour', 2.9, [
    [0, S],
    [0.42, { pane: [1, 0.55, 0.2], lh: [0.2, 0.36, 0.3], ch: [2, 0, 0], jar: [-6, 0, 0], wide: 1.6 }],
    [0.95, { pane: [1, 0.55, 0.2], lh: [0.2, 0.4, 0.26], ch: [-12, 0, 0], hipR: [-6, 0, 0], hip: [0, 0, -0.12], jar: [-16, 0, 0], wide: 2.4 }],
    [1.22, { pane: [1, 0.55, 0.2], ch: [50, 0, 0], hipR: [34, 0, 0], hip: [0, -0.05, 0.1], jar: [66, 0, 0], wide: 2.6 }],
    [1.8, { pane: [1, 0.55, 0.2], ch: [52, 4, 0], hipR: [36, 0, 0], jar: [74, 0, 4], wide: 2.6 }],
    [2.15, { pane: [1, 0.55, 0.2], ch: [18, 0, 0], hipR: [10, 0, 0], jar: [4, 0, 0], wide: 1.6 }],
    [2.9, S],
  ], {
    hit: [[1.26, 1.8]], edge: false, dmg: 0, swing: false, trail: false, hold: 0.25, peak: 0.98, release: 1.14, track: 1.1,
    use: { near: -0.4, far: 1.5, arc: 2.2, w: 0.9, cost: 14, cool: 13, tags: ['stop', 'answer', 'punish'], when: tall }, next: { stile: 0.4, rake: 0.6 },
  });
  K('march', 4.4, [
    [0, S],
    [0.4, { ch: [-4, 0, 0], jar: [-4, 0, 0], cane: 0, tip: [-0.42, 0.7, 0.7], rh: [-0.44, 0.02, 0.42], lh: [0.3, 0.02, 0.4], la: [0, 60, 0], hip: [0, 0.03, -0.04], wide: 0.4 }],
    [1.2, { ch: [2, 0, -5], tip: [-0.42, 0.9, 0.8], cane: 0, rh: [-0.44, 0.1, 0.42], lh: [0.3, 0.04, 0.4], jar: [6, 0, 5] }],
    [2.0, { ch: [2, 0, 5], tip: [-0.42, 0.7, 0.8], cane: 0, rh: [-0.44, 0.04, 0.42], jar: [6, 0, -5] }],
    [2.8, { ch: [2, 0, -5], tip: [-0.42, 0.9, 0.8], cane: 0, rh: [-0.44, 0.1, 0.42], jar: [6, 0, 5] }],
    [3.5, { ch: [6, 0, 3], tip: [-0.42, 0.8, 0.9], cane: 0, rh: [-0.44, 0.06, 0.44], lh: [0.3, 0.04, 0.4], jar: [8, 0, -3] }],
    [3.72, { ch: [22, 0, 0], tip: [-0.3, 0, 1.1], cane: 0, rh: [-0.36, -0.3, 0.6], hip: [0, -0.06, 0.08], jar: [14, 0, 0] }],
    [4.4, S],
  ], {
    hit: [[0.6, 0.62], [3.66, 3.72]], edge: false, dmg: 0, swing: false, trail: false, walk: [[0.4, 3.5, 1.75]], hold: 0, peak: 0.4, release: 3.4, track: 0.75, armour: true,
    use: { near: 1.6, far: 6.5, arc: 0.6, w: 0.7, cost: 30, cool: 17, tags: ['quake', 'patient', 'opener'], when: tall }, next: { plumb: 0.6 },
  });
  const knock = (t, h) => [
    [t - 0.24, { cane: 0, tip: [-0.42, h, 0.62], rh: [-0.42, -0.3 + h * 0.55, 0.34], ch: [4, 0, 0], jar: [6, 0, 0] }],
    [t, { cane: 0, tip: [-0.42, 0, 0.62], rh: [-0.42, -0.34, 0.36], ch: [13, 0, 0], jar: [2, 0, 0] }],
  ];
  K('knell', 3.2, [[0, S], [0.3, { lh: [0.24, 0.1, 0.3], la: [0, 50, 0], jar: [-4, 0, 0] }], ...knock(0.75, 0.55), ...knock(1.35, 0.6), ...knock(2.05, 0.85), [2.5, { cane: 1, ch: [-2, 0, 0], jar: [-8, 0, 0], lh: [0.24, 0.12, 0.3] }], [3.2, S]], {
    hit: [[2.03, 2.07]], edge: false, dmg: 0, swing: false, trail: false, hold: 0, peak: 0.3, release: 1.9, track: 0.7, pact: 0.7,
    use: { near: 2, far: 12, arc: 3.2, w: 1.5, cost: 8, cool: 45, tags: ['opener', 'group'], when: m => !m.f.low && (Troupe.all.length > 1 || m.f.hears().length > 0) },
  });
  Object.assign(MO_MOVES.timber, { over: true });
  MO_MOVES.timber.use.tags.push('quake');

  const P = Mourner.prototype, onLanded = P.onLanded, over = P.over, stamp = P.stamp, perform = P.perform;
  // it walks in front of a choir, if there is one (Rounds)
  const calm = P.calm;
  P.calm = function (dt) {
    if (!Rounds.of(this)) return calm.call(this, dt);
    this.planted = false;
    if (this.clip) (this.clip = null), this.blend.switch(5);
    if (!Rounds.step(this, dt)) calm.call(this, dt);
  };
  // who could come, if somebody knocked for them
  P.hears = function (r = 24) {
    return G.foes.filter(o => o !== this && o.mind && !o.dead && !o.roused && !o.dormant && !o.keeper && !o.gone && dist2(o.pos, this.pos) < r && abs(o.pos[1] - this.pos[1]) < 5);
  };
  P.perform = function (name, o) {
    this.led = 0;
    perform.call(this, name, o);
  };
  P.onLanded = function (m, i) {
    if (!m.plucks || G.player.dead) return onLanded.call(this, m, i);
    // by the harness: he hangs a little below its hand
    const at = () => vadd(this.sk.attach(MB.HNL, this.hand[0].tip), [0, -0.3 - 0.1 * smooth(0.1, 0.7, this.ct), 0]);
    if (!this.grips({ at, dur: 2.7, need: 8, onFree: broke => {
      if (!broke || this.dead || this.state !== 'attack') return;
      this.unsteady = 2.4;
      this.stance += 24;
      this.leg.shove(-sin(this.yaw) * 0.7, -cos(this.yaw) * 0.7, -1);
      Snd.play('mournerCreak', { p: this.pos, v: 1 });
      this.mind.cool = 1.6;
      this.ready(5);
    } })) return;
    this.edge_ = Place.n && Place.d < 2.8 ? atan2(Place.n[0], Place.n[1]) : null;
    this.perform('regard', { sure: true, wind: 1, hold: 0, rec: 1 });
  };
  P.stamp = function (i, f, k) {
    stamp.call(this, i, f, k);
    if (this.state !== 'attack' || this.move !== 'march' || this.ct < 0.5) return;
    this.tolls(f.p, 0.8 + 0.2 * k, 2.3, 7);
  };
  // the floor answers
  P.tolls = function (q, k, max, dmg) {
    const p = [q[0], World.height(q[0], q[2], this.pos[1] + 0.4) + 0.02, q[2]];
    FX.splashOrDust(p, 0.9 * k);
    Snd.play('mournerStilt', { p, v: k });
    Snd.play('thudWood', { p, v: 0.8 * k });
    Impact.land(p, 2.3 * k, { still: true });
    G.shake(0.22 * k);
    this.shock(p, { speed: 5, max, dmg: dmg * (this.might || 1), kind: 'light', w: 0.9 * k });
  };
  P.over = function (P_, dt) {
    over.call(this, P_, dt);
    const m = this.clip, p = G.player, t = this.ct;
    if (this.state !== 'attack' || !m) return;
    if (m.plucks) P_[MOURN.G.hip.o + 2] += clamp(dist2(this.pos, p.pos) - 1.35, 0, 1) * smooth(0.96, 1.2, t) * (1 - smooth(1.6, 2.1, t));
    else if (m.name === 'regard') {
      if (this.holding && this.edge_ !== null && t > 0.7 && t < 2.2) this.yaw = dampA(this.yaw, this.edge_, 2.2, dt);
      this.jar.say = t > 1.2 && t < 1.7 ? 0.5 : 0;
      this.at(1.15, 'looks', () => Snd.play('mournerHush', { p: this.jar.p }));
      this.at(2.3, 'no', () => {
        if (!this.holding) return;
        const d = dirY(this.yaw);
        p.release(false);
        p.inv = 0.15;
        p.v[0] = d[0] * 2.4;
        p.v[1] = d[2] * 2.4;
        Snd.play('mournerCreak', { p: this.pos, v: 0.8 });
      });
    } else if (m.name === 'pour') {
      if (t < 1.24 || t > 1.86) return;
      const j = this.jar.p, y = World.height(j[0], j[2], this.pos[1] + 0.4), k = smooth(1.24, 1.34, t) * (1 - smooth(1.7, 1.86, t));
      this.at(1.25, 'spills', () => Snd.play('mournerSpill', { p: j, v: 1 }));
      for (let n = 0; n < 5 * FX.q; n++)
        if (random() < dt * 60) FX.add({ p: [j[0] + rnd(-0.14, 0.14), j[1] - 0.05, j[2] + rnd(-0.14, 0.14)], v: [rnd(-0.4, 0.4), rnd(-3.2, -2), rnd(-0.4, 0.4)], t: 2, s: rnd(0.02, 0.05), st: 0.25, c: [0.35 * k, 0.75 * k, 0.72 * k], l: 0.8, g: -9, fl: y + 0.02 });
      if (random() < dt * 24) FX.splash([j[0] + rnd(-0.3, 0.3), y, j[2] + rnd(-0.3, 0.3)], 0.4 * k, 5);
      if (!this.hitOn.p && t > 1.34 && dist2(j, p.pos) < 0.62 + p.r && p.pos[1] < j[1] && p.state !== 'roll') {
        const r = p.takeHit({ dmg: 12 * (this.might || 1), kind: 'heavy', foe: this, parry: false, from: j });
        if (r !== 'hit') return;
        this.hitOn.p = 1;
        this.landed++;
        p.lampK = 0.06;
        Hurled.wet(p);
        this.jar.stir = 1;
      }
    } else if (m.name === 'march')
      this.at(3.68, 'halt', () => {
        const q = this.sk.P[MB.POLE];
        this.tolls(q, 1.25, 3.4, 12);
      });
    else if (m.name === 'knell')
      [0.75, 1.35, 2.05].forEach((h, i) =>
        this.at(h, 'knock' + i, () => {
          const q = this.sk.P[MB.POLE].slice();
          q[1] = World.height(q[0], q[2], this.pos[1] + 0.4) + 0.02;
          Snd.play('mournerTap', { p: q, v: 1, r: 0.8 - 0.05 * i });
          Snd.play('mournerStilt', { p: q, v: 0.5 + 0.2 * i, r: 0.62 });
          FX.ring(q[0], q[2], 0.9 + 0.3 * i);
          G.shake(0.1 + 0.05 * i);
          this.jar.stir = 0.6;
          if (i < 2) return;
          Troupe.cry(this, 24);
          for (const o of Troupe.all) if (o !== this) (o.mind.fright = 0), (o.mind.drive = max(o.mind.drive, 1.1)), (o.mind.breath = 100);
          Bus.emit('knell', { foe: this });
        }),
      );
  };
}
