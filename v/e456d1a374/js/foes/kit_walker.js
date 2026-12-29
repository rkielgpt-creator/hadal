






function walkerClips(base, has = {}, { low = -26, free = {} } = {}) {
  const K = (n, d, k, o) => new Clip(n, d, base, k, o),
    G = GROUPS,
    v = k => Array.from({ length: G[k].k }, (_, i) => base[G[k].o + i] / (G[k].ang ? D2R : 1)),
    all = {},

    flat = b => {
      const x = sin(low * D2R),
        z = cos(low * D2R);
      return [atan2(x, z * cos(b * D2R)) / D2R, Math.asin(z * sin(b * D2R)) / D2R];
    };
  for (const k of ['hip', 'hipR', 'ch', 'hd', 'rh', 'sw', 'lh', 'la', 'lf', 'lfR', 'rf', 'rfR']) all[k] = v(k);
  const up = { ...all };
  for (const k in free) up[k] = v(k);
  return {
    notice: K('notice', 1.0, [
      [0, all],
      [0.16, { ch: [all.ch[0] - 14, all.ch[1], 0], hip: [0, all.hip[1] + 0.05, -0.05], hd: [all.hd[0] + 6, 0, 0] }],
      [0.45, { ch: [all.ch[0] + 10, 0, 0], hip: [0, all.hip[1] - 0.06, 0.03], hd: [all.hd[0] - 8, 0, 0] }],
      [1.0, all],
    ]),

    open: K(
      'open',
      3.0,
      [
        [0, all],
        [0.12, { ch: [-30, 0, 6], hd: [30, 0, 0], hip: [0, -0.18, -0.22], rh: [-0.7, 0.16, -0.1], sw: [-110, 30], lh: [0.72, 0.2, -0.06] }],
        [
          0.55,
          {
            hip: [0, -0.6, -0.08],
            hipR: [10, 0, 0],
            ch: [34, 6, -4],
            hd: [24, 8, 6],
            rh: [-0.46, -0.62, 0.1],
            sw: [-40, -26],
            lh: [0.46, -0.62, 0.12],
            lf: [0.15, 0, -0.06],
            lfR: [8, 60],
            rf: [-0.15, 0, -0.2],
            rfR: [-8, 62],
          },
        ],
        [1.6, { ch: [38, 0, 5], hd: [30, -8, -8], hip: [0, -0.62, -0.08] }],
        [2.45, { hip: [0, -0.6, -0.08], ch: [34, 4, 0], hd: [20, 0, 0], rh: [-0.46, -0.6, 0.1], lh: [0.46, -0.6, 0.12] }],
        [3.0, all],
      ],
      {
        root: [
          [0, 0],
          [0.25, -0.7],
        ],
      },
    ),

    spit: K('spit', 1.6, [
      [0, { hip: [0, -0.4, -0.05], ch: [20, 0, 0], hd: [10, 0, 0], rh: [-0.5, -0.4, 0.1], lh: [0.5, -0.4, 0.1] }],
      [0.33, { hip: [0, -0.12, -0.1], ch: [-14, 0, 0], hd: [36, 0, 0], rh: [-0.66, -0.1, 0.1], sw: [-90, 20], lh: [0.66, 0.0, 0.12] }],
      [0.82, { hip: [0, -0.08, -0.1], ch: [-26, 4, 6], hd: [40, 10, 0], rh: [-0.72, 0.16, -0.06], sw: [-120, 50], lh: [0.72, 0.22, -0.04] }],
      [1.6, { hip: [0, -0.3, -0.2], ch: [-10, 0, 0], hd: [20, 0, 0] }],
    ]),

    riseF: K(
      'riseF',
      1.65,
      [
        [
          0,
          {
            ...free,
            body: [88],
            cy: [0.95],
            air: [1],
            hip: [0, 0, 0],
            hipR: [0, 0, 0],
            ch: [-6, 0, 0],
            hd: [-14, 14, 0],
            rh: [-0.44, 0.06, 0.14],
            sw: flat(88),
            lh: [0.42, 0.1, 0.14],
            lf: [0.15, 0.1, -0.04],
            rf: [-0.16, 0.12, -0.05],
            lfR: [10, 60],
            rfR: [-12, 60],
          },
        ],
        [
          0.36,
          { body: [74], cy: [0.82], ch: [-22, 6, 0], hd: [-34, 0, 0], rh: [-0.42, -0.08, 0.42], sw: flat(74), lh: [0.42, -0.02, 0.46], lf: [0.15, 0.16, 0.02] },
        ],
        [
          0.74,
          {
            body: [46],
            cy: [0.66],
            air: [1],
            ch: [-4, -8, 0],
            hd: [-34, 0, 0],
            rh: [-0.4, -0.3, 0.5],
            sw: flat(46),
            lh: [0.4, -0.3, 0.5],
            lf: [0.16, 0.44, 0.34],
            rf: [-0.17, 0.16, 0.0],
          },
        ],
        [
          1.02,
          {
            body: [12],
            cy: [0.24],
            air: [0.6],
            hip: [0, -0.24, 0],
            ch: [34, -6, 0],
            hd: [-30, 0, 0],
            sw: flat(12),
            lf: [0.16, 0.08, 0.24],
            rf: [-0.17, 0.05, -0.2],
          },
        ],
        [
          1.2,
          {
            body: [0],
            cy: [0],
            air: [0],
            hip: [0, -0.44, 0],
            ch: [42, 0, 0],
            hd: [-34, 0, 0],
            sw: flat(0),
            lf: [0.16, 0, 0.22],
            rf: [-0.17, 0, -0.22],
            lfR: [8, 0],
            rfR: [-20, 30],
          },
        ],
        [1.65, up],
      ],
      { lag: 0.4 },
    ),

    riseB: K(
      'riseB',
      1.7,
      [
        [
          0,
          {
            ...free,
            body: [-88],
            cy: [0.95],
            air: [1],
            hip: [0, 0, 0],
            hipR: [0, 0, 0],
            ch: [6, 0, 0],
            hd: [10, 10, 0],
            rh: [-0.6, -0.12, -0.04],
            sw: flat(-88),
            lh: [0.58, -0.1, -0.04],
            lf: [0.17, 0.08, 0.06],
            rf: [-0.18, 0.1, 0.05],
            lfR: [12, 10],
            rfR: [-12, 10],
          },
        ],
        [
          0.4,
          {
            body: [-62],
            cy: [0.92],
            ch: [52, 8, 4],
            hd: [14, 0, 0],
            rh: [-0.5, -0.42, -0.2],
            sw: flat(-62),
            lh: [0.5, -0.4, -0.24],
            lf: [0.17, 0.4, 0.42],
            rf: [-0.18, 0.26, 0.36],
          },
        ],
        [
          0.8,
          {
            body: [-24],
            cy: [0.76],
            air: [1],
            ch: [62, 0, 0],
            hd: [-10, 0, 0],
            rh: [-0.34, -0.4, 0.42],
            sw: flat(-24),
            lh: [0.34, -0.38, 0.46],
            lf: [0.17, 0.42, 0.34],
            rf: [-0.18, 0.4, 0.26],
          },
        ],
        [
          1.04,
          {
            body: [0],
            cy: [0.1],
            air: [0.4],
            hip: [0, -0.56, -0.06],
            ch: [56, 0, 0],
            hd: [-30, 0, 0],
            sw: flat(0),
            lf: [0.17, 0.04, 0.2],
            rf: [-0.18, 0.04, 0.02],
          },
        ],
        [
          1.2,
          {
            body: [0],
            cy: [0],
            air: [0],
            hip: [0, -0.5, -0.02],
            ch: [48, 0, 0],
            hd: [-34, 0, 0],
            lf: [0.17, 0, 0.2],
            rf: [-0.18, 0, -0.08],
            lfR: [8, 0],
            rfR: [-18, 10],
          },
        ],
        [1.7, up],
      ],
      { lag: 0.4 },
    ),

    lash: K(
      'lash',
      1.35,
      [
        [
          0,
          {
            body: [80],
            cy: [0.93],
            air: [1],
            hip: [0, 0, 0],
            hipR: [0, 0, 0],
            ch: [-18, 0, 0],
            hd: [-46, 0, 0],
            rh: [-0.36, 0.3, 0.2],
            lh: [0.36, 0.34, 0.2],
            lf: [0.14, 0.08, -0.05],
            rf: [-0.15, 0.12, -0.04],
          },
        ],
        [0.42, { ch: [-34, 34, -14], hd: [-50, -24, 0], lh: [0.62, 0.3, -0.16], la: [40, 60], rh: [-0.3, 0.2, 0.3] }],
        [0.52, { ch: [-35, 36, -14], lh: [0.62, 0.32, -0.18] }],
        [0.62, { ch: [-16, -6, 0], lh: [0.24, 0.62, 0.1], la: [90, 20] }],
        [0.7, { ch: [-10, -34, 10], hd: [-44, 26, 0], lh: [-0.24, 0.44, 0.18], la: [140, 0] }],
        [1.35, { ch: [-18, 0, 0], hd: [-46, 0, 0], lh: [0.36, 0.34, 0.2], rh: [-0.36, 0.3, 0.2] }],
      ],
      { hit: [[0.57, 0.71]], dmg: 10, hand: 'l', claw: true, trail: false, track: 0.5, hold: 0.2, uses: 'armL' },
    ),

    kneel: K('kneel', 1.5, [
      [0, all],
      [0.22, { hip: [0.02, -0.24, -0.02], ch: [30, 8, 5], hd: [10, 0, 6], rh: [-0.42, -0.5, 0.16], lh: [0.42, -0.46, 0.2] }],
      [
        0.5,
        {
          hip: [0, -0.62, 0.04],
          hipR: [4, 0, 0],
          ch: [20, 4, 4],
          hd: [22, 6, 8],
          rh: [-0.44, -0.66, 0.06],
          sw: [-30, -40],
          lh: [0.42, -0.64, 0.08],
          lf: [0.14, 0, -0.2],
          lfR: [6, 66],
          rf: [-0.15, 0, -0.26],
          rfR: [-8, 68],
        },
      ],
      [1.5, { hip: [0, -0.66, 0.04], ch: [30, 2, -3], hd: [34, 0, 10], rh: [-0.42, -0.68, 0.08], lh: [0.42, -0.66, 0.1] }],
    ]),
    die: K(
      'die',
      3.0,
      [
        [0, { ...all, air: [0], cy: [0], body: [0] }],
        [0.35, { hip: [0, -0.34, -0.06], ch: [34, 10, 6], hd: [20, 0, 10], rh: [-0.4, -0.56, 0.1], lh: [0.44, -0.56, 0.12], air: [0], body: [0] }],
        [
          0.95,
          {
            hip: [0, -0.1, 0],
            cy: [-0.16],
            air: [0.6],
            body: [-12],
            ch: [-16, 0, 0],
            hd: [34, 0, 0],
            rh: [-0.6, -0.4, -0.06],
            lh: [0.6, -0.4, -0.06],
          },
        ],
        [
          3.0,
          { hip: [0, 0, 0], cy: [-1.05], air: [1], body: [-34], ch: [-32, 8, 6], hd: [40, 6, 0], rh: [-0.72, -0.24, -0.2], lh: [0.72, -0.18, -0.18] },
        ],
      ],
      { lag: 0 },
    ),
    ...has,
  };
}



