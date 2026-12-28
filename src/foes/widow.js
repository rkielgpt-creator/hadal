// ───────────────────────── the Lantern Widow ─────────────────────────
// She keeps a lamp trimmed for a man who went out and did not come home. It has been burning so long that it has started to breathe.
// From along the street she is a woman in a veil on her knees behind a light. She does not get up until you are close enough to be him.
//   beckon   the lamp calls. Look away from it and it has no hold on you
//   douse    the lamp goes out, and she is somewhere else when it is lit again. It is always lit before she strikes
const WID = new Dials({
  y: 1, // of the body
  z: 1,
  pitch: [1, 'deg'], // + nose down
  roll: [1, 'deg'],
  turn: [1, 'deg'],
  head: [2, 'deg'], // + bowed, + to its left
  jaw: [1, 'deg'], // + open
  rod: [2, 'deg'], // + forward and down, and how far it curls the same way
  rodY: [1, 'deg'], // round to its left
  L: 3, // where the front hands go, in body space
  R: 3,
  kL: 1,
  kR: 1,
  tail: [2, 'deg'],
});
const WID_ALL = { y: -0.02, z: 0, pitch: 2, roll: 0, turn: 0, head: [2, 0], jaw: 5, rod: [0, 0], rodY: 0, L: [0.62, 0.35, 0.85], R: [-0.62, 0.35, 0.85], kL: 0, kR: 0, tail: [0, 0] };
const WID_ON = WID.pose(WID_ALL),
  WID_EASE = WID.pose({ y: -0.24, pitch: 0, head: [13, 0], jaw: -17, rod: [4, 0], L: [0.4, 0.05, 0.62], R: [-0.4, 0.05, 0.62] });
