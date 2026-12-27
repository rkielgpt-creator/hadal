// The nave. A suspended effigy, worked from above until the hero casts the
// anchor through its lines. Every stroke has a wind-up and a fixed footprint.
// Its joints are never set outright. They are asked for, and the body gets there
// late, goes past and comes back, because there are tons of it hung on chain.
// These are where each group starts in the list of what is asked for.
const EBB = { root: 0, waist: 4, chest: 5, head: 8, boat: 11, arms: 13, hem: 21, plumb: 25, n: 27 };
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
    this.cuts = this.turn = this.cool = this.walk = 0;
    this.body = new Springs(EBB.n, 7, 0.5).tune(EBB.head, EBB.boat, 9, 0.42).tune(EBB.arms, EBB.hem, 10, 0.55).tune(EBB.boat, EBB.arms, 5, 0.3)
      .tune(EBB.hem, EBB.plumb, 6, 0.38).tune(EBB.plumb, EBB.n, 4.4, 0.22);
    this.doze = 1;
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
      const p = this.rig.P[this.lines[this.cuts].b], b = this.body;
      // Whatever that line was holding up falls.
      if (this.cuts < 2) {
        const a = EBB.arms + this.cuts * 4;
        b.kick(a, -9);
        b.kick(a + 1, 5);
        b.kick(EBB.chest + 2, this.cuts ? 2.4 : -2.4);
      } else b.kick(EBB.head, 9);
      this.cuts++;
      this.cool = 1;
      FX.embers(p, 28, 2.3);
      Snd.play('bell', { p, r: 1.7 });
      Bus.emit('ebb', { foe: this, at: 'cut' });
      this.parried();
    }
    return 'go';
  }
  // A blow goes through the whole body, the way that it was struck.
  jar(d, f) {
    const s = sin(this.yaw), c = cos(this.yaw), b = this.body,
      on = d[0] * s + d[2] * c, over = d[0] * c - d[2] * s;
    b.kick(EBB.waist, on * f);
    b.kick(EBB.chest, on * f * 0.8);
    b.kick(EBB.chest + 2, -over * f * 1.2);
    b.kick(EBB.head, -on * f * 1.6);
    b.kick(EBB.head + 2, over * f * 1.5);
    b.kick(EBB.boat, on * f * 0.5);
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
    this.jar(h.dir, clamp(0.7 + d * 0.03, 0.7, 2.4));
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
      this.gone = this.st > 5;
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
    const rig = this.rig, t = G.time, b = this.body, to = b.t, st = this.st, move = this.move,
      wind = this.state === 'wind', slam = this.state === 'recover', walk = this.state === 'walk',
      bent = this.state === 'stun' || this.state === 'spit', rush = this.phase2 ? 1 : 0,
      falls = wind && move === 'drop',
      // Up, a long hold that creeps higher, and then the throw.
      up = wind ? smooth(0, this.dur * 0.42, st) * (0.9 + 0.1 * st / this.dur) : 0,
      cast = wind ? smooth(this.dur - 0.34, this.dur - 0.04, st) : slam ? 1 - smooth(0.4, this.dur * 0.9, st) : 0,
      held = up * (1 - cast);
    this.doze = damp(this.doze, this.state === 'sleep' ? 1 : 0, 1.5, dt);
    const doze = this.doze,
      // Dying: to its knees, a wait, then over on its face with the boat coming down on top.
      kneeD = this.dead ? smooth(0.25, 0.85, st) : 0,
      over = this.dead ? pow(clamp((st - 1.35) / 1.05, 0, 1), 2.2) : 0,
      knee = this.dead ? kneeD * (1 - over) : bent ? smooth(0, 0.4, st) * (1 - smooth(this.dur - 0.55, this.dur, st)) : slam && move === 'drop' ? cast * 0.55 : 0,
      // The chains take it up. With no chains left, it has to jump.
      dip = falls && rush ? sin(PI * clamp(st / (this.dur * 0.3), 0, 1)) * 0.3 : 0,
      hang = falls ? smooth(this.dur * 0.16, this.dur * 0.72, st) * (1 - pow(clamp((st - this.dur + 0.24) / 0.22, 0, 1), 2)) : 0,
      step = walk ? sin(this.walk) : 0, going = walk && this.dist() > 2 ? 1 : 0,
      P = this.pos, was = this.was || (this.was = [P[0], P[2], this.yaw]), s = sin(this.yaw), c = cos(this.yaw),
      k = dt > 0 ? 1 / dt : 0, vx = clamp((P[0] - was[0]) * k, -5, 5), vz = clamp((P[2] - was[1]) * k, -5, 5),
      spin = clamp(wrapA(this.yaw - was[2]) * k, -3, 3), on = vx * s + vz * c, side = vx * c - vz * s;
    this.was = [P[0], P[2], this.yaw];
    // What each arm is doing: 1 when it is the one that strikes.
    const arm = move === 'left' ? [1, 0] : move === 'right' ? [0, 1] : [1, 1],
      twist = move === 'left' ? 1 : move === 'right' ? -1 : 0,
      // On its knees it fights for breath, and pulls at the lines to get up.
      heave = this.state === 'stun' ? knee * (sin(st * 5.2) * 0.5 + 0.5) : 0,
      look = this.dead || doze > 0.6 ? 0 : clamp(wrapA(yawOf(P, G.player.pos) - this.yaw), -0.7, 0.7);
    to[0] = 0.05 * on * (1 + rush) - held * 0.1 + cast * 0.12;
    to[1] = -0.03 * side + step * (rush ? 0.035 : 0.06);
    to[2] = 0.08 * sin(t * 1.7) + going * (rush ? 0.16 * abs(cos(this.walk)) - 0.1 : 0.12 * abs(step)) - doze * 0.12;
    to[3] = step * 0.12;
    to[EBB.waist] = knee * 0.2 + cast * (twist ? 0.3 : move === 'both' ? 0.5 : 0.22) - held * 0.16 + doze * 0.2;
    to[EBB.chest] = knee * 0.3 + cast * 0.32 - held * 0.2 - heave * 0.2 + doze * 0.22 + 0.03 * sin(t * 1.5);
    to[EBB.chest + 1] = twist * (held * 0.5 - cast * 0.62) - step * 0.16;
    to[EBB.chest + 2] = twist * (held * 0.12 - cast * 0.12) + sin(t) * 0.07 - step * 0.06;
    to[EBB.head] = 0.24 + sin(t * 1.5) * 0.1 + knee * 0.35 + doze * 0.5 - (twist ? held * 0.1 : held * 0.26) + cast * 0.1 - heave * 0.16 - to[EBB.waist] * 0.4;
    to[EBB.head + 1] = look + sin(t * 0.8) * 0.12 - to[EBB.chest + 1] * 0.8;
    to[EBB.head + 2] = 0.16 * sin(t * 0.57) + doze * 0.24 + twist * held * 0.2;
    to[EBB.boat] = -0.03 * on - knee * 0.1 + cast * 0.08;
    to[EBB.boat + 1] = step * 0.05 + 0.03 * sin(t * 0.9) + side * 0.02;
    for (let i = 0; i < 2; i++) {
      const a = EBB.arms + i * 4, m = arm[i], g = i ? -step : step,
        slack = max(knee, doze * 0.7, i < this.cuts && !rush && !m ? 0.6 : 0);
      to[a] = m * (held * 1.4 - cast * (twist ? 0.35 : 0.75)) - (1 - m) * (held + cast) * 0.18 - slack * 0.5 + heave * 0.22 + 0.08 * sin(t + i * 2) - 0.1; // out and up
      to[a + 1] = -m * (held * 0.15 + cast * 1.05) + (1 - m) * (held * 0.3 + cast * 0.2) - knee * 0.3 - g * 0.22 + over * 0.12; // forward
      to[a + 2] = 0.2 + m * held * 0.4 - m * cast * 0.12 + (1 - m) * held * 0.35 + slack * 0.12 + going * 0.12; // the elbow
      to[a + 3] = m * held * -0.3 + m * cast * 0.55 + slack * 0.3; // the grip: open, or shut
    }
    to[EBB.hem] = to[EBB.hem + 2] = clamp(0.13 * on, -0.5, 0.5);
    to[EBB.hem + 1] = to[EBB.hem + 3] = clamp(-0.11 * side - spin * 0.05, -0.4, 0.4);
    if (dt > 0) b.step(dt);
    else b.still();
    const x = b.x, sink = knee * 1.62 + dip - heave * 0.07;
    // Landing on its knees, and later on its face, is felt through the floor.
    if (this.dead && dt > 0) {
      const n = over >= 1 ? 2 : kneeD > 0.9 ? 1 : 0;
      if (n > (this.thuds || 0)) {
        this.thuds = n;
        const f = vadd(P, [s * n * 1.4, 0, c * n * 1.4]);
        f[1] = World.height(f[0], f[2]);
        FX.splash(f, 0.5 + n * 0.3, 14 + n * 10);
        G.shake(0.14 + n * 0.14);
        b.kick(EBB.head, n * 3);
        b.kick(EBB.boat, n * 0.9);
        b.kick(EBB.chest, n);
      }
    }
    // It turns about its feet while it stands, and lies down along the floor.
    rig.root(vadd(P, [c * x[3], hang * 2.3 - sink + x[2] * (1 - over) + over * 0.3, -s * x[3]]),
      qmul(qaxis(0, 1, 0, this.yaw), qeuler(x[0] * 0.6 + over * 1.46, 0, x[1])));
    rig.bend(2, x[EBB.waist] * (1 - over * 0.8));
    rig.bend(3, x[EBB.chest] * (1 - over), x[EBB.chest + 1], x[EBB.chest + 2]);
    rig.bend(5, x[EBB.head] * (1 - over * 1.3), x[EBB.head + 1] + over * 0.5, x[EBB.head + 2]);
    rig.bend(20, x[EBB.boat], 0, x[EBB.boat + 1]);
    for (let n = 0; n < 2; n++) {
      const side = n ? -1 : 1, i = n ? 11 : 7, j = n ? 17 : 14, a = EBB.arms + n * 4,
        st = side * step * (going ? 1 : 0.15), swing = max(0, side * cos(this.walk)) * going;
      rig.bend(i, x[a + 1], -side * 0.5, side * x[a]);
      rig.bend(i + 1, -x[a + 2], 0, side * x[a + 2] * 0.35);
      rig.bend(i + 2, -x[a + 3] * 0.4, 0, -side * x[a + 3] * 0.5);
      rig.bend(j, -st * 0.38 - swing * 0.2 - knee * 0.22 - dip - hang * (n ? 0.3 : 0.62));
      rig.bend(j + 1, 0.12 + swing * 0.62 + knee * 1.62 + dip * 2 + hang * (n ? 0.75 : 1.1) - over * 0.1);
      rig.bend(j + 2, hang * 0.5 + knee * 0.3 + over * 0.9 + swing * 0.2);
      for (let f = 0; f < 14; f++)
        rig.bend((n ? 38 : 24) + f, -0.28 * max(0, -x[a + 3]) * 2, 0, -side * (x[a + 3] * 0.8 + 0.07 * sin(2 * t + f)));
    }
    // The robe: ten strips of five. The hem comes after the waist, the legs push
    // it from inside, and it spreads over the floor when there is no room to hang.
    for (let r = 0; r < 10; r++) {
      const o = rig.b[52 + r * 5], l = hypot(o[0], o[2]), dx = o[0] / l, dz = o[2] / l,
        push = going * max(0, dz) * max(0, dx * step) * 0.3;
      for (let q = 0; q < 5; q++) {
        const i = 52 + r * 5 + q, low = q > 1 ? 2 : 0, w = q ? 0.6 : 0.35,
          open = (q > 1 ? 0.42 : 0.2) * knee + hang * 0.1 + push;
        rig.bend(i, x[EBB.hem + low] * w - dz * open + 0.06 * sin(t * 2.3 + i * 0.65), 0, x[EBB.hem + low + 1] * w + dx * open + 0.04 * sin(t + i));
      }
    }
    for (let i = 102; i < 122; i++)
      rig.bend(i, 0.075 * sin(t * 2.3 + i * 0.65) - x[i < 112 ? EBB.arms + 1 : EBB.arms + 5] * 0.12, 0, 0.04 * sin(t + i));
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
      // Left alone it is a pendulum, and trails whatever the hand does.
      hv = this.handWas && this.handBy === this.move && dt > 0 ? vmul(vsub(hand, this.handWas), 1 / dt) : [0, 0, 0];
    this.handWas = hand.slice();
    this.handBy = this.move;
    to[EBB.plumb] = clamp(-hv[0] * 0.2, -0.9, 0.9) + 0.14 * sin(2 * t);
    to[EBB.plumb + 1] = clamp(-hv[2] * 0.2, -0.9, 0.9) + 0.18 * cos(2.2 * t);
    const ox = x[EBB.plumb], oz = x[EBB.plumb + 1],
      loose = vadd(hand, [ox, -sqrt(max(0.5, 3.92 - ox * ox - oz * oz)), oz]),
      lead = reach ? vlerp(loose, vadd(this.mark, [0, 1.05, 0]), reach) : loose;
    this.tether(this.chain, hand, lead, -1.99);
    this.lead.m = m4trs(lead, Q());
    for (const a of this.acts) {
      a.flash = this.flashV();
      if (this.dead) a.dis = [smooth(2.3, 5, this.st), 1.3, 0, 0];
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
