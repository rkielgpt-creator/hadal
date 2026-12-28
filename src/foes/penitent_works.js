// ───────────────────────── the Slag Penitent: further works (penitent.js) ─────────────────────────
//   fling    a piece of its own crust, torn off and thrown. Where it bursts the floor burns
//   embrace  arms and breast wide open. It means it kindly, and it is a furnace (absolve). Whoever tears himself loose leaves the breast open
//   confess  beats its breast, three times. After that it burns, and whatever it strikes burns with it. It is bare while it does that
//   topple   lets itself fall, all of it, on whoever is in front. Rotten planks do not bear that
//   serve    one of them curls up and the other strikes it with the arm that is all slag. It gets there much sooner than by itself
// From a ledge it lets itself drop as a ball.
{
  const all = PEN_ALL,
    K = (n, d, keys, o) => (PEN_MOVES[n] = PEN.clip(n, d, PEN_ON, keys, o));
  K('fling', 2.3, [
    [0, all],
    [0.34, { hip: [0.02, -0.1, -0.03], hipR: [8, 14, 0], back: [34, 22, 4], head: [-8, 26, 0], R: [0.02, 1.52, 0.12], elR: 116, L: [0.36, 1.0, 0.2], jaw: 6, flare: 8 }],
    [0.6, { hip: [0.03, -0.12, -0.02], back: [40, 28, 6], head: [-4, 34, 8], R: [0.08, 1.56, 0.0], elR: 124, jaw: 22, flare: 30 }],
    [0.7, { back: [22, 2, 0], head: [-18, 6, 0], R: [-0.22, 1.66, 0.24], elR: 110, jaw: 30, flare: 14 }],
    [1.0, { hip: [-0.04, -0.03, -0.14], hipR: [-2, -22, 0], back: [0, -40, -10], head: [-14, 34, 0], R: [-0.58, 1.6, -0.06], elR: 92, L: [0.2, 1.24, 0.42], elL: 60, rf: [-0.18, 0, -0.28], rfR: [-34, 14] }],
    [1.12, { hip: [0, -0.1, 0.1], hipR: [12, 6, 0], back: [24, 8, 2], head: [-26, -4, 0], R: [-0.26, 1.86, 0.44], elR: 112, L: [0.44, 0.98, 0.04], lf: [0.17, 0, 0.34], jaw: 24 }],
    [1.24, { hip: [0.03, -0.16, 0.13], hipR: [18, 18, 0], back: [36, 26, 6], head: [-30, -18, 0], R: [-0.02, 1.26, 0.6], elR: 84 }],
    [1.55, { back: [38, 24, 6], R: [0.0, 1.1, 0.5], hip: [0.02, -0.15, 0.1] }],
    [2.3, all],
  ], { feet: 1, root: [[0, 0], [1.0, -0.16], [1.2, 0.3]], hit: [[1.1, 1.14]], edge: false, dmg: 0, swing: false, trail: false, uses: 'armR', peak: 1.0, release: 1.08, hold: 0.35, track: 1.4,
    use: { near: 3, far: 10, arc: 0.5, w: 0.6, cost: 20, cool: 15, tags: ['deny', 'chase'], score: m => (abs(G.player.pos[1] - m.f.pos[1]) > 1.2 ? 2.6 : 1) } });
  K('embrace', 2.4, [
    [0, all],
    [0.4, { hip: [0, -0.05, -0.05], hipR: [2, 0, 0], back: [6, 0, 0], neck: 0, head: [-16, 0, 8], L: [0.62, 1.28, 0.1], R: [-0.64, 1.26, 0.06], elL: 92, elR: 92, wL: [-30, 0], wR: [-30, 0], jaw: 12, flare: 20, fire: 0.7 }],
    [0.84, { hip: [0, -0.02, -0.13], hipR: [-4, 0, 0], back: [-10, 0, 0], neck: -8, head: [-20, 0, 12], L: [0.72, 1.44, 0.02], R: [-0.74, 1.42, -0.02], flare: 36, fire: 1.2, jaw: 22 }],
    [0.98, { hip: [0, -0.12, 0.1], hipR: [12, 0, 0], back: [18, 0, 0], head: [-22, 0, 10], L: [0.44, 1.36, 0.46], R: [-0.44, 1.34, 0.46], lf: [0.16, 0, 0.32], rf: [-0.17, 0, -0.16] }],
    [1.08, { hip: [0, -0.15, 0.12], back: [26, 0, 0], head: [-14, 0, 16], L: [-0.04, 1.24, 0.4], R: [0.04, 1.12, 0.42], elL: 104, elR: 104, wL: [-60, 0], wR: [-60, 0] }],
    [1.5, { back: [22, 0, 0], L: [0.06, 1.16, 0.36], R: [-0.06, 1.08, 0.38], fire: 0.9, flare: 20 }],
    [2.4, all],
  ], { feet: 1, root: [[0, 0], [0.84, -0.12], [1.08, 1.1]], reach: 0.7, stop: 0.2, hit: [[0.92, 1.08]], dmg: 6, kind: 'light', hug: true, trail: false, swing: false, peak: 0.84, hold: 0.25, pact: 1.2,
    use: { near: 0, far: 1.9, arc: 0.55, w: 0.75, cost: 24, cool: 15, tags: ['patient', 'stop', 'punish'], score: m => (G.player.hp < 18 ? 0.4 : 1) } });
  K('absolve', 2.9, [
    [0, { hip: [0, -0.14, 0.1], hipR: [10, 0, 0], back: [24, 0, 0], head: [-14, 0, 16], L: [-0.04, 1.24, 0.4], R: [0.04, 1.12, 0.42], elL: 104, elR: 104, wL: [-60, 0], wR: [-60, 0], fire: 1.1, flare: 26, lf: [0.17, 0, 0.26], rf: [-0.18, 0, -0.18] }],
    [0.5, { back: [12, 6, 4], hip: [0.03, -0.1, 0.02], head: [4, -8, 24], fire: 1.3, flare: 34 }],
    [1.05, { back: [18, -6, -4], hip: [-0.03, -0.13, 0.04], head: [0, 8, 18], fire: 1.0, flare: 24 }],
    [1.6, { back: [10, 5, 4], hip: [0.02, -0.1, 0.0], head: [6, -6, 24], fire: 1.35, flare: 36 }],
    [2.0, { back: [6, 0, 0], hip: [0, -0.08, -0.06], head: [-20, 0, 6], L: [0.1, 1.24, 0.34], R: [-0.1, 1.16, 0.34] }],
    [2.14, { back: [32, 0, 0], hip: [0, -0.16, 0.12], L: [0.34, 1.3, 0.58], R: [-0.34, 1.26, 0.58], elL: 70, elR: 70, jaw: 26, fire: 1 }],
    [2.9, all],
  ], { feet: 1, hit: [[2.1, 2.16]], edge: false, dmg: 0, trail: false, swing: false, holds: true, track: 0, hold: 0, peak: 0.05, release: 0.1 });
  const beat = (t, k) => [
    [t - 0.2, { back: [10, -14, -4], hipR: [4, -8, 0], head: [-18, 6, 0], R: [-0.54, 1.3, 0.38], elR: 96, jaw: 8, flare: 10 + 6 * k, fire: 0.3 * k }],
    [t, { back: [26, 6, 2], hipR: [10, 3, 0], head: [2, 0, 0], R: [-0.1, 1.2, 0.24], elR: 88, jaw: 26, flare: 20 + 8 * k, fire: 0.45 + 0.35 * k }],
    [t + 0.14, { back: [22, 2, 0], R: [-0.14, 1.18, 0.26], jaw: 12, flare: 12, fire: 0.3 + 0.3 * k }],
  ];
  K('confess', 3.3, [
    [0, all],
    ...beat(0.62, 0),
    ...beat(1.18, 1),
    ...beat(1.74, 2),
    [2.2, { hip: [0, -0.02, -0.08], hipR: [-6, 0, 0], back: [-20, 0, 0], neck: -14, head: [-34, 0, 0], jaw: 40, L: [0.6, 1.1, -0.06], R: [-0.62, 1.06, -0.1], elL: 70, elR: 70, flare: 40, fire: 1.4 }],
    [2.6, { back: [-16, 0, 3], head: [-30, 0, 4], jaw: 34, flare: 34, fire: 1.2 }],
    [3.3, all],
  ], { feet: 1, hit: [[2.18, 2.2]], edge: false, dmg: 0, trail: false, swing: false, hold: 0, track: 0.8, peak: 0.1, release: 1.9,
    use: { near: 2.4, far: 9, arc: 1, w: 0.7, cost: 4, cool: 26, tags: ['patient', 'opener'], when: m => !(m.f.fervour > 0) && m.f.hp < m.f.maxHp * 0.85 } });
  K('topple', 3.5, [
    [0, all],
    [0.5, { hip: [0, -0.02, -0.04], hipR: [-2, 0, 0], back: [-6, 0, 0], neck: 0, head: [-16, 0, 0], L: [0.34, 1.76, 0.12], R: [-0.36, 1.8, 0.1], elL: 112, elR: 112, jaw: 14, flare: 14, lf: [0.17, 0, 0.02], rf: [-0.18, 0, -0.04] }],
    [1.0, { hip: [0, 0.01, -0.13], hipR: [-10, 0, 0], back: [-14, 0, 0], head: [-10, 0, 0], L: [0.3, 1.94, 0.06], R: [-0.32, 1.96, 0.04], jaw: 32, flare: 28, lfR: [8, -14], rfR: [-14, -14] }],
    [1.16, { hip: [0, -0.06, 0.14], hipR: [18, 0, 0], back: [0, 0, 0], head: [-30, 0, 0], jaw: 40 }],
    [1.3, { hip: [0, -0.34, 0.5], hipR: [54, 0, 0], back: [2, 0, 0], head: [-44, 0, 0], L: [0.34, 1.86, 0.34], R: [-0.34, 1.86, 0.34], lfR: [8, 46], rfR: [-8, 46] }],
    [1.4, { hip: [0, -0.66, 0.68], hipR: [82, 0, 0], back: [4, 0, 0], head: [-52, 0, 0], L: [0.4, 1.7, 0.3], R: [-0.4, 1.7, 0.3], jaw: 8, flare: 40, lfR: [6, 68], rfR: [-6, 68] }],
    [1.5, { hip: [0, -0.64, 0.68], flare: 16 }],
    [2.1, { hip: [0, -0.66, 0.66], hipR: [82, 4, 0], head: [-30, 10, 0], flare: 4 }],
    [2.6, { hip: [0, -0.4, 0.4], hipR: [56, 0, 0], back: [28, 0, 0], head: [-20, 0, 0], L: [0.32, 1.44, 0.6], R: [-0.34, 1.44, 0.6], lf: [0.16, 0, 0.42], rf: [-0.16, 0, -0.1], lfR: [8, 6], rfR: [-8, 54] }],
    [3.05, { hip: [0, -0.18, 0.1], hipR: [20, 0, 0], back: [44, 0, 0], L: [0.3, 1.02, 0.3], R: [-0.34, 0.94, 0.28], lf: [0.14, 0, 0.3], rf: [-0.15, 0, -0.06], rfR: [-14, 10] }],
    [3.5, all],
  ], { feet: 1, root: [[0, 0], [1.0, -0.06], [1.36, 0.4]], hit: [[1.16, 1.42]], dmg: 26, kind: 'slam', over: true, wall: true, trail: false, swing: false, peak: 1.0, release: 1.06, hold: 0.45, armour: true,
    use: { near: 0, far: 1.7, arc: 0.45, w: 0.62, cost: 30, cool: 14, tags: ['quake', 'patient', 'punish'] } });
  // its own weight behind the arm, along the floor, into the back of a friend
  K('serve', 2.0, [
    [0, all],
    [0.34, { hip: [-0.03, -0.1, -0.08], hipR: [8, -22, 0], back: [24, -34, -8], head: [-20, 34, 0], R: [-0.62, 1.2, -0.12], elR: 70, L: [0.3, 1.1, 0.34], jaw: 8 }],
    [0.6, { hip: [-0.05, -0.14, -0.12], hipR: [10, -30, 0], back: [28, -46, -10], head: [-24, 46, 0], R: [-0.6, 1.36, -0.3], elR: 64, jaw: 18, flare: 14 }],
    [0.72, { hip: [0, -0.2, 0.06], hipR: [14, -4, 0], back: [38, -8, 0], head: [-32, 8, 0], R: [-0.34, 0.98, 0.52], elR: 60, lf: [0.18, 0, 0.32], jaw: 30 }],
    [0.84, { hip: [0.03, -0.18, 0.1], hipR: [12, 20, 0], back: [32, 34, 4], head: [-28, -26, 0], R: [0.06, 1.3, 0.62], elR: 66 }],
    [1.15, { hip: [0.03, -0.16, 0.08], back: [30, 36, 4], R: [0.12, 1.36, 0.5], jaw: 10 }],
    [2.0, all],
  ], { feet: 1, hit: [[0.74, 0.76]], edge: false, dmg: 0, trail: false, uses: 'armR', peak: 0.6, release: 0.68, hold: 0, track: 1.4,
    use: { near: 2.6, far: 10, arc: 3.2, w: 2, cost: 22, cool: 16, tags: ['group', 'opener', 'follows'], when: m => !!m.f.friend() } });

  const P = Penitent.prototype, weapon = P.weapon, over = P.over, perform = P.perform, voice = P.voice, alights = P.alights, glow = P.glow, bare = Object.getOwnPropertyDescriptor(P, 'bare').get;
  Object.defineProperty(P, 'bare', {
    configurable: true,
    get() {
      const n = this.state === 'attack' ? this.move : '';
      return bare.call(this) || (n === 'embrace' && this.ct > 0.5 && this.ct < 1.7) || n === 'absolve' || (n === 'confess' && this.ct > 0.4 && this.ct < 2.7);
    },
  });
  // one of its own that can be struck away: near, on its feet, and not in the middle of something
  P.friend = function () {
    return Troupe.all.find(o => o !== this && o instanceof Penitent && o.state === 'fight' && !o.armful && o.dist() > 2.6 && dist2(o.pos, this.pos) < 3.4 && abs(o.pos[1] - this.pos[1]) < 0.5);
  };
  P.voice = function (what, m, o) {
    if (what === 'attack' && m && (m.name === 'absolve' || m.name === 'confess')) return Snd.play('penitentPray', { p: this.pos, r: m.name === 'confess' ? 1.12 : 0.9, ...o });
    voice.call(this, what, m, o);
  };
  P.perform = function (name, o) {
    const s = name === 'serve' ? this.friend() : null;
    if (name === 'serve' && !s) name = 'fling';
    perform.call(this, name, o);
    this.ballOf = s;
    if (!s) return;
    this.warp.hold = 0;
    s.want.yaw = yawOf(s.pos, G.player.pos);
    s.perform('roll', { sure: true, hold: 0, wind: this.warp.wind, rec: 1 });
    s.served = true;
    Troupe.began(this);
  };
  P.weapon = function (m, i) {
    const K = this.sk, p = K.P;
    if (m.hug) return [[vlerp(p[8], p[9], 0.3), K.attach(9, [0.378, 0.74, 0.12]), 0.14], [vlerp(p[11], p[12], 0.3), K.attach(11, [-0.375, 0.8, 0.07]), 0.14], [K.attach(3, [0, 1.2, 0.1]), K.attach(3, [0, 1.25, 0.32]), 0.2]];
    if (m.wall) return [[p[1], K.attach(3, [0, 1.5, 0.05]), 0.3], [K.attach(3, [0, 1.4, 0.05]), K.attach(5, [0, 1.6, 0.05]), 0.24], [p[8], p[9], 0.13], [p[11], p[12], 0.16]];
    return weapon.call(this, m, i);
  };
  P.onLanded = function (m) {
    if (m.name !== 'embrace' || G.player.dead) return;
    const held = this.grips({ at: () => this.sk.attach(3, [0, 1.26, 0.36]), dur: 2.12, need: 7, onFree: broke => broke && this.shaken(48) });
    if (held) this.perform('absolve', { sure: true, wind: 1, hold: 0, rec: 1 });
  };
  // what its fist meets while it burns
  P.scorch = function (q, r = 0.55) {
    if (!(this.fervour > 0)) return;
    Scald.pour(q[0], q[2], r, { foe: this, dmg: 6, time: 2.2 });
    FX.embers(q, 14, 2, [2.4, 0.7, 0.14]);
  };
  P.over = function (P_, dt) {
    const m = this.clip, p = G.player;
    if (this.fervour > 0) this.fervour -= this.dead ? 9 : dt;
    // curled up before it lets go of a ledge, and all the way down
    const u = max(smooth(0.3, 1, this.coilK || 0), this.flyK || 0);
    if (u > 0.01) {
      P_[PEN.at('curl')] = max(P_[PEN.at('curl')], u);
      P_[PEN.at('back')] = lerp(P_[PEN.at('back')], 84 * D2R, u);
      P_[PEN.at('neck')] = lerp(P_[PEN.at('neck')], 50 * D2R, u);
    }
    over.call(this, P_, dt);
    if (this.fervour > 0 && !this.dead) {
      const k = sat(this.fervour);
      P_[PEN.at('fire')] = max(P_[PEN.at('fire')], (0.5 + 0.12 * sin(this.sway.t * 9)) * k);
      P_[PEN.at('flare')] += (5 + 4 * sin(this.sway.t * 7)) * D2R * k;
      if (random() < dt * 9 * FX.q) FX.embers(this.sk.attach(3, [rnd(-0.12, 0.12), 1.25, 0.15]), 1, 0.7, [2.2, 0.6, 0.12]);
    }
    if (this.state !== 'attack' || !m) return (this.served = false);
    if (m.slam && this.fervour > 0) this.at(m.slam, 'scorch', () => this.scorch(this.sk.attach(11, [-0.375, 0.8, 0.07])));
    if (m.name === 'roll' && this.served)
      this.at(0.75, 'served', () => {
        this.speedB = 9.4;
        this.served = false;
      });
    else if (m.name === 'fling') {
      this.at(0.6, 'torn', () => {
        const q = this.sk.attach(3, [0.12, 1.42, -0.06]);
        Snd.play('crustCrack', { p: q });
        Debris.throwChips(q, [0, 0.8, 0], 'slag', 9);
        FX.sparks(q, 16, [0, 1, 0], [3, 1.3, 0.35], 4);
        this.lump = 1;
      });
      if (this.lump && this.ct < 1.1) {
        const q = this.sk.attach(11, [-0.375, 0.72, 0.12]);
        FX.glows.push({ p: q, s: 0.24, c: [2.2, 0.75, 0.16] }, { p: q, s: 0.8, c: [0.42, 0.13, 0.03], t: 6, r: this.sway.t });
      }
      this.at(1.1, 'gone', () => {
        this.lump = 0;
        Snd.play('castThrow', { p: this.pos, r: 0.7 });
        Gobs.throw(this, this.sk.attach(11, [-0.375, 0.72, 0.12]), { speed: 8.2, g: 14, r: 0.17, up: 0.4, dmg: 12 * (this.might || 1), kind: 'heavy', c: [2.4, 0.78, 0.17], snd: 'crackStone', scald: [2.6, 0.7], onLand: b => Debris.throwChips(b.p, [0, 1, 0], 'slag', 7) });
      });
    } else if (m.name === 'absolve') {
      const q = this.sk.attach(3, [0, 1.24, 0.2]);
      if (this.ct < 2) FX.glows.push({ p: q, s: 0.7, c: [1.5, 0.5, 0.1], t: 6, r: this.sway.t });
      [0.4, 0.85, 1.3, 1.75].forEach((t, i) =>
        this.at(t, 'burn' + i, () => {
          if (!this.holding) return;
          p.takeHit({ dmg: 5 * (this.might || 1), kind: 'light', foe: this, parry: false, from: this.pos });
          FX.embers(q, 18, 1.8, [2.4, 0.7, 0.14]);
          Snd.play('sizzle', { p: q, v: 0.8, r: rnd(0.85, 1) });
        }),
      );
    } else if (m.name === 'confess') {
      [0.62, 1.18, 1.74].forEach((t, i) =>
        this.at(t, 'beat' + i, () => {
          const q = this.sk.attach(3, [0, 1.24, 0.18]);
          Snd.play('penitentStep', { p: this.pos, v: 1, r: 0.72 + 0.08 * i });
          Snd.play('thudStone', { p: this.pos, v: 0.6 + 0.15 * i });
          FX.sparks(q, 10 + 8 * i, vadd(dirY(this.yaw), [0, 0.6, 0]), [3, 1.3, 0.35], 4);
          FX.embers(q, 10 + 10 * i, 1.5, [2.4, 0.7, 0.14]);
          G.shake(0.08 + 0.06 * i);
        }),
      );
      this.at(2.18, 'burns', () => {
        this.fervour = 13;
        this.gust = 1.4;
        this.mind.rage = 1;
        this.mind.drive = 1.3;
        Snd.play('penitentNotice', { p: this.pos, r: 0.9 });
        const q = this.core();
        FX.flash(q, 1.6, [2.4, 0.7, 0.12], 0.3);
        FX.dome(q, 3, [1.5, 0.45, 0.08], 0.5);
        FX.embers(q, 46, 2.8, [2.4, 0.7, 0.14]);
        G.light(q, [4, 1.2, 0.25], 8, 0.5);
      });
    } else if (m.name === 'topple')
      this.at(1.39, 'down', () => {
        const d = dirY(this.yaw), q = [this.pos[0] + d[0] * 1.1, this.pos[1] + 0.03, this.pos[2] + d[2] * 1.1];
        Impact.land(q, 4.2, { snd: 'whelkSlam', still: true });
        Snd.play('slam', { p: q });
        FX.splashOrDust(q, 1.7);
        Debris.throwChips(q, [0, 1, 0], 'slag', 14);
        G.shake(0.6);
        this.shock(q, { speed: 6.5, max: 2.6, dmg: 7, kind: 'light', w: 1.1 });
        this.scorch(q, 0.9);
      });
    else if (m.name === 'serve') {
      const s = this.ballOf;
      if (s && !s.dead && this.ct < 0.7) {
        // round behind it
        const d = dirY(yawOf(s.pos, p.pos)), to = [s.pos[0] - d[0] * 0.95, 0, s.pos[2] - d[2] * 0.95], e = dist2(to, this.pos), k = min(1, (4.6 * dt) / max(e, 1e-3)) * smooth(0, 0.2, this.ct);
        this.go2((to[0] - this.pos[0]) * k, (to[2] - this.pos[2]) * k, dt);
      }
      this.at(0.74, 'struck', () => {
        if (!s || s.dead || s.move !== 'roll') return;
        const q = s.core();
        Snd.play('slam', { p: q });
        Snd.play('strikeStone', { p: q });
        FX.sparks(q, 34, dirY(this.yaw), [3.2, 1.4, 0.4], 8);
        Debris.throwChips(q, dirY(this.yaw), 'slag', 10);
        G.shake(0.35);
        Bus.emit('served', { foe: this, ball: s });
      });
    }
  };
  P.alights = function (h, a) {
    alights.call(this, h, a);
    if (!a || !a.dive || this.dead || h < 1.4) return;
    this.shock(this.pos, { speed: 6, max: 2.8, dmg: 8, kind: 'light', w: 1.2 });
    Debris.throwChips(this.pos, [0, 1, 0], 'slag', 12);
    FX.sparks(this.pos, 24, [0, 1, 0], [3, 1.3, 0.35], 6);
  };
  P.glow = function (dt) {
    if (this.fervour > 0) this.gust = max(this.gust || 0, 0.35 * sat(this.fervour));
    glow.call(this, dt);
  };
}
