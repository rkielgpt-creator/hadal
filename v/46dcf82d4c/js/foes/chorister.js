// ───────────────────────── the Brine Choristers ─────────────────────────
// ───────── Brine Chorister ─────────
const CHB = {
    hip: [0, -0.2, -0.03],
    hipR: [14, -10, 0],
    ch: [24, -8, 0],
    hd: [-32, 10, 8],
    rh: [-0.36, -0.46, 0.26],
    sw: [4, -30],
    lh: [0.42, -0.34, 0.26],
    la: [60, -20],
    lf: [0.15, 0, 0.2],
    lfR: [8, 16],
    rf: [-0.17, 0, -0.18],
    rfR: [-24, 20],
    re: [20],
    le: [-14],
    x1: [0.12],
  },
  P_CHO = mkPose(CHB),
  CC = {};
{
  const K = (n, d, k, o) => (CC[n] = new Clip(n, d, P_CHO, k, o)),
    B0 = CHB,
    all = { hip: B0.hip, hipR: B0.hipR, ch: B0.ch, hd: B0.hd, rh: B0.rh, sw: B0.sw, lh: B0.lh, la: B0.la, lf: B0.lf, rf: B0.rf, x1: B0.x1 };
  CC.idle = new Clip(
    'idle',
    3.8,
    P_CHO,
    [
      [0, { ch: [24, -8, 0], hd: [-32, 10, 8], hip: [0, -0.2, -0.03], rh: B0.rh, lh: B0.lh, x1: [0.1] }],
      [0.95, { ch: [20, -2, 5], hd: [-26, 2, -14], hip: [0.03, -0.17, -0.02], lh: [0.46, -0.28, 0.3], x1: [0.42] }],
      [1.9, { ch: [26, -12, -2], hd: [-34, 14, 12], hip: [-0.01, -0.22, -0.03], lh: [0.4, -0.38, 0.24], x1: [0.14] }],
      [2.85, { ch: [21, -4, -6], hd: [-24, -6, 20], hip: [-0.03, -0.18, -0.02], x1: [0.5] }],
      [3.8, { ch: [24, -8, 0], hd: [-32, 10, 8], hip: [0, -0.2, -0.03], lh: B0.lh, x1: [0.1] }],
    ],
    { loop: true, lag: 0 },
  );
  K(
    'reap',
    1.85,
    [
      [0, all],
      [
        0.3,
        {
          rh: [-0.46, 0.06, 0.02],
          sw: [-74, 40],
          ch: [6, -40, 6],
          hipR: [6, -24, 0],
          hip: [-0.02, -0.16, -0.08],
          lh: [0.34, -0.06, 0.46],
          hd: [-14, 36, 0],
          x1: [0.5],
        },
      ],
      [
        0.62,
        {
          rh: [-0.38, 0.38, -0.18],
          sw: [-152, 58],
          ch: [-8, -60, 12],
          hipR: [0, -34, 0],
          hip: [-0.02, -0.1, -0.16],
          lh: [0.26, 0.08, 0.52],
          hd: [-8, 56, 0],
          x1: [1],
          lf: [0.15, 0, 0.16],
        },
      ],
      [
        0.78,
        {
          rh: [-0.37, 0.4, -0.2],
          sw: [-156, 60],
          ch: [-10, -62, 12],
          hipR: [0, -36, 0],
          hip: [-0.02, -0.09, -0.17],
          lh: [0.25, 0.1, 0.53],
          hd: [-8, 58, 0],
          x1: [1],
        },
      ],
      [
        0.86,
        {
          rh: [-0.32, 0.14, 0.4],
          sw: [-54, 16],
          ch: [18, -8, 0],
          hipR: [10, 2, 0],
          hip: [0, -0.22, 0.06],
          rf: [-0.15, 0.07, 0.16],
          hd: [-24, 12, 0],
        },
      ],
      [
        0.92,
        {
          rh: [0.08, -0.2, 0.58],
          sw: [30, -18],
          ch: [34, 26, -6],
          hipR: [16, 18, 0],
          hip: [0.02, -0.31, 0.15],
          rf: [-0.15, 0, 0.42],
          lf: [0.16, 0, -0.3],
          lfR: [18, 34],
          lh: [0.5, -0.2, -0.12],
          hd: [-34, -10, 0],
        },
      ],
      [1.0, { rh: [0.31, -0.38, 0.36], sw: [98, -26], ch: [38, 44, -8], hipR: [18, 26, 0], hip: [0.03, -0.34, 0.15], hd: [-30, -30, 0], x1: [0.6] }],
      [1.28, { rh: [0.31, -0.4, 0.34], sw: [102, -28], ch: [37, 44, -8], hip: [0.03, -0.34, 0.14], hipR: [18, 26, 0], x1: [0.2] }],
      [1.85, { ...all, lfR: B0.lfR }],
    ],
    {
      root: [
        [0, 0],
        [0.62, -0.12],
        [0.8, -0.1],
        [0.98, 1.25],
        [1.2, 1.3],
      ],
      hit: [[0.82, 1.0]],
      dmg: 24,
      kind: 'light',
      cry: 0.32,
    },
  );
  K(
    'twin',
    2.05,
    [
      [0, all],
      [
        0.44,
        {
          rh: [-0.52, 0.04, -0.1],
          sw: [-122, 8],
          ch: [14, -56, 4],
          hipR: [8, -34, 0],
          hip: [-0.02, -0.24, -0.1],
          lh: [0.24, -0.02, 0.52],
          hd: [-24, 52, 0],
          x1: [0.8],
        },
      ],
      [0.54, { rh: [-0.2, -0.06, 0.52], sw: [-30, 0], ch: [20, -4, 0], hipR: [12, 0, 0], hip: [0, -0.26, 0.06], rf: [-0.15, 0.06, 0.14] }],
      [
        0.62,
        {
          rh: [0.24, -0.12, 0.46],
          sw: [78, -6],
          ch: [24, 42, -4],
          hipR: [14, 26, 0],
          hip: [0.02, -0.28, 0.1],
          rf: [-0.15, 0, 0.34],
          lf: [0.16, 0, -0.22],
          hd: [-26, -30, 0],
          lh: [0.46, -0.16, -0.1],
        },
      ],
      [0.8, { rh: [0.34, -0.02, 0.18], sw: [136, 14], ch: [16, 60, -8], hipR: [10, 34, 0], hip: [0.02, -0.24, 0.04], hd: [-20, -50, 0], x1: [1] }],
      [0.9, { rh: [0.02, 0.02, 0.58], sw: [10, 6], ch: [20, 10, 4], hipR: [12, 4, 0], hip: [0, -0.26, 0.12], lf: [0.15, 0.07, 0.06] }],
      [
        0.98,
        {
          rh: [-0.48, -0.04, 0.32],
          sw: [-96, 6],
          ch: [20, -40, 6],
          hipR: [12, -26, 0],
          hip: [-0.02, -0.28, 0.14],
          lf: [0.15, 0, 0.34],
          rf: [-0.17, 0, -0.18],
          hd: [-26, 34, 0],
          lh: [0.32, -0.06, 0.4],
        },
      ],
      [
        1.1,
        { rh: [-0.56, 0.02, 0.06], sw: [-138, 14], ch: [18, -54, 8], hipR: [10, -34, 0], hip: [-0.02, -0.27, 0.12], hd: [-24, 48, 0], x1: [0.4] },
      ],
      [1.4, { rh: [-0.54, -0.06, 0.06], sw: [-130, 6], ch: [20, -50, 6], hip: [-0.02, -0.27, 0.1] }],
      [2.05, all],
    ],
    {
      root: [
        [0, 0],
        [0.44, -0.08],
        [0.64, 0.75],
        [0.84, 0.8],
        [1.02, 1.55],
        [1.3, 1.6],
      ],
      hit: [
        [0.5, 0.66],
        [0.86, 1.04],
      ],
      dmg: 17,
      kind: 'light',
      cry: 0.2,
    },
  );
  K(
    'lunge',
    2.1,
    [
      [0, all],
      [
        0.4,
        {
          hip: [0, -0.4, -0.18],
          ch: [38, -44, 0],
          hipR: [16, -30, 0],
          rh: [-0.36, -0.18, -0.26],
          sw: [-8, 8],
          lh: [0.16, -0.04, 0.56],
          hd: [-46, 44, 0],
          x1: [0.8],
        },
      ],
      [
        0.84,
        {
          hip: [0, -0.47, -0.24],
          ch: [42, -56, 0],
          hipR: [18, -38, 0],
          rh: [-0.32, -0.18, -0.34],
          sw: [-2, 6],
          lh: [0.12, 0.0, 0.6],
          hd: [-48, 54, 0],
          x1: [1],
          lf: [0.15, 0, 0.2],
          rf: [-0.17, 0, -0.22],
        },
      ],
      [
        0.94,
        {
          rh: [-0.1, -0.08, 0.56],
          sw: [0, 0],
          ch: [32, 4, 0],
          hipR: [18, 4, 0],
          hip: [0, -0.36, 0.18],
          rf: [-0.15, 0.12, 0.3],
          lf: [0.16, 0, -0.24],
          lfR: [18, 40],
          hd: [-40, 0, 0],
          lh: [0.44, -0.1, -0.1],
        },
      ],
      [
        1.02,
        {
          rh: [-0.02, -0.06, 0.74],
          sw: [0, -3],
          ch: [34, 24, 0],
          hipR: [18, 16, 0],
          hip: [0, -0.38, 0.26],
          rf: [-0.14, 0, 0.58],
          lf: [0.16, 0, -0.5],
          lfR: [20, 56],
          lh: [0.52, -0.14, -0.4],
          hd: [-42, -16, 0],
        },
      ],
      [
        1.42,
        {
          rh: [-0.03, -0.1, 0.72],
          sw: [0, -5],
          ch: [36, 24, 0],
          hip: [0, -0.4, 0.25],
          hipR: [18, 16, 0],
          x1: [0.2],
          rf: [-0.14, 0, 0.56],
          lf: [0.16, 0, -0.48],
        },
      ],
      [2.1, { ...all, lfR: B0.lfR }],
    ],
    {
      root: [
        [0, 0],
        [0.6, -0.25],
        [0.86, -0.22],
        [1.05, 3.1],
        [1.25, 3.25],
      ],
      hit: [[0.88, 1.1]],
      dmg: 28,
      kind: 'heavy',
      cry: 0.42,
      thrust: true,
    },
  );
  K(
    'claw',
    1.15,
    [
      [0, all],
      [0.3, { lh: [0.56, 0.2, -0.1], la: [40, 40], ch: [8, 46, -8], hipR: [8, 26, 0], hip: [0.02, -0.2, -0.06], hd: [-22, -40, 0], x1: [0.7] }],
      [0.4, { lh: [0.2, 0.06, 0.56], la: [90, 0], ch: [24, 0, 0], hip: [0, -0.26, 0.08] }],
      [
        0.47,
        {
          lh: [-0.26, -0.16, 0.48],
          la: [140, -20],
          ch: [32, -40, 6],
          hipR: [14, -22, 0],
          hip: [-0.02, -0.3, 0.12],
          hd: [-30, 36, 0],
          lf: [0.15, 0, 0.34],
        },
      ],
      [0.66, { lh: [-0.28, -0.26, 0.36], ch: [30, -42, 6], hip: [-0.02, -0.29, 0.1] }],
      [1.15, all],
    ],
    {
      root: [
        [0, 0],
        [0.3, -0.05],
        [0.48, 0.65],
      ],
      hit: [[0.37, 0.5]],
      dmg: 13,
      kind: 'light',
      claw: true,
    },
  );
  K(
    'hit',
    0.52,
    [
      [0, all],
      [0.08, { ch: [4, 26, 12], hd: [14, -30, 10], hip: [0.02, -0.24, -0.12], rh: [-0.52, -0.24, 0.0], lh: [0.56, -0.16, 0.06], x1: [1] }],
      [0.52, all],
    ],
    {
      root: [
        [0, 0],
        [0.16, -0.42],
      ],
    },
  );
  K(
    'open',
    3.0,
    [
      [0, all],
      [0.12, { ch: [-30, 0, 6], hd: [30, 0, 0], hip: [0, -0.18, -0.22], rh: [-0.7, 0.16, -0.1], sw: [-110, 30], lh: [0.72, 0.2, -0.06], x1: [1] }],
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
          x1: [0.0],
        },
      ],
      [1.6, { ch: [38, 0, 5], hd: [30, -8, -8], hip: [0, -0.62, -0.08] }],
      [
        2.45,
        {
          hip: [0, -0.6, -0.08],
          ch: [34, 4, 0],
          hd: [20, 0, 0],
          rh: [-0.46, -0.6, 0.1],
          lh: [0.46, -0.6, 0.12],
          lf: [0.15, 0, -0.06],
          rf: [-0.15, 0, -0.2],
          x1: [0.1],
        },
      ],
      [3.0, { ...all, lfR: B0.lfR, rfR: B0.rfR }],
    ],
    {
      root: [
        [0, 0],
        [0.25, -0.7],
      ],
    },
  );
  // skewered: hangs from the blade
  K(
    'spit',
    1.6,
    [
      [0, { hip: [0, -0.4, -0.05], ch: [20, 0, 0], hd: [10, 0, 0], rh: [-0.5, -0.4, 0.1], lh: [0.5, -0.4, 0.1], x1: [0.3] }],
      [0.33, { hip: [0, -0.12, -0.1], ch: [-14, 0, 0], hd: [36, 0, 0], rh: [-0.66, -0.1, 0.1], sw: [-90, 20], lh: [0.66, 0.0, 0.12], x1: [1] }],
      [0.82, { hip: [0, -0.08, -0.1], ch: [-26, 4, 6], hd: [40, 10, 0], rh: [-0.72, 0.16, -0.06], sw: [-120, 50], lh: [0.72, 0.22, -0.04], x1: [1] }],
      [1.1, { hip: [0, -0.1, -0.06], ch: [-22, 0, 0], hd: [34, 0, 0] }],
      [1.6, { hip: [0, -0.3, -0.2], ch: [-10, 0, 0], hd: [20, 0, 0] }],
    ],
    {
      root: [
        [0, 0],
        [0.33, 0],
      ],
    },
  );
  // death: the sea takes back what it lent. it lifts, arches, and comes apart into rising water
  K(
    'die',
    3.2,
    [
      [0, { ...all, air: [0], cy: [0], body: [0] }],
      [
        0.35,
        {
          hip: [0, -0.34, -0.06],
          ch: [34, 10, 6],
          hd: [20, 0, 10],
          rh: [-0.4, -0.56, 0.1],
          lh: [0.44, -0.56, 0.12],
          x1: [0.2],
          air: [0],
          cy: [0],
          body: [0],
        },
      ],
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
          sw: [-100, -50],
          lh: [0.6, -0.4, -0.06],
          x1: [0.7],
          lf: [0.13, 0.1, 0.06],
          lfR: [8, 60],
          rf: [-0.13, 0.06, -0.08],
          rfR: [-8, 62],
        },
      ],
      [
        3.2,
        {
          hip: [0, 0, 0],
          cy: [-1.05],
          air: [1],
          body: [-34],
          ch: [-32, 8, 6],
          hd: [40, 6, 0],
          rh: [-0.72, -0.24, -0.2],
          sw: [-140, -40],
          lh: [0.72, -0.18, -0.18],
          x1: [1],
          lf: [0.12, 0.1, 0.14],
          rf: [-0.14, 0.06, -0.02],
        },
      ],
    ],
    { lag: 0 },
  );
  K(
    'emerge',
    2.5,
    [
      [
        0,
        {
          body: [82],
          cy: [1.12],
          air: [1],
          ch: [-10, 0, 0],
          hd: [-10, 0, 0],
          rh: [-0.5, 0.1, 0.2],
          sw: [-20, 0],
          lh: [0.5, 0.1, 0.2],
          lf: [0.14, 0.1, -0.04],
          rf: [-0.14, 0.1, -0.04],
          x1: [0],
        },
      ],
      [0.8, { body: [70], cy: [0.92], air: [1], ch: [-24, 0, 0], hd: [-30, 0, 0], rh: [-0.46, -0.3, 0.4], lh: [0.46, -0.3, 0.4], x1: [0.5] }],
      [
        1.5,
        {
          body: [30],
          cy: [0.62],
          air: [0.8],
          ch: [30, 0, 0],
          hd: [-10, 0, 0],
          rh: [-0.44, -0.46, 0.3],
          lh: [0.44, -0.46, 0.34],
          lf: [0.15, 0.28, 0.3],
          rf: [-0.16, 0.24, 0.04],
        },
      ],
      [
        1.95,
        {
          body: [0],
          cy: [0],
          air: [0.05],
          hip: [0, -0.46, 0],
          ch: [44, 0, 0],
          hd: [-20, 0, 0],
          lf: [0.15, 0, 0.22],
          rf: [-0.17, 0, -0.2],
          x1: [0.9],
        },
      ],
      [2.5, { ...all, body: [0], cy: [0], air: [0] }],
    ],
    { lag: 0 },
  );
}
class Chorister extends Foe {
  constructor(assets, row, o) {
    super({ hp: 88, maxHp: 88, stanceMax: 58, r: 0.34, kindName: 'chorister', ...o });
    this.a = assets;
    this.row = row;
    this.rig = new Humanoid(assets.choirBones, {
      ground: (x, z) => World.height(x, z),
      gripR: [-0.655, 1.085, 0.02],
      gripL: [0.723, 1.01, 0.024],
      slack: 0.24,
    });
    this.act = { mesh: assets.chorister, skin: 1, row, em: 3.2, rim: 0.42 };
    this.pose = new Float32Array(NCH);
    this.tmp = new Float32Array(NCH);
    this.blend = new Blender();
    this.phase = random();
    this.seed = random() * 10;
    this.trail = new Trail({ life: 0.2, c: [1.3, 0.95, 0.9], c2: [0.3, 0.12, 0.14] });
    FX.trails.push(this.trail);
    const J = assets.choirBones;
    this.rib = [0.155, 0.06, -0.06, -0.155].map((x, i) => new Strand(6, i === 0 || i === 3 ? 0.78 : 1.02, { r: 0.05 }));
    this.ribX = [0.155, 0.06, -0.06, -0.155];
    this.petal = [];
    for (let i = 0; i < 10; i++) {
      const a = ((i + 0.5) / 10) * TAU;
      this.petal.push({ b: J[22 + i * 2], m: J[23 + i * 2], ax: [cos(a), -sin(a), 0] });
    }
    this.openV = 0;
    this.sing = 0;
    this.dormant = !!o.sleep;
    if (this.dormant) this.clipSet('emerge');
    this.cool = rnd(0.4, 1.2);
    this.flashT = 0;
  }
  clipSet(n, w = 14) {
    this.clip = CC[n];
    this.ct = 0;
    this.rootL = 0;
    this.blend.switch(w);
    this.hitOn = {};
    this.ev = {};
  }
  lockP() {
    const p = this.rig.P[4];
    return [p[0], p[1] - 0.06, p[2]];
  }
  core() {
    return this.rig.attach(3, [0, 1.44, 0.06]);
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
  hurt(d, poise, h) {
    this.hitT = 0.5;
    this.seen = 6;
    if (this.dormant) return 'none';
    const crit = this.open > 0;
    if (crit) d *= 1.4;
    this.hp -= d;
    this.stance += poise;
    FX.ichor(h.p, h.dir, h.heavy ? 34 : 20, this.blood);
    Snd.play('hitFlesh', { p: this.pos, v: h.heavy ? 1.1 : 0.85, r: rnd(0.92, 1.08) });
    this.kv = vmul(h.dir, h.heavy ? 5 : 2.6);
    this.rk = { x: 0, v: h.heavy ? 14 : 8 };
    if (this.hp <= 0) {
      this.die();
      return 'flesh';
    }
    if (this.state === 'spit') return 'flesh';
    if (this.stance >= this.stanceMax && !crit) {
      this.breakOpen(3.0);
      return 'flesh';
    }
    const committed = this.state === 'attack' && this.ct > this.clip.hit[0][0] - 0.22 && this.ct < this.clip.hit[this.clip.hit.length - 1][1];
    if (!crit && !committed) {
      this.set('hit');
      this.clipSet('hit', 22);
      G.token = G.token === this ? null : G.token;
    }
    return 'flesh';
  }
  breakOpen(t) {
    this.stance = 0;
    this.open = t - 0.35;
    this.set('open', t);
    this.clipSet('open', 20);
    if (G.token === this) G.token = null;
    Snd.play('stance', { p: this.pos });
    FX.flash(this.core(), 1.5, [0.6, 1.5, 1.4], 0.3);
    G.stanceBroken(this);
  }
  parried() {
    this.breakOpen(3.0);
    this.kv = vmul(dirY(yawOf(G.player.pos, this.pos)), 4);
  }
  onRiposte(p) {
    this.set('spit');
    this.clipSet('spit', 14);
    this.open = 0;
    this.yaw = yawOf(this.pos, p.pos);
  }
  onStab() {
    this.rk = { x: 0, v: 16 };
    Snd.play('choirCry', { p: this.pos, v: 1, r: 1.1 });
  }
  onBurn(p, d) {
    this.hp -= d;
    this.hitT = 0.8;
    this.burn = 1;
    if (this.hp <= 0) this.diePend = 1;
    else {
      this.diePend = 0;
    }
  }
  die() {
    this.dead = true;
    this.deadT = 0;
    this.set('die');
    this.clipSet('die', 9);
    this.trail.s.length = 0;
    Snd.play('choirDie', { p: this.pos });
    if (G.token === this) G.token = null;
    G.onKill(this);
  }
  wake() {
    this.dormant = false;
    this.waking = 1;
    this.set('emerge');
    this.clipSet('emerge', 30);
    this.blend.fresh = true;
    const p = this.pos;
    Snd.play('emerge', { p });
    FX.splash([p[0], 0, p[2]], 1.4, 40);
    FX.column([p[0], 0, p[2]], 0.7, 2.6, [0.1, 0.32, 0.34], 0.9);
  }
  update(dt) {
    if (this.dormant) {
      if (dist2(this.pos, G.player.pos) < (this.trig || 7.5) && !G.cut) this.wake();
      this.act.hide = true;
      return;
    }
    this.act.hide = false;
    this.tickCommon(dt);
    const p = G.player,
      d = this.dist(),
      P = this.pose;
    let mvx = 0,
      mvz = 0,
      clip = null;
    const alive = !this.dead;
    this.cool -= dt;
    const S = this.state;
    if (S === 'emerge') {
      clip = this.clip;
      if (this.ct > 0.4 && random() < dt * 30) FX.splash([this.pos[0] + rnd(-0.4, 0.4), 0, this.pos[2] + rnd(-0.4, 0.4)], 0.3, 3);
      if (this.ct > 1.7 && !this.ev.cry) {
        this.ev.cry = 1;
        Snd.play('choirCry', { p: this.pos });
      }
      if (this.ct >= clip.dur) this.set('hunt');
    } else if (S === 'idle') {
      if (d < (this.trig || 8) && !p.dead) this.set('hunt');
    } else if (S === 'hunt') {
      this.face(5, dt);
      const a = yawOf(this.pos, p.pos),
        k = d > 5 ? 2.5 : d > 2.4 ? 1.5 : 0.6;
      if (d > 1.5) {
        mvx = sin(a) * k;
        mvz = cos(a) * k;
      }
      const w = sin(G.time * 0.9 + this.seed) * 0.7;
      mvx += cos(a) * w;
      mvz -= sin(a) * w;
      if (p.dead) {
        mvx *= 0.3;
        mvz *= 0.3;
      } else if (this.cool <= 0 && d < 4.8 && abs(this.ang()) < 0.6 && (!G.token || G.token === this) && !G.cut) this.attack(d);
      else if (d < 2.6 && this.cool > 0) this.set('circle', rnd(0.7, 1.5));
    } else if (S === 'circle') {
      this.face(6, dt);
      const a = yawOf(this.pos, p.pos),
        s = this.seed > 5 ? 1 : -1;
      mvx = cos(a) * s * 1.3 - sin(a) * (d < 2 ? 0.9 : 0);
      mvz = -sin(a) * s * 1.3 - cos(a) * (d < 2 ? 0.9 : 0);
      if (this.st > this.dur) {
        this.set('hunt');
        if (random() < 0.4) this.seed = random() * 10;
      }
    } else if (S === 'attack') {
      clip = this.clip;
      const h0 = clip.hit[0][0];
      if (this.ct < h0 - 0.1) this.face(this.ct < h0 - 0.3 ? 7 : 3, dt);
      else if (clip.hit[1] && this.ct > clip.hit[0][1] && this.ct < clip.hit[1][0]) this.face(6, dt);
      if (clip.cry && this.ct > clip.cry && !this.ev.cry) {
        this.ev.cry = 1;
        Snd.play('choirAtk', { p: this.pos, r: rnd(0.93, 1.08) });
      }
      clip.hit.forEach((w, i) => {
        if (this.ct > w[0] - 0.03 && !this.ev['w' + i]) {
          this.ev['w' + i] = 1;
          this.hitOn = {};
          Snd.play('swing', { p: this.pos, r: 0.8, v: 0.8 });
        }
        if (this.ct >= w[0] && this.ct <= w[1]) this.bite(clip);
      });
      if (this.ct >= clip.dur) {
        this.set('hunt');
        this.blend.switch(9);
        if (G.token === this) G.token = null;
        this.cool = rnd(0.7, 1.6) * (this.slow || 1);
      }
    } else if (S === 'hit') {
      clip = this.clip;
      if (this.ct >= clip.dur) {
        this.set('hunt');
        this.blend.switch(10);
        this.cool = min(this.cool, 0.35);
      }
    } else if (S === 'open') {
      clip = this.clip;
      if (this.ct >= clip.dur) {
        this.set('hunt');
        this.blend.switch(9);
        this.cool = 0.5;
      }
    } else if (S === 'spit') {
      clip = this.clip;
      if (this.diePend && this.ct > 1.12) {
        this.die();
        clip = this.clip;
      } else if (this.ct >= clip.dur) {
        this.breakOpen(1.2);
      }
    } else if (S === 'die') {
      clip = this.clip;
      this.deadT += dt;
      this.disv = smooth(0.7, 2.9, this.deadT);
      if (random() < dt * 70 * (this.disv < 0.95 ? 1 : 0)) FX.dissolve(this.core(), 0.5, 2);
      if (this.deadT > 3.1) this.gone = true;
    }
    this.go(mvx, mvz, dt);
    if (this.kv) {
      const k = this.kv;
      const [x, z] = World.collide(this.pos[0] + k[0] * dt, this.pos[2] + k[2] * dt, this.r);
      this.pos[0] = x;
      this.pos[2] = z;
      this.kv = vmul(k, exp(-9 * dt));
      if (vlen(k) < 0.1) this.kv = null;
    }
    if (clip) {
      this.ct = min(this.ct + dt, clip.dur + 0.01);
      clip.eval(this.ct, P);
      if (clip.root && S !== 'spit') {
        const z = clip.rootAt(this.ct);
        let dz = z - this.rootL;
        this.rootL = z;
        if (dz > 0 && S === 'attack') {
          const g = this.dist();
          if (g < 0.55) dz *= sat(g / 0.55);
        }
        const [x, zz] = World.collide(this.pos[0] + sin(this.yaw) * dz, this.pos[2] + cos(this.yaw) * dz, this.r);
        this.pos[0] = x;
        this.pos[2] = zz;
      }
    } else {
      const sp = hypot(this.v[0], this.v[1]);
      this.phase = (this.phase + (sp / strideLen(sp, { stride: 0.72 })) * dt) % 1;
      CC.idle.eval((G.time + this.seed) % 3.8, this.tmp);
      const s = sin(this.yaw),
        c = cos(this.yaw);
      locomotion(P, this.tmp, this.phase, c * this.v[0] - s * this.v[1], s * this.v[0] + c * this.v[1], { stride: 0.72, lift: 1.5, width: 0.15 });
      P[GROUPS.lfR.o + 1] = max(P[GROUPS.lfR.o + 1], 0.22);
      P[GROUPS.rfR.o + 1] = max(P[GROUPS.rfR.o + 1], 0.22);
      P[GROUPS.ch.o + 2] += sin(this.phase * TAU) * 0.1 * sat(sp);
    }
    if (this.rk) {
      spring(this.rk, 0, 19, 0.38, dt);
      P[GROUPS.ch.o] -= this.rk.x;
      P[GROUPS.hd.o] -= this.rk.x * 0.8;
      P[GROUPS.ch.o + 1] += this.rk.x * 0.6;
    }
    this.blend.apply(P, dt);
    const g = this.rig;
    g.pos = this.pos;
    g.yaw = this.yaw;
    g.look = alive && S !== 'open' && S !== 'spit' && S !== 'emerge' ? [p.pos[0], p.pos[1] + 1.5, p.pos[2]] : null;
    g.lookW = 0.75;
    g.solve(P, dt);
    this.extras(P, dt);
    g.upload(this.row);
    this.sing = damp(this.sing, S === 'attack' && this.ct < 1 ? 1 : 0.35 + 0.3 * sin(G.time * 1.7 + this.seed), 4, dt);
    this.burnV = damp(this.burnV || 0, this.burn ? 1 : 0, 6, dt);
    this.burn = 0;
    const wind = S === 'attack' && clip.kind === 'heavy' && this.ct < clip.hit[0][0] ? smooth(0.2, 0.8, this.ct) : 0;
    this.act.em = 1.6 + this.sing * 3.2 + wind * 7 + this.burnV * 20;
    this.act.emc = this.open > 0 ? [2.2, 1.1, 0.5] : wind > 0.1 ? [lerp(1, 3.4, wind), 1, 0.75] : [1, 1, 1];
    this.act.flash = this.flashV();
    this.act.dis = this.disv > 0 ? [this.disv, 1.3, 0, 0] : null;
    const bl = u => vmad(g.P[13], qrot(g.R[13], [0, 0, 1]), u);
    this.bl = bl;
    const on = S === 'attack' && !clip.claw && clip.hit.some(w => this.ct > w[0] - 0.05 && this.ct < w[1] + 0.03);
    this.trail.add(bl(0.25), bl(1.15), on ? 1 : 0);
  }
  attack(d) {
    G.token = this;
    const r = random();
    let n = d < 1.3 ? (r < 0.45 ? 'claw' : r < 0.8 ? 'twin' : 'reap') : d < 2.6 ? (r < 0.5 ? 'reap' : r < 0.85 ? 'twin' : 'lunge') : 'lunge';
    if (this.only) n = this.only;
    this.set('attack');
    this.clipSet(n, 11);
  }
  bite(c) {
    if (this.hitOn.p) return;
    const p = G.player,
      a = c.claw ? this.rig.P[8] : this.bl(-0.1),
      b = c.claw ? this.rig.attach(9, [0.86, 0.84, 0.03]) : this.bl(1.12);
    const h = G.sweep(this.la || a, this.lb || b, a, b, p.caps(), c.claw ? 0.16 : 0.1);
    this.la = a;
    this.lb = b;
    if (h) {
      const r = p.takeHit({ dmg: c.dmg, kind: c.kind, foe: this, parry: true, from: this.pos });
      if (r !== 'none' && r !== 'dodge') this.hitOn.p = 1;
    }
  }
  // a little sea-light from the open ribs
  lights(L) {
    const e = (this.act.em || 1) * (1 - (this.disv || 0)),
      c = this.act.emc || [1, 1, 1];
    L.push({ p: this.rig.attach(3, [0, 1.46, 0.26]), c: [0.1 * e * c[0], 0.36 * e * c[1], 0.35 * e * c[2]], r: 3.2, v: 0.5 });
  }
  extras(P, dt) {
    const g = this.rig,
      H = g.P[5],
      q = g.R[5],
      hb = g.b[5],
      x = clamp(P[GROUPS.x1.o], 0, 1);
    this.openV = damp(this.openV, x, 14, dt);
    const o = this.openV;
    for (let i = 0; i < 10; i++) {
      const e = this.petal[i],
        w = sin(G.time * 3.1 + i * 1.9 + this.seed) * 0.14 * (1 - o * 0.5),
        a1 = lerp(-0.32, 0.85, o) + w,
        a2 = lerp(-0.55, 0.5, o) + w * 1.4;
      const p1 = vadd(H, qrot(q, vsub(e.b, hb))),
        q1 = qmul(q, qaxis(e.ax[0], e.ax[1], 0, -a1));
      g.P[22 + i * 2] = p1;
      g.R[22 + i * 2] = q1;
      g.P[23 + i * 2] = vadd(p1, qrot(q1, vsub(e.m, e.b)));
      g.R[23 + i * 2] = qmul(q1, qaxis(e.ax[0], e.ax[1], 0, -a2));
    }
    const back = qrot(qmul(qaxis(0, 1, 0, this.yaw), Q()), [0, 0, -1]),
      gy = World.height(this.pos[0], this.pos[2]);
    this.rib.forEach((s, i) => {
      const r = g.attach(3, [this.ribX[i], 1.6, -0.15]),
        d = vnorm(vadd(qrot(g.R[3], [0, -0.55, -0.35]), [0, -0.9, 0]));
      s.step(dt, r, d, null, 0, gy, this.dead ? 2.2 : -8, 3.0);
      s.p.forEach((p, k) => {
        if (k) {
          const t = G.time * 1.6 + i * 2 + k * 0.7;
          p[0] += sin(t) * 0.1 * dt * k;
          p[2] += cos(t * 0.8) * 0.1 * dt * k;
        }
      });
      s.frames(back, (k, qn, p) => {
        g.P[42 + i * 6 + k] = p;
        g.R[42 + i * 6 + k] = qmul(qn, [-1, 0, 0, 0]);
      });
    });
  }
}
Bestiary.add('chorister', {
  name: 'Brine Chorister',
  cls: Chorister,
  packs: ['foes'],
  cost: 1,
  regions: { shoal: 3, parish: 2 },
  tags: ['common'],
  nacre: 20,
});