const FLOOR = (x, z, y) => World.height(x, z, min(y - 0.38, World.ref + 0.35));
class Walker extends Creature {




  constructor(assets, row, o) {
    super(assets, row, { topple: 88, ...o, moves: { ...walkerClips(o.stance, {}, o.getUp), ...(o.moves || {}) } });
    this.gait = { stride: 1, lift: 1, width: 0.125, toe: 0, lurch: 0, sway: 0.3, ...(o.gait || {}) };
    this.life = o.life === undefined ? 1 : o.life;
    this.armed = !!o.held;
    this.rig = new Humanoid(assets[o.bones], {
      ground: (x, z) => World.sole(x, z),
      gripR: o.gripR,
      gripL: o.gripL,
      slack: 0.24,
      shape: o.shape,
      held: o.held,
      bulk: o.bulk,
      left: o.left,
      loose: o.loose,
    });
    this.guard = o.stance;
    this.ease = o.ease || o.stance;
    this.mood = 0;
    this.weary = 0;
    this.P = new Float32Array(NCH);
    this.B = new Float32Array(NCH);
    this.blend = new Blender();
    const G = GROUPS,
      J = this.rig.b,
      T = (S, k, w, z) => S.tune(G[k].o, G[k].o + G[k].k, w, z);

    this.lag = new Springs(NCH, 60, 1);
    T(this.lag, 'hip', 38, 0.75);
    T(this.lag, 'hipR', 38, 0.7);
    T(this.lag, 'ch', 32, 0.6);
    T(this.lag, 'hd', 21, 0.5);
    T(this.lag, 'lh', 24, 0.52);
    T(this.lag, 'la', 20, 0.5);
    T(this.lag, 'rh', 44, 0.72);
    T(this.lag, 'sw', 48, 0.7);
    T(this.lag, 'x1', 30, 0.6);

    this.add = new Springs(NCH, 16, 0.4);
    T(this.add, 'hd', 12, 0.28);
    T(this.add, 'rh', 12, 0.45);
    T(this.add, 'lh', 11, 0.42);
    T(this.add, 'hip', 14, 0.55);
    const at = (k, i) => this.guard[G[k].o + i];
    this.steps = new Feet({
      homes: [
        [at('lf', 0), at('lf', 2)],
        [at('rf', 0), at('rf', 2)],
      ],
      stride: s => strideLen(s, this.gait),
      lift: [0.075 * this.gait.lift, 0.2 * this.gait.lift],
      toe: 0.12,
      turn: [at('lfR', 0), at('rfR', 0)],
      stagger: 0.1,
      span: (this.rig.len.th + this.rig.len.sh) * 0.5,
      onStep: (i, f, k) => this.step(i, f, k),
      ...(o.steps || {}),
    });
    this.feetW = [new Float32Array(5), new Float32Array(5)];
    this.rv = [0, 0];
    this.legs = [
      [J[14][0], J[14][1], (this.rig.len.th + this.rig.len.sh) * 0.985],
      [J[18][0], J[18][1], (this.rig.len.th + this.rig.len.sh) * 0.985],
    ];
    this.drop = 0;
    this.bear = 0;
    this.eyes = null;
    this.trail = new Trail({ life: 0.2, c: [1.3, 0.95, 0.9], c2: [0.3, 0.12, 0.14], ...(o.trail || {}) });
    FX.trails.push(this.trail);
    this.blade = o.blade || [0.2, 1.1];
    this.rig.long = this.blade[1];
    const gr = (o.left ? o.gripL : o.gripR) || [-0.632, 0.995, 0.03],
      g = this.rig,
      tip = { b: o.left ? 9 : 13, p: [gr[0], gr[1], gr[2] + this.blade[1]], r: 0.03, firm: 1 };

    if (o.held) Object.assign(tip, { firm: 0, heavy: 2.4, at: () => vmad(g.swordP, g.swordD, g.long) });
    this.fall = new Fall(g, { ends: [tip], ...(o.fall || {}) });
    this.meld = null;
    this.first = true;
  }
  stand() {
    if (!this.steps) return;
    this.steps.fresh = true;
    this.blend.fresh = true;
    this.first = true;
    this.fall.on = false;
    this.meld = null;
  }

