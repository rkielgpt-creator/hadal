// The nave. A suspended effigy, worked from above until the hero casts the
// anchor through its lines. Every stroke has a wind-up and a fixed footprint.
class SaintEbb extends Foe {
  constructor(assets, row, o) {
    super({ kindName: 'ebb', hp: 820, maxHp: 820, stanceMax: 150, r: 1, ripR: 2.5, tall: 1, ...o });
    this.rig = new Skel(assets.ebbBones);
    this.row = row;
    this.wicks = assets.ebbWicks;
    this.acts = ['ebb_body', 'ebb_robe', 'ebb_sleeve', 'ebb_glass', 'ebb_boat'].map(k => ({
      mesh: assets[k], skin: 1, row, em: 1.5, rim: 0.38,
    }));
    this.lines = [9, 13, 5].map(b => ({ mesh: assets.ebb_chain, b, m: m4(), noShadow: true, noRefl: true }));
    this.lead = { mesh: assets.ebb_lead, m: m4() };
    this.chain = { mesh: assets.ebb_lchain, m: m4() };
    this.acts.push(...this.lines, this.lead, this.chain);
    this.cuts = this.turn = this.cool = this.raise = this.bow = this.walk = 0;
    this.set('sleep');
    this.pose(0);
  }
  lockP() {
    return this.rig.P[2];
  }
  core() {
    return vadd(this.pos, [0, 1.65, 0]);
  }
  caps() {
    const p = this.rig.P;
    return [
      [p[16], p[14], 0.56, 'leg'], [p[19], p[17], 0.56, 'leg'],
      [p[1], p[3], 0.84, 'body'], [p[4], p[5], 0.48, 'head'],
      [p[8], p[9], 0.4, 'hand'], [p[12], p[13], 0.4, 'hand'],
    ];
  }
  begin() {
    if (this.state !== 'sleep') return;
    this.set('walk', 2.1);
    G.bossBegin(this);
    Bus.emit('ebb', { foe: this, at: 'down' });
    UI.note({ title: 'Break the chains', text: 'Cast your anchor at Saint Ebb.', secs: 6,
      valid: () => G.bossF === this && !this.phase2 && !this.dead && !G.player.dead });
  }
  onHook() {
    if (this.dead) return 'slip';
    this.begin();
    if (!this.phase2 && !this.cool && this.cuts < this.lines.length) {
      const p = this.rig.P[this.lines[this.cuts++].b];
      this.cool = 1;
      FX.embers(p, 28, 2.3);
      Snd.play('bell', { p, r: 1.7 });
      Bus.emit('ebb', { foe: this, at: 'cut' });
      this.parried();
    }
    return 'go';
  }
  parried() {
    this.open = 2.6;
    this.stance = 0;
    this.set('stun', this.open);
    G.stanceBroken(this);
  }
  hurt(d, poise, h) {
    if (this.dead || this.state === 'spit') return 'none';
    this.begin();
    this.hp = max(0, this.hp - d * (this.open ? 1.45 : 1));
    this.hitT = 0.5;
    this.stance += poise;
    this.rig.shove(h.p, h.dir, 0.65);
    FX.ichor(h.p, h.dir, 16, this.blood);
    if (!this.hp) this.die();
    else if (!this.open && this.stance >= this.stanceMax) this.parried();
    return 'flesh';
  }
  onRiposte() {
    this.set('spit', 2.8);
    this.open = 0;
  }
  onStab() {
    FX.embers(this.core(), 30, 2.5);
  }
  onBurn(p, d) {
    this.set('stun', 1.4);
    this.hurt(d, 0, { p: this.core(), dir: dirY(p.yaw) });
  }
  die() {
    this.dead = true;
    this.set('die');
    this.cuts = 3;
    this.open = 0;
    if (this.shocks) for (const w of this.shocks) w.o.dmg = 0;
    G.onKill(this);
    Bus.emit('ebb', { foe: this, at: 'rest' });
  }
  wind() {
    const moves = this.phase2 ? ['right', 'drop', 'left', 'both', 'drop'] : ['left', 'right', 'both'];
    this.move = moves[this.turn++ % moves.length];
    const wave = this.move === 'both' || this.move === 'drop';
    this.set('wind', (this.phase2 ? 0.94 : 1.35) + (wave ? 0.4 : 0));
    this.mark = (wave ? this.pos : G.player.pos).slice();
    this.mark[1] = World.height(this.mark[0], this.mark[2]);
    this.radius = wave ? 3.3 : 2.15;
    Story.bark('ebb', this.move, { foe: this });
    FX.column(this.mark, 0.23, 8, [0.68, 0.3, 0.08], this.dur);
    Snd.play('bell', { p: this.mark, r: wave ? 0.65 : 1.3, v: 0.55 });
  }
  strike() {
    const p = this.mark, drop = this.move === 'drop', both = this.move === 'both';
    this.set('recover', this.phase2 ? 0.94 : 1.46);
    G.shake(drop ? 0.5 : 0.3);
    FX.splash(p, 0.8, 28);
    FX.column(p, this.radius * 0.6, 4, [0.4, 0.65, 0.68], 0.44);
    Snd.play('bell', { p, r: 0.65 });
    // The double blessing leaves a safe eye. The falling body does not.
    if (both || drop) {
      Creature.prototype.shock.call(this, p, { max: 16, speed: drop ? 8 : 6, dmg: 18 });
      if (both) this.shocks[this.shocks.length - 1].r = 3.3;
    }
    if (!both) {
      const r = Creature.prototype.blast.call(this, p, this.radius, { dmg: drop ? 32 : 24, parry: !drop });
      if (this.phase2 && (r === 'none' || r === 'dodge')) Story.bark('ebb', 'miss', { foe: this });
    }
  }
  update(dt) {
    this.tickCommon(dt);
    this.cool = max(0, this.cool - dt);
    if (this.shocks && this.shocks.length) Creature.prototype.ripple.call(this, dt);
    if (this.dead) {
      this.gone = this.st > 4;
    } else if (!G.player.dead && !G.cut) {
      if (this.state === 'sleep' && this.dist() < 12.5) this.begin();
      if (!this.phase2 && (this.cuts === 3 || this.hp <= this.maxHp / 2) && this.state === 'walk') {
        this.cuts = 3;
        this.phase2 = true;
        this.set('walk', 1.9);
        G.bossPhase(this);
        Bus.emit('ebb', { foe: this, at: 'wakes' });
      }
      if (this.state === 'walk') {
        this.face(4, dt);
        const v = this.dist() > 2 ? (this.phase2 ? 3.3 : 1.9) : 0;
        this.go(sin(this.yaw) * v, cos(this.yaw) * v, dt);
        this.walk += v * dt * 1.65;
        if (this.st >= this.dur && this.dist() < 7) this.wind();
      } else if (this.state === 'wind') {
        for (let i = 0; i < 24; i++) {
          const a = i * PI / 12 + this.st, r = this.radius;
          FX.glows.push({ p: vadd(this.mark, [r * cos(a), 0.15, r * sin(a)]), s: 0.24, c: [1.4, 0.46, 0.14] });
        }
        if (this.st >= this.dur) this.strike();
      } else if (this.state !== 'sleep' && this.st >= this.dur) this.set('walk', this.phase2 ? 0.52 : 0.8);
    }
    this.pose(dt);
  }
  // Only the long axis of a chain grows as it pays out. The upper ends stay
  // anchored in the vault while the hands move, even through a stagger.
  tether(a, from, to, length) {
    const d = vsub(to, from), q = qfromTo([0, sign(length), 0], vnorm(d));
    a.m = m4trs(from, q);
    const stretch = vlen(d) / abs(length);
    for (let i = 4; i < 7; i++) a.m[i] *= stretch;
  }
  pose(dt) {
    const rig = this.rig, t = G.time, dying = this.dead ? smooth(0, 3, this.st) : 0,
      wind = this.state === 'wind', slam = this.state === 'recover', bent = this.state === 'stun' || this.state === 'spit';
    this.raise = damp(this.raise, wind ? 1 : 0, wind ? 6 : 22, dt);
    this.bow = damp(this.bow, bent || this.dead ? 1 : slam ? 1 - smooth(0.32, this.dur, this.st) : 0, slam ? 18 : 4, dt);
    const lift = this.move === 'drop' ? this.raise * 2.3 : 0;
    rig.root(vadd(this.pos, [0, lift - this.bow * 0.6 - dying * 2.2 + 0.08 * sin(t * 1.7), 0]), qaxis(0, 1, 0, this.yaw));
    rig.bend(2, this.bow * 0.58 - this.raise * 0.22, 0, sin(t) * 0.07);
    rig.bend(5, 0.28 + sin(t * 1.5) * 0.12, sin(t * 0.8) * 0.17);
    for (const side of [1, -1]) {
      const i = side > 0 ? 7 : 11, j = side > 0 ? 14 : 17,
        active = this.move !== (side > 0 ? 'right' : 'left'),
        step = this.state === 'walk' ? side * sin(this.walk) : 0;
      rig.bend(i, -this.bow * 0.38, -side * 0.68, side * ((active ? this.raise : 0) * 1.35 - this.bow * 0.53 + 0.08 * sin(t + side)));
      rig.bend(i + 1, -0.2 - this.raise * 0.32);
      rig.bend(j, -step * 0.38 - this.bow * 0.55);
      rig.bend(j + 1, 0.15 + this.bow + max(0, -step) * 0.36);
    }
    for (let i = 24; i < 52; i++) rig.bend(i, -0.28 * this.raise, 0, 0.07 * sin(2 * t + i));
    for (let i = 52; i < 122; i++) rig.bend(i, 0.075 * sin(t * 2.3 + i * 0.65), 0, 0.04 * sin(t + i));
    rig.settle(dt);
    rig.fk();
    rig.upload(this.row);
    this.lines.forEach((a, i) => {
      a.hide = i < this.cuts;
      if (!a.anchor) a.anchor = vadd(rig.P[a.b], [0, 45.88, 0]);
      if (!a.hide) this.tether(a, rig.P[a.b], a.anchor, 45.88);
    });
    // One hand holds the plummet. Its point hits the exact patch of water
    // signalled to the player, then the line comes back in.
    const hand = rig.P[this.move === 'left' ? 9 : 13],
      drop = wind ? smooth(this.dur - 0.36, this.dur, this.st) : slam ? 1 - smooth(0.23, this.dur, this.st) : 0,
      reach = this.move === 'left' || this.move === 'right' ? drop : 0,
      hang = vadd(hand, [0.17 * sin(2 * t), -1.98, 0.23 * cos(2.2 * t)]),
      lead = reach ? vlerp(hang, vadd(this.mark, [0, 1.05, 0]), reach) : hang;
    this.tether(this.chain, hand, lead, -1.99);
    this.lead.m = m4trs(lead, Q());
    for (const a of this.acts) {
      a.flash = this.flashV();
      if (this.dead) a.dis = [smooth(1, 4, this.st), 1.3, 0, 0];
    }
    if (!this.dead) for (const p of this.wicks)
      FX.glows.push({ p: rig.attach(5, p), s: 0.2, c: this.phase2 ? [1.8, 0.54, 0.22] : [0.3, 1.3, 1.1] });
  }
  lights(L) {
    L.push({ p: this.rig.P[5], c: this.phase2 ? [1.9, 0.67, 0.15] : [0.47, 1.45, 1.38], r: 8, v: 1 });
  }
}

