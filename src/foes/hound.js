// ───────────────────────── the Haul Hounds ─────────────────────────
// Mooring ropes that were told so often how good they were that they learnt to come when they are called. They run in packs, go round to the side
// you are not looking at, and take hold. What they get hold of they pull, because somebody once praised them for it.
//   A hound runs the way it is going and watches you over its shoulder. When it turns to face you it has made up its mind.
//   asleep   it is a coil of rope, and lies about as rope does
//   tug      a bite that holds. Roll, or strike it, and it lets go
//   heave    its head comes off its neck and is thrown at you on a line. What it bites it hauls in; if it misses, it has to fetch it back
//   lash     the line that nobody is holding any more, round once, at the height of the shins
//   howl     calls up the courage of every other hound that hears it
// The sculpture is tools/baker/models/foe_hound.mjs, how it is posed is in hound_moves.js, and how four legs go is in kit_paws.js.
const HND_HOMES = [[0.104, 0.286], [-0.104, 0.286], [0.106, -0.478], [-0.106, -0.478]],
  HND_LEGS = [[10, 11, 12, 13, 14], [15, 16, 17, 18, 19], [0, 20, 21, 22, 23], [0, 24, 25, 26, 27]],
  // its bones, by name
  HND_B = { hips: 1, back: 3, chest: 4, neck: 5, nape: 6, poll: 7, head: 8, jaw: 9, ears: 28, tongue: 32, heart: 34, tail: 35, hackles: 41, slack: 44, lead: 47, end: 56 },
  HND_EYE = [0.0465, 1.007, 0.634],
  HND_NOSE = [0, 0.952, 0.845],
  // when it lets its head go and when it gets it back, seconds into the throw; how long the head is on its way, and how far the line lets it
  HEAVE = { off: 0.3, go: 0.99, fly: 0.25, home: 1.52, long: 4.1 },
  HEAVE_LINKS = 28;
const HND_PLANS = {
  // to whichever side of you has nobody looking at it
  heel: {
    time: [0.8, 1.8],
    want: m => (m.d < 7 ? 0.75 + 0.5 * m.te.cunning + (Troupe.all.length > 1 ? 0.35 : 0) : -1),
    start(m) {
      m.way = wrapA(yawOf(G.player.pos, m.f.pos) - G.player.yaw) > 0 ? 1 : -1;
    },
    go(m) {
      const q = G.player,
        a = q.yaw + PI - m.way * 0.5,
        r = m.ring() * 0.8,
        x = q.pos[0] + sin(a) * r - m.f.pos[0],
        z = q.pos[2] + cos(a) * r - m.f.pos[2],
        l = hyp(x, z),
        v = m.f.speed.run * sat(l / 1.6);
      if (l < 0.7) return m.step(0, 0);
      // round, not through
      const b = yawOf(q.pos, m.f.pos),
        out = m.d < 1.6 ? 1 - m.d / 1.6 : 0;
      m.f.want.x = (x / l) * v + sin(b) * out * v;
      m.f.want.z = (z / l) * v + cos(b) * out * v;
    },
    until: m => abs(wrapA(yawOf(G.player.pos, m.f.pos) - G.player.yaw)) > 2.3 && m.d < 4 && m.pt > 0.4,
  },
};

class Hound extends Beast {
  constructor(assets, row, o) {
    super(assets, row, {
      kind: 'hound',
      hp: 50,
      stanceMax: 34,
      mass: 0.6,
      flinch: 8,
      r: 0.36,
      ripR: 1.3,
      coup: { by: 'ripoD', far: 0.95 },
      stagger: 2.6,
      noticeT: 0.95,
      speed: { walk: 1.6, run: 5.6, side: 3.2, back: 2.3, accel: 15, turn: 7.5 },
      mind: { near: 0.9, ring: 3.2, eyes: { range: 14, wide: 1.9, dark: 0.6 }, react: 0.22, temper: { bold: 0.62, patient: 0.3, cunning: 0.5, fear: 0.45, tempo: 1.08 }, plans: HND_PLANS },
      maxRun: 2,
      ...o,
      mesh: 'hound',
      bones: 'houndRig',
      dials: HND,
      stance: HND_ON,
      ease: HND_EASE,
      moves: HND_MOVES,
      loose: {
        front: [24, 0.62], rear: [24, 0.6], x: [28, 0.8], z: [30, 0.7], roll: [20, 0.75], arch: [26, 0.6], side: [20, 0.5], neck: [24, 0.5], head: [28, 0.5], aim: [30, 1], jaw: [46, 0.6], tongue: [12, 0.35],
        ears: [15, 0.3], tail: [16, 0.45], bristle: [16, 0.8], lf: [34, 0.85], rf: [34, 0.85], lh: [34, 0.85], rh: [34, 0.85], paw: [30, 0.8], hang: [26, 1], air: [50, 1], slip: [40, 1],
      },
      feet: { homes: HND_HOMES, stride: s => 0.5 + 0.41 * s, run: [2.6, 5.2], lift: [0.06, 0.14], reach: 0.11, twist: 0.42, quick: 0.17, max: 0.45, toe: 0.03, span: 0.36 },
    });
    const own = k => n1(this.seed * 1.7 + k * 11.3);
    this.paws = new Paws(this.sk, this.steps, { legs: HND_LEGS, spine: [1, 2, 3, 4], lead: own(1) > 0 ? 1 : -1 });
    this.lead = new Tail(this.sk, HND_B.neck, [0.012, 0.735, 0.458], HND_B.lead, 10, 1.08, { r: 0.012, grav: -9, drag: 2.2, stir: 0.05, round: true });
    // new rope is yellow, old rope is grey, and one that has lain in the harbour is nearly black
    const w = 0.86 + 0.24 * own(2),
      y = own(3);
    this.act.rim = 0.4;
    this.act.tint = [w * (1 + 0.07 * y), w, w * (1 - 0.08 * y)];
    // what hangs from its neck when its head does not sit on it
    this.line = { mesh: assets.houndLine, skin: 1, row: -1, em: 0, hide: true, numb: true, noRefl: true };
    this.acts = [this.act, this.line];
    this.off = { on: false, how: '', p: [0, 0, 0], v: [0, 0, 0], q: Q(), a: null, b: null, t: 0, long: 0 };
    this.gv = [0, 0]; // how fast it really goes over the ground, lunges and all
    this.look = [this.yaw, 0];
    this.whip = new Springs(12, 24, 0.5); // each joint of its tail does what the one before it did
    this.jig = new Springs(2, 13, 0.3); // loose ends, thrown up and to the side
    this.float = { p: null, v: [0, 0, 0] };
    this.pant = random() * TAU;
    this.flick = rnd(1, 4);
    this.wag = 0;
    this.sits = 0;
    this.curl = 0;
    this.shakes = 9;
    this.rest = '';
    this.restT = rnd(3, 9);
    this.held = 0;
    this.skipT = rnd(1, 3);
    this.drips = false;
    this.snuff = 0;
    this.drawn = true;
    if (own(4) > 0.1 && !this.dormant) this.sleepNow();
    this.stand();
  }
  sleepNow() {
    this.rest = 'sleep';
    this.curl = 1;
  }
  stand() {
    super.stand();
    if (!this.lead) return;
    this.lead.s.fresh = true;
    this.float.p = null;
    this.headOn();
  }
  reset() {
    super.reset();
    this.latched = false;
    this.rest = '';
    if (n1(this.seed * 1.7 + 45.2) > 0.1) this.sleepNow();
    this.stand();
  }
  dispose() {
    super.dispose();
    this.headOn();
  }
  core() {
    return this.sk.attach(HND_B.chest, [0, 0.68, 0.06]);
  }
  // the light in its chest: that is what a finish is for
  vital() {
    return this.sk.P[HND_B.heart].slice();
  }
  lockP() {
    return vlerp(this.sk.P[HND_B.chest], this.sk.P[HND_B.back], 0.4);
  }
  caps() {
    const K = this.sk,
      P = K.P,
      L = [[P[1], P[HND_B.chest], 0.19, 'body'], [this.off.on ? K.attach(HND_B.head, [0, 0.98, 0.5]) : P[HND_B.neck], K.attach(HND_B.head, [0, 0.965, 0.76]), 0.13, 'head']];
    if (this.off.on && this.off.long > 0.6) L.push([P[HND_B.poll], P[HND_B.head], 0.07, 'head']); // and the line between them is as much of it as the rest
    return L;
  }
  voice(what, m, o) {
    const at = { p: this.pos, r: rnd(0.95, 1.05), ...o };
    if (what === 'wind') Snd.play('houndWind', at);
    else if (what === 'attack') {
      if (m.name === 'leap') return; // that is one great bark (swing)
      if (m.name === 'heave') Snd.play('houndWind', at);
      else if (m.name === 'howl') Snd.play('houndHowl', at);
      else if (m.name === 'pull' || m.name === 'haul') Snd.play('houndPull', at);
      else if (m.name !== 'back' && m.name !== 'skip') Snd.play('houndAtk', at);
    } else if (what === 'notice') Snd.play('houndNotice', at);
    else if (what === 'hurt' || what === 'open' || what === 'stab') Snd.play('houndHurt', at);
    else if (what === 'die') Snd.play('houndDie', at);
  }
  step(i, f, k) {
    if (f.p[1] < -0.01) FX.splash([f.p[0], 0, f.p[2]], 0.12 + 0.08 * k, 2);
    Snd.play('houndStep', { p: f.p, v: (0.3 + 0.5 * k) * (i < 2 ? 1 : 0.75) });
  }

