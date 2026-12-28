// ───────────────────────── Vael and Vesper: what the one in the dark can do (sisters.js) ─────────────────────────
// She cannot see you, and she cannot come after you. But she stands behind you, and if you back into her she feels who it is.
//   yoke    Vael: the pole goes over your head and across your chest, from behind
//   crush   Vesper: both arms, and off your feet
// Then she calls out, and the one with the lamp comes and does the rest (keep). It is over when you have fought your way out, or when the blow falls: she lets
// go for that. So: know where the other one is, and do not roll back without looking.
{
  const FEEL = { far: 2.15, slow: 0.4, cool: 14 }, // metres from her, how long you have to have been there, and until she tries it again
    THEN = { bass: [['toll', 0, 3.3], ['cast', 2.3, 5.6]], treble: [['snuff', 0.8, 2.9], ['pike', 1.9, 5.4]] };
  const V = SIS_STAND.treble.dark, B = SIS_STAND.bass.dark,
    vk = { rh: [-0.3, 0.02, 0.4], sw: [88, 2], lh: [0.36, 0.02, 0.4], la: [100, 0], ch: [6, 0, 0], hipR: [2, 0, 0], hip: [0, -0.13, 0.02], hd: [-6, 0, 16], lf: [0.13, 0, 0.26], rf: [-0.16, 0, -0.22], rfR: [-26, 14] },
    bk = { rh: [0.02, -0.02, 0.46], sw: [-6, -60], lh: [0, 0.04, 0.44], la: [150, 0], ch: [4, 0, 0], hipR: [2, 0, 0], hip: [0, -0.12, 0.04], hd: [-10, 0, 18], lf: [0.2, 0, 0.2], rf: [-0.2, 0, -0.18] },
    grab = { reach: 0.6, stop: 0.15, dmg: 4, kind: 'light', hug: true, trail: false, swing: false, hold: 0.2, peak: 0.6, release: 0.66 };
  SIS_MOVES.treble.yoke = new Clip('yoke', 1.95, P_SIS.treble.dark, [
    [0, V],
    [0.3, { rh: [-0.54, 0.02, 0.02], sw: [40, 30], lh: [0.56, 0.02, 0.06], ch: [0, -8, 0], hip: [0, -0.1, -0.08], hd: [2, 12, 14] }],
    [0.64, { rh: [-0.56, 0.42, 0.0], sw: [84, 8], lh: [0.6, 0.42, 0.02], la: [90, 30], ch: [-13, 0, 0], hip: [0, -0.05, -0.14], hd: [-8, 0, 10] }],
    [0.8, { rh: [-0.36, 0.26, 0.56], sw: [88, 4], lh: [0.4, 0.26, 0.56], la: [100, 0], ch: [14, 0, 0], hip: [0, -0.17, 0.12], hd: [-4, 0, 14], lf: [0.12, 0, 0.36] }],
    [0.96, vk],
    [1.35, vk],
    [1.95, V],
  ], { ...grab, root: [[0, 0], [0.55, -0.1], [0.82, 0.85], [1, 0.9]], hit: [[0.72, 0.9]] });
  SIS_MOVES.bass.crush = new Clip('crush', 1.95, P_SIS.bass.dark, [
    [0, B],
    [0.34, { rh: [-0.7, -0.1, 0.0], sw: [-60, -30], lh: [0.7, -0.06, 0.04], la: [60, 10], ch: [8, 0, 0], hip: [0, -0.2, -0.1], hd: [-10, 0, -10] }],
    [0.66, { rh: [-0.74, 0.12, -0.04], sw: [-80, -20], lh: [0.76, 0.16, 0], la: [80, 20], ch: [-8, 0, 0], hip: [0, -0.18, -0.16], hd: [-14, 0, 0] }],
    [0.82, { rh: [-0.4, -0.06, 0.5], lh: [0.42, -0.02, 0.5], la: [130, 0], ch: [22, 0, 0], hip: [0, -0.26, 0.14], hd: [-20, 0, 10], lf: [0.2, 0, 0.42] }],
    [0.98, bk],
    [1.35, bk],
    [1.95, B],
  ], { ...grab, root: [[0, 0], [0.55, -0.1], [0.84, 0.75], [1, 0.8]], hit: [[0.74, 0.92]], armour: true });
  for (const [v, k, D] of [['treble', vk, V], ['bass', bk, B]])
    SIS_MOVES[v].keep = new Clip('keep', 2.5, P_SIS[v].dark, [
      [0, k],
      [0.5, { ch: [-6, 6, 4], hip: [0.03, -0.08, -0.04], hd: [-12, 0, 18] }],
      [1.0, { ch: [0, -8, -5], hip: [-0.03, -0.1, -0.02], hd: [-8, 0, 12] }],
      [1.5, { ch: [-6, 6, 4], hip: [0.03, -0.08, -0.04] }],
      [1.9, { ch: [2, 0, 0], hip: [0, -0.12, -0.02] }],
      [2.06, { rh: [-0.42, 0, 0.58], lh: [0.44, 0, 0.58], ch: [20, 0, 0], hip: [0, -0.18, 0.12] }],
      [2.5, D],
    ], { hit: [[2.45, 2.46]], edge: false, dmg: 0, swing: false, holds: true, trail: false, parry: false, hold: 0, track: 0, peak: 0.05, release: 0.1, armour: true });
  // what of the rest is for somebody who rolls, who strings his blows together, who drinks (kit_wits.js)
  for (const [t, L] of [['catch', ['reap', 'mow', 'wheel', 'whirl']], ['stop', ['kick', 'barge', 'thump']], ['deny', ['hook', 'pike', 'cast', 'drag']]])
    for (const k of L) for (const v in SIS_MOVES) if (SIS_MOVES[v][k] && SIS_MOVES[v][k].use) SIS_MOVES[v][k].use.tags.push(t);
  const P = Twolight.prototype, { weapon, onLanded, fight, update } = P;
  P.weapon = function (m, i) {
    if (!m.hug) return weapon.call(this, m, i);
    const p = this.rig.P;
    return [[p[8], p[9], 0.2], [p[12], p[13], 0.2], [p[3], vlerp(p[9], p[13], 0.5), 0.14]];
  };
  P.onLanded = function (m, ...a) {
    if (!m.hug) return onLanded && onLanded.call(this, m, ...a);
    const p = G.player, o = this.sister(), y = this.rig.bind[3][1], up = this.vael ? 0.0 : 0.14;
    if (p.dead || !this.grips({ at: () => this.rig.attach(3, [0, y + up, 0.4]), yaw: () => this.yaw, dur: 2.05, need: 8 })) return;
    this.perform('keep', { sure: true, wind: 1, hold: 0, rec: 1 });
    this.called = 1;
    Snd.play('sisterAlone', { p: this.pos, r: this.note * 1.25, v: 0.9 });
    if (o) this.yields = o;
  };
  P.fight = function (dt) {
    const o = this.sister(), p = G.player;
    if (o && !this.busy && !o.busy && G.bossF !== this && !this.passing && !o.passing && !p.dead && !p.held && !G.cut && !(this.pair && this.pair.haul >= 0)) {
      const near = dist2(this.pos, p.pos) < FEEL.far && p.state !== 'roll', due = G.time - (this.lastFelt || -99) > FEEL.cool;
      this.backed = near && due ? (this.backed || 0) + dt : max(0, (this.backed || 0) - 2 * dt);
      if (near && due) {
        // she stops feeling about, and turns to where the breathing is
        const w = this.want;
        w.x = w.z = 0;
        w.yaw = yawOf(this.pos, p.pos);
        w.turn = 3.4;
        if (this.backed > FEEL.slow && abs(this.ang()) < 0.7) {
          this.backed = 0;
          this.lastFelt = G.time;
          this.perform(this.vael ? 'yoke' : 'crush', { sure: true });
        }
        return;
      }
    }
    fight.call(this, dt);
  };
  P.update = function (dt) {
    update.call(this, dt);
    const o = this.yields, p = G.player;
    if (!o) return;
    // the other one comes. When it falls, he is let go of, and she is out of the way
    if (this.dead || o.dead || !this.holding) {
      this.yields = null;
      return;
    }
    if (this.called && o.state === 'fight') {
      const d = o.dist(), m = THEN[o.vael ? 'treble' : 'bass'].find(([n, a, b]) => o.moves[n] && d >= a && d <= b);
      if (m && abs(o.ang()) < 0.7) (this.called = 0), o.perform(m[0], { sure: true });
      else o.want && ((o.want.yaw = yawOf(o.pos, p.pos)), (o.want.turn = 4));
    } else if (o.state === 'attack' && o.clip && o.clip.hit && o.ct > o.clip.hit[0][0] - 0.04) {
      this.yields = null;
      p.release(false);
      p.inv = 0;
    }
  };
}
