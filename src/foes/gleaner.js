// ───────────────────────── the Gleaner ─────────────────────────
// The net of the Drowned Parish, up on its own ropes, still gathering people in. It means well: anyone it finds below it is drowning.
// Six legs of laid line and a bundle of floats that hangs at the height of a sword. The two in front are hands, and everything it does it does
// with those, except the cast: then it lets go of the ground with all six at once.
//   mend   left alone it knots itself together again. Any good blow stops that
const GLE = new Dials({
  up: 1, // of the crown over where it hangs when it stands
  tilt: [2, 'deg'], // nod, lean
  turn: [1, 'deg'],
  heart: [2, 'deg'], // the bundle's own swing: forward, sideways
  drop: 1, // and how far it is let down, metres
  L: 3, // where the front hands go, in body space
  R: 3,
  kL: 1, // and how much they do, 0 when they walk
  kR: 1,
  open: 2, // fingers of left and right: -1 a fist, 0 at rest, 1 spread
  cast: 1, // all six hands off the ground and flung wide
  wide: 1, // the ring they stand in, against 1
  air: 1,
});
const GLE_ANG = [0.62, -0.62, 1.62, -1.62, 2.55, -2.55];
const GLE_AT = GLE_ANG.map(a => [sin(a) * 1.12, cos(a) * 1.12]);
const GLE_ON = GLE.pose({ up: 0, tilt: [6, 0], L: [0.66, 0.3, 1.15], R: [-0.66, 0.42, 1.05], kL: 0, kR: 0.75, open: [0.2, 0.5], wide: 1, drop: 0 }),
  GLE_EASE = GLE.pose({ up: 0.08, tilt: [0, 0], L: [0.6, 0.1, 0.9], R: [-0.6, 0.1, 0.9], open: [0, 0], wide: 0.92 });
