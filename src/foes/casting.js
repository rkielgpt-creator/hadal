// ───────────────────────── what Tamsin casts when she is short of hands ─────────────────────────
// Half a man. The metal ran out at the waist, and she had no time to wait for more. He comes out of the clay red hot, drags himself after whoever is there
// on the hands he was given, and has about twenty seconds. Then he is a statue, and not a good one: anything that rings breaks him.
//   hot    soft. A blade goes into him, and he burns whatever he leans on
//   cool   slower, and slower, from the fingers inward
//   cold   he does not move again. One blow, her hammer, or the note of the bell
// Mould is the clay. It belongs to whoever pours into it (tamsin.js)
const CST = new Dials({
  y: 1, // how high the waist is off the floor
  z: 1, // and how far forward
  pitch: [1, 'deg'], // 0 upright, as he was poured; 90 on his face
  roll: [1, 'deg'],
  arch: [1, 'deg'], // the spine: + curled, - bent back
  side: [2, 'deg'], // bent to his right, turned to his left
  neck: [1, 'deg'],
  head: [3, 'deg'],
  L: 3, // the hands in body space, when they are not on the floor
  R: 3,
  kL: 1, // 1: it is not
  kR: 1,
  wL: [3, 'deg'], // and how the free hand hangs from the arm: nod, turn, tilt
  wR: [3, 'deg'],
  el: [2, 'deg'], // how high the elbows stand: 0 out to the side, 90 over his back
  grip: 2, // fingers: 0 as they were cast, 1 shut, -1 flat
});
const CST_ALL = {
  y: 0.075, z: -0.36, pitch: 65, roll: 0, arch: -16, side: [0, 0], neck: -30, head: [-32, 0, 0], L: [0.42, 0.3, 0.42], R: [-0.42, 0.3, 0.42], kL: 0, kR: 0, wL: [0, 0, 0], wR: [0, 0, 0], el: [34, 34], grip: [0, 0],
};
const CST_ON = CST.pose(CST_ALL),
  CST_MOVES = {},
  // as he hangs in the clay
  CST_CAST = { y: 0.42, z: 0, pitch: 0, roll: 0, arch: 0, side: [0, 0], neck: 0, head: [0, 0, 0], L: [0.405, 0.465, 0.0], R: [-0.405, 0.465, 0.0], kL: 1, kR: 1, el: [0, 0], grip: [0, 0], wL: [0, 0, 0], wR: [0, 0, 0] };
{
  const all = CST_ALL,
    K = (n, d, keys, o) => (CST_MOVES[n] = CST.clip(n, d, CST_ON, keys, o));
  // the clay falls away. For a moment he does not know that he is to do anything
  K('emerge', 3.0, [
    [0, CST_CAST],
    [0.42, CST_CAST],
    [0.6, { ...CST_CAST, arch: 7, neck: 8, head: [10, 0, 0], y: 0.4 }],
    [0.86, { ...CST_CAST, arch: -10, neck: -10, head: [-20, 0, 8], y: 0.42, L: [0.5, 0.56, 0.1], R: [-0.46, 0.5, 0.04], el: [20, 10] }],
    [1.12, { ...CST_CAST, pitch: 16, arch: -8, neck: -12, head: [-14, 0, 12], y: 0.4, z: -0.03, L: [0.5, 0.72, 0.4], R: [-0.48, 0.6, 0.3], el: [30, 20], wL: [-40, 0, 0], wR: [-40, 0, 0], grip: [-0.6, 0] }],
    [1.42, { ...CST_CAST, pitch: 48, arch: -14, neck: -20, head: [-24, 0, 0], y: 0.26, z: -0.14, L: [0.38, 0.2, 0.62], R: [-0.4, 0.22, 0.6], el: [30, 30], wL: [-62, 0, 0], wR: [-62, 0, 0], grip: [-1, -1] }],
    [1.56, { y: 0.1, z: -0.3, pitch: 72, arch: 4, side: [4, 0], neck: 8, head: [14, 0, -10], L: [0.4, 0.05, 0.44], R: [-0.42, 0.05, 0.42], kL: 0, kR: 0, el: [58, 58], grip: [-0.6, -0.4] }],
    [1.8, { y: 0.06, z: -0.36, pitch: 77, arch: 8, side: [-3, 0], neck: 14, head: [16, 0, 8], el: [66, 60] }],
    [2.2, { y: 0.07, z: -0.36, pitch: 68, arch: -12, side: [0, 0], neck: -10, head: [-10, 14, 0], el: [40, 40] }],
    [2.55, { ...all, neck: -34, head: [-38, -8, 0] }],
    [3.0, all],
  ], { root: [[0, 0], [1.1, 0.04], [1.6, 0.52], [3.0, 0.6]] });
  K('hit', 0.6, [
    [0, all],
    [0.09, { y: 0.05, pitch: 72, arch: 10, side: [12, 16], neck: 4, head: [6, -20, 14], el: [56, 50] }],
    [0.3, { y: 0.06, pitch: 68, arch: -6, side: [-6, -6], neck: -22, head: [-20, 6, -8] }],
    [0.6, all],
  ]);
  // the good hand, all the way across
  K('rake', 1.5, [
    [0, all],
    [0.3, { roll: 10, pitch: 60, arch: -20, side: [-10, 26], head: [-30, -18, 0], kL: 1, L: [0.58, 0.44, 0.16], wL: [-20, 0, 0], el: [40, 50], grip: [-0.5, 0] }],
    [0.52, { roll: 15, pitch: 57, arch: -24, side: [-14, 34], head: [-30, -26, 0], kL: 1, L: [0.62, 0.62, 0.02], wL: [-34, 0, 0], el: [48, 56], grip: [-0.8, 0] }],
    [0.63, { roll: 4, pitch: 62, arch: -14, side: [0, 0], head: [-32, 0, 0], kL: 1, L: [0.48, 0.36, 0.72], wL: [-24, 0, 0], grip: [-0.6, 0] }],
    [0.72, { roll: -8, pitch: 66, arch: -10, side: [10, -24], head: [-32, 16, 0], kL: 1, L: [0.05, 0.24, 0.82], wL: [-10, 0, 0], grip: [0.2, 0] }],
    [0.84, { roll: -14, pitch: 68, side: [16, -38], head: [-30, 26, 0], kL: 1, L: [-0.26, 0.2, 0.6], wL: [0, 0, 0], grip: [0.6, 0] }],
    [1.08, { roll: -6, pitch: 67, side: [8, -18], head: [-30, 12, 0], kL: 1, L: [0.14, 0.16, 0.58], grip: [0, 0] }],
    [1.26, { ...all, kL: 0, L: [0.36, 0.08, 0.5] }],
    [1.5, all],
  ], { root: [[0, 0], [0.5, -0.06], [0.74, 0.5], [1.0, 0.52]], reach: 0.95, stop: 0.2, hit: [[0.58, 0.8]], dmg: 12, uses: 'armL', peak: 0.52,
    use: { near: 0, far: 1.35, arc: 1.0, w: 1, cost: 14, cool: 2.4, tags: ['opener', 'answer', 'punish'] }, next: { slap: 0.6 }, link: 1.1 });
  // and the other one, which never got as far as fingers, from as high as it will go
  K('slap', 1.6, [
    [0, all],
    [0.34, { roll: -10, pitch: 56, arch: -26, side: [10, -20], neck: -34, head: [-24, 14, 0], kR: 1, R: [-0.46, 0.6, 0.2], el: [52, 60], wR: [-10, 0, 0] }],
    [0.62, { roll: -14, pitch: 50, arch: -32, side: [14, -28], neck: -34, head: [-14, 20, 0], kR: 1, R: [-0.36, 1.02, 0.12], el: [54, 80], wR: [-30, 0, 0] }],
    [0.71, { roll: -6, pitch: 56, arch: -20, side: [6, -8], head: [-26, 8, 0], kR: 1, R: [-0.26, 0.92, 0.56], wR: [-10, 0, 0] }],
    [0.79, { roll: 6, pitch: 70, arch: 0, side: [-6, 14], head: [-34, -6, 0], kR: 1, R: [-0.17, 0.08, 0.86], wR: [10, 0, 0], y: 0.06 }],
    [1.0, { roll: 6, pitch: 71, arch: 2, side: [-6, 14], head: [-32, -6, 0], kR: 1, R: [-0.18, 0.06, 0.82], wR: [10, 0, 0] }],
    [1.25, { ...all, kR: 0.3, R: [-0.36, 0.1, 0.52] }],
    [1.6, all],
  ], { root: [[0, 0], [0.6, -0.08], [0.8, 0.42]], reach: 0.95, stop: 0.2, hit: [[0.7, 0.86]], dmg: 14, kind: 'heavy', uses: 'armR', slam: 0.79, peak: 0.62,
    use: { near: 0, far: 1.25, arc: 0.7, w: 0.8, cost: 18, cool: 4, tags: ['opener', 'punish'] }, next: { rake: 0.5 }, link: 1.15 });
  // he has no legs to jump with. He does it with his arms
  K('throw', 2.4, [
    [0, all],
    [0.3, { y: 0.05, z: -0.46, pitch: 76, arch: 10, neck: -20, head: [-30, 0, 0], el: [74, 74] }],
    [0.62, { y: 0.04, z: -0.52, pitch: 79, arch: 14, neck: -22, head: [-34, 0, 0], el: [80, 80] }],
    [0.8, { y: 0.2, z: -0.26, pitch: 48, arch: -30, neck: -26, head: [-20, 0, 0], el: [20, 20] }],
    [0.92, { y: 0.42, z: -0.1, pitch: 46, arch: -34, neck: -20, head: [-14, 0, 0], kL: 1, kR: 1, L: [0.46, 0.92, 0.42], R: [-0.44, 0.9, 0.4], wL: [-40, 0, 0], wR: [-30, 0, 0], el: [20, 20], grip: [-0.8, 0] }],
    [1.08, { y: 0.3, z: 0.0, pitch: 70, arch: -12, neck: -24, head: [-24, 0, 0], kL: 1, kR: 1, L: [0.3, 0.5, 0.78], R: [-0.28, 0.48, 0.76], grip: [0.3, 0.3] }],
    [1.2, { y: 0.04, z: -0.16, pitch: 86, arch: 6, neck: -14, head: [-10, 0, 10], kL: 1, kR: 1, L: [0.34, 0.06, 0.62], R: [-0.32, 0.06, 0.6], el: [40, 40], grip: [0.7, 0.5] }],
    [1.55, { y: 0.04, z: -0.22, pitch: 84, arch: 8, neck: 4, head: [8, 0, 12], kL: 0.5, kR: 0.5, el: [56, 56] }],
    [2.0, { y: 0.07, z: -0.34, pitch: 70, arch: -10, neck: -20, head: [-20, 0, 0], kL: 0, kR: 0, el: [44, 44], grip: [0, 0] }],
    [2.4, all],
  ], { root: [[0, 0], [0.6, -0.12], [0.8, 0.12], [1.18, 1.5]], reach: 0.55, stop: -0.1, most: 1.5, hit: [[0.94, 1.22]], dmg: 18, kind: 'heavy', slam: 1.19, peak: 0.62,
    use: { near: 1.0, far: 2.9, arc: 0.45, w: 1.2, cost: 26, cool: 6, tags: ['chase', 'opener', 'punish'] } });
  K('open', 2.4, [
    [0, all],
    [0.12, { y: 0.12, pitch: 40, arch: -34, side: [-10, -14], neck: -20, head: [-26, 10, 16], kL: 1, L: [0.6, 0.6, 0.0], el: [40, 40] }],
    [0.42, { y: 0.05, pitch: 74, roll: 16, arch: 6, side: [-10, 0], neck: 14, head: [16, 6, 14], kL: 0, el: [66, 70] }],
    [1.4, { y: 0.05, pitch: 72, roll: 12, arch: 2, side: [-8, 4], neck: 10, head: [8, -6, 10], el: [60, 66] }],
    [2.4, all],
  ], { lands: [[0.45, 0.8, 'castingKnock', 0.6]] });
  K('spit', 1.6, [
    [0, { ...all, y: 0.05, pitch: 72, neck: 6, head: [0, 0, 0] }],
    [0.26, { y: 0.04, pitch: 80, arch: -20, neck: -34, head: [-30, 0, 12], el: [70, 70], grip: [1, 0] }],
    [1.05, { y: 0.04, pitch: 78, arch: -14, neck: -24, head: [-18, 0, -8], el: [66, 66], grip: [0.8, 0] }],
    [1.6, { y: 0.05, pitch: 74, neck: 4, head: [4, 0, 0] }],
  ]);
}
const CST_LIFE = 19, // seconds from the clay to stillness
  CST_HOMES = [[0.37, 0.4], [-0.37, 0.36]],
  // which way the fingers point and the palm looks, as he was modelled
  CST_HAND = [[[0.226, -0.963, 0.151], [-0.222, 0.1, 0.97]], [[-0.217, -0.962, 0.168], [-0.223, -0.119, -0.967]]].map(([f, p]) => {
    const a = vnorm(f),
      b = vnorm(vsub(p, vmul(a, vdot(a, p))));
    return { q: qconj(qbasis(a, b, vcross(a, b))), hinge: vnorm(vcross(a, b)) };
  }),
  // the seventeen pieces, in the order they were broken: half of what each measures
  CST_SIZE = [[0.05, 0.08, 0.09], [0.05, 0.08, 0.09], [0.12, 0.09, 0.06], [0.09, 0.07, 0.07], [0.1, 0.11, 0.11], [0.1, 0.12, 0.1], [0.08, 0.12, 0.1], [0.08, 0.12, 0.1], [0.13, 0.13, 0.1], [0.07, 0.1, 0.08], [0.06, 0.09, 0.06], [0.05, 0.12, 0.05], [0.05, 0.12, 0.05], [0.08, 0.1, 0.08], [0.06, 0.09, 0.06], [0.06, 0.12, 0.05], [0.06, 0.15, 0.06]];

