// ───────────────────────── the Lantern Widow ─────────────────────────
// Her husband was lost at sea, and she lit a lamp to bring him home. It brings strangers to her door instead. Every time, for a moment, she thinks that it is him.
// From along the street she is a woman in a veil, on her knees behind a light. What she kneels on is her own mouth. And he did come home: he has grown into the small of her
// back, as the male of an anglerfish does, and it is he who carries her. She has never turned round far enough to see it.
//   beckon   the lamp calls. Look away from it and it has no hold on you
//   douse    the lamp goes out, and she is somewhere else when it is lit again. It is always lit before she strikes
//   gulp     her lap opens, and what stands before it is drawn in. Then she looks to see who it is
//   rush     he throws her down the street
//   cuff     and nobody is to stand behind her
// Her bones, her hands, the lamp and her clothes are in widow_body.js, and her moves in widow_moves.js
const WID = new Dials({
  y: 1, // of all that she sits on
  z: 1,
  pitch: [1, 'deg'], // + nose down
  roll: [1, 'deg'],
  turn: [1, 'deg'],
  up: [1, 'deg'], // the jaw that is her apron, + open. It was modelled ajar: -8 is shut
  low: [1, 'deg'], // and the one that is her lap
  lick: [2, 'deg'], // her tongue, + out and up, + to its left
  swell: 1, // how far the pleats under it are drawn out
  waist: [3, 'deg'], // the woman: + bowed, + turned to her left, + leaning to her right
  head: [3, 'deg'], // the same
  rod: [2, 'deg'], // the bracket: + forward and down, and how far it curls the same way
  rodY: [1, 'deg'], // round to her left
  cast: 1, // how far the lamp flies out in line with it, instead of hanging
  L: 3, // where the wrists of her hands go, in body space, and how much: 0 and they are what she walks on
  R: 3,
  kL: 1,
  kR: 1,
  gL: 1, // -1 claws, 0 at rest, 1 a fist
  gR: 1,
  wL: [2, 'deg'], // bent at the wrist, + towards the palm, and the palm turned up
  wR: [2, 'deg'],
  el: 1, // her elbows: 0 out and up, as she walks on them, 1 hanging as a woman's do, 2 folded behind her under the veil, where nobody can see how long her arms are
  lap: 1, // both of them folded in her lap, or
  cup: 1, // round the lamp, or
  grab: 1, // on the bracket behind her head, or
  take: 1, // on either side of your helm
  hL: 3, // his, the same way
  hR: 3,
  khL: 1,
  khR: 1,
  ghL: 1,
  ghR: 1,
  loin: [2, 'deg'], // his back: + up off the floor, + round to her left
});
const WID_ALL = {
    y: 0.02, z: 0, pitch: 2, roll: 0, turn: 0, up: -2, low: -3, lick: [0, 0], swell: 0, waist: [9, 0, 0], head: [8, 0, 0], rod: [0, 0], rodY: 0, cast: 0,
    L: [0.6, 0.35, 0.6], R: [-0.6, 0.35, 0.6], kL: 0, kR: 0, gL: 0, gR: 0, wL: [0, 0], wR: [0, 0], el: 0, lap: 0, cup: 0, grab: 0, take: 0,
    hL: [0.6, 0.35, -0.8], hR: [-0.6, 0.35, -0.8], khL: 0, khR: 0, ghL: 0, ghR: 0, loin: [0, 0],
  },
  // on her knees, with her hands in her lap
  WID_REST = { ...WID_ALL, y: -0.27, pitch: 0, up: -8, low: -8, waist: [7, 0, 0], head: [15, 0, 0], rod: [5, 3], kL: 1, kR: 1, el: 2, lap: 1 };
const WID_ON = WID.pose(WID_ALL),
  WID_EASE = WID.pose(WID_REST);
const WID_BELLY = [[0, 0.285, 0.12], [0, 0.31, 0.3], [0.27, 0.335, 0.1], [-0.27, 0.335, 0.1], [0, 0.44, 0.49]]; // the underside of her lap, as modelled, and its chin
const WID_OUT = 3.6; // seconds that water keeps her lamp out

