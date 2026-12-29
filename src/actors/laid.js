// ───────────────────────── the anchor laid down, and called back ─────────────────────────
// He can leave his anchor lying on something that wants a weight, and walk away without it. He strikes nothing then; but whichever button would strike brings it
// flying back to his hand, along its chain and through whoever is in the way. p.laid: { p, q, on(there) told when it comes and goes }
Object.assign(Player.prototype, {
  layDown(p, q, on) {
    if (this.laid || this.cast.on || this.state !== 'move') return false;
    const yaw = this.yaw;
    this.start('leaveA', 14);
    G.after(0.5, () => {
      if (this.dead || this.laid || this.cast.on) return;
      this.laid = { p: p.slice(), q: q || qeuler(PI / 2 - 0.12, yaw, 0.3), on, t: 0 };
      this.body.swordFree = { p: this.laid.p, q: this.laid.q, k: 1 };
      Snd.touches('iron', { p, v: 0.8, r: 0.8 });
      G.shake(0.15);
      if (on) on(true);
      if (!G.did.laid && Opt.get('hints')) (G.did.laid = 1), UI.note({ title: 'You’ve left your anchor there', text: 'Any button that strikes or throws calls it back to your hand.', secs: 7, now: true });
    });
    return true;
  },
  // hard: at once and without the flight (he drowned, he was carried off somewhere else)
  callBack(hard) {
    const l = this.laid, c = this.cast;
    if (!l) return false;
    this.laid = null;
    if (l.on) l.on(false);
    if (hard || this.dead || dist2(l.p, this.pos) > 60) {
      this.body.swordFree = null;
      return true;
    }
    Object.assign(c, { phase: 'back', thrown: true, from: l.p.slice(), o: l.p.slice(), q: l.q, d: vnorm(vsub(this.rig.swordP, l.p)), t: 0, hold: 0.16, roll: 0, wave: 0, f: null, h: null, broke: false });
    this.start('castB', 14);
    Snd.play('castWhirl', { p: this.pos, v: 0.7 });
    // whoever stands in its way
    const n = 12, seen = new Set();
    for (let i = 1; i <= n; i++) G.after(0.16 + (i / n) * clamp(vdist(l.p, this.pos) / 21, 0.14, 0.5), () => {
      if (c.phase !== 'back') return;
      for (const f of G.foes) if (!f.dead && !f.dormant && !f.gone && !seen.has(f) && vdist(f.core(), c.o) < 0.75 + f.r) {
        const w = vnorm(vsub(this.pos, f.pos));
        seen.add(f);
        f.hurt(15 * this.mods.dmg, 32 * this.mods.poise, { p: c.o.slice(), dir: w, swing: w, by: this, move: 'castB' });
        G.hitstop(0.03);
      }
    });
    return true;
  },
});
{
  const press = Player.prototype.press, reset = Player.prototype.reset, update = Player.prototype.update;
  Player.prototype.press = function (a) {
    if (this.laid && !this.held && (a === 'atk' || a === 'heavy' || a === 'cast')) return void (this.state === 'move' && this.callBack());
    return press.call(this, a);
  };
  Player.prototype.reset = function (...a) {
    if (this.laid) this.callBack(true);
    return reset.apply(this, a);
  };
  Player.prototype.update = function (dt, I) {
    const l = this.laid;
    if (l) {
      l.t += dt;
      I.castHeld = I.atkHeld = I.heavyHeld = false;
      if (this.dead) this.callBack(true);
      else if (!this.body.swordFree) this.body.swordFree = { p: l.p, q: l.q, k: 1 };
      else (this.body.swordFree.k = 1), (this.body.swordFree.p = l.p), (this.body.swordFree.q = l.q);
    }
    return update.call(this, dt, I);
  };
}
// ───── what his hands do at machines
{
  const G0 = HGUARD, all = { ...G0, x1: [0], x2: [0] }, K = (n, d, k, o = {}) => (HC[n] = new Clip(n, d, P_READY, [[0, all], ...k, [d, all]], o));
  // the fluke of the anchor set into the drum, and all of him on the shank: up, and down
  K('heave', 1.05, [
    [0.2, { rh: [-0.16, 0.16, 0.5], sw: [-30, 4], x1: [1], ch: [-6, -8, 2], hipR: [-2, -10, 0], hip: [0, -0.05, -0.04], hd: [2, 6, 0], lf: [0.17, 0, 0.2], rf: [-0.17, 0, -0.24] }],
    [0.42, { rh: [-0.12, 0.02, 0.56], sw: [4, 2], x1: [1], ch: [12, 0, 0], hipR: [10, 0, 0], hip: [0.01, -0.16, 0.08], hd: [4, 0, 0] }],
    [0.62, { rh: [-0.1, -0.3, 0.46], sw: [42, 0], x1: [1], ch: [30, 6, 0], hipR: [18, 6, 0], hip: [0.01, -0.27, 0.12], hd: [6, -4, 0], lf: [0.18, 0, 0.3], rf: [-0.17, 0, -0.26], rfR: [-34, 10] }],
    [0.78, { rh: [-0.12, -0.3, 0.42], sw: [44, -2], x1: [0.8], ch: [26, 4, 0], hipR: [16, 2, 0], hip: [0, -0.24, 0.08], hd: [2, 0, 0] }],
  ], { root: [[0, 0], [0.3, 0.05], [0.62, 0.1]], cancel: 0.74, lag: 0.5 });
  // down on one knee, and the anchor out of his hand
  K('leaveA', 1.1, [
    [0.24, { rh: [-0.2, -0.16, 0.44], sw: [20, -40], x1: [0.6], ch: [18, -4, 0], hipR: [12, -6, 0], hip: [0, -0.2, 0.02], hd: [12, 4, 0], lh: [0.2, -0.2, 0.4] }],
    [0.5, { rh: [-0.1, -0.42, 0.5], sw: [60, -60], x1: [0.4], ch: [38, 0, 0], hipR: [22, 0, 0], hip: [0, -0.42, 0.04], hd: [16, 0, 0], lf: [0.16, 0, 0.32], rf: [-0.14, 0, -0.28], rfR: [-6, 48] }],
    [0.68, { rh: [-0.16, -0.36, 0.44], ch: [30, -2, 0], hipR: [18, -2, 0], hip: [0, -0.34, 0.02], hd: [8, 2, 0], x1: [0] }],
  ], { cancel: 0.9, lag: 0.5 });
  // one pull at a rope that hangs before him
  K('pullR', 0.62, [
    [0.14, { rh: [-0.06, 0.42, 0.36], sw: [-150, 30], ch: [-8, -6, 0], hd: [-24, 8, 0], hip: [0, -0.04, 0.02], lh: [0.04, 0.4, 0.4] }],
    [0.3, { rh: [-0.08, -0.06, 0.38], sw: [-120, 20], ch: [16, -2, 0], hipR: [10, -4, 0], hip: [0, -0.2, 0.02], hd: [-6, 4, 0], lh: [0.06, -0.08, 0.4] }],
    [0.42, { rh: [-0.14, -0.04, 0.34], sw: [-60, 0], ch: [10, -6, 0], hip: [0, -0.14, 0.01], lh: [0.12, -0.02, 0.4] }],
  ], { cancel: 0.4, chain: 0.4, lag: 0.3 });
}
