// ───────────────────────── the Haul Hounds ─────────────────────────
// Mooring ropes that were told so often how good they were that they learnt to come when they are called. They run in packs, go round to the side
// you are not looking at, and take hold. What they get hold of they pull, because somebody once praised them for it.
//   A hound runs the way it is going and watches you over its shoulder. When it turns to face you it has made up its mind.
//   tug    a bite that holds. Roll, or strike it, and it lets go
//   howl   calls up the courage of every other hound that hears it
const HND = new Dials({
  y: 1, // of the hips
  z: 1,
  pitch: [1, 'deg'], // + nose down
  roll: [1, 'deg'],
  arch: [1, 'deg'], // + back up, - stretched
  side: [1, 'deg'], // the spine bent round to its left
  neck: [2, 'deg'], // + down, + to its left
  head: [3, 'deg'],
  jaw: [1, 'deg'],
  ears: [1, 'deg'], // + laid back
  tail: [2, 'deg'], // + up
  fore: [2], // where the paws go when they are not on the ground: up, forward
  hind: [2],
  kF: 1,
  kH: 1,
  air: 1,
});
const HND_ON = HND.pose({ y: -0.05, z: 0, pitch: 7, arch: -4, neck: [26, 0], head: [-26, 0, 0], jaw: 9, ears: 38, tail: [-6, 0] }),
  HND_EASE = HND.pose({ y: 0, z: 0, pitch: 0, arch: 2, neck: [6, 0], head: [2, 0, 0], jaw: 4, ears: 0, tail: [8, 0] });
