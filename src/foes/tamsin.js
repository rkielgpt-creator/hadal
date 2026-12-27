// ───────────────────────── Tamsin, the Bellfoundress ─────────────────────────
// She cast every bell that holds up the sea, and the greatest of them hangs on her: the chain that leaves the ring on her back runs over a wheel in the
// dark and down to it. What she does, it does the other way up. Go away from the middle of the floor and it rises. Let her jump, and it falls.
//   hammer    the tongue out of a bell that cracked. One, two
//   ladle     full, she pours, throws and casts with it. Empty, she has to go to a runnel and fill it. Broken open with it full, she wears it
//   furnace   it is her belly. When the door is open there is nothing between you and the fire, and nothing between the fire and you
//   half her life gone, the ladle is dry and there is only one place left to get metal from

// her bones, in the order they were sculpted in (tools/baker/models/tamsin/_rig.mjs)
const TB = {};
'root hips drum chest neck head jaw lids claL armL forL twiL hanL claR armR forR twiR hanR thiL shiL fooL thiR shiR fooR thuL finL tipL hammer ladle door apr0 apr1 apr2 skiA0 skiA1 skiB0 skiB1 skiC0 skiC1 skiD0 skiD1 ker0 ker1 ring bells'
  .split(' ')
  .forEach((n, i) => (TB[n] = i));
const TAM_GRIP = [1.02, 1.308, 0.012], // where a bar goes through her left hand; the right is its mirror
  TAM_BALL = 1.42, // from there to the middle of the hammer's ball
  TAM_BOWL = 0.76, // and to the middle of the ladle
  TAM_MOUTH = [0, 1.72, 0.36], // of the furnace
  TAM_TOP = 3.07;

const TAM = new Dials({
  hip: 3, // where the pelvis is against standing straight: left, up, forward
  hipR: [3, 'deg'], // nod, turn, tilt
  back: [3, 'deg'], // everything above it: + bowed, + turned to her left, + tilted
  puff: 1, // the bellows between belly and breast: 1 full, -1 wrung out
  neck: [1, 'deg'],
  head: [3, 'deg'],
  jaw: [1, 'deg'],
  lids: 1, // 1 shut
  R: 3, // where the right hand has hold of the hammer, in the space of the chest as it was modelled
  ham: [3, 'deg'], // which way the hammer points from there: up, round to her left, and turned in the hand
  elR: [1, 'deg'], // which way the elbow points: 0 behind, 90 out, 180 in front
  L: 3, // the left hand
  lad: [3, 'deg'], // the ladle: + nods down, + turned to her left, + tipped out over its right lip
  elL: [1, 'deg'],
  wL: [3, 'deg'], // the left wrist, when there is nothing in the hand: nod, turn, tilt
  fist: 1, // and how far it is shut
  two: 1, // 1: it has hold of the hammer too
  lf: 3, // feet in body space, for moves that place them
  lfR: [2, 'deg'],
  rf: 3,
  rfR: [2, 'deg'],
  door: 1, // 1 open
  heat: 1, // how hard the fire is blown
});
const TAM_ALL = {
  hip: [-0.02, -0.075, -0.02], hipR: [4, -12, 0], back: [9, -8, 0], puff: 0.1, neck: 2, head: [-8, 16, 0], jaw: 0, lids: 0.12,
  R: [-0.86, 1.78, 0.2], ham: [66, -38, 0], elR: 62, L: [0.7, 1.56, 0.4], lad: [0, 14, 0], elL: 36, wL: [0, 0, 0], fist: 1, two: 0,
  lf: [0.27, 0, 0.27], lfR: [10, 0], rf: [-0.29, 0, -0.2], rfR: [-26, 0], door: 0, heat: 0,
};
const TAM_ON = TAM.pose(TAM_ALL),
  // alone she drags the thing behind her and looks at the floor
  TAM_EASE = TAM.pose({ ...TAM_ALL, hip: [0, -0.03, 0], hipR: [2, 0, 0], back: [12, 0, 0], neck: 8, head: [4, 0, 0], lids: 0.3, R: [-0.98, 1.4, -0.1], ham: [-36, -158, 0], elR: 24, L: [0.78, 1.42, 0.3], lad: [0, 10, 0], elL: 22, lf: [0.23, 0, 0.05], rf: [-0.23, 0, -0.05] });
