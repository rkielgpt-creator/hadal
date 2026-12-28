// ───────────────────────── the Misrun: what else can be done with two hands and twenty seconds (casting.js) ─────────────────────────
//   clutch   it has your ankles, and it is hot. Tear yourself loose, before she sees that you are standing still (Pact)
//   tumble   over on its side and at you like a log, and past you. Go over it or out of its way: it cannot steer
//   retch    it coughs up some of what it is made of. It has less time for every one of these
//   swell    beaten nearly to pieces and still hot, it curls round what is left, and glows. Finish it, or go away from there
{
  const all = CST_ALL,
    K = (n, d, keys, o) => (CST_MOVES[n] = CST.clip(n, d, CST_ON, keys, o)),
    HOLD = { y: 0.05, z: -0.1, pitch: 84, arch: -6, neck: -30, head: [-36, 0, 0], kL: 1, kR: 1, L: [0.1, 0.13, 0.94], R: [-0.1, 0.13, 0.94], wL: [0, 0, 0], wR: [0, 0, 0], el: [24, 24], grip: [0.9, 0.9] },
    LOG = { y: 0.13, z: -0.42, pitch: 87, arch: 6, side: [0, 0], neck: 8, head: [16, 0, 0], kL: 1, kR: 1, L: [0.17, 0.2, 0.34], R: [-0.17, 0.2, 0.34], el: [10, 10], grip: [0.8, 0.8] };
  K('clutch', 2.1, [
    [0, all],
    [0.3, { y: 0.07, z: -0.44, pitch: 73, arch: 8, neck: -24, head: [-34, 0, 6], kL: 1, kR: 1, L: [0.52, 0.34, 0.34], R: [-0.52, 0.34, 0.34], wL: [-34, 0, 0], wR: [-34, 0, 0], el: [40, 40], grip: [-0.8, -0.8] }],
    [0.58, { z: -0.52, pitch: 77, arch: 12, L: [0.58, 0.32, 0.22], R: [-0.58, 0.32, 0.22], head: [-38, 0, -6] }],
    [0.72, { ...HOLD, L: [0.28, 0.14, 0.98], R: [-0.28, 0.14, 0.98], grip: [-0.4, -0.4] }],
    [0.82, HOLD],
    [1.25, { ...HOLD, arch: 2, head: [-26, 0, 8] }],
    [2.1, all],
  ], { root: [[0, 0], [0.5, -0.08], [0.76, 0.95], [0.9, 1.0]], reach: 0.42, stop: 0, hit: [[0.68, 0.86]], dmg: 3, kind: 'light', parry: false, peak: 0.5, release: 0.58, hold: 0.3, trail: false, swing: false, pact: 0.9,
    use: { near: 0, far: 1.9, arc: 0.6, w: 0.85, cost: 14, cool: 11, tags: ['stop', 'answer'], when: () => !G.player.held } });
  K('hang', 2.7, [
    [0, HOLD],
    [0.45, { ...HOLD, arch: 6, head: [-26, 0, 14], side: [6, 0] }],
    [0.95, { ...HOLD, arch: -10, head: [-40, 0, -12], side: [-6, 0] }],
    [1.45, { ...HOLD, arch: 6, head: [-26, 0, 12], side: [6, 0] }],
    [1.95, { ...HOLD, arch: -8, head: [-38, 0, -8] }],
    [2.7, all],
  ], { hit: [[2.62, 2.63]], edge: false, dmg: 0, parry: false, swing: false, holds: true, trail: false, hold: 0, track: 0, peak: 0.05, release: 0.1 });
  K('tumble', 2.5, [
    [0, all],
    [0.34, { y: 0.1, z: -0.5, pitch: 70, roll: 18, arch: 14, side: [-14, -10], neck: 0, head: [10, 10, 14], kL: 1, L: [0.34, 0.4, 0.2], el: [60, 50] }],
    [0.66, { ...LOG, roll: 34, y: 0.15 }],
    [1.62, { ...LOG, roll: -720 }],
    [1.8, { ...LOG, roll: -732, arch: 14 }],
    [2.02, { y: 0.06, z: -0.36, pitch: 76, roll: -720, arch: 8, neck: 10, head: [14, 0, 12], kL: 0, kR: 0, el: [60, 60] }],
    [2.5, { ...all, roll: -720 }],
  ], { spin: [[0.3, 0], [0.7, -90], [1.75, -90], [2.4, 0]], side: [[0, 0], [0.62, -0.15], [1.62, 4.1], [1.8, 4.3]], hit: [[0.74, 1.6]], dmg: 12, kind: 'slam', parry: false, body: true, peak: 0.5, release: 0.3, track: 0, hold: 0.2, trail: false, swing: false,
    use: { near: 1.4, far: 4.6, arc: 0.6, w: 0.85, cost: 22, cool: 9, tags: ['chase', 'opener', 'deny'] } });
  K('retch', 1.95, [
    [0, all],
    [0.36, { y: 0.09, z: -0.34, pitch: 58, arch: 20, neck: 20, head: [26, 0, 6], el: [60, 60] }],
    [0.52, { y: 0.1, pitch: 60, arch: 12, neck: 12, head: [16, 0, -8] }],
    [0.74, { z: -0.4, pitch: 53, arch: 28, neck: 26, head: [34, 0, 0], el: [64, 64] }],
    [0.88, { y: 0.11, z: -0.18, pitch: 50, arch: -32, neck: -30, head: [-26, 0, 0], el: [30, 30] }],
    [1.12, { y: 0.1, z: -0.22, pitch: 55, arch: -24, neck: -20, head: [-14, 0, 8] }],
    [1.95, all],
  ], { hit: [[0.87, 0.88]], edge: false, dmg: 0, parry: false, swing: false, trail: false, peak: 0.72, release: 0.8, track: 1.2, hold: 0.2,
    use: { near: 1.8, far: 7, arc: 0.6, w: 0.9, cost: 16, cool: 7, tags: ['chase', 'opener', 'deny'], when: m => m.f.heat > 0.5 } });
  K('swell', 2.0, [
    [0, all],
    [0.36, { y: 0.16, z: -0.2, pitch: 42, arch: 34, neck: 30, head: [40, 0, 0], kL: 1, kR: 1, L: [0.2, 0.34, 0.26], R: [-0.2, 0.32, 0.26], grip: [1, 1], el: [30, 30] }],
    [1.25, { y: 0.2, z: -0.16, pitch: 34, arch: 40, neck: 36, head: [46, 0, 0] }],
    [1.42, { y: 0.24, z: -0.06, pitch: 14, arch: -26, neck: -34, head: [-34, 0, 0], L: [0.68, 0.8, 0.06], R: [-0.68, 0.8, 0.06], grip: [-1, -1], el: [20, 20] }],
    [2.0, all],
  ], { hit: [[1.44, 1.45]], edge: false, dmg: 0, parry: false, swing: false, trail: false, peak: 1.2, release: 1.25, track: 0, hold: 0, armour: true,
    use: { near: 0, far: 2.6, arc: 3.2, w: 2.2, cost: 0, cool: 99, tags: ['answer', 'behind', 'patient'], when: m => m.f.heat > 0.22 && m.f.hp < m.f.maxHp * 0.42 } });
  const P = Casting.prototype, { over, onLanded, weapon } = P;
  P.weapon = function (m) {
    const k = this.sk;
    if (m.name === 'clutch') return [[k.P[9], k.attach(10, [0.44, -0.14, 0.05]), 0.24], [k.P[14], k.attach(15, [-0.44, -0.16, 0.03]), 0.24]];
    if (m.name === 'tumble') return [k.P[1], k.attach(5, [0, 0.95, 0]), 0.24];
    return weapon.call(this, m);
  };
  P.onLanded = function (m, ...a) {
    onLanded.call(this, m, ...a);
    const p = G.player;
    if (m.name !== 'clutch' || p.dead) return;
    const at = [p.pos[0], p.pos[1] + 1.02, p.pos[2]];
    if (this.grips({ at: () => at, yaw: () => this.yaw + PI, dur: 2.1, need: 6 })) this.perform('hang', { sure: true, wind: 1, hold: 0, rec: 1 });
  };
  P.over = function (P_, dt) {
    over.call(this, P_, dt);
    const m = this.clip, p = G.player;
    if (this.state !== 'attack' || !m) return;
    if (m.name === 'hang' && this.holding) {
      [0.4, 0.95, 1.5].forEach((t, i) => this.at(t, 'burn' + i, () => {
        if (this.heat < 0.2) return;
        p.takeHit({ dmg: 4 * (this.might || 1), kind: 'light', foe: this, parry: false, from: this.pos });
        FX.embers([p.pos[0], p.pos[1] + 0.2, p.pos[2]], 8, 1.2, [2.2, 0.7, 0.14]);
        Snd.play('sizzle', { p: p.pos, v: 0.5 * this.heat, r: 1.2 });
      }));
    } else if (m.name === 'tumble') {
      this.at(0.7, 'over', () => Snd.play('castingFall', { p: this.pos, v: 0.6 }));
      [0.98, 1.24, 1.5].forEach((t, i) => this.at(t, 'turn' + i, () => {
        Snd.play('castingHand', { p: this.pos, v: 0.9, r: 0.7 });
        if (this.heat > 0.4) Scald.pour(this.pos[0], this.pos[2], 0.26, { foe: this, dmg: 4, time: 1.5 });
      }));
    } else if (m.name === 'retch') {
      const q = this.sk.attach(5, [0, 0.96, 0.12]), k = smooth(0.2, 0.8, this.ct) * (this.ct < 0.9 ? 1 : 0);
      if (k > 0) FX.glows.push({ p: q, s: 0.1 + 0.16 * k, c: vmul([2.4, 0.9, 0.2], k * 0.7) });
      this.at(0.3, 'heaves', () => Snd.play('castingWind', { p: q, r: 0.8 }));
      this.at(0.88, 'up', () => {
        Snd.play('castingAtk', { p: q, r: 0.85 });
        Gobs.throw(this, q, { speed: 7.5, up: 0.5, r: 0.13, dmg: 10 * (this.might || 1), c: [2.6, 1.05, 0.22], k: 1, scald: [2.4, 0.55] });
        this.heat = max(0.05, this.heat - 0.12);
      });
    } else if (m.name === 'swell') {
      const k = smooth(0.1, 1.3, this.ct), c = this.core();
      this.at(0.2, 'groans', () => Snd.play('castingHurt', { p: c, r: 0.7 }));
      FX.glows.push({ p: c, s: 0.25 + 0.7 * k * (0.8 + 0.2 * sin(this.ct * (14 + 30 * k))), c: vmul([2.6, 0.9, 0.16], 0.25 + 0.75 * k) });
      if (random() < dt * 50 * k) FX.embers(c, 1, 1.4);
      this.at(1.42, 'bursts', () => {
        const r = this.blast([this.pos[0], this.pos[1], this.pos[2]], 1.75, { dmg: 17 * (this.might || 1), kind: 'slam' });
        FX.flash(c, 2.6, [2.6, 1.1, 0.3], 0.25);
        G.light(c, [6, 2.2, 0.5], 8, 0.4);
        G.shake(0.35);
        this.hp = 0;
        this.die({ p: c, dir: [0, 0.7, 0], heavy: true, far: 1.7, to: r === 'hit' || dist2(p.pos, this.pos) > 5 ? null : vadd(p.pos, [0, 0.9, 0]) });
      });
    }
  };
}
