// ───────────────────────── the Gleaner ─────────────────────────
// The net of the Drowned Parish, up on its own ropes, still gathering people in. It means well: anyone it finds below it is drowning.
// It stands on the hands of those who would not let go, ten of them. The two bunches in front are arms as well as legs, and the rest of what it does it does with all of
// itself: it drops, it draws shut, it throws a net of its own. Its body is in gleaner_body.js, its moves in gleaner_moves.js, what it throws in gleaner_net.js.
//   mend     left alone it knots itself together again. Any good blow stops that
//   gather   what it gets its arms round it rocks, and that is no better for you
const GLB = { crown: 1, catch: 2, belly: 3, face: 4, hair: [7, 10], limp: [13, 16], ropes: [19, 39, 59, 67, 75, 83], web: 91, floats: 106, ends: 120, grips: 128 }, // its bones (tools/baker/models/gleaner/_rig.mjs)
  GLE_ANG = [0.62, -0.62, 1.62, -1.62, 2.55, -2.55], // which way each rope runs. 0 and 1 are the two in front
  GLE_RING = 1.12, // and how far from the middle it stands
  GLE_PARTS = ['armL', 'armR', 'legL', 'legR', 'hindL', 'hindR']; // what the hands of each are called when they come off
class Gleaner extends Beast {
  constructor(assets, row, o) {
    super(assets, row, {
      kind: 'gleaner',
      hp: 205,
      stanceMax: 100,
      mass: 1.55,
      flinch: 17,
      r: 0.55,
      ripR: 1.7,
      heft: 1,
      coup: { by: 'ripoS', far: 1.3, near: 0.5, eye: 3.6 }, // up into the bundle, from the ground
      stagger: 3.1,
      noticeT: 2,
      speed: { walk: 1.2, run: 2.7, side: 1.05, back: 1.25, accel: 4.5, turn: 2.6 },
      mind: { near: 1.6, ring: 3.2, eyes: { range: 11, wide: 3.2 }, temper: { bold: 0.55, patient: 0.6, cunning: 0.3, fear: 0.3, tempo: 0.96 } },
      ...o,
      mesh: 'gleaner',
      bones: 'gleanerRig',
      dials: GLE,
      stance: GLE_ON,
      ease: GLE_EASE,
      moves: GLE_MOVES,
      loose: {
        up: [15, 0.5], slide: [13, 0.6], tilt: [12, 0.45], turn: [15, 0.6], swing: [14, 0.6], drop: [12, 0.35], L: [30, 0.8], R: [30, 0.8], kL: [26, 1], kR: [26, 1], elbow: [18, 0.8], open: [22, 0.6], flat: [40, 1],
        cast: [24, 0.75], wide: [16, 0.8], air: [40, 1], draw: [18, 0.5], face: [7, 0.7], let: [16, 1], tap: [6, 1],
      },
      // one after the other, from the back, the way anything goes that has six of them and no hurry
      feet: {
        homes: GLE_ANG.map(a => [sin(a) * GLE_RING, cos(a) * GLE_RING]), phase: [0.34, 0.84, 0.17, 0.67, 0, 0.5], stride: s => 0.6 + 0.4 * s, duty: [0.76, 0.56], run: [1.5, 3.4], lift: [0.15, 0.3],
        reach: 0.26, twist: 0.36, quick: 0.32, max: 0.8, free: 2, toe: 0, span: 0.38,
      },
    });
    const own = k => n1(this.seed + k * 3.7);
    this.size = 1 + 0.04 * own(4);
    this.act.two = true;
    this.act.rim = 0.32;
    const w = 0.9 + 0.2 * abs(own(2));
    this.act.tint = [w * (1 + 0.03 * own(5)), w, w * (1 + 0.05 * own(7))];
    this.body = new NetBody(this.sk, assets.gleanerGrips, this.seed);
    this.net = new CastNet(this, assets); // the one it throws
    this.acts = [this.act, this.net.act];
    this.o = { crown: [0, 0, 0], tilt: [0, 0], swing: [0, 0], face: [0, 0, 0], hands: [0, 1].map(() => ({ w: 0, at: [0, 0, 0], yaw: 0, elbow: 0, open: 0, flat: 0 })) };
    this.ring = [0, 0]; // the ring its hands were last told to stand in
    this.gv = [0, 0]; // how fast it really goes over the ground, lunges and all
    this.stirred = 0; // how much those who sleep in it have been shaken
    this.holds = false; // it has the hero in its arms
    this.rest = ''; // what it does when nobody is there: '' goes about, 'glean', 'hung'
    this.hung = 0;
    this.gleaned = 0;
    this.stumps = 0; // how many of its six ropes have lost their hands
    this.restT = rnd(4, 9);
    this.creak = rnd(1, 3);
    this.lies = 3.2; // it comes down first, and then what floats goes up, and then it goes
    if (!this.dormant) this.hangUp();
    this.stand();
  }
  // shut and drawn up, the way nets are left for the night. Most of them
  hangUp() {
    if (n1(this.seed + 22.2) < -0.4) return;
    this.rest = 'hung';
    this.hung = 1;
  }
  stand() {
    super.stand();
    if (!this.body) return;
    this.body.fresh = true;
    for (const r of this.body.ropes) r.limp = null;
    this.was = null;
  }
  reset() {
    this.letGo();
    this.net.put();
    super.reset();
    this.rest = '';
    this.hung = 0;
    this.hangUp();
    this.stand();
  }
  dispose() {
    super.dispose();
    this.letGo();
    this.net.put();
  }
  core() {
    return this.sk.attach(GLB.catch, [0, 1.62, 0.05]);
  }
  lockP() {
    return this.sk.attach(GLB.belly, [0, 1.42, 0.05]);
  }
  // what a sword can find: those in the bundle, the crown, and each of the ropes, down to where one has been cut
  caps() {
    const K = this.sk,
      P = K.P,
      L = [[K.attach(GLB.catch, [0, 1.78, 0.04]), K.attach(GLB.belly, [0, 1.18, 0.02]), 0.31, 'body'], [P[GLB.crown], K.attach(GLB.catch, [0, 2.02, 0.02]), 0.22, 'body']];
    for (let i = 0; i < 6; i++) {
      const n = GLB.ropes[i];
      L.push([P[n + 1], P[n + 2], 0.09, 'leg']);
      if (!this.lost[GLE_PARTS[i]]) L.push([P[n + 2], P[n + 3], 0.11, 'leg'], [P[n + 3], P[n + 4], 0.12, 'leg']);
    }
    return L;
  }
  voice(what, m, o) {
    const at = { p: this.pos, r: rnd(0.95, 1.05), ...o };
    if (what === 'wind') Snd.play(m.name === 'cast' || m.name === 'trawl' ? 'gleanerNetWind' : 'gleanerWind', at);
    else if (what === 'attack') {
      // where all of it comes down, that is what is heard (over). And it says nothing while it has you
      if (m.name === 'drop' || m.name === 'back') return;
      Snd.play(m.name === 'cradle' ? 'gleanerHush' : m.name === 'mend' ? 'gleanerMend' : m.name === 'purse' ? 'gleanerPull' : Creature.heavy(m, o && o.i) ? 'gleanerHeavy' : 'gleanerAtk', at);
    } else if (what === 'notice') Snd.play('gleanerNotice', at);
    else if (what === 'hurt') Snd.play('gleanerHurt', at);
    else if (what === 'open') Snd.play('gleanerStagger', at);
    else if (what === 'stab') Snd.play('gleanerCut', at);
    else if (what === 'die') Snd.play('gleanerDie', at);
  }
  step(i, f, k) {
    if ((i < 2 && this.o.hands[i].w > 0.5) || this.lost[GLE_PARTS[i]]) return; // that one is an arm just now, or has no hands
    if (f.p[1] < -0.01) FX.splash([f.p[0], 0, f.p[2]], 0.2 + 0.1 * k, 4);
    Snd.play('gleanerStep', { p: f.p, v: (0.2 + 0.18 * k) * (i < 2 ? 1.25 : 1), r: rnd(0.9, 1.12) });
    // and all of it feels that hand take its weight
    this.add.v[GLE.at('up')] -= 0.16 * k;
    this.add.v[GLE.at('tilt', 1)] += (i & 1 ? 0.22 : -0.22) * k;
    this.add.v[GLE.at('tilt')] += (i < 2 ? 0.2 : i > 3 ? -0.2 : 0) * k;
  }
  onLose() {
    this.voice('stab');
    this.stance += 20;
    this.letGo();
    // the fewer it has to walk on, the slower it goes
    this.stumps = GLE_PARTS.filter(k => this.lost[k]).length;
    for (const k of ['walk', 'run', 'side', 'back']) this.speed[k] *= 0.87;
  }
  // something heavy is flying at it: the floats have it out of the way
  evade(side, t) {
    if (t < 0.25 || random() > 0.35 + this.mind.te.cunning) return false;
    this.perform('back', { sure: true, wind: 1, rec: 1 });
    return true;
  }
  hurt(d, poise, h) {
    // it is nobody's fault that it cannot tie a knot while it is being cut
    if (this.state === 'attack' && this.move === 'mend' && !this.dead) {
      poise *= 1.8;
      this.ready(12);
      this.mind.cool = 0.8;
      Snd.play('gleanerSlip', { p: this.pos });
    }
    return super.hurt(d, poise, h);
  }
  shove(h, f) {
    super.shove(h, f);
    const s = sin(this.yaw),
      c = cos(this.yaw),
      d = h.dir,
      x = c * d[0] - s * d[2],
      z = s * d[0] + c * d[2],
      k = min(f, 2.6);
    this.add.v[GLE.at('tilt')] += z * k * 1.2;
    this.add.v[GLE.at('tilt', 1)] -= x * k * 1.2;
    this.add.v[GLE.at('slide')] += x * k * 0.7;
    this.add.v[GLE.at('slide', 1)] += z * k * 0.7;
    this.stirred = min(1, this.stirred + 0.4 * k);
    this.body.knock(h.p || this.core(), d, k);
  }

