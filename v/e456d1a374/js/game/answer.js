




const Answer = {
  EDGE: 0.16,
  SHARE: 0.55,
  KEEP: 2.6,
  owed: 0,
  wait: 0,
  slack: 0,
  fallen: null,
  clear() {
    this.owed = this.wait = this.slack = 0;
  },

  dodged(p, since, h) {
    if (since > this.EDGE + p.mods.grace) return false;
    this.slack = 1.7;
    p.st = min(100, p.st + 14);
    G.slowmo(0.32, 0.42);
    G.kick(0.04);
    const c = p.chest;
    FX.dome(c, 2.2, [0.09, 0.24, 0.28], 0.45);
    FX.flash(c, 0.9, [0.3, 0.7, 0.8], 0.22, 0);
    Snd.play('charged', { p: p.pos, v: 0.5, r: 1.35 });
    Input.buzz(25);
    this.tell('slip', 'You rolled at the last moment', 'Roll just as a blow lands, and time slows down. Strike then, and you hit harder.');
    Growth.fire('slip', { foe: h && h.foe });
    Bus.emit('slip', { foe: h && h.foe });
    return true;
  },

  blow(p) {
    if (this.slack > 0) {
      this.slack = 0;
      p.ev.counter = 1;
    }
    return p.ev.counter ? 1.4 * p.mods.slip : 1;
  },

  took(p, dmg) {

    this.owed = p.dead || p.hp <= 0 ? 0 : min(dmg * this.SHARE, p.maxHp - p.hp);
    this.wait = this.KEEP;
  },
  struck(p, dealt, res) {
    if (!(this.owed > 0) || res === 'metal' || res === 'none' || p.dead) return 0;
    const n = min(this.owed, dealt * 0.45 * p.mods.rally, p.maxHp - p.hp);
    if (n <= 0) return 0;
    this.owed -= n;
    p.hp += n;
    this.wait = max(this.wait, 0.9);
    FX.embers(p.chest, 5, 1.2);
    this.tell('rally', 'You won some life back', 'Strike back before the pale part of your life bar fades, and you get that part back.');
    return n;
  },

  hold(p, dt) {
    if (p.dead || p.healT > 0) this.owed = 0;
    if ((this.wait -= dt) < 0) this.owed = max(0, this.owed - 24 * dt);
    this.owed = min(this.owed, max(0, p.maxHp - p.hp));
    this.slack = max(0, this.slack - dt);
    return p.hp + this.owed;
  },

  tell(k, title, text, o) {
    if (G.did[k]) return;
    G.did[k] = 1;
    if (Opt.get('hints')) UI.note({ title, text, secs: 6, wait: 25, again: () => (G.did[k] = 0), ...o });
  },

  fell(p) {
    const q = p.lostAt || p.pos;
    this.fallen = { region: G.region, p: [cm(q[0]), cm(max(0, World.height(q[0], q[2], q[1]))), cm(q[2])] };
  },
  frame() {
    const p = G.player,
      f = this.fallen;
    if (this.slack > 0) {
      const k = min(1, this.slack * 2);
      FX.glows.push({ p: p.body.blade(0.8), s: 0.5 * k, c: [0.25 * k, 0.75 * k, 0.9 * k], t: 6, r: G.time });
      p.trail.c = [0.9, 2.3, 2.7];
    }
    if (!f || f.region !== G.region || G.mode !== 'play' || p.dead) return;
    const d = dist2(f.p, p.pos);
    if (d > 60) return;
    const b = 0.8 + 0.2 * sin(G.time * 2.1),
      q = [f.p[0], f.p[1] + 0.55 + 0.06 * sin(G.time * 1.3), f.p[2]];
    FX.glows.push({ p: q, s: 0.16, c: [2.6 * b, 1.5 * b, 0.6 * b] }, { p: q, s: 0.9, c: [0.5 * b, 0.26 * b, 0.08 * b], t: 6, r: G.time * 0.3 });
    if (random() < G.dt * 7) FX.embers(q, 1, 0.5);
    if (d < 1.2 && abs(f.p[1] - p.pos[1]) < 1.8 && !G.cut) this.take(p, q);
  },
  take(p, q) {
    this.fallen = null;
    if (p.flask < p.maxFlask) p.flask++;
    else p.healT = max(p.healT, 40);
    p.heat = max(p.heat, 14);
    p.flareK = 5;
    FX.flash(q, 2.6, [2.6, 1.4, 0.5], 0.5);
    FX.dome(q, 3, [1.6, 0.8, 0.25], 0.6);
    FX.embers(q, 30, 2.4);
    Snd.play('flareUp', { p: q, v: 0.8, r: 0.9 });
    UI.note({ title: 'Your own light', text: 'You left it here when you drowned. It gives you one more drink, and it sets your anchor on fire for a while.', secs: 4.5 });
    Bus.emit('ownlight', {});
    Save.soon('ownlight');
  },
};
Save.part('answer', {
  save: () => ({ fallen: Answer.fallen }),
  load(o) {
    Answer.clear();
    const f = o && o.fallen;
    Answer.fallen = f && Array.isArray(f.p) && f.p.every(Number.isFinite) ? f : null;
  },
  fresh() {
    Answer.clear();
    Answer.fallen = null;
  },
});
Bus.on('frame', () => Answer.frame());
Bus.on('death', () => Answer.fell(G.player), -1);