  // something heavy is flying at it. It was thrown things all its life, and knows when to get out of the way
  evade(side) {
    if (random() > 0.5 + 0.5 * this.mind.te.cunning) return false;
    this.perform('skip', { sure: true, wind: 1, rec: 1 });
    this.hop = [side[0] * 9.5, side[2] * 9.5];
    return true;
  }
  onSoak(what, k) {
    if (what === 'water' && k > 0.25) this.drips = true;
  }

  // ───── alone: it sleeps, sits and waits, or goes about with its nose on the floor, and now and then shakes the sea out of itself
  calm(dt) {
    const w = this.want;
    this.restT -= dt;
    // whatever comes out of the sea shakes itself first
    if (World.height(this.pos[0], this.pos[2]) < -0.06) this.drips = true;
    else if (this.drips && this.rest !== 'sleep') {
      this.drips = false;
      this.shake();
    }
    if (this.rest === 'sleep') {
      w.x = w.z = w.turn = 0;
      // it creaks as it breathes in, and sighs as it breathes out
      const b = this.sway.b;
      if (b > 0.03 && !this.drawn && this.curl > 0.8 && random() < 0.8) Snd.play('houndSleep', { p: this.pos, r: rnd(0.92, 1.05) });
      this.drawn = b > 0.03;
      return;
    }
    if (this.rest === 'round') {
      // round once, the way they all do, and down
      w.x = w.z = 0;
      w.yaw = this.yaw + 1.2;
      w.turn = 0.42;
      if (this.restT < 0) {
        this.rest = 'sleep';
        Snd.play('houndCoil', { p: this.pos, v: 0.6, r: 0.82 });
      }
      return;
    }
    if (this.rest === 'sit') {
      w.x = w.z = w.turn = 0;
      if (this.restT < 0) {
        this.rest = '';
        this.restT = rnd(6, 13);
        if (random() < 0.6) this.shake();
      }
      return;
    }
    super.calm(dt);
    if (this.restT > 0) return;
    const r = random();
    this.restT = rnd(5, 11);
    this.idleGo = null;
    if (r < 0.45) this.rest = 'sit';
    else if (r < 0.65) this.shake();
    else if (r < 0.85) {
      this.rest = 'round';
      this.restT = 2;
    }
  }
  // the sea is in it, and now and then it has to come out
  shake() {
    this.shakes = 0;
    Snd.play('houndShake', { p: this.pos });
  }
  rouse(sudden) {
    if (this.roused) return;
    const lay = this.curl > 0.3;
    super.rouse(sudden);
    this.rest = '';
    // it uncoils: quickly, if something has just struck it
    if (!lay) return;
    this.blend.w = sudden ? 9 : 5.5;
    Snd.play('houndCoil', { p: this.pos, r: sudden ? 1.15 : 1 });
  }
  fight(dt) {
    super.fight(dt);
    if (this.state !== 'fight' || G.player.dead) return;
    // it runs the way it is going, and looks at you over its shoulder; square to you, it means it
    const w = this.want,
      v = hyp(w.x, w.z),
      m = this.mind;
    if (v > 1.3 && m.cool > 0.2) {
      w.yaw = atan2(w.x, w.z);
      w.turn = 1;
    }
    // and it does not wait for what is coming down on it
    this.skipT -= dt;
    if (this.skipT < 0 && m.see && m.see.act === 'swing' && m.d < 1.6 && random() < dt * (0.6 + 4 * m.te.cunning)) this.perform('skip', { sure: true, wind: 1, rec: 1 });
  }
  // out from under it, to the side with the most room
  sidestep() {
    this.skipT = rnd(5, 10);
    const a = this.yaw,
      free = s => {
        const x = this.pos[0] + cos(a) * s * 1.3,
          z = this.pos[2] - sin(a) * s * 1.3,
          [u, v] = World.collide(x, z, this.r, this.zMin || -1e9, this.zMax || 1e9);
        return hyp(u - x, v - z);
      },
      s = free(1) > free(-1) + 0.05 ? -1 : free(-1) > free(1) + 0.05 ? 1 : random() < 0.5 ? 1 : -1;
    this.hop = [cos(a) * s * 9.5, -sin(a) * s * 9.5];
  }