  // ───── alone. It hangs itself up for the night, or it goes about and feels along the floor for anyone
  calm(dt) {
    const w = this.want;
    this.restT -= dt;
    if (this.rest === 'hung') {
      w.x = w.z = w.turn = 0;
      return;
    }
    if (this.rest === 'glean') {
      w.x = w.z = w.turn = 0;
      if (this.restT < 0) {
        this.rest = '';
        this.restT = rnd(4, 10);
      }
      return;
    }
    super.calm(dt);
    if (this.restT > 0) return;
    this.rest = 'glean';
    this.gleaned = 0;
    this.restT = 7.4;
    this.idleGo = null;
  }
  rouse(sudden) {
    if (this.roused) return;
    const shut = this.hung > 0.3;
    super.rouse(sudden);
    this.rest = '';
    if (!shut) return;
    this.blend.w = sudden ? 9 : 4;
    Snd.play('gleanerLeap', { p: this.pos, r: sudden ? 1.15 : 0.92 });
  }
  standing(B, dt) {
    const S = this.sway,
      t = S.t,
      at = (k, i) => GLE.at(k, i);
    this.hung = damp(this.hung, this.rest === 'hung' && !this.roused ? 1 : 0, 2.6, dt);
    if (this.hung > 0.002) for (let i = 0; i < B.length; i++) B[i] = lerp(B[i], GLE_HUNG[i], this.hung);
    B[at('up')] += 0.045 * S.b + 0.035 * S.n(3, 0.4);
    B[at('slide')] += 0.09 * S.side * (1 - this.hung);
    B[at('slide', 1)] += 0.05 * S.fore * (1 - this.hung);
    B[at('tilt')] += 0.05 * S.n(4, 0.35);
    B[at('tilt', 1)] += 0.06 * S.n(5, 0.3) - 0.05 * S.side;
    if (this.roused) {
      // one bunch of hands is held out to you, and is never quite still. Going any distance, or far from you, it needs them all to walk on
      const far = max(smooth(4.2, 5.6, this.mind.d === undefined ? this.dist() : this.mind.d), smooth(1.3, 2.1, hyp(this.v[0], this.v[1]))),
        R = at('R');
      B[at('kR')] *= 1 - far;
      B[R] += 0.12 * S.n(8, 0.8);
      B[R + 1] += 0.2 * S.n(9, 0.7);
      B[R + 2] += 0.12 * S.n(12, 0.6);
      B[at('open', 1)] += 0.55 * S.n(10, 0.9);
      B[at('turn')] += 0.12 * S.n(13, 0.35);
    } else if (this.rest === 'glean') {
      // it pats its way round in a half circle, stops, and picks something up. That goes in with the rest
      const u = (this.gleaned += dt),
        L = at('L'),
        k = smooth(0, 0.7, u) * (1 - smooth(6.4, 7.2, u)),
        up = smooth(4.1, 4.9, u) * (1 - smooth(5.6, 6.3, u)),
        a = 0.2 + 0.75 * sin(min(u, 4) * 1.55),
        pat = max(0, sin(u * 7.5)) * (1 - smooth(3.3, 3.7, u));
      B[at('kL')] = k;
      B[L] = lerp(sin(a) * 1.75, 0.22, up);
      B[L + 1] = lerp(0.42 + 0.22 * pat, 1.5, up);
      B[L + 2] = lerp(cos(a) * 1.75, 0.86, up);
      B[at('elbow')] = lerp(0.3, 1.9, up);
      B[at('flat')] = (1 - up) * (1 - 0.8 * pat);
      B[at('open')] = u > 3.5 ? lerp(0.5, -1, smooth(3.5, 3.9, u) * (1 - smooth(5.5, 5.8, u))) : 0.5;
      B[at('tilt')] += 0.17 * k * (1 - up);
      B[at('tilt', 1)] -= 0.1 * sin(a) * k * (1 - up);
      B[at('turn')] += 0.35 * a * k * (1 - up);
      B[at('up')] -= 0.1 * k;
      B[at('face')] = 0.25 * up;
      if (u > 3.9 && this.gleaned - dt <= 3.9) Snd.play('gleanerStep', { p: this.o.hands[0].at, v: 0.7 });
      if (u > 5.6 && this.gleaned - dt <= 5.6) Snd.play('gleanerMend', { p: this.pos, v: 0.5 });
    }
  }