Bestiary.add('ebb', { name: 'Saint Ebb', cls: SaintEbb, packs: ['foe_ebb'], cost: 10, regions: {}, tags: ['keeper'], nacre: 1800 });

// Twolight. The sisters share one lamp. The bearer presses the attack and is
// vulnerable, while the other circles. The light travels between their hands.
class Twolight extends Chorister {
  constructor(assets, row, o) {
    super(assets, row, o);
    const high = o.part === 'treble';
    this.story = 'sisters';
    this.name = high ? 'Vael' : 'Vesper';
    this.hp = this.maxHp = this.ghost = high ? 290 : 360;
    this.stanceMax *= 1.45;
    this.act.tint = this.own.tint = high ? [1.5, 1.15, 0.8] : [0.42, 0.84, 1.5];
    this.watch = 0;
  }
  sister() {
    return G.foes.find(f => f instanceof Twolight && f !== this && !f.dead && !f.gone);
  }
  takeLamp() {
    this.watch = 0;
    this.passing = this.struckByLamp = false;
    G.bossF = this;
    UI.boss(this);
    FX.embers(this.core(), 16, 1.4);
    Snd.play('bell', { p: this.pos, r: this.voicePart === 'treble' ? 1.6 : 1.25, v: 0.7 });
  }
  rouse() {
    if (this.roused) return;
    super.rouse(true);
    if (G.bossF) return;
    G.bossBegin(this);
    this.sister()?.rouse();
    UI.note({ title: 'Strike the sister with the lamp', text: 'Dodge the light as it crosses.', secs: 7,
      valid: () => !this.dead && !this.gone && this.sister() && !G.player.dead });
  }
  fight(dt) {
    if (G.bossF === this) this.role = 'press';
    if (G.bossF === this || !this.sister() || G.player.dead || G.cut) return super.fight(dt);
    const w = this.want, a = yawOf(this.pos, G.player.pos), f = clamp(this.dist() - 4, -1.5, 1.5);
    w.yaw = a;
    w.turn = 1.2;
    w.x = sin(a) * f + cos(a) * 1.4;
    w.z = cos(a) * f - sin(a) * 1.4;
  }
  hurt(d, poise, h) {
    return super.hurt(d * (G.bossF === this ? 1.35 : 0.55), poise, h);
  }
  update(dt) {
    if (!this.dead && !this.roused && !G.cut && !G.player.dead && this.dist() < 12) this.rouse();
    super.update(dt);
    if (this.dead || G.bossF !== this) return;
    const other = this.sister();
    this.watch += dt;
    if (other && !this.passing && this.watch >= 5.4) {
      Story.bark('sisters', 'pass', { foe: this, from: this.name.toLowerCase() });
      this.passing = true;
      FX.embers(this.rig.P[9], 14, 1.35);
    }
    if (other && this.watch >= 7) {
      other.takeLamp();
      return;
    }
    const u = other ? smooth(5.9, 7, this.watch) : 0,
      p = this.rig.P[9], q = other ? other.rig.P[9] : p;
    this.lamp = vadd(vadd(vmul(p, 1 - u), vmul(q, u)), [0, 0.32 + sin(PI * u) * 1.5, 0]);
    FX.glows.push({ p: this.lamp, c: [2.6, 1.65, 0.6], s: 0.54 });
    if (other && this.passing) {
      for (let i = 1; i < 20; i++) {
        const a = i / 20;
        FX.glows.push({ p: vadd(vlerp(p, q, a), [0, 0.32 + sin(PI * a) * 1.5, 0]), c: [1.4, 0.86, 0.22], s: 0.12 });
      }
      if (!this.struckByLamp && u > 0.1 && u < 0.9 && dist2(this.lamp, G.player.pos) < 1.1) {
        this.struckByLamp = true;
        G.player.takeHit({ kind: 'light', foe: this, from: this.lamp, dmg: 12, parry: false });
      }
    }
  }
  lights(L) {
    super.lights(L);
    if (G.bossF === this && this.lamp) L.push({ p: this.lamp, c: [2, 1.35, 0.4], r: 6, v: 1 });
  }
  die(h) {
    const other = this.sister();
    this.nacre = other ? 0 : Bestiary.defs.sisters.nacre;
    if (other) {
      // A retry restores both. Only the second death counts as a keeper.
      this.spot.o.once = false;
      other.takeLamp();
      G.bossPhase(other);
    } else {
      if (G.bossF !== this) this.takeLamp();
      for (const s of G.spots) if (s.id === 'sisters' && s.o.node === this.spot.o.node) {
        s.o.once = true;
        G.slain[s.o.key] = 1;
        delete G.fell[s.o.key];
      }
    }
    super.die(h);
  }
}

Bestiary.add('sisters', { name: 'The Two at the Lights', cls: Twolight, packs: ['foe_chorister'], cost: 10, regions: {}, tags: ['keeper'], nacre: 1900 });
