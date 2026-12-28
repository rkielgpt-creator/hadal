// ───────────────────────── the Hollow Fathomer, part 3: the fourteen, and how one of them is put together ─────────────────────────
const HOL_READY = { ...READY, la: [15, 0] };
const P_HOL = mkPose(HOL_READY);
const HOLLOWS = [
  { key: 'osmund', name: 'Osmund Hale', helm: 'bell', hull: 'whole', pads: 'lead', arm: 'maul', cape: 'black', size: 1.07 },
  { key: 'perrin', name: 'Perrin Loy', helm: 'prow', hull: 'bare', pads: null, arm: 'fluke', cape: 'slate', size: 1.0 },
  { key: 'aldith', name: 'Aldith Crane', helm: 'hood', hull: 'whole', pads: null, arm: 'pike', cape: 'sail', size: 1.02 },
  { key: 'jory', name: 'Jory Pell', helm: 'prow', hull: 'bare', pads: null, arm: 'stub', cape: 'rust', size: 0.92 },
  { key: 'maud', name: 'Maud Venn', helm: 'hood', hull: 'whole', pads: null, arm: 'fluke', cape: 'white', size: 0.99 },
  { key: 'brannock', name: 'Brannock Tew', helm: 'bell', hull: 'whole', pads: 'reef', arm: 'fluke', cape: null, over: 'net', size: 1.06 },
  { key: 'ilse', name: 'Ilse Gant', helm: 'prow', hull: 'bare', pads: 'lead', arm: 'fluke', cape: 'slate', size: 0.97, left: 1 },
  { key: 'tobias', name: 'Tobias Wren', helm: 'hood', hull: 'bare', pads: null, arm: 'stub', cape: 'kelp', size: 0.96 },
  { key: 'hester', name: 'Hester Dray', helm: 'neck', hull: 'bare', pads: 'reef', arm: 'stub', cape: null, over: 'kelp', lamp: 0, size: 1.0 },
  { key: 'edric', name: 'Edric Sallow', helm: 'bell', hull: 'bare', pads: null, arm: 'fluke', cape: 'rust', size: 1.01 },
  { key: 'wilmot', name: 'Wilmot Oake', helm: 'prow', hull: 'whole', pads: 'reef', arm: 'fluke', cape: 'kelp', over: 'kelp', size: 1.03 },
  { key: 'nan', name: 'Nan Tregear', helm: 'hood', hull: 'whole', pads: null, arm: 'stub', cape: null, over: 'net', size: 0.95 },
  { key: 'rafe', name: 'Rafe Marrable', helm: 'prow', hull: 'whole', pads: 'lead', arm: 'fluke', cape: 'blue', size: 1.03 },
  { key: 'last', name: '', helm: 'prow', hull: 'whole', pads: 'reef', arm: 'fluke', cape: 'oxblood', over: 'kelp', size: 1.0 },
];
class Hollow extends Walker {
  constructor(assets, row, o) {
    const K = HOLLOWS.find(h => h.key === o.who) || HOLLOWS[floor(abs(o.seed || 0)) % HOLLOWS.length],
      s = K.size;
    assets.holBonesBy = assets.holBonesBy || {};
    const rest = assets.holBones;
    super({ ...assets, holSized: rest.map(b => [b[0] * s, b[1] * s, b[2] * s, b[3]]) }, row, {
      kind: 'hollow',
      mesh: 'hol_core',
      bones: 'holSized',
      stance: P_HOL,
      hp: 300,
      stanceMax: 110,
      r: 0.36,
      gripR: [-0.632 * s, 0.995 * s, 0.03 * s],
      gripL: [0.632 * s, 0.995 * s, 0.03 * s],
      speed: { walk: 1.6, run: 4.6, side: 1.5, back: 1.4 },
      ...o,
    });
    this.K = K;
    this.name = K.name;
    this.k = s;
    this.rest = rest;
    const g = this.rig,
      A = assets,
      skin = (n, p) => ({ mesh: A['hol_' + n], skin: 1, row, em: 0, rim: 0.1, ...p });
    g.upload = r => this.upload(r);
    this.act = skin('core');
    this.maw = skin('maw', { em: 0.5, rim: 0.15 });
    this.helm = skin(K.helm);
    this.hull = skin(K.hull);
    this.acts = [this.act, this.maw, this.helm, this.hull];
    if (K.pads) this.acts.push(skin(K.pads));
    if (K.over) this.acts.push(skin(K.over));
    this.sword = { mesh: A['hol_' + K.arm], m: m4(), em: 0, ds: 0.6, rim: 0.2 };
    this.acts.push(this.sword);
    if (K.lamp !== 0) {
      this.lamp = { mesh: A.hol_lamp, m: m4(), em: 0, rim: 0.1 };
      this.acts.push(this.lamp);
    }
    this.mouth = new HollowMaw(
      g,
      {
        bell: { hinge: [0.066 * s, 1.69 * s, 0.128 * s], door: 2.6, home: -0.07, out: 0.125 },
        hood: { door: 1.1, home: -0.06, out: 0.11 },
        neck: { long: 1, home: 0, out: 0.03 },
        prow: {},
      }[K.helm],
    );
    this.loose = [
      new Dangle(HB.BOOK, 1, HB.BOOK, 0.12, { k: 5 }),
      new Dangle(HB.LEAD, 1, HB.LEAD, 0.16),
      ...(K.over
        ? [
            new Dangle(HB.KB, 3, HB.KB, 0.3, { k: 22, d: 4, m: 0.55 }),
            new Dangle(HB.KL, 3, HB.KL, 0.28, { k: 22, d: 4, m: 0.5 }),
            new Dangle(HB.KR, 3, HB.KR, 0.28, { k: 22, d: 4, m: 0.5 }),
          ]
        : []),
      ...(K.over === 'net' ? [0, 1, 2, 3, 4].map(i => new Dangle(HB.CK + i, 3, HB.CK + i, 0.34, { up: 1, k: 1.2, d: 2.6, m: 1.1 })) : []),
    ];
    this.line = new Tail(g, 1, g.b[HB.LN], HB.LN, 5, 0.6 * s, { r: 0.012, grav: -9, drag: 1.6, stir: 0.02 });
    this.cloths = K.cape ? [this.sew(CAPES[K.cape])] : [];
    this.lit = 0;
  }
  sew(c) {
    const g = this.rig,
      s = this.k,
      n = 10,
      m = (b, p) => g.attach(b, vmul(p, s)),
      cape = new Cloth({
        nx: n,
        ny: 13,
        w: c.w * s,
        flare: c.fl * s,
        h: c.h * s,
        pin: i => {
          const u = (i / (n - 1)) * 2 - 1;
          return m(3, [-u * 0.232, 1.485 - 0.035 * u * u, -0.16 + 0.08 * u * u]);
        },
        colliders: () => {
          const P = g.P;
          return [
            [m(3, [0, 1.4, 0.0]), m(2, [0, 1.16, 0.0]), 0.19 * s],
            [m(1, [0, 1.02, 0]), m(1, [0, 0.9, 0]), 0.21 * s],
            [P[14], P[15], 0.125 * s],
            [P[18], P[19], 0.125 * s],
            [P[15], P[16], 0.085 * s],
            [P[19], P[20], 0.085 * s],
            [m(3, [0.1, 1.47, -0.02]), m(3, [-0.1, 1.47, -0.02]), 0.13 * s],
            [P[HB.LN + 1], P[HB.LN + 4], 0.03 * s],
          ];
        },
        layer: c.wet ? 31 : 5,
        cl: [1, 1.2, 0, 0],
        it: 4,
      });
    cape.anchor = () => [g.P[3][0], g.P[3][1], g.P[3][2], g.yaw];
    cape.inh = 0.55;
    cape.bk = 0.22;
    Object.assign(cape, capeArt(c, this.seed + HOLLOWS.indexOf(this.K) * 7));
    return cape;
  }
  upload(row) {
    const g = this.rig,
      s = this.k;
    for (let i = 0; i < 22; i++) setBoneK(row, i, g.R[i], g.P[i], this.rest[i], s);
    for (let i = 22; i < HB.N; i++) setBoneK(row, i, g.R[i], g.P[i], this.rest[i], i >= HB.MW2 && i <= HB.TNG ? s * this.mouth.size : s);
  }
  extras(P, dt) {
    const g = this.rig,
      gy = this.pos[1];
    this.mouth.open = this.show === undefined ? this.mood : this.show;
    this.mouth.pose(dt);
    for (const d of this.loose) d.step(g, g.b[d.i], this.k, dt);
    this.line.step(dt, G.time, gy);
    this.sword.m = m4trs(g.swordP, g.swordQ, this.k);
    if (this.lamp) this.swingLamp(dt, gy);
    for (const c of this.cloths) {
      if (this.freshCloth !== c) c.reset();
      this.freshCloth = c;
      c.step(dt, G.time, gy);
      c.upload();
    }
  }
  swingLamp(dt, gy) {
    const g = this.rig,
      h = g.lampP,
      L = 0.25 * this.k;
    if (!this.tip || vdist(this.tip, h) > 1) {
      this.tip = [h[0], h[1] - L, h[2]];
      this.tipO = this.tip.slice();
    }
    const N = 2,
      dd = min(dt, 0.04) / N;
    for (let i = 0; i < N; i++) {
      const v = vmul(vsub(this.tip, this.tipO), exp(-2.2 * dd));
      this.tipO = this.tip;
      this.tip = vadd(this.tip, v);
      this.tip[1] -= 9.8 * dd * dd;
      this.tip = vmad(h, vnorm(vsub(this.tip, h)), L);
      if (this.tip[1] < gy + 0.07) this.tip[1] = gy + 0.07;
    }
    const dn = vnorm(vsub(h, this.tip));
    this.lamp.m = m4trs(h, qmul(qfromTo([0, 1, 0], dn), qaxis(0, 1, 0, g.yaw + 0.4)), this.k);
    this.flame = vmad(h, dn, -0.178 * this.k);
  }
}
Bestiary.add('hollow', {
  name: 'Hollow Fathomer',
  cls: Hollow,
  packs: ['foe_hollow'],
  cost: 4,
  regions: {} /* until he can fight */,
  tags: ['elite', 'duel'],
  nacre: 180,
});