  fell(h, f) {
    if (this.fall.on) return false;
    this.struck = true;
    this.clip = null;
    if (G.token === this) G.token = null;
    this.set('down', 9);
    this.stance = 0;
    this.lie = rnd(0.25, 1.1) * (0.6 + this.mind.te.patient);
    this.voice('hurt');
    this.drop0(h, min(5, 2.4 + f * 0.6), { tone: 0.5, fade: 2.6, up: 0.4 + 0.5 * ((h && h.lift) || 0), reach: 1 });
    return true;
  }

  reel(h, f) {
    if (!this.fall.on) super.reel(h, f);
  }
  onShove(o) {
    if (!this.fall.on || this.dead) return super.onShove(o);
    this.fall.hurl([o.dir[0] * 4.4, 1.3, o.dir[2] * 4.4], 0.4);
    this.st = min(this.st, 0.5);
  }

  drop0(h, f, o) {
    if (this.first) this.pose(1 / 60);
    this.fall.start(h, f, o);
    this.landed0 = 0;
    this.fallTop = undefined;
    this.push[0] = this.push[1] = this.v[0] = this.v[1] = 0;
  }
  other(dt, S) {
    if (S === 'down') {
      const F = this.fall;
      if ((F.speed < 0.45 && this.st > 0.55) || this.st > 2.4) {
        this.lie -= dt;
        if (this.lie < 0 && !this.astray) this.rise();
      }
    } else if (S === 'rise') {
      this.want.yaw = yawOf(this.pos, G.player.pos);
      this.want.turn = smooth(0.6, 1.2, this.ct) * 0.7;
      if (this.ct >= this.clip.dur) {
        this.mind.cool = min(this.mind.cool, 0.5);
        this.ready(9);
      }
    } else if (S === 'spit' && this.st > this.pulled && !this.diePend) this.outlive();
    else super.other(dt, S);
  }

  outlive() {
    if (!this.fell({ dir: dirY(yawOf(G.player.pos, this.pos)), p: this.core(), heavy: true }, 0.4)) super.outlive();
  }

  creep(P, dt) {
    const G = GROUPS,
      sp = hyp(this.v[0], this.v[1]);
    this.cr = ((this.cr || 0) + dt * (0.18 + 1.05 * sp)) % 1;
    P.set(this.B);
    P[G.body.o] = 80 * D2R;
    P[G.cy.o] = this.rig.hipH - 0.17;
    P[G.air.o] = 1;
    for (const k of ['hip', 'hipR']) for (let i = 0; i < 3; i++) P[G[k].o + i] = 0;
    const w = sin(this.cr * TAU);
    P[G.ch.o] = -0.36 + 0.05 * this.sway.b;
    P[G.ch.o + 1] = 0.22 * w;
    P[G.ch.o + 2] = -0.12 * w;
    P[G.hipR.o + 1] = -0.16 * w;
    P[G.hd.o] = -0.78;
    P[G.hd.o + 1] = -0.2 * w;
    for (const k of ['rh', 'lh']) {
      const s = k === 'rh' ? -1 : 1,
        o = G[k].o,
        u = (this.cr + (s < 0 ? 0.5 : 0)) % 1;
      if (this.lost[k === 'rh' ? 'armR' : 'armL']) {
        P[o] = s * 0.3;
        P[o + 1] = -0.2;
        P[o + 2] = 0.05;
        continue;
      }

      const y = u < 0.6 ? lerp(0.58, 0.04, u / 0.6) : lerp(0.04, 0.58, smooth(0.6, 1, u));
      P[o] = s * (0.3 + 0.08 * sin(u * TAU));
      P[o + 1] = y;
      P[o + 2] = 0.2 - 0.16 * (u < 0.6 ? 0 : sin(((u - 0.6) / 0.4) * PI));
    }
    P[G.sw.o] = 0.2;
    P[G.sw.o + 1] = 1.2;
    P[G.lf.o] = 0.13;
    P[G.lf.o + 1] = 0.08 + 0.1 * max(0, w);
    P[G.lf.o + 2] = -0.05;
    P[G.rf.o] = -0.14;
    P[G.rf.o + 1] = 0.08 + 0.1 * max(0, -w);
    P[G.rf.o + 2] = -0.05;
    P[G.lfR.o + 1] = P[G.rfR.o + 1] = 1.1;
  }
  fight(dt) {
    if (!this.crawling) return super.fight(dt);
    const m = this.mind,
      p = G.player,
      w = this.want,
      a = yawOf(this.pos, p.pos);
    m.cool -= dt;
    m.d = this.dist();
    w.x = w.z = 0;
    if (p.dead || G.cut) return;
    w.yaw = a;
    w.turn = 0.4;
    const k = (0.25 + 0.9 * max(0, sin(this.cr * TAU * 2))) * (this.lost.armL || this.lost.armR ? 0.5 : 1);
    if (m.d > 0.55) {
      w.x = sin(this.yaw) * k * 0.85;
      w.z = cos(this.yaw) * k * 0.85;
    }
    if (m.d < 0.95 && m.cool < 0 && this.moves.lash && !this.lost.armL && abs(this.ang()) < 0.7 && Troupe.may(this)) {
      this.perform('lash', { wind: rnd(0.95, 1.2), hold: 0, rec: 1 });
      m.cool = 1.2;
    }
  }
  onLose(part, h) {
    const id = part.id || '';
    if (this.dead) return;
    if (/^(leg|shin|foot|thigh)/.test(id)) {
      this.legless = true;
      this.fell(h && h.dir ? h : { dir: dirY(this.yaw + PI), p: this.core() }, 1);
    } else if (this.clip && this.clip.uses === id && this.state === 'attack')
      this.reel(h && h.dir ? h : { dir: dirY(this.yaw + PI), p: this.core() }, 1.6);
  }
  rise() {
    if (this.legless || this.crawling || (this.spite && this.hp < this.maxHp * 0.22 && random() < this.spite)) {
      this.crawling = true;
      this.setDown(this.fall.back > 0 ? PI : 0);
      this.ready(9);
      this.mind.cool = 0.6;
      return;
    }
    const m = this.moves[this.fall.back > 0 ? 'riseB' : 'riseF'];
    this.setDown(this.fall.back > 0 ? PI : 0);
    this.set('rise', m.dur);
    this.play(m);
    this.blend.fresh = true;
  }