  // ───── taking hold. It was only ever told to hold on
  onLanded(m) {
    if (G.player.dead) return;
    if (m.name === 'tug') {
      this.latched = true;
      this.perform('pull', { sure: true, hold: 0, wind: 1, rec: 1 });
    } else if (m.name === 'heave') {
      this.latched = true;
      this.held = min(this.dist() + this.r + G.player.r, HEAVE.long);
      Snd.play('houndTaut', { p: this.pos });
      this.perform('haul', { sure: true, hold: 0, wind: 1, rec: 1 });
    }
  }
  onMove(name) {
    if (name !== 'pull' && name !== 'haul') this.latched = false;
    if (name === 'skip') this.sidestep();
  }
  hurt(d, poise, h) {
    if (this.latched) {
      this.latched = false;
      poise *= 1.5;
    } else if (this.off.on && this.off.long > 0.6) poise *= 1.35; // with its head out on a line it has nothing to stand against you with
    return super.hurt(d, poise, h);
  }
  parried() {
    this.latched = false;
    super.parried();
  }
  // is there a line free, and nothing in the way of it?
  canHeave() {
    if (this.off.on || R.rowsFree() < 5) return false;
    const a = this.pos,
      b = G.player.pos,
      n = Math.ceil(dist2(a, b) / 0.4);
    for (let i = 1; i < n; i++) {
      const x = lerp(a[0], b[0], i / n),
        z = lerp(a[2], b[2], i / n),
        [u, v] = World.collide(x, z, 0.1);
      if (hyp(u - x, v - z) > 0.02) return false;
    }
    return true;
  }
  // backward, in jerks, and you with it
  tugHero(dt) {
    const p = G.player,
      t = this.ct;
    if (p.dead || p.state === 'roll' || t > 1.1 || this.dist() > 1.5) {
      this.latched = false;
      this.mind.cool = max(this.mind.cool, 0.6);
      return;
    }
    const a = this.yaw + PI,
      v = (0.7 + 1.7 * max(0, sin((t - 0.1) * 14.3))) * dt,
      x = sin(a) * v,
      z = cos(a) * v;
    this.go2(x, z, dt);
    this.drag(x, z);
    [0.12, 0.56, 1].forEach((a, i) => this.at(a, 'jerk' + i, () => Snd.play('houndHaul', { p: this.pos, v: 0.7, r: rnd(1.05, 1.2) })));
    this.at(1.06, 'rip', () => {
      if (this.latched) p.takeHit({ dmg: 6, kind: 'light', foe: this, parry: false, from: this.pos });
      this.latched = false;
    });
  }
  drag(x, z) {
    const p = G.player,
      [px, pz] = World.collide(p.pos[0] + x, p.pos[2] + z, p.r, -1e9, 1e9);
    p.pos[0] = px;
    p.pos[2] = pz;
  }
  // in on the line. It gives nothing back that it has got: the line is only ever as long as it was a moment ago, or shorter
  haulHero(dt) {
    const p = G.player,
      t = this.ct,
      d = dist2(this.pos, p.pos);
    if (p.dead || p.state === 'roll' || d > HEAVE.long + 1) {
      this.latched = false;
      this.mind.cool = max(this.mind.cool, 0.8);
      Snd.play('houndCoil', { p: this.pos, v: 0.8, r: 1.1 });
      return;
    }
    let v = 0;
    [0.02, 0.42, 0.84, 1.24].forEach((a, i) => {
      if (t < a || t > a + 0.2) return;
      v = 4.6 * sin(((t - a) / 0.2) * PI);
      this.at(a, 'heave' + i, () => {
        G.shake(0.16);
        Snd.play('houndHaul', { p: this.pos, r: rnd(0.94, 1.06) });
      });
    });
    this.held = max(1.05, this.held - v * dt);
    if (d > this.held) {
      const a = yawOf(p.pos, this.pos),
        k = min(d - this.held, 7 * dt);
      this.drag(sin(a) * k, cos(a) * k);
    }
    if (t > 1.45 || d < 1.15) {
      this.latched = false;
      if (d < 2.2) p.takeHit({ dmg: 5, kind: 'light', foe: this, parry: false, from: this.pos });
    }
  }