const TAM_MOVES = {};
{
  const all = TAM_ALL,
    K = (n, d, keys, o) => (TAM_MOVES[n] = TAM.clip(n, d, TAM_ON, keys, o));
  K('notice', 2.6, [
    [0, all],
    [2.6, all],
  ]);
  // One!
  K('one', 1.7, [
    [0, all],
    [1.7, all],
  ], { root: [[0, 0], [0.75, 0], [0.95, 0.8]], reach: 2.0, stop: 0.6, hit: [[0.78, 1.0]], dmg: 20, kind: 'heavy', uses: 'armR', peak: 0.7,
    use: { near: 0, far: 2.6, arc: 0.8, w: 1.1, cost: 14, cool: 3, tags: ['opener', 'punish'] } });
}

// ───────── cloth hung from her hips, in panels of two or three bones. It keeps its pleats, comes late, and her knees push it out of the way
class TamPanel {
  constructor(sk, first, n, end, k) {
    this.sk = sk;
    this.first = first;
    this.n = n;
    this.k = k; // how much it holds its own shape
    const b = [];
    for (let i = 0; i < n; i++) b.push(sk.b[first + i].slice(0, 3));
    b.push(end);
    this.rest = b.slice(1).map((p, i) => vsub(p, b[i]));
    this.dir = this.rest.map(vnorm);
    this.len = this.rest.map(vlen);
    this.out = vnorm([b[0][0], 0, b[0][2] + 0.02]);
    this.p = b.map(p => p.slice());
    this.q = b.map(p => p.slice());
    this.fresh = true;
  }
  // legs: [[a, b, r], …] it may not go through
  step(dt, q0, legs, floor) {
    const { p, q, n, sk, len } = this,
      from = sk.par[this.first],
      root = sk.attach(from, sk.b[this.first]),
      out = qrot(q0, this.out);
    if (this.fresh || vdist(root, p[0]) > 2) {
      this.fresh = false;
      p[0] = root;
      for (let i = 0; i < n; i++) p[i + 1] = vadd(p[i], qrot(q0, this.rest[i]));
      for (let i = 0; i <= n; i++) q[i] = p[i].slice();
    }
    const N = 2,
      h = min(dt, 0.033) / N,
      dr = exp(-2.6 * h),
      hold = 1 - exp(-this.k * h);
    for (let s = 0; s < N; s++) {
      p[0] = root;
      for (let i = 1; i <= n; i++) {
        const a = p[i],
          b = q[i],
          x = (a[0] - b[0]) * dr,
          y = (a[1] - b[1]) * dr,
          z = (a[2] - b[2]) * dr;
        q[i] = a.slice();
        const t = vadd(p[i - 1], qrot(q0, this.rest[i - 1]));
        a[0] += x + (t[0] - a[0]) * hold;
        a[1] += y - 9.5 * h * h + (t[1] - a[1]) * hold;
        a[2] += z + (t[2] - a[2]) * hold;
        for (const [A, B, r] of legs) {
          const e = vsub(B, A),
            u = clamp(vdot(vsub(a, A), e) / vdot(e, e)),
            v = vsub(a, vmad(A, e, u)),
            d = vdot(v, out),
            side = vlen(vsub(v, vmul(out, d)));
          if (side < r && d < sqrt(r * r - side * side)) p[i] = vmad(a, out, (sqrt(r * r - side * side) - d) * 0.85);
        }
        if (p[i][1] < floor + 0.03) p[i][1] = floor + 0.03;
        const c = vsub(p[i], p[i - 1]);
        p[i] = vmad(p[i - 1], c, len[i - 1] / (vlen(c) || 1));
      }
    }
    for (let i = 0; i < n; i++) {
      sk.P[this.first + i] = p[i].slice();
      sk.R[this.first + i] = qmul(qfromTo(qrot(q0, this.dir[i]), vnorm(vsub(p[i + 1], p[i]))), q0);
    }
  }
}