  setDown(turn) {
    const F = this.fall,
      g = this.rig,
      a = F.pt(1),
      b = F.pt(4),
      up = turn > 0;
    this.meld = { P: g.P.slice(0, 22).map(p => p.slice()), R: g.R.slice(0, 22).map(q => q.slice()), d: g.swordD, t: 0, T: 0.42 };
    F.on = false;
    this.pos[0] = a[0];
    this.pos[2] = a[2];
    this.pos[1] = World.height(a[0], a[2], a[1] - 0.4);
    this.yaw = atan2(b[0] - a[0], b[2] - a[2]) + (up ? PI : 0);
    this.w = 0;
    this.blend.fresh = true;
    this.first = true;
  }

  limp(dt) {
    const F = this.fall,
      g = this.rig,
      k = F.at[1] * 3;

    World.ref = F.p[k + 1] - 0.3;
    if (!F.step(dt, FLOOR)) return;
    World.ref = F.p[k + 1] - 0.3;

    const [x, z] = this.astray ? Flail.home(this, F.p[k], F.p[k + 2], 0.25, dt) : World.collide(F.p[k], F.p[k + 2], 0.25, undefined, undefined, World.ref, this.airs ? 2 : true),
      dx = x - F.p[k],
      dz = z - F.p[k + 2];
    if (dx || dz)
      for (let i = 0; i < F.n; i++) {
        F.p[i * 3] += dx;
        F.p[i * 3 + 2] += dz;
        F.q[i * 3] += dx;
        F.q[i * 3 + 2] += dz;
      }
    if (F.touch > 4 && !this.landed0) {
      this.landed0 = 1;
      const own = this.kindName + 'Fall';
      Snd.play(Snd.has(own) ? own : 'fall', { p: this.pos, v: 0.7, r: rnd(0.9, 1.1) });
      FX.splashOrDust(F.pt(3), 0.8);
    }
    F.wear();
    if (this.armed) g.keep(vnorm(vsub(F.tip(1), F.pt(g.main ? 13 : 9))), dt, true);
    this.pos[0] = F.p[k];
    this.pos[2] = F.p[k + 2];
    const hip = F.p[k + 1], fl = World.height(this.pos[0], this.pos[2], hip - 0.5);
    this.pos[1] = max(fl, hip - 0.95);
    this.fallTop = max(this.fallTop === undefined ? hip : this.fallTop, hip);
    if (hip < -0.3 && World.gulf(this.pos[0], this.pos[2])) this.sinks();
    else if (hip - fl < 0.75 && F.touch > 1) {
      const h = this.fallTop - hip;
      this.fallTop = hip;
      if (h > FALL.step) this.alights(h, { by: this.fellBy });
    }
    g.pos = this.pos;
  }
  losesFloor() {
    this.airs = null;
    if (this.fall.on) return true;
    const v = [(this.v[0] + this.push[0]) * 0.8, 0, (this.v[1] + this.push[1]) * 0.8], l = hyp(v[0], v[2]);
    if (this.dead) this.drop0(null, 0, { tone: 0.2, fade: 3 });
    else if (!this.fell({ dir: l > 0.2 ? [v[0] / l, 0, v[2] / l] : dirY(this.yaw), p: this.core() }, 0)) return false;
    this.fall.hurl(v, 0.6);
    return true;
  }
  die(h) {
    const was = this.state,
      f = h ? (h.heavy ? 2 : 1) : 0.6;
    super.die(h);
    if (this.fall.on) return;

    const how = (this.how = this.crawling
      ? 'drop'
      : this.ends && !h
        ? this.ends
        : was === 'spit' || !h
          ? pick(['kneel', 'drop'])
          : h.heavy
            ? pick(['thrown', 'thrown', 'drop'])
            : pick(['drop', 'fight', 'kneel']));
    this.clip = null;
    if (how === 'kneel') this.play(this.moves.kneel, 12);
    else if (how === 'thrown') this.drop0(h, 4.8, { tone: 0.4, fade: 3, up: 0.45 });
    else if (how === 'fight') this.drop0(h, 1.5 * f, { tone: 0.9, fade: 1.2 });
    else this.drop0(h, 1.3 * f, { tone: 0.35, fade: 3.5, knees: 0.1 });
  }
  dying(dt) {
    this.deadT += dt;
    const F = this.fall;
    if (!F.on && this.how === 'kneel' && this.ct > (this.kneelT = this.kneelT || rnd(0.75, 1.3))) this.drop0(null, 0, { tone: 0.5, fade: 1.6 });
    const t = this.deadT - (this.how === 'kneel' ? 1 : 0),
      T = this.lies || 1.5;
    this.disv = this.ascends ? smooth(T + 0.7, T + 3, t) : smooth(T, T + 2.2, t);
    if (this.ascends && F.on && t > T - 0.5) {

      const k = smooth(T - 0.5, T + 1.2, t);
      F.grav = lerp(-9.8, 2.3, k);
      F.drag = lerp(0.5, 1.4, k);
      F.tone = 0;
      for (const b of [2, 3, 4]) F.lift[F.at[b]] = 1 + 1.6 * k;
      for (const b of [9, 13, 16, 17, 20, 21]) F.lift[F.at[b]] = 1 - 0.75 * k;
    }
    if (random() < dt * 70 && this.disv > 0.02 && this.disv < 0.95) Passing.motes(this, this.core(), 0.5, 2);
    if (this.disv >= 1) this.gone = true;
  }