  // ───── its head, when it is not on its neck. It hangs on a line that comes out of the neck: it swings, flies, lies about, bites, and is fetched home
  headOn() {
    const O = this.off;
    O.on = false;
    O.how = '';
    O.long = 0;
    O.p0 = null;
    if (this.line && this.line.row > 0) {
      R.freeRow(this.line.row);
      this.line.row = -1;
    }
    if (this.line) this.line.hide = true;
  }
  // what it is doing out there, by the move and the time
  whereabouts() {
    const O = this.off,
      t = this.ct;
    if (this.state === 'attack' && this.move === 'heave') {
      if (t < HEAVE.off) return this.p('slip') > 0.02 ? 'hangs' : '';
      if (t < HEAVE.go) return 'swings';
      if (t < HEAVE.go + HEAVE.fly) return 'flies';
      if (t < HEAVE.home) return 'lies';
      return O.on ? 'home' : '';
    }
    if (this.latched && this.move === 'haul') return 'bites';
    if (O.on && O.how !== 'hangs') return 'home';
    return this.p('slip') > 0.015 ? 'hangs' : '';
  }
  offNeck(dt) {
    const K = this.sk,
      O = this.off,
      how = this.whereabouts(),
      N = K.P[HND_B.poll],
      sit = K.R[HND_B.head],
      floor = p => World.height(p[0], p[2]) + 0.075;
    if (!how) {
      if (O.on) this.headOn();
      return;
    }
    if (!O.on) {
      O.on = true;
      O.p = N.slice();
      O.v = [this.gv[0], 0, this.gv[1]];
      O.q = sit.slice();
      if (R.rowsFree() > 2) this.line.row = R.takeRow();
    }
    if (how !== O.how) {
      O.was = O.p.slice();
      O.t = 0;
      if (how === 'flies') this.throwHead();
      O.how = how;
    }
    O.t += dt;
    const p = O.p,
      s = sin(this.yaw),
      c = cos(this.yaw),
      e = dt > 1e-5 ? 1 / dt : 0,
      old = p.slice();
    let nose = [s, 0, c], // which way it points, and how quickly it turns that way
      quick = 16,
      slack = 0.06;
    if (how === 'swings') {
      // round over its shoulders, faster and faster, and let go where it is going your way
      const u = sat((this.ct - HEAVE.off) / (HEAVE.go - HEAVE.off)),
        a = this.yaw + 10.995 * pow(u, 1.4),
        r = lerp(0.1, 0.46, smooth(0, 0.3, u)),
        k = smooth(0, 0.16, u),
        to = [N[0] + sin(a) * r, N[1] + lerp(-0.12, 0.17, smooth(0, 0.35, u)) + 0.09 * cos(a - this.yaw) * u, N[2] + cos(a) * r];
      O.p = vlerp(O.was, to, k);
      nose = vnorm([sin(a - 0.5 * u) , 0.1 - 0.5 * (1 - u), cos(a - 0.5 * u)]);
      quick = 26;
      slack = 0;
    } else if (how === 'flies') {
      const u = sat((this.ct - HEAVE.go) / HEAVE.fly);
      O.p = vlerp(O.a, O.b, u);
      O.p[1] += 0.14 * sin(PI * u);
      nose = vnorm(vsub(O.b, O.a));
      quick = 30;
      slack = 0.16 * (1 - u);
    } else if (how === 'bites') {
      // in whatever it got hold of, and shaking it
      const q = G.player,
        at = q.core ? q.core() : vadd(q.pos, [0, 1.1, 0]),
        d = vnorm(vsub(at, N)),
        w = sin(this.ct * 27) * 0.02;
      O.p = vlerp(p, vadd(vmad(at, d, -0.5), [c * w, -0.05, -s * w]), 1 - exp(-26 * dt));
      nose = d;
      quick = 22;
      slack = 0.0012 + 0.016 * smooth(0.2, 0.34, (this.ct + 0.4) % 0.42) * (this.ct > 0.2 ? 1 : 0); // taut while it pulls, and let run while it leans in for the next
    } else {
      // it falls, rolls and lies, on as much line as it has
      const lies = how === 'lies' || how === 'hangs',
        long = how === 'hangs' ? this.p('slip') : how === 'lies' ? HEAVE.long + 0.3 : 9;
      if (!lies) {
        // hauled home along the floor by the neck end, and up at the last
        const d = vsub(N, p),
          l = vlen(d),
          v = (this.dead ? 1.7 : 5.2) + (this.dead ? 0 : 2.6 * max(0, sin(O.t * 15))),
          k = min(1, (v * dt) / max(l, 1e-4));
        O.v = vlerp(O.v, vmul(d, v / max(l, 1e-4)), 1 - exp(-12 * dt));
        p[0] += d[0] * k;
        p[2] += d[2] * k;
        const low = floor(p) + 0.05 * abs(sin(O.t * 21)) * sat(l);
        p[1] = l < 0.75 ? lerp(N[1], low, smooth(0.05, 0.75, l)) : damp(p[1], low, 14, dt);
        nose = vnorm([-d[0], min(0, -d[1]) * 0.6, -d[2]]);
        slack = 0.03;
        if (l > 0.5) Snd.run(this, 'houndLine', p, 0.8, clamp(0.7 + 0.06 * v, 0.7, 1.3));
        if (l < 0.07 || O.t > 2.2) {
          // home: it goes on with a clack, and it shakes it to be sure
          this.headOn();
          this.sk.shove(N, [0, 0, 1], 0.4);
          Snd.play('houndSeat', { p: N });
          return;
        }
      } else {
        O.v[1] -= 11 * dt;
        const f = floor(p),
          down = p[1] < f + 0.004,
          drag = exp(-(down ? 7 : 0.8) * dt);
        O.v[0] *= drag;
        O.v[2] *= drag;
        p[0] += O.v[0] * dt;
        p[1] += O.v[1] * dt;
        p[2] += O.v[2] * dt;
        if (p[1] < f) {
          if (O.v[1] < -1.6) {
            Snd.play('houndDrop', { p: p.slice(), v: clamp(-O.v[1] * 0.28, 0.35, 1) });
            FX.dust(p, 3, 0.2);
          }
          p[1] = f;
          O.v[1] = O.v[1] < -0.9 ? -O.v[1] * 0.28 : 0;
        }
        const d = vsub(p, N),
          l = vlen(d);
        if (l > long) {
          const to = vmad(N, d, long / l);
          to[1] = max(to[1], f);
          for (let i = 0; i < 3; i++) {
            O.v[i] += (to[i] - p[i]) * min(e, 60) * 0.6;
            p[i] = to[i];
          }
        }
        // along the line, the nose at the far end of it; on the floor it lies down flat
        const g = sat((p[1] - f) / 0.12);
        nose = vlen(d) > 0.03 ? vnorm([d[0] + s * 0.04, d[1] * lerp(0.25, 1, g), d[2] + c * 0.04]) : nose;
        quick = how === 'hangs' ? 12 : 9;
        slack = how === 'lies' ? 0.12 : 0.02;
      }
    }
    if (how === 'swings' || how === 'flies' || how === 'bites') for (let i = 0; i < 3; i++) O.v[i] = damp(O.v[i], clamp((O.p[i] - old[i]) * e, -16, 16), 30, dt);
    // turned the way it goes, a little rolled, and never with its chin through the floor
    const up = abs(nose[1]) > 0.95 ? [s, 0, c] : [0, 1, 0],
      tilt = how === 'lies' || how === 'hangs' ? 0.7 * n1(this.seed + 7) : how === 'flies' ? O.t * 5 : 0,
      near = sat(vdist(O.p, N) / 0.1),
      want = qmul(qlookZ(nose, up), qaxis(0, 0, 1, tilt));
    O.q = qnorm(qslerp(O.q, qslerp(sit, want, how === 'hangs' ? near : 1), 1 - exp(-quick * dt)));
    const tip = vadd(O.p, qrot(O.q, vsub(HND_NOSE, K.b[HND_B.head]))),
      lift = World.height(tip[0], tip[2]) + 0.045 - tip[1];
    if (lift > 0) O.q = qmul(qfromTo(vnorm(vsub(tip, O.p)), vnorm(vsub(vadd(tip, [0, lift, 0]), O.p))), O.q);
    vcopy(K.P[HND_B.head], O.p);
    K.R[HND_B.head] = O.q;
    O.long = vdist(O.p, N);
    this.payOut(N, K.attach(HND_B.head, [0, 0.978, 0.472]), slack);
  }
  // let go: straight at where you are, and a little through it
  throwHead() {
    const O = this.off,
      q = G.player,
      at = q.core ? q.core() : vadd(q.pos, [0, 1.1, 0]),
      a = this.yaw + clamp(wrapA(yawOf(this.pos, q.pos) - this.yaw), -0.3, 0.3),
      d = clamp(dist2(O.p, at), 1.1, HEAVE.long - 0.4);
    O.a = O.p.slice();
    O.b = [O.p[0] + sin(a) * (d + 0.22), at[1] - 0.06, O.p[2] + cos(a) * (d + 0.22)];
  }
  // the line from the neck to the head. slack: how much longer it is than it needs to be, for each metre
  payOut(a, b, slack) {
    const L = this.line,
      n = HEAVE_LINKS - 1,
      d = vsub(b, a),
      l = vlen(d),
      O = this.off;
    L.hide = L.row < 1 || l < 0.02;
    if (L.hide) return;
    const sag = sqrt(max(0, 0.375 * slack)) * l,
      side = vnorm([d[2], 0, -d[0] + 1e-6]),
      wave = O.how === 'flies' ? 0.12 * (1 - sat(O.t / HEAVE.fly)) + 0.02 : O.how === 'bites' ? 0.008 : 0,
      pts = (this.pts = this.pts || Array.from({ length: HEAVE_LINKS }, () => [0, 0, 0])),
      out = qrot(this.sk.R[HND_B.poll], [0, 0.55, 0.83]); // it leaves the neck the way the neck points
    for (let i = 0; i <= n; i++) {
      const u = i / n,
        p = pts[i],
        s = sin(PI * u),
        w = wave * s * sin(u * 17 - O.t * 60),
        k = min(0.12, l * 0.4) * u * (1 - u) * (1 - u) * 6;
      for (let j = 0; j < 3; j++) p[j] = a[j] + d[j] * u + side[j] * w + out[j] * k * 0.5;
      p[1] -= sag * 4 * u * (1 - u) + w * 0.4;
      p[1] = max(p[1], min(World.height(p[0], p[2]) + 0.014, lerp(a[1], b[1], u)));
    }
    for (let i = 0; i <= n; i++) R.setBone(L.row, i, qfromTo([0, 0, 1], vnorm(vsub(pts[min(i + 1, n)], pts[max(i - 1, 0)]))), pts[i], [0, 0, i / n]);
  }

