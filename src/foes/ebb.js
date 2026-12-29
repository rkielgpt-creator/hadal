// ───────────────────────── Saint Ebb, the Hauled ─────────────────────────
// A wooden saint whom they let down through the roof every year, to look for the drowned, on chains that are a hand too short. In the first half of the
// fight nothing he does is his own: the chains haul him about over the floor and throw his hands, his crown, his knees and all of him at whoever is there,
// and he calls out which of them is coming. The hero's anchor breaks three of the chains, one after the other. What is left of them hauls him up out of
// reach, and there he finds that a hand is his. He tears himself loose, and in the second half he stands on his own feet, and wants a light to look by.
// ebb_body.js: what he hangs in and what hangs from him. ebb_hung.js and ebb_stand.js: his body in each half. ebb_moves.js: what is done, by them and by him.
class SaintEbb extends Foe {
  constructor(assets, row, o) {
    super({
      kindName: 'ebb',
      hp: 820,
      maxHp: 820,
      stanceMax: 150,
      r: 1,
      ripR: 2.5,
      coup: { by: 'ripoB', far: 1.25, near: 0.55, still: 1 },
      tall: 1.35, // and the camera stands back for it
      ...o,
    });
    const K = (this.rig = new Skel(assets.ebbBones));
    K.bind = K.b;
    this.row = row;
    this.row2 = R.takeRow(); // his boat's, and the chains'
    const act = (k, r) => ({ mesh: assets[k], skin: 1, row: r, em: 1.5, rim: 0.38 });
    this.acts = ['ebb_body', 'ebb_robe', 'ebb_sleeve', 'ebb_glass'].map(k => act(k, row));
    this.boat = act('ebb_boat', this.row2);
    this.boat.b0 = 20;
    this.skiff = { p: [0, 0, 0], q: Q(), t: -1 }; // where it is. t: seconds since he fell out of it
    this.lead = new EbbWeight(assets, row);
    this.haul = EBB.held.map((h, i) => new EbbChain(assets.ebb_chain, this.row2, EBB.slots + i * assets.ebbChainY.length, assets.ebbChainY));
    this.lines = this.haul.slice(0, 3).map(c => c.act); // the ones that can be cut
    this.acts.push(this.boat, this.lead.act, this.lead.chain, ...this.haul.map(c => c.act));
    this.stubs = [0, 1].map(() => ({ mesh: assets.ebb_cut, m: m4(), hide: true, p: null, w: null, q: Q(), d: EBB_DOWN }));
    this.acts.push(...this.stubs);
    this.heaps = [];
    this.heapMesh = assets.ebb_heap;
    this.wax = new EbbCandles(assets.ebbWicks);
    this.warm = 0; // 1: they burn as candles do
    this.puppet = new EbbHung(this);
    this.self = new EbbStand(this);
    this.now = this.puppet; // whose body it is
    this.cloth = new Hangings(K, [
      {
        chains: Array.from({ length: 10 }, (_, i) => 52 + i * 5),
        m: 5,
        ties: Array.from({ length: 10 }, (_, i) => [i, (i + 1) % 10]),
        g: 6.5,
        air: 3.2,
        flap: 0.35,
        rise: 0.2,
        hold: [9, 4, 2, 1.4],
        limbs: [
          [14, 15, 0.3],
          [15, 16, 0.25],
          [17, 18, 0.3],
          [18, 19, 0.25],
        ],
        over: true,
      },
      {
        chains: [102, 106, 110, 114, 118],
        ties: [
          [0, 1],
          [1, 2],
          [2, 3],
          [3, 4],
        ],
        out: Array.from({ length: 5 }, () => [0, 0, 1]),
        g: 5.5,
        air: 3,
        flap: 0.5,
        rise: 0.25,
        hold: [3, 1.2, 0.8],
      },
    ]);
    this.hub = [this.pos[0], this.pos[2]]; // where the chains come from, high over him
    this.vel = [0, 0];
    this.acc = [0, 0];
    this.yawv = 0;
    this.turned = this.yaw; // which way his body faces: the chains can twist him
    this.pull = 0; // how far through one pull of theirs he is
    this.high = 3.5; // how far up in the vault he waits
    this.cuts = 0;
    this.turn = 0;
    this.cool = 0;
    this.last = [];
    this.ev = {};
    this.clip = EBB_MOVES.sleep;
    this.ct = 0;
    this.set('sleep');
    this.pose(0);
  }
  dispose() {
    this.letGo();
    R.freeRow(this.row2);
    this.row2 = -1;
    for (const h of this.heaps) this.clearHeap(h);
  }
  lockP() {
    return this.rig.P[2];
  }
  headP() {
    return this.rig.P[5];
  }
  // the middle of him
  core() {
    const p = this.rig.P[2];
    return [p[0], max(this.pos[1] + 1.2, p[1]), p[2]];
  }
  // under the glass in his breast
  vital() {
    return this.rig.attach(3, [0, 4.42, 0.1]);
  }
  caps() {
    const p = this.rig.P;
    return [
      [p[16], p[14], 0.56, 'leg'],
      [p[19], p[17], 0.56, 'leg'],
      [p[1], p[3], 0.84, 'body'],
      [p[4], p[5], 0.48, 'head'],
      [p[8], p[9], 0.4, 'hand'],
      [p[12], p[13], 0.4, 'hand'],
    ];
  }
  play(m, w = 9) {
    this.clip = m;
    this.ct = 0;
    this.now.play(w);
  }
  // t seconds into what he is doing, once
  at(t, k, fn) {
    if (this.st < t || this.ev[k]) return;
    this.ev[k] = 1;
    fn();
  }
  // seconds since the start of a clip that is held at `stay` for as long as he is down
  bent(m) {
    if (this.dur < m.dur) return (this.st * m.dur) / this.dur;
    return max(this.state === 'spit' ? m.stay : min(this.st, m.stay), m.dur - (this.dur - this.st));
  }
  // ───── the fight
  // struck: he has been hit or hooked before he moved
  begin(struck) {
    if (this.state !== 'sleep') return;
    const K = this.rig,
      first = !struck && G.meet(this, {
        omen: () => vlerp(K.P[9], K.P[8], 0.2), near: 2.7, omenUp: -0.9, omenS: 1.9, high: 5.2, mid: () => vlerp(K.P[2], K.P[5], 0.3), riseS: 2.9, face: () => vadd(K.P[5], [0, 0.35, 0]), faceR: 1.45, faceUp: -0.2, faceS: 2.5, name: ['Saint Ebb', 'let down on his chains'],
        beats: [[0.3, () => Snd.play('ebbHaul', { p: this.core(), v: 0.6, r: 0.9 })]],
        stir: () => this.begin(true),
      });
    if (first) return;
    this.set('down', 2.35);
    this.play(EBB_MOVES.hang, 1.6);
    this.say('ebbWake');
    Snd.play('ebbHaul', { p: this.core(), v: 0.8 });
    G.bossBegin(this);
    Bus.emit('ebb', { foe: this, at: 'down' });
    UI.note({
      title: 'Break his chains',
      text: 'Throw your anchor at Saint Ebb. Each throw breaks a chain, and for a moment he can’t defend himself.',
      secs: 6,
      now: true,
      valid: () => G.bossF === this && !this.phase2 && !this.dead && !G.player.dead,
    });
  }
  onHook() {
    if (this.dead) return 'slip';
    this.begin(true);
    if (!this.phase2 && !this.cool && this.cuts < this.lines.length) this.cut(this.cuts);
    return 'go';
  }
  // one of the chains gives, and whatever it was holding up falls
  cut(i) {
    const p = this.haul[i].P[0].slice();
    this.snap(i);
    this.cuts++;
    this.cool = 1;
    Snd.play('bell', { p, r: 1.7, v: 0.6 });
    Snd.play('ebbChainCut', { p });
    if (this.cuts === this.lines.length) Snd.play('ebbChainEnd', { p }); // the last runs all the way down
    Bus.emit('ebb', { foe: this, at: 'cut' });
    this.parried();
  }
  snap(i) {
    const c = this.haul[i],
      l = i ? -1 : 1,
      a = this.yaw + (i < 2 ? l * 1.35 : this.state === 'turn' ? 2.7 : 0.25), // not where he will come down himself
      r = i === 2 ? 3.6 : 3.3,
      p = c.P[0].slice(),
      [x, z] = World.collide(this.pos[0] + sin(a) * r, this.pos[2] + cos(a) * r, 0.9),
      B = this.puppet;
    c.cut([x, World.height(x, z), z]);
    Snd.play('ebbChains', { p: [x, World.height(x, z) + 0.3, z], top: 2.7 });
    if (i < 2) {
      this.stubs[i].hide = false;
      this.stubs[i].p = null;
      B.arms[i].fresh = true;
      B.kick('tip', -l * 1.6, 2);
      B.kick('back', -l * 1.4, 2);
      B.kick('up', -2.2);
    } else {
      B.kick('head', 7);
      B.kick('tip', 1.4);
    }
    if (i < 2) {
      this.vel[0] -= cos(this.yaw) * l * 1.3;
      this.vel[1] += sin(this.yaw) * l * 1.3;
    }
    for (const h of this.haul) if (h !== c) h.shake = 1;
    this.wax.gust(0.35);
    FX.embers(p, 28, 2.3);
  }
  parried() {
    this.breakOpen(2.6);
  }
  // on his knees, and open to a finishing blow, for so long
  breakOpen(t) {
    if (this.dead || this.state === 'spit' || this.state === 'turn' || this.state === 'rise') return;
    this.open = t;
    this.stance = 0;
    this.path = null;
    this.letGo();
    this.set('stun', this.open);
    this.play(this.now === this.self ? EBB_DEEDS.buckle : EBB_MOVES.sag, 7);
    this.say('ebbStagger');
    G.stanceBroken(this);
  }
  hurt(d, poise, h) {
    if (this.dead || this.state === 'spit') return 'none';
    this.begin(true);
    // while they still have hold of him he does not end: he has something to find out first
    this.hp = max(this.phase2 && this.now === this.self ? 0 : this.maxHp * 0.3, this.hp - d * (this.open ? 1.45 : 1));
    this.hitT = 0.5;
    if (this.state !== 'turn' && this.state !== 'rise') this.stance += poise;
    this.rig.shove(h.p, h.dir, 0.65);
    this.jar(h.dir, clamp(0.7 + d * 0.03, 0.7, 2.4));
    FX.ichor(h.p, h.dir, 16, this.blood);
    if (!this.hp) this.die();
    else if (!this.open && this.stance >= this.stanceMax) this.parried();
    else if (G.time > (this.ouch || 0)) {
      this.ouch = G.time + rnd(0.5, 1.1); // it does not cry out at every blow
      this.say('ebbHurt');
    }
    return 'flesh';
  }
  // a blow goes through the whole of him, the way that it was struck, and on his chains he swings
  jar(d, k) {
    const s = sin(this.yaw),
      c = cos(this.yaw);
    this.now.jar(d[0] * s + d[2] * c, d[0] * c - d[2] * s, k);
    if (this.now === this.self) return;
    this.vel[0] += d[0] * k * 0.32;
    this.vel[1] += d[2] * k * 0.32;
    for (const h of this.haul) h.shake = max(h.shake, 0.12 * k);
  }
  onRiposte() {
    this.set('spit', 2.8);
    this.open = 0;
  }
  onStab() {
    this.say('ebbHurt');
    this.now.kick(this.now === this.self ? 'chs' : 'back', -2.6);
    this.now.kick('head', -7);
    for (const h of this.haul) h.shake = 0.8;
    FX.embers(this.core(), 30, 2.5);
  }
  onBurn(p, d) {
    this.path = null;
    this.letGo();
    if (this.state !== 'turn' && this.state !== 'rise') {
      this.set('stun', 1.4);
      this.play(this.now === this.self ? EBB_DEEDS.buckle : EBB_MOVES.sag, 7);
    }
    this.hurt(d, 0, { p: this.core(), dir: dirY(p.yaw) });
  }
  die() {
    this.dead = true;
    this.path = null;
    this.letGo();
    this.ev = {};
    if (this.now !== this.self) this.part(); // nobody dies in chains here, however it came about
    this.low = this.now === this.self && this.self.d('hip', 1) < -0.9; // on the floor already: he does not get up for it
    this.set('die');
    this.play(EBB_DEEDS.die, 6);
    Snd.play('ebbDie', { p: this.core(), keep: true });
    this.open = 0;
    if (this.shocks) for (const w of this.shocks) w.o.dmg = 0;
    G.onKill(this);
    Bus.emit('ebb', { foe: this, at: 'rest' });
  }
  // ───── what comes next. The first three are always the same, so that he can be learned; after that it depends on where you are, and on what they still have him by
  choose() {
    const n = this.turn++,
      c = this.cuts,
      d = this.dist(),
      a = abs(this.ang()),
      own = this.phase2;
    if (!own && n < 3 && !c) return ['left', 'right', 'both'][n];
    if (own && !this.asked) {
      this.asked = 1;
      return 'left';
    }
    const w = own
      ? {
          left: d > 0.8 ? 1.5 : 0.5,
          right: d > 2 ? 1.5 : 0.4,
          both: d < 4 ? 1 : 0.3,
          drop: d > 1 && d < 6 ? 1 : 0.3,
          sweep: d > 1.4 ? 1.3 : 0.3,
          stamp: d < 1.7 ? 2.6 : 0,
        }
      : {
          left: c < 1 ? 1.5 : 0,
          right: c < 2 ? 1.5 : 0,
          both: c < 1 ? (d < 5 ? 1 : 0.4) : 0,
          knees: d < 3.6 ? 1.6 : 0.5,
          bow: a < 0.5 && d < 4.6 ? 1.5 : 0.3,
          swing: d > 3 ? 1.5 : 0.6,
          spin: d > 1 && d < 6 ? 1.2 : 0.4,
        };
    // everything is seen once before any of it is seen twice
    for (const k in w) if (!this.last.includes(k)) w[k] *= 2.2;
    const lately = this.last.slice(-2);
    let sum = 0;
    for (const k in w) sum += lately.includes(k) ? (w[k] = 0) : w[k];
    let r = random() * sum;
    for (const k in w) if ((r -= w[k]) < 0) return k;
    return own ? 'left' : 'knees';
  }
  wind(name = this.choose()) {
    const own = this.now === this.self,
      m = (own ? EBB_DEEDS : EBB_MOVES)[name];
    this.move = name;
    this.last.push(name);
    if (this.last.length > 12) this.last.shift();
    this.ev = {};
    this.set('wind', m.hit);
    this.play(m);
    this.hitOn = -9;
    this.way = yawOf(this.pos, G.player.pos);
    this.path = null;
    this.radius = m.r || 0;
    this.from = [this.pos[0], this.pos[2]];
    this.aim();
    if (m.at) this.fly(m);
    else if (m.pass) this.back(m);
    else this.hub = this.from.slice();
    // while the chains move his hands he calls out which one is coming. Once they are his own he says what he wants of you
    Story.bark('ebb', own && name !== 'drop' ? 'free' : name, { foe: this });
    if (m.r) FX.column(this.mark, 0.23, 8, [0.68, 0.3, 0.08], this.dur);
    Snd.play('bell', { p: this.mark, r: m.at ? 1.3 : 0.65, v: 0.55 });
    this.say(m.at ? 'ebbReach' : 'ebbHeave');
    if (!own) {
      Snd.play('ebbTaut', { p: this.rig.P[3], v: 0.8 });
      for (const h of this.haul) h.shake = max(h.shake, 0.5);
    }
  }
  // the place it will land
  aim() {
    const m = this.clip,
      p = m.at ? G.player.pos : this.from.length ? [this.from[0], 0, this.from[1]] : this.pos,
      far = (m.ahead || 0) + (m.root ? m.along(m.root, m.hit) : 0),
      x = p[0] + sin(this.way) * far,
      z = p[2] + cos(this.way) * far;
    this.mark = [x, World.height(x, z), z];
  }
  // he has to be at such a place when his hand comes down that it comes down on the mark
  fly(m) {
    const [far, side] = m.at,
      s = sin(this.way),
      c = cos(this.way),
      M = this.mark,
      to = World.collide(M[0] - s * far - c * side, M[2] - c * far + s * side, this.r);
    this.path = { from: this.from, to, t0: m.fly, t1: m.hit, back: this.now === this.self ? 0 : 0.5 };
  }
  // hauled away from you, as far as there is floor
  back(m) {
    const [x, z] = this.from,
      away = min(this.room(x, z, this.way + PI, 0.6), 6);
    this.path = { from: this.from, to: [x - sin(this.way) * away, z - cos(this.way) * away], t0: 0.1, t1: 1.5, back: 0 };
  }
  // how far the floor goes, that way
  room(x, z, a, r) {
    let d = 0;
    for (let e = 0.5; e <= 15; e += 0.5) {
      const X = x + sin(a) * e,
        Z = z + cos(a) * e,
        [u, v] = World.collide(X, Z, this.r + r);
      if (hyp(u - X, v - Z) > 0.05) break;
      d = e;
    }
    return d;
  }
  strike() {
    const m = this.clip;
    this.path = null;
    if (m.pass || m.turn || m.last) {
      this.set('strike', m.pass || m.turn || m.last);
      this.say('ebbHeave');
      this.footWas = null;
      this.spray = 0;
      if (m.pass) {
        // from here through where you stood, and as far beyond it
        const a = [this.pos[0], this.pos[2]],
          d = this.room(a[0], a[1], this.way, 0.4),
          b = [a[0] + sin(this.way) * d, a[1] + cos(this.way) * d];
        this.arc = [a, b];
        this.hub = [lerp(a[0], b[0], 0.86), lerp(a[1], b[1], 0.86)];
        Snd.play('ebbSway', { p: this.pos, of: this.pos, top: m.pass * 0.5 });
      } else if (m.last) Snd.play('ebbSwing', { p: this.lead.foot(), top: m.last * 0.5, of: this.pos });
      return;
    }
    this.set('recover', m.dur - m.hit);
    this.land(this.move, this.mark);
  }
  // it has come down
  land(k, p) {
    const B = Creature.prototype,
      own = this.now === this.self,
      hand = k === 'left' || k === 'right',
      at = d => [this.pos[0] + sin(this.way) * d, p[1], this.pos[2] + cos(this.way) * d];
    G.shake(own && k === 'left' ? 0.12 : hand ? 0.32 : k === 'stamp' ? 0.4 : 0.55);
    for (const h of this.haul) h.shake = 1;
    this.wax.gust(k === 'bow' || k === 'drop' ? 0.9 : hand ? 0.2 : 0.45);
    if (own && k === 'left') {
      // he closes his hand on whoever is there. It is not a blow
      FX.splash(p, 0.6, 16);
      Snd.play('ebbSlam', { p, v: 0.45, r: 1.2 });
      const r = B.blast.call(this, p, this.radius, { dmg: 12, parry: true });
      if (r === 'hit' && !G.player.dead) this.seize();
      else if (r === 'none' || r === 'dodge') Story.bark('ebb', 'miss', { foe: this });
    } else if (hand) {
      this.boom(p, this.radius);
      if (k === 'left' || own) Snd.play('ebbSlam', { p });
      const r = B.blast.call(this, p, this.radius, { dmg: 24, parry: true });
      if (own && (r === 'none' || r === 'dodge')) Story.bark('ebb', 'miss', { foe: this });
    } else if (k === 'both') {
      // it leaves a safe eye, at his feet
      for (const h of [this.rig.P[9], own ? this.rig.P[13] : this.lead.foot()]) FX.splash([h[0], p[1], h[2]], 0.8, 20);
      this.boom(p, 3.3);
      Snd.play('ebbSlam', { p });
      Snd.play('waterCrown', { p });
      B.shock.call(this, p, { max: 16, speed: 6, dmg: 18 });
      this.shocks[this.shocks.length - 1].r = 3.3;
    } else if (k === 'knees') {
      this.boom(p, 2.7);
      Snd.play('ebbKnees', { p });
      Snd.play('waterCrown', { p });
      if (B.blast.call(this, p, this.radius, { dmg: 28, parry: false, kind: 'slam' }) !== 'hit')
        B.shock.call(this, p, { max: 7.5, speed: 7, dmg: 14 });
    } else if (k === 'drop') {
      this.boom(p, this.radius);
      Snd.play('ebbSlam', { p, v: 1.2 });
      Snd.play('ebbCrown', { p, v: 0.7 });
      Snd.play('waterCrown', { p });
      B.blast.call(this, p, this.radius, { dmg: 32, parry: false, kind: 'slam' });
      B.shock.call(this, p, { max: 16, speed: 8, dmg: 18 });
    } else if (k === 'stamp') {
      this.boom(p, this.radius);
      Snd.play('ebbStep', { p, v: 1.2 });
      Snd.play('ebbSlam', { p, v: 0.8, r: 0.9 });
      if (B.blast.call(this, p, this.radius, { dmg: 24, parry: false, kind: 'slam' }) !== 'hit')
        B.shock.call(this, p, { max: 5.5, speed: 7, dmg: 12 });
    } else if (k === 'bow') {
      const [a, b, w] = this.clip.strip,
        q = G.player,
        x = q.pos[0] - this.pos[0],
        z = q.pos[2] - this.pos[2],
        on = x * sin(this.way) + z * cos(this.way),
        over = abs(x * cos(this.way) - z * sin(this.way));
      this.boom(at(3.9), 1.6);
      for (const d of [1.6, 5.1]) FX.splash(at(d), 0.7, 16);
      Snd.play('ebbCrown', { p: at(3.9) });
      Snd.play('waterCrown', { p: at(3.9) });
      FX.embers(this.rig.P[21], 30, 2.6);
      if (on > a - 0.6 && on < b + q.r && over < w + q.r && abs(q.pos[1] - this.pos[1]) < 2.4)
        q.takeHit({ dmg: 32, kind: 'slam', foe: this, parry: false, from: this.pos });
    }
  }
  boom(p, r) {
    FX.splash(p, 0.8, 28);
    FX.column(p, r * 0.6, 4, [0.4, 0.65, 0.68], 0.44);
    Snd.play('bell', { p, r: 0.65, v: 0.7 });
  }
  // what is dangerous for as long as it moves: all of him as he goes by, or the weight as it comes round
  sweep() {
    const m = this.clip,
      q = G.player,
      L = this.lead,
      hit = (dmg, from) => {
        const r = q.takeHit({ dmg, kind: 'slam', foe: this, parry: false, from });
        if (r === 'hit' || r === 'dodge') this.hitOn = this.st;
      };
    if (m.pass) {
      // the water on the floor gets up after him
      if (this.st > this.spray) {
        this.spray = this.st + 0.055;
        const v = hyp(this.vel[0], this.vel[1]);
        if (v > 4) FX.splash([this.pos[0] + rnd(-0.5, 0.5), World.height(this.pos[0], this.pos[2]), this.pos[2] + rnd(-0.5, 0.5)], 0.3 + v * 0.03, 9);
      }
      if (this.hitOn < 0 && dist2(this.pos, q.pos) < m.wide + q.r && abs(q.pos[1] - this.pos[1]) < 2.6)
        hit(28, [this.pos[0] - this.vel[0], 0, this.pos[2] - this.vel[1]]);
      return;
    }
    // the weight, and what there is of its chain near the floor
    const a = L.p[5].slice(),
      b = L.foot().slice(),
      was = this.footWas;
    if (was && this.st > (m.turn ? 0.2 : 0)) {
      if (this.st - this.hitOn > 0.5 && G.sweep(was[0], was[1], a, b, q.caps(), 0.42)) hit(m.turn ? 22 : 26, this.pos);
      Break.sweep(was[0], was[1], a, b, 0.42, { by: this, hard: BREAK.foe[0] * 1.5, wide: BREAK.foe[1] });
    }
    this.footWas = [a, b];
  }
  // ───── he has you, and holds you up to see by
  seize() {
    const p = G.player,
      m = EBB_DEEDS.lamp;
    this.ev = {};
    if (
      !p.hold({
        at: () => vadd(this.rig.attach(9, EBB.hands[0].fist), [0, 0.15, 0]),
        yaw: () => this.yaw + PI,
        dur: m.free,
        need: 10,
        onFree: () => {
          this.has = false;
          if (this.state === 'lamp') this.st = max(this.st, m.free);
        },
      })
    )
      return;
    this.has = true;
    this.set('lamp', m.dur);
    this.play(m, 16);
    this.beside();
    Bus.emit('ebb', { foe: this, at: 'lamp' });
  }
  // the camera steps out to where both of them can be seen, for as long as he has you
  beside() {
    const c = G.lastCam,
      K = this.rig,
      side = a => this.room(this.pos[0], this.pos[2], this.yaw + a, 0),
      a = this.yaw + (side(1.2) > side(-1.2) ? 1.2 : -1.2);
    if (!c || G.cine || G.cut) return;
    G.cine = {
      t: 0,
      d: EBB_DEEDS.lamp.free,
      out: 0.55,
      f: (t, q) => {
        if (!this.has) q.d = min(q.d, t + 0.55);
        const k = smooth(0, 0.55, t),
          at = vlerp(K.P[5], G.player.rig.P[1], 0.5),
          [x, z] = World.collide(at[0] + sin(a) * 6.4, at[2] + cos(a) * 6.4, 0.4);
        return { p: vlerp(c.pos, [x, max(at[1] * 0.75, World.height(x, z) + 1), z], k), l: vlerp(c.look, at, k), f: lerp(1, 0.78, k) };
      },
    };
  }
  letGo() {
    if (!this.has) return;
    this.has = false;
    if (G.player.held) G.player.release();
  }
  // ───── the turn. What is left of the chains hauls him up, and stops, and the next thing to move is his hand
  hoist() {
    this.phase2 = true;
    this.stance = 0;
    this.ev = {};
    this.path = null;
    this.hub = [this.pos[0], this.pos[2]];
    const [x, z] = World.collide(this.hub[0] + sin(this.yaw) * 1.3, this.hub[1] + cos(this.yaw) * 1.3, this.r);
    this.mark = [x, World.height(x, z), z]; // he will throw himself out of the boat, and come down here
    this.set('turn', EBB_MOVES.turn.free);
    this.play(EBB_MOVES.turn, 6);
    Snd.play('ebbHoist', { p: this.rig.P[3].slice(), top: 1.15 });
    this.say('ebbHeave');
    for (const h of this.haul) h.shake = 1;
    Bus.emit('ebb', { foe: this, at: 'up' });
  }
  turning(dt) {
    const m = EBB_MOVES.turn;
    this.ct = min(this.st, m.free);
    for (let i = 0; i < 3; i++)
      if (this.haul[i].gone < 0)
        this.at(0.3 + 0.22 * i, 'snap' + i, () => {
          Snd.play('ebbChainCut', { p: this.haul[i].P[0].slice() });
          this.snap(i);
          this.cuts = max(this.cuts, i + 1);
        });
    this.at(1.16, 'stop', () => {
      for (const h of this.haul) h.shake = 1;
      this.wax.gust(0.8);
      G.shake(0.2);
      Snd.play('ebbTaut', { p: this.rig.P[3].slice(), v: 1.1 });
    });
    this.at(2.12, 'close', () => this.close());
    this.at(m.wake, 'wake', () => {
      G.bossPhase(this);
      Bus.emit('ebb', { foe: this, at: 'wakes' });
      Snd.play('ebbCreak', { p: this.rig.P[9] });
    });
    this.at(m.tear, 'tear', () => Snd.play('ebbTear', { p: this.core() }));
    if (this.st > 2.6) this.ringed(this.mark, 2.2, smooth(2.6, 3.1, this.st));
    if (this.st >= m.free) this.freed();
  }
  // the camera goes in, to see what it is that he sees, and is back in time
  close() {
    const c = G.lastCam,
      P = this.rig.P,
      a = yawOf(this.pos, G.player.pos) + 0.35;
    if (!c || G.cine || G.cut || G.player.dead) return;
    const [x, z] = World.collide(this.pos[0] + sin(a) * 6.5, this.pos[2] + cos(a) * 6.5, 0.5),
      eye = [x, World.height(x, z) + 3, z];
    G.cine = {
      t: 0,
      d: 1.85,
      out: 0.5,
      f: t => {
        const k = smooth(0, 0.7, t);
        return { p: vlerp(c.pos, eye, k), l: vlerp(c.look, vlerp(P[5], P[9], 0.3), k), f: lerp(1, 0.56, k) };
      },
    };
  }
  // from here on it is his own body, and what still held him goes up without him
  part() {
    for (let i = 0; i < 3; i++) if (this.haul[i].gone < 0) this.snap(i);
    this.cuts = 3;
    this.phase2 = true;
    this.now = this.self;
    this.self.begin(this.yaw);
    this.skiff.t = 0;
  }
  // with a crack he is out of the boat
  freed() {
    this.part();
    this.ev = {};
    this.set('rise', EBB_DEEDS.loose.dur);
    this.clip = EBB_DEEDS.loose;
    this.ct = 0;
    this.path = { from: [this.pos[0], this.pos[2]], to: [this.mark[0], this.mark[2]], t0: -0.1, t1: EBB_DEEDS.loose.land, back: 0 };
    this.way = this.yaw;
    for (const h of this.haul) h.shake = 1;
    FX.embers(this.core(), 40, 2.6);
    Debris.throwChips(this.core(), [0, 0.6, 0.2], 'wood', 14);
    G.shake(0.6);
    Snd.play('ebbBoat', { p: this.boatAt([0, 4.2, -0.6]), keep: true });
    this.say('ebbHurt');
  }
  rising() {
    const m = EBB_DEEDS.loose,
      p = this.pos;
    this.ct = this.st;
    if (this.st < m.land) this.ringed(this.mark, 2.2, 1);
    this.at(m.land, 'land', () => {
      this.path = null;
      this.boom(p, 2.2);
      G.shake(0.7);
      this.wax.gust(1);
      Snd.play('ebbKnees', { p: p.slice() });
      Snd.play('waterCrown', { p: p.slice() });
      if (Creature.prototype.blast.call(this, p, 2.2, { dmg: 22, parry: false, kind: 'slam' }) !== 'hit')
        Creature.prototype.shock.call(this, p, { max: 6, speed: 6, dmg: 0 });
    });
    this.at(m.first, 'first', () => Snd.play('ebbStand', { p: p.slice() }));
    this.at(m.roar, 'roar', () => {
      this.say('ebbNotice');
      G.shake(0.25);
    });
  }
  update(dt) {
    this.tickCommon(dt);
    this.cool = max(0, this.cool - dt);
    if (this.shocks && this.shocks.length) Creature.prototype.ripple.call(this, dt);
    if (this.dead) this.dying(dt);
    else if (!G.player.dead && !G.cut) this.act(dt);
    if (!this.dead) this.sounds(dt);
    this.pose(dt);
  }
  act(dt) {
    const S = this.state,
      m = this.clip,
      own = this.now === this.self,
      to = yawOf(this.pos, G.player.pos);
    if (S === 'sleep') {
      if (this.dist() < 12.5 && !G.cut) this.begin();
    } else if (S === 'down') {
      this.steer(to, 1.6, 0.42, dt);
      if (this.st >= this.dur) this.rest(0.9);
    } else if (S === 'walk') {
      if (!this.phase2 && (this.cuts === 3 || this.hp <= this.maxHp / 2)) this.hoist();
      else {
        this.steer(to, own ? 2.4 : 3, own ? 0.95 : 0.42, dt);
        if (own) this.stroll(dt);
        else this.drag(dt);
        if (this.st >= this.dur && this.dist() < 7 && abs(this.ang()) < 1.1) this.wind();
      }
    } else if (S === 'wind') {
      this.ct = this.st;
      if ((m.pass && this.st < 1.25) || (own && !m.at && this.st < m.hit * 0.45)) {
        this.way = to; // so long does he still turn after you
        if (own) this.aim();
      }
      if (!m.turn) this.steer(this.way, 7, 0.85, dt);
      this.warn();
      if (this.st >= this.dur) this.strike();
    } else if (S === 'strike') {
      this.ct = m.hit + this.st;
      this.sweep();
      if (this.st >= this.dur) this.set('recover', m.dur - m.hit - this.dur);
    } else if (S === 'recover') {
      this.ct = m.dur - max(0, this.dur - this.st);
      if (this.st >= this.dur) this.rest(own ? 0.6 : 0.8);
    } else if (S === 'stun' || S === 'spit') {
      this.ct = this.bent(m);
      if (this.st >= this.dur) this.rest(0.8);
    } else if (S === 'lamp') this.lighting();
    else if (S === 'turn') this.turning(dt);
    else if (S === 'rise') {
      this.rising();
      if (this.st >= this.dur) this.rest(0.1);
    }
    this.shift(dt);
  }
  rest(s) {
    this.set('walk', s);
    this.play(this.now === this.self ? EBB_DEEDS.stand : EBB_MOVES.hang, 5);
  }
  // low over the floor with you, from one side to the other
  lighting() {
    this.ct = this.st;
    const p = G.player;
    if (this.has)
      for (const [i, t] of [1, 1.9, 2.8].entries())
        this.at(t, 'grip' + i, () => {
          p.takeHit({ dmg: 5, kind: 'light', foe: this, parry: false, from: this.rig.P[5] });
          this.say(i === 1 ? 'ebbIdle' : 'ebbCreak');
        });
    this.at(1.05, 'glad', () => this.say('ebbReach'));
    if (this.st >= this.dur) this.rest(0.9);
  }
  dying(dt) {
    if (this.rests) return void (this.ct = this.st); // he lies on the bottom of the sea, and stays there (story/scene_ends.js)
    this.ct = this.low && this.st < 0.72 ? lerp(0.62, 0.72, this.st / 0.72) : this.st;
    const p = this.pos,
      s = sin(this.yaw),
      c = cos(this.yaw),
      at = d => [p[0] + s * d, p[1], p[2] + c * d];
    this.gone = this.st > 5;
    this.wax.k = 1 - smooth(0.9, 2.3, this.st);
    // he does not fall on whoever stands in front of him
    if (this.st < 0.72) {
      const a = this.ang();
      this.way = this.yaw + (abs(a) < 0.8 && this.dist() < 6 ? (a > 0 ? a - 0.8 : a + 0.8) : 0);
    } else if (this.st < 2.3) this.steer(this.way, 2.6, 1, dt);
    // on his knees, and later on his face. The second is heard coming
    this.at(0.72, 'knees', () => {
      FX.splash(at(0.2), 0.8, 24);
      Snd.play('ebbSlam', { p: at(0.2), keep: true });
      G.shake(0.28);
    });
    this.at(0.92, 'weight', () => Snd.play('ebbSlam', { p: this.lead.foot().slice(), v: 0.5, r: 1.15, keep: true }));
    this.at(1.36, 'falls', () => Snd.play('ebbFall', { p: at(3), keep: true, top: 2.4 - this.st }));
    this.at(2.42, 'down', () => {
      FX.splash(at(3), 1.1, 34);
      G.shake(0.42);
      this.now.kick('chs', 2);
    });
  }
  // hauled along the floor in pulls: the chains go ahead, and he comes after
  drag(dt) {
    const T = 1.42,
      far = this.dist() > 2,
      a = yawOf(this.pos, G.player.pos);
    if (this.pull > 0 || far) {
      if (!this.pull) {
        Snd.play('ebbHaul', { p: this.pos, of: this.pos, v: 0.9 });
        for (const h of this.haul) h.shake = max(h.shake, 0.55);
        this.now.kick('up', 0.5);
      }
      this.pull += dt / T;
      const u = this.pull,
        v = u < 0.46 && far ? 7.4 * pow(sin((PI * u) / 0.46), 2) : 0;
      this.hub[0] += sin(a) * v * dt;
      this.hub[1] += cos(a) * v * dt;
      if (u >= 1) this.pull = 0;
    }
    // they do not get further ahead of him than a stride
    const x = this.hub[0] - this.pos[0],
      z = this.hub[1] - this.pos[2],
      l = hyp(x, z);
    if (l > 2.6) this.hub = [this.pos[0] + (x / l) * 2.6, this.pos[2] + (z / l) * 2.6];
  }
  // on his own feet
  stroll(dt) {
    const B = this.self,
      v = this.dist() > 2 ? lerp(2.4, 3.3, B.sure) * max(0, cos(this.ang())) * (1 + 0.5 * (1 - B.sure) * B.lurch) : 0;
    this.vel[0] = damp(this.vel[0], sin(this.yaw) * v, 3, dt);
    this.vel[1] = damp(this.vel[1], cos(this.yaw) * v, 3, dt);
  }
  // turned from above, he comes round late, goes past, and comes back. w: how quickly, z: how evenly
  steer(yaw, w, z, dt) {
    const n = max(1, Math.ceil(dt / 0.01)),
      h = dt / n;
    for (let i = 0; i < n; i++) {
      this.yawv += (wrapA(yaw - this.yaw) * w * w - 2 * z * w * this.yawv) * h;
      this.yaw = wrapA(this.yaw + this.yawv * h);
    }
  }
  // where he gets to in this frame
  shift(dt) {
    if (dt <= 0) return;
    const P = this.pos,
      own = this.now === this.self,
      x0 = P[0],
      z0 = P[2],
      g = this.path,
      S = this.state,
      m = this.clip;
    let x = x0,
      z = z0;
    if (g) {
      const u = sat((this.st - g.t0) / (g.t1 - g.t0)),
        pre = g.back * smooth(0, g.t0, this.st) * (1 - smooth(0, 0.5, u)),
        e = own ? smooth(0, 1, u) : lerp(u * u, u * u * (3 - 2 * u), 0.6); // on his chains he is still moving when it lands
      x = lerp(g.from[0], g.to[0], e) - sin(this.way) * pre;
      z = lerp(g.from[1], g.to[1], e) - cos(this.way) * pre;
      this.hub = u >= 1 ? g.to.slice() : [lerp(x, g.to[0], 0.5 * u), lerp(z, g.to[1], 0.5 * u)];
    } else if (S === 'strike' && m.pass) {
      const e = (1 - cos(PI * sat(this.st / m.pass))) / 2,
        [a, b] = this.arc;
      x = lerp(a[0], b[0], e);
      z = lerp(a[1], b[1], e);
    } else if (own) {
      if (m.root && (S === 'wind' || S === 'recover')) {
        // the move itself takes him along
        const d = (m.along(m.root, this.ct) - m.along(m.root, this.ct - dt)) / dt;
        this.vel[0] = sin(this.way) * d;
        this.vel[1] = cos(this.way) * d;
      } else if (S !== 'walk') {
        const k = exp(-6 * dt);
        this.vel[0] *= k;
        this.vel[1] *= k;
      }
      x += this.vel[0] * dt;
      z += this.vel[1] * dt;
    } else {
      // he hangs from there, and swings after it
      const w = 2.35,
        n = max(1, Math.ceil(dt / 0.012)),
        h = dt / n;
      if (S === 'strike' && m.turn && this.dist() > 2.6) {
        const a = yawOf(P, G.player.pos);
        this.hub[0] += sin(a) * 1.7 * dt;
        this.hub[1] += cos(a) * 1.7 * dt;
      }
      for (let i = 0; i < n; i++) {
        this.vel[0] += (w * w * (this.hub[0] - x) - 0.62 * w * this.vel[0]) * h;
        this.vel[1] += (w * w * (this.hub[1] - z) - 0.62 * w * this.vel[1]) * h;
        x += this.vel[0] * h;
        z += this.vel[1] * h;
      }
    }
    // on his chains he goes over the heaps of them that have come down. Everybody else goes round
    if (!own) for (const h of this.heaps) if (h.solid) h.solid[0] += 1e5;
    [x, z] = World.collide(x, z, this.r, this.zMin, this.zMax);
    if (!own) for (const h of this.heaps) if (h.solid) h.solid[0] -= 1e5;
    const k = 1 / dt,
      vx = clamp((x - x0) * k, -18, 18),
      vz = clamp((z - z0) * k, -18, 18),
      e = 1 - exp(-14 * dt);
    this.acc[0] += ((vx - this.v[0]) * k - this.acc[0]) * e;
    this.acc[1] += ((vz - this.v[1]) * k - this.acc[1]) * e;
    this.v[0] = this.vel[0] = vx;
    this.v[1] = this.vel[1] = vz;
    P[0] = x;
    P[2] = z;
    P[1] = damp(P[1], World.height(x, z), 10, dt);
  }
  glow(x, z, k = 1) {
    FX.glows.push({ p: [x, World.height(x, z) + 0.15, z], s: 0.24, c: [1.4 * k, 0.46 * k, 0.14 * k] });
  }
  ringed(p, r, k = 1) {
    const n = 14 + 3 * r;
    for (let i = 0; i < n; i++) {
      const a = (i * TAU) / n + G.time;
      this.glow(p[0] + r * cos(a), p[2] + r * sin(a), k);
    }
  }
  // the floor shows where it will come down
  warn() {
    const m = this.clip,
      s = sin(this.way),
      c = cos(this.way),
      P = this.pos,
      left = this.dur - this.st;
    if (m.r) this.ringed(this.mark, this.radius);
    else if (m.turn) this.ringed(P, 5, smooth(0.2, 0.8, this.st));
    else if (m.round) {
      // the weight will go round here, that way
      const [a, b] = m.round;
      for (let i = 0; i < 22; i++) {
        const u = ((i + this.st * 6) % 22) / 22,
          e = this.way + lerp(a, b, u);
        this.glow(P[0] + m.wide * sin(e), P[2] + m.wide * cos(e), smooth(0.1, 0.5, this.st) * (0.45 + 0.55 * u));
      }
    } else {
      // both edges of the strip he will come down along, or go along
      const [a, b, w] = m.strip || [2, 15, m.wide],
        k = smooth(m.strip ? 0 : 0.7, m.strip ? 0.3 : 1.2, this.st),
        n = m.strip ? 9 : 14;
      for (let i = 0; i < n && k > 0.02; i++)
        for (const e of [w, -w]) {
          const d = lerp(a, b, ((i + this.st * 1.2) % n) / n);
          this.glow(P[0] + s * d + c * e, P[2] + c * d - s * e, k);
        }
    }
    // its sound sets out before it does, so that it is loudest as it lands
    if (left < 0.6 && (m.r || m.strip))
      this.at(0, 'swung', () =>
        Snd.play('ebbSwing', { p: this.rig.P[this.move === 'left' ? 9 : this.move === 'right' ? 13 : 3], top: left - 0.06, of: this.pos }),
      );
    if (m === EBB_MOVES.knees || m.pass) this.at(0.08, 'up', () => Snd.play('ebbHoist', { p: this.rig.P[3], of: this.pos, top: 1.15 }));
    if (m.turn) this.at(0.3, 'up', () => Snd.play('ebbTwist', { p: this.rig.P[3], of: this.pos, top: 1.4 }));
  }
  // its own voice, out of the mask
  say(n, o) {
    Snd.play(n, { p: this.rig.P[5], ...o });
  }
  // a foot of his comes down
  tread(i, p, k) {
    if (this.dead) return;
    Snd.play('ebbStep', { p: p.p.slice(), v: 0.5 + 0.5 * k });
    FX.splash([p.p[0], p.p[1], p.p[2]], 0.3 + 0.35 * k, 6 + 10 * k);
    if (k > 0.8 && this.dist() < 9) G.shake(0.07 * k);
    this.self.kick('chs', 0.55 * k);
    this.self.kick('head', 0.9 * k);
    this.self.kick('hip', -0.9 * k, 1);
  }
  // what tons of it make in passing
  sounds(dt) {
    // brought to his knees: not yet the end of him, but the floor feels it
    if (this.state !== 'stun') this.knelt = false;
    else if (!this.knelt && this.st > 0.5) {
      this.knelt = true;
      FX.splash(this.pos, 0.7, 18);
      G.shake(0.14);
      Snd.play('ebbSlam', { p: this.pos, v: 0.6, r: 1.12 });
    }
    if (this.state === 'strike' && this.clip.turn) {
      const n = floor(this.puppet.round);
      if (n !== this.round) {
        this.round = n;
        Snd.play('ebbWhirl', { p: this.lead.foot().slice(), of: this.pos });
      }
    }
    if ((this.quiet = (this.quiet === undefined ? 2 : this.quiet) - dt) > 0) return;
    const asleep = this.state === 'sleep';
    this.quiet = asleep ? rnd(3, 6.5) : rnd(1.6, 3.6);
    const l = ['ebbCreak', 'ebbCandle'];
    if (this.cuts < 3) l.push('ebbChain');
    if (!asleep && this.state === 'walk') l.push('ebbIdle', 'ebbIdle');
    this.say(pick(l), { v: asleep ? 0.5 : 0.8 });
  }
  // ───── how he looks: his body first, and then everything that hangs from it
  pose(dt) {
    const K = this.rig,
      t = G.time,
      fl = World.height(this.pos[0], this.pos[2]);
    this.now.pose(dt);
    if (this.skiff.t >= 0) this.adrift(dt);
    R.setBone(this.row2, 20, this.skiff.q, this.skiff.p, K.b[20]);
    this.chains(dt, fl);
    this.stub(dt, fl);
    this.weight(dt, fl);
    const falls = this.state === 'rise' && this.st < 1;
    this.cloth.step(dt, t, { floor: fl, hold: falls ? 0.35 : 1, loose: this.rests ? 1 : this.dead ? smooth(1.6, 2.4, this.st) : 0 });
    K.upload(this.row);
    this.lead.draw();
    const F = this.flashV();
    for (const a of this.acts) {
      a.flash = F;
      if (!this.dead) continue;
      const k = this.whole ? 0 : smooth(2.3, 5, this.st);
      a.dis = [k, 1.3, 0, 0];
      if (k > 0.6) a.noShadow = true; // there is nothing left to throw it
    }
    this.warm = damp(this.warm, this.phase2 && this.state !== 'turn' ? 1 : 0, 1.6, dt);
    if (this.wax.k > 0) this.wax.step(dt, K, t, vlerp([0.3, 1.3, 1.1], [1.8, 0.54, 0.22], this.warm));
    // behind his face, low, something has never gone out
    const ajar = this.now.face * (this.dead ? 1 - smooth(2, 3, this.st) : 1);
    if (ajar > 0.03) FX.glows.push({ p: K.attach(5, [0, 5.84, -0.24]), s: 0.36, c: vmul([1.7, 0.56, 0.16], ajar * (0.8 + 0.2 * drift(t * 3))) });
  }
  boatAt(p) {
    return vadd(this.skiff.p, qrot(this.skiff.q, vsub(p, this.rig.b[20])));
  }
  // the boat without him: they were pulling, and there is nothing in it
  adrift(dt) {
    const B = this.skiff;
    if (this.boat.hide) return;
    if (!B.t) {
      // he has kicked it away behind him, the lower end first, and it swings there on its chains
      B.nod = { x: 0, v: 2.2 };
      B.tilt = { x: 0, v: 0.5 };
      B.back = { x: 0, v: 5.2 };
      B.up = 0;
      B.q0 = B.q;
      B.p0 = B.p.slice();
      B.way = this.yaw;
    }
    B.t += dt;
    B.up = min(15, B.up + (B.t < 0.4 ? 2.5 : 8) * dt);
    B.p0[1] += B.up * dt;
    const b = spring(B.back, 0, 1.5, 0.2, dt);
    B.q = qmul(B.q0, qeuler(spring(B.nod, 0.1, 2.3, 0.14, dt), 0, spring(B.tilt, 0, 2.2, 0.12, dt)));
    B.p = [B.p0[0] - sin(B.way) * b, B.p0[1], B.p0[2] - cos(B.way) * b];
    if (B.p0[1] > this.pos[1] + 34) {
      this.boat.hide = true;
      for (const h of this.haul.slice(3)) h.act.hide = true;
    }
  }
  chains(dt, fl) {
    const K = this.rig,
      yaw = this.turned,
      s = sin(yaw),
      c = cos(yaw),
      top = fl + 47,
      free = this.skiff.t >= 0;
    this.haul.forEach((h, i) => {
      if (h.act.hide) return;
      if (h.own) return void h.own(dt, h, fl);
      if (h.gone >= 0) {
        this.pour(h, dt);
        return;
      }
      const [b, p] = EBB.held[i],
        sd = i === 0 ? 1 : i === 1 ? -1 : 0,
        stern = i === 4,
        // each of them comes straight down out of the roof over what it holds
        x = p[0] * 0.8,
        z = stern ? -1.46 : p[2],
        H = free ? [this.skiff.p0[0], this.skiff.p0[2]] : this.hub,
        T = [H[0] + c * x + s * z, free ? this.skiff.p[1] + 47 : top, H[1] - s * x + c * z],
        side = sd ? [c * sd, 0, -s * sd] : [stern ? -s : s, 0, stern ? -c : c];
      h.slack = free || this.now === this.self ? 0 : max(0, this.puppet.d('slack', i));
      h.lay(dt, stern ? this.strop(T) : [i > 2 ? this.boatAt(p) : K.attach(b, p)], T, side, fl);
    });
  }
  // round the keel of the boat and up behind it, as far as it has to
  strop(T) {
    const l = EBB.keel.map(([y, z]) => this.boatAt([0, y, z])),
      out = qrot(this.skiff.q, [0, 0, -1]),
      way = [l[0]];
    for (let i = 0; i + 1 < l.length; i++) {
      // the straight line from here to the roof runs through the hull as long as the next piece of keel lies outside it
      const a = way[way.length - 1],
        u = vnorm(vsub(T, a)),
        e = vsub(l[i + 1], a);
      if (vdot(vmad(e, u, -vdot(e, u)), out) < 0.02 || vdot(e, u) < 0) break;
      way.push(l[i + 1]);
    }
    return way;
  }
  weight(dt, fl) {
    const P = this.rig.P,
      L = this.lead,
      H = this.rig.attach(13, EBB.rope),
      S = this.state,
      // while he is down it hangs still
      [aim, k] =
        S === 'wind' || S === 'strike' || S === 'recover'
          ? this.hurl(H, fl)
          : S === 'stun' || S === 'spit'
            ? [[H[0], H[1] - 2.9, H[2]], 0.3]
            : [null, 0];
    L.step(dt, H, fl, k, aim, [
      [P[14], P[15], 0.3],
      [P[15], P[16], 0.2],
      [P[17], P[18], 0.3],
      [P[18], P[19], 0.2],
      [P[1], P[3], 0.62],
    ]);
    const f = L.foot();
    if (L.struck > 3 && dt > 0) {
      const v = clamp(L.struck / 11, 0.2, 1);
      FX.splash([f[0], fl, f[2]], 0.35 + 0.4 * v, 6 + 14 * v);
      if (v > 0.35 && G.time > (this.clank || 0)) {
        this.clank = G.time + 0.3;
        Snd.play('ebbSlam', { p: f.slice(), v: 0.35 + 0.75 * v, r: 1.15 });
      }
    }
    if (L.low && L.speed > 2.4) {
      if (random() < dt * 26) FX.sparks([f[0], fl + 0.08, f[2]], 3, [0, 0.6, 0], [2.6, 1.3, 0.5], 3, 0.3);
      if (G.time > (this.scrape || 0)) {
        this.scrape = G.time + rnd(0.9, 1.4);
        Snd.play('ebbDrag', { p: f.slice(), v: 0.6 });
      }
    }
  }
  // where the weight is being thrown, and how hard. H: the hand that has it
  hurl(H, fl) {
    const m = this.clip,
      own = this.now === this.self,
      c = this.ct,
      yaw = this.turned,
      s = sin(yaw),
      o = cos(yaw),
      far = 2.94,
      M = this.mark && [this.mark[0], fl + 0.36, this.mark[2]],
      polar = a => [H[0] - s * far * sin(a), H[1] - far * cos(a), H[2] - o * far * sin(a)];
    if (this.move === 'right') {
      const t0 = own ? 0.5 : 0.42;
      if (c < t0 || c > m.hit + 0.05) return [null, 0];
      const u = (c - t0) / (m.hit - t0);
      if (own) {
        // round over his head, and out of that down
        const a = yaw - 1.9 + 8.2 * u * (0.55 + 0.45 * u),
          p = [H[0] + sin(a) * far * 0.93, H[1] + lerp(-0.2, 0.9, u), H[2] + cos(a) * far * 0.93];
        return [vlerp(p, M, smooth(0.68, 1, u)), smooth(0, 0.2, u)];
      }
      // up behind him, over, and down in front: it hangs for a moment at the top
      return [vlerp(polar(5.35 * lerp(u, u * u * (3 - 2 * u), 0.4)), M, smooth(0.8, 1, u)), smooth(0, 0.25, u) * (u > 0.6 ? 1 : 0.8)];
    }
    if (this.move === 'both' && !own) {
      if (c < 1.42 || c > m.hit + 0.04) return [null, 0];
      return [[M[0] - o * 2.5 + s * 2.6, M[1], M[2] + s * 2.5 + o * 2.6], smooth(1.42, 1.66, c)];
    }
    if (m.turn) {
      const k = smooth(m.hit + 0.05, m.hit + 0.5, c) * (1 - smooth(m.hit + m.turn * 0.86, m.hit + m.turn, c)),
        P = this.pos;
      return k > 0 ? [[P[0] - cos(yaw - 0.32) * 5, fl + lerp(1.6, 0.95, k), P[2] + sin(yaw - 0.32) * 5], k] : [null, 0];
    }
    if (m.round) {
      const u = (c - m.hit) / m.last,
        [a, b] = m.round,
        e = this.way + lerp(a, b, u < 0 ? 0.1 * smooth(-1.1, 0, u) - 0.1 : lerp(u, u * u * (3 - 2 * u), 0.5));
      if (c < 0.45 || u > 1.05) return [null, 0];
      return [[this.pos[0] + sin(e) * m.wide, fl + 0.34, this.pos[2] + cos(e) * m.wide], u < 0 ? 0.6 * smooth(0.45, 0.9, c) : 1];
    }
    return [null, 0];
  }
  // a chain that has been cut comes down, and lies there
  pour(h, dt) {
    const fl = h.heap[1],
      k = h.drop(dt, fl);
    if (!h.mound) {
      h.mound = { mesh: this.heapMesh, m: m4(), hide: true, p: h.heap, yaw: random() * TAU, s: rnd(0.92, 1.08) };
      this.acts.push(h.mound);
      this.heaps.push(h.mound);
    }
    if (k <= 0.02) return;
    const m = h.mound,
      g = pow(k, 0.45),
      p = m.p;
    if (m.hide) {
      m.hide = false;
      m.solid = this.wall(p, 0.05);
      G.shake(0.12);
    }
    if (m.solid) m.solid[2] = 0.05 + 0.67 * g;
    m.m = m4trs([p[0], fl - 0.5 * (1 - g) + 0.03, p[2]], qaxis(0, 1, 0, m.yaw), m.s * lerp(0.55, 1, g));
    if (k < 1 && random() < dt * 22) FX.splash([p[0] + rnd(-0.6, 0.6), fl, p[2] + rnd(-0.6, 0.6)], 0.25, 4);
    if (k < 1 && random() < dt * 9) FX.sparks([p[0], fl + 0.5, p[2]], 3, [0, 1, 0], [2.4, 1.2, 0.5], 3, 0.3);
  }
  // it is in the way from now on
  wall(p, r) {
    const L = World.live && World.node && World.live.get(World.node.id);
    if (!L) return null;
    const s = [p[0], p[2], r, p[1] + 0.6, 'iron'];
    L.r.solids.push(s);
    World.solidsAt = null;
    this.place = L;
    return s;
  }
  clearHeap(h) {
    if (!h.solid) return;
    this.place.r.solids = this.place.r.solids.filter(s => s !== h.solid);
    World.solidsAt = null;
    h.solid = null;
  }
  // what is left of a chain hangs from his wrist
  stub(dt, fl) {
    this.stubs.forEach((a, i) => {
      if (a.hide) return;
      const [b, at] = EBB.held[i],
        A = this.rig.attach(b, at),
        l = 1.05;
      if (!a.p) {
        a.p = vadd(A, [0, -l, 0]);
        a.w = a.p.slice();
        a.q = qaxis(1, 0, 0, PI);
        a.d = EBB_DOWN;
      }
      const n = clamp(Math.ceil(dt * 120), 1, 4),
        h = min(dt, 0.04) / n;
      for (let k = 0; k < n && h > 1e-6; k++) {
        for (let j = 0; j < 3; j++) {
          const v = (a.p[j] - a.w[j]) * exp(-1.7 * h);
          a.w[j] = a.p[j];
          a.p[j] += v - (j === 1 ? 10.5 * h * h : 0);
        }
        a.p[1] = max(a.p[1], fl + 0.16);
        const d = vsub(a.p, A);
        a.p = vmad(A, d, l / (vlen(d) + 1e-9));
      }
      const d = vnorm(vsub(a.p, A));
      a.q = qnorm(qmul(qfromTo(a.d, d), a.q));
      a.d = d;
      // it was modelled standing up, with the broken link on top
      a.m = m4trs(vsub(A, qrot(a.q, [0, -1.52, 0])), a.q);
    });
  }
  lights(L) {
    // once his face is open the fire behind it is brighter than the candles
    const warm = max(this.warm, smooth(0.15, 0.6, this.now.face));
    if (this.wax.k > 0)
      L.push({ p: this.rig.attach(5, [0, 5.84, 0.3]), c: vmul(vlerp([0.47, 1.45, 1.38], [1.9, 0.67, 0.15], warm), this.wax.k), r: 8, v: 1 });
  }
}

Bestiary.add('ebb', { name: 'Saint Ebb', cls: SaintEbb, packs: ['foe_ebb'], cost: 10, regions: {}, tags: ['keeper'], nacre: 1800 });