  step(i, f, k) {
    const wet = f.p[1] < -0.01;
    Stir.mark(f.p[0], f.p[2], 0.3, 0.6 * k, { life: 2 });
    if (wet) {
      FX.splash([f.p[0], 0, f.p[2]], 0.16 + 0.12 * k, 2 + ((3 * k) | 0));
      Snd.play('stepWet', { p: f.p, v: 0.25 * k, r: rnd(0.8, 1.05) });
    } else Snd.play('step', { p: f.p, v: 0.22 * k, r: rnd(0.8, 1.05) });
  }
  lockP() {
    const p = this.rig.P[4];
    return [p[0], p[1] - 0.06, p[2]];
  }
  core() {
    return this.rig.attach(3, [0, this.rig.bind[3][1], 0.06]);
  }
  caps() {
    const P = this.rig.P;
    return [
      [P[1], P[3], 0.2, 'body'],
      [P[3], P[5], 0.19, 'body'],
      [P[14], P[15], 0.11, 'leg'],
      [P[18], P[19], 0.11, 'leg'],
    ];
  }

  along(u) {
    const g = this.rig;
    return vmad(g.P[13], qrot(g.R[13], [0, 0, 1]), u);
  }
  weapon(m) {
    const P = this.rig.P;
    if (m.hand) return m.hand === 'l' ? [P[8], vlerp(P[8], P[9], 1.6), 0.15] : [P[12], vlerp(P[12], P[13], 1.6), 0.15];
    return [this.along(-0.1), this.along(this.blade[1]), 0.1];
  }

  shove(h, f0) {
    super.shove(h, f0);
    const G = GROUPS,
      A = this.add,
      f = min(2.4, f0) / this.mass,
      s = sin(this.yaw),
      c = cos(this.yaw),
      dx = c * h.dir[0] - s * h.dir[2],
      dz = s * h.dir[0] + c * h.dir[2],
      rx = h.p ? c * (h.p[0] - this.pos[0]) - s * (h.p[2] - this.pos[2]) : 0,
      hi = h.p ? (h.p[1] - this.pos[1]) / this.rig.b[5][1] : 0.75,
      top = smooth(0.55, 0.9, hi),
      low = 1 - smooth(0.3, 0.6, hi),
      tw = (0.15 * dx - clamp(rx, -0.4, 0.4) * dz) * 26;
    this.hitAt = [dx, dz, clamp(tw * 0.12, -1, 1), top, low];
    A.kick(G.ch.o, dz * 9 * f * (1 - low * 0.6));
    A.kick(G.ch.o + 1, tw * f);
    A.kick(G.ch.o + 2, -dx * 6 * f);
    A.kick(G.hipR.o + 1, tw * 0.4 * f);
    A.kick(G.hipR.o + 2, -dx * 2 * f);

    A.kick(G.hd.o, dz * (top > 0.6 ? 8 : -5) * f);
    A.kick(G.hd.o + 2, -dx * (top > 0.6 ? 8 : -4) * f);
    A.kick(G.hd.o + 1, tw * (top > 0.6 ? 0.7 : -0.4) * f);
    for (const k of ['rh', 'lh']) {
      A.kick(G[k].o, -dx * 1.3 * f + rnd(-0.4, 0.4));
      A.kick(G[k].o + 1, (0.9 + rnd(0.6)) * f * 0.8);
      A.kick(G[k].o + 2, -dz * 1.5 * f);
    }
    A.kick(G.sw.o, rnd(-3, 3) * f);
    A.kick(G.sw.o + 1, rnd(0, 3) * f);
    A.kick(G.hip.o + 1, -(0.5 + 1.6 * low) * f);
    A.kick(G.x1.o, 5 * f);
  }

  recoil(P) {
    const G = GROUPS,
      [dx, dz, tw, top, low] = this.hitAt,
      t = this.st,
      k =
        smooth(0, 0.07, t) *
        (1 - smooth(0.16, max(0.3, this.dur), t)) *
        clamp(0.75 + 0.35 * this.hitF, 0.8, 1.7) *
        lerp(1, 0.55, sat((this.mass - 1) / 2)),
      v = this.vary;
    P[G.ch.o] += (dz * 0.46 * (1 - low * 0.9) + low * 0.38) * k;
    P[G.ch.o + 1] += tw * 0.62 * k;
    P[G.ch.o + 2] -= dx * 0.44 * k;
    P[G.hipR.o] += dz * 0.16 * k;
    P[G.hipR.o + 1] += tw * 0.3 * k;
    P[G.hipR.o + 2] -= dx * 0.16 * k;
    P[G.hip.o] += dx * 0.1 * k;
    P[G.hip.o + 1] -= (0.05 + 0.16 * low) * k;
    P[G.hip.o + 2] += dz * 0.11 * k;
    P[G.hd.o] += dz * (top > 0.6 ? 0.55 : -0.3) * k;
    P[G.hd.o + 1] += tw * (top > 0.6 ? 0.5 : -0.35) * k;
    P[G.hd.o + 2] -= dx * (top > 0.6 ? 0.6 : -0.3) * k;

    const under = [max(0, dx) * 0.36, max(0, -dx) * 0.36];
    P[G.rh.o] += (min(P[G.rh.o] - 0.13, -0.38) - 0.05 * v[0] - P[G.rh.o]) * k;
    P[G.rh.o + 1] += (0.17 + 0.08 * v[1] - under[1]) * k;
    P[G.rh.o + 2] -= (0.12 + dz * 0.1) * k;
    P[G.sw.o] -= (0.7 + 0.3 * v[2]) * k;
    P[G.sw.o + 1] += (0.45 + 0.3 * v[3] - under[1] * 1.6) * k;
    P[G.lh.o] += (0.14 + 0.05 * v[4]) * k;
    P[G.lh.o + 1] += (0.2 + 0.1 * v[5] - under[0]) * k;
    P[G.lh.o + 2] -= (0.1 + dz * 0.12) * k;
  }