// Pieces of something, each on a bone of its own: they fall, turn over, strike the floor and come to rest there, and whoever walks through them moves them
// L: [{ i: its bone, rest: its middle as it was modelled, s: half its width, height and depth, p, q, v, w }]. hit(b, at, hard): one has struck the floor
class Rubble {
  constructor(row, L, hit) {
    this.row = row;
    this.L = L;
    this.hit = hit;
    for (const b of L) {
      b.on = b.rang = 0;
      b.m = b.s[0] * b.s[1] * b.s[2] * 900;
    }
  }
  step(dt, who = []) {
    for (const b of this.L) {
      if (dt > 0)
        for (const o of who) {
          const dx = b.p[0] - o.pos[0],
            dz = b.p[2] - o.pos[2],
            d = hypot(dx, dz),
            m = o.r * 0.7 + min(b.s[0], b.s[2]);
          if (d > m || d < 1e-3 || b.p[1] > o.pos[1] + 0.7) continue;
          b.on = 0;
          b.v[0] += (dx / d) * 9 * dt;
          b.v[2] += (dz / d) * 9 * dt;
          b.w[0] += (dz / d) * 14 * dt;
          b.w[2] -= (dx / d) * 14 * dt;
        }
      if (b.on > 12) continue;
      if (dt > 0) this.fall(b, dt);
      R.setBone(this.row, b.i, b.q, b.p, b.rest);
    }
  }
  fall(b, dt) {
    b.v[1] -= 9.8 * dt;
    for (let c = 0; c < 3; c++) b.p[c] += b.v[c] * dt;
    const l = vlen(b.w);
    if (l > 1e-3) b.q = qnorm(qmul(qaxis(b.w[0] / l, b.w[1] / l, b.w[2] / l, l * dt), b.q));
    // the lowest of its six ends, against the floor
    let low = 9,
      at = null;
    for (let c = 0; c < 3; c++) {
      const e = [0, 0, 0];
      e[c] = b.s[c];
      const r = qrot(b.q, e),
        k = r[1] > 0 ? -1 : 1,
        q = [b.p[0] + r[0] * k, b.p[1] + r[1] * k, b.p[2] + r[2] * k],
        y = q[1] - World.height(q[0], q[2]);
      if (y < low) {
        low = y;
        at = q;
      }
    }
    if (low < 0) {
      b.p[1] -= low;
      const r = vsub(at, b.p),
        u = vadd(b.v, vcross(b.w, r));
      if (u[1] < 0) {
        const hard = -u[1],
          j = hard * (hard > 1 ? 1.4 : 1) * 0.55,
          big = max(b.s[0], b.s[1], b.s[2]);
        b.v[1] += j;
        b.v[0] *= 0.82;
        b.v[2] *= 0.82;
        b.w = vmul(vadd(b.w, vmul(vcross(r, [-u[0] * 0.25, j, -u[2] * 0.25]), 0.55 / (big * big))), 0.72);
        if (hard > 1.1) {
          b.rang++;
          if (this.hit) this.hit(b, at, hard);
        }
      }
      b.on = vlen(b.v) < 0.3 && vlen(b.w) < 1.2 ? b.on + 1 : 0;
    }
    // a wall
    const [x, z] = World.collide(b.p[0], b.p[2], 0.08, -99, 999);
    if (abs(x - b.p[0]) + abs(z - b.p[2]) > 1e-4) {
      b.v[0] = (x - b.p[0]) * 6;
      b.v[2] = (z - b.p[2]) * 6;
      b.p[0] = x;
      b.p[2] = z;
    }
    // one of them can still put an eye out
    const P = G.player;
    if (b.flies && !P.dead && vlen(b.v) > 4 && dist2(b.p, P.pos) < P.r + 0.22 && b.p[1] < P.pos[1] + 1.7) {
      b.flies = 0;
      if (P.takeHit({ dmg: 8, kind: 'light', foe: null, parry: false, from: vsub(b.p, b.v) }) === 'hit') b.v = vmul(b.v, -0.2);
    }
  }
}