const GLE_MOVES = {};
{
  const all = { up: 0, tilt: [6, 0], turn: [0], heart: [0, 0], drop: 0, L: [0.66, 0.3, 1.15], R: [-0.66, 0.42, 1.05], kL: 0, kR: 0.75, open: [0.2, 0.5], cast: 0, wide: 1, air: 0 },
    K = (n, d, keys, o) => (GLE_MOVES[n] = GLE.clip(n, d, GLE_ON, keys, o));
  K('notice', 1.7, [
    [0, { kR: 0, tilt: [0, 0] }],
    [0.25, { up: -0.12, tilt: [-4, 0], heart: [-10, 0], kR: 0 }],
    // the bundle swings round to look, though there is nothing in it to look with. Then both arms open
    [0.75, { up: 0.24, tilt: [-10, 5], heart: [18, 0], kL: 0, kR: 0, wide: 0.8 }],
    [1.05, { up: 0.3, tilt: [-12, 0], L: [1.25, 1.5, 0.9], R: [-1.25, 1.5, 0.9], kL: 1, kR: 1, open: [1, 1], wide: 0.86 }],
    [1.3, { up: 0.28, tilt: [-10, 0], L: [1.3, 1.45, 0.95], R: [-1.3, 1.45, 0.95], open: [1, 1] }],
    [1.7, all],
  ]);
  K('hit', 0.55, [
    [0, all],
    [0.1, { up: -0.16, tilt: [-14, 0], heart: [-24, 0], open: [1, 1], kR: 0.3 }],
    [0.55, all],
  ]);
  // the right hand, from over its own top
  K('slap', 1.75, [
    [0, all],
    [0.4, { up: 0.12, tilt: [-6, -10], turn: [-16], R: [-0.95, 1.9, 0.5], kR: 1, open: [0, 0.7], heart: [-8, 6] }],
    [0.72, { up: 0.2, tilt: [-12, -12], turn: [-22], R: [-0.85, 2.5, 0.1], kR: 1, open: [0, 1] }],
    [0.82, { tilt: [10, 2], turn: [0], R: [-0.4, 1.5, 1.4], kR: 1 }],
    [0.9, { up: -0.24, tilt: [20, 6], turn: [12], R: [-0.12, 0.12, 1.75], kR: 1, open: [0, 0.4], heart: [20, -6] }],
    [1.2, { up: -0.24, tilt: [18, 5], turn: [10], R: [-0.12, 0.12, 1.72], kR: 1, open: [0, -0.6] }],
    [1.75, all],
  ], {
    root: [[0, 0], [0.7, -0.15], [0.9, 0.9], [1.1, 0.95]], reach: 1.9, hit: [[0.8, 0.93]], dmg: 19, slam: 0.9, uses: 'armR',
    use: { near: 0.2, far: 2.9, arc: 0.8, w: 1.1, cost: 18, cool: 3, tags: ['opener', 'punish'] }, next: { sweepL: 0.9, hug: 0.5 }, link: 1.12,
  });
  // the left, low and across
  K('sweepL', 1.6, [
    [0, all],
    [0.4, { up: -0.1, tilt: [4, 12], turn: [26], L: [1.5, 0.75, 0.5], kL: 1, open: [1, 0], heart: [0, -10], kR: 0 }],
    [0.6, { up: -0.12, tilt: [4, 14], turn: [32], L: [1.55, 0.8, 0.35], kL: 1, kR: 0 }],
    [0.72, { turn: [0], tilt: [10, 0], L: [0.7, 0.55, 1.65], kL: 1, kR: 0 }],
    [0.84, { up: -0.16, turn: [-26], tilt: [8, -10], L: [-0.75, 0.6, 1.35], kL: 1, open: [0.2, 0], heart: [4, 16], kR: 0 }],
    [1.05, { turn: [-28], L: [-0.85, 0.6, 1.2], kL: 1, kR: 0 }],
    [1.6, all],
  ], {
    root: [[0, 0], [0.55, -0.05], [0.84, 0.5]], reach: 1.8, hit: [[0.65, 0.84]], dmg: 15, uses: 'armL',
    use: { near: 0, far: 2.4, arc: 1.5, w: 0.9, cost: 14, cool: 3, tags: ['answer', 'punish'] }, next: { slap: 0.8, hug: 0.4 }, link: 1.0,
  });
  // both of them, to gather you in
  K('hug', 2.2, [
    [0, all],
    [0.55, { up: 0.1, tilt: [-8, 0], L: [1.45, 1.25, 0.75], R: [-1.45, 1.25, 0.75], kL: 1, kR: 1, open: [1, 1], heart: [-12, 0] }],
    [0.92, { up: 0.16, tilt: [-14, 0], L: [1.6, 1.4, 0.45], R: [-1.6, 1.4, 0.45], kL: 1, kR: 1, open: [1, 1] }],
    [1.06, { up: -0.1, tilt: [14, 0], L: [0.8, 1.0, 1.7], R: [-0.8, 1.0, 1.7], kL: 1, kR: 1 }],
    [1.16, { up: -0.2, tilt: [18, 0], L: [0.1, 0.95, 1.6], R: [-0.1, 0.95, 1.6], kL: 1, kR: 1, open: [-0.8, -0.8], heart: [26, 0] }],
    [1.55, { up: -0.2, tilt: [16, 0], L: [0.12, 0.95, 1.25], R: [-0.12, 0.95, 1.25], kL: 1, kR: 1, open: [-1, -1] }],
    [2.2, all],
  ], {
    root: [[0, 0], [0.9, -0.3], [1.16, 1.5], [1.3, 1.6]], reach: 1.6, hit: [[1.0, 1.18]], dmg: 24, kind: 'heavy',
    use: { near: 0.4, far: 3.4, arc: 0.6, w: 0.9, cost: 26, cool: 7, tags: ['patient', 'punish'] },
  });
  // it lets go of the floor. The mouth of the net opens over you, and the weights bring it down
  K('castNet', 3.0, [
    [0, all],
    [0.5, { up: -0.75, tilt: [0, 0], wide: 0.78, kR: 0, drop: 0.1, heart: [0, 0] }],
    [0.72, { up: -0.85, wide: 0.72, kR: 0 }],
    [0.95, { up: 0.5, air: 0.9, cast: 0.6, wide: 0.6, kR: 0, open: [1, 1] }],
    [1.25, { up: 0.55, air: 1.75, cast: 1, wide: 1, kR: 0, open: [1, 1], drop: -0.2 }],
    [1.5, { up: 0.5, air: 1.8, cast: 1, wide: 1, kR: 0, open: [1, 1] }],
    [1.68, { up: -0.9, air: 0, cast: 0, wide: 1.45, kR: 0, open: [0.3, 0.3], drop: 0.3 }],
    [2.15, { up: -1.0, air: 0, cast: 0, wide: 1.4, kR: 0, open: [-0.8, -0.8], tilt: [2, 3] }],
    [3.0, all],
  ], {
    root: [[0, 0], [0.72, 0], [1.35, 3.4], [1.5, 3.5]], reach: 0.2, least: 0, most: 1.5, stop: -2, release: 1.38, peak: 0.7,
    hit: [[1.6, 1.72]], edge: false, dmg: 28, kind: 'heavy', parry: false, slam: 1.66, trail: false, track: 1.4,
    use: { near: 1.2, far: 6, arc: 0.7, w: 1, cost: 34, cool: 11, tags: ['chase', 'patient'] },
  });
  // knots, tied by feel
  K('mend', 3.4, [
    [0, all],
    [0.5, { up: -0.3, tilt: [16, 0], L: [0.3, 1.2, 0.62], R: [-0.3, 1.1, 0.62], kL: 1, kR: 1, open: [-0.6, -0.4], wide: 1.12 }],
    [1.0, { up: -0.32, tilt: [18, 4], L: [0.1, 1.35, 0.55], R: [-0.36, 1.0, 0.6], kL: 1, kR: 1, open: [-1, 0] }],
    [1.5, { up: -0.3, tilt: [16, -4], L: [0.4, 1.0, 0.6], R: [-0.08, 1.35, 0.52], kL: 1, kR: 1, open: [0, -1] }],
    [2.0, { up: -0.32, tilt: [18, 4], L: [0.1, 1.3, 0.55], R: [-0.4, 1.05, 0.6], kL: 1, kR: 1, open: [-1, 0] }],
    [2.5, { up: -0.22, tilt: [10, 0], L: [0.62, 1.2, 0.8], R: [-0.62, 1.2, 0.8], kL: 1, kR: 1, open: [-1, -1] }], // and pulls it tight
    [2.8, { up: 0, tilt: [0, 0], L: [0.9, 1.25, 0.8], R: [-0.9, 1.25, 0.8], kL: 1, kR: 1, open: [-1, -1] }],
    [3.4, all],
  ], {
    hit: [[2.6, 2.61]], edge: false, dmg: 0, peak: 0.5, release: 0.6, trail: false, swing: false, hold: 0, track: 0.2,
    use: { near: 2.6, far: 9, arc: 3.2, w: 1.4, cost: 10, cool: 15, tags: ['escape'], score: m => (m.f.hp < m.f.maxHp * 0.62 && !G.player.dead ? 2.2 : 0) },
  });
  K('open', 3, [
    [0, all],
    [0.14, { up: 0.2, tilt: [-24, 8], L: [1.3, 1.6, 0.2], R: [-1.3, 1.7, 0.2], kL: 1, kR: 1, open: [1, 1], heart: [-30, 0] }],
    [0.5, { up: -0.95, tilt: [12, 8], kL: 0, kR: 0, wide: 1.45, open: [0.4, 0.4], heart: [30, 8], drop: 0.05 }],
    [0.75, { up: -0.86, tilt: [8, 5], kL: 0, kR: 0, wide: 1.45, heart: [-8, 0] }],
    [2.4, { up: -0.92, tilt: [10, 7], kL: 0, kR: 0, wide: 1.42 }],
    [3, all],
  ], { lands: [[0.5, 0.6, 'gleanerDrop', 0.6]] });
  K('spit', 1.6, [
    [0, { up: -0.8, wide: 1.4, kR: 0 }],
    [0.3, { up: -0.5, tilt: [-20, 0], L: [0.9, 1.3, 1.1], R: [-0.9, 1.3, 1.1], kL: 1, kR: 1, open: [1, 1], heart: [-26, 0], wide: 1.3 }],
    [1.0, { up: -0.55, tilt: [-16, 6], L: [0.7, 1.2, 1.2], R: [-0.7, 1.2, 1.2], kL: 1, kR: 1, open: [1, 1], wide: 1.3 }],
    [1.6, { up: -0.8, wide: 1.4, kR: 0, kL: 0 }],
  ]);
  // everyone in it lets go
  K('die', 2.6, [
    [0, all],
    [0.3, { up: 0.3, tilt: [-10, -6], L: [1.0, 1.9, 0.6], R: [-1.0, 1.9, 0.6], kL: 1, kR: 1, open: [1, 1], heart: [-16, 0] }],
    [0.75, { up: 0.1, tilt: [4, 10], L: [0.7, 1.4, 1.0], R: [-0.8, 0.7, 1.0], kL: 1, kR: 1, open: [0.6, 0.6] }],
    [1.35, { up: -1.35, tilt: [12, 14], kL: 0, kR: 0, wide: 1.6, drop: 0.12, heart: [10, 12], open: [1, 1] }],
    [1.6, { up: -1.82, tilt: [5, 8], kL: 0, kR: 0, wide: 1.72, drop: -0.18, heart: [0, 0], open: [1, 1] }],
    [2.6, { up: -1.92, tilt: [3, 5], kL: 0, kR: 0, wide: 1.75, drop: -0.24, open: [0.4, 0.4] }],
  ], { dead: true, lands: [[1.5, 1.4, 'gleanerDrop']] });
}