  // on the hero's chain, or thrown from it: held by the chest, and the rest of it streams out behind
  onSling(o) {
    this.slung = o;
    if (!o) return;
    this.pos[0] = o.p[0];
    this.pos[2] = o.p[2];
    this.yaw = this.want.yaw = atan2(-o.out[0], -o.out[2]);
    this.w = 0;
    this.st = 0;
  }
  // a leg short. It comes on all the same: slower, and with a lurch in it
  onLose(part, h) {
    const i = ['legFL', 'legFR', 'legBL', 'legBR'].indexOf(part.id);
    if (i < 0 || this.dead) return;
    this.lame = this.lame || [0, 0, 0, 0];
    this.lame[i] = 1;
    const n = this.lame[0] + this.lame[1] + this.lame[2] + this.lame[3],
      k = n > 1 ? 0.55 : 0.72;
    this.speed = { ...this.speed };
    for (const v of ['walk', 'run', 'side', 'back', 'turn']) this.speed[v] *= k;
    Snd.play('houndHurt', { p: this.pos, r: 1.25 });
    if (h && h.dir) this.reel(h, 1.5);
  }
  // each time its weight should come on to the foot that is not there, that corner of it drops, and the others hurry to catch it
  limps(dt, add) {
    const L = this.lame,
      f = this.steps.f,
      go = smooth(0.2, 1.4, hyp(this.gv[0], this.gv[1])),
      D = (this.dips = this.dips || [0, 0, 0, 0]);
    let front = 0,
      rear = 0,
      roll = 0;
    for (let i = 0; i < 4; i++) {
      if (!L[i]) continue;
      const k = (D[i] = damp(D[i], f[i].on ? 0.35 + 0.65 * go : 0.12, 13, dt)),
        both = L[i ^ 1] ? 1.9 : 1;
      if (i < 2) front -= 0.085 * k * both;
      else rear -= 0.08 * k * both;
      roll += (i & 1 ? 1 : -1) * 0.2 * k * (both > 1 ? 0 : 1);
      // the stump goes through the motions
      add(['lf', 'rf', 'lh', 'rh'][i], 1, 0.07 + 0.09 * (1 - k));
    }
    add('front', 0, front);
    add('rear', 0, rear);
    add('roll', 0, roll);
    add('neck', 0, -0.9 * front);
  }
  // which way it was knocked, or how it comes to die: on its feet, or off them
  die(h) {
    super.die(h);
    const f = h && h.dir ? wrapA(atan2(h.dir[0], h.dir[2]) - this.yaw) : 0;
    this.over_ = sin(f) >= 0 ? 1 : -1;
    this.lies = 2.5;
    this.latched = false;
    if (h && h.heavy && !(this.fall || this.slung)) {
      this.play(this.moves.fall, 16);
      this.lies = 1.9;
    }
  }
  over(P, dt) {
    const m = this.clip,
      S = this.sway,
      set = (k, ...v) => v.forEach((x, i) => (P[HND.at(k, i)] = x)),
      add = (k, i, x) => (P[HND.at(k, i)] += x);
    this.paws.gait(dt, hyp(this.gv[0], this.gv[1]));
    this.steps.drag = this.state === 'hauled' ? 1 : 0;
    if (this.state === 'slung') {
      const o = this.slung,
        s = sin(S.t * 23),
        c = cos(S.t * 17);
      this.latched = false;
      set('front', 0);
      set('rear', o && o.held ? -0.2 : 0.02);
      set('roll', 0.55 + 0.15 * s);
      set('arch', -0.3 + 0.16 * c);
      set('side', 0.25 * s);
      set('neck', -0.4, 0.3 * c);
      set('head', -0.3, 0, 0.3 * s);
      set('aim', 0);
      set('jaw', 0.8 + 0.2 * c);
      set('ears', 1.1, 0.4 * s);
      set('hang', 1, 1);
      set('paw', 0.5 + 0.3 * s, 0.4 - 0.3 * c);
      set('lf', 0.03, 0.14 + 0.06 * c, 0.2 + 0.12 * s);
      set('rf', 0.03, 0.12 - 0.06 * c, 0.18 - 0.12 * s);
      set('lh', 0.03, 0.14 - 0.06 * s, -0.2 - 0.12 * c);
      set('rh', 0.03, 0.12 + 0.06 * s, -0.22 + 0.12 * c);
      set('tail', 0.5, 0.6 * s);
      return;
    }
    if (this.lame && !this.dead) this.limps(dt, add);
    if (this.state === 'hit') {
      // thrown round the place it was struck
      const k = pow(sat(1 - this.ct / 0.46), 1.3) * smooth(0, 0.04, this.ct) * clamp(0.7 + 0.35 * (this.hitF || 1), 0.8, 1.7),
        s = sin(this.hitDir || 0),
        c = cos(this.hitDir || 0);
      add('side', 0, 0.75 * s * k + 0.14 * this.vary[0] * k);
      add('roll', 0, -0.42 * s * k);
      add('neck', 0, (0.55 * c + 0.16 * this.vary[1]) * k);
      add('neck', 1, 1.05 * s * k);
      add('head', 2, (0.55 * s + 0.3 * this.vary[2]) * k);
      add('rear', 0, -0.08 * abs(s) * k);
      add('front', 0, -0.09 * max(0, c) * k);
    }
    if (this.dead && m && m.name === 'fall') for (const k of ['roll', 'side']) P[HND.at(k)] *= this.over_ > 0 ? -1 : 1;
    // water out of rope: the head begins it, and it runs down to the tail
    if (this.shakes < 1.3) {
      this.shakes += dt;
      const t = this.shakes,
        w = d => sin((t - d) * 41) * smooth(0.02 + d, 0.2 + d, t) * smooth(1.05 + d, 0.75 + d, t);
      add('roll', 0, 0.2 * w(0.12));
      add('head', 2, 0.62 * w(0));
      add('neck', 1, 0.2 * w(0.05));
      add('ears', 0, 0.5 * w(0.03));
      add('ears', 1, 0.7 * w(0.03));
      add('tail', 1, 0.8 * w(0.26));
      add('neck', 0, 0.3 * smooth(0, 0.2, t) * smooth(1.2, 0.9, t));
      if (t > 0.12 && t < 1)
        for (let i = 0; i < 2; i++) {
          // off it on both sides, flat and fast
          const q = this.sk.P[pick([HND_B.nape, HND_B.chest, HND_B.back, HND_B.hips])],
            a = this.yaw + (random() < 0.5 ? 1 : -1) * rnd(1.1, 2),
            v = rnd(1.2, 3.4);
          FX.put(13, q[0] + sin(a) * 0.12, q[1] + rnd(-0.1, 0.12), q[2] + cos(a) * 0.12, sin(a) * v, rnd(0.3, 1.7), cos(a) * v, rnd(0.4, 0.8), rnd(0.004, 0.011), 0.003, -9, 0.9, 1, 1, 1, 0.55, -rnd(0.4, 0.75), 0.11, 0, 0, 0, 0);
        }
    }
    if (this.state !== 'attack' || !m) {
      this.latched = false;
      if (!this.dead && this.curl < 0.5 && random() < dt * 0.12) Snd.play(random() < 0.5 ? 'houndCreak' : 'houndIdle', { p: this.pos, v: 0.6 });
      return;
    }
    // at the top of it, it trembles
    if (this.strain > 0) {
      add('front', 0, 0.004 * sin(S.t * 61) * this.strain);
      add('jaw', 0, 0.06 * sin(S.t * 47) * this.strain);
      add('rear', 0, -0.02 * this.strain);
    }
    if (m.name === 'skip' && this.hop && this.ct > 0.07) {
      this.push[0] += this.hop[0];
      this.push[1] += this.hop[1];
      this.hop = null;
    }
    if (this.latched && m.name === 'pull') this.tugHero(dt);
    if (this.latched && m.name === 'haul') this.haulHero(dt);
    if (m.name === 'heave') {
      if (this.ct > HEAVE.off && this.ct < HEAVE.go) {
        // its neck goes round with it
        const u = (this.ct - HEAVE.off) / (HEAVE.go - HEAVE.off),
          a = 10.995 * pow(u, 1.4);
        add('neck', 1, 0.3 * sin(a) * u);
        add('neck', 0, 0.22 * cos(a) * u);
        add('roll', 0, -0.07 * sin(a) * u);
      }
      // it is loudest where it passes behind, in front and behind again: half of the sound is over by then
      [0.41, 0.6, 0.76].forEach((t, i) => this.at(t, 'whirl' + i, () => Snd.play('houndWhirl', { p: this.pos, v: 0.6 + 0.2 * i, r: 0.88 + 0.13 * i })));
      this.at(HEAVE.go - 0.02, 'throw', () => {
        Snd.play('houndHeave', { p: this.pos });
        Snd.play('houndHeavy', { p: this.pos, v: 0.7 });
      });
    }
    if (m.name === 'howl')
      this.at(0.9, 'call', () => {
        FX.dome(this.sk.P[HND_B.head], 3, [0.9, 0.55, 0.25], 0.6);
        for (const o of G.foes)
          if (o !== this && !o.dead && !o.gone && !o.dormant && o.mind && dist2(o.pos, this.pos) < 16) {
            if (!o.roused) o.mind.heard = { t: 0.3 + rnd(0.5), p: this.pos.slice() };
            if (!(o instanceof Hound)) continue;
            o.mind.fright = 0;
            o.mind.drive = 1.2;
            o.mind.breath = 100;
            o.mind.cool = min(o.mind.cool, rnd(0.2, 0.9));
          }
      });
  }
  // ───── what it does without meaning to: breathing, panting, listening, sniffing
  standing(B, dt) {
    const S = this.sway,
      at = (k, i = 0) => HND.at(k, i),
      v = hyp(this.gv[0], this.gv[1]),
      calm = 1 - this.mood,
      still = this.roused || this.dead ? 0 : 1;
    this.sits = damp(this.sits, still && this.rest === 'sit' ? 1 : 0, 3.4, dt);
    this.curl = damp(this.curl, still && this.rest === 'sleep' ? 1 : 0, still ? 2.2 : 5, dt);
    const Z = this.sits,
      C = smooth(0.04, 0.96, this.curl),
      up = 1 - max(Z, C);
    if (Z > 0.002) for (let i = 0; i < B.length; i++) B[i] = lerp(B[i], HND_SIT[i], Z);
    // breath, and the panting on top of it
    this.pant += dt * lerp(9, 21, S.deep) * (1 - 0.8 * C);
    const pant = 0.5 + 0.5 * sin(this.pant),
      hard = max(0.35 * calm * (1 - C), S.deep);
    B[at('front')] += 0.006 * S.b;
    B[at('arch')] += 0.035 * S.b * (0.5 + S.deep) + 0.02 * pant * hard;
    B[at('jaw')] += (0.05 + 0.13 * hard) * pant * (0.4 + hard) + 0.1 * hard;
    B[at('tongue')] = max(B[at('tongue')], hard * (0.7 + 0.25 * pant));
    B[at('head', 2)] += 0.08 * S.n(4, 0.5);
    B[at('neck', 1)] += 0.05 * S.side * calm;
    // an ear is never quite still
    if ((this.flick -= dt) < 0) {
      this.flick = rnd(0.7, 4.5);
      this.add.kick(at('ears', random() < 0.5 ? 0 : 1), rnd(4, 9) * (random() < 0.5 ? -1 : 1));
    }
    if (still) {
      // nose down along the floor, then up to listen
      const n = smooth(-0.1, 0.35, S.n(8, 0.18)) * up,
        hear = (1 - n) * up;
      B[at('front')] -= 0.24 * n;
      B[at('rear')] -= 0.05 * n;
      B[at('neck')] += 1.5 * n + 0.05 * sin(S.t * 9) * n;
      B[at('neck', 1)] += 0.45 * n * S.n(10, 0.35) + 0.5 * hear * S.n(3, 0.16);
      B[at('head')] += -0.55 * n + 0.09 * sin(S.t * 13) * n;
      B[at('head', 1)] += 0.75 * (hear + Z) * S.n(3, 0.2);
      B[at('ears', 1)] += 0.35 * hear * S.n(5, 0.4);
      B[at('jaw')] *= 1 - 0.8 * n;
      B[at('tongue')] *= 1 - n;
      if (n > 0.7 && (this.snuff -= dt) < 0) {
        this.snuff = rnd(1.5, 3.6);
        Snd.play('houndSniff', { p: this.sk.P[HND_B.head].slice() });
      }
      // pleased with itself about nothing
      this.wag = damp(this.wag, S.n(9, 0.14) > 0.2 ? 1 : 0.1, 2, dt) * (1 - C);
    } else this.wag = damp(this.wag, 0, 4, dt);
    B[at('tail', 1)] += 0.8 * sin(S.t * 11) * this.wag + 0.14 * S.n(6, 0.8);
    B[at('side')] += 0.1 * sin(S.t * 11 + 0.8) * this.wag * up;
    if (v > 2) {
      // at a run it is all one line, from its nose to the end of its tail
      const k = smooth(2, 4.6, v);
      B[at('front')] += 0.012 * k;
      B[at('neck')] += 0.1 * k;
      B[at('ears')] += 0.5 * k;
      B[at('tail')] += 0.22 * k;
      B[at('jaw')] += 0.12 * k;
    }
    if (C > 0.002) for (let i = 0; i < B.length; i++) B[i] = lerp(B[i], HND_COIL[i] + (i === at('arch') ? 0.03 * S.b : 0), C);
  }
  // lunges and all: what its feet have to keep up with
  travel(dt) {
    const x = this.pos[0],
      z = this.pos[2];
    super.travel(dt);
    if (dt < 1e-4) return;
    const k = 1 - exp(-32 * dt);
    this.gv[0] += (clamp((this.pos[0] - x) / dt, -14, 14) - this.gv[0]) * k;
    this.gv[1] += (clamp((this.pos[2] - z) / dt, -14, 14) - this.gv[1]) * k;
  }
  pace() {
    return this.gv;
  }
  weapon(m) {
    const K = this.sk;
    if (m.name === 'lash') return [[48, 51, 0.12], [51, 54, 0.12], [54, 56, 0.13]].map(([a, b, r]) => [K.P[a], K.P[b], r]);
    return [K.attach(HND_B.head, [0, 0.96, 0.6]), K.attach(HND_B.head, [0, 0.95, 0.85]), m.name === 'tug' ? 0.2 : m.line ? 0.19 : 0.16];
  }
  // where its paws go while a move has them
  footing(m) {
    if (!m.paws) return null;
    const a = max(0, this.p('air'));
    return ['lf', 'rf', 'lh', 'rh'].map((k, i) => {
      const h = HND_HOMES[i],
        o = this.p(k),
        u = this.p(k, 1),
        f = this.p(k, 2),
        y = max(0, u) + a;
      return [h[0] + (i % 2 ? -o : o), y > 0.012 ? y : 0, h[1] + f, 0, y > 0.012 ? 0.5 + min(0.6, y) : 0];
    });
  }
  shape(P, dt) {
    const K = this.sk,
      p = (k, i = 0) => P[HND.at(k, i)],
      air = max(0, p('air')),
      yaw = qaxis(0, 1, 0, this.yaw),
      lean = this.lean,
      roll = p('roll'),
      sp = hyp(this.gv[0], this.gv[1]),
      hang = [clamp(p('hang'), 0, 1), clamp(p('hang', 1), 0, 1)],
      lie = min(hang[0], hang[1]),
      g = this.paws.w[2] * this.paws.on;
    K.root(this.pos, yaw);
    this.paws.back(dt, {
      front: p('front') + air,
      rear: p('rear') + air,
      x: p('x'),
      z: p('z') - 0.12 * lean[1],
      arch: p('arch'),
      side: p('side') + clamp(this.w * 0.12, -0.55, 0.55) * (1 - lie),
      roll: roll - lean[0] * (0.7 + 0.5 * g) * (1 - lie),
      level: 1 - lie,
    });
    if (this.state === 'slung' && this.slung) {
      // all of it hangs from where the chain has it, and what is loose on it streams from there
      const d = vsub(this.slung.p, K.P[HND_B.chest]);
      for (let b = 0; b <= HND_B.chest; b++) for (let i = 0; i < 3; i++) K.P[b][i] += d[i];
    }
    this.loosen(dt);
    this.paws.legs(dt, { hang, lie, fold: [p('paw'), p('paw', 1)], set: i => [0, 1, 2].map(c => p(['lf', 'rf', 'lh', 'rh'][i], c)) });
    this.faces(P, dt);
    // its tail: what the first joint does the others do after it
    const W = this.whip,
      swing = clamp(-this.w * 0.1, -0.7, 0.7) * (1 - lie),
      beat = this.paws.on * sin(this.steps.ph * TAU * (g > 0.5 ? 1 : 2));
    W.t[0] = p('tail') + (0.05 + 0.13 * g) * beat;
    W.t[6] = p('tail', 1) + swing - 0.4 * p('side') * (1 - lie);
    for (let i = 1; i < 6; i++) {
      W.t[i] = W.x[i - 1];
      W.t[i + 6] = W.x[i + 5];
    }
    W.step(dt);
    const floor = World.height(this.pos[0], this.pos[2]) + 0.03;
    for (let i = 0; i < 6; i++) {
      const b = HND_B.tail + i;
      K.bend(b, W.x[i] * [0.4, 0.2, 0.12, 0.1, 0.09, 0.09][i], W.x[i + 6] * [0.2, 0.18, 0.17, 0.16, 0.15, 0.14][i], 0);
      K.fk(b, b + 1);
      if (i && this.keepUp(b - 1, b, floor)) K.fk(b, b + 1);
    }
    // the line that nobody holds. Whirled round, it stands out
    const L = this.lead,
      m = this.clip,
      whirl = this.state === 'attack' && m && m.name === 'lash' ? smooth(0.36, 0.56, this.ct) * smooth(1.1, 0.86, this.ct) : 0;
    if (whirl > 0.01) {
      const at = K.attach(HND_B.neck, L.at),
        a = atan2(at[0] - this.pos[0], at[2] - this.pos[2]);
      L.o.target = i => {
        const b = a + 0.085 * i; // the further out, the later
        const r = 0.12 * i;
        return [at[0] + sin(b) * r, lerp(at[1], this.pos[1] + 0.3, i / 9), at[2] + cos(b) * r];
      };
      L.o.pull = 30 * whirl;
    } else L.o.target = null;
    L.step(dt, G.time, World.height(this.pos[0], this.pos[2]) + 0.004);
  }
  // joint b no lower than y: the bone before it is lifted until it is
  keepUp(a, b, y) {
    const K = this.sk,
      P = K.P[a],
      d = vsub(K.P[b], P);
    if (K.P[b][1] >= y) return false;
    const l = vlen(d),
      up = clamp(y - P[1], -0.98 * l, 0.98 * l),
      k = sqrt(l * l - up * up) / max(1e-4, hyp(d[0], d[2]));
    K.R[a] = qmul(qfromTo(vmul(d, 1 / l), [(d[0] * k) / l, up / l, (d[2] * k) / l]), K.R[a]);
    return true;
  }
  // what is only tied on: the float in its net, the hackles, a slack line under its belly, the ruff
  loosen(dt) {
    const K = this.sk,
      F = this.float,
      J = this.jig,
      home = K.attach(HND_B.chest, K.b[HND_B.heart]),
      quiver = this.p('bristle');
    if (!F.p || vdist(F.p, home) > 0.6) {
      F.p = home.slice();
      F.v = [0, 0, 0];
    }
    const h = min(dt, 0.033);
    for (let i = 0; i < 3; i++) {
      F.v[i] += ((home[i] - F.p[i]) * 230 - F.v[i] * 5.5) * h;
      F.p[i] += F.v[i] * h;
    }
    const d = vsub(F.p, home),
      l = vlen(d);
    if (l > 0.03) for (let i = 0; i < 3; i++) F.p[i] = home[i] + (d[i] * 0.03) / l;
    const s = sin(this.yaw),
      c = cos(this.yaw),
      dy = clamp((F.p[1] - home[1]) / 0.03, -1, 1),
      dx = clamp((c * d[0] - s * d[2]) / 0.03, -1, 1);
    J.t[0] = dy;
    J.t[1] = dx;
    J.step(dt);
    const b = max(0, quiver),
      q = b * 0.05 * sin(this.sway.t * 43);
    K.bend(HND_B.hackles, 0.75 * b + q + 0.12 * J.x[0]);
    K.bend(HND_B.hackles + 1, 0.62 * b - q + 0.12 * J.x[0]);
    K.bend(HND_B.hackles + 2, 0.5 * b + q + 0.12 * J.x[0]);
    K.bend(HND_B.slack, 0.1 * J.x[0], 0, 0.3 * J.x[1]);
    K.bend(HND_B.slack + 1, 0.22 * J.x[0], 0.16 * J.x[1], 0);
    K.bend(HND_B.slack + 2, 0.16 * J.x[0] + 0.2 * b, 0.16 * J.x[1], 0);
  }
  // neck, head, and what is on it
  faces(P, dt) {
    const K = this.sk,
      p = (k, i = 0) => P[HND.at(k, i)],
      aim = clamp(p('aim'), 0, 1),
      N = HND_B.neck,
      fw = qrot(K.R[HND_B.chest], [0, 0, 1]),
      flat = 1 - sat(abs(p('roll')) * 1.2),
      down = -Math.asin(clamp(fw[1], -1, 1)) * 0.7 * flat, // the neck makes up for what the back does
      left = wrapA(atan2(fw[0], fw[2]) - this.yaw);
    // what it looks at: you, or something overhead
    let to = this.yaw + left * 0.5,
      nod = 0.05;
    if ((this.roused || this.gapeAt || this.state === 'wary') && !this.dead) {
      const e = this.gapeAt || (this.state === 'wary' && this.mind.at ? vadd(this.mind.at, [0, 1, 0]) : G.player.core ? G.player.core() : vadd(G.player.pos, [0, 1.1, 0])),
        h = K.P[N];
      to = this.yaw + clamp(wrapA(yawOf(h, e) - this.yaw), -2.1, 2.1);
      nod = clamp(-atan2(e[1] - h[1] - 0.12, max(0.4, dist2(h, e))), this.gapeAt ? -1.4 : -0.8, 0.6);
    }
    this.look[0] = dampA(this.look[0], to, 12, dt);
    this.look[1] = damp(this.look[1], nod, 12, dt);
    const wary = this.state === 'wary' || this.gapeAt ? 1 : 0,
      k = max(aim, (this.wary_ = damp(this.wary_ || 0, wary, 5, dt)) * (1 - 0.6 * this.curl)),
      t = clamp(wrapA(this.look[0] - this.yaw - left), -2, 2) * k,
      n = p('neck') - down,
      y = p('neck', 1) + t * 0.6;
    K.bend(N, n * 0.42, y * 0.36, 0);
    K.bend(N + 1, n * 0.34, y * 0.34, 0);
    K.bend(N + 2, n * 0.24, y * 0.3, 0);
    K.bend(HND_B.head, p('head'), p('head', 1), p('head', 2));
    K.fk(N, HND_B.head + 1);
    const floor = World.height(K.P[HND_B.head][0], K.P[HND_B.head][2]);
    if (this.keepUp(N, HND_B.head, floor + 0.085)) K.fk(N + 1, HND_B.head + 1);
    if (k > 0.002) K.R[HND_B.head] = qslerp(K.R[HND_B.head], qmul(qeuler(this.look[1] + p('head'), this.look[0] + p('head', 1), 0), qaxis(0, 0, 1, p('head', 2))), k);
    // its chin on the floor, and no further
    const H = K.P[HND_B.head],
      tip = K.attach(HND_B.head, HND_NOSE),
      lift = World.height(tip[0], tip[2]) + 0.04 - tip[1];
    if (lift > 0) K.R[HND_B.head] = qmul(qfromTo(vnorm(vsub(tip, H)), vnorm(vsub(vadd(tip, [0, lift, 0]), H))), K.R[HND_B.head]);
    this.offNeck(dt);
    K.bend(HND_B.jaw, max(0, p('jaw')), 0, 0);
    K.fk(HND_B.jaw, HND_B.jaw + 1);
    const back = p('ears') + 0.25 * this.jig.x[0],
      up = p('ears', 1) - 0.2 * this.jig.x[0],
      tw = 0.2 * this.jig.x[1];
    K.L[28] = qmul(qaxis(0, 0, 1, up + tw), qaxis(0, 1, 0, back));
    K.L[29] = qmul(qaxis(0, 0, 1, (up + tw) * 0.7 - 0.1), qaxis(0, 1, 0, back * 0.5));
    K.L[30] = qmul(qaxis(0, 0, 1, -up + tw), qaxis(0, 1, 0, -back));
    K.L[31] = qmul(qaxis(0, 0, 1, (-up + tw) * 0.7 + 0.1), qaxis(0, 1, 0, -back * 0.5));
    const o = clamp(p('tongue'), 0, 1.2);
    K.T[HND_B.tongue] = [0, 0, -0.05 * (1 - sat(o))];
    K.bend(HND_B.tongue, -0.12 * (1 - o) + 0.2 * o + 0.2 * this.jig.x[0] * o, 0.25 * this.jig.x[1] * o);
    K.bend(HND_B.tongue + 1, 0.95 * o + 0.3 * this.jig.x[0] * o, 0.3 * this.jig.x[1] * o);
    K.fk(HND_B.ears, HND_B.heart);
    // the float hangs in its net and is always a little late
    vcopy(K.P[HND_B.heart], this.float.p);
    K.R[HND_B.heart] = K.R[HND_B.chest];
    K.fk(HND_B.hackles, HND_B.lead);
  }
  glow(dt) {
    super.glow(dt);
    const m = this.clip,
      hot = this.state === 'attack' && m && m.dmg && this.ct < m.hit[0][0] ? smooth(0, 0.8, this.ct / this.peak) : 0,
      gone = this.dead ? 1 - smooth(this.lies - 1.3, this.lies - 0.2, this.deadT) : 1,
      wake = 1 - 0.75 * smooth(0.3, 0.95, this.curl), // asleep there is only the least light between the turns
      breath = 0.85 + 0.15 * this.sway.b,
      K = this.sk;
    this.lit = damp(this.lit === undefined ? 1 : this.lit, (this.roused ? 1.5 + 2.6 * hot : 0.8) * gone * wake * breath, 10, dt);
    this.act.em = this.lit + this.burnV * 20;
    if (gone < 0.05) return;
    const e = this.lit;
    // an eye only shines at whoever it is turned to
    const c = G.lastCam;
    if (this.roused && c)
      for (const s of [1, -1]) {
        const p = K.attach(HND_B.head, [s * HND_EYE[0] * 1.15, HND_EYE[1], HND_EYE[2] + 0.014]),
          k = e * smooth(0, 0.45, vdot(qrot(K.R[HND_B.head], [s * 0.74, 0.14, 0.66]), vnorm(vsub(c.pos, p))));
        if (k > 0.02) FX.glows.push({ p, s: 0.045 + 0.035 * hot, c: [0.62 * k, (0.3 - 0.1 * hot) * k, 0.07 * k] });
      }
    FX.glows.push({ p: K.P[HND_B.heart], s: 0.2 + 0.1 * hot, c: [0.2 * e, 0.09 * e, 0.02 * e] });
  }
}

if (typeof Wounds !== 'undefined')
  Wounds.body('hound', {
    blood: 'water',
    inside: { is: 'rope', fat: [0.72, 0.56, 0.32, 0.02], flesh: [0.6, 0.42, 0.2], own: [1.1, 0.6, 0.16, 0.5], beat: [0.5, 1.1, 0.014] },
    tough: 0.7,
    parts: [
      { id: 'legFL', bone: 11, hp: 26 },
      { id: 'legFR', bone: 16, hp: 26 },
      { id: 'legBL', bone: 21, hp: 28 },
      { id: 'legBR', bone: 25, hp: 28 },
      { id: 'tail', bone: 36, hp: 14 },
      { id: 'head', bone: HND_B.neck, hp: 40, only: 'dead' },
    ],
    cleave: true,
  });
Bestiary.add('hound', {
  name: 'Haul Hound',
  cls: Hound,
  packs: ['foe_hound'],
  cost: 1,
  regions: { kelp: 3, shoal: 1 },
  tags: ['common'],
  nacre: 16,
});