const WID_OUT = 3.6; // seconds that water keeps her lamp out
const WID_MOVES = {};
{
  const all = WID_ALL,
    K = (n, d, keys, o) => (WID_MOVES[n] = WID.clip(n, d, WID_ON, keys, o));
  // for a moment she thinks it is him
  K('notice', 2.1, [
    [0, { y: -0.24, head: [13, 0], jaw: -17 }],
    [0.45, { y: -0.2, head: [-4, 0], jaw: -17, rod: [-8, 0] }],
    [0.95, { y: -0.16, head: [-6, 9], jaw: -17, rod: [16, 10], L: [0.3, 0.62, 0.95], kL: 0.9 }],
    [1.2, { y: -0.16, head: [-5, -4], jaw: -15, rod: [16, 10], L: [0.28, 0.66, 1.0], kL: 0.9 }],
    [1.42, { y: 0.14, z: -0.1, pitch: -14, head: [-34, 0], jaw: 34, rod: [-24, -10], L: [1.0, 0.6, 0.5], kL: 0.4 }],
    [1.7, { y: 0.12, pitch: -10, head: [-30, 6], jaw: 38, rod: [-26, -12] }],
    [2.1, all],
  ]);
  K('hit', 0.5, [
    [0, all],
    [0.09, { y: -0.1, z: -0.1, pitch: -8, roll: 6, head: [-16, 18], jaw: 22, rod: [-22, -14], rodY: 24 }],
    [0.5, all],
  ]);
  K('bite', 1.65, [
    [0, all],
    [0.42, { y: -0.16, z: -0.2, pitch: -6, head: [-18, 0], jaw: 22, rod: [-26, -10], tail: [20, 0] }],
    [0.68, { y: -0.2, z: -0.26, pitch: -10, head: [-34, 0], jaw: 40, rod: [-34, -14], tail: [26, 0] }],
    [0.82, { y: 0.02, z: 0.24, pitch: 2, head: [-26, 0], jaw: 42, rod: [-36, -10], tail: [-14, 0] }],
    [0.89, { y: -0.04, z: 0.3, pitch: 12, head: [10, 0], jaw: -21, rod: [12, 8] }],
    [1.1, { y: -0.06, z: 0.24, pitch: 10, head: [10, 8], jaw: -14, rod: [4, 0] }],
    [1.65, all],
  ], { root: [[0, 0], [0.66, -0.25], [0.9, 1.6], [1.05, 1.7]], reach: 0.95, least: 0.3, most: 1.5, stop: 0.1, hit: [[0.8, 0.92]], dmg: 24, kind: 'heavy', peak: 0.68, swing: 'widowBite', fast: 0.085,
    use: { near: 0, far: 3.0, arc: 0.55, w: 1.2, cost: 24, cool: 4, tags: ['punish', 'opener', 'patient'] }, next: { rake: 0.6 }, link: 1.2 });
  K('rake', 1.15, [
    [0, all],
    [0.34, { y: 0.06, pitch: -6, roll: -8, turn: 20, head: [0, -10], L: [1.0, 1.1, 0.35], kL: 1 }],
    [0.48, { turn: 24, L: [1.05, 1.18, 0.2], kL: 1 }],
    [0.6, { y: -0.04, pitch: 6, roll: 4, turn: -10, L: [0.1, 0.62, 1.42], kL: 1 }],
    [0.68, { turn: -20, L: [-0.4, 0.4, 1.2], kL: 1 }],
    [1.15, all],
  ], { root: [[0, 0], [0.46, -0.05], [0.68, 0.6]], reach: 1.35, hit: [[0.52, 0.67]], dmg: 13, uses: 'armL',
    use: { near: 0, far: 2.0, arc: 1.2, w: 1, cost: 12, cool: 2, tags: ['answer', 'punish'] }, next: { rakeR: 1, bite: 0.5 }, link: 0.78 });
  K('rakeR', 1.2, [
    [0, all],
    [0.3, { y: 0.06, pitch: -6, roll: 8, turn: -22, head: [0, 10], R: [-1.02, 1.12, 0.3], kR: 1 }],
    [0.42, { turn: -26, R: [-1.05, 1.18, 0.2], kR: 1 }],
    [0.55, { y: -0.04, pitch: 6, turn: 10, R: [-0.1, 0.62, 1.42], kR: 1 }],
    [0.63, { turn: 20, R: [0.4, 0.4, 1.2], kR: 1 }],
    [1.2, all],
  ], { root: [[0, 0], [0.4, -0.05], [0.63, 0.65]], reach: 1.35, hit: [[0.47, 0.62]], dmg: 13, uses: 'armR',
    use: { near: 0, far: 2.0, arc: 1.2, w: 0.8, cost: 12, cool: 2, tags: ['answer', 'punish'] }, next: { bite: 0.7, flail: 0.5 }, link: 0.76 });
  // the lamp itself, down on the end of its rod
  K('flail', 1.9, [
    [0, all],
    [0.5, { y: 0.1, pitch: -12, head: [-22, 0], jaw: 12, rod: [-34, -26] }],
    [0.78, { y: 0.14, z: -0.12, pitch: -16, head: [-30, 0], jaw: 16, rod: [-44, -32] }],
    [0.9, { y: 0, z: 0.1, pitch: 6, head: [8, 0], rod: [22, -16] }],
    [0.99, { y: -0.1, z: 0.16, pitch: 12, head: [16, 0], jaw: -8, rod: [36, -14] }],
    [1.35, { y: -0.1, pitch: 12, head: [16, 0], rod: [38, -8] }],
    [1.9, all],
  ], { root: [[0, 0], [0.76, -0.1], [0.99, 1.1]], reach: 1.7, hit: [[0.88, 1.03]], dmg: 21, slam: 0.99, peak: 0.78,
    use: { near: 1, far: 3.1, arc: 0.5, w: 1, cost: 20, cool: 5, tags: ['opener', 'chase', 'punish'] } });
  K('sweep', 1.7, [
    [0, all],
    [0.45, { y: -0.04, turn: 26, roll: -6, head: [4, 20], rod: [8, 4], rodY: 50 }],
    [0.66, { turn: 32, head: [8, 26], rod: [34, 10], rodY: 66 }],
    [0.8, { y: -0.1, turn: 0, head: [14, 0], rod: [48, 14], rodY: 0 }],
    [0.92, { turn: -30, roll: 6, head: [12, -24], rod: [44, 12], rodY: -66 }],
    [1.15, { turn: -30, head: [8, -22], rod: [26, 8], rodY: -56 }],
    [1.7, all],
  ], { root: [[0, 0], [0.92, 0.35]], reach: 1.75, hit: [[0.7, 0.92]], dmg: 16, peak: 0.66,
    use: { near: 0.4, far: 2.8, arc: 1.3, w: 0.8, cost: 16, cool: 5, tags: ['answer', 'group'] } });
  // it swells and it sinks, and your feet have already started
  K('beckon', 3.3, [
    [0, all],
    [0.5, { y: -0.2, head: [12, 0], jaw: -17, rod: [14, 6] }],
    [1.0, { y: -0.24, head: [13, 8], jaw: -17, rod: [20, 8], rodY: 10 }],
    [1.7, { y: -0.24, head: [13, -8], jaw: -17, rod: [20, 8], rodY: -10 }],
    [2.4, { y: -0.24, head: [12, 6], jaw: -12, rod: [20, 8], rodY: 8 }],
    [2.75, { y: -0.18, head: [-10, 0], jaw: 16, rod: [-6, 0] }],
    [3.3, all],
  ], { hit: [[2.6, 2.61]], edge: false, dmg: 0, swing: false, hold: 0, track: 1, peak: 0.6, release: 0.8, trail: false,
    use: { near: 2.8, far: 8.5, arc: 0.9, w: 1.3, cost: 12, cool: 13, tags: ['patient', 'opener', 'group'] }, next: { bite: 1.6 }, link: 2.7 });
  // she pinches it out
  K('douse', 1.0, [
    [0, all],
    [0.3, { y: 0.02, head: [-8, 0], rod: [30, 30], R: [-0.12, 1.0, 0.95], kR: 1 }],
    [0.45, { y: -0.06, head: [4, 0], rod: [30, 32], R: [-0.06, 1.05, 0.95], kR: 1 }],
    [0.7, { y: -0.2, pitch: 6, head: [14, 0], rod: [-20, -20] }],
    [1.0, { y: -0.16, pitch: 6, head: [10, 0], rod: [-24, -20] }],
  ], { root: [[0, 0], [0.45, 0], [0.8, -1.1], [1, -1.3]], hit: [[0.9, 0.91]], edge: false, dmg: 0, swing: false, hold: 0, track: 1, peak: 0.3, release: 0.4, trail: false,
    use: { near: 0.6, far: 6, arc: 3.2, w: 0.9, cost: 10, cool: 15, tags: ['escape', 'patient'], score: m => (m.f.hp < m.f.maxHp * 0.75 ? 1.3 : 0.35) } });
  K('open', 3, [
    [0, all],
    [0.14, { y: 0.1, pitch: -20, head: [-36, 10], jaw: 40, rod: [-40, -30], L: [1.1, 1.0, 0.4], R: [-1.1, 1.1, 0.3], kL: 1, kR: 1 }],
    [0.5, { y: -0.36, pitch: 12, roll: 7, head: [16, 10], jaw: 30, rod: [30, 24], rodY: 20 }],
    [2.4, { y: -0.36, pitch: 11, roll: 6, head: [18, 6], jaw: 26, rod: [28, 24], rodY: 16 }],
    [3, all],
  ], { lands: [[0.5, 0.7, 'widowFall', 0.55]] });
  K('spit', 1.6, [
    [0, { y: -0.34, jaw: 26 }],
    [0.3, { y: -0.12, pitch: -18, head: [-34, 0], jaw: 42, rod: [-40, -20], L: [0.7, 1.1, 0.9], R: [-0.7, 1.1, 0.9], kL: 1, kR: 1 }],
    [1.0, { y: -0.14, pitch: -14, head: [-28, 10], jaw: 36, rod: [-34, -20], L: [0.5, 1.0, 1.0], R: [-0.5, 1.0, 1.0], kL: 1, kR: 1 }],
    [1.6, { y: -0.34, jaw: 24 }],
  ]);
  // she kneels again, and holds the lamp in both hands until it is out
  K('die', 3.2, [
    [0, all],
    [0.25, { y: 0.08, pitch: -16, head: [-34, 0], jaw: 38, rod: [-30, -20] }],
    [0.9, { y: -0.3, pitch: 2, head: [2, 0], jaw: 2, rod: [26, 24], L: [0.16, 0.72, 0.92], R: [-0.16, 0.72, 0.92], kL: 1, kR: 1 }],
    [1.7, { y: -0.36, pitch: 4, head: [14, 5], jaw: -17, rod: [30, 32], L: [0.13, 0.6, 0.86], R: [-0.13, 0.6, 0.86], kL: 1, kR: 1 }],
    [2.4, { y: -0.44, pitch: 9, roll: 5, head: [24, 10], jaw: -15, rod: [38, 38], L: [0.2, 0.1, 0.92], R: [-0.2, 0.1, 0.92], kL: 1, kR: 1 }],
    [3.2, { y: -0.46, pitch: 10, roll: 6, head: [27, 12], jaw: -12, rod: [42, 40], L: [0.24, 0.05, 0.94], R: [-0.24, 0.05, 0.94], kL: 1, kR: 1 }],
  ], { dead: true, lands: [[2.35, 1.3, 'widowFall']] });
}
const WID_HOMES = [[0.7, 0.5], [-0.7, 0.5], [0.58, -0.84], [-0.58, -0.84]];
const WID_PLANS = {
  // while the lamp is out: round to your back, quickly, on her hands
  stalk: {
    time: [1.2, 2.2],
    want: m => (m.f.dark > 0 ? 9 : -1),
    start(m) {
      m.way = wrapA(yawOf(G.player.pos, m.f.pos) - G.player.yaw) > 0 ? 1 : -1;
    },
    go(m) {
      const q = G.player,
        b = yawOf(q.pos, m.f.pos),
        off = abs(wrapA(b - q.yaw - PI)),
        r = clamp(m.d - 2.6, -1, 1),
        v = m.f.speed.run * 1.25;
      if (off < 0.35 && abs(r) < 0.5) return m.step(0, 0);
      m.f.want.x = (cos(b) * m.way * sat(off * 1.5) - sin(b) * r) * v;
      m.f.want.z = (-sin(b) * m.way * sat(off * 1.5) - cos(b) * r) * v;
    },
    until: m => !(m.f.dark > 0),
  },
};