class Widow extends Beast {
  constructor(assets, row, o) {
    super(assets, row, {
      kind: 'widow',
      hp: 190,
      stanceMax: 88,
      mass: 1.35,
      flinch: 15,
      r: 0.58,
      ripR: 1.6,
      heft: 0.9,
      coup: { by: 'ripo', far: 1.66, near: 0.86, eye: 3.4 }, // between its jaws
      stagger: 3,
      noticeT: 2.7,
      speed: { walk: 1.1, run: 3.3, side: 1.3, back: 1.5, accel: 7, turn: 3.6 },
      mind: { near: 1.4, ring: 3.0, eyes: { range: 6.5, wide: 2.2 }, temper: { bold: 0.45, patient: 0.75, cunning: 0.6, fear: 0.2, tempo: 0.95 }, plans: WID_PLANS },
      ...o,
      mesh: 'widow',
      bones: 'widowRig',
      dials: WID,
      stance: WID_ON,
      ease: WID_EASE,
      moves: WID_MOVES,
      loose: {
        y: [15, 0.55], z: [20, 0.7], pitch: [16, 0.55], roll: [14, 0.6], turn: [18, 0.6], up: [30, 0.5], low: [28, 0.45], lick: [14, 0.35], swell: [11, 0.35], waist: [17, 0.5], head: [15, 0.45], rod: [18, 0.36], rodY: [18, 0.4], cast: [30, 1],
        L: [26, 0.65], R: [26, 0.65], kL: [30, 1], kR: [30, 1], gL: [26, 0.8], gR: [26, 0.8], wL: [22, 0.55], wR: [22, 0.55], el: [16, 0.8], lap: [24, 1], cup: [24, 1], grab: [28, 1], take: [22, 1],
        hL: [26, 0.65], hR: [26, 0.65], khL: [30, 1], khR: [30, 1], ghL: [26, 0.8], ghR: [26, 0.8], loin: [16, 0.5],
      },
      feet: { homes: [[0.6, 0.5], [-0.6, 0.5], [0.6, -0.86], [-0.6, -0.86]], phase: [0, 0.5, 0.56, 0.06], stride: s => 0.62 + 0.27 * s, lift: [0.09, 0.19], reach: 0.2, twist: 0.45, quick: 0.26, max: 0.6, free: 2, toe: 0, run: [9, 10] },
    });
    this.act.two = true;
    this.lies = 3.5; // she kneels, and the lamp goes out in her hands first
    this.act.rim = 0.34;
    const w = 0.92 + 0.16 * abs(n1(this.seed + 2));
    this.act.tint = [w, w, w * (1 + 0.04 * n1(this.seed + 7))];
    this.lampK = 1; // how brightly it burns
    this.flare = 0;
    this.dark = 0;
    this.turnH = 0;
    this.breath = 0;
    this.gait = 0;
    this.gv = [0, 0];
    this.hands = new WidowHands(this.sk, assets.widowAxes, this.seed);
    this.lamp = new WidowLamp(this.sk);
    this.cloth = new WidowCloth(this.sk);
    this.own = ''; // what she is about when nobody is there
    this.ownT = rnd(1, 5);
    this.holds = false;
    this.hop = null;
    this.waftT = rnd(2, 6);
    this.stand();
  }
  stand() {
    super.stand();
    if (!this.cloth) return;
    this.cloth.still();
    this.lamp.fresh = true;
    this.was = null;
  }
  core() {
    return this.sk.P[WDB.body].slice();
  }
  headP() {
    return this.sk.P[WDB.head].slice();
  }
  lockP() {
    return vadd(vlerp(this.sk.P[WDB.body], this.sk.P[WDB.chest], 0.55), [0, 0.02, 0]);
  }
  caps() {
    const K = this.sk,
      P = K.P;
    return [
      [P[WDB.loins], K.attach(WDB.body, [0, 0.6, 0.12]), 0.41, 'body'],
      [P[WDB.waist], P[WDB.neck], 0.15, 'body'],
      [P[WDB.neck], K.attach(WDB.head, [0, 1.66, -0.12]), 0.13, 'head'],
      [P[WDB.his], P[WDB.hips], 0.17, 'body'],
      ...[WDB.armL, WDB.armR].flatMap(b => [[P[b], P[b + 1], 0.07, 'arm'], [P[b + 1], P[b + 2], 0.065, 'arm']]),
      ...[WDB.hisL, WDB.hisR].map(b => [P[b + 1], P[b + 2], 0.07, 'arm']),
    ];
  }
  // is it him that a blow at p has met?
  isHim(p) {
    const P = this.sk.P,
      n = q => vdist(p, q);
    return min(n(P[WDB.his]), n(P[WDB.hips]), n(P[WDB.hisL + 1]), n(P[WDB.hisR + 1])) < min(n(P[WDB.body]), n(P[WDB.chest]), n(P[WDB.armL + 1]), n(P[WDB.armR + 1]));
  }
  voice(what, m, o) {
    const at = { p: this.pos, r: rnd(0.95, 1.05), ...o };
    if (what === 'attack' && m.swing === false) return; // then it is the lamp that is heard (sounding)
    const his = m && /^(rush|cuff)/.test(m.name || ''); // these are his, and he has only half a voice left
    if (what === 'wind') Snd.play(his ? 'widowHim' : 'widowWind', at);
    else if (what === 'attack') his || /^(bite|gulp)$/.test(m.name) || Snd.play('widowAtk', at); // with her mouth full she says nothing
    else if (what === 'notice') Snd.play('widowRise', at);
    else if (what === 'hurt' || what === 'open' || what === 'stab') Snd.play(this.himT > 0 ? 'widowHim' : 'widowHurt', at);
    else if (what === 'die') Snd.play('widowDie', at);
  }
  step(i, f, k) {
    if (i < 2 && this.p(i ? 'kR' : 'kL') + this.p('lap') > 0.5) return; // that one is in her lap
    if (f.p[1] < -0.01) FX.splash([f.p[0], 0, f.p[2]], 0.18 + 0.08 * k, 3);
    if (this.dark <= 0 || i > 1) Snd.play('widowStep', { p: f.p, v: (i < 2 ? 0.25 : 0.18) + 0.2 * k, r: i < 2 ? rnd(0.95, 1.05) : rnd(0.78, 0.86) });
    // whoever is carried feels each hand that takes the weight
    this.add.v[WID.at('roll')] += (i & 1 ? 0.16 : -0.16) * k;
    this.add.v[WID.at('y')] -= 0.09 * k;
    this.add.v[WID.at('waist', 2)] += (i & 1 ? 0.22 : -0.22) * k;
  }

