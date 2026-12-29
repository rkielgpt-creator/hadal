// ───────────────────────── the Hollow Fathomer: tricks. Not what they were taught; what fourteen descents teach ─────────────────────────
//   gyre    the anchor let out on its chain and round, waist high, as he walks; then let go
//   toss    a hand in his harness, a hip under him, and over. He comes down on the other side: see what is there
//   glare   the lantern held up into his eyes. His own flare drowns it
//   pot     oil flung out of the lamp, burning. The floor burns for a while
//   feign   down on one knee, helm hanging. It is not so. Nothing glows in him, and nothing rang
//   plant   the anchor stood on the floor, and he over it, boots first
// The clips are made for one who carries as you do; Hollow.fit turns them for the others.
{
  const all = HOL_G,
    K = (n, d, k, o) => (HOL_MOVES[n] = new Clip(n, d, P_HG, k, o));
  K('gyre', 3.6, [
    [0, all],
    [0.3, { rh: [-0.42, 0.02, 0], sw: [-60, 0], ch: [6, -24, 4], hipR: [4, -16, 0], hip: [-0.02, -0.14, -0.04], lh: [0.36, -0.12, 0.3], hd: [-2, 30, 0] }],
    [0.62, { rh: [-0.12, 0.5, 0.02], sw: [0, 80], ch: [-5, 0, 0], hipR: [0, 0, 0], hip: [0, -0.06, -0.02], lh: [0.46, -0.1, 0.16], hd: [-6, 4, 0], lf: [0.17, 0, 0.18], rf: [-0.18, 0, -0.18] }],
    [2.2, { rh: [-0.12, 0.52, 0.04], sw: [0, 80], ch: [-3, 0, 0], hip: [0, -0.06, 0], lh: [0.46, -0.06, 0.16] }],
    [2.42, { rh: [-0.34, 0.4, -0.16], sw: [-90, 40], ch: [-10, -36, 6], hipR: [-2, -22, 0], hip: [-0.02, -0.06, -0.12], hd: [-2, 40, 0] }],
    [2.6, { rh: [0.02, 0.12, 0.58], sw: [10, 6], ch: [22, 20, -4], hipR: [10, 14, 0], hip: [0.02, -0.26, 0.14], hd: [-18, -12, 0], rf: [-0.16, 0, 0.32], lf: [0.16, 0, -0.26], lfR: [12, 30] }],
    [3.0, { rh: [0.04, 0.0, 0.52], ch: [20, 22, -4], hip: [0.02, -0.24, 0.1] }],
    [3.6, all],
  ], { root: [[0, 0], [0.6, 0], [2.2, 2.0], [2.6, 2.3]], stop: 1.2, hit: [[0.72, 2.45], [2.56, 2.6]], edge: false, dmg: 0, swing: false, one: 1, hold: 0, track: 0.8, peak: 0.6,
    use: { near: 1.2, far: 5.2, arc: 0.7, w: 0.9, cost: 34, cool: 17, tags: ['patient', 'stop', 'opener'], when: m => !m.f.thrown } });
  K('toss', 1.6, [
    [0, all],
    [0.3, { rh: [-0.44, -0.34, -0.08], sw: [-40, -50], lh: [0.42, -0.02, 0.1], la: [70, 20], ch: [4, 16, 0], hipR: [4, 8, 0], hip: [0, -0.16, -0.12], hd: [-10, -10, 0] }],
    [0.46, { rh: [-0.24, -0.06, 0.46], sw: [-76, -50], lh: [0.24, 0.02, 0.5], la: [30, 40], ch: [20, 0, 0], hip: [0, -0.24, 0.16], lf: [0.16, 0, 0.42], rf: [-0.16, 0, -0.26], rfR: [-26, 26], hd: [-18, 0, 0] }],
    [0.62, { rh: [-0.16, -0.12, 0.4], lh: [0.14, -0.06, 0.44], ch: [22, 0, 0], hip: [0, -0.24, 0.14] }],
    [1.6, all],
  ], { root: [[0, 0], [0.3, -0.12], [0.48, 0.8], [0.62, 0.86]], reach: 0.6, stop: 0.2, hit: [[0.42, 0.58]], dmg: 4, kind: 'light', grab: 1, one: 1, trail: false, peak: 0.3, hold: 0.4,
    use: { near: 0, far: 1.7, arc: 0.6, w: 0.8, cost: 22, cool: 12, tags: ['punish', 'patient', 'stop'], score: m => 1 + 2.2 * m.f.gulfBehind() } });
  K('over', 2.0, [
    [0, { rh: [-0.18, -0.1, 0.42], sw: [-76, -50], lh: [0.18, -0.04, 0.46], la: [30, 40], ch: [18, 0, 0], hip: [0, -0.2, 0.12], lf: [0.17, 0, 0.36], rf: [-0.18, 0, -0.22], rfR: [-26, 22], hd: [-14, 0, 0] }],
    [0.3, { rh: [-0.2, -0.2, 0.36], lh: [0.2, -0.14, 0.44], ch: [30, 22, 0], hipR: [12, 18, 0], hip: [0.02, -0.42, 0.0], lf: [0.24, 0, 0.14], rf: [-0.24, 0, 0], rfR: [-10, 0] }],
    [0.66, { rh: [-0.16, 0.36, 0.2], lh: [0.2, 0.42, 0.22], ch: [14, 6, 0], hipR: [8, 4, 0], hip: [0, -0.1, 0.02], hd: [10, 0, 0] }],
    [0.94, { rh: [-0.16, -0.12, 0.58], sw: [-40, -40], lh: [0.2, -0.1, 0.62], ch: [46, -10, 0], hipR: [20, -4, 0], hip: [0, -0.34, 0.14], hd: [-10, 0, 0] }],
    [1.25, { rh: [-0.2, -0.3, 0.5], lh: [0.24, -0.26, 0.52], ch: [42, -6, 0], hip: [0, -0.3, 0.1] }],
    [2.0, all],
  ], { spin: [[0.22, 0], [0.9, 172]], hit: [[0.92, 0.95]], edge: false, dmg: 0, one: 1, holds: true, trail: false, swing: false, hold: 0, track: 0, release: 0.1, peak: 0.05, link: 1.5, next: { drop: 0.5, pound: 0.5 } });
  K('glare', 1.95, [
    [0, all],
    [0.34, { rh: [-0.4, -0.42, 0.0], sw: [-20, -46], lh: [0.24, -0.08, 0.36], ch: [10, 14, 0], hip: [0, -0.16, -0.06], hd: [0, 10, 0] }],
    [0.68, { lh: [0.2, 0.46, 0.34], la: [10, 60], ch: [-8, 8, 0], hipR: [0, 4, 0], hip: [0, -0.05, -0.02], hd: [-14, -10, 10], rh: [-0.42, -0.44, -0.06] }],
    [0.82, { lh: [0.12, 0.42, 0.52], ch: [6, 0, 0], hip: [0, -0.12, 0.1], lf: [0.16, 0, 0.3] }],
    [1.3, { lh: [0.14, 0.4, 0.48], ch: [6, 2, 0], hip: [0, -0.12, 0.08] }],
    [1.95, all],
  ], { root: [[0, 0], [0.66, -0.1], [0.84, 0.3]], hit: [[0.8, 0.84]], edge: false, dmg: 0, one: 1, trail: false, swing: false, hold: 0.3, track: 1.4, peak: 0.7, link: 1.2, next: { cut: 0.8, lunge: 0.8, poke: 0.8, rake: 0.6 }, pact: 0.25,
    use: { near: 0.6, far: 4.2, arc: 0.6, w: 0.75, cost: 16, cool: 17, tags: ['stop', 'opener', 'patient'], when: m => m.f.canCatch() && m.f.lamp && m.f.flame } });
  K('pot', 2.1, [
    [0, all],
    [0.36, { rh: [-0.42, -0.44, 0.02], lh: [0.46, -0.16, 0.02], la: [100, 0], ch: [6, 30, 4], hipR: [6, 16, 0], hip: [0.02, -0.14, -0.08], hd: [-6, -30, 0] }],
    [0.7, { lh: [0.42, 0.02, -0.4], la: [170, 10], ch: [0, 46, 8], hipR: [2, 26, 0], hip: [0.02, -0.1, -0.12], hd: [-6, -44, 0] }],
    [0.86, { lh: [0.12, 0.2, 0.56], la: [20, 30], ch: [18, -22, -4], hipR: [10, -12, 0], hip: [0, -0.2, 0.14], hd: [-18, 18, 0], lf: [0.16, 0, 0.36] }],
    [1.05, { lh: [-0.1, 0.02, 0.5], ch: [22, -34, -4], hip: [0, -0.22, 0.12] }],
    [2.1, all],
  ], { root: [[0, 0], [0.7, -0.14], [0.88, 0.3]], hit: [[0.82, 0.86]], edge: false, dmg: 0, one: 1, trail: false, swing: false, hold: 0.3, track: 1.5, peak: 0.7,
    use: { near: 2.8, far: 9.5, arc: 0.5, w: 0.9, cost: 16, cool: 13, tags: ['deny', 'chase', 'opener'], when: m => m.f.canCatch() && m.f.lamp && m.f.flame, score: m => (abs(G.player.pos[1] - m.f.pos[1]) > 1.2 ? 2.5 : 1) } });
  K('feign', 3.2, [
    [0, all],
    [0.22, { ch: [-16, 6, 4], hd: [16, 0, 8], hip: [0, -0.1, -0.12], rh: [-0.5, -0.2, 0], lh: [0.5, -0.2, 0.1] }],
    [0.66, { hip: [0, -0.52, -0.06], hipR: [8, 0, 0], ch: [36, 6, -6], hd: [30, 6, 10], rh: [-0.58, -0.6, 0.02], sw: [-52, -22], lh: [0.52, -0.56, 0.2], lf: [0.17, 0, 0.18], rf: [-0.15, 0, -0.3], rfR: [-8, 62] }],
    [1.3, { ch: [40, 2, -4], hd: [36, 0, 12], hip: [0, -0.54, -0.06] }],
    [2.4, { ch: [38, 0, -2], hd: [30, -4, 8], hip: [0, -0.53, -0.06] }],
    [3.2, all],
  ], { hit: [[2.44, 2.46]], edge: false, dmg: 0, one: 1, trail: false, swing: false, hold: 0, track: 0.5, peak: 0.1, release: 2.4,
    use: { near: 2, far: 6.5, arc: 1, w: 1.1, cost: 4, cool: 40, tags: ['patient', 'escape'], when: m => m.f.hp < m.f.maxHp * 0.62 && m.f.hp > m.f.maxHp * 0.12 && !G.player.held } });
  K('plant', 2.3, [
    [0, all],
    [0.36, { rh: [-0.2, 0.3, 0.3], sw: [0, 50], lh: [0.4, 0.0, 0.2], ch: [-10, -8, 0], hip: [0, -0.06, -0.1], hd: [-4, 6, 0] }],
    [0.58, { rh: [-0.1, -0.02, 0.6], sw: [0, -62], lh: [0.4, 0.1, 0.1], ch: [26, 0, 0], hip: [0, -0.3, 0.1], lf: [0.15, 0, 0.36], rf: [-0.15, 0, -0.2], hd: [-24, 0, 0] }],
    [0.76, { air: [1], rh: [-0.1, -0.2, 0.3], sw: [0, -84], ch: [-18, 0, 0], hip: [0, 0.34, 0.1], hipR: [-20, 0, 0], lf: [0.12, 0.7, 0.6], lfR: [0, 0], rf: [-0.12, 0.62, 0.56], rfR: [0, 0], lh: [0.5, 0.2, -0.1], hd: [10, 0, 0] }],
    [0.92, { air: [1], rh: [-0.2, -0.36, -0.1], sw: [0, -100], ch: [-34, 0, 0], hip: [0, 0.4, 0.16], hipR: [-34, 0, 0], lf: [0.11, 1.0, 0.98], rf: [-0.11, 0.94, 1.0], lh: [0.54, 0.24, -0.2], hd: [24, 0, 0] }],
    [1.08, { air: [1], rh: [-0.34, -0.3, -0.2], sw: [-30, -60], ch: [-6, 0, 0], hip: [0, 0.14, 0], hipR: [-8, 0, 0], lf: [0.14, 0.4, 0.5], rf: [-0.14, 0.3, 0.4] }],
    [1.24, { air: [0], rh: [-0.42, -0.3, -0.04], sw: [-40, -30], ch: [34, 0, 0], hip: [0, -0.44, 0.02], hipR: [10, 0, 0], lf: [0.18, 0, 0.26], rf: [-0.18, 0, -0.18], rfR: [-20, 24], hd: [-20, 0, 0], lh: [0.42, -0.2, 0.24] }],
    [1.5, { hip: [0, -0.38, 0.02], ch: [30, 0, 0] }],
    [2.3, all],
  ], { root: [[0, 0], [0.4, -0.1], [0.6, 0.35], [1.1, 3.1], [1.26, 3.3]], reach: 0.95, least: 0.5, most: 1.4, stop: 0.35, hit: [[0.78, 1.04]], dmg: 22, kind: 'heavy', feet: 1, over: true, one: 1, trail: false, peak: 0.42, hold: 0.35, prop: [0.48, 0.58, 1.02, 1.14],
    use: { near: 1.8, far: 4.6, arc: 0.4, w: 0.9, cost: 28, cool: 11, tags: ['chase', 'opener', 'edge', 'punish'] }, next: { cut: 0.4 }, link: 1.6 });

  // who has picked up what
  const KNOWS = {
    osmund: { toss: 0.6, glare: 0.5 },
    jory: { pot: 1.2, feign: 0.9 },
    brannock: { gyre: 1.8, toss: 0.7 },
    aldith: { plant: 1.5, glare: 0.6 },
    tobias: { toss: 1.6, plant: 0.4 },
    nan: { glare: 1.1, pot: 0.9, feign: 0.5 },
    ilse: { plant: 1, glare: 0.5 },
    edric: { pot: 0.7, gyre: 0.6 },
    hester: { toss: 0.6 },
    wilmot: { feign: 2, pot: 0.7, toss: 0.4 },
    last: { gyre: 0.9, plant: 0.6, glare: 0.6, toss: 0.5 },
    rafe: { plant: 0.9, glare: 0.7, gyre: 0.7, toss: 0.6, feign: 0.4 },
    perrin: { gyre: 0.8, pot: 0.6 },
  };
  for (const h of HOLLOWS) Object.assign(h.moves, KNOWS[h.key] || {}, (KNOWS[h.key] || {}).toss ? { over: 0 } : {});

  Hollow.prototype.freeHand = false; // there is a lamp in it, or a shaft
  const P = Hollow.prototype, weapon = P.weapon, onLanded = P.onLanded, over = P.over, fly = P.flyAnchor;
  // how sharply the ground ends behind him: that is where somebody comes down who is thrown over his hip
  P.gulfBehind = function () {
    const b = Place.brink(), a = yawOf(G.player.pos, this.pos);
    return b ? sat((sin(a) * b.n[0] + cos(a) * b.n[1] - 0.4) * 2) : 0;
  };
  P.weapon = function (m, i) {
    const p = this.rig.P;
    if (m.grab) return [[p[8], p[9], 0.16], [p[12], p[13], 0.16]];
    if (m.feet) return [[p[15], p[17], 0.17], [p[19], p[21], 0.17]];
    return weapon.call(this, m, i);
  };
  P.onLanded = function (m, i) {
    if (m.name !== 'toss') return onLanded.call(this, m, i);
    if (G.player.dead) return;
    // from in front of him, up over the hip, and down on what was behind him
    const at = () => {
      const t = this.state === 'attack' && this.move === 'over' ? this.ct : 0, u = smooth(0.28, 0.94, t);
      return this.rig.attach(3, [0, this.rig.bind[3][1] - 0.05 + 0.75 * sin(u * PI), 0.44 + 0.3 * smooth(0.7, 0.94, t)]);
    };
    if (!this.grips({ at, dur: 1.6, need: 6 })) return;
    Snd.play('sleeve', { p: this.pos });
    this.perform('over', { sure: true, wind: 1, hold: 0, rec: 1 });
  };
  P.over = function (P_, dt) {
    const m = this.clip, S = this.state;
    if (S === 'attack' && m && m.name === 'gyre' && this.thrown && this.thrown.how === 'gyre') {
      // the hand goes round with it, a little before
      const g = GROUPS, a = this.thrown.a - this.yaw + 0.5;
      P_[g.rh.o] += 0.16 * sin(a);
      P_[g.rh.o + 2] += 0.16 * cos(a);
      P_[g.ch.o + 2] -= 0.09 * sin(a);
      P_[g.ch.o] += 0.07 * cos(a);
      P_[g.hip.o] -= 0.03 * sin(a);
    }
    over.call(this, P_, dt);
    if (S !== 'attack' || !m) return;
    const p = G.player;
    if (m.name === 'gyre')
      this.at(0.6, 'out', () => {
        this.thrown = { p: this.hilt().slice(), how: 'gyre', a: this.yaw - 1.2, w: 3, t: 0, roll: 0, met: -9 };
        Snd.play('castThrow', { p: this.pos, v: 0.6 });
      });
    else if (m.name === 'over')
      this.at(0.93, 'down', () => {
        if (!this.holding) return;
        const d = dirY(this.yaw);
        p.release(false);
        p.inv = 0;
        p.v[0] = d[0] * 5;
        p.v[1] = d[2] * 5;
        p.goT = 0.6;
        if (p.aloft) p.aloft = false;
        p.takeHit({ dmg: 19 * (this.might || 1), kind: 'slam', foe: this, parry: false, from: this.pos });
        Snd.play('slam', { p: p.pos });
        G.shake(0.5);
      });
    else if (m.name === 'glare') {
      const f = this.flame, k = smooth(0.25, 0.8, this.ct) * (1 - smooth(0.9, 1.5, this.ct));
      if (f) FX.glows.push({ p: f, s: 0.25 + 0.5 * k, c: vmul([2.6, 1.5, 0.6], k) }, { p: f, s: 1.4 * k + 0.01, c: vmul([0.7, 0.4, 0.16], k), t: 6, r: this.sway.t });
      this.at(0.8, 'burst', () => {
        if (!f) return;
        Snd.play('dazzle', { p: this.pos });
        FX.flash(f, 3.4, [3.4, 2, 0.9], 0.3);
        FX.dome(f, 4, [1.8, 1, 0.4], 0.5);
        const d = this.dist(), seen = abs(wrapA(yawOf(p.pos, this.pos) - p.yaw)) < 1.2;
        if (d > 4.3 || !seen || p.state === 'roll' || p.dead || World.through([this.pos[0], this.pos[1] + 1.4, this.pos[2]], [p.pos[0], p.pos[1] + 1.4, p.pos[2]]) < 1) return;
        if (p.takeHit({ dmg: 5, kind: 'heavy', foe: this, parry: true, from: this.pos }) === 'hit') {
          p.st = max(0, p.st - 25);
          p.lampK = min(p.lampK, 0.35);
        }
      });
    } else if (m.name === 'pot')
      this.at(0.82, 'fling', () => {
        const f = this.flame || this.lampHand();
        Snd.play('castThrow', { p: this.pos, v: 0.5, r: 1.3 });
        Snd.play('hollowLantern', { p: this.pos, r: 1.1 });
        Gobs.throw(this, f, { speed: 9.5, r: 0.13, dmg: 10 * (this.might || 1), c: [2.5, 1.15, 0.32], snd: 'breakJar', scald: [3, 0.95], up: 0.3 });
      });
    else if (m.name === 'feign') {
      // so near that he need only stand up
      if (this.ct > 0.75 && this.ct < 2.35 && (this.dist() < 1.5 || p.state === 'drink')) {
        const k = ['spring', 'gut', 'lunge', 'jab', 'poke', 'cut'].find(k => this.moves[k]);
        this.mind.linked = true;
        if (k) this.perform(k, { sure: true, wind: 1.15, hold: 0 });
      }
    }
  };
  P.flyAnchor = function (dt) {
    const A = this.thrown;
    if (A.how !== 'gyre') return fly.call(this, dt);
    const p = G.player, h = this.hilt(), was = A.p.slice(), k = this.k;
    A.t += dt;
    if (this.state !== 'attack' || this.move !== 'gyre') return this.dropAnchor();
    A.w = damp(A.w, 8.6, 2.4, dt);
    A.a -= A.w * dt; // from his right hand forward, and across
    const R_ = lerp(0.5, 1.75, smooth(0, 0.5, A.t)) * k, d = dirY(A.a), y = 1.02 + 0.1 * sin(A.a * 1.0 + 0.7);
    A.p = [this.pos[0] + d[0] * R_, this.pos[1] + lerp(1.7, y, smooth(0, 0.5, A.t)), this.pos[2] + d[2] * R_];
    A.roll += 5 * dt;
    Snd.run(this, 'castWhirl', this.pos, 0.55 + 0.45 * sat(A.t), 0.85 + 0.2 * sat(A.t));
    if (A.t > 0.18 && G.time - A.met > 0.55) {
      const e = 0.8 * k;
      if (G.sweep(vmad(was, d, -0.3), vmad(was, d, e), vmad(A.p, d, -0.3), vmad(A.p, d, e), p.caps(), 0.17)) {
        A.met = G.time;
        const r = p.takeHit({ dmg: 14 * (this.might || 1), kind: 'heavy', foe: this, parry: true, from: this.pos });
        if (r === 'parry') return;
        if (r === 'hit') this.mind.tell('landed');
      }
      Break.sweep(was, vmad(was, d, e), A.p, vmad(A.p, d, e), 0.17, { by: this, hard: BREAK.foe[0], wide: BREAK.foe[1] });
    }
    if (this.ct > 2.5 && abs(wrapA(A.a - yawOf(this.pos, p.pos) - 0.9)) < 0.5) {
      // and gone, along the tangent
      const to = vadd(p.pos, [0, 1.0, 0]);
      Object.assign(A, { how: 'fly', d: vnorm(vsub(to, A.p)), run: 0, t: 0 });
      Snd.play('castThrow', { p: this.pos });
    } else if (this.ct > 3.2) Object.assign(A, { how: 'back', v: 6, t: 0, done: 1 });
    const out = vnorm(vsub(A.p, h));
    A.q = qmul(qlookZ(out, [0, 1, 0]), qaxis(0, 0, 1, A.roll));
    this.sword.m = m4trs(A.p, A.q, k);
    this.chain.lay(h, vadd(A.p, qrot(A.q, [0, 0, -0.34 * k])), 0.05, this.pos[1], G.time);
  };
}