  ablaze(P, k) {
    const G = GROUPS,
      t = this.sway.t + (this.seed || 0) * 7,
      w = (f, a) => sin(t * f + a);
    for (const [h, s, a] of [
      ['rh', -1, 0],
      ['lh', 1, 2.1],
    ]) {
      const o = G[h].o,
        up = w(9.3 + 1.1 * s, a) + 0.5 * w(5.1, a * 2);
      P[o] = lerp(P[o], s * (0.27 + 0.2 * w(7.9, a + 1)), k);
      P[o + 1] = lerp(P[o + 1], 0.2 + 0.24 * up, k);
      P[o + 2] = lerp(P[o + 2], 0.27 + 0.17 * w(8.7, a + 2.4), k);
    }
    P[G.sw.o] += 0.6 * w(6.1, 1) * k;
    P[G.sw.o + 1] = lerp(P[G.sw.o + 1], 0.7 + 0.5 * w(7.3, 0.4), k);
    P[G.ch.o] += (0.1 + 0.24 * w(5.7, 0.8)) * k;
    P[G.ch.o + 1] += 0.42 * w(7.1, 0) * k;
    P[G.ch.o + 2] += 0.22 * w(4.7, 1.9) * k;
    P[G.hd.o] += (-0.3 + 0.32 * w(6.7, 2.2)) * k;
    P[G.hd.o + 1] += 0.5 * w(5.9, 0.3) * k;
    P[G.hd.o + 2] += 0.28 * w(8.1, 1.2) * k;
    P[G.hip.o + 1] -= (0.04 + 0.03 * w(9.1, 0)) * k;
  }

  leapt(P) {
    const G = GROUPS, a = this.flyK, q = max(this.coilK * 0.9, this.landK);
    P[G.hip.o + 1] -= 0.3 * q;
    P[G.hip.o + 2] -= 0.06 * q;
    P[G.ch.o] += 0.62 * q - 0.1 * a;
    P[G.hd.o] -= 0.5 * q;
    for (const [k, s] of [['rh', -1], ['lh', 1]]) {
      const o = G[k].o;
      P[o] += s * (0.14 * q + 0.2 * a);
      P[o + 1] += 0.1 * this.coilK + 0.42 * a - 0.1 * this.landK;
      P[o + 2] -= 0.38 * this.coilK + 0.12 * a;
    }
    if (a < 0.03) return;
    P[G.air.o] = max(P[G.air.o], a);
    const to = (k, v) => v.forEach((n, i) => (P[G[k].o + i] = lerp(P[G[k].o + i], n, a)));
    to('lf', [0.15, 0.4, 0.2]);
    to('rf', [-0.16, 0.14, -0.26]);
    P[G.lfR.o + 1] = lerp(P[G.lfR.o + 1], 0.35, a);
    P[G.rfR.o + 1] = lerp(P[G.rfR.o + 1], 0.9, a);
  }

  look() {
    const S = this.state,
      p = G.player;
    if (S === 'open' || S === 'spit' || S === 'emerge' || S === 'die' || S === 'down' || this.wild > 0.3) return null;
    if (this.gapeAt) return this.gapeAt;
    if (this.roused) return [p.pos[0], p.pos[1] + 1.5, p.pos[2]];
    if (this.prey) return G.headOf(this.prey);

    if ((S === 'wary' || (S === 'calm' && this.mind.alert > 0.1)) && this.mind.at) return [this.mind.at[0], this.mind.at[1] + 1.4, this.mind.at[2]];

    if (!this.eyes || (this.eyeT -= this.dt) < 0) {
      this.eyeT = rnd(0.8, 4);
      const a = this.yaw + rnd(-0.9, 0.9);
      this.eyes = [this.pos[0] + sin(a) * 6, this.pos[1] + rnd(0.2, 3.4), this.pos[2] + cos(a) * 6];
    }
    return this.eyes;
  }


  bearing(P) {
    const F = this.mien;
    if (!F || this.plain || F.hurt + F.rage + F.fear < 0.02) return;
    const G = GROUPS, r = F.rage, f = F.fear, h = F.hurt * (1 - 0.7 * r) * (1 - 0.6 * f), sh = r * 0.014 * sin(this.sway.t * 43), free = this.freeHand !== false && !this.lost.armL && !(this.rig.two > 0.05),
      hand = (x, y, z, k) => {
        const o = G.lh.o;
        P[o] = lerp(P[o], x, k);
        P[o + 1] = lerp(P[o + 1], y, k);
        P[o + 2] = lerp(P[o + 2], z, k);
      };
    P[G.ch.o] += 0.2 * h + 0.17 * r - 0.16 * f + sh;
    P[G.ch.o + 1] += 0.1 * h;
    P[G.ch.o + 2] += 0.17 * h;
    P[G.hd.o] += 0.12 * h - 0.2 * r + 0.16 * f;
    P[G.hd.o + 2] += 0.1 * h + sh * 2;
    P[G.hip.o + 1] -= 0.05 * h + 0.06 * r + 0.05 * f;
    P[G.hip.o + 2] += 0.05 * r - 0.09 * f;
    P[G.rh.o] -= 0.1 * r;
    P[G.rh.o + 1] += 0.05 * r + 0.1 * f - 0.05 * h;
    P[G.rh.o + 2] += 0.08 * f;
    if (!free) return;
    if (r > 0.01) (P[G.lh.o] += 0.13 * r), (P[G.lh.o + 1] += 0.07 * r + sh);
    if (h > 0.01) hand(0.15, -0.46, 0.2, 0.8 * h);
    if (f > 0.01) hand(0.14, -0.02 + 0.04 * sin(this.sway.t * 17), 0.4, 0.75 * f);
  }