  // ───── the lamp
  relight() {
    if (this.dark <= 0) return;
    this.dark = 0;
    this.lampK = 1.2;
    this.flare = 1;
    Snd.play('widowLight', { p: this.pos });
    FX.flash(widowLamp(this), 1.1, [1.6, 0.8, 0.25], 0.25);
  }
  onMove(name) {
    if (name !== 'douse') this.relight();
    if (name !== 'keep') this.letGo();
    if (name !== 'waft') this.hop = null;
  }
  // Water puts it out, and that was not her doing. Without it she does not know where anybody is: she stands and feels for it until it has caught again
  onSoak(what, k) {
    if (what !== 'water' || k < 0.35 || this.dead || this.dormant || this.drowned > 0) return;
    this.dark = this.lampK = this.flare = 0;
    this.breakOpen(WID_OUT);
    this.drowned = WID_OUT;
    const p = widowLamp(this);
    Snd.play('sizzle', { p, v: 1, r: 0.9 });
    for (let i = 0; i < 9 * FX.q; i++) Soak.steam(vadd(p, [fxr(-0.1, 0.1), fxr(0, 0.15), fxr(-0.1, 0.1)]), 0.8);
  }
  // It hums like a beacon while it calls, and sinks with the light when she pinches it out. In the dark there is only wet cloth, going round you
  sounding(dt) {
    const m = this.state === 'attack' && this.clip,
      t = this.ct;
    if (this.dead) return;
    if (m && m.name === 'beckon') {
      const v = 2.2 * smooth(0, 0.7, t) * (1 - smooth(2.4, 3, t));
      if (v > 0.04) Snd.run(this, 'widowLure', widowLamp(this), v, 1 + 0.03 * sin(t * 5));
    } else if (this.dark > 0) {
      const o = this.goneFrom || (this.goneFrom = [this.pos[0], this.pos[2]]),
        go = dt > 0 ? hypot(this.pos[0] - o[0], this.pos[2] - o[1]) / dt : 0;
      this.goneFrom = [this.pos[0], this.pos[2]];
      if (dt > 0) this.hemV = damp(this.hemV || 0, clamp(go / 3, 0, 1), 6, dt);
      if (this.lampK > 0.12) Snd.run(this, 'widowLure', widowLamp(this), 1.8 * this.lampK, 0.5 + 0.5 * this.lampK);
      else if (this.hemV > 0.05) Snd.run(this, 'widowHem', this.pos, 0.25 + 0.75 * this.hemV, 0.86 + 0.2 * this.hemV);
    } else if (m && m.name === 'douse') Snd.run(this, 'widowLure', widowLamp(this), 1.8 * smooth(0, 0.25, t));
    else this.goneFrom = null;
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
    this.draws(1.55 * see * smooth(0.8, 1.3, t) * dt);
    if (random() < dt * 26 * FX.q) this.mote(widowLamp(this), [1.5, 0.75, 0.2], 1.6);
  }
  // he comes nearer by so many metres, whatever he does with his feet
  draws(v) {
    const p = G.player,
      a = yawOf(p.pos, this.pos),
      [x, z] = World.collide(p.pos[0] + sin(a) * v, p.pos[2] + cos(a) * v, p.r, -99, 999);
    p.pos[0] = x;
    p.pos[2] = z;
  }
  mote(to, c, v) {
    const p = G.player,
      e = p.core ? p.core() : vadd(p.pos, [0, 1.1, 0]),
      a = vadd(e, [rnd(-0.4, 0.4), rnd(-0.5, 0.5), rnd(-0.4, 0.4)]);
    FX.add({ p: a, v: vmul(vnorm(vsub(to, a)), v), t: 3, s: 0.016, c, l: 1, d: 0.1, sw: 0.4 });
  }