// ───────── the great bell, and the chain it hangs by. Everything here follows from where the ring on her back is
const PEAL = { up: 17.9, wheel: 0.62, link: 0.52, n: 50, crown: 4.42, rim: 2.5, tongue: 3.35 };
class Peal {
  constructor(assets, at) {
    this.at = at; // the middle of the floor
    this.row = R.takeRow();
    this.act = { mesh: assets.tamChain, skin: 1, row: this.row, copies: 1, stride: 0, em: 0, rim: 0.05 };
    this.bell = { mesh: assets.tamBell, m: m4(), em: 0, rim: 0.05 };
    this.tongue = { mesh: assets.tamTongue, m: m4(), em: 0, rim: 0.05 };
    this.wheel = { mesh: assets.tamWheel, m: m4(), em: 0, rim: 0.05, noShadow: true };
    this.block = { mesh: assets.tamBlock, m: m4(), em: 0, rim: 0.05, noShadow: true };
    this.acts = [this.act, this.bell, this.tongue, this.wheel, this.block];
    this.pts = Array.from({ length: PEAL.n + 1 }, () => [0, 0, 0]);
    this.yaw = null; // which way the wheel stands
    this.lip = 5; // how far the lip is off the floor
    this.v = 0;
    this.sw = new Springs(4, 1.5, 0.05).tune(2, 4, 1.9, 0.045); // the bell's swing about its crown, two ways, and the tongue's
    this.turn = random() * TAU;
    this.shiver = 0;
    this.t = random() * 9;
  }
  free() {
    R.freeRow(this.row);
  }
  // a: the ring. s: where the chain lies over her shoulder, and k how much it has to
  step(a, s, k, dt) {
    const W = [this.at[0], this.at[1] + PEAL.up, this.at[2]],
      dx = a[0] - W[0],
      dz = a[2] - W[2],
      d = hypot(dx, dz),
      r = PEAL.wheel;
    this.t += dt;
    if (this.yaw === null) this.yaw = atan2(dx, dz);
    this.yaw = dampA(this.yaw, atan2(dx, dz), 5 * sat(d / 1.5), dt);
    const u = dirY(this.yaw),
      flat = q => [(q[0] - W[0]) * u[0] + (q[2] - W[2]) * u[2], q[1] - W[1]],
      // where a chain from q leaves the wheel, as an angle round it
      leave = q => {
        const [x, y] = flat(q),
          l = max(hypot(x, y), r + 0.01);
        return atan2(y, x) + acos(r / l);
      },
      on = f => [W[0] + u[0] * r * cos(f), W[1] + r * sin(f), W[2] + u[2] * r * cos(f)];
    let f = leave(a),
      T = on(f),
      l0 = vdist(a, s);
    const S = vlerp(vmad(a, vnorm(vsub(T, a)), l0), s, k);
    f = leave(S);
    T = on(f);
    l0 = vdist(a, S);
    const l1 = vdist(S, T),
      l2 = r * (PI - f),
      all = PEAL.link * PEAL.n,
      hang = all - l0 - l1 - l2, // what is left of it on the other side
      lip = W[1] - hang - PEAL.crown - this.at[1];
    if (dt > 0) this.v = damp(this.v, (lip - this.lip) / dt, 20, dt);
    this.lip = lip;
    this.run = l0 + l1;
    // the bell
    this.sw.step(dt);
    this.shiver = damp(this.shiver, 0, 2.2, dt);
    this.turn += 0.03 * drift(this.t * 0.06) * dt;
    const top = on(PI),
      x = this.sw.x,
      crown = [top[0] + sin(x[0]) * hang * 0.06, W[1] - hang, top[2] + sin(x[1]) * hang * 0.06],
      q = qmul(qmul(qaxis(0, 0, 1, -x[0]), qaxis(1, 0, 0, x[1])), qaxis(0, 1, 0, this.turn));
    this.crown = crown;
    this.q = q;
    this.p = vsub(crown, qrot(q, [0, PEAL.crown, 0]));
    this.bell.m = m4trs(this.p, q);
    this.tongue.m = m4trs(vadd(this.p, qrot(q, [0, PEAL.tongue, 0])), qmul(qaxis(0, 0, 1, -x[2]), qaxis(1, 0, 0, x[3])));
    const qw = qaxis(0, 1, 0, this.yaw);
    this.wheel.m = m4trs(W, qmul(qw, qaxis(1, 0, 0, -(l0 + l1) / r)));
    this.block.m = m4trs(W, qw);
    // the chain, link by link
    const sag = 0.22 + 0.25 * this.shiver,
      side = [u[2], 0, -u[0]],
      wob = 0.05 + 0.3 * this.shiver,
      at = z => {
        if (z < l0) return vlerp(a, S, z / l0);
        z -= l0;
        if (z < l1) {
          const e = z / l1,
            m = 4 * e * (1 - e),
            w = m * wob * sin(this.t * 9 + e * 9) * (0.3 + this.shiver);
          return vadd(vlerp(S, T, e), [side[0] * w, -m * sag, side[2] * w]);
        }
        z -= l1;
        if (z < l2) return on(f + z / r);
        return vlerp(top, crown, clamp((z - l2) / max(hang, 0.01)));
      };
    for (let i = 0; i <= PEAL.n; i++) this.pts[i] = at(i * PEAL.link);
    for (let i = 0; i < PEAL.n; i++) R.setBone(this.row, i, qfromTo([0, 0, 1], vnorm(vsub(this.pts[i + 1], this.pts[i]))), this.pts[i], [0, 0, i * PEAL.link]);
  }
  // which way the chain pulls at the ring
  pull() {
    return vnorm(vsub(this.pts[1], this.pts[0]));
  }
}