  // ───── what it does to you
  over(P, dt) {
    const m = this.clip;
    this.stirred = damp(this.stirred, 0, 1.6, dt);
    if (this.state === 'hit' && m) {
      // the crown is thrown the way it was struck, and the rest comes after
      const k = (1 - smooth(0.05, 0.5, this.ct)) * min(this.hitF || 1, 2.4);
      P[GLE.at('tilt')] += 0.2 * cos(this.hitDir) * k;
      P[GLE.at('tilt', 1)] -= 0.2 * sin(this.hitDir) * k;
      P[GLE.at('slide')] += 0.14 * sin(this.hitDir) * k;
      P[GLE.at('slide', 1)] += 0.14 * cos(this.hitDir) * k;
    }
    if (this.state === 'attack' && m) this.does(m, dt);
    else if (this.holds) this.letGo();
    if (this.net.how === 'lies' && !this.net.has && !this.dead && this.net.t > 1.4 && (this.state === 'fight' || this.state === 'calm')) this.hauls();
    if (this.state === 'calm' || this.state === 'fight') {
      this.creak -= dt;
      if (this.creak < 0) {
        this.creak = rnd(3, 7);
        Snd.play(this.rest === 'hung' ? 'gleanerHum' : hyp(this.v[0], this.v[1]) > 0.5 ? 'gleanerDrag' : 'gleanerIdle', { p: this.pos, v: 0.7 });
        this.drips(rnd(1, 4));
      }
    }
  }
  does(m, dt) {
    const p = G.player,
      n = m.name;
    // a bunch of hands comes down flat
    for (const [t, i, k] of m.slams || [])
      this.at(t, 'slam' + t, () => {
        const q = this.o.hands[i].at,
          y = World.height(q[0], q[2]);
        FX.splashOrDust([q[0], y + 0.02, q[2]], 0.8 * k);
        Snd.play('gleanerSlap', { p: [q[0], y, q[2]], v: 0.6 + 0.5 * k, r: rnd(1.08, 1.2) - 0.22 * k });
        G.shake(0.26 * k);
        this.add.v[GLE.at('up')] += 0.5 * k;
      });
    if (n === 'drop') {
      this.at(0.76, 'off', () => {
        Snd.play('gleanerLeap', { p: this.pos });
        FX.splashOrDust(this.pos, 1);
        this.drips(16 * FX.q);
      });
      // and what tells of it, to one who has lost sight of it: it drips where it will come down
      if (this.ct > 0.95 && this.ct < 1.6 && random() < dt * 46 * FX.q) this.drips(1, 5);
      this.at(1.7, 'slam', () => {
        FX.splashOrDust([this.pos[0], World.height(this.pos[0], this.pos[2]) + 0.02, this.pos[2]], 1.6);
        Snd.play('gleanerDrop', { p: this.pos });
        G.shake(0.45);
        for (const f of this.steps.f) FX.splashOrDust([f.p[0], f.p[1] + 0.02, f.p[2]], 0.5);
      });
      if (this.ct > 1.62 && this.ct < 1.76) this.falls(1.55, m);
    } else if (n === 'purse') {
      this.at(0.84, 'shut', () => {
        G.shake(0.2);
        FX.splashOrDust(this.pos, 0.7);
      });
      if (this.ct > 0.78 && this.ct < 0.92) this.falls(1.32, m);
    } else if (n === 'trawl') {
      // it brings up whatever lies on the floor
      if (this.ct > 0.8 && this.ct < 1.5 && random() < dt * 26 * FX.q) {
        const q = pick(this.o.hands).at;
        FX.splashOrDust([q[0], World.height(q[0], q[2]) + 0.02, q[2]], 0.45);
      }
      this.at(0.8, 'sets off', () => Snd.play('gleanerDrag', { p: this.pos, v: 1.2, r: 1.25 }));
    } else if (n === 'back') this.at(0.24, 'off', () => Snd.play('gleanerLeap', { p: this.pos, v: 0.8, r: 1.14 }));
    else if (n === 'cast') {
      this.at(0.34, 'takes', () => this.net.take(this.fist()) && Snd.play('gleanerWrap', { p: this.pos, v: 0.6, r: 1.1 }));
      this.at(1.09, 'lets fly', () => {
        // to where you will be
        const d = this.dist(),
          t = 0.4 + 0.055 * d,
          x = p.pos[0] + p.v[0] * t * 0.75,
          z = p.pos[2] + p.v[1] * t * 0.75,
          a = clamp(wrapA(atan2(x - this.pos[0], z - this.pos[2]) - this.yaw), -0.5, 0.5) + this.yaw,
          r = clamp(hyp(x - this.pos[0], z - this.pos[2]), 1.7, 6.6),
          at = [this.pos[0] + sin(a) * r, 0, this.pos[2] + cos(a) * r];
        at[1] = World.height(at[0], at[2]);
        if (this.net.throwTo(at)) Snd.play('gleanerNetSwing', { p: this.pos });
      });
      this.at(1.85, 'hauls', () => this.hauls());
      if (this.tow > 0) this.pulls(dt);
    } else if (n === 'mend') {
      for (const [i, t] of [1, 1.5, 2].entries()) this.at(t, 'knot' + i, () => i && Snd.play('gleanerMend', { p: this.pos, v: 0.7 }));
      this.at(2.55, 'tight', () => {
        this.hp = min(this.maxHp, this.hp + this.maxHp * 0.24);
        this.ghost = max(this.ghost, this.hp);
        Snd.play('gleanerWrap', { p: this.pos });
        FX.flash(this.core(), 1.2, [0.7, 1.2, 0.7], 0.3);
      });
      if (random() < dt * 22 * FX.q) FX.add({ p: vadd(this.core(), [rnd(-0.6, 0.6), rnd(-0.5, 0.5), rnd(-0.6, 0.6)]), v: [0, 0.3, 0], t: 3, s: 0.02, c: [0.7, 1.1, 0.6], l: 0.7, d: 0.2, sw: 0.5 });
    } else if (n === 'cradle') this.rocks(m);
  }
  // it has hung in the sea for forty years, and is full of it
  drips(n, v = 0.6) {
    for (; n > 0; n--) {
      const w = pick(this.body.webs)[2].p,
        c = this.sk.P[GLB.crown],
        u = rnd(0.35, 1);
      Spill.bead(Spill.id('water'), lerp(c[0], w[0], u), w[1] - 0.05, lerp(c[2], w[2], u), rnd(-0.3, 0.3), -v, rnd(-0.3, 0.3), rnd(0.007, 0.014), 1.6);
    }
  }
  // all of it comes down on whoever is within r
  falls(r, m) {
    if (this.hitOn.p) return;
    const q = this.blast(this.pos, r, { dmg: m.dmg * (this.might || 1) });
    if (q === 'none') return;
    this.hitOn.p = 1;
    if (q !== 'hit') return;
    this.landed++;
    this.mind.tell('landed');
    Snd.play('gleanerWrap', { p: this.pos });
  }
  // the hands that hold the net it throws
  fist() {
    const P = this.sk.P,
      n = GLB.ropes[1] + 5;
    return vmul(vadd(vadd(P[n + 2], P[n + 7]), P[n + 12]), 1 / 3);
  }
  // it hauls. Whoever is in the net comes with it, a little way
  hauls() {
    if (this.net.how !== 'lies') return;
    if (this.net.has && !G.player.dead) {
      this.tow = 0.42;
      Snd.play('gleanerWrap', { p: G.player.pos, r: 0.94 });
      return;
    }
    this.net.home();
    Snd.play('gleanerDrag', { p: this.pos, r: 1.1 });
  }
  pulls(dt) {
    const p = G.player;
    this.tow -= dt;
    if (!this.net.has || p.dead || dist2(this.pos, p.pos) < 1.5) return;
    const a = yawOf(p.pos, this.pos),
      v = 3.4 * sin((clamp(this.tow, 0, 0.42) / 0.42) * PI) * dt,
      [x, z] = World.collide(p.pos[0] + sin(a) * v, p.pos[2] + cos(a) * v, p.r, G.zMin, G.zMax);
    p.pos[0] = x;
    p.pos[2] = z;
  }
  onLanded(m) {
    if (m.name !== 'gather' || G.player.dead) return;
    // it has you, and it means to keep you
    const at = () => {
        const P = this.sk.P,
          a = P[GLB.ropes[0] + 4],
          b = P[GLB.ropes[1] + 4],
          c = dirY(this.yaw);
        return [(a[0] + b[0]) / 2 - c[0] * 0.06, (a[1] + b[1]) / 2 + 0.1, (a[2] + b[2]) / 2 - c[2] * 0.06];
      },
      held = G.player.hold({
        at,
        yaw: () => this.yaw + PI,
        dur: 2.55,
        need: 8,
        onFree: broke => {
          this.holds = false;
          if (!broke || this.dead || this.state !== 'attack') return;
          // he has fought his way out of its arms
          this.stance += 30;
          Snd.play('gleanerSlip', { p: this.pos });
          if (this.stance >= this.stanceMax) this.breakOpen(this.stagger);
          else this.reel({ dir: dirY(yawOf(G.player.pos, this.pos)), p: this.core() }, 1.3);
        },
      });
    if (!held) return;
    this.holds = true;
    this.perform('cradle', { sure: true, hold: 0, wind: 1, rec: 1 });
  }
  // whatever it holds, it holds no longer
  letGo() {
    if (!this.holds) return;
    this.holds = false;
    if (G.player.held) G.player.release();
  }
  rocks(m) {
    [0.6, 1.1, 1.6, 2.1].forEach((t, i) =>
      this.at(t, 'rock' + i, () => {
        if (!this.holds) return;
        G.player.takeHit({ dmg: 4.5 * (this.might || 1), kind: 'light', foe: this, parry: false, from: this.pos });
        Snd.play('gleanerWrap', { p: this.pos, v: 0.5, r: 0.86 });
      }),
    );
    this.at(2.62, 'puts him down', () => this.letGo());
    void m;
  }
  onMove(name) {
    if (name !== 'cradle') this.letGo();
    this.tow = 0;
  }
  weapon(m, i) {
    const P = this.sk.P,
      arm = k => {
        const n = GLB.ropes[k],
          c = P[n + 4];
        // the last of the rope, and each of the three hands
        return [[P[n + 3], c, 0.13], [c, P[n + 8], 0.1], [c, P[n + 13], 0.1], [c, P[n + 18], 0.1]];
      };
    if (m.name === 'slap' || m.name === 'sweepR') return arm(1);
    if (m.name === 'sweepL') return arm(0);
    if (m.name === 'drum') return arm(i === 1 ? 1 : 0);
    // and with both of them it is whatever comes between them, for there is net between them
    const between = k => [P[GLB.ropes[0] + k], P[GLB.ropes[1] + k], 0.22];
    return [...arm(0), ...arm(1), between(4), between(3), between(2)];
  }
  shape(P, dt) {
    const p = (k, i = 0) => P[GLE.at(k, i)],
      s = sin(this.yaw),
      c = cos(this.yaw),
      F = this.steps.f,
      o = this.o,
      z = this.size,
      wide = p('wide') * z;
    // hands that stand elsewhere than they are told to are asked to step there
    if (abs(wide - this.ring[0]) > 0.02) {
      this.ring[0] = wide;
      this.steps.o.homes = GLE_ANG.map(a => [sin(a) * GLE_RING * wide, cos(a) * GLE_RING * wide]);
    }
    let floor = 0;
    for (const f of F) floor += f.p[1] / 6;
    const go = this.steps.go ? 1 : 0;
    this.gait = damp(this.gait || 0, go * sat(hypot(...this.gv) / 1.2), 5, dt);
    // it goes over the hands that carry it, and dips each time one of them takes the weight
    const ph = this.steps.ph * TAU;
    Object.assign(o, {
      t: G.time,
      pos: this.pos,
      yaw: this.yaw,
      floor: lerp(this.pos[1], floor, 0.6),
      F,
      turn: p('turn'),
      drop: p('drop'),
      cast: clamp(p('cast'), 0, 1),
      air: max(0, p('air')),
      draw: clamp(p('draw'), -0.7, 1),
      let: clamp(p('let'), 0, 1),
      tap: clamp(p('tap'), 0, 1),
      wake: this.mood,
      stir: this.stirred,
      dead: this.dead ? this.deadT : 0,
      limp: this.dead ? smooth(0.86, 1.02, this.ct) : 0,
    });
    o.crown[0] = p('slide') + 0.12 * this.lean[0] + 0.03 * sin(ph) * this.gait + 0.25 * clamp(this.steps.side, -0.3, 0.3);
    o.crown[1] = p('up') + (z - 1) * 2.2 + o.air + 0.018 * sin(ph * 3 + 1) * this.gait;
    o.crown[2] = p('slide', 1) + 0.3 * this.lean[1] + 0.02 * cos(ph * 2) * this.gait;
    o.tilt[0] = p('tilt') + this.lean[1] * 0.35;
    o.tilt[1] = p('tilt', 1) - this.lean[0] * 0.45 + 0.03 * sin(ph + 0.6) * this.gait;
    // where a rope has lost its hands there is nothing under it
    for (let i = 0; i < 6; i++)
      if (this.lost[GLE_PARTS[i]] && !this.dead) {
        o.crown[1] -= 0.09;
        o.tilt[0] += 0.13 * cos(GLE_ANG[i]);
        o.tilt[1] -= 0.13 * sin(GLE_ANG[i]);
      }
    // two of them cannot carry it, whatever they do
    if (this.stumps > 3 && !this.dead) o.crown[1] -= 0.36 * (this.stumps - 3);
    o.swing[0] = p('swing');
    o.swing[1] = p('swing', 1);
    // her face, and where you are
    const q = G.player,
      a = clamp(wrapA(yawOf(this.pos, q.pos) - this.yaw), -0.75, 0.75);
    o.face[0] = clamp(p('face'), 0, 1);
    o.face[1] = damp(o.face[1], a, 4, dt);
    o.face[2] = damp(o.face[2], clamp((q.pos[1] + 1.5 - this.sk.P[GLB.face][1]) / max(0.8, dist2(q.pos, this.pos)), -0.4, 0.5), 4, dt);
    for (let i = 0; i < 2; i++) {
      const h = o.hands[i],
        k = i ? 'R' : 'L';
      h.w = clamp(p(i ? 'kR' : 'kL'), 0, 1);
      h.elbow = p('elbow', i);
      h.open = p('open', i);
      h.flat = clamp(p('flat', i), 0, 1);
      let x = p(k),
        y = p(k, 1),
        v = p(k, 2);
      if (this.state === 'attack' && this.aim.k > 0) {
        // to where you are, not where you were
        const e = this.aim.yaw * this.aim.k * 0.8,
          se = sin(e),
          ce = cos(e),
          x0 = x;
        x = ce * x + se * v;
        v = ce * v - se * x0;
        y += this.aim.up * this.aim.k * 0.6;
      }
      h.at[0] = this.pos[0] + c * x + s * v;
      h.at[2] = this.pos[2] - s * x + c * v;
      h.at[1] = max(this.pos[1] + y, World.height(h.at[0], h.at[2]) + 0.12);
    }
    o.lost = this.lost;
    this.body.update(dt, o);
  }
  pose(dt) {
    // what it does with its legs goes by the ground it really covers, for half of what it does is lunges
    const p = this.pos;
    if (this.was && dt > 1e-4) {
      const k = 1 - exp(-14 * dt);
      this.gv[0] += (clamp((p[0] - this.was[0]) / dt, -9, 9) - this.gv[0]) * k;
      this.gv[1] += (clamp((p[2] - this.was[1]) / dt, -9, 9) - this.gv[1]) * k;
    }
    this.was = [p[0], p[2]];
    super.pose(dt);
    this.net.step(dt, this.fist(), this.dead);
  }
  pace() {
    return this.gv;
  }
  // off the ground its hands go where it goes, and when it draws itself shut they all come in at once
  footing(m) {
    if (m.name !== 'drop' && m.name !== 'purse' && m.name !== 'back') return null;
    const w = this.p('wide') * this.size * GLE_RING,
      up = this.p('air');
    return GLE_ANG.map(a => [sin(a) * w, up > 0.05 ? up * 0.4 : 0, cos(a) * w, 0, 0]);
  }
  glow(dt) {
    super.glow(dt);
    const m = this.clip,
      hot = this.state === 'attack' && m && Creature.heavy(m) && this.ct < m.hit[0][0] ? smooth(0.1, 0.9, this.ct / this.peak) : 0,
      dead = this.dead ? 1 - smooth(1.4, 3.4, this.deadT) : 1,
      own = 0.55 + 0.45 * this.sway.b;
    // the riding light among them: pale, and warmer before all of it comes down
    this.act.em = (0.7 * own + 2.2 * hot) * dead + this.burnV * 20;
    if (!(this.open > 0)) this.act.emc = [1 + 0.9 * hot, 1 - 0.1 * hot, 1 - 0.6 * hot];
    if (dead > 0.05) FX.glows.push({ p: this.core(), s: 0.55, c: vmul([0.24 + 0.5 * hot, 0.3 + 0.08 * hot, 0.19 - 0.08 * hot], dead * own) });
    this.net.act.dis = this.act.dis;
  }
}

if (typeof Wounds !== 'undefined')
  Wounds.body('gleaner', { blood: 'water', inside: { is: 'hollow', own: [0.75, 0.85, 0.5, 0.45], beat: [0.5, 0.6, 0.014] }, tough: 1.1, parts: GLE_PARTS.map((id, i) => ({ id, bone: GLB.ropes[i] + 3, hp: 60 })).concat([[0, 1.03, -0.89], [0.87, 1.03, -0.49], [-0.88, 1.05, 0.35], [0.15, 1.12, -0.15], [0.25, 1.21, 0.21], [-0.26, 1.05, -0.16]].map((at, i) => ({ id: 'catch' + i, at, dry: true, near: 0.34, hp: 20 }))), cleave: false });
Bestiary.add('gleaner', { name: 'Gleaner', cls: Gleaner, packs: ['foe_gleaner'], cost: 3, regions: { parish: 2 }, tags: ['common', 'large'], nacre: 55 });