const HND_MOVES = {};
{
  const all = { y: -0.05, z: 0, pitch: 7, roll: 0, arch: -4, side: 0, neck: [26, 0], head: [-26, 0, 0], jaw: 9, ears: 38, tail: [-6, 0], fore: [0, 0], hind: [0, 0], kF: 0, kH: 0, air: 0 },
    K = (n, d, keys, o) => (HND_MOVES[n] = HND.clip(n, d, HND_ON, keys, o));
  K('notice', 0.95, [
    [0, { ears: 0, neck: [4, 0], head: [0, 0, 0] }],
    [0.16, { ears: -30, neck: [-22, 0], head: [8, 0, 16], jaw: 0, pitch: -4, y: 0.02, tail: [40, 0] }],
    [0.45, { ears: -30, neck: [-22, 0], head: [8, 0, -14], jaw: 0, pitch: -4, y: 0.02, tail: [44, 0] }],
    [0.62, { ears: 50, neck: [30, 0], head: [-34, 0, 0], jaw: 34, pitch: 12, y: -0.09 }],
    [0.95, all],
  ]);
  K('hit', 0.42, [
    [0, all],
    [0.08, { y: -0.12, pitch: -8, arch: 20, side: 24, neck: [-10, -30], head: [10, -20, 20], jaw: 40, ears: 70, tail: [-50, 0] }],
    [0.42, all],
  ]);
  K('snap', 0.95, [
    [0, all],
    [0.24, { y: -0.1, z: -0.1, pitch: -2, arch: 14, neck: [-14, 0], head: [6, 0, 10], jaw: 30, ears: 60 }],
    [0.32, { z: -0.12, neck: [-18, 0], jaw: 46 }],
    [0.4, { y: -0.04, z: 0.14, pitch: 4, arch: -14, neck: [30, 0], head: [-30, 0, -6], jaw: 50 }],
    [0.45, { z: 0.17, neck: [32, 0], jaw: 0 }],
    [0.6, { z: 0.08, neck: [26, 8], head: [-22, 0, 14], jaw: 2 }],
    [0.95, all],
  ], { root: [[0, 0], [0.32, -0.12], [0.44, 0.75], [0.6, 0.6]], swing: 'houndBite', fast: 0.08, reach: 0.75, hit: [[0.37, 0.47]], dmg: 9, hold: 0.25,
    use: { near: 0, far: 1.5, arc: 0.6, w: 1.1, cost: 12, cool: 2, tags: ['punish', 'answer'] }, next: { back: 0.9, snap2: 0.8 }, link: 0.6 });
  K('snap2', 0.8, [
    [0, all],
    [0.16, { z: -0.08, side: -14, neck: [-10, -24], head: [0, 0, -14], jaw: 44, ears: 60 }],
    [0.27, { z: 0.15, side: 10, neck: [26, 12], head: [-28, 0, 10], jaw: 50 }],
    [0.32, { z: 0.16, neck: [28, 14], jaw: 0 }],
    [0.8, all],
  ], { root: [[0, 0], [0.18, -0.05], [0.32, 0.7], [0.5, 0.65]], swing: 'houndBite', fast: 0.08, reach: 0.75, hit: [[0.24, 0.35]], dmg: 9, next: { back: 1 }, link: 0.46 });
  // from a long way off, at the throat
  K('leap', 1.5, [
    [0, all],
    [0.3, { y: -0.24, z: -0.1, pitch: 0, arch: 16, neck: [16, 0], head: [-14, 0, 0], ears: 60, tail: [-20, 0], jaw: 0 }],
    [0.52, { y: -0.29, z: -0.16, pitch: -4, arch: 20, neck: [18, 0], head: [-14, 0, 0], ears: 70, jaw: 12 }],
    [0.62, { y: 0.0, z: 0.05, pitch: -26, arch: -18, neck: [-4, 0], head: [-4, 0, 0], jaw: 40, fore: [0.32, 0.18], kF: 1, kH: 0, air: 0.1, tail: [-30, 0] }],
    [0.76, { y: 0.0, pitch: -10, arch: -22, neck: [8, 0], head: [-18, 0, 0], jaw: 56, fore: [0.34, 0.3], hind: [0.12, -0.36], kF: 1, kH: 1, air: 0.52 }],
    [0.88, { pitch: 8, arch: -8, neck: [22, 0], head: [-22, 0, 0], jaw: 6, fore: [0.12, 0.24], hind: [0.2, -0.2], kF: 1, kH: 1, air: 0.3 }],
    [1.0, { y: -0.16, pitch: 16, arch: 18, neck: [4, 0], head: [-18, 0, 0], jaw: 8, fore: [0, 0.05], hind: [0.12, 0.16], kF: 0, kH: 0.6, air: 0 }],
    [1.5, all],
  ], { root: [[0, 0], [0.52, -0.25], [0.6, 0], [0.98, 3.1], [1.12, 3.4]], swing: 'houndHeavy', reach: 0.55, least: 0.4, most: 1.45, stop: 0.1, hit: [[0.66, 0.92]], dmg: 14, peak: 0.52, release: 0.58, hold: 0.45,
    use: { near: 1.6, far: 4.8, arc: 0.4, w: 1.2, cost: 24, cool: 5, tags: ['chase', 'opener', 'punish'] }, next: { back: 0.5 }, link: 1.15 });
  // in under your guard, for the hem or the ankle, and then it holds on
  K('tug', 1.25, [
    [0, all],
    [0.26, { y: -0.2, pitch: 12, arch: -6, neck: [34, 0], head: [-30, 0, 18], jaw: 10, ears: 70, tail: [-24, 0] }],
    [0.4, { y: -0.24, z: -0.1, pitch: 14, neck: [36, 0], head: [-30, 0, 24], jaw: 40 }],
    [0.52, { y: -0.2, z: 0.12, pitch: 12, arch: -16, neck: [44, 0], head: [-36, 0, 30], jaw: 54 }],
    [0.6, { z: 0.16, neck: [46, 0], head: [-34, 0, 34], jaw: 6 }],
    [1.25, all],
  ], { root: [[0, 0], [0.4, -0.15], [0.6, 1.9], [0.75, 2.0]], swing: 'houndBite', fast: 0.12, reach: 0.6, least: 0.3, most: 1.4, stop: 0.05, hit: [[0.48, 0.66]], dmg: 6, parry: true,
    use: { near: 0.4, far: 2.9, arc: 0.5, w: 1, cost: 20, cool: 8, tags: ['answer', 'patient', 'group'] }, link: 1 });
  K('pull', 1.7, [
    [0, { y: -0.2, z: 0.1, pitch: 12, neck: [44, 0], head: [-34, 0, 26], jaw: 6, ears: 70 }],
    [0.16, { y: -0.27, z: -0.2, pitch: 2, arch: 18, neck: [6, 0], head: [-4, 0, 0], jaw: 6, ears: 80, tail: [-10, 30] }],
    [0.4, { z: -0.24, neck: [4, 26], head: [-4, 10, 16], side: 12, tail: [-10, -30] }],
    [0.62, { z: -0.2, neck: [6, -26], head: [-4, -10, -16], side: -12, tail: [-10, 30] }],
    [0.84, { z: -0.24, neck: [4, 28], head: [-4, 10, 16], side: 12, tail: [-10, -30] }],
    [1.06, { z: -0.26, neck: [2, -28], head: [-4, -10, -16], side: -12, jaw: 6 }],
    [1.16, { z: -0.1, neck: [-6, 0], head: [6, 0, 0], side: 0, jaw: 42 }],
    [1.7, all],
  ], { hit: [[1.1, 1.14]], edge: false, dmg: 5, parry: false, swing: false, hold: 0, track: 0, peak: 0.05, release: 0.1 });
  K('back', 0.62, [
    [0, all],
    [0.1, { y: -0.16, pitch: 10, arch: 14 }],
    [0.24, { y: 0.02, pitch: -10, arch: -6, fore: [0.16, -0.04], hind: [0.1, -0.1], kF: 1, kH: 1, air: 0.2, jaw: 24 }],
    [0.4, { y: -0.14, pitch: 8, arch: 12, air: 0, kF: 0, kH: 0 }],
    [0.62, all],
  ], { root: [[0, 0], [0.1, 0], [0.4, -1.9], [0.5, -2]], hit: [[0.58, 0.59]], edge: false, dmg: 0, swing: false, hold: 0, track: 1, peak: 0.03, release: 0.55,
    use: { near: 0, far: 1.2, arc: 2.5, w: 0.5, cost: 6, cool: 3, tags: ['escape'] }, next: { leap: 0.8 }, link: 0.5 });
  // all of them hear it
  K('howl', 2.3, [
    [0, all],
    [0.4, { y: -0.22, pitch: -18, arch: 10, neck: [-10, 0], head: [-20, 0, 0], jaw: 6, ears: 40, tail: [-14, 0] }],
    [0.75, { y: -0.25, pitch: -26, arch: 8, neck: [-40, 0], head: [-46, 0, 0], jaw: 30, ears: 74 }],
    [1.5, { y: -0.25, pitch: -28, neck: [-44, 6], head: [-50, 0, 5], jaw: 38, ears: 80 }],
    [1.8, { pitch: -20, neck: [-24, 0], head: [-26, 0, 0], jaw: 14 }],
    [2.3, all],
  ], { hit: [[0.9, 0.91]], edge: false, dmg: 0, swing: false, hold: 0, track: 0.3, peak: 0.6, release: 0.6,
    use: { near: 3.0, far: 9, arc: 3.2, w: 0.75, cost: 8, cool: 18, tags: ['group', 'opener'], score: m => (m.f.role === 'press' ? 0.4 : 1.2) } });
  K('open', 3, [
    [0, all],
    [0.12, { y: -0.1, pitch: -24, arch: 26, side: 20, neck: [-30, 24], head: [-10, 0, 24], jaw: 50, ears: 80, tail: [-40, 0] }],
    [0.42, { y: -0.4, pitch: 8, arch: 12, side: -8, neck: [38, 14], head: [-6, 0, 20], jaw: 16, ears: 60, tail: [-50, 0], roll: 14 }],
    [2.4, { y: -0.4, pitch: 6, arch: 12, side: -8, neck: [40, 8], head: [-4, 0, 14], jaw: 20, ears: 50, tail: [-46, 0], roll: 12 }],
    [3, all],
  ], { lands: [[0.42, 0.3, 'houndFall', 0.6]] });
  K('spit', 1.6, [
    [0, { y: -0.36, pitch: 6, neck: [30, 0], jaw: 20 }],
    [0.28, { y: -0.18, pitch: -30, arch: 24, neck: [-40, 0], head: [-20, 0, 10], jaw: 56, ears: 80, fore: [0.24, 0.1], kF: 1 }],
    [1.0, { y: -0.2, pitch: -26, arch: 20, neck: [-36, 10], head: [-16, 0, -10], jaw: 46, fore: [0.2, 0.06], kF: 1 }],
    [1.6, { y: -0.36, pitch: 4, neck: [30, 0], kF: 0 }],
  ]);
  // it lies down on its side, the way it would by a stove
  K('die', 2.4, [
    [0, all],
    [0.2, { y: -0.08, pitch: -12, arch: 20, side: 20, neck: [-24, 20], head: [0, 0, 20], jaw: 46, ears: 80 }],
    [0.6, { y: -0.3, pitch: 6, roll: 34, arch: 14, neck: [20, 0], head: [0, 0, 0], jaw: 14, kF: 0.6, kH: 0.6, fore: [0, 0.1], hind: [0, 0.1], ears: 40 }],
    [0.92, { y: -0.52, pitch: 0, roll: 86, arch: 10, side: -8, neck: [12, 0], head: [6, 0, 0], jaw: 8, kF: 1, kH: 1, fore: [0.12, 0.12], hind: [0.12, 0.1], tail: [-30, 0], ears: 10 }],
    [1.6, { y: -0.52, roll: 87, arch: 24, neck: [26, 0], head: [14, 0, 0], jaw: 4, kF: 1, kH: 1, fore: [0.22, 0.02], hind: [0.22, 0.12], tail: [-20, 30] }],
    [2.4, { y: -0.52, roll: 87, arch: 26, neck: [28, 0], head: [16, 0, 0], jaw: 0, kF: 1, kH: 1, fore: [0.23, 0], hind: [0.23, 0.12], tail: [-20, 30] }],
  ], { dead: true, lands: [[0.9, 0.5, 'houndFall']] });
}
const HND_HOMES = [[0.12, 0.27], [-0.12, 0.27], [0.125, -0.4], [-0.125, -0.4]];
const HND_PLANS = {
  // to whichever side of you has nobody looking at it
  heel: {
    time: [0.8, 1.8],
    want: m => (m.d < 7 ? 0.75 + 0.5 * m.te.cunning + (Troupe.all.length > 1 ? 0.35 : 0) : -1),
    start(m) {
      m.way = wrapA(yawOf(G.player.pos, m.f.pos) - G.player.yaw) > 0 ? 1 : -1;
    },
    go(m) {
      const q = G.player,
        a = q.yaw + PI - m.way * 0.5,
        r = m.ring() * 0.8,
        x = q.pos[0] + sin(a) * r - m.f.pos[0],
        z = q.pos[2] + cos(a) * r - m.f.pos[2],
        l = hypot(x, z),
        v = m.f.speed.run * sat(l / 1.6);
      if (l < 0.7) return m.step(0, 0);
      // round, not through
      const b = yawOf(q.pos, m.f.pos),
        out = m.d < 1.6 ? 1 - m.d / 1.6 : 0;
      m.f.want.x = (x / l) * v + sin(b) * out * v;
      m.f.want.z = (z / l) * v + cos(b) * out * v;
    },
    until: m => abs(wrapA(yawOf(G.player.pos, m.f.pos) - G.player.yaw)) > 2.3 && m.d < 4 && m.pt > 0.4,
  },
};

