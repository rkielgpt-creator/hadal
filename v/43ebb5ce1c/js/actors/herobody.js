// ───────────────────────── the Fathomer's body: rig, cape, tabards, swinging lantern ─────────────────────────
class HeroBody {
  constructor(assets, row) {
    this.rig = new Humanoid(assets.heroBones, { ground: (x, z) => this.groundAt(x, z) });
    this.groundAt = () => 0;
    this.row = row;
    const g = this.rig;
    this.a = { mesh: assets.hero, skin: 1, row, em: 5, rim: 0.34 };
    this.sword = { mesh: assets.fluke, m: m4(), em: 0.05, ds: 0.55, rim: 0.25 };
    this.lamp = { mesh: assets.lantern, m: m4(), em: 9, rim: 0.05 };
    this.actors = [this.a, this.sword, this.lamp];
    const pinC = (n, w, y, z, bow, bone) => i => {
      const u = (i / (n - 1)) * 2 - 1;
      return g.attach(bone, [-u * w, y - 0.035 * u * u, z + bow * u * u]);
    };
    const col = () => {
      const P = g.P,
        m = (b, p) => g.attach(b, p);
      return [
        [m(3, [0, 1.4, 0.0]), m(2, [0, 1.16, 0.0]), 0.182],
        [m(1, [0, 1.02, 0]), m(1, [0, 0.9, 0]), 0.205],
        [P[14], P[15], 0.125],
        [P[18], P[19], 0.125],
        [P[15], P[16], 0.085],
        [P[19], P[20], 0.085],
        [P[7], P[8], 0.08],
        [P[11], P[12], 0.08],
        [m(3, [0.1, 1.47, -0.02]), m(3, [-0.1, 1.47, -0.02]), 0.13],
      ];
    };
    this.cape = new Cloth({
      nx: 12,
      ny: 16,
      w: 0.5,
      flare: 0.62,
      h: 1.24,
      pin: pinC(12, 0.235, 1.48, -0.15, 0.075, 3),
      colliders: col,
      layer: 5,
      cl: [1.0, 1.24, 0, 0],
      it: 5,
    });
    this.tabF = new Cloth({
      nx: 5,
      ny: 9,
      w: 0.19,
      flare: 0.05,
      h: 0.64,
      pin: pinC(5, 0.092, 1.045, 0.222, -0.012, 1),
      colliders: () => {
        const P = g.P,
          m = (b, p) => g.attach(b, p);
        return [
          [m(1, [0, 1.04, 0]), m(1, [0, 0.92, 0]), 0.212],
          [P[14], P[15], 0.135],
          [P[18], P[19], 0.135],
          [P[15], P[16], 0.09],
          [P[19], P[20], 0.09],
        ];
      },
      layer: 5,
      cl: [0.22, 0.64, 0.37, 0],
      it: 4,
      drag: 3.4,
      grav: -8,
    });
    this.tabB = new Cloth({
      nx: 5,
      ny: 8,
      w: 0.2,
      flare: 0.06,
      h: 0.58,
      pin: i => {
        const u = (i / 4) * 2 - 1;
        return g.attach(1, [u * 0.1, 1.04, -0.218 + 0.012 * u * u]);
      },
      colliders: this.tabF.colliders,
      layer: 5,
      cl: [0.24, 0.58, 0.71, 0],
      it: 3,
      drag: 3.4,
      grav: -8,
    });
    this.cloths = [this.cape, this.tabF, this.tabB];
    const an = () => [g.P[3][0], g.P[3][1], g.P[3][2], g.yaw];
    for (const c of this.cloths) {
      c.anchor = an;
      c.inh = 0.62;
    }
    this.cape.inh = 0.55;
    this.cape.bk = 0.24;
    this.tabF.bk = -0.1;
    this.tabB.bk = 0.1;
    this.fresh = 1;
    this.tip = null;
    this.lampOn = 1;
    this.t = 0;
    this.swordFree = null;
  }
  frame(pose, dt, t) {
    const g = this.rig;
    this.t = t;
    g.solve(pose, dt);
    g.upload(this.row);
    const gy = this.groundAt(g.pos[0], g.pos[2]);
    if (!this.swordFree) this.sword.m = m4trs(g.swordP, g.swordQ);
    // lantern hangs from the fist and swings
    const h = g.lampP;
    if (!this.tip || vdist(this.tip, h) > 1) {
      this.tip = [h[0], h[1] - 0.25, h[2]];
      this.tipO = this.tip.slice();
    }
    const N = 3,
      dd = min(dt, 0.04) / N;
    for (let i = 0; i < N; i++) {
      const dr = exp(-2.2 * dd),
        v = vmul(vsub(this.tip, this.tipO), dr);
      this.tipO = this.tip.slice();
      this.tip = vadd(this.tip, v);
      this.tip[1] -= 9.8 * dd * dd;
      let d = vsub(this.tip, h);
      d = vnorm(d);
      this.tip = vmad(h, d, 0.25);
      if (this.tip[1] < gy + 0.07) this.tip[1] = gy + 0.07;
    }
    const dn = vnorm(vsub(h, this.tip)),
      qf = qmul(qfromTo([0, 1, 0], dn), qaxis(0, 1, 0, g.yaw + 0.4));
    this.lamp.m = m4trs(h, qf);
    this.flame = vmad(h, dn, -0.178);
    const fl = 1 + 0.1 * n1(t * 7.3) + 0.06 * n1(t * 17.1);
    this.flick = fl;
    this.lamp.em = 9 * fl * this.lampOn;
    if (this.fresh) {
      this.fresh = 0;
      for (const c of this.cloths) c.reset();
    }
    for (const c of this.cloths) c.step(dt, t, gy);
  }
  finish() {
    for (const c of this.cloths) c.upload();
  }
  blade(u) {
    return vmad(this.rig.swordP, this.rig.swordD || [0, 0, 1], u);
  } // point u metres up the blade
}