class Casting extends Beast {
  constructor(assets, row, o) {
    super(assets, row, {
      kind: 'casting',
      hp: 62,
      stanceMax: 40,
      mass: 0.95,
      flinch: 12,
      r: 0.4,
      ripR: 1.3,
      coup: { by: 'ripoD', far: 1.05 },
      stagger: 2.4,
      speed: { walk: 0.8, run: 1.2, side: 0.5, back: 0.4, accel: 3.4, turn: 2.0 },
      mind: { near: 0.7, ring: 1.4, leash: 99, eyes: { range: 30, wide: 3.2 }, temper: { bold: 1, patient: 0, cunning: 0, fear: 0, tempo: 1 } },
      ...o,
      mesh: 'casting',
      bones: 'castingRig',
      dials: CST,
      stance: CST_ON,
      moves: CST_MOVES,
      loose: { y: [20, 0.6], z: [22, 0.8], pitch: [18, 0.62], roll: [18, 0.6], arch: [18, 0.5], side: [17, 0.5], neck: [17, 0.45], head: [18, 0.4], L: [24, 0.6], R: [20, 0.55], kL: [40, 1], kR: [40, 1], wL: [20, 0.5], wR: [18, 0.5], el: [16, 0.7], grip: [22, 0.8] },
      feet: { homes: CST_HOMES, phase: [0, 0.5], stride: s => 0.34 + 0.4 * s, duty: [0.6, 0.56], run: [3, 5], lift: [0.1, 0.12], reach: 0.2, twist: 0.6, quick: 0.34, max: 0.62, toe: 0.22, span: 0.3 },
    });
    this.stance = 0; // see tamsin.js
    this.act.rim = 0.2;
    this.heat = 1;
    this.last = CST_LIFE * rnd(0.92, 1.12);
    this.wreck = { mesh: assets.castingBits, skin: 1, row, em: 0, rim: 0.2, hide: true, numb: 1 };
    if (typeof Wounds !== 'undefined') this.wounds = { ...Wounds.defs.casting, where: { at: () => (this.heat > 0.42 ? 'dough' : 'bronze') } };
    this.rig17 = assets.castingBitsRig;
    this.acts = [this.act, this.wreck];
    this.lies = 7;
    this.moan = rnd(0.5, 2);
    this.stand();
  }
  // out of the clay
  born() {
    this.wake(true);
    this.mind.cool = 0.4;
    this.voice('emerge');
  }
  get metal() {
    return 'bell';
  }
  core() {
    return this.sk.attach(3, [0, 0.5, 0]);
  }
  vital() {
    return this.sk.attach(3, [0, 0.45, -0.06]);
  }
  lockP() {
    return this.sk.attach(4, [0, 0.72, -0.05]);
  }
  headP() {
    return this.sk.attach(5, [0, 1.1, 0]);
  }
  caps() {
    const K = this.sk,
      P = K.P;
    return [
      [P[1], K.attach(3, [0, 0.6, -0.01]), 0.17, 'body'],
      [K.attach(5, [0, 0.9, 0.02]), K.attach(5, [0, 1.0, 0]), 0.1, 'head'],
      [P[7], P[8], 0.07, 'arm'],
      [P[8], P[9], 0.055, 'arm'],
      [P[12], P[13], 0.075, 'arm'],
      [P[13], P[14], 0.06, 'arm'],
    ];
  }
  weapon(m) {
    const K = this.sk;
    if (m.name === 'throw') return [K.attach(3, [0, 0.4, 0.05]), K.attach(5, [0, 0.98, 0.05]), 0.24];
    return m.uses === 'armR' ? [K.P[13], K.attach(15, [-0.44, -0.16, 0.03]), 0.11] : [K.P[8], K.attach(10, [0.44, -0.14, 0.05]), 0.1];
  }
  voice(what, m, o) {
    const at = { p: this.pos, r: rnd(0.94, 1.06) * (0.8 + 0.2 * this.heat), ...o };
    if (what === 'wind') Snd.play('castingWind', at);
    else if (what === 'attack') Snd.play('castingAtk', at);
    else if (what === 'hurt' || what === 'stab' || what === 'open') Snd.play('castingHurt', at);
    else if (what === 'emerge') Snd.play('castingBorn', at);
  }
  // where a hand has been it stays bright for a while, in the shape of the hand
  step(i, f, k) {
    const h = this.heat;
    Snd.play('castingHand', { p: f.p, v: 0.35 + 0.3 * k, r: (i ? 0.92 : 1.05) * (1.15 - 0.2 * h) });
    if (h > 0.3) Stains.pool(f.p[0] + sin(f.yaw) * 0.07, f.p[2] + cos(f.yaw) * 0.07, 0.07 + 0.035 * h, 'bell', 0.35);
    if (h > 0.2) FX.embers(vadd(f.p, [0, 0.04, 0]), 2 + ((4 * h) | 0), 0.8);
  }
  calm(dt) {
    this.want.x = this.want.z = 0;
    this.want.turn = 0;
  }
  // there is nothing in him that could wait for a better moment
  fight(dt) {
    super.fight(dt);
    if (this.state !== 'fight' || G.player.dead || G.cut) return;
    const w = this.want,
      a = yawOf(this.pos, G.player.pos),
      off = abs(wrapA(a - this.yaw)),
      v = this.dist() < 0.35 ? 0 : (this.dist() > 2.4 ? this.speed.run : this.speed.walk) * (1 - 0.8 * smooth(0.5, 1.5, off));
    w.x = sin(this.yaw) * v;
    w.z = cos(this.yaw) * v;
    w.yaw = a;
    w.turn = 1;
  }
  over(P, dt) {
    const m = this.clip;
    if (this.state === 'slung') {
      // on the chain, or thrown from it: by the chest, and the arms go where they like
      const o = this.slung,
        s = sin(this.sway.t * 19),
        c = cos(this.sway.t * 14),
        set = (k, ...v) => v.forEach((x, i) => (P[CST.at(k, i)] = x));
      set('y', max(0.1, (o ? o.p[1] - this.pos[1] : 0.6) - 0.1));
      set('z', -0.2);
      set('pitch', o && o.held ? 1.5 : 1.1);
      set('roll', 0.5 * s);
      set('arch', -0.3 + 0.2 * c);
      set('neck', 0.2 * c);
      set('head', 0.2 * s, 0.3 * c, 0.2 * s);
      set('kL', 1);
      set('kR', 1);
      set('L', 0.5 + 0.1 * c, 0.6 + 0.25 * s, 0.2 + 0.2 * c);
      set('R', -0.52, 0.6 - 0.25 * c, 0.2 - 0.2 * s);
      return;
    }
    if (this.state !== 'attack' || !m) return;
    if (m.slam)
      this.at(m.slam, 'slam', () => {
        const big = m.name === 'throw',
          q = big ? this.sk.attach(3, [0, 0.5, 0.1]) : this.sk.attach(15, [-0.45, -0.18, 0.03]),
          g = [q[0], World.height(q[0], q[2]), q[2]];
        Impact.land(g, big ? 1.7 : 1, { snd: big ? 'castingFall' : 'thudIron' });
        FX.sparks(vadd(g, [0, 0.06, 0]), big ? 26 : 12, [0, 1, 0], [3, 1.3, 0.35], big ? 5 : 3.6);
        if (this.heat > 0.3)
          for (let i = 0; i < (big ? 4 : 2); i++) Spill.burst(vadd(g, [rnd(-0.2, 0.2), 0.08, rnd(-0.2, 0.2)]), vnorm([rnd(-1, 1), 0.9, rnd(-1, 1)]), { blood: 'bell', amount: 0.5 * this.heat, speed: big ? 3 : 2.2, wide: 0.6 });
        if (big && this.heat > 0.35) Scald.pour(g[0], g[2], 0.34, { foe: this, dmg: 5, time: 1.8 });
        if (!big && !this.hitOn.p && this.blast(g, 0.42, { dmg: 9, kind: 'light' }) === 'hit') this.hitOn.p = 1;
      });
  }
  onLanded(m) {
    if (this.heat < 0.25) return;
    const p = G.player.core ? G.player.core() : vadd(G.player.pos, [0, 1, 0]);
    FX.embers(p, 16, 1.6, [2.2, 0.7, 0.14]);
    Snd.play('sizzle', { p, v: 0.7 * this.heat, r: 1.15 });
  }
  // water takes all the heat out of him at once, and he stops as he is
  onSoak(what, k) {
    if (what !== 'water' || k < 0.35 || this.cold || this.dead || !(this.heat > 0) || this.state === 'emerge') return;
    const p = this.core();
    for (let i = 0; i < 12 * FX.q; i++) Soak.steam(vadd(p, [fxr(-0.2, 0.2), fxr(-0.5, 0.5), fxr(-0.2, 0.2)]), fxr(0.7, 1.3));
    Snd.play('sizzle', { p, v: 1, r: 0.8 });
    this.heat = 0;
    Bus.emit('quenched', { foe: this });
  }
  hurt(d, poise, h) {
    if (this.cold) {
      if (!this.dead) this.die(h);
      return 'metal';
    }
    if (this.state === 'emerge' && this.ct < 1.2) d *= 0.5;
    const r = super.hurt(d, poise, h),
      k = this.heat;
    if (!h.p) return r;
    // it opens like dough while he is hot, and what is in him runs. Later on it rings
    if (k > 0.45) Spill.burst(h.p, vnorm(vadd(vmul(h.dir, -0.6), [0, 0.7, 0])), { blood: 'bell', amount: (h.heavy ? 1.1 : 0.6) * k, speed: 3, wide: 0.6 });
    FX.sparks(h.p, (h.heavy ? 22 : 12) * (1.3 - 0.6 * k), vmul(h.dir, -1), [3.2, 1.6, 0.5], 5);
    if (k < 0.4) Debris.throwChips(h.p, vmul(h.dir, -0.6), 'bronze', h.heavy ? 6 : 3);
    this.heat = max(0.02, this.heat - 0.02); // every one lets some of it out
    return k < 0.4 && r === 'flesh' ? 'metal' : r;
  }
  onSling(o) {
    this.slung = o;
    if (!o) return;
    this.pos[0] = o.p[0];
    this.pos[2] = o.p[2];
    this.yaw = this.want.yaw = atan2(-o.out[0], -o.out[2]);
    this.flung = o.v;
    this.w = 0;
    this.st = 0;
  }
  // ───── the end of him
  // still. He keeps the pose he was in
  harden() {
    this.cold = true;
    this.still = true; // nobody need watch him any more
    this.heat = 0;
    this.hp = min(this.hp, 1);
    this.struck = true;
    this.clip = null;
    this.set('cold');
    if (G.player.lock === this) G.unlock();
    if (G.token === this) G.token = null;
    Troupe.struck(this);
    Snd.play('castingSet', { p: this.pos });
    FX.dust(this.core(), 3, 0.3);
  }
  // h.own: it was she who did it
  die(h) {
    if (this.dead) return;
    const quiet = this.cold || (h && h.own);
    this.smash(h || {});
    if (!quiet) return super.die(h);
    // a statue, or her own doing. Nobody has killed anybody
    if (G.player.lock === this) G.unlock();
    if (G.token === this) G.token = null;
    this.dead = true;
    this.deadT = 0;
    this.set('die');
    if (this.spot) this.spot.dead = true;
  }
  // the note of a bell goes through him
  ring() {
    if (this.dead) return;
    if (this.cold) this.die({ p: this.core(), dir: [0, 0.4, 0], heavy: true, rung: true });
    else if (this.heat < 0.8 && this.state !== 'emerge' && this.state !== 'slung') this.breakOpen(2.2);
  }
  // broken where he stands. o: { p, dir, heavy }, `far` how hard, if it was more than a sword, `to` whom the pieces are for, `rung` it was a note that did it
  smash(o) {
    const K = this.sk,
      p = o.p || this.core(),
      d = o.dir || [0, 0.3, 0],
      f = o.far || (o.heavy ? 1.5 : 1),
      hot = this.heat,
      gone = this.flung || [0, 0, 0];
    this.act.hide = true;
    this.wreck.hide = false;
    this.bits = this.rig17.map(([x, y, z, b], i) => {
      const at = K.attach(b, [x, y, z]),
        r = vsub(at, p),
        l = vlen(r),
        out = l > 0.02 ? vmul(r, 1 / l) : [0, 1, 0],
        near = exp(-l * 1.7),
        v = [0, 1, 2].map(c => d[c] * (0.8 + 3.4 * near) * f + out[c] * rnd(0.5, 1.5) * f + rnd(-0.5, 0.5) + gone[c] * 0.4);
      v[1] += rnd(0.7, 2.1) * f;
      return { i, rest: [x, y, z], s: CST_SIZE[i], p: at, q: K.R[b].slice(), v, w: vadd(vmul(vcross(out, d), 5 * near * f), [rnd(-6, 6), rnd(-6, 6), rnd(-6, 6)]) };
    });
    // somebody meant them for him: some of them get there
    if (o.to)
      for (const b of this.bits)
        if (random() < 0.4) {
          const t = clamp(dist2(b.p, o.to) / rnd(8, 12), 0.25, 0.9),
            e = [rnd(-0.35, 0.35), rnd(0.3, 1.5), rnd(-0.35, 0.35)];
          b.v = [0, 1, 2].map(c => (o.to[c] + e[c] - b.p[c]) / t + (c === 1 ? 4.9 * t : 0));
          b.flies = 1;
        }
    if (o.rung) for (const b of this.bits) b.flies = random() < 0.5 ? 1 : 0;
    this.rubble = new Rubble(this.row, this.bits, (b, at, hard) => {
      if (b.rang < 2 || random() < 0.4) Snd.play('castingBit', { p: at, v: min(1, hard * 0.16) * (0.5 + b.m), r: clamp(1.5 - b.m * 0.7, 0.75, 1.5) });
      FX.sparks(at, 4, [0, 1, 0], [3, 1.5, 0.45], 2.6);
      if (this.heat > 0.3) Stains.pool(at[0], at[2], 0.06, 'bell', 0.3);
    });
    this.rubble.step(0);
    // the sound of it is a bell that has been dropped
    Snd.play(hot > 0.4 ? 'castingBurst' : 'castingShatter', { p });
    FX.sparks(p, 30, vmul(d, 0.6), [3.2, 1.8, 0.6], 6);
    for (let i = 0; i < 4; i++) Debris.throwChips(pick(this.bits).p, vadd(vmul(d, 0.5), [0, 0.5, 0]), 'bronze', 5);
    if (hot > 0.15) {
      for (let i = 0; i < 5; i++) Spill.burst(this.bits[4 + i].p, vnorm([rnd(-1, 1), 0.7, rnd(-1, 1)]), { blood: 'bell', amount: 0.9 * hot, speed: 3.4, wide: 0.7 });
      FX.embers(p, 30 * hot, 2.2);
      Scald.pour(this.pos[0], this.pos[2], 0.42 * hot, { metal: 'bell', dmg: 5, time: 2 });
      G.light(p, [4 * hot, 1.3 * hot, 0.25 * hot], 7, 0.4);
    }
    FX.dust(p, 8, 0.9);
    G.shake(0.12 * f);
  }
  dying(dt) {
    this.deadT += dt;
    this.heat = max(0, this.heat - dt * 0.16);
    this.rubble.step(dt);
    this.disv = smooth(this.lies, this.lies + 2.4, this.deadT);
    if (this.disv > 0.02 && this.disv < 0.9 && random() < dt * 30) FX.dust(pick(this.bits).p, 1, 0.2);
    if (this.deadT > this.lies + 2.5) this.gone = true;
  }
  // ───── each frame
  update(dt) {
    if (this.bits) {
      this.tickCommon(dt);
      this.dying(dt);
      this.finish(dt);
      return;
    }
    if (this.cold) {
      this.tickCommon(dt);
      this.finish(dt);
      return;
    }
    // it gets into his joints
    super.update(dt * lerp(0.2, 1, smooth(0, 0.4, this.heat)));
    if (this.bits) return;
    if (this.state !== 'spit' && this.state !== 'slung') this.heat = max(0, this.heat - dt / this.last);
    if (this.heat <= 0 && this.state !== 'slung' && this.state !== 'spit') return this.harden();
    this.moan -= dt;
    if (this.moan < 0 && this.state === 'fight') {
      this.moan = rnd(2.5, 5);
      Snd.play('castingIdle', { p: this.pos, v: 0.7, r: 0.75 + 0.3 * this.heat });
    }
  }
  standing(B, dt) {
    const S = this.sway,
      at = (k, i = 0) => CST.at(k, i),
      v = hypot(this.v[0], this.v[1]);
    B[at('arch')] += 0.05 * S.b;
    B[at('head', 1)] += 0.09 * S.n(4, 0.5);
    B[at('head', 2)] += 0.13 * S.n(5, 0.4);
    B[at('roll')] += 0.03 * S.n(6, 0.4);
    if (v > 0.12 && this.steps) {
      // hand over hand. The shoulder goes with the arm that reaches, the waist drags after it the other way
      const k = sat(v / 0.7),
        a = (this.steps.ph - 0.96) * TAU, // 0 with the left hand furthest out
        c = cos(a),
        s = sin(a);
      B[at('side')] += 0.24 * k * c;
      B[at('side', 1)] -= 0.42 * k * c;
      B[at('roll')] -= 0.2 * k * cos(a + 0.7);
      B[at('head', 1)] += 0.3 * k * c;
      B[at('head', 2)] += 0.12 * k * s;
      B[at('pitch')] += 0.05 * k * cos(2 * a + 0.6);
      B[at('arch')] -= 0.07 * k * cos(2 * a);
      B[at('z')] += 0.05 * k * sin(2 * a + 0.4);
      B[at('y')] += 0.014 * k * sin(2 * a);
      B[at('el')] += 0.3 * k * max(0, -s);
      B[at('el', 1)] += 0.3 * k * max(0, s);
    }
  }
  shape(P, dt) {
    const K = this.sk,
      p = (k, i = 0) => P[CST.at(k, i)],
      F = this.steps.f,
      s = sin(this.yaw),
      c = cos(this.yaw),
      yq = qaxis(0, 1, 0, this.yaw);
    // the floor under his hands and under his waist need not be the same floor
    const back = World.height(this.pos[0] - s * 0.4, this.pos[2] - c * 0.4),
      up = this.state === 'slung' ? 0 : clamp((back - this.pos[1]) * 1.1, -0.3, 0.3) * smooth(0.2, 0.9, p('pitch'));
    K.root(this.pos.slice(), yq);
    K.T[1] = [0, p('y') + up * 0.9, p('z')];
    K.L[1] = qmul(qaxis(0, 0, 1, p('roll') - this.lean[0]), qaxis(1, 0, 0, p('pitch') + up * 0.9));
    const ar = p('arch'),
      sb = p('side'),
      tw = p('side', 1);
    K.L[2] = qmul(qaxis(0, 0, 1, sb * 0.5), qmul(qaxis(0, 1, 0, tw * 0.4), qaxis(1, 0, 0, ar * 0.45)));
    K.L[3] = qmul(qaxis(0, 0, 1, sb * 0.5), qmul(qaxis(0, 1, 0, tw * 0.6), qaxis(1, 0, 0, ar * 0.55)));
    // the eye that is only a hole is the one that looks
    let to = 0,
      nod = 0;
    if (this.roused && !this.dead && /fight|attack|hit/.test(this.state)) {
      const e = G.player.core ? G.player.core() : vadd(G.player.pos, [0, 1.1, 0]),
        h = K.P[5];
      to = clamp(wrapA(yawOf(h, e) - this.yaw), -0.8, 0.8);
      nod = clamp(-atan2(e[1] - h[1], max(0.5, dist2(h, e))), -0.6, 0.2) * 0.7;
    }
    this.lookY = damp(this.lookY || 0, to, 4, dt);
    this.lookN = damp(this.lookN || 0, nod, 4, dt);
    K.L[4] = qmul(qaxis(0, 0, 1, -this.lookY * 0.35), qaxis(1, 0, 0, p('neck') + this.lookN * 0.4));
    K.L[5] = qmul(qeuler(p('head') + this.lookN * 0.6, p('head', 1), 0), qaxis(0, 0, 1, p('head', 2) - this.lookY * 0.5));
    K.fk(1, 6);
    for (let i = 0; i < 2; i++) {
      const sd = i ? -1 : 1,
        b = i ? 11 : 6,
        f = F[i],
        free = clamp(p(i ? 'kR' : 'kL')),
        k = i ? 'R' : 'L',
        H = CST_HAND[i];
      // flat on the floor, fingers forward; it rolls up off the heel of the hand, and droops while it is carried
      const lift = f.on ? 0 : sin(PI * min(1, f.u)),
        nodF = max(0, f.pit) * 0.6 + 0.75 * lift,
        fy = f.yaw + sd * 0.12,
        fw = [sin(fy) * cos(nodF), -sin(nodF), cos(fy) * cos(nodF)],
        pl = [-sin(fy) * sin(nodF), -cos(nodF), -cos(fy) * sin(nodF)],
        flat = qmul(qbasis(fw, pl, vcross(fw, pl)), H.q);
      let W = [f.p[0], f.p[1] + 0.045 + (f.up || 0) + 0.07 * sin(min(1.2, nodF)), f.p[2]];
      if (free > 0.002) {
        let x = p(k),
          y = p(k, 1),
          z = p(k, 2);
        if (this.state === 'attack' && this.aim.k > 0) {
          const e = this.aim.yaw * this.aim.k * 0.7;
          [x, z] = [cos(e) * x + sin(e) * z, cos(e) * z - sin(e) * x];
          y += max(0, this.aim.up) * this.aim.k * 0.5;
        }
        const q = [this.pos[0] + c * x + s * z, this.pos[1] + y, this.pos[2] - s * x + c * z];
        q[1] = max(q[1], World.height(q[0], q[2]) + 0.045);
        W = vlerp(W, q, free);
      }
      // the collarbone goes some of the way with it
      const sh = K.attach(3, K.b[b + 1]),
        far = qrot(qconj(K.R[3]), vsub(W, sh)),
        go = clamp(far[2] * 0.5, -0.3, 0.35),
        lf = clamp(far[1] * 0.35 + 0.12, -0.12, 0.3);
      K.L[b] = qmul(qaxis(0, 1, 0, -sd * go), qaxis(0, 0, 1, sd * lf));
      K.fk(b, b + 1);
      K.L[b + 1] = Q();
      K.fk(b + 1, b + 2);
      const e = p('el', i),
        pole = [sd * cos(e) * 0.95, sin(e) + 0.15, -0.45];
      K.limb(b + 1, b + 2, b + 3, W, [c * pole[0] + s * pole[2], pole[1], -s * pole[0] + c * pole[2]]);
      const w = i ? 'wR' : 'wL',
        loose = qmul(K.R[b + 2], qeuler(p(w), p(w, 1), p(w, 2)));
      K.R[b + 3] = free > 0.002 ? qslerp(flat, loose, free) : flat;
      // the fingers
      const g = p('grip', i),
        press = (1 - free) * (f.on ? 1 : 1 - lift),
        cu = lerp(g > 0 ? g * 0.9 : g * 0.6, -0.42, press) + 0.25 * lift * (1 - free);
      K.L[b + 4] = qaxis(H.hinge[0], H.hinge[1], H.hinge[2], i ? cu * 0.5 : cu);
      K.fk(b + 4, b + 5);
    }
  }
  glow(dt) {
    const h = this.heat,
      m = this.clip,
      hot = this.state === 'attack' && m && m.dmg && this.ct < m.hit[0][0] ? 0.5 * smooth(0.1, 0.9, this.ct / this.peak) * h : 0,
      beat = 0.94 + 0.06 * sin(G.time * 5 + this.seed),
      // straw, orange, cherry, and out
      W = [1.8, 1.75, 0.85],
      O = [1.95, 0.9, 0.27],
      C = [1.6, 0.28, 0.045],
      k = h > 0.6 ? (h - 0.6) / 0.4 : h / 0.6,
      A = h > 0.6 ? O : C,
      B = h > 0.6 ? W : O;
    const em = (3.7 * pow(h, 1.35) + 2.6 * smooth(0.86, 1, h) + 1.6 * hot) * beat,
      emc = [0, 1, 2].map(i => lerp(A[i], B[i], k * k));
    for (const a of this.acts) {
      a.em = em + (this.burnV || 0) * 14 * h;
      a.emc = emc;
      a.flash = this.act.flash;
      a.dis = this.act.dis;
    }
    for (const w of this.hides || []) if (!(w.ember > 0)) w.ember = -0.96 * smooth(0.65, 0, h);
    if (this.bits) return;
    const q = this.core();
    if (h > 0.1) FX.glows.push({ p: q, s: 0.55, c: [0.34 * h, 0.1 * h, 0.018 * h] });
    // the air over him shakes, and what was in the clay burns off
    if (random() < dt * 14 * h * FX.q) FX.embers(vadd(q, [rnd(-0.25, 0.25), 0.1, rnd(-0.25, 0.25)]), 1, 0.7);
    // the cup he was filled by goes on burning, like a wick
    const top = this.sk.attach(5, [0.026, 1.2, -0.056]),
      wind = [this.v[0] * 0.35, 0, this.v[1] * 0.35];
    for (let i = dt * 34 * smooth(0.12, 0.7, h) * FX.q; i > 0; i--) if (random() < i) FX.lick(vadd(top, [rnd(-0.022, 0.022), rnd(-0.02, 0.02), rnd(-0.022, 0.022)]), [wind[0] + rnd(-0.12, 0.12), rnd(0.5, 1.3), wind[2] + rnd(-0.12, 0.12)], rnd(0.05, 0.12) * (0.6 + 0.6 * h), rnd(0.16, 0.36), { g: 1.6, st: 0.12 });
    // and so does whatever of the clay is still on him, for as long as he is new
    for (let i = dt * 60 * smooth(0.72, 1, h) * FX.q; i > 0; i--)
      if (random() < i) {
        const b = pick([1, 2, 3, 3, 7, 8, 12, 13]);
        FX.lick(vadd(this.sk.P[b], [rnd(-0.1, 0.1), rnd(0, 0.1), rnd(-0.1, 0.1)]), [rnd(-0.1, 0.1), rnd(0.5, 1.2), rnd(-0.1, 0.1)], rnd(0.05, 0.13), rnd(0.14, 0.3), { g: 1.8, st: 0.14 });
      }
    if (random() < dt * (h > 0.15 ? 3.5 : 0.8) * FX.q) FX.add({ p: vadd(q, [rnd(-0.15, 0.15), 0.12, rnd(-0.15, 0.15)]), v: [rnd(-0.08, 0.08), rnd(0.3, 0.6), rnd(-0.08, 0.08)], t: 1, s: 0.06, s1: rnd(0.3, 0.5), c: [0.045, 0.026, 0.018], a: 0.3, l: rnd(1.1, 2), d: 0.4, fi: 0.25 });
  }
  lights(L) {
    const k = this.heat * (1 - (this.disv || 0));
    if (k > 0.12 && L.length < 7) L.push({ p: vadd(this.bits ? this.bits[4].p : this.core(), [0, 0.3, 0]), c: [2.7 * k, 0.86 * k, 0.17 * k], r: 3.6, v: 0.3 });
  }
}