  carry(P, k, dt) {
    const G = GROUPS,
      S = this.sway,
      b = (S.b - 0.4) * (0.6 + 1.3 * S.deep) * k,
      sd = S.side * k,
      w = this.weary * k,
      n = (i, f) => S.n(i, f) * k;
    P[G.ch.o] += -b * 0.06 + w * 0.16 + S.fore * 0.02 * k + n(10, 0.23) * 0.03;
    P[G.ch.o + 1] += n(11, 0.17) * 0.07;
    P[G.ch.o + 2] += -sd * 0.075 + n(12, 0.2) * 0.02;
    P[G.hd.o] += b * 0.035 + w * 0.1 + n(13, 0.31) * 0.05;
    P[G.hd.o + 1] += n(14, 0.27) * 0.08;
    P[G.hd.o + 2] += sd * 0.05 + n(15, 0.19) * 0.09;
    P[G.hip.o] += sd * 0.042;
    P[G.hip.o + 1] += b * 0.009 - abs(sd) * 0.012 - w * 0.035;
    P[G.hip.o + 2] += S.fore * 0.018 * k;
    P[G.hipR.o + 1] += sd * 0.05;
    P[G.hipR.o + 2] += sd * 0.055;
    P[G.rh.o] += n(16, 0.25) * 0.015;
    P[G.rh.o + 1] += b * 0.02 - w * 0.03 + n(17, 0.33) * 0.014;
    P[G.rh.o + 2] += n(18, 0.29) * 0.02;
    P[G.lh.o] += n(19, 0.24) * 0.02;
    P[G.lh.o + 1] += b * 0.022 - w * 0.03 + n(20, 0.35) * 0.02;
    P[G.lh.o + 2] += n(21, 0.28) * 0.025;
    P[G.sw.o] += n(22, 0.21) * 0.06;
    P[G.sw.o + 1] += n(23, 0.26) * 0.05 + b * 0.03;
  }

  suit(P, m) {
    const G = GROUPS,
      A = this.aim,
      v = this.vary,
      t = this.ct,

      u = smooth(0, this.peak * 0.7, t) * (1 - smooth(this.release - 0.02, m.hit[0][0] + 0.02, t)),
      r = smooth(m.hit[m.hit.length - 1][1], m.dur * 0.75, t) * (1 - smooth(m.dur * 0.8, m.dur, t)),
      q = u + r * 0.7,
      st = this.strain,
      sh = st > 0 ? st * 0.02 * sin(this.sway.t * 47) : 0;
    P[G.rh.o] += v[0] * 0.05 * q;
    P[G.rh.o + 1] += v[1] * 0.06 * q + st * 0.03 + sh * 0.4;
    P[G.rh.o + 2] += v[2] * 0.05 * q - st * 0.04;
    P[G.sw.o] += v[3] * 0.14 * q + sh;
    P[G.sw.o + 1] += v[4] * 0.12 * q;
    P[G.ch.o] += v[5] * 0.07 * q;
    P[G.ch.o + 1] += v[0] * 0.08 * q - st * 0.06 * sign(P[G.sw.o]);
    P[G.ch.o + 2] += v[6] * 0.08 * q + sh;
    P[G.hd.o + 2] += v[7] * 0.22 * q;
    P[G.lh.o] += v[6] * 0.07 * q;
    P[G.lh.o + 1] += v[7] * 0.08 * q;
    P[G.lh.o + 2] += v[5] * 0.08 * q;
    P[G.hip.o + 1] += v[2] * 0.025 * q - st * 0.02;
    if (A.k > 0.01) {

      const y = A.yaw * A.k,
        c = cos(y),
        s = sin(y),
        long = clamp((A.gap - (m.reach || 1.3)) * 0.1, -0.08, 0.16) * A.k;
      for (const k of ['rh', 'lh']) {
        const o = G[k].o,
          x = P[o],
          z = P[o + 2];
        P[o] = c * x + s * z;
        P[o + 2] = -s * x + c * z;
      }
      P[G.sw.o] += y;
      P[G.la.o] += y;
      P[G.ch.o + 1] += y * 0.55;
      P[G.hipR.o + 1] += y * 0.3;
      const up = clamp(A.up, -0.5, 0.6) * A.k,
        z = smooth(this.release - 0.1, m.hit[0][0], t);
      P[G.rh.o + 1] += up * 0.55 * z;
      P[G.sw.o + 1] += up * 0.35 * z;
      P[G.ch.o] -= up * 0.3 * z;
      if (long > 0) {
        P[G.rh.o + 2] += long * z;
        P[G.ch.o] += long * 0.9 * z;
        P[G.hip.o + 2] += long * 0.5 * z;
      }
    }
  }