class Hound extends Beast {
  constructor(assets, row, o) {
    super(assets, row, {
      kind: 'hound',
      hp: 50,
      stanceMax: 34,
      mass: 0.6,
      flinch: 8,
      r: 0.36,
      ripR: 1.3,
      coup: { by: 'ripoD', far: 0.95 },
      stagger: 2.6,
      noticeT: 0.95,
      speed: { walk: 1.7, run: 5.6, side: 3.2, back: 2.3, accel: 15, turn: 7.5 },
      mind: { near: 0.9, ring: 3.2, eyes: { range: 14, wide: 1.9 }, react: 0.22, temper: { bold: 0.62, patient: 0.3, cunning: 0.5, fear: 0.45, tempo: 1.08 }, plans: HND_PLANS },
      maxRun: 2,
      ...o,
      mesh: 'hound',
      bones: 'houndRig',
      dials: HND,
      stance: HND_ON,
      ease: HND_EASE,
      moves: HND_MOVES,
      loose: { y: [24, 0.6], pitch: [24, 0.65], roll: [22, 0.8], arch: [26, 0.6], side: [20, 0.5], neck: [24, 0.5], head: [28, 0.5], jaw: [46, 0.6], ears: [15, 0.3], tail: [12, 0.35], kF: [40, 1], kH: [40, 1], air: [50, 1], fore: [30, 0.8], hind: [30, 0.8], z: [30, 0.7] },
      feet: { homes: HND_HOMES, phase: [0, 0.5, 0.5, 0], stride: s => 0.55 + 0.34 * s, duty: [0.6, 0.34], run: [2.4, 5], lift: [0.09, 0.17], reach: 0.14, twist: 0.5, quick: 0.18, max: 0.42, toe: 0, span: 0.34 },
    });
    this.act.rim = 0.36;
    const w = 0.8 + 0.4 * abs(n1(this.seed + 2));
    this.act.tint = [w * (1 + 0.08 * n1(this.seed + 5)), w, w * (1 - 0.06 * n1(this.seed + 6))];
    this.size = 0.94 + 0.12 * abs(n1(this.seed + 4));
    this.lead = new Tail(this.sk, 4, [0.09, 0.73, 0.46], 23, 6, 0.72, { r: 0.02, grav: -9, drag: 3, stir: 0.05, round: true });
    this.brush = [0, 0];
    this.wag = 0;
    this.turnH = 0;
    this.nodH = 0;
    this.lies = 1.3; // it is down on its side before it goes
    this.stand();
  }
  stand() {
    super.stand();
    if (this.lead) this.lead.s.fresh = true;
  }
  core() {
    return this.sk.P[3].slice();
  }
  lockP() {
    return vlerp(this.sk.P[3], this.sk.P[2], 0.4);
  }
  caps() {
    const P = this.sk.P;
    return [[P[1], P[3], 0.19, 'body'], [P[4], this.sk.attach(5, [0, 0.93, 0.74]), 0.13, 'head']];
  }
  voice(what, m, o) {
    const at = { p: this.pos, r: (1.06 - 0.5 * (this.size - 1)) * rnd(0.95, 1.05), ...o };
    if (what === 'wind') Snd.play('houndWind', at);
    else if (what === 'attack') {
      if (m.name === 'leap') return; // that is one great bark (swing)
      if (m.name === 'howl') Snd.play('houndHowl', at);
      else if (m.name === 'pull') Snd.play('houndPull', at);
      else if (m.name !== 'back') Snd.play('houndAtk', at);
    } else if (what === 'notice') Snd.play('houndNotice', at);
    else if (what === 'hurt' || what === 'open' || what === 'stab') Snd.play('houndHurt', at);
    else if (what === 'die') Snd.play('houndDie', at);
  }
  step(i, f, k) {
    if (f.p[1] < -0.01) FX.splash([f.p[0], 0, f.p[2]], 0.12 + 0.08 * k, 2);
    if (i !== 3) Snd.play('houndStep', { p: f.p, v: 0.16 + 0.2 * k });
  }
  fight(dt) {
    super.fight(dt);
    if (this.state !== 'fight' || G.player.dead) return;
    // it runs the way it is going, and looks at you over its shoulder; square to you, it means it
    const w = this.want,
      v = hypot(w.x, w.z);
    if (v > 1.3 && this.mind.cool > 0.2) {
      w.yaw = atan2(w.x, w.z);
      w.turn = 1;
    }
  }
  // it was only ever told to hold on
  onLanded(m) {
    if (m.name === 'tug' && !G.player.dead) {
      this.latched = true;
      this.perform('pull', { sure: true, hold: 0, wind: 1, rec: 1 });
    }
  }
  onMove(name) {
    if (name !== 'pull') this.latched = false;
  }
  hurt(d, poise, h) {
    if (this.latched) {
      this.latched = false;
      poise *= 1.5;
    }
    return super.hurt(d, poise, h);
  }
  haulHero(dt) {
    const p = G.player,
      t = this.ct;
    if (p.dead || p.state === 'roll' || t > 1.1 || this.dist() > 1.5) {
      this.latched = false;
      this.mind.cool = max(this.mind.cool, 0.6);
      return;
    }
    // backward, in jerks, and you with it
    const a = this.yaw + PI,
      v = (0.7 + 1.7 * max(0, sin((t - 0.1) * 14.3))) * dt,
      x = sin(a) * v,
      z = cos(a) * v;
    this.go2(x, z, dt);
    const [px, pz] = World.collide(p.pos[0] + x, p.pos[2] + z, p.r, -99, 999);
    p.pos[0] = px;
    p.pos[2] = pz;
    this.at(1.06, 'rip', () => {
      if (this.latched) p.takeHit({ dmg: 6, kind: 'light', foe: this, parry: false, from: this.pos });
      this.latched = false;
    });
  }
  // on the hero's chain, or thrown from it: held by the chest, and the rest of it streams out behind
  onSling(o) {
    this.slung = o;
    if (!o) return;
    this.pos[0] = o.p[0];
    this.pos[2] = o.p[2];
    this.yaw = this.want.yaw = atan2(-o.out[0], -o.out[2]);
    this.w = 0;
    this.st = 0;
  }
  over(P, dt) {
    const m = this.clip;
    if (this.state === 'slung') {
      const o = this.slung,
        s = sin(this.sway.t * 23),
        c = cos(this.sway.t * 17),
        set = (k, ...v) => v.forEach((x, i) => (P[HND.at(k, i)] = x));
      this.latched = false;
      set('pitch', o && o.held ? 0.35 : 0.1);
      set('roll', 0.55 + 0.15 * s);
      set('arch', -0.35 + 0.14 * c);
      set('side', 0.25 * s);
      set('neck', -0.5, 0.25 * c);
      set('head', -0.3, 0, 0.3 * s);
      set('jaw', 0.8 + 0.2 * c);
      set('ears', 1.2);
      set('kF', 1);
      set('kH', 1);
      set('fore', 0.06 + 0.05 * c, 0.14 + 0.08 * s);
      set('hind', 0.14 - 0.05 * s, -0.3 - 0.08 * c);
      set('tail', 0.5, 0.4 * s);
      return;
    }
    if (this.state !== 'attack' || !m) {
      this.latched = false;
      if (!this.dead && random() < dt * 0.12) Snd.play(random() < 0.5 ? 'houndCreak' : 'houndIdle', { p: this.pos, v: 0.6 });
      return;
    }
    if (m.name === 'pull' && this.latched) this.haulHero(dt);
    if (m.name === 'howl')
      this.at(0.9, 'call', () => {
        FX.dome(this.sk.P[5], 3, [0.9, 0.55, 0.25], 0.6);
        for (const o of G.foes)
          if (o !== this && !o.dead && !o.gone && !o.dormant && o.mind && dist2(o.pos, this.pos) < 16) {
            if (!o.roused) o.mind.heard = { t: 0.3 + rnd(0.5), p: this.pos.slice() };
            if (!(o instanceof Hound)) continue;
            o.mind.fright = 0;
            o.mind.drive = 1.2;
            o.mind.breath = 100;
            o.mind.cool = min(o.mind.cool, rnd(0.2, 0.9));
          }
      });
  }
  standing(B, dt) {
    const S = this.sway,
      at = (k, i = 0) => HND.at(k, i),
      v = hypot(this.v[0], this.v[1]);
    B[at('y')] += 0.012 * S.b;
    B[at('arch')] += 0.05 * S.b * (0.4 + S.deep);
    B[at('head', 2)] += 0.09 * S.n(4, 0.5);
    B[at('jaw')] += (0.05 + 0.22 * S.deep) * S.b;
    B[at('ears')] += 0.25 * S.n(5, 0.7);
    if (!this.roused) {
      // nose down along the ground, then up to listen
      const n = smooth(-0.1, 0.35, S.n(8, 0.18));
      B[at('neck')] += 0.95 * n;
      B[at('head')] += 0.35 * n + 0.06 * sin(S.t * 9) * n;
      B[at('pitch')] += 0.1 * n;
      // pleased with itself about nothing
      this.wag = damp(this.wag, S.n(9, 0.14) > 0.25 ? 1 : 0.12, 2, dt);
    } else this.wag = damp(this.wag, 0, 4, dt);
    B[at('tail', 1)] += 0.75 * sin(S.t * 11) * this.wag + 0.12 * S.n(6, 0.8);
    if (v > 2.2) {
      const k = smooth(2.2, 4.5, v);
      B[at('neck')] -= 0.22 * k;
      B[at('head')] += 0.16 * k;
      B[at('ears')] += 0.5 * k;
      B[at('tail')] += 0.2 * k;
      B[at('jaw')] += 0.2 * k;
    }
  }
  weapon(m) {
    const K = this.sk;
    return [K.attach(5, [0, 0.95, 0.58]), K.attach(5, [0, 0.9, 0.84]), m.name === 'tug' ? 0.2 : 0.16];
  }
  shape(P, dt) {
    const K = this.sk,
      p = (k, i = 0) => P[HND.at(k, i)],
      F = this.steps.f,
      S = this.steps,
      z0 = this.size,
      roll = p('roll'),
      air = max(0, p('air')),
      sp = hypot(this.v[0], this.v[1]),
      run = this.clip ? 0 : S.run,
      ph = S.ph * TAU;
    let front = 0,
      back = 0;
    for (let i = 0; i < 4; i++) i < 2 ? (front += F[i].p[1] / 2) : (back += F[i].p[1] / 2);
    const slope = clamp((back - front) / 0.67, -0.5, 0.5) * (1 - sat(roll)),
      yaw = qaxis(0, 1, 0, this.yaw);
    K.root([this.pos[0], lerp(this.pos[1], (front + back) / 2, 0.7), this.pos[2]], yaw);
    // a gallop is the back opening and closing
    const g = run * sin(ph),
      bob = S.go ? (0.012 + 0.045 * run) * cos(ph * (run > 0.5 ? 1 : 2)) : 0;
    K.T[1] = [0, p('y') + (z0 - 1) * 0.68 + air + bob, p('z') + 0.04 * g];
    const lean = this.lean,
      arch = p('arch') + 0.34 * g,
      side = p('side') + clamp(this.w * 0.11, -0.5, 0.5);
    K.L[1] = qmul(qaxis(0, 0, 1, roll - lean[0] * 0.9), qeuler(p('pitch') + slope - lean[1] * 0.5 - arch * 0.55 - 0.08 * g, 0, 0));
    K.bend(2, arch * 0.5, side * 0.5);
    K.bend(3, arch * 0.6, side * 0.5);
    // the head keeps you in sight whatever the rest is doing
    let to = 0,
      nod = 0;
    if ((this.roused || this.up) && !this.dead && !this.latched && this.state !== 'open' && this.state !== 'spit' && this.move !== 'howl') {
      const e = this.up || (G.player.core ? G.player.core() : vadd(G.player.pos, [0, 1.1, 0])),
        h = K.P[4];
      to = clamp(wrapA(yawOf(h, e) - this.yaw - side), -1.75, 1.75);
      nod = clamp(-atan2(e[1] - h[1], dist2(h, e)), this.up ? -2 : -0.6, 0.4) * 0.6;
    }
    this.turnH = damp(this.turnH, to, 9, dt);
    this.nodH = damp(this.nodH, nod, 9, dt);
    K.bend(4, p('neck') - arch * 0.3, p('neck', 1) + this.turnH * 0.5);
    K.L[5] = qmul(qeuler(p('head') + this.nodH, p('head', 1) + this.turnH * 0.5, 0), qaxis(0, 0, 1, p('head', 2)));
    K.bend(6, p('jaw'));
    K.fk(1, 7);
    // legs
    const root = K.P[0],
      lie = sat((roll - 0.6) * 1.5),
      s = sin(this.yaw),
      c = cos(this.yaw);
    for (let i = 0; i < 4; i++) {
      const b = 7 + i * 3,
        f = F[i],
        fore = i < 2,
        h = HND_HOMES[i],
        k = clamp(p(fore ? 'kF' : 'kH'));
      K.L[b] = Q();
      K.fk(b, b + 1);
      let W = [f.p[0], f.p[1] + 0.06 + (f.up || 0), f.p[2]];
      if (k > 0.003) {
        const up = p(fore ? 'fore' : 'hind'),
          fw = p(fore ? 'fore' : 'hind', 1);
        // hung from its own shoulder, so that it rolls over with it
        const T = K.attach(fore ? 3 : 1, [h[0], 0.06 + up + (i % 2 ? 0.03 : 0), h[1] + fw + (i % 2 ? 0.05 : -0.02)]);
        T[1] = max(T[1], World.height(T[0], T[2]) + 0.05);
        W = vlerp(W, T, k);
      }
      const pole = fore ? [-s, 0.05, -c] : [s, 0.1, c];
      if (lie > 0) pole[1] += 0.2 * lie;
      K.limb(b, b + 1, b + 2, W, pole);
      const flat = qmul(qaxis(0, 1, 0, f.yaw), qaxis(1, 0, 0, max(0, f.pit) * 1.1 + 2.2 * (f.up || 0)));
      K.R[b + 2] = k > 0.003 ? qslerp(flat, qmul(K.R[fore ? 3 : 1], qaxis(1, 0, 0, 0.7)), k) : flat;
      void root;
    }
    // ears and tail
    K.bend(29, 0, 0, 0);
    if (this.state === 'slung' && this.slung) {
      // all of it hangs from where the chain has it
      const d = vsub(this.slung.p, K.P[3]);
      for (const q of K.P) for (let i = 0; i < 3; i++) q[i] += d[i];
    }
    const e = p('ears') + clamp(sp * 0.05, 0, 0.4);
    K.L[29] = qeuler(0, -e * 0.7, -e * 0.45);
    K.L[30] = qeuler(0, e * 0.7, e * 0.45);
    K.fk(29, 31);
    for (let i = 0; i < 4; i++) K.bend(19 + i, -p('tail') * (i ? 0.22 : 0.5) + 0.05 * g, p('tail', 1) * (0.2 + 0.12 * i) - side * 0.3);
    K.fk(19, 23);
    if (this.dead) for (let i = 19; i < 23; i++) K.P[i][1] = max(K.P[i][1], root[1] + 0.05);
    this.lead.step(dt, G.time, World.height(this.pos[0], this.pos[2]) + 0.005);
  }
  glow(dt) {
    super.glow(dt);
    const m = this.clip,
      hot = this.state === 'attack' && m && m.dmg && this.ct < m.hit[0][0] ? smooth(0, 0.8, this.ct / this.peak) : 0,
      dead = this.dead ? 1 - smooth(0.6, 1.8, this.deadT) : 1;
    this.act.em = (this.roused ? 1.6 + 3 * hot : 0.7) * dead + this.burnV * 20;
    if (dead > 0.1 && this.roused) for (const s of [1, -1]) FX.glows.push({ p: this.sk.attach(5, [s * 0.074, 0.985, 0.625]), s: 0.07 + 0.05 * hot, c: [1.1 * dead, (0.5 - 0.2 * hot) * dead, 0.12 * dead] });
  }
}

if (typeof Wounds !== 'undefined')
  Wounds.body('hound', {
    blood: 'water',
    inside: 'hollow',
    tough: 0.7,
    parts: [{ id: 'head', bone: 4, hp: 40, only: 'dead' }],
    cleave: true,
  });
Bestiary.add('hound', {
  name: 'Haul Hound',
  cls: Hound,
  packs: ['foe_hound'],
  cost: 1,
  regions: { kelp: 3, shoal: 1 },
  tags: ['common'],
  nacre: 16,
});
