// ───────────────────────── Tamsin: what the empty hand is for (tamsin_moves.js) ─────────────────────────
//   seize    in the second half of the fight her left hand is free. Open and slow, and low: go back, or go under it
//   hearth   whoever she has by the harness she holds up before the furnace, and opens the door. She only wants to see what he is made of. Three breaths of it, and
//            then he is put down, a long way off. Fight your way out and it is she who burns her fingers
{
  const al2 = TAM_ALL2,
    K2 = (n, d, keys, o) => (TAM_MOVES[n] = TAM.clip(n, d, TAM_ON2, keys, o)),
    HELD = { two: 0, L: [0.16, 1.98, 1.06], elL: 70, wL: [-20, 0, -20], fist: 1, R: [-0.96, 1.72, 0.0], ham: [24, -120, 0], elR: 50 };
  K2('seize', 1.95, [
    [0, al2],
    [0.32, { hip: [0.06, -0.12, -0.08], hipR: [4, 18, 0], back: [8, 30, 4], head: [-10, -34, 0], jaw: 10, two: 0, L: [1.02, 2.0, 0.12], elL: 46, wL: [0, 0, 20], fist: 0.1, R: [-0.88, 1.68, 0.2], ham: [36, -120, 0], elR: 44, puff: 0.8 }],
    [0.7, { hip: [0.08, -0.16, -0.16], hipR: [2, 26, 0], back: [2, 40, 6], head: [-6, -46, 0], jaw: 18, two: 0, L: [1.12, 1.9, -0.2], elL: 40, wL: [10, 0, 30], fist: 0, puff: 1.8, heat: 1.6, door: 0.1 }],
    [0.84, { hip: [0, -0.24, 0.12], hipR: [12, 0, 0], back: [20, 6, 0], head: [-18, -6, 0], jaw: 30, two: 0, L: [0.84, 1.5, 0.94], elL: 58, wL: [-20, 0, 0], fist: 0, lf: [0.29, 0, 0.55] }],
    [0.96, { hip: [-0.04, -0.26, 0.16], hipR: [13, -14, 0], back: [24, -14, -3], head: [-20, 14, 0], two: 0, L: [0.3, 1.42, 1.16], elL: 72, wL: [-30, 0, -20], fist: 0.4 }],
    [1.12, { hip: [-0.05, -0.22, 0.14], back: [21, -20, -3], head: [-16, 22, 0], jaw: 8, two: 0, L: [0.0, 1.5, 0.98], elL: 78, wL: [-30, 0, -26], fist: 0.9, heat: 0.6, door: 0 }],
    [1.95, al2],
  ], { root: [[0, 0], [0.7, -0.12], [0.98, 1.2], [1.2, 1.25]], reach: 0.98, stop: 0.3, hit: [[0.84, 1.08]], dmg: 6, kind: 'light', uses: 'armL', peak: 0.68, release: 0.74, hand: 1, hold: 0.25, trail: false,
    use: { near: 0, far: 2.7, arc: 0.7, w: 0.9, cost: 20, cool: 17, tags: ['patient', 'stop', 'answer'], when: m => two(m) && !G.player.held && G.player.hp > 16 } });
  K2('hearth', 3.3, [
    [0, { ...al2, hip: [-0.05, -0.2, 0.12], hipR: [10, -8, 0], back: [18, -10, 0], head: [-14, 10, 0], jaw: 10, ...HELD, L: [0.1, 1.5, 1.04] }],
    [0.42, { hip: [0, -0.1, -0.02], hipR: [2, 0, 0], back: [2, 0, 0], head: [4, 0, 0], jaw: 6, ...HELD, puff: 1.4, heat: 1.6, door: 0.1 }],
    [0.62, { hip: [0, -0.1, -0.05], back: [-3, 0, 0], head: [8, 0, 4], jaw: 26, ...HELD, puff: 0.4, heat: 3, door: 1.1 }],
    [1.2, { hip: [0.02, -0.12, -0.04], back: [0, 3, 2], head: [12, 0, 8], jaw: 20, ...HELD, L: [0.14, 1.94, 1.02], puff: -1, heat: 2.6, door: 1.05 }],
    [1.8, { hip: [-0.02, -0.12, -0.04], back: [-2, -3, -2], head: [10, 0, -6], jaw: 24, ...HELD, puff: -1.6, heat: 2.6, door: 1.05 }],
    [2.3, { hip: [0.06, -0.12, -0.12], hipR: [0, 20, 0], back: [-4, 28, 4], head: [2, -28, 0], jaw: 10, ...HELD, L: [0.78, 2.06, 0.5], puff: 0.6, heat: 0.8, door: 0.3 }],
    [2.52, { hip: [-0.02, -0.18, 0.12], hipR: [8, -12, 0], back: [16, -16, -3], head: [-12, 14, 0], jaw: 20, ...HELD, L: [0.2, 1.76, 1.2], fist: 0, puff: -0.6, heat: 0.4, door: -0.02 }],
    [3.3, al2],
  ], { feet: 1, hit: [[3.2, 3.21]], edge: false, dmg: 0, parry: false, swing: false, holds: true, trail: false, hold: 0, track: 0, peak: 0.05, release: 0.1, armour: 1 });
  // what of the rest is for somebody who rolls, who strings his blows together, who drinks (kit_wits.js)
  for (const [t, L] of [['catch', ['back', 'low', 'low2', 'third', 'toll']], ['stop', ['stamp', 'claw', 'blast']], ['deny', ['lob', 'fling', 'stream', 'leap']]])
    for (const k of L) if (TAM_MOVES[k] && TAM_MOVES[k].use) TAM_MOVES[k].use.tags.push(t);
  function two(m) {
    return m.f.phase === 2;
  }
  const P = Tamsin.prototype, { onLanded, weapon } = P;
  P.weapon = function (m, i) {
    const w = weapon.call(this, m, i);
    if (m.name === 'seize' && w) w[2] = 0.27; // it is open
    return w;
  };
  P.onLanded = function (m, ...a) {
    if (m.name !== 'seize' || G.player.dead) return onLanded && onLanded.call(this, m, ...a);
    if (!this.grips({ at: () => vadd(this.lp || this.core(), [0, -0.12, 0]), dur: 2.6, need: 10 })) return;
    this.perform('hearth', { sure: true, wind: 1, hold: 0, rec: 1 });
    Snd.play('tamsinHeave', { p: this.pos, r: 1.1 });
  };
  P.on_hearth = function (dt) {
    const p = G.player, t = this.ct, a = this.hearth;
    this.at(0.6, 'open', () => this.clang(true));
    this.at(2.5, 'shut', () => this.clang(false));
    if (this.holding && t > 0.62 && t < 2.2) {
      this.flame(a, this.maw(0.06), 0.4 * smooth(0.62, 0.8, t) * (1 - smooth(1.95, 2.2, t)), dt, 0.7);
      [0.85, 1.35, 1.85].forEach((q, i) => this.at(q, 'burns' + i, () => p.takeHit({ dmg: 6 * (this.might || 1), kind: 'light', foe: this, parry: false, from: a })));
    }
    this.at(2.44, 'away', () => {
      if (!this.holding) return;
      const d = dirY(this.yaw);
      p.release(false);
      p.inv = 0;
      p.aloft = false;
      p.goT = 0.6;
      p.takeHit({ dmg: 7 * (this.might || 1), kind: 'slam', foe: this, parry: false, from: this.pos });
      p.v[0] = d[0] * 5;
      p.v[1] = d[2] * 5;
    });
  };
}
