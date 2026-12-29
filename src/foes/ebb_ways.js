// ───────────────────────── Saint Ebb: what else they do with him, and what he does himself (ebb.js, ebb_moves.js) ─────────────────────────
//   tallow   his crown is shaken over you, and what falls from it burns on the floor for a while
//   heave    on his own feet he goes and takes up one of the heaps of chain that have come down, holds it over his head, and lets it go at you. Where it comes
//            down it lies, and is in the way there from then on
// One blow may come out of another (LINK), each with all of its own warning. Far off he hurries. He learns what you do (Habits) and does not show you the same
// thing over and over (Shown, Picks), but the first three are always the same three, and everything is still called out.
// What he wants is a light to look by. With yours covered he does not know where you are: he goes where he saw it last, and feels about, and shakes his crown to
// have something to see by. Near him, or running, or in the light of burning wax, you are found.
{
  const H = EBB_HANG, S = EBB_STAND, OPEN = [-0.1, -0.06, 0];
  EBB_MOVES.tallow = EBB_HUNG.clip('tallow', 3, EBB_H, [
    [0, H],
    [0.16, { up: -0.14, tip: [6, 0, 3] }],
    [0.5, { up: 0.5, tip: [-10, 6, 11], head: [-18, 0, 12], lw: [2.2, 0.2, 0.2], rw: [-1.9, -0.5, 0.3], back: [-5, 0, 3] }],
    [0.84, { up: 0.75, tip: [-15, -6, -9], head: [-24, 0, -10], lw: [2.1, 0.6, 0], rw: [-2, -0.1, 0.1], hip: [12, 0] }],
    [1.1, { up: -0.7, fore: 0.3, tip: [31, 0, 5], head: [38, 0, 4], lw: [2, -0.5, 0.9], rw: [-1.95, -0.7, 0.9], hip: [-12, 0], slack: [0, 0, 0.5, 0.4, 0.2] }],
    [1.36, { up: 0.12, tip: [15, 8, -13], head: [20, 0, -14], hip: [6, 0] }],
    [1.62, { up: -0.3, tip: [25, -8, 11], head: [32, 0, 12], hip: [-8, 0] }],
    [2.1, { up: 0.05, tip: [8, 0, -4], head: [22, 0, -4] }],
    [3, H],
  ], { hit: 1.1 });
  EBB_DEEDS.tallow = EBB_FREE.clip('tallow', 2.7, EBB_S, [
    [0, S],
    [0.42, { hip: [0, -0.3, -0.25], pel: [0, 0, 3], wst: [-5, 0, 3], chs: [-14, 10, 5], head: [-30, 22, 12], lh: [2.3, 3.4, 0.5], rh: [-2.1, 3.4, 0.4], lc: OPEN, el: [0.4, 0.3], face: 0.9 }],
    [0.72, { hip: [0, -0.26, -0.3], chs: [-17, -10, -5], wst: [-6, 0, -3], head: [-34, -24, -12], lh: [2.2, 3.7, 0.3], rh: [-2.2, 3.6, 0.3], face: 1 }],
    [0.95, { hip: [0, -0.7, 0.32], pel: [12, 0, 0], wst: [14, 0, 0], chs: [20, 4, 0], head: [30, 6, 0], lh: [1.9, 2.3, 0.9], rh: [-1.9, 2.5, 0.9], face: 0.7 }],
    [1.2, { hip: [0.06, -0.55, 0.2], chs: [16, 16, 6], head: [26, 30, 12] }],
    [1.45, { hip: [-0.06, -0.6, 0.22], chs: [18, -16, -6], head: [28, -30, -12] }],
    [1.85, { hip: [0, -0.4, 0.1], pel: [7, 0, 0], wst: [6, 0, 0], chs: [9, 0, 0], head: [16, 0, 0], face: 0.6 }],
    [2.7, S],
  ], { hit: 0.95 });
  EBB_DEEDS.heave = EBB_FREE.clip('heave', 3.7, EBB_S, [
    [0, S],
    [0.34, { hip: [0, -0.9, 0.12], pel: [18, 0, 0], wst: [16, 0, 0], chs: [18, 0, 0], head: [-6, 0, 0], lh: [1.3, 1.5, 2.1], rh: [-1.3, 1.6, 2.1], lc: OPEN }],
    [0.6, { hip: [0, -1.5, 0.28], pel: [28, 0, 0], wst: [23, 0, 0], chs: [25, 0, 0], head: [-18, 0, 0], lh: [0.86, 0.62, 2.62], rh: [-0.9, 0.7, 2.56], lz: [0, 1, 0.2], el: [0.45, 0.45], lc: [0.5, 0.6, 0.4], lf: [0.95, 0, 0.1], rf: [-0.95, 0, 0] }],
    [0.8, { hip: [0, -1.55, 0.26], pel: [28, 0, 2], chs: [25, 0, 3], lh: [0.84, 0.72, 2.55], rh: [-0.88, 0.8, 2.5] }],
    [1.25, { hip: [0, -0.62, 0.02], pel: [9, 0, -2], wst: [6, 0, 0], chs: [3, 0, -2], head: [-2, 0, 0], lh: [0.92, 3.3, 1.9], rh: [-0.95, 3.3, 1.85], el: [0.6, 0.6] }],
    [1.62, { hip: [0, -0.12, -0.22], pel: [-5, 0, 0], wst: [-7, 0, 0], chs: [-15, 0, 0], head: [6, 0, 0], lh: [0.95, 6.9, 0.1], rh: [-0.95, 6.9, 0.05], el: [0.8, 0.8], lf: [0.76, 0, 0.42], rf: [-0.76, 0, -0.42], lt: [9, 0], rt: [-11, 14] }],
    [1.92, { hip: [0, -0.06, -0.32], chs: [-19, 0, 0], head: [4, 0, 0], lh: [0.95, 7.0, -0.25], rh: [-0.95, 7.0, -0.3] }],
    [2.12, { hip: [0, -0.6, 0.5], pel: [14, 0, 0], wst: [17, 0, 0], chs: [23, 0, 0], head: [-20, 0, 0], lh: [0.95, 4.9, 3.1], rh: [-0.95, 4.9, 3.05], lc: OPEN }],
    [2.32, { hip: [0, -0.95, 0.6], pel: [18, 0, 0], chs: [29, 0, 0], head: [-14, 0, 0], lh: [1.1, 2.5, 2.8], rh: [-1.15, 2.6, 2.75] }],
    [2.85, { hip: [0, -0.62, 0.3], pel: [11, 0, 0], wst: [10, 0, 0], chs: [13, 0, 0], head: [0, 0, 0], lh: [1.4, 2.3, 1.6], rh: [-1.45, 2.6, 1.5] }],
    [3.7, S],
  ], { hit: 2.1, lift: 0.72 });
  const last = () => Watch.last && Watch.last.act,
    drinks = k => () => (last() === 'drink' ? k : 1),
    // [from, to] metres, how wide ahead, how much, seconds until it comes again, and how much of him they must have lost first (Picks, kit_wits.js)
    THEIRS = {
      left: { near: 0, far: 99, w: 1.2, cool: 6, on: f => (f.cuts < 1 ? drinks(1.3)() : 0) },
      right: { near: 0, far: 99, w: 1.2, cool: 6, on: f => (f.cuts < 2 ? drinks(1.3)() : 0) },
      both: { near: 0, far: 99, w: 1, cool: 8, on: (f, a, d) => (f.cuts < 1 ? (d < 5 ? 1 : 0.5) : 0) },
      knees: { near: 0, far: 99, w: 1.25, cool: 6, on: (f, a, d) => (d < 3.6 ? 1 : 0.5) },
      bow: { near: 0, far: 99, w: 1.2, cool: 7, on: (f, a, d) => (a < 0.5 && d < 4.6 ? 1 : 0.35) },
      swing: { near: 0, far: 99, w: 1.2, cool: 8, on: (f, a, d) => (d > 3 ? 1 : 0.6) },
      spin: { near: 0, far: 99, w: 1.1, cool: 11, on: (f, a, d) => (d > 1 && d < 6 ? 1 : 0.5) },
      tallow: { near: 1.5, far: 99, w: 1, cool: 15, from: 0.08, on: (f, a, d) => (d > 3 ? 1.1 : 0.7) * drinks(1.6)() },
    },
    HIS = {
      left: { near: 0, far: 99, w: 1.2, cool: 5, on: (f, a, d) => (d > 0.8 ? 1 : 0.5) * (last() === 'still' ? 1.3 : 1) },
      right: { near: 0, far: 99, w: 1.2, cool: 5, on: (f, a, d) => (d > 2 ? drinks(1.4)() : 0.4) },
      both: { near: 0, far: 99, w: 1, cool: 7, on: (f, a, d) => (d < 4 ? 1 : 0.4) },
      drop: { near: 0, far: 99, w: 1, cool: 8, on: (f, a, d) => (d > 1 && d < 7 ? 1 : 0.4) },
      sweep: { near: 0, far: 99, w: 1.1, cool: 6, on: (f, a, d) => (d > 1.4 ? 1 + (f.lost > 0.7 ? 1 : 0) : 0.4) },
      stamp: { near: 0, far: 1.8, w: 1.7, cool: 4, on: () => 1 },
      tallow: { near: 2, far: 99, w: 0.9, cool: 15, on: (f, a, d) => (f.lost > 2 ? 3 : (d > 4 ? 1.3 : 0.7) * drinks(1.6)()) },
      heave: { near: 3, far: 99, w: 1.35, cool: 17, on: (f, a, d) => (f.lost > 0.7 || !f.heapNear() ? 0 : d > 5 ? 1.4 : 0.8) },
    },
    // what may come out of what
    LINK = {
      hung: { left: ['right', 'knees'], right: ['left', 'swing'], knees: ['knees', 'bow', 'tallow'], bow: ['swing', 'knees'], swing: ['spin', 'left'], both: ['bow'] },
      own: { left: ['right', 'sweep'], right: ['left', 'drop'], stamp: ['right', 'both'], sweep: ['left', 'drop'], both: ['stamp', 'sweep'], drop: ['left'] },
    },
    P = SaintEbb.prototype,
    { choose, wind, act, aim, land, warn, pose, stroll, pour, clearHeap } = P;
  P.can = function (n) {
    const c = this.cuts;
    return this.now === this.self || !((n === 'left' || n === 'both') && c > 0) && !(n === 'right' && c > 1);
  };
  P.choose = function () {
    const own = this.phase2;
    if ((!own && this.turn < 3 && !this.cuts) || (own && !this.asked)) return choose.call(this);
    this.turn++;
    return Picks.of(this, own ? HIS : THEIRS, this.dist(), abs(this.ang())) || (own ? 'left' : 'knees');
  };
  // the nearest heap he could get to and back his hands round
  P.heapNear = function () {
    let b = null, d = 7.5;
    for (const h of this.heaps) if (h.solid && !h.fly && !h.hide && h.solid[2] > 0.71 && dist2(this.pos, h.p) < d) (d = dist2(this.pos, h.p)), (b = h);
    return b;
  };
  P.wind = function (name = this.choose()) {
    if (name === 'heave' && !this.takes) {
      // first he goes and gets it
      this.fetch = this.heapNear();
      this.fetchT = 0;
      this.say('ebbIdle');
      if (this.fetch) return;
      name = 'left';
    }
    this.linked = this.chained ? this.linked + 1 : 0;
    this.chained = false;
    Picks.did(this, name);
    wind.call(this, name);
  };
  P.act = function (dt) {
    Watch.tick();
    this.looks(dt);
    const p = G.player, own = this.now === this.self, S = this.state;
    if (S !== 'walk') this.fetch = null;
    if (S === 'walk' && this.fetch && own) {
      const h = this.fetch, a = yawOf(this.pos, h.p), d = dist2(this.pos, h.p), off = abs(wrapA(a - this.yaw));
      this.fetchT += dt;
      if (!h.solid || this.fetchT > 5) this.fetch = null;
      this.steer(a, 2.8, 0.95, dt);
      const v = d > 2.75 ? min(3.4, (d - 2.6) * 2.4) * max(0, cos(off)) : d < 2.35 ? -1.4 : 0;
      this.vel[0] = damp(this.vel[0], sin(this.yaw) * v, 4, dt);
      this.vel[1] = damp(this.vel[1], cos(this.yaw) * v, 4, dt);
      if (d > 2.3 && d < 2.95 && off < 0.16) {
        this.fetch = null;
        this.takes = h;
        this.wind('heave');
      }
      return this.shift(dt);
    }
    if (this.takes && !(this.move === 'heave' && (S === 'wind' || S === 'strike' || S === 'recover'))) this.drops();
    if (S === 'recover' && !this.has && this.linked < 1 + (own ? 1 : 0) && this.turn > 4 && !this.linkAsked && this.st > this.dur * 0.55) {
      this.linkAsked = 1;
      const L = (LINK[own ? 'own' : 'hung'][this.move] || []).filter(n => this.can(n)), hurt = 1 - this.hp / this.maxHp, d = this.dist();
      if (L.length && !p.dead && d < 7 && abs(this.ang()) < 1.3 && random() < 0.08 + 0.27 * hurt) {
        this.chained = true;
        this.wind(L[(random() * L.length) | 0]);
      }
    }
    if (S !== 'recover') this.linkAsked = 0;
    act.call(this, dt);
  };
  // ───── a light to look by
  P.looks = function (dt) {
    const p = G.player;
    this.known = this.known || p.pos.slice();
    const near = this.dist() < 2.7, loud = p.sp > 4.6 || /^(atk|hit)/.test(p.state), wax = Scald.list && Scald.list.some(q => dist2([q.x, 0, q.z], p.pos) < 3.2 + (q.r || 0));
    if (this.now !== this.self || !Dark.on || Dark.vis > 0.45 || near || loud || wax || this.has) {
      this.known = p.pos.slice();
      if (this.lost > 1.5) this.say('ebbNotice');
      this.lost = 0;
    } else {
      this.lost = (this.lost || 0) + dt;
      if (this.lost > 1.2 && dist2(this.pos, this.known) < 1.6) {
        // nobody there. A step or two further, and feel about
        const a = rnd(TAU), [x, z] = World.collide(this.known[0] + sin(a) * 3, this.known[2] + cos(a) * 3, 1);
        this.known = [x, p.pos[1], z];
      }
    }
  };
  // where he takes you to be, for as long as f runs
  P.blind = function (f) {
    const p = G.player, at = p.pos;
    if (!(this.lost > 0.7)) return f();
    p.pos = this.known;
    try {
      return f();
    } finally {
      p.pos = at;
    }
  };
  for (const [k, f] of Object.entries({ aim, stroll })) P[k] = function (...a) {
    return this.blind(() => f.apply(this, a));
  };
  P.ang = function () {
    return wrapA(yawOf(this.pos, this.lost > 0.7 ? this.known : G.player.pos) - this.yaw);
  };
  // ───── the heap
  P.aim = function () {
    if (this.move !== 'heave') return this.blind(() => aim.call(this));
    const p = G.player, T = this.clip.hit - this.st + 0.8, q = [p.pos[0] + p.v[0] * T * 0.45, 0, p.pos[2] + p.v[1] * T * 0.45], d = dist2(this.pos, q), a = yawOf(this.pos, q), r = clamp(d, 3.4, 14), [x, z] = World.collide(this.pos[0] + sin(a) * r, this.pos[2] + cos(a) * r, 0.8);
    this.mark = [x, World.height(x, z), z];
  };
  P.warn = function () {
    if (this.move === 'heave') {
      if (this.st > 0.8 && this.st < 1.85) this.way = yawOf(this.pos, G.player.pos), this.aim(), (this.way = yawOf(this.pos, this.mark));
      if (this.st > 1.1) this.ringed(this.mark, 2, smooth(1.1, 1.8, this.st));
    } else if (this.move === 'tallow') this.wax.gust(0.12);
    else warn.call(this);
  };
  P.land = function (k, p) {
    if (k === 'tallow') return this.sheds();
    if (k !== 'heave') return land.call(this, k, p);
    const h = this.takes;
    this.takes = null;
    if (!h) return;
    h.fly = { t: 0, T: clamp(dist2(h.at, p) / 13, 0.55, 0.95), from: h.at.slice(), to: p.slice(), q: h.q || Q() };
    Snd.play('ebbSwing', { p: h.at, v: 1 });
    Snd.play('ebbTaut', { p: h.at, v: 0.7 });
    this.say('ebbHeave');
  };
  P.drops = function () {
    const h = this.takes;
    this.takes = null;
    if (h) h.fly = { t: 0, T: 0.45, from: h.at || h.p.slice(), to: [h.p[0], World.height(h.p[0], h.p[2]), h.p[2]], q: h.q || Q(), soft: 1 };
  };
  P.pour = function (c, dt) {
    if (!c.mound || !(c.mound.fly || c.mound === this.takes || c.mound.moved)) pour.call(this, c, dt);
  };
  P.pose = function (dt) {
    pose.call(this, dt);
    const h = this.takes, K = this.rig;
    if (h && this.move === 'heave' && this.st > this.clip.lift && !this.dead) {
      if (!h.up) {
        h.up = 1;
        clearHeap.call(this, h);
        Snd.play('ebbChains', { p: h.p, v: 0.8, top: 0.3 });
        FX.splash([h.p[0], h.p[1] || 0, h.p[2]], 0.8, 14);
      }
      const mid = vlerp(K.P[9], K.P[13], 0.5), k = smooth(this.clip.lift, this.clip.lift + 0.25, this.st);
      h.at = vlerp(h.at || [h.p[0], this.pos[1], h.p[2]], vadd(mid, [0, -0.35, 0]), max(k, 0.3));
      h.q = qmul(qaxis(0, 1, 0, h.yaw + this.st), qaxis(1, 0, 0, 0.3 * sin(this.st * 5)));
      h.m = m4trs(h.at, h.q, h.s * 0.94);
      if (random() < dt * 14) FX.splash([h.at[0] + rnd(-0.6, 0.6), this.pos[1], h.at[2] + rnd(-0.6, 0.6)], 0.2, 3);
    }
    for (const g of this.heaps) if (g.fly) this.flies(g, dt);
  };
  P.flies = function (h, dt) {
    const F = h.fly, p = G.player;
    F.t += dt;
    const u = min(1, F.t / F.T), y = lerp(F.from[1], F.to[1], u) + (F.soft ? 0 : 5.2 * u * (1 - u));
    h.at = [lerp(F.from[0], F.to[0], u), y, lerp(F.from[2], F.to[2], u)];
    h.m = m4trs(h.at, qmul(qaxis(cos(this.way), 0, -sin(this.way), F.soft ? 0 : 5 * u * (1 - 0.2 * u)), F.q), h.s);
    if (!F.soft) this.ringed(F.to, 2);
    if (u < 1) return;
    h.fly = null;
    h.up = 0;
    h.moved = 1;
    h.p = F.to.slice();
    h.yaw = random() * TAU;
    h.m = m4trs([h.p[0], h.p[1] + 0.03, h.p[2]], qaxis(0, 1, 0, h.yaw), h.s);
    if (F.soft) Snd.play('ebbChains', { p: h.p, v: 0.7, top: 0.1 });
    else {
      this.boom(h.p, 2);
      G.shake(0.6);
      Snd.play('ebbSlam', { p: h.p, v: 1.1 });
      Snd.play('ebbChainEnd', { p: h.p, v: 0.8 });
      FX.sparks([h.p[0], h.p[1] + 0.4, h.p[2]], 18, [0, 1, 0], [2.4, 1.2, 0.5], 6);
      if (Creature.prototype.blast.call(this, h.p, 2, { dmg: 28, parry: false, kind: 'slam' }) === 'none' && !p.dead) Story.bark('ebb', 'miss', { foe: this });
    }
    h.solid = this.wall(h.p, 0.72);
  };
  // ───── what falls from his crown
  P.sheds = function () {
    const own = this.now === this.self, n = own ? 7 : 6, y = G.player.pos[1];
    this.wax.gust(0.8);
    Snd.play('ebbHeave', { p: this.core(), v: 0.8 });
    for (let i = 0; i < n; i++)
      G.after(i * 0.1, () => {
        if (this.dead) return;
        const q = this.lost > 0.7 ? this.known : G.player.pos, v = G.player.v, a = rnd(TAU), r = i % 3 ? rnd(1.3, 3.4) : 0, from = this.rig.attach(5, [rnd(-0.4, 0.4), 5.9, 0.3]);
        Gobs.throw(this, from, { at: [q[0] + sin(a) * r + v[0] * 0.5, y, q[2] + cos(a) * r + v[1] * 0.5], speed: 6.2, up: 0, r: 0.15, dmg: 8, c: [2.3, 0.95, 0.24], k: 1, scald: [2.6, 0.85] });
      });
  };
}