class Widow extends Beast {
  constructor(assets, row, o) {
    super(assets, row, {
      kind: 'widow',
      hp: 178,
      stanceMax: 84,
      mass: 1.35,
      flinch: 15,
      r: 0.55,
      ripR: 1.6,
      heft: 0.9,
      coup: { by: 'ripo', far: 1.66, near: 0.86, eye: 3.4 }, // between its jaws
      stagger: 3,
      noticeT: 2.1,
      speed: { walk: 1.1, run: 3.3, side: 1.3, back: 1.5, accel: 7, turn: 3.6 },
      mind: { near: 1.4, ring: 3.0, eyes: { range: 6.5, wide: 2.2 }, temper: { bold: 0.45, patient: 0.75, cunning: 0.6, fear: 0.2, tempo: 0.95 }, plans: WID_PLANS },
      ...o,
      mesh: 'widow',
      bones: 'widowRig',
      dials: WID,
      stance: WID_ON,
      ease: WID_EASE,
      moves: WID_MOVES,
      loose: { y: [15, 0.55], z: [20, 0.7], pitch: [16, 0.55], roll: [14, 0.6], turn: [18, 0.6], head: [15, 0.45], jaw: [30, 0.5], rod: [19, 0.36], rodY: [19, 0.4], L: [26, 0.65], R: [26, 0.65], kL: [30, 1], kR: [30, 1], tail: [10, 0.4] },
      feet: { homes: WID_HOMES, phase: [0, 0.5, 0.5, 0], stride: s => 0.6 + 0.26 * s, lift: [0.1, 0.2], reach: 0.2, twist: 0.45, quick: 0.24, max: 0.6, free: 2, toe: 0, run: [9, 10] },
    });
    this.act.two = true;
    this.lies = 2.7; // she kneels, and the lamp goes out in her hands first
    this.act.rim = 0.34;
    const w = 0.88 + 0.24 * abs(n1(this.seed + 2));
    this.act.tint = [w, w, w * (1 + 0.05 * n1(this.seed + 7))];
    this.lampK = 1; // how brightly it burns
    this.flare = 0;
    this.dark = 0;
    this.swing = [0, 0];
    this.swingV = [0, 0];
    this.lampAt = null;
    this.turnH = 0;
    this.breath = 0;
    this.hem = [0, 1, 2, 3, 4].map(i => {
      const p = this.sk.b[25 + i * 2],
        a = atan2(p[0], p[2] + 0.12);
      return new Tail(this.sk, 1, p.slice(), 25 + i * 2, 2, 0.62, { r: 0.05, grav: -6, drag: 3.2, stir: 0.12, hint: [sin(a), 0, cos(a)] });
    });
    this.stand();
  }
  stand() {
    super.stand();
    for (const t of this.hem || []) t.s.fresh = true;
    this.lampAt = null;
  }
  core() {
    return this.sk.P[1].slice();
  }
  lockP() {
    return vadd(this.sk.P[1], [0, 0.2, 0]);
  }
  caps() {
    const K = this.sk,
      P = K.P;
    return [
      [P[2], K.attach(3, [0, 0.85, 0.2]), 0.44, 'body'],
      [K.attach(3, [0, 1.1, -0.1]), K.attach(3, [0, 1.5, -0.08]), 0.17, 'head'],
      [P[10], P[11], 0.09, 'arm'],
      [P[13], P[14], 0.09, 'arm'],
    ];
  }
  voice(what, m, o) {
    const at = { p: this.pos, r: rnd(0.95, 1.05), ...o };
    if (what === 'attack' && (m.name === 'beckon' || m.name === 'douse')) return; // then it is the lamp that is heard (sounding)
    if (what === 'wind') Snd.play('widowWind', at);
    else if (what === 'attack') m.name === 'bite' || Snd.play('widowAtk', at); // with her mouth full she says nothing
    else if (what === 'notice') Snd.play('widowRise', at);
    else if (what === 'hurt' || what === 'open' || what === 'stab') Snd.play('widowHurt', at);
    else if (what === 'die') Snd.play('widowDie', at);
  }
  step(i, f, k) {
    if (f.p[1] < -0.01) FX.splash([f.p[0], 0, f.p[2]], 0.18 + 0.08 * k, 3);
    if (i < 2 && this.dark <= 0) Snd.play('widowStep', { p: f.p, v: 0.25 + 0.2 * k });
  }
  relight() {
    if (this.dark <= 0) return;
    this.dark = 0;
    this.lampK = 1.2;
    this.flare = 1;
    Snd.play('widowLight', { p: this.pos });
    FX.flash(this.sk.P[9], 1.1, [1.6, 0.8, 0.25], 0.25);
  }
  onMove(name) {
    if (name !== 'douse') this.relight();
  }
  // Water puts it out, and that was not her doing. Without it she does not know where anybody is: she stands and feels for it until it has caught again
  onSoak(what, k) {
    if (what !== 'water' || k < 0.35 || this.dead || this.dormant || this.drowned > 0) return;
    this.dark = this.lampK = this.flare = 0;
    this.breakOpen(WID_OUT);
    this.drowned = WID_OUT;
    const p = this.sk.P[9];
    Snd.play('sizzle', { p, v: 1, r: 0.9 });
    for (let i = 0; i < 9 * FX.q; i++) Soak.steam(vadd(p, [fxr(-0.1, 0.1), fxr(0, 0.15), fxr(-0.1, 0.1)]), 0.8);
  }
  // The lamp hums like a beacon while it calls, and sinks with the light when she pinches it out. In the dark there is only wet cloth, going round you
  sounding(dt) {
    const m = this.state === 'attack' && this.clip,
      t = this.ct;
    if (this.dead) return;
    if (m && m.name === 'beckon') {
      const v = 2.2 * smooth(0, 0.7, t) * (1 - smooth(2.4, 3, t));
      if (v > 0.04) Snd.run(this, 'widowLure', this.sk.P[9], v, 1 + 0.03 * sin(t * 5));
    } else if (this.dark > 0) {
      const o = this.goneFrom || (this.goneFrom = [this.pos[0], this.pos[2]]),
        go = dt > 0 ? hyp(this.pos[0] - o[0], this.pos[2] - o[1]) / dt : 0;
      this.goneFrom = [this.pos[0], this.pos[2]];
      if (dt > 0) this.hemV = damp(this.hemV || 0, clamp(go / 3, 0, 1), 6, dt);
      if (this.lampK > 0.12) Snd.run(this, 'widowLure', this.sk.P[9], 1.8 * this.lampK, 0.5 + 0.5 * this.lampK);
      else if (this.hemV > 0.05) Snd.run(this, 'widowHem', this.pos, 0.25 + 0.75 * this.hemV, 0.86 + 0.2 * this.hemV);
    } else if (m && m.name === 'douse') Snd.run(this, 'widowLure', this.sk.P[9], 1.8 * smooth(0, 0.25, t));
    else this.goneFrom = null;
  }
  hurt(d, poise, h) {
    this.relight();
    return super.hurt(d, poise, h);
  }
  // the light has hold of whoever is looking at it
  call(dt) {
    const p = G.player,
      t = this.ct;
    if (t < 0.8 || t > 2.6 || p.dead || p.state === 'roll') return;
    const d = this.dist(),
      see = sat((cos(wrapA(yawOf(p.pos, this.pos) - p.yaw)) - 0.35) * 2.2);
    this.flare = max(this.flare, 0.75 + 0.25 * sin(t * 5));
    if (see <= 0 || d < 1.7 || d > 9) return;
    const a = yawOf(p.pos, this.pos),
      v = 1.55 * see * smooth(0.8, 1.3, t) * dt,
      [x, z] = World.collide(p.pos[0] + sin(a) * v, p.pos[2] + cos(a) * v, p.r, -1e9, 1e9);
    p.pos[0] = x;
    p.pos[2] = z;
    if (random() < dt * 26 * FX.q) {
      const e = p.core ? p.core() : vadd(p.pos, [0, 1.1, 0]),
        o = this.sk.P[9];
      FX.add({ p: vadd(e, [rnd(-0.4, 0.4), rnd(-0.5, 0.5), rnd(-0.4, 0.4)]), v: vmul(vnorm(vsub(o, e)), 1.6), t: 3, s: 0.016, c: [1.5, 0.75, 0.2], l: 1, d: 0.1, sw: 0.4 });
    }
  }
  standing(B) {
    const S = this.sway,
      at = (k, i = 0) => WID.at(k, i),
      still = this.roused ? 1 : 0.35;
    B[at('y')] += 0.022 * S.b * still;
    B[at('head')] += 0.05 * S.n(3, 0.4) * still;
    B[at('head', 1)] += 0.1 * S.n(4, 0.3) * still;
    B[at('jaw')] += this.roused ? 0.09 * (0.5 + 0.5 * S.b) + 0.1 * S.deep : 0;
    B[at('rod')] += 0.05 * S.n(5, 0.5);
    B[at('rod', 1)] += 0.05 * S.n(6, 0.4);
    B[at('rodY')] += 0.12 * S.n(7, 0.35);
    B[at('tail', 1)] += 0.3 * S.n(8, 0.5) * still;
    if (this.dark > 0) {
      B[at('y')] -= 0.14;
      B[at('rod')] -= 0.4;
      B[at('head')] += 0.2;
    }
  }
  over(P, dt) {
    const m = this.clip;
    if (this.drowned > 0 && (this.drowned -= dt) <= 0 && !this.dead) {
      this.dark = 1e-3;
      this.relight();
    }
    if (this.dark > 0) {
      this.dark -= dt;
      if (this.dark <= 0 || this.dead || this.state === 'open') {
        this.dark = max(this.dark, 1e-3);
        this.relight();
      }
    }
    if (this.state !== 'attack' || !m) return;
    if (m.name === 'beckon') this.call(dt);
    if (m.name === 'douse')
      this.at(0.45, 'out', () => {
        this.dark = 2.6;
        this.mind.cool = 1.7;
        const p = this.sk.P[9];
        for (let i = 0; i < 9 * FX.q; i++) FX.add({ p: vadd(p, [rnd(-0.06, 0.06), 0.1, rnd(-0.06, 0.06)]), v: [rnd(-0.2, 0.2), rnd(0.2, 0.5), rnd(-0.2, 0.2)], t: 3, s: 0.02, c: [0.5, 0.25, 0.08], l: 0.8, d: 0.6, sw: 0.5 });
      });
    if (m.slam)
      this.at(m.slam, 'slam', () => {
        const q = this.sk.P[9];
        FX.splashOrDust([q[0], World.height(q[0], q[2]) + 0.02, q[2]], 0.6);
        FX.flash(q, 0.9, [1.5, 0.7, 0.2], 0.22);
        this.flare = 1;
        G.shake(0.2);
      });
  }
  weapon(m) {
    const K = this.sk,
      P = K.P;
    if (m.name === 'bite') return [K.attach(3, [0, 0.76, 0.12]), K.attach(3, [0, 0.72, 0.62]), 0.34];
    if (m.name === 'rake') return [vlerp(P[11], P[12], 0.5), K.attach(12, [0.75, 0.04, 0.72]), 0.14];
    if (m.name === 'rakeR') return [vlerp(P[14], P[15], 0.5), K.attach(15, [-0.75, 0.04, 0.72]), 0.14];
    return [P[7], K.attach(9, [0, 1.36, 1.14]), 0.17];
  }
  shape(P, dt) {
    const K = this.sk,
      p = (k, i = 0) => P[WID.at(k, i)],
      F = this.steps.f,
      S = this.steps,
      s = sin(this.yaw),
      c = cos(this.yaw);
    let floor = 0;
    for (const f of F) floor += f.p[1] / 4;
    K.root([this.pos[0], lerp(this.pos[1], floor, 0.7), this.pos[2]], qaxis(0, 1, 0, this.yaw));
    const front = (F[0].p[1] + F[1].p[1] - F[2].p[1] - F[3].p[1]) / 2,
      gait = S.go ? S.ph * TAU : 0;
    K.T[1] = [S.go ? 0.03 * sin(gait) : 0, p('y') + (S.go ? 0.03 * cos(gait * 2) : 0), p('z')];
    K.L[1] = qmul(qeuler(p('pitch') - clamp(front / 1.35, -0.4, 0.4) + this.lean[1] * 0.3, p('turn'), 0), qaxis(0, 0, 1, p('roll') - this.lean[0] * 0.4 + (S.go ? 0.05 * sin(gait) : 0)));
    K.bend(2, -p('pitch') * 0.5, (S.go ? 0.12 * sin(gait) : 0) - this.w * 0.08);
    let to = 0;
    if (this.roused && !this.dead && this.state !== 'attack' && this.state !== 'open') to = clamp(wrapA(yawOf(this.pos, G.player.pos) - this.yaw), -0.6, 0.6);
    this.turnH = damp(this.turnH, to, 6, dt);
    K.bend(3, p('head'), p('head', 1) + this.turnH);
    K.bend(4, p('jaw'), this.turnH * 0.6);
    const curl = p('rod', 1),
      ry = p('rodY');
    K.bend(5, p('rod'), ry * 0.6);
    K.bend(6, curl * 0.4 - this.lean[1] * 0.25, ry * 0.25);
    K.bend(7, curl * 0.6 - this.lean[1] * 0.25, ry * 0.15);
    K.bend(8, curl * 0.5);
    K.fk(1, 9);
    // the lamp hangs from its ring, and is always a little behind
    const at = K.attach(8, K.b[9]);
    if (this.lampAt && dt > 0) {
      const w = [(at[0] - this.lampAt[0]) / dt, (at[2] - this.lampAt[2]) / dt];
      for (const i of [0, 1]) {
        this.swingV[i] += (-46 * this.swing[i] - 2.4 * this.swingV[i] - 13 * clamp(w[i] - (this.lampW || [0, 0])[i], -1.2, 1.2)) * min(dt, 0.033);
        this.swing[i] = clamp(this.swing[i] + this.swingV[i] * min(dt, 0.033), -1.3, 1.3);
      }
      this.lampW = w;
    }
    this.lampAt = at;
    const low = World.height(at[0], at[2]) + 0.4,
      flat = sat((low + 0.15 - at[1]) * 3);
    K.P[9] = at;
    K.R[9] = qmul(qfromTo([0, -1, 0], vnorm([this.swing[0] + s * 1.6 * flat, -1 + 0.8 * flat, this.swing[1] + c * 1.6 * flat])), qaxis(0, 1, 0, this.yaw + ry * 0.7));
    // limbs
    const body = (x, y, z) => [this.pos[0] + c * x + s * z, this.pos[1] + y, this.pos[2] - s * x + c * z];
    for (let i = 0; i < 4; i++) {
      const b = 10 + i * 3,
        f = F[i],
        sd = i % 2 ? -1 : 1,
        fore = i < 2;
      K.L[b] = Q();
      K.fk(b, b + 1);
      let W = [f.p[0], f.p[1] + 0.09 + (f.up || 0), f.p[2]],
        hang = sat((f.up || 0) * 5);
      if (fore) {
        const k = clamp(p(i ? 'kR' : 'kL')),
          q = i ? 'R' : 'L';
        if (k > 0.004) {
          let x = p(q),
            z = p(q, 2);
          if (this.state === 'attack' && this.aim.k > 0) {
            const e = this.aim.yaw * this.aim.k * 0.8;
            [x, z] = [cos(e) * x + sin(e) * z, cos(e) * z - sin(e) * x];
          }
          const T = body(x, p(q, 1), z);
          T[1] = max(T[1], World.height(T[0], T[2]) + 0.09);
          W = vlerp(W, T, k);
          hang = max(hang, k * smooth(0.1, 0.45, p(q, 1)));
        }
      }
      K.limb(b, b + 1, b + 2, W, [c * sd * 0.9 - s * 0.35, 0.75, -s * sd * 0.9 - c * 0.35]);
      K.unwring(1, b, b + 1);
      const flatQ = qaxis(0, 1, 0, f.yaw === undefined ? this.yaw : f.yaw),
        rest = vnorm(vsub(K.b[b + 2], K.b[b + 1])),
        d = vnorm(vsub(K.P[b + 2], K.P[b + 1]));
      K.R[b + 2] = hang > 0 ? qslerp(flatQ, qmul(qfromTo(qrot(flatQ, rest), d), flatQ), hang * 0.8) : flatQ;
    }
    K.bend(22, -p('tail') * 0.4 - p('pitch') * 0.5, p('tail', 1) * 0.4 - this.w * 0.1);
    K.bend(23, -p('tail') * 0.4, p('tail', 1) * 0.5);
    K.bend(24, -p('tail') * 0.3, p('tail', 1) * 0.6);
    K.fk(22, 25);
    const y = World.height(this.pos[0], this.pos[2]);
    if (this.dead) for (let i = 22; i < 25; i++) K.P[i][1] = max(K.P[i][1], y + 0.08);
    for (const t of this.hem) t.step(dt, G.time, y + 0.05);
  }
  glow(dt) {
    super.glow(dt);
    const m = this.clip,
      hot = this.state === 'attack' && m && m.dmg && this.ct < m.hit[0][0] ? smooth(0.05, 0.9, this.ct / this.peak) : 0;
    this.breath += dt * (this.roused ? 2.1 : 1.15);
    const b = 0.5 + 0.5 * sin(this.breath * 2),
      life = this.dead ? 1 - smooth(0.9, 2.6, this.deadT) : 1;
    this.lampK = damp(this.lampK, this.dark > 0 || this.drowned > 0 ? 0.02 : 1, this.dark > 0 ? 12 : 9, dt);
    this.sounding(dt);
    this.flare = damp(this.flare, 0, 3, dt);
    const k = (this.lampK * (0.72 + 0.34 * b) + 0.8 * hot + 1.1 * this.flare) * life;
    this.lit = k;
    this.act.em = 1.9 * k + this.burnV * 20;
    if (!(this.open > 0)) this.act.emc = [1 + 0.5 * hot, 1 - 0.3 * hot, 1 - 0.5 * hot];
    if (k > 0.04) FX.glows.push({ p: widowLamp(this), s: 0.5 + 0.25 * k, c: [0.62 * k, 0.3 * k, 0.09 * k] });
  }
  lights(L) {
    const k = (this.lit || 0) * (1 - (this.disv || 0));
    if (k > 0.05) L.push({ p: widowLamp(this), c: [2.3 * k, 1.12 * k, 0.36 * k], r: 6.5, v: 0.6 });
  }
}
const widowLamp = f => f.sk.attach(9, [0, 1.5, 1.14]);

if (typeof Wounds !== 'undefined')
  Wounds.body('widow', {
    blood: 'brine',
    inside: { is: 'drowned', own: [0.7, 0.3, 0.05, 0.4], beat: [0.4, 0.8, 0.02] },
    tough: 1,
    parts: [
      { id: 'armL', bone: 11, hp: 48 },
      { id: 'armR', bone: 14, hp: 48 },
      { id: 'legL', bone: 17, hp: 60 },
      { id: 'legR', bone: 20, hp: 60 },
      { id: 'tail', bone: 23, hp: 30 },
    ],
    cleave: false,
  });
Bestiary.add('widow', {
  name: 'Lantern Widow',
  cls: Widow,
  packs: ['foe_widow'],
  cost: 3,
  regions: { parish: 2 },
  tags: ['common', 'large'],
  nacre: 60,
});