  rest22(P, dt) {

    const g = this.rig,
      own = this.own22 || (this.own22 = []);
    for (let i = 22; i < g.n; i++) {
      const p = g.b[i][3];
      g.P[i] = g.attachTo(own[i] || (own[i] = [0, 0, 0]), p, g.bind[i]);
      g.R[i] = g.R[p];
    }
    if (this.extras) this.extras(P, dt);
    g.upload(this.row);
  }
  pose(dt) {
    this.dt = dt;
    const P = this.P,
      B = this.B,
      G = GROUPS,
      S = this.state,
      m = this.clip,
      g = this.rig,
      gt = this.gait,
      st = this.steps;
    if (this.fall.on) {
      this.limp(dt);
      this.rest22(P, dt);
      this.trail.add(this.along(this.blade[0]), this.along(this.blade[1]), 0);
      return;
    }

    const was = this.was || (this.was = this.pos.slice()),
      far = hyp(this.pos[0] - was[0], this.pos[2] - was[2]) > 1 || dt < 1e-4;
    this.rv[0] = far ? 0 : damp(this.rv[0], (this.pos[0] - was[0]) / dt, 24, dt);
    this.rv[1] = far ? 0 : damp(this.rv[1], (this.pos[2] - was[2]) / dt, 24, dt);
    vcopy(was, this.pos);
    this.mood = damp(this.mood, (this.roused || this.prey) && !this.dead ? 1 : 0, 3.2, dt);
    this.weary = damp(this.weary, max(sat(1 - this.mind.breath / 45) * 0.8, sat(0.4 - this.hp / this.maxHp) * 1.6), 1.2, dt);

    const ea = this.ease,
      gd = this.guard,
      md = this.mood;
    for (let i = 0; i < NCH; i++) B[i] = ea[i] + (gd[i] - ea[i]) * md;
    if (this.standing) this.standing(B, dt);
    this.bearing(B);
    this.carry(B, this.life, dt);
    const s = sin(this.yaw),
      c = cos(this.yaw),
      hauled = S === 'hauled',
      vx = hauled ? 0 : this.rv[0],
      vz = hauled ? 0 : this.rv[1],
      lx = c * vx - s * vz,
      lz = s * vx + c * vz,
      sp = hyp(vx, vz);
    if (m) {
      m.eval(this.ct, P);
      if (m.hit) this.suit(P, m);
      if (!m.dead) this.carry(P, this.life * 0.35, dt);
    } else if (this.crawling) this.creep(P, dt);
    else {
      locomotion(P, B, st.ph, lx, lz, gt);
      const w = sat(sp), lurch = gt.lurch + (this.mien && !this.plain ? 0.16 * this.mien.hurt : 0);
      if (lurch) {

        const a = sin(st.ph * TAU + 0.6);
        P[G.ch.o + 2] += a * lurch * w;
        P[G.ch.o] += max(0, a) * lurch * 0.8 * w;
        P[G.hd.o + 2] -= a * lurch * 0.7 * w;
        P[G.hip.o + 1] -= max(0, a) * lurch * 0.22 * w;
      }
    }
    if (hauled && !m) {

      const k = smooth(0, 0.12, this.st + 0.12);
      P[G.ch.o] += 0.5 * k;
      P[G.hd.o] -= 0.5 * k;
      P[G.hipR.o] += 0.35 * k;
      P[G.hip.o + 1] -= 0.12 * k;
      P[G.hip.o + 2] += 0.12 * k;
      for (const h of ['rh', 'lh']) {
        P[G[h].o] *= 1.25;
        P[G[h].o + 1] += 0.18 * k + 0.05 * sin(this.sway.t * 23);
        P[G[h].o + 2] -= 0.4 * k;
      }
    }
    if (S === 'hit' && this.hitAt) this.recoil(P);
    this.panic = max(0, (this.panic || 0) - dt);
    this.wild = damp(this.wild || 0, this.panic > 0 && S === 'fight' && !m ? 1 : 0, 9, dt);
    if (this.wild > 0.02) this.ablaze(P, this.wild);
    if (this.over) this.over(P, dt);
    if (this.coilK > 0.01 || this.flyK > 0.01 || this.landK > 0.01) this.leapt(P);
    if (this.armful) this.armful.pose(P);
    this.blend.apply(P, dt);

    const L = this.lag;
    L.t.set(P);
    if (this.first) {
      this.first = false;
      L.still();
    }
    L.step(dt);
    for (const k of ['sw', 'la', 'ch', 'hd']) {

      const o = G[k].o;
      if (abs(L.x[o] - P[o]) > 3.2) L.x[o] = P[o];
    }
    P.set(L.x);

    this.add.step(dt);
    for (let i = 0; i < NCH; i++) P[i] += this.add.x[i];
    P[G.hipR.o] += this.lean[1] * 0.6;
    P[G.ch.o] += this.lean[1] * 0.5;
    P[G.hipR.o + 2] -= this.lean[0] * 0.7;
    P[G.ch.o + 2] -= this.lean[0] * 0.45;
    P[G.hd.o + 2] += this.lean[0] * 0.5;

    const loose = P[G.air.o] > 0.02 || abs(P[G.body.o]) > 0.02;
    if (loose) {
      g.ext = null;

      st.f.forEach((f, i) => {
        const p = g.P[i ? 20 : 16];
        f.p[0] = p[0];
        f.p[2] = p[2];
        f.p[1] = g.ground(p[0], p[2]);
        f.on = true;
        f.own = false;
        f.u = 1;
        f.up = 0;
        f.yaw = this.yaw + P[G[i ? 'rfR' : 'lfR'].o];
        f.pit = P[G[i ? 'rfR' : 'lfR'].o + 1];
      });
      st.fresh = false;
    } else {
      let want = null;
      if (!m)
        for (let i = 0; i < 2; i++) {

          const o = G[i ? 'rf' : 'lf'].o;
          st.o.homes[i][0] = B[o];
          st.o.homes[i][1] = B[o + 2];
          st.o.turn[i] = B[G[i ? 'rfR' : 'lfR'].o];
        }
      else
        want = this.feetW.map((w, i) => {
          const k = i ? 'rf' : 'lf';
          w[0] = P[G[k].o];
          w[1] = P[G[k].o + 1];
          w[2] = P[G[k].o + 2];
          w[3] = P[G[k + 'R'].o];
          w[4] = P[G[k + 'R'].o + 1];
          return w;
        });
      const rv = m && m.root && S === 'attack' ? ((m.rootAt(this.ct + 0.02) - m.rootAt(this.ct)) / 0.02) * this.aim.reach : 0,
        sv = m && m.side && S === 'attack' ? ((m.sideAt(this.ct + 0.02) - m.sideAt(this.ct)) / 0.02) * this.sideK : 0;
      st.drag = hauled ? 1 : 0;
      st.update(dt, this.pos, this.yaw, rv || sv ? s * rv + c * sv : vx, rv || sv ? c * rv - s * sv : vz, this.w, g.ground, want);
      if (gt.toe) for (const f of st.f) if (f.up < 0.12) f.pit = max(f.pit, gt.toe);
      g.ext = st.f;

      this.bear = damp(this.bear, m ? 0 : 1, 9, dt);
      P[G.hip.o] += st.side * gt.sway * this.bear;
      P[G.hip.o + 2] += clamp(st.fore, -0.2, 0.2) * 0.3 * this.bear;

      let need = 0;
      const hx = P[G.hip.o],
        hy = P[G.hip.o + 1],
        hz = P[G.hip.o + 2];
      for (let i = 0; i < 2; i++) {
        const f = st.f[i],
          l = this.legs[i],
          x = f.p[0] - this.pos[0],
          z = f.p[2] - this.pos[2],
          ex = c * x - s * z - hx - l[0],
          ez = s * x + c * z - hz,
          d2 = ex * ex + ez * ez,
          ay = g.b[16][1] + max(0, f.pit) * 0.13 + f.up + f.p[1] - this.pos[1];
        need = max(need, l[1] + hy - (ay + sqrt(max(0.04, l[2] * l[2] - d2))));
      }
      this.drop = damp(this.drop, clamp(need, 0, 0.5), need > this.drop ? 26 : 9, dt);
      P[G.hip.o + 1] -= this.drop;
    }
    g.pos = this.pos;
    g.yaw = this.yaw;
    g.look = this.look();
    g.lookW = this.lookK === undefined ? 0.75 : this.lookK;
    g.solve(P, dt);
    const M = this.meld;
    if (M) {
      M.t += dt;
      const k = smooth(0, M.T, M.t);
      for (let i = 0; i < 22; i++) {
        g.P[i] = vlerp(M.P[i], g.P[i], k);
        g.R[i] = qslerp(M.R[i], g.R[i], k);
      }
      if (this.armed) g.keep(swing(M.d, g.swordD, k), dt);
      else g.unearth();
      if (M.t >= M.T) this.meld = null;
    }
    this.fall.watch(dt);
    this.rest22(P, dt);
    const on = S === 'attack' && m && m.trail !== false && m.hit.some(w => this.ct > w[0] - 0.05 && this.ct < w[1] + 0.03);
    this.trail.add(this.along(this.blade[0]), this.along(this.blade[1]), on ? 1 : 0);
  }
}