// ───────────────────────── the clay ─────────────────────────
// Two halves on a ring of bricks, bound with iron. It stands in everybody's way, and it can be broken: by her, by him, and by what falls on it.
// Full, it glows down the seam; then the wedges go, and it falls open and breaks on the floor
const MLD_WAIT = 2.1, // seconds from the last drop to the first crack
  MLD_HIGH = 1.7, // where the cup is
  MLD_PIN = 0.54, // each half turns on the floor this far out
  MLD_DOWN = -60; // where bones go that are not to be seen
class Mould {
  // node: the room it stands in
  constructor(assets, p, yaw, node) {
    this.p = [p[0], World.height(p[0], p[2]), p[2]];
    this.yaw = yaw;
    this.node = node;
    this.row = R.takeRow();
    this.rig = assets.mouldShards;
    const act = mesh => ({ mesh, skin: 1, row: max(0, this.row), em: 0, emc: [1.9, 0.7, 0.2], rim: 0.24, hide: this.row < 0, numb: 1 });
    this.act = act(assets.tamMould);
    this.bits = act(assets.tamShards);
    this.acts = [this.act, this.bits];
    this.whole();
  }
  whole() {
    this.set('empty');
    this.heat = 0;
    this.fill = 0; // how much of him is in it
    this.hp = 4; // blows it will stand
    this.jolt = 0;
    this.a = [0, 0]; // how far each half has fallen
    this.w = [0, 0];
    this.broke = [false, false];
    this.rubble = [];
    this.old = 0; // seconds since the first of it broke
    this.act.dis = this.bits.dis = null;
    this.act.hide = this.row < 0;
    this.bits.hide = true;
    if (this.row >= 0) for (let i = 0; i < this.rig.length; i++) R.setBone(this.row, 3 + i, Q(), [this.p[0], MLD_DOWN, this.p[2]], [0, 0, 0]);
    this.lay();
    this.block(true);
  }
  free() {
    this.block(false);
    if (this.row >= 0) R.freeRow(this.row);
    this.row = -1;
    this.act.hide = this.bits.hide = true;
  }
  set(s) {
    this.state = s;
    this.t = 0;
  }
  get ready() {
    return this.state === 'empty' && this.row >= 0;
  }
  get stands() {
    return (this.state === 'empty' || this.state === 'full') && this.row >= 0;
  }
  cup() {
    return [this.p[0], this.p[1] + MLD_HIGH, this.p[2]];
  }
  // among the pillars of the room it is in, for as long as it is one
  block(on) {
    const L = World.live && World.live.get(this.node),
      S = L ? L.r.solids : World.solids,
      s = this.solid || (this.solid = Object.assign([this.p[0], this.p[2], 0.5, this.p[1] + 1.64, 'stone'], { hit: h => this.struck(h) })),
      i = S.indexOf(s);
    if (on === i >= 0) return;
    if (on) S.push(s);
    else S.splice(i, 1);
    if (L) World.solidsAt = null; // to be gathered again
  }
  // some of it has gone in
  take(k) {
    this.fill = min(1, this.fill + k);
    if (this.fill >= 1 && this.state === 'empty') this.set('full');
  }
  // h: { p, v, big } the hero's edge, or something thrown
  struck(h) {
    if (!this.stands) return;
    const p = h.p || this.cup(),
      d = h.v ? vnorm([h.v[0], 0, h.v[2]]) : vnorm(vsub(this.p, G.player.pos));
    this.hp -= h.big ? 2 : 1;
    this.jolt = h.big ? 1 : 0.6;
    this.jd = d;
    if (this.fill > 0.3) {
      Spill.burst(p, vnorm(vadd(vmul(d, -0.8), [0, 0.4, 0])), { blood: 'bell', amount: h.big ? 1.6 : 0.9, speed: 3, wide: 0.7 });
      FX.embers(p, 14, 1.8);
    }
    if (this.hp <= 0) this.crush(d, p, 1.2);
  }
  lay() {
    if (this.row < 0) return;
    const j = this.jolt > 0.01 ? 0.045 * this.jolt * sin(this.t * 46) : 0,
      d = this.jd || [0, 0, 1],
      y = qmul(j ? qaxis(d[2], 0, -d[0], j) : Q(), qaxis(0, 1, 0, this.yaw));
    R.setBone(this.row, 0, qaxis(0, 1, 0, this.yaw), this.p, [0, 0, 0]);
    for (let i = 0; i < 2; i++) {
      const [q, at, pin] = this.leaf(i, y);
      R.setBone(this.row, 1 + i, q, this.broke[i] ? [at[0], MLD_DOWN, at[2]] : at, pin);
    }
  }
  // how half i is turned, and where the pin it turns on is
  leaf(i, y = qaxis(0, 1, 0, this.yaw)) {
    const s = i ? -1 : 1,
      pin = [s * MLD_PIN, 0.05, 0];
    return [qmul(y, qaxis(0, 0, 1, -s * this.a[i])), vadd(this.p, qrot(y, pin)), pin];
  }
  // half i goes to pieces. kick(at): how fast each of them sets off
  shatter(i, kick) {
    if (this.broke[i]) return;
    this.broke[i] = true;
    this.bits.hide = this.row < 0;
    const [q, pin, rest] = this.leaf(i),
      L = [];
    this.rig.forEach(([x, y, z, half, sx, sy, sz, iron], k) => {
      if (half !== i + 1) return;
      const at = vadd(pin, qrot(q, vsub([x, y, z], rest)));
      L.push({ i: 3 + k, rest: [x, y, z], s: [sx * 0.86, sy * 0.86, sz * 0.86], iron, p: at, q: q.slice(), v: vmul(kick(at), iron ? 1.25 : 1), w: [rnd(-3, 3), rnd(-3, 3), rnd(-3, 3)] });
    });
    const r = new Rubble(this.row, L, (b, at, hard) => {
      if (b.rang > 3) return;
      Snd.play(b.iron ? 'thudIron' : 'castingClod', { p: at, v: min(0.8, hard * 0.14), r: rnd(0.85, 1.15) * (b.iron ? 1.5 : 1) });
      if (b.iron) FX.sparks(at, 5, [0, 1, 0], [3, 1.4, 0.4], 3);
      else {
        FX.dust(at, 2, 0.35);
        if (hard > 2 && random() < 0.6) Debris.throwChips(at, [0, 1, 0], 'stone', 2);
      }
    });
    r.step(0);
    this.rubble.push(r);
    this.lay();
  }
  // out: what to do when he is to come out. who: those who may walk through what is left
  step(dt, out, who) {
    if (this.row < 0) return;
    const S = this.state;
    this.t += dt;
    if ((this.look = (this.look || 0) - dt) < 0) {
      // the room may have been put away and fetched again
      this.look = 1;
      this.block(this.stands);
    }
    const to = S === 'empty' ? this.fill * 0.75 : 1;
    this.heat = this.stands ? damp(this.heat, to, 2.4, dt) : max(0, this.heat - dt / 9);
    const em = 8 * pow(this.heat, 1.5) * (0.94 + 0.06 * sin(G.time * 7 + this.p[0])),
      emc = [1.9, 0.35 + 0.42 * this.heat, 0.05 + 0.18 * this.heat];
    for (const a of this.acts) {
      a.em = em;
      a.emc = emc;
    }
    if (this.jolt > 0.01) {
      this.jolt = damp(this.jolt, 0, 7, dt);
      if (this.stands) this.lay();
    }
    if (S === 'full') this.ripen(dt, out);
    else if (S === 'open') this.fall(dt);
    if (this.rubble.length) {
      for (const r of this.rubble) r.step(dt, who);
      this.old += dt;
      const k = smooth(9, 12, this.old);
      this.bits.dis = k > 0 ? [k, 1.3, 0, 0] : null;
      if (k >= 1) {
        this.rubble.length = 0;
        this.bits.hide = true;
      }
      const h = this.heat;
      if (h > 0.2)
        for (const r of this.rubble)
          for (const b of r.L) if (!b.iron && random() < dt * 1.6 * h * FX.q) FX.lick(vadd(b.p, [rnd(-0.1, 0.1), 0.08, rnd(-0.1, 0.1)]), [rnd(-0.1, 0.1), rnd(0.4, 0.9), rnd(-0.1, 0.1)], rnd(0.1, 0.24), rnd(0.2, 0.42));
    }
    // what it stood on goes on glowing for a while
    if (!this.stands && this.heat > 0.05) FX.glows.push({ p: vadd(this.p, [0, 0.1, 0]), s: 0.6, c: [0.34 * this.heat, 0.1 * this.heat, 0.018 * this.heat] });
  }
  ripen(dt, out) {
    const k = this.t / MLD_WAIT,
      c = this.cup(),
      y = qaxis(0, 1, 0, this.yaw);
    FX.glows.push({ p: c, s: 0.3 + 0.1 * k, c: [0.9, 0.3, 0.055] });
    if (random() < dt * (6 + 26 * k) * FX.q) {
      const h = rnd(0.1, 1.6);
      FX.lick(vadd(this.p, qrot(y, [0, h, pick([-1, 1]) * (0.33 - 0.09 * h)])), [rnd(-0.1, 0.1), rnd(0.3, 1), rnd(-0.1, 0.1)], rnd(0.12, 0.26), rnd(0.2, 0.4));
    }
    if (random() < dt * 9 * FX.q) FX.lick(vadd(c, [rnd(-0.05, 0.05), 0, rnd(-0.05, 0.05)]), [rnd(-0.1, 0.1), rnd(0.5, 1.2), rnd(-0.1, 0.1)], rnd(0.14, 0.26), rnd(0.2, 0.4));
    // somebody knocks, from inside
    for (const [t, v] of [[0.5, 0.6], [0.72, 1]])
      if (k > t && (this.knock || 0) < t) {
        this.knock = t;
        Snd.play('castingKnock', { p: c, v });
        Debris.throwChips(vadd(this.p, [0, 1, 0]), [0, 0.4, 0], 'stone', 5);
        this.jolt = v;
        this.jd = dirY(this.yaw + PI / 2);
        G.shake(0.05);
      }
    if (this.t < MLD_WAIT) return;
    this.knock = 0;
    this.jolt = 0;
    this.set('open');
    this.block(false);
    this.w = [rnd(0.7, 1), rnd(0.55, 0.85)];
    for (const h of [0.28, 0.7, 1.03])
      for (const z of [0.36, -0.36]) {
        const q = vadd(this.p, qrot(y, [0, h, z]));
        FX.sparks(q, 5, qrot(y, [0, 0.4, z * 2]), [3, 1.4, 0.4], 4);
        Debris.throwChips(q, qrot(y, [0, 0.3, z * 3]), 'iron', 2);
      }
    FX.dust(vadd(this.p, [0, 0.8, 0]), 10, 0.9);
    Snd.play('castingSplit', { p: c });
    if (out) out(this);
  }
  // each half goes over like a door that has come off its hinges, and does not survive it
  fall(dt) {
    for (let i = 0; i < 2; i++) {
      if (this.broke[i]) continue;
      this.w[i] += (2.2 + 6.4 * sin(this.a[i])) * dt;
      this.a[i] += this.w[i] * dt;
      if (this.a[i] < 1.5) continue;
      this.a[i] = 1.5;
      const s = i ? -1 : 1,
        o = qrot(qaxis(0, 1, 0, this.yaw), [s, 0, 0]),
        q = vmad(this.p, o, 1.25);
      this.shatter(i, at => vadd(vmul(o, rnd(0.2, 1.3)), [rnd(-0.6, 0.6), rnd(0.5, 1.9), rnd(-0.6, 0.6)]));
      Impact.land(q, 2, { snd: 'thudStone', r: 0.5 });
      Debris.throwChips(vadd(q, [0, 0.2, 0]), [0, 1, 0], 'stone', 7);
      FX.dust(q, 7, 1.1);
      if (this.heat > 0.5) FX.embers(vadd(q, [0, 0.3, 0]), 16, 1.8);
    }
    this.lay();
  }
  // clay again. dir: which way it was struck, at p, and how hard
  crush(dir = [0, 0, 1], p = this.p, k = 1.6) {
    if (this.row < 0 || (this.broke[0] && this.broke[1])) return;
    const full = this.stands && this.fill > 0.6;
    this.jolt = 0;
    this.set('gone');
    this.block(false);
    const c = vadd(this.p, [0, 0.7, 0]);
    for (let i = 0; i < 2; i++)
      this.shatter(i, at => {
        const r = vsub(at, c),
          l = vlen(r) || 1,
          near = exp(-vdist(at, p) * 1.2);
        return [0, 1, 2].map(a => dir[a] * (0.7 + 2.6 * near) * k + (r[a] / l) * rnd(0.6, 1.6) * k + (a === 1 ? rnd(0.4, 1.8) * k : rnd(-0.4, 0.4)));
      });
    Debris.throwChips(c, vadd(vmul(dir, 0.6), [0, 0.7, 0]), 'stone', 16);
    FX.dust(c, 14, 1.4);
    Snd.play('slam', { p: this.p, r: 1.25, v: 0.8 });
    Snd.play('castingSplit', { p: this.p, r: 1.1 });
    if (this.heat > 0.3) FX.embers(c, 24 * this.heat, 2.2);
    if (full) {
      // he was still in it
      Scald.pour(this.p[0], this.p[2], 0.9, { metal: 'bell', dmg: 7, time: 3.4 });
      for (let i = 0; i < 7; i++) Spill.burst(vadd(c, [rnd(-0.2, 0.2), rnd(-0.5, 0.4), rnd(-0.2, 0.2)]), vnorm([rnd(-1, 1) + dir[0], 0.7, rnd(-1, 1) + dir[2]]), { blood: 'bell', amount: 1.5, speed: 3.6, wide: 0.6 });
      G.light(c, [5, 1.6, 0.3], 8, 0.5);
    }
  }
}

if (typeof Wounds !== 'undefined') {
  // metal that has not made up its mind. An edge goes in deep and pulls it up in ridges on both sides
  MATTER.dough = { c: [0.95, 0.34, 0.055], T: 0.006, rag: 0.14, lip: 0.007, rough: 0.35, n: 0.9, tex: 'SLAG', s: 4, soft: 1, hot: 1, sound: 'cutFlesh', old: 'hitFlesh' };
  Wounds.body('casting', {
    blood: 'bell',
    // no skin on him to speak of: the same stuff all the way in, and brighter
    inside: { is: 'slag', fat: [0.2, 0.05, 0.015, 0.006], flesh: [0.3, 0.06, 0.015], deep: [0.6, 0.16, 0.03, 0.02], glow: [2.2, 0.6, 0.07], fibre: 0.55, rough: 0.35, sss: 0.05, coat: 0.3, n: 1.1 },
    tough: 0.6,
    cleave: false,
  });
}
Bestiary.add('casting', {
  name: 'Misrun',
  cls: Casting,
  packs: ['foe_casting'],
  cost: 2,
  tags: ['helper'],
  nacre: 6,
});
