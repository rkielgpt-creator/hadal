// ───────────────────────── the Haul Hounds: what they do together, and to somebody who thinks he knows them (hound.js, hound_moves.js) ─────────────────────────
//   bowl     past him at full gallop, shoulder first. It does not stop, and he does not stand
//   hurdle   over his head, round in its own length, and at his heels while he is still looking up
//   bay      stands off and barks at him, as it was taught to when it had something cornered. Whoever hears that should look behind him
//   scatter  turns its back on him and digs: silt in his eyes, and on the glass of his lantern
//   cling    from behind, paws on his shoulders, teeth in his collar. A roll throws it off (ride)
// Left alone, two that are awake run after each other, and take turns.
{
  const all = { x: 0, z: 0, roll: 0, side: 0, head: [0, 0, 0], tongue: 0, lf: [0, 0, 0], rf: [0, 0, 0], lh: [0, 0, 0], rh: [0, 0, 0], paw: [0, 0], hang: [0, 0], air: 0, slip: 0, ...HND_GUARD },
    K = (n, d, keys, o) => (HND_MOVES[n] = HND.clip(n, d, HND_ON, keys, o));
  // (its legs run by themselves: no paws in it)
  K('bowl', 2.15, [
    [0, all],
    [0.3, { front: -0.15, rear: -0.16, z: -0.12, arch: 20, neck: [38, 0], head: [0, 0, 0], ears: [70, -14], tail: [-20, 0], jaw: 6, bristle: 1 }],
    [0.56, { front: -0.19, rear: -0.24, z: -0.18, arch: 26, neck: [42, 0], ears: [80, -16], jaw: 16 }],
    [0.72, { front: -0.1, rear: -0.06, z: 0.05, arch: -8, neck: [48, 0], jaw: 40, tail: [16, 0] }],
    [1.0, { front: -0.09, rear: -0.04, roll: 9, side: 10, arch: -4, neck: [52, 16], head: [0, 10, 14], jaw: 52 }],
    [1.3, { front: -0.09, rear: -0.04, roll: 6, side: 6, neck: [50, 10], jaw: 20 }],
    [1.65, { front: -0.05, rear: -0.1, roll: 0, side: -12, arch: 8, neck: [34, -24], jaw: 12 }],
    [2.15, all],
  ], { root: [[0, 0], [0.52, -0.3], [0.66, 0], [1.5, 7.6], [1.9, 8.3]], swing: 'houndHeavy', stop: -9, wide: 0.42, hit: [[0.76, 1.42]], dmg: 9, kind: 'heavy', over: true, body: true, peak: 0.54, release: 0.7, hold: 0.35, track: 1.6,
    use: { near: 3, far: 7.6, arc: 0.5, w: 1.05, cost: 26, cool: 10, tags: ['chase', 'opener', 'edge'] }, cues: [{ at: 1.62, snd: 'houndLand', v: 0.6 }] });
  K('hurdle', 2.35, [
    [0, all],
    [0.24, { front: -0.1, rear: -0.18, z: -0.08, arch: 16, neck: [10, 0], ears: [50, 0], tail: [-20, 0], lh: [0.02, 0, 0.12], rh: [0.02, 0, 0.09], bristle: 1 }],
    [0.44, { front: -0.1, rear: -0.31, z: -0.16, arch: 24, neck: [-8, 0], head: [-10, 0, 0], ears: [30, 20], tail: [-34, 0], lh: [0.03, 0, 0.15], rh: [0.03, 0, 0.12] }],
    [0.54, { front: 0.24, rear: -0.04, z: 0.02, arch: -16, neck: [-10, 0], jaw: 20, lf: [0, 0.4, 0.14], rf: [0, 0.34, 0.2], lh: [0, 0, -0.14], rh: [0, 0, -0.12], paw: [40, 0], air: 0.1 }],
    [0.76, { front: 0.12, rear: 0.1, arch: 8, neck: [30, 0], jaw: 44, lf: [0, 0.34, 0.1], rf: [0, 0.38, 0.06], lh: [0, 0.34, -0.12], rh: [0, 0.36, -0.06], paw: [44, 50], air: 1.62, tail: [30, 0] }],
    [0.92, { front: -0.02, rear: 0.14, arch: -6, neck: [36, 0], jaw: 20, lf: [0, 0.16, 0.34], rf: [0.02, 0.2, 0.28], lh: [0, 0.32, -0.2], rh: [0, 0.34, -0.14], paw: [0, 50], air: 0.78 }],
    [1.06, { front: -0.19, rear: 0.04, z: 0, arch: 20, neck: [8, 0], lf: [0.03, 0, 0.14], rf: [0.03, 0, 0.22], lh: [0.02, 0.14, 0.12], rh: [0.02, 0.08, 0.2], paw: [0, 20], air: 0 }],
    [1.26, { front: -0.12, rear: -0.14, arch: 14, side: 46, neck: [16, 40], head: [0, 20, 0], jaw: 18, lf: [0.06, 0, 0.02], rf: [0, 0.05, 0.08], lh: [0.02, 0, 0.06], rh: [0.04, 0.03, 0.1], tail: [0, -40] }],
    [1.5, { front: -0.04, rear: -0.14, z: -0.12, side: 6, arch: 15, neck: [4, 0], head: [-4, 0, 14], jaw: 44, ears: [70, -10], tail: [-10, 10], lf: [0.02, 0, 0], rf: [0, 0.06, 0.06] }],
    [1.64, { front: -0.12, rear: -0.01, z: 0.14, arch: -14, side: 0, neck: [54, 0], head: [2, 0, 20], jaw: 56, lf: [0.02, 0.02, 0.22], rf: [0, 0, 0.28] }],
    [1.71, { z: 0.16, neck: [56, 0], head: [4, 0, 24], jaw: 2 }],
    [1.9, { z: 0.08, neck: [40, -10], head: [0, -6, -8], jaw: 4 }],
    [2.35, all],
  ], { paws: true, root: [[0, 0], [0.44, -0.2], [0.52, 0], [1.04, 3.2], [1.14, 3.35], [1.5, 3.3], [1.7, 4.1]], reach: -1.35, least: 0.55, most: 1.5, stop: -9, swing: 'houndBite', hit: [[0.6, 0.61], [1.58, 1.74]], dmg: [0, 11], peak: 0.44, release: 0.52, hold: 0.3, track: 2.4,
    use: { near: 0.9, far: 3.8, arc: 0.4, w: 0.95, cost: 28, cool: 12, tags: ['answer', 'opener', 'patient', 'follows'], when: m => m.f.sky() }, next: { back: 0.5, snaptwo: 0.6 }, link: 1.95, cues: [{ at: 0.5, snd: 'leap', v: 0.5, r: 1.2 }, { at: 1.05, snd: 'houndLand' }, { at: 1.7, snd: 'houndSnap' }] });
  K('bay', 2.5, [
    [0, all],
    [0.26, { front: 0.03, rear: -0.06, z: -0.05, arch: 6, neck: [2, 0], head: [-8, 0, 0], ears: [-14, 34], tail: [40, 0], bristle: 1, jaw: 4, lf: [0.05, 0, 0.1], rf: [0.05, 0, 0.12] }],
    ...[0.52, 1.0, 1.5].flatMap((t, i) => [
      [t - 0.1, { front: -0.12, rear: -0.02, z: -0.1, arch: 14, neck: [30, i % 2 ? 9 : -9], head: [8, 0, 0], jaw: 2, lf: [0.05, 0, 0.08], rf: [0.05, 0, 0.1] }],
      [t, { front: 0.17, rear: -0.09, z: 0.1, arch: -14, neck: [-22, i % 2 ? -9 : 9], head: [-20, 0, i % 2 ? 12 : -12], jaw: 74, lf: [0.05, 0.24, 0.14], rf: [0.05, 0.22, 0.18], tail: [56, 0] }],
      [t + 0.15, { front: -0.09, rear: -0.03, z: 0.06, arch: 8, neck: [16, 0], jaw: 16, lf: [0.05, 0, 0.16], rf: [0.05, 0, 0.18] }],
    ]),
    [2.0, { neck: [20, 0], jaw: 22, front: -0.05, z: 0 }],
    [2.5, all],
  ], { paws: true, hit: [[1.95, 1.98]], edge: false, swing: false, dmg: 0, hold: 0, track: 1.4, pact: 0.55, pactOnly: true,
    use: { near: 1.6, far: 6.5, arc: 0.7, w: 1.15, cost: 10, cool: 13, tags: ['group', 'patient'] }, cues: [0.5, 0.98, 1.48].map((at, i) => ({ at, snd: 'houndAtk', v: 1, r: 1 + 0.06 * i })) });
  K('scatter', 2.1, [
    [0, all],
    [0.16, { side: 40, neck: [20, 30], front: -0.06, rear: -0.04, arch: 10, tail: [10, -30], lf: [0.05, 0.05, 0], rh: [0.03, 0.05, 0.05] }],
    [0.42, { side: 0, arch: 18, front: -0.17, rear: 0.03, neck: [20, -36], head: [0, -40, 0], aim: 0.6, tail: [58, 0], lf: [0.07, 0, 0.1], rf: [0.07, 0, 0.14], lh: [0.02, 0, 0.16], rh: [0.02, 0, 0.12], bristle: 0.8 }],
    ...[0.6, 0.8, 1.0].flatMap((t, i) => [
      [t, i % 2 ? { rh: [0.03, 0.16, -0.36], lh: [0.02, 0, 0.18], roll: -5, rear: 0.05 } : { lh: [0.03, 0.16, -0.36], rh: [0.02, 0, 0.18], roll: 5, rear: 0.05 }],
      [t + 0.1, { rear: 0.01 }],
    ]),
    [1.22, { lh: [0.02, 0, 0.05], rh: [0.02, 0, 0.05], roll: 0, tail: [40, 0], front: -0.1 }],
    [1.5, { side: -36, neck: [20, -30], head: [0, 0, 0], aim: 1, arch: 8, tail: [10, 30] }],
    [2.1, all],
  ], { paws: true, spin: [[0.06, 0], [0.42, 176], [1.2, 176], [1.62, 352]], hit: [[0.56, 0.6], [1.04, 1.08]], edge: false, swing: false, dmg: 0, hold: 0, track: 0, release: 0.1,
    use: { near: 0.2, far: 2.6, arc: 0.8, w: 0.7, cost: 12, cool: 16, tags: ['escape', 'patient', 'stop'], score: () => (G.player.lampK > 0.6 ? 1.1 : 0.2) }, next: { back: 0.6, bowl: 0.3 }, link: 1.7 });
  K('cling', 1.6, [
    [0, all],
    [0.24, { front: -0.14, rear: -0.2, z: -0.1, arch: 18, neck: [28, 0], ears: [70, -10], tail: [-26, 0], jaw: 8, lh: [0.02, 0, 0.12], rh: [0.02, 0, 0.09], bristle: 1 }],
    [0.46, { front: -0.17, rear: -0.28, z: -0.16, arch: 24, neck: [32, 0], jaw: 18, lh: [0.03, 0, 0.15], rh: [0.03, 0, 0.12] }],
    [0.58, { front: 0.36, rear: -0.06, z: 0.04, arch: -18, neck: [4, 0], jaw: 50, lf: [0, 0.6, 0.16], rf: [0, 0.56, 0.2], lh: [0, 0, -0.12], rh: [0, 0, -0.1], air: 0.05 }],
    [0.74, { front: 0.42, rear: 0.04, z: 0.08, arch: -20, neck: [20, 0], jaw: 58, lf: [0, 0.8, 0.3], rf: [0, 0.76, 0.34], lh: [0, 0.1, -0.24], rh: [0, 0.12, -0.2], air: 0.2 }],
    [0.96, { front: -0.14, rear: 0, arch: 14, neck: [20, 0], jaw: 10, lf: [0.03, 0, 0.14], rf: [0.03, 0, 0.2], lh: [0.02, 0, 0.1], rh: [0.02, 0, 0.12], air: 0 }],
    [1.6, all],
  ], { paws: true, root: [[0, 0], [0.46, -0.2], [0.54, 0], [0.84, 2.1], [1, 2.3]], swing: 'houndBite', reach: 0.35, least: 0.3, most: 1.5, stop: 0, hit: [[0.6, 0.84]], dmg: 4, parry: false, peak: 0.46, release: 0.54, hold: 0.2,
    use: { near: 0.6, far: 3.4, arc: 0.4, w: 1.5, cost: 24, cool: 12, tags: ['follows', 'punish'], when: m => m.f.behindHim(1.9) && !G.player.mired && !G.player.held } });
  // paws on his shoulders
  K('ride', 3.0, [
    [0, { front: 0.44, rear: -0.04, z: 0.02, arch: -6, neck: [30, 0], head: [6, 0, 20], jaw: 8, lf: [0.02, 0.82, 0.3], rf: [0.02, 0.78, 0.32], lh: [0.04, 0, 0.02], rh: [0.04, 0, -0.06], ears: [80, -14], tail: [-20, 0], bristle: 1, paw: [30, 0] }],
    ...[0.35, 0.7, 1.1, 1.5, 1.9, 2.3].map((t, i) => [t, { neck: [26 + 8 * (i % 2), i % 2 ? 26 : -26], head: [6, i % 2 ? 10 : -10, i % 2 ? 26 : -26], side: i % 2 ? 12 : -12, rear: i % 2 ? -0.12 : -0.02, z: i % 2 ? -0.06 : 0.03, lh: [0.04, 0, i % 2 ? 0.1 : -0.08], rh: [0.04, i % 2 ? 0.04 : 0, i % 2 ? -0.1 : 0.06], tail: [-10, i % 2 ? 30 : -30] }]),
    [2.5, { front: -0.1, rear: -0.06, z: -0.1, arch: 12, neck: [20, 0], head: [0, 0, 0], side: 0, lf: [0.03, 0, 0.14], rf: [0.03, 0, 0.2], lh: [0.02, 0, 0.1], rh: [0.02, 0, 0.12], paw: [0, 0], jaw: 20 }],
    [3.0, all],
  ], { paws: true, hit: [[2.3, 2.34]], edge: false, dmg: 0, parry: false, swing: false, hold: 0, track: 0, peak: 0.05, release: 0.1, next: { back: 1 }, link: 2.55 });

  const P = Hound.prototype, over = P.over, weapon = P.weapon, onLanded = P.onLanded, perform = P.perform, calm = P.calm, onMove = P.onMove;
  // is it behind his back? k: how far round, radians
  P.behindHim = function (k) {
    const p = G.player;
    return abs(wrapA(yawOf(p.pos, this.pos) - p.yaw)) > k;
  };
  // room over his head?
  P.sky = () => World.ceil(G.player.pos[0], G.player.pos[2], G.player.pos[1]) - G.player.pos[1] > 3.2;
  P.perform = function (name, o) {
    this.goesTo = random() < 0.5 ? 1 : -1;
    return perform.call(this, name, o);
  };
  P.weapon = function (m, i) {
    const K = this.sk;
    if (m.body) return [K.P[HND_B.hips], K.attach(HND_B.head, [0, 0.95, 0.75]), 0.2];
    if (m.name === 'hurdle' && !i) return null;
    return weapon.call(this, m, i);
  };
  P.onLanded = function (m, i) {
    if (m.name !== 'cling' || G.player.dead) return onLanded.call(this, m, i);
    this.rides = true;
    this.perform('ride', { sure: true, hold: 0, wind: 1, rec: 1 });
    G.player.mired = { by: this, k: 0.5 };
    if (Pact.on && Pact.on.by !== this) return;
    Pact.offer(this, { pact: 0.4 });
  };
  P.onMove = function (name) {
    onMove.call(this, name);
    if (name !== 'ride') this.letsGo();
  };
  P.letsGo = function (thrown) {
    const p = G.player;
    if (p.mired && p.mired.by === this) p.mired = null;
    if (!this.rides) return;
    this.rides = false;
    if (thrown && !this.dead) {
      this.reel({ dir: dirY(p.yaw + PI), p: this.core() }, 1.7);
      Snd.play('houndHurt', { p: this.pos, v: 0.7 });
    }
  };
  P.over = function (P_, dt) {
    const m = this.clip, p = G.player;
    this.r = this.state === 'attack' && m && m.name === 'hurdle' && this.ct > 0.5 && this.ct < 1.02 ? 0.05 : 0.36;
    this.girth = 0.36;
    if (this.rides && !(this.state === 'attack' && m && m.name === 'ride')) this.letsGo();
    over.call(this, P_, dt);
    if (this.state !== 'attack' || !m) return;
    if (m.name === 'ride' && this.rides) {
      // where he goes, it goes
      if (this.ct > 2.36 || p.dead || p.climb || p.aloft) return this.letsGo();
      if (p.state === 'roll' || p.state === 'back' || p.flareK > 0.5) return this.letsGo(true);
      const s = sin(p.yaw), c = cos(p.yaw), k = 1 - exp(-16 * dt);
      this.go2((p.pos[0] - s * 0.72 - this.pos[0]) * k, (p.pos[2] - c * 0.72 - this.pos[2]) * k, dt);
      this.yaw = dampA(this.yaw, p.yaw, 12, dt);
      [0.6, 1.2, 1.8].forEach((t, i) =>
        this.at(t, 'worry' + i, () => {
          p.takeHit({ dmg: 3.5, kind: 'light', foe: this, parry: false, from: this.pos });
          Snd.play(i ? 'houndPull' : 'houndHaul', { p: this.pos, v: 0.8, r: rnd(1, 1.15) });
        }),
      );
    } else if (m.name === 'scatter') {
      [0.58, 0.78, 0.98].forEach((t, i) =>
        this.at(t, 'dig' + i, () => {
          const y = this.yaw + PI, q = vadd(this.pos, vmul(dirY(y), 0.55)), wet = q[1] < 0;
          Snd.play(wet ? 'stepWet' : 'creepSilt', { p: q, v: 1, r: rnd(0.9, 1.2) });
          for (let n = 0; n < 14 * FX.q; n++) {
            const a = y + rnd(-0.42, 0.42), v = rnd(2.4, 6);
            FX.add({ p: [q[0], q[1] + rnd(0.05, 0.25), q[2]], v: [sin(a) * v, rnd(1.2, 3.4), cos(a) * v], t: 1, s: rnd(0.05, 0.16), c: wet ? [0.5, 0.6, 0.62] : [0.3, 0.27, 0.22], l: rnd(0.5, 1.1), d: 2.2, g: -5 });
          }
          FX.dust(vadd(q, vmul(dirY(y), 0.9)), 6, 0.7);
          const d = dist2(q, p.pos), a = abs(wrapA(yawOf(q, p.pos) - y));
          if (d < 2.7 && a < 0.6 && !p.dead && p.state !== 'roll' && abs(p.pos[1] - this.pos[1]) < 1) {
            p.lampK = min(p.lampK, 0.1 + 0.1 * i);
            if (!this.ev.eyes) (this.ev.eyes = 1), p.takeHit({ dmg: 2, kind: 'light', foe: this, parry: false, from: this.pos });
          }
        }),
      );
    }
  };
  const hurt = P.hurt, dispose = P.dispose, reset = P.reset;
  P.hurt = function (d, poise, h) {
    if (this.rides) (poise *= 1.6), this.letsGo();
    return hurt.call(this, d, poise, h);
  };
  P.dispose = function () {
    this.letsGo();
    dispose.call(this);
  };
  P.reset = function () {
    this.letsGo();
    reset.call(this);
  };
  // ───── nobody is there: one runs, the other runs after it, and when it has it they change places
  // Or they all go the round of the place, one behind another at a trot, and stop where something smells
  const Romp = { a: null, b: null, t: 0, next: 0, to: null, round: 0 };
  P.calm = function (dt) {
    const R_ = Romp, mine = R_.a === this || R_.b === this;
    if (Rounds.of(this)) {
      this.rest = '';
      this.restT = 3;
      if (Rounds.step(this, dt)) return;
    } else if (!mine && G.time > R_.round && this.rest === '' && Rounds.free(this)) {
      R_.round = G.time + 9;
      const L = G.foes.filter(o => o !== this && o instanceof Hound && Rounds.free(o) && o.rest !== 'sleep' && R_.a !== o && R_.b !== o && dist2(o.pos, this.pos) < 11);
      if (L.length && random() < 0.4 && Rounds.start([this, ...L.slice(0, 3)], { far: 18, n: 7, pace: 2.3, gap: 0.75, end: () => (R_.round = G.time + rnd(30, 70)) })) return Snd.play('houndIdle', { p: this.pos, v: 0.9, r: 1.1 });
    }
    if (!mine && !R_.a && this.rest === '' && G.time > R_.next && random() < dt * 0.25) {
      R_.next = G.time + 3;
      const o = G.foes.find(o => o !== this && o instanceof Hound && !o.roused && !o.dead && !o.dormant && o.state === 'calm' && o.rest !== 'sleep' && !o.prey && dist2(o.pos, this.pos) < 9);
      if (o) Object.assign(R_, { a: this, b: o, t: rnd(7, 13), to: null });
    }
    if (!mine) return calm.call(this, dt);
    const o = R_.a === this ? R_.b : R_.a, runs = R_.a === this;
    if (runs) R_.t -= dt;
    if (R_.t < 0 || o.dead || o.gone || o.roused || o.dormant || o.state !== 'calm' || o.prey || this.prey) {
      R_.next = G.time + rnd(20, 50);
      for (const f of [this, o]) if (!f.dead && !f.roused) (f.rest = random() < 0.6 ? 'sit' : ''), (f.restT = rnd(3, 7));
      this.shake();
      R_.a = R_.b = null;
      return;
    }
    const w = this.want, d = dist2(o.pos, this.pos);
    this.rest = '';
    let to = o.pos;
    if (runs) {
      if (!R_.to || dist2(R_.to, this.pos) < 0.9 || this.stuck > 0.25) {
        const a = yawOf(o.pos, this.pos) + rnd(-1.3, 1.3), q = [this.home.x + sin(a) * rnd(2, 5), 0, this.home.z + cos(a) * rnd(2, 5)];
        R_.to = World.walk(q[0], q[2], this.pos[1]) < -0.4 && abs(World.height(q[0], q[2], this.pos[1]) - this.pos[1]) < 0.8 ? q : [this.home.x, 0, this.home.z];
        if (random() < 0.4) Snd.play('houndIdle', { p: this.pos, v: 0.8, r: 1.15 });
      }
      to = R_.to;
    } else if (d < 0.95) {
      // got you
      Snd.play('houndSnap', { p: this.pos, v: 0.4, r: 1.2 });
      R_.a = this;
      R_.b = o;
      R_.to = null;
      o.push[0] += sin(this.yaw) * 1.6;
      o.push[1] += cos(this.yaw) * 1.6;
    }
    const a = yawOf(this.pos, to), v = this.speed.run * (runs ? (d < 2.2 ? 0.72 : 0.42) : 0.66) * smooth(2.4, 0.6, abs(wrapA(a - this.yaw)));
    w.yaw = a;
    w.turn = 1;
    w.x = sin(a) * v;
    w.z = cos(a) * v;
  };
}