class Tamsin extends Beast {
  constructor(assets, row, o) {
    super(assets, row, {
      kind: 'tamsin',
      hp: 980,
      stanceMax: 150,
      mass: 4.5,
      flinch: 40,
      r: 0.62,
      ripR: 2.1,
      heft: 1,
      tall: 0.42,
      coup: { by: 'ripo', far: 1.5, near: 0.5, eye: 4.2 },
      stagger: 3.6,
      noticeT: 2.6,
      speed: { walk: 1.45, run: 3.4, side: 1.1, back: 1.15, accel: 5, turn: 2.7 },
      mind: { near: 1.8, ring: 3.6, leash: 99, eyes: { range: 14, wide: 2 }, temper: { bold: 0.7, patient: 0.45, cunning: 0.25, fear: 0.05, tempo: 1 } },
      ...o,
      mesh: 'tamsin',
      bones: 'tamsinRig',
      dials: TAM,
      stance: TAM_ON,
      ease: TAM_EASE,
      moves: TAM_MOVES,
      loose: {
        hip: [15, 0.66], hipR: [14, 0.6], back: [13, 0.52], puff: [11, 0.4], neck: [15, 0.5], head: [14, 0.45], jaw: [24, 0.5], lids: [30, 0.8], R: [21, 0.62], ham: [19, 0.55], elR: [16, 0.8], L: [19, 0.6], lad: [16, 0.45], elL: [16, 0.8], wL: [18, 0.5], fist: [22, 0.8],
        two: [18, 1], lf: [60, 1], rf: [60, 1], lfR: [40, 1], rfR: [40, 1], door: [11, 0.32], heat: [9, 0.9],
      },
      feet: { homes: [[0.25, 0.06], [-0.25, -0.06]], phase: [0, 0.5], stride: s => 1.0 + 0.42 * s, duty: [0.66, 0.48], lift: [0.09, 0.17], reach: 0.27, twist: 0.5, quick: 0.36, max: 1.05, toe: 0.2, span: 0.62, run: [2.4, 4.2] },
    });
    this.act.rim = 0.1;
    this.lies = 1e9; // what is left of her stays
    this.ham = { mesh: assets.tamHammer, m: m4(), em: 0, rim: 0.1 };
    this.lad = { mesh: assets.tamLadle, m: m4(), em: 1, rim: 0.1 };
    this.melt = { mesh: assets.tamMelt, m: m4(), em: 1, rim: 0, noShadow: true };
    this.glove = { mesh: assets.tamGlove, skin: 1, row, em: 1, rim: 0.1, hide: true };
    this.full = 1; // metal in the ladle
    this.held = true; // she has the ladle
    this.fly = 0;
    const e = (x, y, z) => [x, y, z];
    this.skirt = [
      new TamPanel(this.sk, TB.skiA0, 2, e(0.37, 0.6, 0.2), 9),
      new TamPanel(this.sk, TB.skiB0, 2, e(-0.37, 0.6, 0.2), 9),
      new TamPanel(this.sk, TB.skiC0, 2, e(0.27, 0.6, -0.36), 9),
      new TamPanel(this.sk, TB.skiD0, 2, e(-0.27, 0.6, -0.36), 9),
      new TamPanel(this.sk, TB.apr0, 3, e(0, 0.45, 0.4), 6),
    ];
    this.tails = new Tail(this.sk, TB.head, this.sk.b[TB.ker0], TB.ker0, 2, 0.3, { r: 0.03, grav: -7, drag: 3, stir: 0.08 });
    const n = World.nodes && World.nodes[o.node],
      c = n && n.x !== undefined ? [n.x, n.z] : [this.home.x, this.home.z];
    this.peal = new Peal(assets, [c[0], World.height(c[0], c[1]), c[1]]);
    this.acts = [this.act, this.ham, this.lad, this.melt, this.glove, ...this.peal.acts];
    this.bellSwing = [0, 0];
    this.stand();
  }
  stand() {
    super.stand();
    for (const p of this.skirt || []) p.fresh = true;
    if (this.tails) this.tails.s.fresh = true;
  }
  dispose() {
    if (this.peal) this.peal.free();
    this.peal = null;
  }
  core() {
    return this.sk.attach(TB.chest, [0, 2.2, 0]);
  }
  vital() {
    return this.sk.attach(TB.drum, [0, 1.72, 0.1]);
  }
  lockP() {
    return this.sk.attach(TB.chest, [0, 2.16, 0.1]);
  }
  headP() {
    return this.sk.attach(TB.head, [0, 3.2, 0]);
  }
  caps() {
    const K = this.sk,
      P = K.P;
    return [
      [K.attach(TB.drum, [0, 1.5, -0.03]), K.attach(TB.chest, [0, 2.3, -0.06]), 0.4, 'body'],
      [K.attach(TB.head, [0, 2.7, 0.04]), K.attach(TB.head, [0, 2.9, 0.03]), 0.16, 'head'],
      [P[TB.armL], P[TB.forL], 0.13, 'arm'],
      [P[TB.forL], P[TB.hanL], 0.1, 'arm'],
      [P[TB.armR], P[TB.forR], 0.13, 'arm'],
      [P[TB.forR], P[TB.hanR], 0.1, 'arm'],
      [P[TB.thiL], P[TB.shiL], 0.17, 'leg'],
      [P[TB.shiL], P[TB.fooL], 0.12, 'leg'],
      [P[TB.thiR], P[TB.shiR], 0.17, 'leg'],
      [P[TB.shiR], P[TB.fooR], 0.12, 'leg'],
    ];
  }
  footing(m) {
    if (!m.feet) return null;
    const p = (k, i) => this.p(k, i);
    return [
      [p('lf', 0), max(0, p('lf', 1)), p('lf', 2), p('lfR', 0), p('lfR', 1)],
      [p('rf', 0), max(0, p('rf', 1)), p('rf', 2), p('rfR', 0), p('rfR', 1)],
    ];
  }
  standing(B, dt) {
    const S = this.sway,
      at = (k, i = 0) => TAM.at(k, i),
      v = hypot(this.v[0], this.v[1]);
    B[at('hip')] += 0.045 * S.side;
    B[at('hip', 1)] += 0.01 * S.b - 0.016 * abs(S.side);
    B[at('hipR', 2)] -= 0.045 * S.side;
    B[at('back', 2)] += 0.05 * S.side;
    B[at('back')] -= 0.035 * S.b * (0.6 + S.deep);
    B[at('puff')] += (S.b - 0.4) * (0.75 + 0.9 * S.deep); // she breathes with it, as the fire does
    B[at('heat')] += 0.3 * S.b * (0.4 + S.deep);
    B[at('head', 1)] += 0.06 * S.n(4, 0.4);
    B[at('head', 2)] += 0.05 * S.n(5, 0.35);
    B[at('ham')] += 0.05 * S.n(6, 0.5);
    B[at('ham', 1)] += 0.05 * S.n(7, 0.45);
    B[at('R', 1)] += 0.02 * S.b;
    B[at('L', 1)] += 0.015 * S.b + 0.015 * S.n(8, 0.5);
    if (v > 0.2 && this.steps) {
      const a = this.steps.ph * TAU,
        k = sat(v / 1.4);
      B[at('hip')] += 0.05 * k * cos(a);
      B[at('hip', 1)] += 0.03 * k * cos(2 * a) - 0.02 * k;
      B[at('hipR', 1)] += 0.13 * k * sin(a);
      B[at('hipR', 2)] += 0.06 * k * cos(a);
      B[at('back', 1)] -= 0.2 * k * sin(a);
      B[at('back')] += 0.05 * k + 0.03 * k * cos(2 * a + 0.6);
      B[at('back', 2)] -= 0.04 * k * cos(a);
      B[at('head')] -= 0.03 * k * cos(2 * a);
      B[at('head', 1)] += 0.07 * k * sin(a);
      B[at('R', 2)] += 0.1 * k * sin(a - 0.3);
      B[at('L', 2)] -= 0.06 * k * sin(a - 0.3);
      B[at('L', 1)] += 0.02 * k * cos(2 * a - 0.6);
    }
  }
  // the hand b is turned so that a bar held in it runs along d, and otherwise as the forearm has it
  grasp(a, G0, d, roll, pole) {
    const K = this.sk,
      f = a + 1,
      h = a + 3,
      sd = a === TB.armL ? 1 : -1,
      g0 = [sd * TAM_GRIP[0], TAM_GRIP[1], TAM_GRIP[2]],
      z = [0, 0, 1],
      f0 = vnorm(vsub(K.b[h], K.b[f])),
      n0 = vnorm(vsub(f0, vmul(z, f0[2]))),
      B0 = qconj(qbasis(z, n0, vcross(z, n0))),
      off = vsub(g0, K.b[h]);
    let q = K.R[h],
      W = vsub(G0, qrot(q, off));
    for (let i = 0; i < 3; i++) {
      K.limb(a, f, h, W, pole);
      const e = vnorm(vsub(K.P[h], K.P[f])),
        l = vdot(e, d);
      let n = vsub(e, vmul(d, l));
      // with the bar in line with the arm the elbow has the last word
      const s = vlen(n);
      if (s < 0.35) n = vadd(n, vmul(vsub(pole, vmul(d, vdot(pole, d))), -(0.35 - s)));
      n = vnorm(n);
      q = qmul(qaxis(d[0], d[1], d[2], roll), qmul(qbasis(d, n, vcross(d, n)), B0));
      W = vsub(G0, qrot(q, off));
    }
    K.limb(a, f, h, W, pole);
    K.R[h] = q;
    return K.attach(h, g0);
  }
  // half of what the wrist turns, the forearm turns
  twist(f) {
    const K = this.sk,
      h = f + 2,
      a = vnorm(vsub(K.b[h], K.b[f])),
      q = qmul(qconj(K.R[f]), K.R[h]),
      t = 2 * atan2(q[0] * a[0] + q[1] * a[1] + q[2] * a[2], q[3]);
    K.R[f + 1] = qmul(K.R[f], qaxis(a[0], a[1], a[2], wrapA(t) * 0.5));
    K.P[f + 1] = K.attach(f, K.b[f + 1]);
  }
  shape(P, dt) {
    const K = this.sk,
      p = (k, i = 0) => P[TAM.at(k, i)],
      F = this.steps.f,
      ground = (x, z) => World.height(x, z),
      y0 = lerp(this.pos[1], (F[0].p[1] + F[1].p[1]) / 2, 0.8),
      qy = qaxis(0, 1, 0, this.yaw),
      way = v => qrot(qy, v);
    K.root([this.pos[0], y0 + this.fly, this.pos[2]], qy);
    const lx = this.lean[0],
      lz = this.lean[1],
      b0 = p('back'),
      b1 = p('back', 1),
      b2 = p('back', 2);
    K.T[TB.hips] = [p('hip'), p('hip', 1), p('hip', 2)];
    K.L[TB.hips] = qmul(qeuler(p('hipR') + lz * 0.6, p('hipR', 1), 0), qaxis(0, 0, 1, p('hipR', 2) - lx * 0.6));
    K.L[TB.drum] = qmul(qaxis(0, 1, 0, b1 * 0.32), qmul(qaxis(0, 0, 1, b2 * 0.4), qaxis(1, 0, 0, b0 * 0.36)));
    K.L[TB.chest] = qmul(qaxis(0, 1, 0, b1 * 0.68), qmul(qaxis(0, 0, 1, b2 * 0.6), qaxis(1, 0, 0, b0 * 0.64)));
    K.T[TB.chest] = [0, 0.045 * p('puff'), 0];
    // she looks at you, as far as her neck allows
    let to = 0,
      nod = 0;
    if (this.roused && !this.dead && this.state !== 'open' && this.state !== 'spit' && !(this.clip && this.clip.blind)) {
      const e = G.player.core ? G.player.core() : vadd(G.player.pos, [0, 1.1, 0]),
        h = K.P[TB.head];
      to = clamp(wrapA(yawOf(h, e) - this.yaw - b1 - p('hipR', 1) - p('head', 1)), -0.9, 0.9);
      nod = clamp(-atan2(e[1] - h[1] - 0.25, max(0.8, dist2(h, e))) - b0 - p('hipR') - p('neck') - p('head'), -0.7, 0.6);
    }
    this.lookY = damp(this.lookY || 0, to, 5, dt);
    this.lookN = damp(this.lookN || 0, nod, 5, dt);
    K.bend(TB.neck, p('neck') + this.lookN * 0.35, this.lookY * 0.4);
    K.L[TB.head] = qmul(qeuler(p('head') + this.lookN * 0.65, p('head', 1) + this.lookY * 0.6, 0), qaxis(0, 0, 1, p('head', 2)));
    K.bend(TB.jaw, p('jaw'));
    this.wink = (this.wink === undefined ? 2 : this.wink) - dt;
    if (this.wink < -0.16) this.wink = rnd(1.2, 5);
    K.bend(TB.lids, 1.3 * clamp(max(p('lids'), this.wink < 0 ? sin((-this.wink / 0.16) * PI) : 0)));
    K.fk(TB.hips, TB.claL);
    // arms. First where the hands are wanted, then the shoulders go with them, then the arms
    const cq = K.R[TB.chest],
      ax = this.state === 'attack' ? this.aim.yaw * this.aim.k * 0.75 : 0,
      hand = k => {
        let x = p(k),
          y = p(k, 1),
          z = p(k, 2);
        if (ax) {
          [x, z] = [cos(ax) * x + sin(ax) * z, cos(ax) * z - sin(ax) * x];
          y += this.aim.up * this.aim.k * 0.5;
        }
        return K.attach(TB.chest, [x, y, z]);
      },
      pole = (k, sd) => {
        const e = p(k);
        return qrot(cq, [sin(e) * sd, -0.3, -cos(e)]);
      },
      dir = (el, az) => way([cos(el) * sin(az), sin(el), cos(el) * cos(az)]);
    const GR = hand('R'),
      dR = dir(p('ham'), p('ham', 1) + ax);
    for (const [k, i, sd, g] of [['R', TB.claR, -1, GR], ['L', TB.claL, 1, hand('L')]]) {
      const s = qrot(qconj(cq), vsub(g, K.attach(TB.chest, [sd * 0.5, 2.34, -0.06])));
      this['up' + k] = damp(this['up' + k] || 0, clamp(s[1] * 0.42 + 0.1, -0.08, 0.42), 18, dt);
      this['fo' + k] = damp(this['fo' + k] || 0, clamp(s[2] * 0.3 - 0.06, -0.2, 0.28), 18, dt);
      K.L[i] = qmul(qaxis(0, 1, 0, -sd * this['fo' + k]), qaxis(0, 0, 1, sd * this['up' + k]));
      K.fk(i, i + 2);
    }
    const hp = this.grasp(TB.armR, GR, dR, p('ham', 2), pole('elR', -1)),
      hq = K.R[TB.hanR];
    this.twist(TB.forR);
    this.ham.m = m4trs(hp, hq);
    this.hamP = hp;
    this.hamD = qrot(hq, [0, 0, 1]);
    this.ball = vmad(hp, this.hamD, TAM_BALL);
    // the left: on the ladle, on the shaft below the other hand, or by itself
    const two = clamp(p('two')),
      lq = qmul(qy, qmul(qaxis(0, 1, 0, p('lad', 1) + ax), qmul(qaxis(1, 0, 0, p('lad')), qaxis(0, 0, 1, p('lad', 2)))));
    let GL = hand('L');
    if (two > 0.002) GL = vlerp(GL, vmad(hp, this.hamD, -0.31), two);
    let dL = qrot(lq, [0, 0, 1]);
    if (two > 0.002) dL = vnorm(vlerp(dL, this.hamD, two));
    if (this.held || two > 0.5) {
      this.lp = this.grasp(TB.armL, GL, dL, (1 - two) * p('lad', 2) * 0.35, pole('elL', 1));
    } else {
      const h = TB.hanL,
        off = vsub(TAM_GRIP, K.b[h]);
      let q = K.R[h];
      for (let i = 0; i < 2; i++) {
        K.limb(TB.armL, TB.forL, h, vsub(GL, qrot(q, off)), pole('elL', 1));
        q = qmul(K.R[TB.forL], qeuler(p('wL'), p('wL', 1), p('wL', 2)));
      }
      K.limb(TB.armL, TB.forL, h, vsub(GL, qrot(q, off)), pole('elL', 1));
      K.R[h] = q;
      this.lp = K.attach(h, TAM_GRIP);
    }
    this.twist(TB.forL);
    const fist = max(p('fist'), two);
    K.L[TB.thuL] = qmul(qaxis(0, 0, 1, -0.5 * fist), qaxis(1, 0, 0, 0.35 * fist));
    K.bend(TB.finL, 0, 0, -1.15 * fist);
    K.bend(TB.tipL, 0, 0, -1.05 * fist);
    K.fk(TB.thuL, TB.tipL + 1);
    if (this.held) {
      this.lad.m = m4trs(this.lp, lq);
      const c = vadd(this.lp, qrot(lq, [0, lerp(-0.1, 0.07, this.full), TAM_BOWL]));
      this.bowl = c;
      this.melt.m = m4trs(c, qaxis(0, 1, 0, this.yaw), lerp(0.2, 0.285, this.full));
    }
    // legs
    const s = sin(this.yaw),
      c = cos(this.yaw),
      legs = [];
    for (let i = 0; i < 2; i++) {
      const b = i ? TB.thiR : TB.thiL,
        f = F[i],
        sd = i ? -1 : 1,
        pit = max(0, f.pit),
        toe = 0.24;
      K.L[b] = Q();
      K.fk(b, b + 1);
      const W = [f.p[0] + sin(f.yaw) * toe * (1 - cos(pit)) * 0.6, f.p[1] + this.fly + 0.185 + (f.up || 0) + 0.2 * sin(min(pit, 1.45)), f.p[2] + cos(f.yaw) * toe * (1 - cos(pit)) * 0.6];
      K.limb(b, b + 1, b + 2, W, [s * 0.92 + c * sd * 0.2, 0.2, c * 0.92 - s * sd * 0.2]);
      K.R[b + 2] = qmul(qaxis(0, 1, 0, f.yaw - sd * 0.2), qaxis(1, 0, 0, f.pit));
      legs.push([K.P[b], K.P[b + 1], 0.2], [K.P[b + 1], K.P[b + 2], 0.17]);
    }
    // what swings from her
    const fl = ground(this.pos[0], this.pos[2]);
    K.L[TB.door] = qaxis(0, 1, 0, 2.0 * p('door'));
    K.fk(TB.door, TB.door + 1);
    for (const q of this.skirt) q.step(dt, K.R[TB.hips], legs, fl);
    this.tails.step(dt, G.time, fl);
    this.swings(TB.bells, 'jingle', 0.16, dt, 9);
    K.L[TB.ring] = Q();
    K.fk(TB.ring, TB.ring + 1);
    // the hammer and ladle bones carry nothing; they stay where they are held
    K.P[TB.hammer] = hp;
    K.P[TB.ladle] = this.lp;
    K.R[TB.hammer] = hq;
    K.R[TB.ladle] = lq;
    // and the chain
    const L = this.peal,
      A = K.attach(TB.ring, [0, 2.38, -0.42]),
      mid = qrot(qconj(cq), vsub([L.at[0], L.at[1] + PEAL.up, L.at[2]], A)),
      front = smooth(-0.12, 0.2, mid[2] / vlen(mid));
    L.step(A, K.attach(TB.chest, [-0.3, 2.62, -0.1]), front, dt);
    const pull = qrot(qconj(cq), L.pull());
    K.R[TB.ring] = qmul(cq, qfromTo([0, 1, 0], vnorm(vlerp([0, 1, 0], pull, 0.7))));
  }
  // something small that hangs from a bone and swings
  swings(b, k, len, dt, damp_) {
    const K = this.sk,
      at = K.attach(K.par[b], K.b[b]),
      s = this[k] || (this[k] = { x: 0, z: 0, vx: 0, vz: 0, p: at, w: [0, 0] });
    if (dt > 0) {
      const w = [(at[0] - s.p[0]) / dt, (at[2] - s.p[2]) / dt],
        g = 9.8 / len,
        h = min(dt, 0.033);
      s.vx += (-g * s.x - damp_ * 0.4 * s.vx - clamp((w[0] - s.w[0]) / dt, -60, 60) / len * 0.5) * h;
      s.vz += (-g * s.z - damp_ * 0.4 * s.vz - clamp((w[1] - s.w[1]) / dt, -60, 60) / len * 0.5) * h;
      s.x = clamp(s.x + s.vx * h, -1.2, 1.2);
      s.z = clamp(s.z + s.vz * h, -1.2, 1.2);
      s.w = w;
    }
    s.p = at;
    K.P[b] = at;
    K.R[b] = qmul(qmul(qaxis(0, 0, 1, s.x), qaxis(1, 0, 0, -s.z)), K.R[TB.hips]);
  }
  weapon(m) {
    return [vmad(this.ball, this.hamD, -0.5), vmad(this.ball, this.hamD, 0.3), 0.2];
  }
  glow(dt) {
    super.glow(dt);
    this.heart = damp(this.heart === undefined ? 0.5 : this.heart, clamp(this.p('heat'), -0.3, 2), 8, dt);
    this.act.em = 0.85 + 0.7 * this.heart + 0.05 * sin(G.time * 13) + this.burnV * 20;
    if (!(this.open > 0)) this.act.emc = [1, 1, 1];
    this.lad.hide = this.melt.hide = !this.held;
    this.lad.em = this.melt.em = 0.9 + 0.1 * sin(G.time * 7);
  }
  lights(L) {
    L.push({ p: this.sk.attach(TB.drum, [0, 1.7, 0.62]), c: [2.2, 0.72, 0.15], r: 4.5, v: 0.5 });
  }
}
Bestiary.add('tamsin', { name: 'Tamsin', cls: Tamsin, packs: ['foe_tamsin'], cost: 10, regions: {}, tags: ['keeper'], nacre: 2000 });