class Gleaner extends Beast {
  constructor(assets, row, o) {
    super(assets, row, {
      kind: 'gleaner',
      hp: 176,
      stanceMax: 92,
      mass: 1.55,
      flinch: 17,
      r: 0.55,
      ripR: 1.7,
      heft: 1,
      coup: { by: 'ripoS', far: 1.3, near: 0.5, eye: 3.6 }, // up into the bundle, from the ground
      stagger: 3.1,
      speed: { walk: 1.25, run: 2.9, side: 1.1, back: 1.3, accel: 5, turn: 2.8 },
      mind: { near: 1.5, ring: 3.1, eyes: { range: 11, wide: 3.2 }, temper: { bold: 0.55, patient: 0.6, cunning: 0.25, fear: 0.3, tempo: 0.96 } },
      ...o,
      mesh: 'gleaner',
      bones: 'gleanerRig',
      dials: GLE,
      stance: GLE_ON,
      ease: GLE_EASE,
      moves: GLE_MOVES,
      loose: { heart: [9, 0.22], up: [15, 0.5], tilt: [12, 0.45], turn: [18, 0.6], L: [26, 0.62], R: [26, 0.62], kL: [30, 1], kR: [30, 1], air: [40, 1], cast: [26, 0.7], wide: [18, 0.7], drop: [14, 0.35] },
      feet: { homes: GLE_AT, phase: [0, 0.5, 0.5, 0, 0, 0.5], stride: s => 0.75 + 0.35 * s, lift: [0.16, 0.34], reach: 0.3, twist: 0.4, quick: 0.3, max: 0.85, free: 2, toe: 0, run: [9, 10] },
    });
    this.k = 0.95 + 0.1 * abs(n1(this.seed + 4));
    this.wideK = 1;
    this.act.two = true;
    this.act.rim = 0.32;
    const w = 0.86 + 0.24 * abs(n1(this.seed + 2));
    this.act.tint = [w, w * (0.97 + 0.05 * n1(this.seed + 7)), w * 0.98];
    this.tails = [0, PI, 1.1, -1.1, 2.1, -2.1].map((a, i) => new Tail(this.sk, 1, [sin(a) * 0.86, 1.98, cos(a) * 0.86], 27 + i * 3, 3, 0.62, { r: 0.03, grav: -7, drag: 2.4, stir: 0.12, round: true }));
    this.hands = GLE_ANG.map(() => [0, 0, 0]);
    this.creak = rnd(1, 3);
    this.lies = 1.9; // it comes down first, and then goes
    this.stand();
  }
  stand() {
    super.stand();
    for (const t of this.tails || []) t.s.fresh = true;
  }
  core() {
    return this.sk.P[2].slice();
  }
  lockP() {
    return vadd(this.sk.P[2], [0, -0.42, 0]);
  }
  // what a sword can find: the bundle, the crown, and each of the ropes
  caps() {
    const P = this.sk.P,
      h = this.sk.attach(2, [0, 1.45, 0.03]),
      L = [[this.sk.attach(2, [0, 1.8, 0.03]), h, 0.34, 'body'], [P[1], P[2], 0.24, 'body']];
    for (let i = 0; i < 6; i++) {
      if (this.lost[i === 0 ? 'armL' : i === 1 ? 'armR' : '']) continue;
      const b = 3 + i * 4;
      L.push([P[b + 1], P[b + 2], 0.12, 'leg'], [P[b], P[b + 1], 0.1, 'leg']);
    }
    return L;
  }
  voice(what, m, o) {
    const at = { p: this.pos, r: rnd(0.95, 1.05), ...o };
    if (what === 'wind') Snd.play('gleanerWind', at);
    // where all of it comes down, that is what is heard (over)
    else if (what === 'attack') m.name === 'castNet' || Snd.play(m.name === 'mend' ? 'gleanerMend' : Creature.heavy(m) ? 'gleanerHeavy' : 'gleanerAtk', at);
    else if (what === 'notice') Snd.play('gleanerNotice', at);
    else if (what === 'hurt') Snd.play('gleanerHurt', at);
    else if (what === 'open') Snd.play('gleanerStagger', at);
    else if (what === 'stab') Snd.play('gleanerCut', at);
    else if (what === 'die') Snd.play('gleanerDie', at);
  }
  step(i, f, k) {
    if (f.p[1] < -0.01) FX.splash([f.p[0], 0, f.p[2]], 0.2 + 0.1 * k, 4);
    if (!(this.steps && i % 2)) Snd.play('gleanerStep', { p: f.p, v: 0.3 + 0.2 * k });
  }
  onLose(part) {
    this.voice('stab');
    this.stance += 20;
    void part;
  }
  hurt(d, poise, h) {
    // it is nobody's fault that it cannot tie a knot while it is being cut
    if (this.state === 'attack' && this.move === 'mend' && !this.dead) {
      poise *= 1.8;
      this.ready(12);
      this.mind.cool = 0.8;
      Snd.play('gleanerSlip', { p: this.pos });
    }
    return super.hurt(d, poise, h);
  }
  shove(h, f) {
    super.shove(h, f);
    const s = sin(this.yaw),
      c = cos(this.yaw),
      d = h.dir,
      x = c * d[0] - s * d[2],
      z = s * d[0] + c * d[2],
      k = min(f, 2.6),
      o = GLE.at('heart');
    this.add.v[o] -= z * k * 5;
    this.add.v[o + 1] -= x * k * 5;
    this.add.v[GLE.at('tilt')] += z * k * 1.1;
    this.add.v[GLE.at('tilt', 1)] -= x * k * 1.1;
  }
  standing(B, dt) {
    const S = this.sway,
      t = S.t;
    B[GLE.at('up')] += 0.05 * S.b + 0.04 * S.n(3, 0.4);
    B[GLE.at('tilt')] += 0.05 * S.n(4, 0.35);
    B[GLE.at('tilt', 1)] += 0.06 * S.n(5, 0.3);
    B[GLE.at('heart')] += 0.08 * S.n(6, 0.5);
    B[GLE.at('heart', 1)] += 0.1 * S.n(7, 0.45);
    if (this.roused) {
      // the hand it is thinking of using is never quite still
      const o = GLE.at('R');
      B[o] += 0.12 * S.n(8, 0.8);
      B[o + 1] += 0.16 * S.n(9, 0.7) + 0.1;
      B[GLE.at('open', 1)] += 0.5 * sin(t * 3.1) * S.n(10, 0.5);
    } else {
      // alone, it feels along the floor for anyone
      const u = (t * 0.16 + this.seed) % 1,
        k = smooth(0, 0.12, u) * (1 - smooth(0.5, 0.62, u)),
        L = GLE.at('L');
      B[GLE.at('kL')] = k;
      B[L] = 0.55 + 0.5 * sin(u * 16);
      B[L + 1] = 0.16 + 0.1 * max(0, sin(u * 40));
      B[L + 2] = 1.35 + 0.2 * cos(u * 13);
      B[GLE.at('open')] = 0.6 * sin(u * 40);
      B[GLE.at('tilt')] += 0.12 * k;
    }
  }
  over(P, dt) {
    const m = this.clip;
    if (this.state === 'attack' && m) {
      if (m.slam)
        this.at(m.slam, 'slam', () => {
          const big = m.name === 'castNet',
            q = big ? this.pos : this.sk.P[9];
          FX.splashOrDust([q[0], World.height(q[0], q[2]) + 0.02, q[2]], big ? 1.5 : 0.6);
          Snd.play(big ? 'gleanerDrop' : 'gleanerSlap', { p: q });
          G.shake(big ? 0.45 : 0.18);
        });
      if (m.name === 'castNet') {
        this.at(0.74, 'off', () => {
          Snd.play('gleanerLeap', { p: this.pos });
          FX.splashOrDust(this.pos, 1);
        });
        if (this.ct > 1.6 && this.ct < 1.74 && !this.hitOn.p) {
          const r = this.blast(this.pos, 1.55, { dmg: m.dmg, foe: this });
          if (r === 'hit') {
            this.hitOn.p = 1;
            this.landed++;
            this.mind.tell('landed');
            Snd.play('gleanerWrap', { p: this.pos });
          } else if (r === 'dodge') this.hitOn.p = 1;
        }
      }
      if (m.name === 'mend') {
        for (const [i, t] of [1, 1.5, 2].entries()) this.at(t, 'knot' + i, () => i && Snd.play('gleanerMend', { p: this.pos, v: 0.7 }));
        this.at(2.55, 'tight', () => {
          this.hp = min(this.maxHp, this.hp + this.maxHp * 0.24);
          this.ghost = max(this.ghost, this.hp);
          Snd.play('gleanerWrap', { p: this.pos });
          FX.flash(this.core(), 1.2, [0.5, 1.3, 1], 0.3);
        });
        const p = this.core();
        if (random() < dt * 22 * FX.q) FX.add({ p: vadd(p, [rnd(-0.6, 0.6), rnd(-0.5, 0.5), rnd(-0.6, 0.6)]), v: [0, 0.3, 0], t: 3, s: 0.02, c: [0.4, 1.2, 0.9], l: 0.7, d: 0.2, sw: 0.5 });
      }
    }
    if (this.state === 'calm' || this.state === 'fight') {
      this.creak -= dt;
      if (this.creak < 0) {
        this.creak = rnd(3, 7);
        Snd.play(hypot(this.v[0], this.v[1]) > 0.5 ? 'gleanerDrag' : 'gleanerIdle', { p: this.pos, v: 0.7 });
      }
    }
  }
  weapon(m) {
    const P = this.sk.P,
      arm = i => {
        const b = 3 + i * 4;
        return [vlerp(P[b + 1], P[b + 2], 0.45), P[b + 3], 0.17];
      };
    if (m.name === 'slap') return arm(1);
    if (m.name === 'sweepL') return arm(0);
    return [arm(0), arm(1)];
  }
  shape(P, dt) {
    const K = this.sk,
      p = (k, i = 0) => P[GLE.at(k, i)],
      s = sin(this.yaw),
      c = cos(this.yaw),
      F = this.steps.f,
      cast = clamp(p('cast')),
      air = max(0, p('air')),
      wide = p('wide'),
      k = this.k;
    // feet that stand elsewhere than they were told to are asked to step there
    if (abs(wide - this.wideK) > 0.02 || cast > 0.02) {
      this.wideK = wide;
      this.steps.o.homes = GLE_AT.map(h => [h[0] * wide * k, h[1] * wide * k]);
    }
    let floor = 0;
    for (const f of F) floor += f.p[1] / 6;
    K.root([this.pos[0], lerp(this.pos[1], floor, 0.6), this.pos[2]], qaxis(0, 1, 0, this.yaw));
    const gait = this.steps.go ? 0.035 * sin(this.steps.ph * TAU * 2) : 0;
    K.T[1] = [0.12 * this.lean[0], (p('up') + gait + (k - 1) * 2.35) * 1 + air, 0.3 * this.lean[1]];
    K.bend(1, p('tilt') + this.lean[1] * 0.4, p('turn'), p('tilt', 1) - this.lean[0] * 0.5);
    K.T[2] = [0, -p('drop'), 0];
    K.bend(2, p('heart') - this.lean[1] * 1.2, 0.2 * this.sway.n(11, 0.3), p('heart', 1) + this.lean[0] * 1.2);
    K.fk(1, 3);
    if (this.dead) K.P[2][1] = max(K.P[2][1], this.pos[1] + 0.7); // the bundle comes to rest on the floor
    const body = (x, y, z) => [this.pos[0] + c * x + s * z, this.pos[1] + y, this.pos[2] - s * x + c * z];
    for (let i = 0; i < 6; i++) {
      const b = 3 + i * 4,
        a = GLE_ANG[i] + this.yaw,
        o = [sin(a), 0, cos(a)],
        f = F[i];
      K.L[b] = Q();
      K.fk(b, b + 1);
      let W = [f.p[0], f.p[1] + (f.up || 0) + 0.17, f.p[2]],
        lift = sat((f.up || 0) * 4),
        fw = o;
      if (cast > 0) {
        // all of it thrown wide, level with the crown and then below it
        const C = K.P[1],
          r = 1.75,
          y = C[1] - 0.5 - 0.35 * (1 - cast) + 0.12 * sin(this.ct * 9 + i * 2);
        W = vlerp(W, [C[0] + o[0] * r, y, C[2] + o[2] * r], cast);
        lift = max(lift, cast);
      } else if (air > 0) W[1] += air;
      if (this.dead) {
        // the ropes run out straight, wherever they were
        const u = smooth(0.9, 1.7, this.ct),
          x = this.pos[0] + o[0] * 2.3,
          z = this.pos[2] + o[2] * 2.3;
        W = vlerp(W, [x, World.height(x, z) + 0.09, z], u);
        lift *= 1 - u;
      }
      if (i < 2) {
        const w = clamp(p(i ? 'kR' : 'kL')) * (1 - cast);
        if (w > 0.005) {
          const q = i ? 'R' : 'L';
          let x = p(q),
            y = p(q, 1),
            z = p(q, 2);
          if (this.state === 'attack' && this.aim.k > 0) {
            // to where you are, not where you were
            const e = this.aim.yaw * this.aim.k * 0.8,
              se = sin(e),
              ce = cos(e),
              x0 = x;
            x = ce * x + se * z;
            z = ce * z - se * x0;
            y += this.aim.up * this.aim.k * 0.6;
          }
          const T = body(x, max(0.1, y), z);
          T[1] = max(T[1], World.height(T[0], T[2]) + 0.1);
          W = vlerp(W, T, w);
          lift = max(lift, w * smooth(0.12, 0.6, y));
          fw = vnorm(vlerp(o, [s, 0, c], w * 0.7));
        }
      }
      const up = this.dead ? 0.2 : i < 2 ? 0.75 : 0.35;
      K.limb(b, b + 1, b + 2, W, [o[0] + 0.0001, up, o[2]]);
      // palm to the floor while it stands on it, hanging from the wrist while it does not
      const d = vnorm(vsub(K.P[b + 2], K.P[b + 1])),
        flat = qaxis(0, 1, 0, atan2(fw[0], fw[2]) - GLE_ANG[i]),
        droop = qmul(qfromTo(vnorm([sin(GLE_ANG[i]) * 0.08, -1.29, cos(GLE_ANG[i]) * 0.08]), d), Q());
      K.R[b + 2] = lift > 0 ? qslerp(flat, qslerp(flat, qmul(droop, qaxis(0, 1, 0, 0)), 0.55), lift) : flat;
      const op = (i < 2 ? p('open', i) : 0) - 0.35 * lift * (i < 2 ? 0 : 1),
        side = [cos(GLE_ANG[i]), 0, -sin(GLE_ANG[i])];
      K.P[b + 3] = K.attach(b + 2, K.b[b + 3]);
      K.R[b + 3] = qmul(K.R[b + 2], qaxis(side[0], side[1], side[2], op < 0 ? -op * 1.1 : -op * 0.42));
    }
    const y = World.height(this.pos[0], this.pos[2]);
    for (const t of this.tails) t.step(dt, G.time, y + 0.02);
  }
  glow(dt) {
    super.glow(dt);
    const m = this.clip,
      hot = this.state === 'attack' && m && m.kind === 'heavy' && this.ct < m.hit[0][0] ? smooth(0.1, 0.9, this.ct / this.peak) : 0,
      dead = this.dead ? 1 - smooth(0.2, 1.5, this.deadT) : 1;
    this.act.em = (0.55 + 0.5 * this.sway.b + 2.4 * hot) * dead + this.burnV * 20;
    if (!(this.open > 0)) this.act.emc = [1 + 1.6 * hot, 1, 1 - 0.3 * hot];
    if (dead > 0.05) FX.glows.push({ p: this.sk.P[2], s: 0.55, c: vmul([0.12 + 0.5 * hot, 0.34, 0.26], dead * (0.7 + 0.4 * this.sway.b)) });
  }
}

if (typeof Wounds !== 'undefined')
  Wounds.body('gleaner', {
    blood: 'water',
    inside: 'hollow',
    tough: 1.1,
    parts: [
      { id: 'armL', bone: 4, hp: 60 },
      { id: 'armR', bone: 8, hp: 60 },
    ],
    cleave: false,
  });
Bestiary.add('gleaner', {
  name: 'Gleaner',
  cls: Gleaner,
  packs: ['foe_gleaner'],
  cost: 3,
  regions: { parish: 2 },
  tags: ['common', 'large'],
  nacre: 55,
});