  // ───── the lap
  gullet() {
    return this.sk.attach(WDB.body, [0, 0.6, 0.22]);
  }
  // everything in front of it goes in: the water first, and then you
  sucks(dt) {
    const t = this.ct;
    if (t < 0.7 || t > 1.42) return;
    const k = smooth(0.7, 1.15, t),
      to = this.gullet(),
      p = G.player,
      s = sin(this.yaw),
      c = cos(this.yaw);
    for (let n = dt * 70 * k * FX.q; random() < n; n--) {
      const a = rnd(-0.75, 0.75),
        r = rnd(1.2, 3.4),
        q = [this.pos[0] + s * r * cos(a) + c * r * sin(a), 0, this.pos[2] + c * r * cos(a) - s * r * sin(a)];
      q[1] = World.height(q[0], q[2]) + rnd(0.03, 1.5);
      FX.add({ p: q, v: vmul(vnorm(vsub(to, q)), rnd(2.4, 4.6)), t: r / 4.2, s: rnd(0.012, 0.03), c: [0.42, 0.5, 0.52], l: 0.5, d: 0, sw: 0.3 });
    }
    if (p.dead || p.held || p.state === 'roll') return;
    const d = this.dist(),
      a = abs(wrapA(yawOf(this.pos, p.pos) - this.yaw));
    if (d < 0.9 || d > 4 || a > 0.7) return;
    this.draws(1.75 * k * (1 - smooth(3, 4, d)) * (1 - smooth(0.4, 0.7, a)) * dt);
  }
  onLanded(m) {
    if (m.name !== 'gulp' || G.player.dead) return;
    const at = () => {
        // he stands in it, and not on the street
        const q = this.sk.attach(WDB.body, [0, 0.6, 0.24]);
        return [q[0], max(q[1] + 1.08, World.height(q[0], q[2]) + 1.6), q[2]];
      },
      held = G.player.hold({
        at,
        yaw: () => this.yaw + PI,
        dur: 2.75,
        need: 8,
        onFree: broke => {
          this.holds = false;
          if (!broke || this.dead || this.state !== 'attack') return;
          // he has kicked his way out of it
          this.stance += 34;
          if (this.stance >= this.stanceMax) this.breakOpen(this.stagger);
          else this.reel({ dir: dirY(yawOf(G.player.pos, this.pos)), p: this.core() }, 1.4);
        },
      });
    if (!held) return;
    this.holds = true;
    this.perform('keep', { sure: true, hold: 0, wind: 1, rec: 1 });
  }
  letGo() {
    if (!this.holds) return;
    this.holds = false;
    if (G.player.held) G.player.release();
  }
  keeps() {
    this.at(0.5, 'sees', () => {
      this.flare = 0.9;
      Snd.play('widowHum', { p: this.pos, v: 1.1 });
    });
    [1.94, 2.36].forEach((t, i) =>
      this.at(t, 'chew' + i, () => {
        if (!this.holds) return;
        G.player.takeHit({ dmg: 8.5 * (this.might || 1), kind: 'light', foe: this, parry: false, from: this.pos });
        Snd.play('widowShut', { p: this.pos, v: 0.9, r: rnd(0.95, 1.05) });
        G.shake(0.2);
      }),
    );
    this.at(2.62, 'spits him out', () => {
      if (!this.holds) return;
      this.letGo();
      const d = dirY(this.yaw),
        p = G.player;
      if (p.v) {
        p.v[0] += d[0] * 4;
        p.v[1] += d[2] * 4;
      }
      FX.splashOrDust(vmad(this.pos, d, 0.8), 0.8);
    });
  }
  // one that is struck while its mouth stands open has nothing before its throat
  bare() {
    return this.state === 'attack' && this.move === 'gulp' && this.ct > 0.5 && this.ct < 1.44;
  }
  hurt(d, poise, h) {
    this.relight();
    const him = h && h.p && this.isHim(h.p);
    if (this.bare() && !him) poise *= 1.9;
    if (him) {
      // she feels all of it. So does he
      poise *= 1.3;
      this.himT = 0.4;
      this.add.v[WID.at('waist')] -= 1.6;
      this.add.v[WID.at('head')] -= 1.8;
      this.add.v[WID.at('loin')] += 1.4;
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
      up = h.p ? smooth(0.6, 1.3, h.p[1] - this.pos[1]) : 0.5,
      V = this.add.v;
    V[WID.at('waist')] += z * k * (0.8 + 1.6 * up);
    V[WID.at('waist', 2)] += -x * k * (0.8 + 1.6 * up);
    V[WID.at('pitch')] += z * k * 0.8;
    V[WID.at('roll')] -= x * k * 1.1;
    V[WID.at('rodY')] -= x * k * 1.8;
    V[WID.at('swell')] += k * 0.8;
  }
  onLose(part) {
    this.voice('stab');
    this.stance += 24;
    const n = ['armL', 'armR', 'hisL', 'hisR'].filter(k => this.lost[k]).length;
    // it is he who carries her
    const k = part && /^his/.test(part.id || part) ? 0.76 : 0.86;
    for (const q of ['walk', 'run', 'side', 'back']) this.speed[q] *= k;
    this.stumps = n;
  }

  // ───── getting out of the way: he lifts her, and she is a yard further on, with all her skirts coming after
  evade(side, t) {
    if (t < 0.2 || this.state !== 'fight' || random() > 0.3 + this.mind.te.cunning) return false;
    this.wafts(side);
    return true;
  }
  wafts(side) {
    this.waftT = rnd(5, 9);
    this.perform('waft', { sure: true, wind: 1, rec: 1 });
    this.hop = [side[0] * 8.2, side[2] * 8.2];
    Snd.play('widowHem', { p: this.pos, v: 1.1, r: 1.12 });
  }
  fight(dt) {
    super.fight(dt);
    if (this.state !== 'fight' || G.player.dead || this.dark > 0) return;
    const m = this.mind;
    this.waftT -= dt;
    if (this.waftT > 0 || !m.see || m.see.act !== 'swing' || m.d > 1.9 || abs(m.a) > 1 || random() > dt * (0.4 + 3 * m.te.cunning)) return;
    // to whichever side has room, and back a little
    const a = this.yaw,
      free = s => {
        const x = this.pos[0] + cos(a) * s * 1.4,
          z = this.pos[2] - sin(a) * s * 1.4,
          [u, v] = World.collide(x, z, this.r, this.zMin || -99, this.zMax || 999);
        return hypot(u - x, v - z);
      },
      s = free(1) > free(-1) + 0.05 ? -1 : free(-1) > free(1) + 0.05 ? 1 : random() < 0.5 ? 1 : -1;
    this.wafts(vnorm([cos(a) * s - sin(a) * 0.35, 0, -sin(a) * s - cos(a) * 0.35]));
  }

  // ───── alone. She does not walk then: her hands are in her lap, and it is he who moves her about the street
  calm(dt) {
    super.calm(dt);
    this.want.x *= 0.7;
    this.want.z *= 0.7;
    this.ownT -= dt;
    if (this.own) {
      this.want.x = this.want.z = this.want.turn = 0;
      if (this.ownT < 0) {
        this.own = '';
        this.ownT = rnd(3, 8);
      }
    } else if (this.ownT < 0) {
      this.own = pick(['trim', 'look', 'smooths', 'rock']);
      this.ownT = this.ownD = { trim: 5.4, look: 7, smooths: 4.6, rock: 8 }[this.own];
      this.idleGo = null;
      if (this.own === 'rock') Snd.play('widowHum', { p: this.pos });
      else if (this.own === 'trim') Snd.play('widowCreak', { p: this.pos, v: 0.6 });
    }
  }
  rouse(sudden) {
    if (this.roused) return;
    super.rouse(sudden);
    this.own = '';
    this.blend.w = sudden ? 10 : 5;
  }
  alone(B, dt) {
    const at = (k, i) => WID.at(k, i),
      u = this.ownD - this.ownT,
      k = this.own ? smooth(0, 1.1, u) * (1 - smooth(this.ownD - 1.3, this.ownD, u)) : 0;
    this.ownK = damp(this.ownK || 0, k, 5, dt);
    const e = this.ownK;
    if (e < 0.003) return;
    const n = this.own || this.wasOwn;
    this.wasOwn = n;
    if (n === 'trim') {
      // she takes it by the foot and turns it up, and looks to see how it burns
      B[at('lap')] = 1 - e;
      B[at('cup')] = e;
      B[at('gL')] = B[at('gR')] = 0.4 * e;
      B[at('head')] -= 0.34 * e;
      B[at('waist')] += 0.1 * e;
      B[at('rod')] += 0.1 * e;
      B[at('rod', 1)] += 0.12 * e;
      if (u > 2.4 && u < 3.4) this.flare = max(this.flare, 0.5 * smooth(2.4, 3, u));
    } else if (n === 'look') {
      // up with it, and to one end of the street and the other
      const a = sin((u - 1) * 1.15) * e;
      B[at('y')] += 0.1 * e;
      B[at('waist')] -= 0.2 * e;
      B[at('waist', 1)] += 0.5 * a;
      B[at('head')] -= 0.36 * e;
      B[at('head', 1)] += 0.45 * a;
      B[at('rod')] -= 0.12 * e;
      B[at('rodY')] += 0.45 * a;
    } else if (n === 'smooths') {
      const a = 0.5 + 0.5 * cos(u * 2.7);
      B[at('lap')] = 1 - 0.75 * e;
      B[at('L')] = lerp(0.13, 0.36, a);
      B[at('L', 1)] = 0.585 - 0.05 * a;
      B[at('L', 2)] = lerp(0.12, 0.34, a);
      B[at('R')] = -lerp(0.13, 0.36, 1 - a);
      B[at('R', 1)] = 0.585 - 0.05 * (1 - a);
      B[at('R', 2)] = lerp(0.12, 0.34, 1 - a);
      B[at('head')] += 0.12 * e;
    } else {
      // as one rocks who has nobody to rock
      B[at('waist')] += (0.1 + 0.16 * sin(u * 2)) * e;
      B[at('head', 2)] += 0.16 * sin(u * 1.0) * e;
      B[at('rod')] += 0.05 * sin(u * 2 - 0.6) * e;
    }
  }
  standing(B, dt) {
    const S = this.sway,
      at = (k, i = 0) => WID.at(k, i),
      up = this.roused ? 1 : 0.4;
    B[at('y')] += 0.02 * S.b * up;
    B[at('waist')] -= 0.045 * S.b;
    B[at('waist', 1)] += 0.07 * S.n(9, 0.26) * up;
    B[at('waist', 2)] += (0.05 * S.side + 0.04 * S.n(10, 0.3)) * up;
    B[at('head')] += 0.05 * S.n(3, 0.4) * up;
    B[at('head', 1)] += 0.09 * S.n(4, 0.3) * up;
    B[at('head', 2)] += 0.1 * S.n(11, 0.22) * up;
    B[at('rod')] += 0.045 * S.n(5, 0.5);
    B[at('rod', 1)] += 0.05 * S.n(6, 0.4);
    B[at('rodY')] += 0.12 * S.n(7, 0.35);
    B[at('loin')] += 0.05 * S.b * (0.5 + S.deep);
    B[at('loin', 1)] += 0.08 * S.n(8, 0.4) * up;
    if (this.roused) {
      // what is under the apron breathes too, and does not keep quite still
      B[at('up')] += 0.05 * S.b + 0.12 * S.deep + 0.05 * max(0, S.n(12, 0.7));
      B[at('low')] += 0.04 * S.b + 0.09 * S.deep;
      B[at('lick', 1)] += 0.3 * S.n(13, 0.6);
      B[at('swell')] += 0.16 * S.b;
    } else this.alone(B, dt);
    if (this.dark > 0) {
      B[at('y')] -= 0.12;
      B[at('rod')] -= 0.4;
      B[at('head')] += 0.2;
      B[at('waist')] += 0.24;
    }
    // where she has lost a hand there is nothing under her
    const L = this.lost;
    if (!this.dead) {
      B[at('roll')] += (L.armR ? 0.11 : 0) - (L.armL ? 0.11 : 0);
      B[at('pitch')] += (L.armR ? 0.06 : 0) + (L.armL ? 0.06 : 0) - (L.hisL ? 0.05 : 0) - (L.hisR ? 0.05 : 0);
      B[at('y')] -= 0.05 * (this.stumps || 0);
    }
  }

  // ───── what she does to you
  over(P, dt) {
    const m = this.clip;
    this.himT = max(0, (this.himT || 0) - dt);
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
    if (this.state === 'hit' && m) {
      const k = (1 - smooth(0.06, 0.5, this.ct)) * min(this.hitF || 1, 2.4),
        x = sin(this.hitDir),
        z = cos(this.hitDir);
      P[WID.at('waist')] += 0.26 * z * k;
      P[WID.at('waist', 2)] -= 0.26 * x * k;
      P[WID.at('waist', 1)] += 0.2 * x * k;
      P[WID.at('pitch')] += 0.1 * z * k;
      P[WID.at('roll')] -= 0.12 * x * k;
    }
    if (this.state !== 'attack' || !m) {
      this.letGo();
      return;
    }
    if (m.name === 'beckon') this.call(dt);
    else if (m.name === 'gulp') {
      this.at(0.62, 'breath', () => Snd.play('widowGulp', { p: this.pos }));
      this.sucks(dt);
    } else if (m.name === 'keep') this.keeps();
    else if (m.name === 'douse')
      this.at(0.45, 'out', () => {
        this.dark = 2.6;
        this.mind.cool = 1.7;
        const p = widowLamp(this);
        for (let i = 0; i < 9 * FX.q; i++) FX.add({ p: vadd(p, [rnd(-0.06, 0.06), 0.1, rnd(-0.06, 0.06)]), v: [rnd(-0.2, 0.2), rnd(0.2, 0.5), rnd(-0.2, 0.2)], t: 3, s: 0.02, c: [0.5, 0.25, 0.08], l: 0.8, d: 0.6, sw: 0.5 });
      });
    else if (m.name === 'rush') this.scoops(dt);
    else if (m.name === 'flail' || m.name === 'sweep') this.at(0.34, 'creak', () => Snd.play('widowCreak', { p: this.pos, v: 1.5, r: 1.1 }));
    if (m.name === 'bite' || m.name === 'gulp' || m.name === 'rush')
      this.at(m.name === 'bite' ? 0.89 : m.name === 'gulp' ? 1.53 : 1.35, 'shuts', () => {
        Snd.play('widowShut', { p: this.pos, r: rnd(0.95, 1.05) });
        G.shake(0.14);
      });
    if (m.slam)
      this.at(m.slam, 'slam', () => {
        const q = widowLamp(this);
        FX.splashOrDust([q[0], World.height(q[0], q[2]) + 0.02, q[2]], 0.6);
        FX.flash(q, 0.9, [1.5, 0.7, 0.2], 0.22);
        this.flare = 1;
        G.shake(0.2);
      });
  }
  // her chin goes over the stones, and takes up whatever lies on them
  scoops(dt) {
    this.at(0.84, 'off', () => {
      const q = vlerp(this.steps.f[2].p, this.steps.f[3].p, 0.5);
      FX.splashOrDust([q[0], q[1] + 0.02, q[2]], 1.1);
      G.shake(0.18);
    });
    if (this.ct < 0.92 || this.ct > 1.42) return;
    const q = this.sk.attach(WDB.low, [0, 0.33, 0.32]),
      y = World.height(q[0], q[2]);
    if (random() < dt * 46 * FX.q) FX.splashOrDust([q[0] + rnd(-0.3, 0.3), y + 0.02, q[2] + rnd(-0.2, 0.2)], 0.5);
    if (random() < dt * 30 * FX.q) FX.add({ p: [q[0] + rnd(-0.35, 0.35), y + 0.04, q[2]], v: [rnd(-1.4, 1.4), rnd(0.8, 2.2), rnd(-1.4, 1.4)], t: 0.7, s: 0.012, c: [1.6, 0.9, 0.4], l: 1, d: 1.4, g: -4 });
  }
  weapon(m) {
    const K = this.sk,
      P = K.P,
      hand = (b, tip, r) => [vlerp(P[b + 1], P[b + 2], 0.55), K.attach(b + 2, tip), r];
    if (m.name === 'bite') return [K.attach(WDB.body, [0, 0.62, 0.0]), K.attach(WDB.up, [0, 0.64, 0.5]), 0.33];
    if (m.name === 'gulp') return [K.attach(WDB.body, [0, 0.62, 0.0]), K.attach(WDB.up, [0, 0.62, 0.56]), 0.3];
    if (m.name === 'rush') return [K.attach(WDB.low, [0.24, 0.74, 0.34]), K.attach(WDB.low, [-0.24, 0.74, 0.34]), 0.34]; // between her jaws, and not where the lower one is: that is at his ankles
    if (m.name === 'rake') return hand(WDB.armL, [0.64, 0.0, 0.76], 0.13);
    if (m.name === 'rakeR') return hand(WDB.armR, [-0.64, 0.0, 0.76], 0.13);
    if (m.name === 'cuffL') return hand(WDB.hisL, [0.68, 0.0, -1.03], 0.15);
    if (m.name === 'cuffR') return hand(WDB.hisR, [-0.68, 0.0, -1.03], 0.15);
    return [P[WDB.lamp - 1], K.attach(WDB.lamp, [0, 1.4, 0.74]), 0.18];
  }

  // ───── every frame
  pace() {
    return this.gv;
  }
  travel(dt) {
    if (this.hop && dt > 0) {
      const t = this.ct,
        k = smooth(0.1, 0.2, t) * (1 - smooth(0.3, 0.5, t));
      this.v[0] += (this.hop[0] * k - this.v[0]) * (k > 0.05 ? 1 - exp(-30 * dt) : 0);
      this.v[1] += (this.hop[1] * k - this.v[1]) * (k > 0.05 ? 1 - exp(-30 * dt) : 0);
    }
    super.travel(dt);
  }
  pose(dt) {
    // what her hands and his do goes by the ground that is really covered, for half of what she does is lunges
    const p = this.pos;
    if (this.was && dt > 1e-4) {
      const k = 1 - exp(-18 * dt);
      this.gv[0] += (clamp((p[0] - this.was[0]) / dt, -9, 9) - this.gv[0]) * k;
      this.gv[1] += (clamp((p[2] - this.was[1]) / dt, -9, 9) - this.gv[1]) * k;
    }
    this.was = [p[0], p[2]];
    super.pose(dt);
  }
  shape(P, dt) {
    const K = this.sk,
      p = (k, i = 0) => P[WID.at(k, i)],
      S = this.steps,
      F = S.f,
      s = sin(this.yaw),
      c = cos(this.yaw),
      B = WDB;
    let floor = 0;
    for (const f of F) floor += f.p[1] / 4;
    K.root([this.pos[0], lerp(this.pos[1], floor, 0.7), this.pos[2]], qaxis(0, 1, 0, this.yaw));
    this.gait = damp(this.gait, S.go ? sat(hypot(...this.gv) / 1.1) : 0, 6, dt);
    const slope = clamp((F[0].p[1] + F[1].p[1] - F[2].p[1] - F[3].p[1]) / 2 / 1.36, -0.4, 0.4),
      go = this.gait,
      ph = S.ph * TAU,
      Ln = this.lean,
      pitch = p('pitch'),
      rise = max(0, p('up'));
    // he takes her weight, first on one hand and then on the other, and pushes: she rises and dips twice to a stride, and rolls once
    K.T[B.body] = [0.035 * go * sin(ph) + 0.1 * clamp(S.side, -0.3, 0.3), p('y') + go * (0.018 + 0.024 * cos(ph * 2 + 0.6)), p('z') + 0.03 * go * sin(ph * 2 + 1.2)];
    K.L[B.body] = qmul(qeuler(pitch - slope + Ln[1] * 0.3 + 0.035 * go * sin(ph * 2), p('turn') + 0.06 * go * sin(ph + 0.4), 0), qaxis(0, 0, 1, p('roll') - Ln[0] * 0.4 + 0.055 * go * sin(ph)));
    K.bend(B.loins, -pitch * 0.55 + p('loin') * 0.5 + 0.05 * go * sin(ph * 2 + 1), p('loin', 1) * 0.5 - 0.1 * go * sin(ph) - this.w * 0.07);
    // the lap
    const sw = p('swell') + 0.25 * rise;
    K.bend(B.up, -p('up'));
    K.bend(B.low, p('low'));
    K.T[B.pouch] = [0, -0.085 * sw, 0.05 * sw];
    K.T[B.pouch + 1] = [0.07 * sw, -0.05 * sw, 0];
    K.T[B.pouch + 2] = [-0.07 * sw, -0.05 * sw, 0];
    for (let i = 0; i < 3; i++) K.bend(B.tongue + i, -p('lick') * [0.25, 0.4, 0.55][i] - 0.05 * sin(G.time * 3.1 + this.seed - i) * smooth(0.05, 0.3, rise), p('lick', 1) * [0.2, 0.4, 0.5][i]);
    // the woman. When the apron comes up it pushes her back, and she keeps herself straight on whatever it is that carries her
    const back = 0.36 * rise,
      arms = 0.13 * go * sin(ph + 0.3);
    K.bend(B.waist, p('waist') * 0.45 - back * 0.6 - pitch * 0.25 - Ln[1] * 0.2, p('waist', 1) * 0.4 - 0.04 * go * sin(ph), p('waist', 2) * 0.45 + Ln[0] * 0.25);
    K.bend(B.chest, p('waist') * 0.55 - back * 0.4 - pitch * 0.15, p('waist', 1) * 0.6 + arms, p('waist', 2) * 0.55 - 0.04 * go * sin(ph));
    let to = 0,
      nod = 0;
    if (this.roused && !this.dead && this.state !== 'open' && this.state !== 'spit') {
      const q = G.player,
        w = this.state === 'attack' ? 0.4 : 1;
      to = clamp(wrapA(yawOf(this.pos, q.pos) - this.yaw), -0.75, 0.75) * w;
      nod = clamp((this.pos[1] + 1.55 - q.pos[1] - 1.5) * 0.4, -0.2, 0.3) * w;
    }
    this.turnH = damp(this.turnH, to, 5, dt);
    K.bend(B.neck, p('head') * 0.4 + nod * 0.4 + 0.02 * go * sin(ph * 2 + 2), p('head', 1) * 0.4 + this.turnH * 0.4 - arms * 0.5, p('head', 2) * 0.4);
    K.bend(B.head, p('head') * 0.6 + nod * 0.6, p('head', 1) * 0.6 + this.turnH * 0.6 - arms * 0.5, p('head', 2) * 0.6);
    // the bracket gives in three places
    const r0 = p('rod'),
      r1 = p('rod', 1),
      ry = p('rodY');
    K.bend(B.rod, r0 * 0.5, ry * 0.5);
    K.bend(B.rod + 1, r0 * 0.3 + r1 * 0.3 - Ln[1] * 0.2, ry * 0.25);
    K.bend(B.rod + 2, r0 * 0.2 + r1 * 0.35 - Ln[1] * 0.2, ry * 0.15);
    K.bend(B.rod + 3, r1 * 0.35, ry * 0.1);
    K.fk(1, B.lamp);
    // what she sits on comes down on the stones, and not through them
    const deep = this.belly();
    if (deep > 0) {
      K.T[B.body][1] += deep;
      K.fk(1, B.lamp);
    }
    K.fk(B.edge, B.edge + 8);
    this.lamp.step(dt, this.yaw + ry * 0.7, clamp(p('cast')));
    // him. His back heaves as he takes her weight
    K.bend(B.his, p('loin') * 0.5 + 0.06 * go * sin(ph * 2 + 1.8) - pitch * 0.2, p('loin', 1) * 0.5 + 0.12 * go * sin(ph + 0.8));
    K.bend(B.hips, -p('loin') * 0.55 - 0.05 * go * sin(ph * 2 + 1), -0.12 * go * sin(ph));
    K.bend(B.face, -p('loin') * 0.25, 0.06 * drift(G.time * 0.4 + this.seed));
    K.fk(B.his, B.face + 1);
    this.grips(P, dt, p, F, s, c);
    const y = World.height(this.pos[0], this.pos[2]);
    this.cloth.step(dt, G.time, y + 0.02, this.dead ? smooth(2.4, 4, this.deadT) * 0.7 : 0);
  }
  // how far the underside of her lap would be under the floor
  belly() {
    let deep = 0;
    for (const p of WID_BELLY) {
      const q = this.sk.attach(WDB.low, p);
      deep = max(deep, World.height(q[0], q[2]) + 0.015 - q[1]);
    }
    return min(deep, 0.5);
  }
  // where the four hands are
  grips(P, dt, p, F, s, c) {
    const K = this.sk,
      H = this.hands,
      O = this.go || (this.go = { k: 0, at: null, flex: 0, twist: 0, grip: 0, yaw: 0, t: 0, elbow: 0 }),
      lap = clamp(p('lap')),
      cup = clamp(p('cup')),
      grab = clamp(p('grab')),
      take = clamp(p('take')),
      el = clamp(p('el'), 0, 2),
      most = max(lap, cup, grab, take);
    O.yaw = this.yaw;
    O.t = G.time;
    for (let i = 0; i < 4; i++) {
      const his = i > 1,
        sd = i & 1 ? -1 : 1,
        q = (his ? 'h' : '') + (sd > 0 ? 'L' : 'R'),
        k = clamp(p('k' + q)),
        w = his ? 'g' + q : 'g' + q;
      let W = null;
      O.k = his ? k : max(k, most);
      O.grip = p(w);
      O.flex = his ? 0 : p('w' + q);
      O.twist = his ? 0 : p('w' + q, 1);
      O.elbow = his ? 0 : el;
      if (O.k > 0.003) {
        let x = p(q),
          y = p(q, 1),
          z = p(q, 2);
        if (this.state === 'attack' && this.aim.k > 0 && !his) {
          // to where you are, not where you were
          const e = this.aim.yaw * this.aim.k * 0.8,
            x0 = x;
          x = cos(e) * x + sin(e) * z;
          z = cos(e) * z - sin(e) * x0;
          y += this.aim.up * this.aim.k * 0.6;
        }
        W = [this.pos[0] + c * x + s * z, this.pos[1] + y, this.pos[2] - s * x + c * z];
        if (!his && most > 0.003) {
          if (lap > 0.003) {
            // one over the other, on the apron
            W = vlerp(W, K.attach(WDB.up, sd > 0 ? [0.1, 0.87, 0.2] : [-0.09, 0.9, 0.16]), lap);
            O.flex = lerp(O.flex, 0.25, lap);
            O.grip = lerp(O.grip, 0.12, lap);
          }
          if (cup > 0.003) {
            W = vlerp(W, K.attach(WDB.lamp, [sd * 0.13, 1.44, 0.62]), cup);
            O.flex = lerp(O.flex, -0.35, cup);
            O.twist = lerp(O.twist, 1.1, cup);
          }
          if (grab > 0.003) {
            W = vlerp(W, K.attach(WDB.rod + 1, [sd * 0.03, 1.86 + 0.09 * sd, -0.2]), grab);
            O.elbow = lerp(O.elbow, -0.4, grab);
          }
          if (take > 0.003) {
            const g = G.player,
              h = g.headP ? g.headP() : vadd(g.pos, [0, 1.62, 0]);
            W = vlerp(W, [h[0] + c * sd * 0.15 - s * 0.06, h[1] - 0.06, h[2] - s * sd * 0.15 - c * 0.06], take);
            O.flex = lerp(O.flex, -0.5, take);
            O.twist = lerp(O.twist, 1.25, take);
          }
        }
        W[1] = max(W[1], World.height(W[0], W[2]) + (his ? 0.1 : 0.09));
      }
      O.at = W;
      H.place(i, dt, F[i], O);
    }
  }
  glow(dt) {
    super.glow(dt);
    const m = this.clip,
      hot = this.state === 'attack' && m && m.dmg && this.ct < m.hit[0][0] ? smooth(0.05, 0.9, this.ct / this.peak) : 0;
    this.breath += dt * (this.roused ? 2.1 : 1.15);
    const b = 0.5 + 0.5 * sin(this.breath * 2),
      life = this.dead ? 1 - smooth(1.6, 3.4, this.deadT) : 1;
    this.lampK = damp(this.lampK, this.dark > 0 || this.drowned > 0 ? 0.02 : 1, this.dark > 0 ? 12 : 9, dt);
    this.sounding(dt);
    this.flare = damp(this.flare, 0, 3, dt);
    const k = (this.lampK * (0.72 + 0.34 * b) + 0.8 * hot + 1.1 * this.flare) * life;
    this.lit = k;
    this.act.em = 2.3 * k + this.burnV * 20;
    if (!(this.open > 0)) this.act.emc = [1 + 0.5 * hot, 1 - 0.3 * hot, 1 - 0.5 * hot];
    if (k > 0.04) FX.glows.push({ p: widowLamp(this), s: 0.36 + 0.2 * k, c: [0.42 * k, 0.2 * k, 0.06 * k] });
  }
  lights(L) {
    const k = (this.lit || 0) * (1 - (this.disv || 0));
    if (k > 0.05) L.push({ p: widowLamp(this), c: [2.3 * k, 1.12 * k, 0.36 * k], r: 6.5, v: 0.6 });
  }
}
const widowLamp = f => f.sk.attach(WDB.lamp, WID_LIGHT);

if (typeof Wounds !== 'undefined')
  Wounds.body('widow', {
    blood: 'brine',
    inside: 'drowned',
    tough: 1,
    parts: [
      { id: 'armL', bone: 27, hp: 48 },
      { id: 'armR', bone: 40, hp: 48 },
      { id: 'hisL', bone: 56, hp: 44 },
      { id: 'hisR', bone: 62, hp: 44 },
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
