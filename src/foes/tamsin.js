// ───────────────────────── Tamsin, the Bellfoundress ─────────────────────────
// She cast every bell that holds up the sea, and the greatest of them hangs on her: the chain that leaves the ring on her back runs over a wheel in the
// dark and down to it. What she does, it does the other way up. Go away from the middle of the floor and it rises. Let her jump, and it falls.
//   hammer    the tongue out of a bell that cracked. One, two
//   ladle     full, she pours, throws and casts with it. Empty, she has to go to a runner and fill it. Broken open with it full, she wears it
//   furnace   it is her belly. When the door is open there is nothing between you and the fire, and nothing between the fire and you
//   half her life gone, the ladle is dry and there is only one place left to get metal from
// Her poses and blows are in tamsin_moves.js, her cloth and the bell in tamsin_bell.js
const TAM_GRIP = [1.02, 1.308, 0.012], // where a bar goes through her left hand; the right is its mirror
  TAM_BALL = 1.42, // from there to the middle of the hammer's ball
  TAM_BOWL = 0.76, // and to the middle of the ladle
  TAM_MOUTH = [0, 1.72, 0.4], // of the furnace
  TAM_HOT = [2.6, 0.72, 0.1],
  TAM_FALL = 9.8,
  // her floor, in the room's own metres (src/rooms/vents_fixed.js): where the runners come in, and how far out she will go
  TAM_WELLS = [[13.1, 0], [-13.1, 0]],
  TAM_FLOOR = 12.4,
  // the moulds that stand on it, besides the one she is filling when he comes in
  TAM_MOULDS = [[7.04, 4.93], [-3.63, -7.79], [-7.45, 4.3]],
  TAM_REACH = 1.55; // how far from the middle of one she stands to pour

class Tamsin extends Beast {
  constructor(assets, row, o) {
    super(assets, row, {
      kind: 'tamsin',
      hp: 1050,
      stanceMax: 150,
      mass: 4.5,
      flinch: 40,
      r: 0.62,
      ripR: 2.1,
      heft: 1,
      tall: 0.24,
      coup: { by: 'ripo', far: 1.5, near: 0.5, eye: 4.2 },
      stagger: 3.9,
      noticeT: 3.3,
      maxRun: 4,
      speed: { walk: 1.5, run: 3.6, side: 1.15, back: 1.15, accel: 5, turn: 2.8 },
      mind: {
        near: 1.8, ring: 3.4, leash: 99, eyes: { range: 15, wide: 2 }, temper: { bold: 0.75, patient: 0.4, cunning: 0.25, fear: 0.04, tempo: 1 },
        plans: {
          // to the runner, for more
          fetch: {
            time: [1.4, 2.2],
            want: m => (m.f.thirsty ? 3 : -9),
            go: m => m.f.fetch(m),
          },
          // to a mould, for another pair of hands
          tend: {
            time: [1.6, 2.6],
            want: m => (m.f.short ? 2.6 : -9),
            go: m => m.f.tend(m),
          },
        },
      },
      ...o,
      mesh: 'tamsin',
      bones: 'tamsinRig',
      dials: TAM,
      stance: TAM_ON,
      ease: TAM_EASE,
      moves: TAM_MOVES,
      loose: {
        hip: [15, 0.66], hipR: [14, 0.6], back: [13, 0.52], puff: [11, 0.4], neck: [15, 0.5], head: [14, 0.45], jaw: [24, 0.5], lids: [30, 0.8], R: [21, 0.62], ham: [19, 0.55], elR: [16, 0.8], L: [19, 0.6], lad: [16, 0.45], elL: [16, 0.8], wL: [18, 0.5], fist: [22, 0.8],
        two: [18, 1], lf: [60, 1], rf: [60, 1], lfR: [40, 1], rfR: [40, 1], door: [11, 0.32], heat: [9, 0.9],
      },
      feet: { homes: [[0.25, 0.06], [-0.25, -0.06]], phase: [0, 0.5], stride: s => 1.0 + 0.42 * s, duty: [0.66, 0.48], lift: [0.09, 0.17], reach: 0.27, twist: 0.5, quick: 0.36, max: 1.05, toe: 0.2, span: 0.62, run: [2.4, 4.2] },
    });
    this.stance = 0; // `stance` above is the pose she stands in, and Foe takes it for how much of her balance is gone
    const rim = 0.34;
    this.act.rim = rim;
    this.ham = { mesh: assets.tamHammer, m: m4(), em: 0, emc: [1.9, 0.8, 0.28], rim };
    this.lad = { mesh: assets.tamLadle, m: m4(), em: 1, rim };
    this.melt = { mesh: assets.tamMelt, m: m4(), em: 1, rim: 0, noShadow: true };
    this.glove = { mesh: assets.tamGlove, skin: 1, row, em: 1, rim, hide: true };
    const K = this.sk;
    this.skirt = [
      new TamPanel(K, TB.skiA0, 2, [0.37, 0.6, 0.2], 9),
      new TamPanel(K, TB.skiB0, 2, [-0.37, 0.6, 0.2], 9),
      new TamPanel(K, TB.skiC0, 2, [0.27, 0.6, -0.36], 9),
      new TamPanel(K, TB.skiD0, 2, [-0.27, 0.6, -0.36], 9),
      new TamPanel(K, TB.apr0, 3, [0, 0.45, 0.4], 6),
    ];
    this.tails = new Tail(K, TB.head, K.b[TB.ker0], TB.ker0, 2, 0.3, { r: 0.03, grav: -7, drag: 3, stir: 0.08 });
    const n = World.nodes && World.nodes[o.node],
      own = n && n.x !== undefined && hyp(n.x - this.home.x, n.z - this.home.z) < 14;
    this.mid = own ? [n.x, World.height(n.x, n.z), n.z] : [this.home.x, World.height(this.home.x, this.home.z), this.home.z];
    this.turnR = own ? n.yaw || 0 : 0;
    this.peal = new Peal(assets, this.mid);
    const at0 = [this.home.x, 0, this.home.z];
    this.moulds = [new Mould(assets, vmad(at0, dirY(this.home.yaw), TAM_REACH), this.home.yaw, o.node)];
    for (const [x, z] of TAM_MOULDS) this.moulds.push(new Mould(assets, this.ground(x, z), yawOf(this.ground(x, z), this.mid), o.node));
    this.acts = [this.act, this.ham, this.lad, this.melt, this.glove, ...this.peal.acts, ...this.moulds.flatMap(m => m.acts)];
    this.whole();
    this.stand();
  }
  // as she was before anybody came
  whole() {
    this.phase = 1;
    this.guard = TAM_ON;
    this.full = 1; // metal in the ladle
    this.held = true; // she has it in her hand
    this.toss = null; // and here it is flying, when she has not
    this.white = 0; // how hot the hammer is
    this.fly = 0; // how far she is off the ground
    this.later = []; // what is still to come of something she did: { t, f }
    this.blobs = []; // metal in the air
    this.gush = []; // and running: the last bead of each rope of it
    this.men = []; // what she has cast
    this.job = null; // the mould she is on her way to: { m, p: where she has to stand }
    this.nextMan = G.time + 24; // when she will want another
    for (const m of this.moulds) m.whole();
    this.heart = 0.5;
    this.gust = 0;
    this.said = 0;
    this.spun = 0;
    this.r = 0.62;
    this.glove.hide = true;
    this.lies = 1e9; // what is left of her stays
    this.brings = ['casting'];
  }
  reset() {
    super.reset();
    this.whole();
  }
  stand() {
    super.stand();
    for (const p of this.skirt || []) p.fresh = true;
    if (this.tails) this.tails.s.fresh = true;
  }
  dispose() {
    super.dispose();
    this.hush();
    if (this.peal) this.peal.free();
    for (const m of this.moulds || []) m.free();
  }
  // a place in the room, from the room's own metres
  ground(x, z) {
    const s = sin(this.turnR),
      c = cos(this.turnR);
    return [this.mid[0] + x * c + z * s, this.mid[1], this.mid[2] - x * s + z * c];
  }
  out(p = this.pos) {
    return hyp(p[0] - this.mid[0], p[2] - this.mid[2]);
  }
  soon(t, f) {
    this.later.push({ t, f });
  }
  // ───── where things are
  get metal() {
    return 'bell'; // what she leaves on the floor
  }
  core() {
    return this.sk.attach(TB.chest, [0, 2.2, 0]);
  }
  vital() {
    return this.sk.attach(TB.drum, [0, 1.72, 0.1]);
  }
  lockP() {
    return this.sk.attach(TB.chest, [0, 2.16, 0.1]);
  }
  headP() {
    return this.sk.attach(TB.head, [0, 3.2, 0]);
  }
  get hearth() {
    return this.sk.attach(TB.drum, TAM_MOUTH);
  }
  caps() {
    const K = this.sk,
      P = K.P;
    return [
      [K.attach(TB.drum, [0, 1.5, -0.03]), K.attach(TB.chest, [0, 2.3, -0.06]), 0.4, 'body'],
      [K.attach(TB.head, [0, 2.7, 0.04]), K.attach(TB.head, [0, 2.9, 0.03]), 0.16, 'head'],
      [P[TB.armL], P[TB.forL], 0.13, 'arm'],
      [P[TB.forL], P[TB.hanL], 0.1, 'arm'],
      [P[TB.armR], P[TB.forR], 0.13, 'arm'],
      [P[TB.forR], P[TB.hanR], 0.1, 'arm'],
      [P[TB.thiL], P[TB.shiL], 0.17, 'leg'],
      [P[TB.shiL], P[TB.fooL], 0.12, 'leg'],
      [P[TB.thiR], P[TB.shiR], 0.17, 'leg'],
      [P[TB.shiR], P[TB.fooR], 0.12, 'leg'],
    ];
  }
  weapon(m) {
    if (m.name === 'stream') return this.gushes;
    if (m.name === 'blast') {
      const a = this.hearth,
        d = this.maw(-0.08),
        l = 3.1 * smooth(0.92, 1.12, this.ct);
      return [[a, vmad(a, d, l * 0.5), 0.3], [vmad(a, d, l * 0.5), vmad(a, d, l), 0.55]];
    }
    if (m.name === 'pour') {
      // a curtain of it, from the lip down
      const a = this.lip(),
        d = this.pourD || [0, 0, 1];
      return [[a, vadd(vmad(a, d, 0.8), [0, -0.5, 0]), 0.2], [vadd(vmad(a, d, 0.8), [0, -0.5, 0]), [a[0] + d[0] * 1.35, this.pos[1] + 0.25, a[2] + d[2] * 1.35], 0.24]];
    }
    if (m.hand) return [this.sk.P[TB.forL], this.lp, 0.17];
    return [[vmad(this.ball, this.hamD, -0.24), vmad(this.ball, this.hamD, 0.3), 0.21], [vmad(this.ball, this.hamD, -0.85), vmad(this.ball, this.hamD, -0.24), 0.08]];
  }
  // which way the furnace door faces
  maw(up = 0) {
    const f = qrot(this.sk.R[TB.drum], [0, 0, 1]);
    return vnorm([f[0], clamp(f[1], -0.25, 0.2) + up, f[2]]);
  }
  // the lip the ladle pours from
  lip() {
    return vadd(this.lp, qrot(this.ladQ, [-0.27, 0.08, TAM_BOWL]));
  }
  // ───── deciding
  get thirsty() {
    return this.phase === 1 && this.held && this.full < 0.3;
  }
  canLeap() {
    const p = G.player.pos;
    return this.out() < 9.5 && this.out(p) < 11 && this.peal.lip > 3.5 && this.hp < this.maxHp * 0.86;
  }
  // what this fight is about is seen in every fight, wherever he stands. If it has not been by now, this is the moment
  get due() {
    const seen = this.mind.used,
      left = this.hp / this.maxHp;
    if (left < (this.phase === 1 ? 0.74 : 0.42) && !seen.leap && this.canLeap()) return 'leap';
    if (left < 0.26 && !seen.stream && !seen.fissure) return this.dist() < 2.8 ? 'stream' : 'fissure';
    return '';
  }
  // ───── hands. What she casts is on its feet, such as they are, as long as it is hot
  get short() {
    if (this.phase !== 1 || !this.held || this.full < 0.48 || G.time < this.nextMan || this.hp > this.maxHp * 0.94) return false;
    return this.men.filter(f => !f.dead && !f.cold).length < 2 && !!this.spare();
  }
  // the nearest mould that is still empty, and the side of it she would stand
  spare() {
    let best = null,
      b = 1e9;
    for (const m of this.moulds)
      if (m.ready)
        for (const s of [1, -1]) {
          const p = vmad(m.p, dirY(m.yaw), s * TAM_REACH),
            o = this.out(p),
            d = dist2(p, this.pos) + (dist2(p, G.player.pos) < 2.2 ? 3 : 0);
          if (o > TAM_FLOOR || o < PEAL.rim + 0.7 || d > b) continue;
          b = d;
          best = { m, p };
        }
    return best;
  }
  tend(m) {
    if (!this.job || !this.job.m.ready) this.job = this.spare();
    const j = this.job;
    if (!j) return;
    const d = dist2(j.p, this.pos),
      a = yawOf(this.pos, j.m.p);
    if (d < 0.5) {
      this.want.x = this.want.z = 0;
      this.want.yaw = a;
      this.want.turn = 1.4;
      if (abs(wrapA(a - this.yaw)) < 0.25) this.perform('cast', { sure: true, hold: 0, wind: 1, rec: 1 });
      return;
    }
    this.walkTo(j.p, m.d < 3 ? this.speed.walk * 1.3 : this.speed.run * 0.8, d < 1.2 ? a : undefined);
    if (this.stuck > 0.8) this.nextMan = G.time + 6; // later, then
  }
  // straight to p, but not through her own work
  walkTo(p, v, face) {
    let a = yawOf(this.pos, p);
    const l = dist2(p, this.pos);
    for (const m of this.moulds) {
      if (!m.stands) continue;
      const d = dist2(m.p, this.pos);
      if (d > 3 || d > l + 0.4) continue;
      const e = wrapA(yawOf(this.pos, m.p) - a),
        w = Math.asin(min(1, 1.3 / max(d, 1.3)));
      if (abs(e) < w) a += e > 0 ? e - w : e + w;
    }
    v *= min(1, 0.35 + l);
    this.want.x = sin(a) * v;
    this.want.z = cos(a) * v;
    this.want.yaw = face === undefined ? a : face;
  }
  // the clay has opened
  born(m) {
    const s = G.spawnFoe('casting', { x: m.p[0], z: m.p[2], yaw: m.way === undefined ? m.yaw : m.way, guest: true }),
      up = f => {
        if (!f) return;
        if (this.gone || this.dead) return G.removeFoe(s);
        this.men.push(f);
        f.born();
      };
    if (s.foe) up(s.foe);
    else s.then(up);
    this.soon(1.9, () => Story.bark('tamsin', 'cast', { foe: this }));
  }
  // what a blow of hers does to her own work. g: where it fell, r: how wide
  wreck(g, r) {
    for (const f of this.men)
      if (!f.dead && !f.gone && dist2(f.pos, g) < r + 0.35) {
        const d = vnorm(vadd(vsub(f.pos, g), vmul(dirY(this.yaw), 0.6)));
        f.die({ p: vadd(g, [0, 0.2, 0]), dir: vnorm([d[0], 0.5, d[2]]), heavy: true, far: 2, own: 1, to: dist2(G.player.pos, g) < 11 ? vadd(G.player.pos, [0, 0.9, 0]) : null });
      }
    for (const m of this.moulds) if (m.stands && dist2(m.p, g) < r + 0.4) m.crush(vnorm(vadd(vsub([m.p[0], 0, m.p[2]], [g[0], 0, g[2]]), vmul(dirY(this.yaw), 0.4))), vadd(g, [0, 0.5, 0]), 1.8);
  }
  fetch(m) {
    if (!this.well || this.st < 0.1) this.well = null;
    const W = TAM_WELLS.map(w => this.ground(...w)).sort((a, b) => dist2(a, this.pos) - dist2(b, this.pos)),
      w = this.well || (this.well = W[0]),
      d = dist2(w, this.pos);
    if (d < 1.75) {
      const e = wrapA(yawOf(this.pos, w) - this.yaw);
      this.want.yaw = yawOf(this.pos, w);
      this.want.turn = 1.2;
      this.want.x = this.want.z = 0;
      if (abs(e) < 0.3) this.perform('fill', { sure: true, hold: 0, wind: 1, rec: 1 });
      return;
    }
    this.walkTo(w, m.d < 2.5 ? this.speed.walk * 1.2 : this.speed.run);
    if (this.stuck > 0.6) this.full = max(this.full, 0.5); // something is in the way: she makes do
  }
  fight(dt) {
    if (!G.player.dead && !G.cut) {
      if (this.phase === 1 && this.hp <= this.maxHp * 0.5) {
        this.perform('tap', { sure: true, hold: 0, wind: 1, rec: 1 });
        return;
      }
      const k = this.mind.cool < 0.15 && Troupe.may(this) && this.due;
      if (k) return this.perform(k);
      this.said += dt;
      if (this.said > 26 && this.dist() > 2) {
        this.said = rnd(-14, 0);
        Story.bark('tamsin', 'talk', { foe: this });
      }
    }
    super.fight(dt);
    // she does not leave her floor
    const o = this.out();
    if (this.state === 'fight' && o > TAM_FLOOR && this.mind.plan !== 'fetch' && this.mind.plan !== 'tend') {
      const w = this.want,
        x = (this.pos[0] - this.mid[0]) / o,
        z = (this.pos[2] - this.mid[2]) / o,
        v = w.x * x + w.z * z;
      if (v > 0) {
        w.x -= x * v;
        w.z -= z * v;
      }
    }
  }
  rouse(sudden) {
    if (this.roused) return;
    // she is at work, and only then looks up
    const m = this.moulds[0],
      first = !sudden && G.meet(this, {
        omen: () => vadd(m ? m.p : this.pos, [0, 0.9, 0]), near: 2.1, omenS: 1.9, high: 3.6, riseS: 2.6, face: () => vadd(this.headP(), [0, -0.12, 0]), faceR: 0.95, faceUp: -0.1, name: ['Tamsin', 'the Bellfounder'],
        stir: () => this.rouse(false),
      });
    if (first) return;
    super.rouse(sudden);
    G.bossBegin(this);
    // the one she was filling will have to do as it is
    this.soon(sudden ? 1 : 1.6, () => this.moulds[0].take(1));
  }
  calm(dt) {
    const w = this.want;
    w.x = w.z = 0;
    w.yaw = this.home.yaw;
    w.turn = 0.4;
    if (this.clip && this.ct >= this.clip.dur) {
      this.clip = null;
      this.blend.switch(6);
      this.idleT = rnd(1.5, 4);
    }
    if (!this.clip && (this.idleT = (this.idleT || 0) - dt) < 0) this.play(TAM_MOVES.work, 6);
  }
  onMove(name, m) {
    this.spun = 0;
    this.gush.length = 0;
    this.gushes = null;
    this.well = null;
    if (name === 'one' && random() < 0.4) Story.bark('tamsin', 'hammer', { foe: this });
    else if (name === 'pour' || (name === 'lob' && random() < 0.5)) Story.bark('tamsin', 'pour', { foe: this });
    if (name === 'leap') this.from = this.pos.slice();
  }
  onLanded(m) {
    if (!m.hand && m.uses === 'armR') Story.bark('tamsin', 'ring', { foe: this });
  }
  // ───── being hurt
  // where a blow met her: 'fire' through the open door, 'iron' the furnace, '' the rest of her
  where(h) {
    if (!h.p) return '';
    const K = this.sk,
      q = vadd(qrot(qconj(K.R[TB.drum]), vsub(h.p, K.P[TB.drum])), K.b[TB.drum]),
      a = atan2(q[0], q[2]);
    if (q[1] > 2.06 || q[1] < 1.4) return '';
    return this.p('door') > 0.45 && abs(a) < 0.75 ? 'fire' : 'iron';
  }
  // what can be taken from her for now: she will see the ladle dry before she sees the end
  get yields() {
    return this.phase === 1 ? max(0, this.hp - this.maxHp * 0.36) : 1e9;
  }
  onBurn(p, d) {
    super.onBurn(p, min(d, this.yields));
    this.gust = 1.6;
  }
  // she gets up off the blade with her door still open, and she knows what to do about somebody that close
  outlive() {
    super.outlive();
    this.mind.next = random() < 0.5 ? 'stamp' : 'blast';
    this.mind.nt = 0;
  }
  hurt(d, poise, h) {
    if (this.dormant || this.dead || this.state === 'spit') return super.hurt(d, poise, h);
    const at = this.where(h),
      busy = this.move === 'tap' && this.state === 'attack';
    if (busy) {
      d *= 0.3;
      poise = 0;
    }
    if (at === 'fire') {
      d *= 1.45;
      poise *= 1.3;
    } else if (at === 'iron') d *= 0.85;
    if (this.fly > 1) poise = 0;
    const r = super.hurt(min(d, this.yields / (this.open > 0 ? 1.4 : 1)), poise, h);
    // she does not stop for it, but she says what she thinks of it
    if (!this.dead && this.state !== 'open' && !busy && (h.heavy || at === 'fire' || random() < 0.4) && G.time > (this.cried || 0)) {
      this.cried = G.time + rnd(1.1, 2.2);
      this.voice('hurt');
    }
    if (at === 'fire') {
      Spill.burst(h.p, vnorm(vadd(vmul(h.dir, -0.8), [0, 0.6, 0])), { blood: 'bell', amount: h.heavy ? 1.8 : 1.1, speed: 3.8, wide: 0.6 });
      FX.embers(h.p, h.heavy ? 26 : 14, 1.9);
      this.gust = 1.2;
    } else if (at === 'iron') {
      FX.sparks(h.p, h.heavy ? 26 : 14, vmul(h.dir, -1), [3.2, 1.6, 0.5], 6);
      this.gust = max(this.gust, 0.5);
      return r === 'flesh' ? 'metal' : r;
    }
    return r;
  }
  shove(h, f) {
    super.shove(h, f);
    // she does not go back for a sword, but she feels it
    const q = qrot(qaxis(0, 1, 0, -this.yaw), h.dir),
      k = min(2, f) * 1.5,
      at = (n, i) => TAM.at(n, i);
    this.add.kick(at('back'), q[2] * k);
    this.add.kick(at('back', 2), q[0] * k * 0.8);
    this.add.kick(at('back', 1), q[0] * k * 0.5);
    this.add.kick(at('head'), -q[2] * k * 0.7);
    this.add.kick(at('head', 2), -q[0] * k);
    this.add.kick(at('puff'), -k * 1.3);
    this.add.kick(at('hip', 2), q[2] * k * 0.1);
    this.peal.sw.kick(2, q[0] * 0.05 * k);
  }
  breakOpen(t) {
    this.fly = 0;
    const had = this.held && this.full > 0.3;
    if (had) {
      // all over herself
      t += 0.9;
      this.full = 0;
      this.hp = max(1, this.hp - min(this.yields, this.maxHp * 0.035));
      const p = this.sk.attach(TB.chest, [0.3, 1.9, 0.3]);
      for (let i = 0; i < 5; i++) Spill.burst(vadd(p, [rnd(-0.3, 0.3), rnd(-0.5, 0.4), rnd(-0.3, 0.3)]), vnorm([rnd(-1, 1), 0.6, rnd(-1, 1)]), { blood: 'bell', amount: 1.2, speed: 2.8, wide: 0.7 });
      FX.embers(p, 40, 2.4);
      this.scorch = 1;
      Scald.pour(this.pos[0] + sin(this.yaw) * 0.7, this.pos[2] + cos(this.yaw) * 0.7, 0.8, { foe: this, dmg: 6 });
      Snd.play('sizzle', { p, v: 1 });
    }
    super.breakOpen(t);
  }
  // a breath before a heavy one, and the rest of it as she lets go
  voice(what, m, o) {
    if (what === 'attack') {
      o = { r: this.phase === 2 ? 0.97 : 1.02, ...o };
      if (m.swing === false) {
        // she shouts after what she stamps on or throws. While the iron runs, it is the iron that is heard
        const left = this.until(m.hit[0][0]),
          after = m.slam || m.name === 'lob' || m.name === 'fling';
        if (!after || left > 0.6) Snd.voice(this, 'wind');
        if (!after) return;
        o.top = max(0, left - 0.05);
      }
    }
    super.voice(what, m, o);
  }
  // ───── what her moves do
  over(P, dt) {
    const m = this.clip;
    if (!m) return;
    const f = this['on_' + m.name];
    if (f) f.call(this, dt, m, P);
    if (this.clip !== m || this.state !== 'attack') return;
    // it lands when it lands
    if (m.slam && this.ct > m.hit[0][0] && this.ball[1] - World.height(this.ball[0], this.ball[2]) < 0.3) this.at(0, 'slam', () => this.strike(m));
    if (m.fire) this.sear(dt, m);
  }
  // the hammer has met the floor
  strike(m, o = {}) {
    const q = this.ball,
      g = [q[0], World.height(q[0], q[2]), q[2]],
      big = m.big || 1,
      hot = this.white;
    if (q[1] - g[1] > 1.1) return;
    Impact.land(g, 2.4 * big, { r: 0.5 * big, ring: 0.7 * big, snd: 'tamsinHammer', c: hot > 0.5 ? [1.2, 0.4, 0.1] : undefined });
    FX.sparks([g[0], g[1] + 0.12, g[2]], 34, [0, 1, 0], [3.2, 1.5, 0.45], 8);
    Debris.throwChips([g[0], g[1] + 0.05, g[2]], [0, 1, 0], 'stone', 10 * big);
    G.hitstop(0.05);
    G.shake(0.3 * big);
    this.peal.toll(0.16 * big);
    if (!this.hitOn.p && this.blast(g, 0.85 + 0.35 * big, { dmg: m.dmg * 0.62 }) === 'hit') this.hitOn.p = 1;
    this.wreck(g, 0.45 + 0.4 * big);
    if (big >= 1.3) this.shock(g, { speed: 6.6, max: 2.6 + 1.5 * big, dmg: 13, kind: 'light', w: 0.9 * big });
    if (hot > 0.5) {
      Scald.pour(g[0], g[2], 0.55 * big, { foe: this, dmg: 8 });
      const n = round(3 + 2 * big);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + rnd(0.6),
          v = rnd(2.6, 4.2);
        this.throw_([g[0], g[1] + 0.12, g[2]], [sin(a) * v, rnd(2.6, 4.4), cos(a) * v], 0.045, 0);
      }
      for (let i = 0; i < 16 * FX.q; i++) {
        const a = rnd(TAU),
          v = rnd(1.4, 4.2) * big;
        FX.lick([g[0] + sin(a) * 0.2, g[1] + 0.1, g[2] + cos(a) * 0.2], [sin(a) * v, rnd(0.6, 2.6), cos(a) * v], rnd(0.4, 0.8) * big, rnd(0.28, 0.6), { d: 3.4, st: 0.05 });
      }
      G.light([g[0], g[1] + 0.8, g[2]], [4.5, 1.4, 0.3], 9, 0.5);
    }
    if (m.crack) this.fissure(g);
  }
  // white iron leaves a line of itself on everything it passes over
  sear(dt, m) {
    const on = this.ct > m.hit[0][0] - 0.06 && this.ct < m.hit[m.hit.length - 1][1] + 0.06;
    if (!on || !this.ball) {
      this.seared = null;
      return;
    }
    const b = this.ball,
      l = this.seared || b,
      n = min(6, 1 + ((vdist(l, b) / 0.16) | 0));
    for (let i = 0; i < n; i++) {
      const p = vlerp(l, b, (i + random()) / n);
      FX.lick(vadd(p, [rnd(-0.08, 0.08), rnd(-0.08, 0.08), rnd(-0.08, 0.08)]), vadd(vmul(vsub(b, l), rnd(6, 16)), [rnd(-0.3, 0.3), rnd(0.1, 0.9), rnd(-0.3, 0.3)]), rnd(0.26, 0.5), rnd(0.2, 0.42), { d: 4, g: 2.6, st: 0.05 });
    }
    if (random() < dt * 26 * FX.q) FX.add({ p: l, v: [rnd(-0.3, 0.3), rnd(0.4, 1.2), rnd(-0.3, 0.3)], t: 1, s: 0.2, s1: rnd(0.5, 0.9), c: [0.052, 0.026, 0.014], a: 0.4, l: rnd(0.6, 1.1), d: 1.5, fi: 0.4 });
    if (random() < dt * 60) Spill.burst(b, vnorm(vsub(b, l)), { blood: 'bell', amount: 0.3, speed: 2.4, wide: 0.8 });
    this.seared = b.slice();
    this.spun += hyp(b[0] - l[0], b[2] - l[2]);
    const y = World.height(b[0], b[2]);
    if (this.spun > 0.7 && b[1] - y < 1.7 && !m.slam) {
      this.spun = 0;
      Scald.pour(b[0], b[2], rnd(0.2, 0.3), { foe: this, dmg: 6, time: 1.9 });
    }
  }
  // metal thrown: it flies, it lands, it burns
  throw_(p, v, r, dmg = 13) {
    this.blobs.push({ p: p.slice(), v: v.slice(), r, dmg, last: -1, t: 0 });
  }
  flying(dt) {
    const id = Spill.id('bell');
    for (let i = this.blobs.length - 1; i >= 0; i--) {
      const b = this.blobs[i];
      b.t += dt;
      b.v[1] -= TAM_FALL * dt;
      for (let c = 0; c < 3; c++) b.p[c] += b.v[c] * dt;
      if (Wounds.level !== 'none') b.last = Spill.rope(b.last, id, b.p, vmul(b.v, 0.86), b.r * 0.55, 0.5);
      const k = b.r * 9;
      FX.glows.push({ p: b.p.slice(), s: 0.16 + b.r * 3.2, c: [2.6 * k, 0.75 * k, 0.12 * k] });
      if (random() < dt * 40 * FX.q) FX.embers(b.p, 1, 0.6);
      const y = World.height(b.p[0], b.p[2]);
      if (b.p[1] < y + 0.06 || b.t > 4) {
        this.blobs.splice(i, 1);
        const g = [b.p[0], y, b.p[2]];
        Spill.burst(vadd(g, [0, 0.08, 0]), [0, 1, 0], { blood: 'bell', amount: 0.5 + b.r * 8, speed: 2.6, wide: 0.9 });
        if (b.dmg) {
          Scald.pour(g[0], g[2], 0.24 + b.r * 4.2, { foe: this, dmg: 7 });
          this.blast(g, 0.3 + b.r * 4, { dmg: b.dmg, kind: 'light' });
          G.light(vadd(g, [0, 0.5, 0]), [2.6, 0.8, 0.18], 5, 0.4);
          Snd.play('tamsinSplat', { p: g, v: 0.6 + b.r * 6, r: rnd(0.9, 1.12) });
        }
      }
    }
  }
  // a throw that comes down at q after t seconds
  lobAt(a, q, t, r, dmg) {
    this.throw_(a, [(q[0] - a[0]) / t, (q[1] - a[1]) / t + 0.5 * TAM_FALL * t, (q[2] - a[2]) / t], r, dmg);
  }
  // where he will be, t seconds from now, if he goes on as he is going
  ahead(t) {
    const p = G.player.pos,
      q = Watch.at(0.12) || {};
    return [p[0] + clamp(q.vx || 0, -4, 4) * t, p[1], p[2] + clamp(q.vz || 0, -4, 4) * t];
  }
  // the ground lets go of what is under it
  gout(p, s = 1) {
    const n = 9 * FX.q;
    for (let i = 0; i < n; i++) {
      const u = random();
      FX.lick(vadd(p, [rnd(-0.14, 0.14), rnd(0, 0.1), rnd(-0.14, 0.14)]), [rnd(-0.6, 0.6), rnd(1.6, 6.2) * s, rnd(-0.6, 0.6)], (0.85 - 0.4 * u) * s, rnd(0.3, 0.62), { d: 2.6, g: 1.2, st: 0.09 });
    }
    for (let i = 0; i < 3 * FX.q; i++) FX.add({ p: vadd(p, [rnd(-0.2, 0.2), rnd(0.6, 1.8) * s, rnd(-0.2, 0.2)]), v: [rnd(-0.4, 0.4), rnd(0.8, 2), rnd(-0.4, 0.4)], t: 1, s: 0.3, s1: rnd(0.8, 1.5), c: [0.052, 0.026, 0.014], a: 0.5, l: rnd(0.9, 1.7), d: 1.2, fi: 0.4, w: rnd(-1, 1) });
  }
  // the floor opens towards him, a step at a time
  fissure(g) {
    const a = this.yaw + clamp(wrapA(yawOf(this.pos, G.player.pos) - this.yaw), -0.5, 0.5),
      d = dirY(a);
    let bend = 0;
    const q = [g[0], 0, g[2]];
    for (let i = 1; i < 10; i++) {
      bend = clamp(bend + rnd(-0.14, 0.14), -0.24, 0.24);
      q[0] += sin(a + bend) * 0.95;
      q[2] += cos(a + bend) * 0.95;
      const p = [q[0], World.height(q[0], q[2]), q[2]];
      if (hyp(p[0] - this.mid[0], p[2] - this.mid[2]) > 14.5) break;
      this.soon(0.05 + 0.075 * i, () => {
        const s = 0.8 + 0.4 * random();
        this.gout(p, s);
        Spill.burst(vadd(p, [0, 0.1, 0]), vnorm(vadd([0, 1, 0], vmul(d, 0.25))), { blood: 'bell', amount: 1.5, speed: 5.2, wide: 0.3 });
        FX.sparks(vadd(p, [0, 0.1, 0]), 10, [0, 1, 0], [3.2, 1.2, 0.3], 7);
        Debris.throwChips(p, [0, 1.3, 0], 'stone', 5);
        Scald.pour(p[0], p[2], 0.42 * s, { foe: this, dmg: 8, time: 3.4 });
        G.light(vadd(p, [0, 0.7, 0]), [3.4, 1.0, 0.2], 6, 0.35);
        G.shake(0.1);
        Snd.play('tamsinRift', { p, r: rnd(0.88, 1.12) });
        if (!this.split && this.blast(p, 0.45, { dmg: 22 }) === 'hit') this.split = true;
      });
    }
    this.split = false;
  }
  on_work(dt) {
    if (this.state !== 'calm') return;
    const m = this.moulds[0];
    if (this.ct > 1.35 && this.ct < 2.85 && this.held) {
      this.dribble(dt, 0.6, m.stands ? m.cup() : null);
      if (m.fill < 0.85) m.take(dt * 0.1);
    }
    this.at(1.35, 'pour', () => Snd.play('tamsinCast', { p: this.bowl, v: 0.6, r: 0.72 }));
    for (const [t, k] of [[3.75, 1], [4.16, 0.7]]) this.at(t, 'tap' + t, () => this.settle(m, k));
  }
  // a tap on the side of it, for the bubbles
  settle(m, k) {
    const q = vmad(this.ball, vnorm(vsub(m.p, [this.ball[0], m.p[1], this.ball[2]])), 0.16);
    Snd.play('tamsinTap', { p: q, v: k, r: rnd(0.96, 1.05) });
    FX.sparks(q, 8 + 8 * k, vnorm(vsub(this.ball, m.p)), [3, 1.4, 0.4], 4);
    if (!m.stands) return;
    m.jolt = max(m.jolt, 0.5 * k);
    m.jd = vnorm(vsub([m.p[0], 0, m.p[2]], [this.ball[0], 0, this.ball[2]]));
    Debris.throwChips(q, vnorm(vsub(this.ball, m.p)), 'stone', 3);
    FX.dust(q, 2, 0.4);
  }
  // another one
  on_cast(dt) {
    const t = this.ct,
      j = this.job;
    if (!j) return;
    if (t < 0.85) {
      // the last of the way there
      const k = 1 - exp(-6 * dt);
      this.go2((j.p[0] - this.pos[0]) * k, (j.p[2] - this.pos[2]) * k, dt);
      this.yaw = dampA(this.yaw, yawOf(this.pos, j.m.p), 8, dt);
    }
    this.at(0.92, 'pour', () => {
      Snd.play('tamsinCast', { p: this.lip() });
      // he will come out on the other side
      const a = yawOf(this.pos, j.m.p);
      j.m.way = abs(wrapA(j.m.yaw - a)) < PI / 2 ? j.m.yaw : j.m.yaw + PI;
      this.nextMan = G.time + rnd(17, 24);
    });
    if (t > 0.92 && t < 1.82 && this.full > 0) {
      this.full = max(0, this.full - dt * 0.52);
      this.dribble(dt, 1, j.m.stands ? j.m.cup() : null);
      if (j.m.ready) j.m.take(dt / 0.84);
    }
    this.at(2.62, 'tap', () => this.settle(j.m, 1.2));
  }
  // a thin run of it off the lip, straight down. cup: where it goes in, if it goes into anything
  dribble(dt, k = 1, cup) {
    const a = this.lip(),
      id = Spill.id('bell');
    if (Wounds.level !== 'none')
      for (let i = 0; i < 2; i++) this.gush[i] = Spill.rope(this.gush[i] === undefined ? -1 : this.gush[i], id, [a[0] + rnd(-0.008, 0.008), a[1], a[2] + rnd(-0.008, 0.008)], [rnd(-0.04, 0.04), -0.8, rnd(-0.04, 0.04)], (i ? 0.012 : 0.024) * k, 1.2);
    const g = cup || [a[0], World.height(a[0], a[2]), a[2]];
    FX.glows.push({ p: a, s: 0.24, c: [0.8 * k, 0.27 * k, 0.05 * k] });
    if (random() < dt * 26) FX.sparks(vadd(g, [0, 0.05, 0]), 2, [0, 1, 0], [3, 1.2, 0.3], 3);
    if (cup) {
      // it spits, and what was in the clay comes out of the flues burning
      FX.glows.push({ p: cup, s: 0.3, c: [1.1 * k, 0.36 * k, 0.065 * k] });
      G.light(vadd(cup, [0, 0.2, 0]), [3 * k, k, 0.2 * k], 6, 0.08);
      if (random() < dt * 30 * FX.q) FX.lick(vadd(cup, [rnd(-0.07, 0.07), 0, rnd(-0.07, 0.07)]), [rnd(-0.2, 0.2), rnd(0.6, 1.7), rnd(-0.2, 0.2)], rnd(0.16, 0.34) * (0.6 + 0.5 * k), rnd(0.2, 0.42));
      if (random() < dt * 9) FX.embers(cup, 2, 1.4);
      if (random() < dt * 7 * k) Spill.burst(cup, vnorm([rnd(-1, 1), 1.4, rnd(-1, 1)]), { blood: 'bell', amount: 0.35, speed: 2, wide: 0.5 });
      return g;
    }
    this.drip = (this.drip || 0) - dt;
    if (this.drip < 0) {
      this.drip = 0.4;
      Stains.pool(g[0], g[2], 0.2 + 0.2 * k, 'bell', 1.4);
    }
    return g;
  }
  on_notice() {
    this.at(2.12, 'heave', () => {
      this.gust = 1.2;
      const p = this.sk.attach(TB.chest, [0.3, 3.13, -0.33]);
      Snd.play('tamsinHuff', { p: this.pos });
      for (let i = 0; i < 14; i++) FX.add({ p, v: [rnd(-0.5, 0.5), rnd(1.4, 3), rnd(-0.5, 0.5)], t: 1, s: 0.1, s1: rnd(0.5, 0.9), c: [0.05, 0.028, 0.018], a: 0.5, l: rnd(1, 1.9), d: 1.1, fi: 0.1 });
      FX.embers(p, 16, 2);
    });
  }
  on_stamp() {
    this.at(0.54, 'stamp', () => {
      const f = this.steps.f[1].p,
        g = [f[0], World.height(f[0], f[2]), f[2]];
      Impact.land(g, 1.6, { r: 0.4, snd: 'thudStone' });
      FX.sparks(vadd(g, [0, 0.05, 0]), 14, [0, 1, 0], [3, 1.4, 0.4], 5);
      if (!this.hitOn.p && this.blast(g, 0.95, { dmg: 14, kind: 'heavy' }) === 'hit') this.hitOn.p = 1;
      this.shock(g, { speed: 5.5, max: 2.4, dmg: 7, kind: 'light', w: 0.9 });
      this.peal.toll(0.1);
    });
  }
  on_pour(dt) {
    const t = this.ct;
    if (t < 0.92 || t > 1.52 || this.full <= 0) return;
    const a = this.lip(),
      c = vsub(a, this.pos),
      d = vnorm([c[0], 0, c[2]]);
    this.pourD = d;
    this.at(0.92, 'go', () => {
      Snd.play('tamsinPour', { p: a });
      this.spent = this.full - 0.46;
      this.poured = 0;
    });
    this.full = max(this.spent, this.full - dt * 0.9);
    const id = Spill.id('bell');
    if (Wounds.level !== 'none') {
      for (let i = 0; i < 5; i++) {
        const v = rnd(2.4, 3.6);
        this.gush[i] = Spill.rope(this.gush[i] === undefined ? -1 : this.gush[i], id, vadd(a, [rnd(-0.07, 0.07), rnd(-0.02, 0.02), rnd(-0.07, 0.07)]), vadd(vmul(d, v), [rnd(-0.3, 0.3), rnd(-0.2, 0.5), rnd(-0.3, 0.3)]), i ? rnd(0.014, 0.024) : 0.04, 1.4);
      }
      if (random() < dt * 30) Spill.sheet(a, vnorm(vadd(d, [0, 0.1, 0])), 'bell', 0.9);
    }
    FX.glows.push({ p: vmad(a, d, 0.3), s: 0.5, c: [1.1, 0.35, 0.06] });
    G.light(vmad(a, d, 0.8), [3, 1, 0.2], 6, 0.08);
    this.poured -= dt;
    if (this.poured < 0) {
      this.poured = 0.085;
      const l = rnd(1.0, 1.7),
        g = [a[0] + d[0] * l, 0, a[2] + d[2] * l];
      this.soon(0.42, () => Scald.pour(g[0], g[2], rnd(0.36, 0.52), { foe: this, dmg: 7, time: 3.6 }));
    }
  }
  on_lob() {
    this.at(0.96, 'throw', () => {
      const a = this.bowl,
        t = clamp(0.62 + dist2(a, G.player.pos) * 0.055, 0.7, 1.3),
        q = this.ahead(t * 0.8);
      this.full = max(0, this.full - 0.34);
      Snd.play('tamsinLob', { p: a });
      FX.embers(a, 20, 2.4);
      for (let i = 0; i < 3; i++) {
        const w = i ? rnd(0.9, 1.7) : 0.25,
          b = rnd(TAU);
        this.lobAt(a, [q[0] + sin(b) * w, q[1], q[2] + cos(b) * w], t + (i ? rnd(-0.1, 0.22) : 0), i ? 0.05 : 0.068, i ? 11 : 15);
      }
    });
  }
  on_fling() {
    this.at(0.72, 'throw', () => {
      const a = this.lp,
        y = yawOf(a, this.ahead(0.35)),
        d = clamp(dist2(a, G.player.pos), 2.4, 11),
        t = 0.36 + d * 0.05;
      Snd.play('tamsinFling', { p: a });
      this.bleedMetal(0.004);
      for (let i = -2; i <= 2; i++) {
        const b = y + i * 0.21,
          l = d * (1 - 0.05 * abs(i)) + rnd(-0.2, 0.2),
          q = [a[0] + sin(b) * l, G.player.pos[1], a[2] + cos(b) * l];
        this.lobAt(a, q, t * rnd(0.95, 1.06), 0.034, 12);
      }
    });
  }
  // what she throws now is hers, and she has only so much of it
  bleedMetal(k) {
    this.hp = max(this.maxHp * 0.02, this.hp - this.maxHp * k);
  }
  on_claw(dt) {
    if (this.ct < 0.44 || this.ct > 0.74) return;
    const p = this.lp;
    if (Wounds.level !== 'none') this.gush[0] = Spill.rope(this.gush[0] === undefined ? -1 : this.gush[0], Spill.id('bell'), p, [rnd(-0.5, 0.5), rnd(-0.2, 0.6), rnd(-0.5, 0.5)], 0.022, 1.2);
    this.at(0.44, 'reach', () => (this.pawed = null));
    const was = this.pawed || p,
      run = vsub(p, was);
    this.pawed = p.slice();
    for (let i = 0; i < 2; i++) FX.lick(vadd(vlerp(was, p, random()), [rnd(-0.07, 0.07), rnd(-0.07, 0.07), rnd(-0.07, 0.07)]), vadd(vmul(run, rnd(6, 16)), [0, rnd(0.2, 0.9), 0]), rnd(0.18, 0.34), rnd(0.16, 0.3), { d: 4, g: 2.4, st: 0.06 });
    this.at(0.6, 'drop', () => Scald.pour(p[0], p[2], 0.34, { foe: this, dmg: 6, time: 2.4 }));
  }
  on_toll(dt) {
    this.at(1.16, 'go', () => {
      Impact.hold(0.16);
      Snd.voice(this, 'heavy');
    });
    this.at(1.36, 'toll', () => {
      const L = this.peal,
        c = L.at,
        n = this.phase === 1 ? 2 : 3;
      for (let i = 0; i < n; i++)
        this.soon(i * 0.62, () => {
          if (Snd.hush) Snd.hush(1, 0);
          L.toll(1 - 0.12 * i);
          G.shake(0.32);
          G.kick(0.03);
          this.shock([c[0], 0, c[2]], { speed: 7.4, max: 15, dmg: 15, kind: 'heavy', w: 1.7 });
          // her own have less to say against it than he has
          for (const f of this.men) if (!f.dead && !f.gone) this.soon(dist2(f.pos, c) / 7.4, () => f.gone || f.ring());
          FX.flash([c[0], c[1] + L.lip + 0.4, c[2]], 2.6, [0.6, 0.42, 0.24], 0.3, 5);
          for (let j = 0; j < 20 * FX.q; j++) {
            const a = rnd(TAU);
            FX.add({ p: [c[0] + sin(a) * PEAL.rim, c[1] + L.lip, c[2] + cos(a) * PEAL.rim], v: [rnd(-0.2, 0.2), rnd(-1.6, -0.3), rnd(-0.2, 0.2)], t: 1, s: 0.06, s1: rnd(0.2, 0.5), c: [0.15, 0.085, 0.05], a: 0.4, l: rnd(0.8, 1.6), d: 1 });
          }
        });
    });
  }
  on_blast(dt) {
    const t = this.ct;
    this.at(0.36, 'suck', () => Snd.play('tamsinHeave', { p: this.hearth, r: 1.16 }));
    this.at(0.93, 'open', () => this.clang(true));
    this.at(4.07, 'shut', () => this.clang(false));
    if (t < 0.4 || t > 1.85) return;
    const a = this.hearth;
    if (t < 0.92) {
      // the draught goes in at the bars
      if (random() < dt * 60 * FX.q) {
        const q = vadd(a, vadd(vmul(this.maw(), rnd(0.6, 1.4)), [rnd(-0.7, 0.7), rnd(-0.6, 0.6), rnd(-0.7, 0.7)]));
        FX.add({ p: q, v: vmul(vsub(a, q), 2.6), t: 2, s: 0.008, c: [1.6, 0.6, 0.15], l: 0.34, st: 0.4 });
      }
      return;
    }
    this.at(0.94, 'roar', () => {
      Snd.play('tamsinRoar', { p: a });
      G.shake(0.3);
    });
    this.flame(a, this.maw(-0.08), smooth(0.92, 1.05, t) * (1 - smooth(1.6, 1.85, t)), dt, 1);
  }
  // fire, by the yard, out of a and along d. k: how much, w: how wide it opens
  flame(a, d, k, dt, w = 1) {
    if (k < 0.02) return;
    const jet = dt * 60 * FX.q * k,
      some = n => (n | 0) + (random() < n % 1 ? 1 : 0);
    for (let i = some(2.6 * jet); i > 0; i--) {
      const v = rnd(5.5, 10.5) * (0.7 + 0.3 * k),
        s = rnd(0.55, 1.1) * (0.55 + 0.45 * k);
      FX.lick(vadd(vmad(a, d, rnd(-0.05, 0.2)), [rnd(-0.09, 0.09), rnd(-0.09, 0.09), rnd(-0.09, 0.09)]), vadd(vmul(d, v), [rnd(-1.1, 1.1) * w, rnd(-0.6, 1.2) * w, rnd(-1.1, 1.1) * w]), s, rnd(0.34, 0.62), { d: 1.5, st: 0.055 });
    }
    // the tongue in the middle of it is clear and nearly white, and the end of it is smoke
    for (let i = some(0.9 * jet); i > 0; i--) FX.lick(a, vmul(d, rnd(9, 12)), rnd(0.2, 0.32), rnd(0.12, 0.2), { c: [1.5, 1.7, 2.2], d: 0.5, g: 0, st: 0.12 });
    for (let i = some(0.5 * jet); i > 0; i--) FX.add({ p: vmad(a, d, rnd(1.6, 3)), v: vadd(vmul(d, rnd(1.2, 2.6)), [rnd(-0.4, 0.4), rnd(0.7, 1.7), rnd(-0.4, 0.4)]), t: 1, s: 0.3, s1: rnd(0.9, 1.6), c: [0.052, 0.026, 0.014], a: 0.5, l: rnd(0.8, 1.5), d: 1.3, fi: 0.35, w: rnd(-1, 1) });
    for (let i = some(0.7 * jet); i > 0; i--) FX.add({ p: a, v: vadd(vmul(d, rnd(5, 13)), [rnd(-1.6, 1.6), rnd(-0.6, 2.4), rnd(-1.6, 1.6)]), t: 2, s: rnd(0.006, 0.014), c: [3, 1.4, 0.4], l: rnd(0.4, 1), g: -5, d: 1.3, st: 0.35, fl: World.height(a[0], a[2]) + 0.02 });
    if (random() < 0.5 * jet) FX.embers(vmad(a, d, rnd(0.4, 2.8)), 1, 2);
    FX.glows.push({ p: vmad(a, d, 0.1), s: 0.55 * k, c: [1.5 * k, 0.55 * k, 0.12 * k] }, { p: vmad(a, d, 1.6), s: 2.1 * k, c: [0.34 * k, 0.09 * k, 0.012 * k] });
    G.light(vmad(a, d, 1.4), [(5 + rnd(-0.8, 0.8)) * k, 1.6 * k, 0.32 * k], 9, 0.08);
  }
  clang(open) {
    const a = this.hearth;
    Snd.play(open ? 'tamsinDoor' : 'tamsinShut', { p: a });
    FX.sparks(a, open ? 10 : 18, this.maw(), [3, 1.4, 0.4], 4);
    if (!open) this.add.kick(TAM.at('back'), 1.4);
  }
  on_stream(dt) {
    const t = this.ct;
    this.at(0.42, 'suck', () => Snd.play('tamsinHeave', { p: this.hearth }));
    const a = this.hearth,
      k = smooth(1.08, 1.24, t) * (1 - smooth(2.9, 3.15, t));
    this.gushes = null;
    if (t < 1.08 || t > 3.2) return;
    this.at(1.08, 'go', () => {
      Snd.play('tamsinGush', { p: a });
      G.shake(0.35);
      this.bleedMetal(0.012);
      this.poured = 0;
      this.t0 = 0;
    });
    this.t0 += dt;
    const d = this.maw(),
      h = vnorm([d[0], 0, d[2]]),
      v = 9.2 * (0.55 + 0.45 * k),
      id = Spill.id('bell');
    if (Wounds.level !== 'none') {
      for (let i = 0; i < 7; i++) {
        const w = i ? 0.5 : 0.1,
          s = v * (i ? rnd(0.82, 1.04) : 1);
        this.gush[i] = Spill.rope(this.gush[i] === undefined ? -1 : this.gush[i], id, vadd(a, [rnd(-0.06, 0.06), rnd(-0.06, 0.06), rnd(-0.06, 0.06)]), [h[0] * s + rnd(-w, w), 0.6 + rnd(-w, w), h[2] * s + rnd(-w, w)], (i ? rnd(0.014, 0.03) : 0.06) * (0.4 + 0.6 * k), 1.5);
      }
      if (random() < dt * 34) Spill.sheet(a, vnorm(vadd(h, [rnd(-0.1, 0.1), rnd(0, 0.14), rnd(-0.1, 0.1)])), 'bell', 1.1);
    }
    this.flame(a, vnorm(vadd(h, [0, 0.05, 0])), 0.4 * k, dt, 0.6);
    // it falls as it goes, and the front of it takes a moment to get there
    const y = World.height(a[0] + h[0] * 4, a[2] + h[2] * 4),
      T = (0.6 + sqrt(0.36 + 2 * TAM_FALL * max(0.2, a[1] - y))) / TAM_FALL,
      at = u => [a[0] + h[0] * v * u, a[1] + 0.6 * u - 0.5 * TAM_FALL * u * u, a[2] + h[2] * v * u],
      e = min(T, this.t0),
      q = [0, 0.4, 0.72, 1].map(u => at(u * e));
    this.gushes = k > 0.3 ? [[q[0], q[1], 0.18], [q[1], q[2], 0.22], [q[2], q[3], 0.26]] : null;
    for (let i = 1; i < 4; i++) FX.glows.push({ p: q[i], s: 0.7, c: [1.0 * k, 0.3 * k, 0.05 * k] });
    G.light(q[2], [5 * k, 1.6 * k, 0.32 * k], 9, 0.08);
    this.poured -= dt;
    if (this.poured < 0 && this.t0 > T) {
      this.poured = 0.1;
      const g = at(T);
      Scald.pour(g[0] + rnd(-0.2, 0.2), g[2] + rnd(-0.2, 0.2), rnd(0.4, 0.62), { foe: this, dmg: 8, time: 3.2 });
      Spill.burst([g[0], y + 0.1, g[2]], vnorm(vadd(vmul(h, 0.7), [0, 1, 0])), { blood: 'bell', amount: 0.8, speed: 3.4, wide: 0.6 });
    }
  }
  on_fill(dt) {
    this.at(0.95, 'dip', () => {
      Snd.play('tamsinDip', { p: this.bowl });
      FX.embers(this.bowl, 24, 1.8);
    });
    if (this.ct > 0.95 && this.ct < 1.6) {
      this.full = min(1, max(this.full, smooth(0.95, 1.5, this.ct)));
      if (random() < dt * 40) FX.sparks(this.bowl, 3, [0, 1, 0], [3, 1.3, 0.35], 4);
      FX.glows.push({ p: this.bowl, s: 0.6, c: [1.2, 0.4, 0.07] });
    }
  }
  // ───── what goes up
  on_leap(dt, m, P) {
    const t = this.ct,
      p = G.player,
      L = this.peal,
      up = 0.86,
      top = 1.36,
      go = 1.88,
      hit = 2.2;
    this.at(0.3, 'rattle', () => {
      L.shiver = 0.8;
      Snd.play('tamsinPull', { p: L.crown });
    });
    if (t < up) {
      this.fly = 0;
      // dust comes down off the bell: anybody standing under it has been told
      if (random() < dt * 30 * FX.q) {
        const a = rnd(TAU),
          r = rnd(0.4, 2.5);
        FX.add({ p: [L.at[0] + sin(a) * r, L.at[1] + L.lip, L.at[2] + cos(a) * r], v: [0, rnd(-1, -0.2), 0], t: 1, s: 0.05, s1: rnd(0.2, 0.4), c: [0.17, 0.095, 0.056], a: 0.4, l: rnd(0.8, 1.5), d: 0.6, g: -2 });
      }
      return;
    }
    this.at(up, 'go', () => {
      this.from = this.pos.slice();
      this.land = null;
      this.r = 0.01;
      Snd.play('tamsinHaul', { p: this.sk.P[TB.ring].slice() });
      FX.dust(this.pos, 14, 1.4);
    });
    // she goes for where he is, until there is no more changing it
    if (t < go - 0.12 || !this.land) {
      const q = this.ahead(max(0, hit - t) * 0.45),
        a = yawOf(this.from, q),
        o = this.out(q),
        k = o > 10.6 ? 10.6 / o : 1,
        z = [this.mid[0] + (q[0] - this.mid[0]) * k, 0, this.mid[2] + (q[2] - this.mid[2]) * k],
        g = vmad(z, dirY(a), -2.3);
      this.land = this.land ? vlerp(this.land, g, 1 - exp(-9 * dt)) : g;
    }
    const e = smooth(up, hit, t),
      x = lerp(this.from[0], this.land[0], e),
      z = lerp(this.from[2], this.land[2], e);
    if (t < hit + 0.05) this.go2(x - this.pos[0], z - this.pos[2], dt);
    const high = max(0.5, L.over(this.out()) - 2.42);
    this.fly = t < top ? high * pow((t - up) / (top - up), 1.7) : t < go ? high : high * max(0, 1 - pow((t - go) / (hit - go), 2));
    this.at(top, 'bell', () => this.fell_());
    if (t > top && t < go) {
      // where she is going to be
      const q = vmad(this.land, dirY(this.yaw), 2.2),
        k = smooth(top, top + 0.2, t);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU + G.time * 2,
          r = lerp(2.4, 1.3, smooth(top, hit, t));
        FX.glows.push({ p: [q[0] + sin(a) * r, World.height(q[0], q[2]) + 0.08, q[2] + cos(a) * r], s: 0.18, c: [1.2 * k, 0.4 * k, 0.09 * k] });
      }
    }
    if (t >= hit - 0.02) this.r = 0.62;
    this.at(hit, 'land', () => {
      this.fly = 0;
      this.strike(m);
      this.wreck(this.pos, 0.6);
      Impact.land(this.pos, 7, { ring: 1.4 });
      this.shock([this.ball[0], 0, this.ball[2]], { speed: 7, max: 7, dmg: 16, kind: 'heavy', w: 1.8 });
      L.toll(0.9);
      G.kick(0.06);
      // and it has gone up again faster than it came down
      FX.dust(L.at, 20, 2);
    });
  }
  // the great bell meets the floor
  fell_() {
    const L = this.peal,
      c = L.at,
      p = G.player;
    Impact.land(c, 15, { r: 2.5, ring: 1.7, snd: 'tamsinFalls' });
    L.toll(1.3, undefined, true);
    G.shake(0.9);
    G.kick(0.08);
    for (let i = 0; i < 30 * FX.q; i++) {
      const a = rnd(TAU),
        v = rnd(2, 5);
      FX.add({ p: [c[0] + sin(a) * 2.5, c[1] + 0.1, c[2] + cos(a) * 2.5], v: [sin(a) * v, rnd(0.2, 1.6), cos(a) * v], t: 1, s: rnd(0.2, 0.4), s1: rnd(0.8, 1.7), c: [0.15, 0.08, 0.046], a: 0.5, l: rnd(0.9, 1.8), d: 1.9, fi: 0.05 });
    }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      Debris.throwChips([c[0] + sin(a) * 2.5, c[1] + 0.05, c[2] + cos(a) * 2.5], [sin(a), 1, cos(a)], 'stone', 4);
    }
    this.wreck(c, PEAL.rim);
    this.shock([c[0], 0, c[2]], { speed: 8, max: 15, dmg: 18, kind: 'heavy', w: 2 });
    this.shocks[this.shocks.length - 1].r = 2.6;
    if (L.under(p.pos) > -0.25 && !p.dead) p.takeHit({ dmg: 46, kind: 'slam', foe: this, parry: false, from: c });
  }
  // while it stands on the floor nobody walks through it
  fence(dt) {
    const L = this.peal,
      p = G.player;
    if (L.lip > 1.7 || p.dead) return;
    const d = hyp(p.pos[0] - L.at[0], p.pos[2] - L.at[2]),
      m = PEAL.rim + p.r + 0.06;
    if (d >= m) return;
    const k = min(m - d, 9 * dt),
      x = d > 0.01 ? (p.pos[0] - L.at[0]) / d : 1,
      z = d > 0.01 ? (p.pos[2] - L.at[2]) / d : 0;
    p.pos[0] += x * k;
    p.pos[2] += z * k;
  }
  // ───── the ladle is dry
  on_tap(dt, m, P) {
    const t = this.ct,
      a = this.hearth;
    this.at(0.1, 'dry', () => {
      this.full = min(this.full, 0.12);
      Snd.warm('tamsinCry');
      Snd.warm('tamsinDie');
    });
    this.at(1.0, 'drop', () => {
      this.full = 0;
      const q = this.lip();
      Spill.bead(Spill.id('bell'), q[0], q[1], q[2], 0, 0, 0, 0.022, 3, 0);
    });
    this.at(1.08, 'word', () => G.bossPhase(this));
    this.at(1.57, 'toss', () => {
      this.held = false;
      const d = qrot(qaxis(0, 1, 0, this.yaw), [0.75, 0, 0.66]);
      this.toss = { p: this.lp.slice(), q: this.ladQ.slice(), v: [d[0] * 5.6, 3.4, d[2] * 5.6], w: qrot(this.ladQ, [2.2, 6.4, 1.5]), on: 0 };
      Snd.play('swingBig', { p: this.lp, top: 0.1 });
    });
    this.at(2.3, 'open', () => this.clang(true));
    this.at(2.92, 'in', () => {
      Snd.play('tamsinGlove', { p: a, r: 0.85, v: 0.7 });
      Snd.play('tamsinCry', { p: this.pos });
      this.gust = 3;
      G.shake(0.4);
      Spill.burst(a, this.maw(0.3), { blood: 'bell', amount: 2.4, speed: 4.6, wide: 0.7 });
      this.shock([this.pos[0], 0, this.pos[2]], { speed: 6, max: 5, dmg: 12, kind: 'heavy', w: 1.4 });
    });
    if (t > 2.92 && t < 3.8) {
      this.gust = max(this.gust, 1.6);
      if (random() < dt * 24) Spill.burst(a, this.maw(0.2), { blood: 'bell', amount: 0.7, speed: 3, wide: 0.8 });
      if (random() < dt * 50 * FX.q) FX.lick(vadd(a, [rnd(-0.16, 0.16), rnd(-0.1, 0.16), rnd(-0.16, 0.16)]), vadd(vmul(this.maw(), rnd(0.6, 2)), [0, rnd(0.8, 2.2), 0]), rnd(0.35, 0.75), rnd(0.3, 0.6));
    }
    this.at(3.72, 'hand', () => {
      this.phase = 2;
      this.guard = TAM_ON2;
      this.glove.hide = false;
      this.bleedMetal(0);
      const q = this.lp;
      Spill.burst(q, [0, 1, 0], { blood: 'bell', amount: 2.6, speed: 4.2, wide: 0.9 });
      FX.flash(q, 1.6, [2.6, 0.8, 0.14], 0.3);
      FX.embers(q, 50, 2.8);
      G.light(q, [6, 2, 0.4], 12, 0.7);
      Snd.play('tamsinGlove', { p: q });
    });
    this.at(4.6, 'grip', () => {
      Snd.play('tamsinGrip', { p: this.ball });
      FX.sparks(this.hamP, 24, [0, 1, 0], [3, 1.4, 0.4], 5);
      this.said = 0;
    });
  }
  // the ladle, on its own
  tossed(dt) {
    const o = this.toss;
    if (!o || o.on > 2) return;
    o.v[1] -= TAM_FALL * dt;
    for (let c = 0; c < 3; c++) o.p[c] += o.v[c] * dt;
    const l = vlen(o.w);
    if (l > 1e-3) o.q = qnorm(qmul(qaxis(o.w[0] / l, o.w[1] / l, o.w[2] / l, l * dt), o.q));
    // its two ends and the bowl, against the floor
    let low = 9,
      at = null;
    for (const e of [[0, 0, -0.75], [0, -0.16, TAM_BOWL], [0.26, 0.02, TAM_BOWL], [-0.26, 0.02, TAM_BOWL]]) {
      const q = vadd(o.p, qrot(o.q, e)),
        y = q[1] - World.height(q[0], q[2]) - 0.025;
      if (y < low) {
        low = y;
        at = q;
      }
    }
    if (low < 0) {
      o.p[1] -= low;
      const r = vsub(at, o.p),
        u = vadd(o.v, vcross(o.w, r));
      if (u[1] < 0) {
        const j = -u[1] * (u[1] < -1.2 ? 1.35 : 1) * 0.5;
        o.v[1] += j;
        o.v[0] *= 0.9;
        o.v[2] *= 0.9;
        o.w = vmul(vadd(o.w, vmul(vcross(r, [0, j, 0]), 1.6)), 0.86);
        if (u[1] < -1.4) {
          Snd.play('thudIron', { p: at, v: min(1, -u[1] * 0.25) });
          FX.sparks(at, 10, [0, 1, 0], [3, 1.4, 0.4], 4);
        }
      }
      if (vlen(o.v) < 0.35 && vlen(o.w) < 0.8) o.on++;
    }
    this.lad.m = m4trs(o.p, o.q);
  }
  // ───── the end of it
  on_die(dt) {
    this.at(0.9, 'knee', () => FX.dust(this.pos, 8, 0.8));
    // it was her fire in them
    this.at(1.2, 'men', () => {
      for (const f of this.men) if (!f.dead && !f.gone && !f.cold) f.last = rnd(1.4, 3);
    });
    this.at(1.85, 'down', () => {
      Impact.land(this.pos, 3, { snd: 'tamsinKnees' });
      this.peal.toll(0.7);
    });
    this.at(4.4, 'last', () => this.peal.toll(0.5));
  }
  dying(dt) {
    super.dying(dt);
    this.white = damp(this.white, 0, 0.5, dt);
    this.disv = 0;
  }
  die(h) {
    Snd.warm('tamsinSet');
    this.later.length = this.blobs.length = 0;
    this.fly = 0;
    this.r = 0.62;
    super.die(h);
  }
  // ───── each frame
  update(dt) {
    super.update(dt);
    if (this.later.length) {
      const L = this.later;
      this.later = [];
      for (const e of L) if ((e.t -= dt) > 0) this.later.push(e);
        else if (!this.dead) e.f();
    }
    if (this.blobs.length) this.flying(dt);
    this.tossed(dt);
    this.fence(dt);
    if (this.moulds) for (const m of this.moulds) m.step(dt, q => this.born(q), [G.player, this]);
    this.noises(dt);
  }
  // the fire goes on in her for as long as there is any, and is louder with the door open
  hush() {
    if (this.fire) this.fire.stop(0.4);
    this.fire = null;
  }
  noises(dt) {
    if (!this.roused && !this.heard && this.dist() < 24) {
      this.heard = true;
      Snd.warm('tamsinNotice');
    }
    const L = this.peal,
      k = this.dead ? max(0, 1 - this.deadT / 6) : 1,
      hot = this.gone || this.dist() > 24 ? 0 : k * clamp(0.55 * this.lit + 0.6 * clamp(this.p('door')), 0, 1.5);
    if (hot < 0.03) this.hush();
    else if (this.fire && !this.fire.dead) {
      this.fire.move(this.hearth);
      this.fire.vol(hot);
      this.fire.rate(0.92 + 0.12 * clamp(this.heart, 0, 2));
    } else if ((this.fireT = (this.fireT || 0) - dt) < 0) {
      this.fireT = 1;
      this.fire = Snd.at('tamsinFire', this.hearth, { v: 0, reach: 5 });
    }
    // the chain, going over the wheel
    if (L.creak > 0.52) {
      L.creak = 0;
      Snd.play('tamsinChain', { p: vlerp(this.sk.P[TB.ring], L.pts[24], 0.4), v: clamp(0.2 + abs(L.v) * 0.12, 0, 1), r: rnd(0.9, 1.1) });
    }
    // what comes up the flue
    const p = this.sk.attach(TB.chest, [0.303, 3.14, -0.336]);
    if (random() < dt * (5 + 14 * max(0, this.heart)) * k * FX.q)
      FX.add({ p, v: [rnd(-0.1, 0.1), rnd(0.5, 1.1), rnd(-0.1, 0.1)], t: 1, s: 0.05, s1: rnd(0.35, 0.7), c: [0.036, 0.022, 0.016], a: 0.42, l: rnd(1.4, 2.6), d: 0.5, fi: 0.15, w: rnd(-0.6, 0.6) });
    if (random() < dt * 6 * max(0, this.heart - 0.4) * k * FX.q) FX.embers(p, 1, 0.8);
  }
  step(i, f, k) {
    if (f.p[1] < -0.01) FX.splash([f.p[0], 0, f.p[2]], 0.24 + 0.12 * k, 4);
    else FX.dust(f.p, 2, 0.3);
    Snd.play('tamsinStep', { p: f.p, v: 0.6 + 0.4 * k, r: i ? 0.95 : 1.03 });
    if (this.dist() < 4) G.shake(0.03 * k);
  }
  footing(m) {
    if (!m.feet) return null;
    const p = (k, i) => this.p(k, i);
    return [
      [p('lf', 0), max(0, p('lf', 1)), p('lf', 2), p('lfR', 0), p('lfR', 1)],
      [p('rf', 0), max(0, p('rf', 1)), p('rf', 2), p('rfR', 0), p('rfR', 1)],
    ];
  }
  standing(B, dt) {
    const S = this.sway,
      at = (k, i = 0) => TAM.at(k, i),
      v = hyp(this.v[0], this.v[1]),
      h = this.phase === 2 ? 1.3 : 1;
    B[at('hip')] += 0.045 * S.side;
    B[at('hip', 1)] += 0.01 * S.b - 0.016 * abs(S.side);
    B[at('hipR', 2)] -= 0.045 * S.side;
    B[at('back', 2)] += 0.05 * S.side;
    B[at('back')] -= 0.035 * S.b * (0.6 + S.deep);
    B[at('puff')] += (S.b - 0.4) * (0.75 + 0.9 * S.deep) * h; // she breathes with it, as the fire does
    B[at('heat')] += 0.3 * S.b * (0.4 + S.deep) * h;
    B[at('head', 1)] += 0.06 * S.n(4, 0.4);
    B[at('head', 2)] += 0.05 * S.n(5, 0.35);
    B[at('ham')] += 0.05 * S.n(6, 0.5);
    B[at('ham', 1)] += 0.05 * S.n(7, 0.45);
    B[at('R', 1)] += 0.02 * S.b;
    B[at('L', 1)] += 0.015 * S.b + 0.015 * S.n(8, 0.5);
    if (v > 0.2 && this.steps) {
      const a = this.steps.ph * TAU,
        k = sat(v / 1.4);
      B[at('hip')] += 0.05 * k * cos(a);
      B[at('hip', 1)] += 0.03 * k * cos(2 * a) - 0.02 * k;
      B[at('hipR', 1)] += 0.13 * k * sin(a);
      B[at('hipR', 2)] += 0.06 * k * cos(a);
      B[at('back', 1)] -= 0.2 * k * sin(a);
      B[at('back')] += 0.05 * k + 0.03 * k * cos(2 * a + 0.6);
      B[at('back', 2)] -= 0.04 * k * cos(a);
      B[at('head')] -= 0.03 * k * cos(2 * a);
      B[at('head', 1)] += 0.07 * k * sin(a);
      B[at('R', 2)] += 0.1 * k * sin(a - 0.3);
      B[at('L', 2)] -= 0.06 * k * sin(a - 0.3);
      B[at('L', 1)] += 0.02 * k * cos(2 * a - 0.6);
    }
  }
  // ───── bones
  // the hand b is turned so that a bar held in it runs along d, and otherwise as the forearm has it
  grasp(a, G0, d, roll, pole) {
    const K = this.sk,
      f = a + 1,
      h = a + 3,
      sd = a === TB.armL ? 1 : -1,
      g0 = [sd * TAM_GRIP[0], TAM_GRIP[1], TAM_GRIP[2]],
      z = [0, 0, 1],
      f0 = vnorm(vsub(K.b[h], K.b[f])),
      n0 = vnorm(vsub(f0, vmul(z, f0[2]))),
      B0 = qconj(qbasis(z, n0, vcross(z, n0))),
      off = vsub(g0, K.b[h]);
    let q = K.R[h],
      W = vsub(G0, qrot(q, off));
    for (let i = 0; i < 3; i++) {
      K.limb(a, f, h, W, pole);
      const e = vnorm(vsub(K.P[h], K.P[f]));
      let n = vsub(e, vmul(d, vdot(e, d)));
      // with the bar in line with the arm the elbow has the last word
      const s = vlen(n);
      if (s < 0.35) n = vadd(n, vmul(vsub(pole, vmul(d, vdot(pole, d))), -(0.35 - s)));
      n = vnorm(n);
      q = qmul(qaxis(d[0], d[1], d[2], roll), qmul(qbasis(d, n, vcross(d, n)), B0));
      W = vsub(G0, qrot(q, off));
    }
    K.limb(a, f, h, W, pole);
    K.R[h] = q;
    return K.attach(h, g0);
  }
  // half of what the wrist turns, the forearm turns
  twist(f) {
    const K = this.sk,
      h = f + 2,
      a = vnorm(vsub(K.b[h], K.b[f])),
      q = qmul(qconj(K.R[f]), K.R[h]),
      t = 2 * atan2(q[0] * a[0] + q[1] * a[1] + q[2] * a[2], q[3]);
    K.R[f + 1] = qmul(K.R[f], qaxis(a[0], a[1], a[2], wrapA(t) * 0.5));
    K.P[f + 1] = K.attach(f, K.b[f + 1]);
  }
  shape(P, dt) {
    const K = this.sk,
      p = (k, i = 0) => P[TAM.at(k, i)],
      F = this.steps.f,
      y0 = lerp(this.pos[1], (F[0].p[1] + F[1].p[1]) / 2, 0.8),
      qy = qaxis(0, 1, 0, this.yaw),
      way = v => qrot(qy, v);
    K.root([this.pos[0], y0 + this.fly, this.pos[2]], qy);
    const lx = this.lean[0],
      lz = this.lean[1],
      b0 = p('back'),
      b1 = p('back', 1),
      b2 = p('back', 2);
    K.T[TB.hips] = [p('hip'), p('hip', 1), p('hip', 2)];
    K.L[TB.hips] = qmul(qeuler(p('hipR') + lz * 0.6, p('hipR', 1), 0), qaxis(0, 0, 1, p('hipR', 2) - lx * 0.6));
    K.L[TB.drum] = qmul(qaxis(0, 1, 0, b1 * 0.32), qmul(qaxis(0, 0, 1, b2 * 0.4), qaxis(1, 0, 0, b0 * 0.36)));
    K.L[TB.chest] = qmul(qaxis(0, 1, 0, b1 * 0.68), qmul(qaxis(0, 0, 1, b2 * 0.6), qaxis(1, 0, 0, b0 * 0.64)));
    K.T[TB.chest] = [0, 0.045 * clamp(p('puff'), -2, 2), 0];
    // she looks at you, as far as her neck allows
    let to = 0,
      nod = 0;
    if (this.roused && !this.dead && this.state !== 'open' && this.state !== 'spit' && this.move !== 'tap' && !(this.clip && this.clip.name === 'notice' && this.ct < 1)) {
      const e = G.player.core ? G.player.core() : vadd(G.player.pos, [0, 1.1, 0]),
        h = K.P[TB.head];
      to = clamp(wrapA(yawOf(h, e) - this.yaw - b1 - p('hipR', 1) - p('head', 1)), -0.9, 0.9);
      nod = clamp(-atan2(e[1] - h[1] - 0.25, max(0.8, dist2(h, e))) - b0 - p('hipR') - p('neck') - p('head'), -0.7, 0.6);
    }
    this.lookY = damp(this.lookY || 0, to, 5, dt);
    this.lookN = damp(this.lookN || 0, nod, 5, dt);
    K.bend(TB.neck, p('neck') + this.lookN * 0.35, this.lookY * 0.4);
    K.L[TB.head] = qmul(qeuler(p('head') + this.lookN * 0.65, p('head', 1) + this.lookY * 0.6, 0), qaxis(0, 0, 1, p('head', 2)));
    K.bend(TB.jaw, max(-0.03, p('jaw')));
    this.wink = (this.wink === undefined ? 2 : this.wink) - dt;
    if (this.wink < -0.16) this.wink = rnd(1.2, 5);
    K.bend(TB.lids, 1.3 * clamp(max(p('lids'), this.wink < 0 && !this.dead ? sin((-this.wink / 0.16) * PI) : 0)));
    K.fk(TB.hips, TB.claL);
    // arms. First where the hands are wanted, then the shoulders go with them, then the arms
    const cq = K.R[TB.chest],
      ax = this.state === 'attack' ? this.aim.yaw * this.aim.k * 0.75 : 0,
      hand = k => {
        let x = p(k),
          y = p(k, 1),
          z = p(k, 2);
        if (ax) {
          [x, z] = [cos(ax) * x + sin(ax) * z, cos(ax) * z - sin(ax) * x];
          y += this.aim.up * this.aim.k * 0.5;
        }
        return K.attach(TB.chest, [x, y, z]);
      },
      pole = (k, sd) => {
        const e = p(k);
        return qrot(cq, [sin(e) * sd, -0.3, -cos(e)]);
      },
      dir = (el, az) => way([cos(el) * sin(az), sin(el), cos(el) * cos(az)]);
    // a hammer lies on the floor, it does not go through it
    const GR = hand('R'),
      az = p('ham', 1) + ax,
      lies = q => World.height(GR[0] + q[0] * TAM_BALL, GR[2] + q[2] * TAM_BALL) + 0.17 - GR[1],
      dR0 = dir(p('ham'), az),
      low = lies(dR0),
      dR = dR0[1] * TAM_BALL < low ? dir(Math.asin(clamp(low / TAM_BALL, -1, 1)), az) : dR0,
      two = clamp(p('two')),
      GL0 = hand('L'),
      GL = two > 0.002 ? vlerp(GL0, vmad(GR, dR, -0.31), two) : GL0;
    for (const [k, i, sd, g] of [['R', TB.claR, -1, GR], ['L', TB.claL, 1, GL]]) {
      const s = qrot(qconj(cq), vsub(g, K.attach(TB.chest, [sd * 0.5, 2.34, -0.06])));
      this['up' + k] = damp(this['up' + k] || 0, clamp(s[1] * 0.42 + 0.1, -0.08, 0.42), 18, dt);
      this['fo' + k] = damp(this['fo' + k] || 0, clamp(s[2] * 0.3 - 0.06 + max(0, -s[0] * sd) * 0.3, -0.2, 0.42), 18, dt);
      K.L[i] = qmul(qaxis(0, 1, 0, -sd * this['fo' + k]), qaxis(0, 0, 1, sd * this['up' + k]));
      K.fk(i, i + 2);
    }
    const hp = this.grasp(TB.armR, GR, dR, p('ham', 2), pole('elR', -1)),
      hq = K.R[TB.hanR];
    this.twist(TB.forR);
    this.ham.m = m4trs(hp, hq);
    this.hamP = hp;
    this.hamD = qrot(hq, [0, 0, 1]);
    this.ball = vmad(hp, this.hamD, TAM_BALL);
    // the left: on the ladle, on the shaft below the other hand, or by itself
    if (this.held) GL0[1] = max(GL0[1], World.height(GL0[0], GL0[2]) + 0.22 + TAM_BOWL * sin(p('lad')) * (1 - two));
    const lq = qmul(qy, qmul(qaxis(0, 1, 0, p('lad', 1) + ax), qmul(qaxis(1, 0, 0, p('lad')), qaxis(0, 0, 1, p('lad', 2)))));
    let dL = qrot(lq, [0, 0, 1]);
    if (two > 0.002) dL = vnorm(vlerp(dL, this.hamD, two));
    if (this.held || two > 0.5) {
      const g = two > 0.002 ? vlerp(GL0, vmad(hp, this.hamD, -0.31), two) : GL0;
      this.lp = this.grasp(TB.armL, g, dL, (1 - two) * p('lad', 2) * 0.35, pole('elL', 1));
      this.freeQ = K.R[TB.hanL];
    } else {
      const h = TB.hanL,
        off = vsub(TAM_GRIP, K.b[h]);
      let q = K.R[h];
      for (let i = 0; i < 2; i++) {
        K.limb(TB.armL, TB.forL, h, vsub(GL, qrot(q, off)), pole('elL', 1));
        q = qmul(K.R[TB.forL], qeuler(p('wL'), p('wL', 1), p('wL', 2)));
      }
      K.limb(TB.armL, TB.forL, h, vsub(GL, qrot(q, off)), pole('elL', 1));
      // one hold turns into the other, it does not jump
      this.freeQ = this.freeQ ? qslerp(this.freeQ, q, 1 - exp(-16 * dt)) : q;
      K.R[h] = this.freeQ;
      this.lp = K.attach(h, TAM_GRIP);
    }
    this.twist(TB.forL);
    const fist = clamp(max(p('fist'), two), -0.2, 1.1);
    K.L[TB.thuL] = qmul(qaxis(0, 0, 1, -0.5 * fist), qaxis(1, 0, 0, 0.35 * fist));
    K.bend(TB.finL, 0, 0, -1.15 * fist);
    K.bend(TB.tipL, 0, 0, -1.05 * fist);
    K.fk(TB.thuL, TB.tipL + 1);
    if (this.held) {
      this.ladQ = lq;
      this.lad.m = m4trs(this.lp, lq);
      this.bowl = vadd(this.lp, qrot(lq, [0, lerp(-0.1, 0.07, this.full), TAM_BOWL]));
      this.melt.m = m4trs(this.bowl, qaxis(0, 1, 0, this.yaw), lerp(0.2, 0.285, this.full) * lerp(1, 0.8, sat(abs(p('lad', 2)) / 1.2)));
    }
    // legs
    const s = sin(this.yaw),
      c = cos(this.yaw),
      legs = [];
    for (let i = 0; i < 2; i++) {
      const b = i ? TB.thiR : TB.thiL,
        f = F[i],
        sd = i ? -1 : 1,
        pit = max(0, f.pit),
        toe = 0.24;
      K.L[b] = Q();
      K.fk(b, b + 1);
      let W = [f.p[0] + sin(f.yaw) * toe * (1 - cos(pit)) * 0.6, f.p[1] + 0.185 + (f.up || 0) + 0.2 * sin(min(pit, 1.45)), f.p[2] + cos(f.yaw) * toe * (1 - cos(pit)) * 0.6];
      if (this.fly > 0.01) {
        // off the ground they hang under her
        const h = K.attach(TB.hips, [sd * 0.24, 0.34, i ? -0.26 : 0.1]);
        W = vlerp(vadd(W, [0, this.fly, 0]), h, smooth(0, 0.7, this.fly));
      }
      K.limb(b, b + 1, b + 2, W, [s * 0.92 + c * sd * 0.2, 0.2, c * 0.92 - s * sd * 0.2]);
      K.R[b + 2] = qmul(qaxis(0, 1, 0, f.yaw - sd * 0.2), qaxis(1, 0, 0, lerp(f.pit, 0.7, smooth(0, 0.7, this.fly))));
      legs.push([K.P[b], K.P[b + 1], 0.2], [K.P[b + 1], K.P[b + 2], 0.17]);
    }
    // what swings from her
    const fl = World.height(this.pos[0], this.pos[2]);
    K.L[TB.door] = qaxis(0, 1, 0, 2.0 * max(0, p('door')));
    K.fk(TB.door, TB.door + 1);
    for (const q of this.skirt) q.step(dt, K.R[TB.hips], legs, fl);
    this.tails.step(dt, G.time, fl);
    this.swings(TB.bells, 0.16, dt);
    // the hammer and ladle bones carry nothing; they stay where they are held
    K.P[TB.hammer] = hp;
    K.P[TB.ladle] = this.lp;
    K.R[TB.hammer] = hq;
    K.R[TB.ladle] = lq;
    // and the chain
    const L = this.peal,
      A = K.attach(TB.ring, [0, 2.38, -0.42]);
    K.L[TB.ring] = Q();
    K.fk(TB.ring, TB.ring + 1);
    const to_ = qrot(qconj(cq), vsub([L.at[0], L.at[1] + PEAL.up, L.at[2]], A));
    L.step(A, K.attach(TB.chest, [-0.3, 2.62, -0.1]), smooth(-0.1, 0.24, to_[2] / vlen(to_)), dt);
    K.R[TB.ring] = qmul(cq, qfromTo([0, 1, 0], vnorm(vlerp([0, 1, 0], qrot(qconj(cq), L.pull()), 0.7))));
  }
  // three small bells on a thong
  swings(b, len, dt) {
    const K = this.sk,
      at = K.attach(K.par[b], K.b[b]),
      s = this.jingle || (this.jingle = { x: 0, z: 0, vx: 0, vz: 0, p: at, w: [0, 0], due: 0 });
    if (dt > 0) {
      const w = [(at[0] - s.p[0]) / dt, (at[2] - s.p[2]) / dt],
        g = 9.8 / len,
        h = min(dt, 0.033),
        jx = clamp((w[0] - s.w[0]) / dt, -50, 50),
        jz = clamp((w[1] - s.w[1]) / dt, -50, 50);
      s.vx += (-g * s.x - 3.4 * s.vx - (jx / len) * 0.4) * h;
      s.vz += (-g * s.z - 3.4 * s.vz - (jz / len) * 0.4) * h;
      s.x = clamp(s.x + s.vx * h, -1.2, 1.2);
      s.z = clamp(s.z + s.vz * h, -1.2, 1.2);
      s.w = w;
      s.due -= dt;
      const k = hyp(s.vx, s.vz);
      if (k > 5 && s.due < 0 && this.dist() < 12) {
        s.due = rnd(0.25, 0.6);
        Snd.play('tamsinJingle', { p: at, v: min(0.7, k * 0.05), r: rnd(0.94, 1.07) });
      }
    }
    s.p = at;
    K.P[b] = at;
    K.R[b] = qmul(qmul(qaxis(0, 0, 1, s.x), qaxis(1, 0, 0, -s.z)), K.R[TB.hips]);
  }
  glow(dt) {
    super.glow(dt);
    const life = this.dead ? 1 - smooth(1.5, 6.5, this.deadT) : 1,
      t = G.time;
    this.gust = damp(this.gust, 0, 3, dt);
    this.heart = damp(this.heart, clamp(this.p('heat'), -1, 4), 9, dt);
    this.white = this.dead ? this.white : damp(this.white, this.phase === 2 && this.p('two') > 0.6 ? 1 : this.white > 0.5 ? 0.82 : 0, 1.8, dt);
    const beat = 1 + 0.05 * sin(t * 13) + 0.03 * sin(t * 29 + 2);
    // the more she spends, the less there is to see by
    const spent = this.phase === 2 ? lerp(0.6, 1, sat((this.hp / this.maxHp) * 2)) : 1;
    this.lit = (0.8 + 0.62 * max(-0.6, this.heart) + 0.9 * this.gust) * beat * life * spent;
    this.act.em = max(0, this.lit) + this.burnV * 20;
    if (!(this.open > 0)) this.act.emc = [1, 1, 1];
    this.lad.hide = !this.held && !this.toss;
    this.melt.hide = !this.held || this.full < 0.02;
    this.lad.em = this.held ? 0.35 + 0.65 * this.full : 0.2;
    this.melt.em = (0.92 + 0.08 * sin(t * 7)) * life;
    this.ham.em = 11 * this.white * this.white * beat * (this.dead ? 1 - 0.98 * smooth(1.5, 11, this.deadT) : 1);
    this.glove.em = (0.9 + 0.12 * sin(t * 9) + 0.5 * this.gust) * life;
    if (this.dead) {
      // bronze, by the time it is over. Less than no light in it turns black what is painted as fire
      const k = smooth(2, 7, this.deadT),
        out = smooth(4, 9, this.deadT);
      this.act.tint = [lerp(1, 0.62, k), lerp(1, 0.55, k), lerp(1, 0.48, k)];
      this.act.em = lerp(this.act.em, -1.5, out);
      // so does what she was holding, and what is left in the furnace sets across the mouth of it
      this.glove.tint = this.melt.tint = [lerp(1, 0.06, out), lerp(1, 0.13, out), lerp(1, 0.5, out)];
      this.melt.hide = this.deadT < 0.9;
      this.melt.m = m4trs(this.sk.attach(TB.drum, [0, 1.72, 0.33]), qmul(this.sk.R[TB.drum], qaxis(1, 0, 0, -PI / 2)), 0.36);
    }
    if (life > 0.05) {
      if (this.white > 0.3) FX.glows.push({ p: this.ball, s: 0.75, c: [0.8 * this.white * life, 0.24 * this.white * life, 0.04 * this.white * life] });
      if (!this.glove.hide) {
        FX.glows.push({ p: this.lp, s: 0.5, c: [0.6 * life, 0.18 * life, 0.03 * life] });
        if (random() < dt * 24 * life * FX.q) FX.lick(vadd(this.lp, [rnd(-0.08, 0.08), rnd(-0.06, 0.08), rnd(-0.08, 0.08)]), vadd(vmul(this.pace || [0, 0, 0], 0.2), [0, rnd(0.3, 0.9), 0]), rnd(0.13, 0.26), rnd(0.2, 0.4), { g: 2.6 });
        if (random() < dt * 5 * life) Spill.bead(Spill.id('bell'), this.lp[0], this.lp[1] - 0.12, this.lp[2], 0, 0, 0, rnd(0.008, 0.016), 2, 0);
      }
      const d = clamp(this.p('door'));
      if (d > 0.2) FX.glows.push({ p: this.hearth, s: 0.8, c: [0.7 * d * life, 0.22 * d * life, 0.04 * d * life] });
      // and it looks out as soon as anybody opens the door
      if (d > 0.3 && random() < dt * 22 * d * life * FX.q) FX.lick(vadd(this.hearth, [rnd(-0.1, 0.1), rnd(-0.06, 0.12), rnd(-0.1, 0.1)]), vadd(vmul(this.maw(), rnd(0.1, 0.9)), [0, rnd(0.5, 1.5), 0]), rnd(0.22, 0.46), rnd(0.26, 0.5), { g: 2.4 });
    }
  }
  lights(L) {
    // what falls through the hole in the roof where the bell hangs. Without it she is a black shape with a fire in it
    const q = G.player ? yawOf(this.pos, G.player.pos) : this.yaw,
      up = 3.5 + this.fly;
    L.push({ p: vadd(this.pos, [sin(q + 0.55) * 1.9, up, cos(q + 0.55) * 1.9]), c: [8.4, 6.9, 5.4], r: 6, v: 0 });
    const k = max(0, this.lit) * (0.6 + 0.6 * clamp(this.p('door')));
    if (k > 0.05) L.push({ p: this.sk.attach(TB.drum, [0, 1.7, 0.75]), c: [2.2 * k, 0.7 * k, 0.15 * k], r: 4.5 + 2 * clamp(this.p('door')), v: 0.5 });
    if (this.white > 0.1 && L.length < 8) L.push({ p: vadd(this.ball, [0, 0.1, 0]), c: [2.4 * this.white, 0.75 * this.white, 0.15 * this.white], r: 5, v: 0.5 });
  }
}
Bestiary.add('tamsin', { name: 'Tamsin', cls: Tamsin, packs: ['foe_tamsin', 'foe_casting'], cost: 10, regions: {}, tags: ['keeper'], nacre: 2000 });
