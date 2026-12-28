// ───────────────────────── Saint Ebb in his chains ─────────────────────────
// His body while it is not his own. The chains have it by both wrists, the crown and the two ends of his boat, and the pose says only where they have those.
// He and the boat tip about the heart of him; his chest gives in its straps; hips, legs, elbows and a hand that nobody holds any more hang.
const EBB_FOOT = vnorm([0, -0.35, 0.6]); // from his ankle to his toes, as modelled
const EBB_LIMBS = {
  none: [0, 0, 0, 1],
  arm: [vnorm([0.86, -0.9, 0]), vnorm([-0.86, -0.9, 0])], // which way each arm hangs, as modelled
  foot: qconj(qbasis([1, 0, 0], vcross(EBB_FOOT, [1, 0, 0]), EBB_FOOT)),
  // how each hand is turned back, to be laid out with its fingers along x and its back along y
  hand: EBB.hands.map(({ d, n }) => {
    const x = vnorm(d),
      y = vmul(vnorm(vmad(n, x, -vdot(n, x))), -1);
    return { d: x, q: qconj(qbasis(x, y, vcross(x, y))) };
  }),
  // his arms were modelled dead straight. An elbow points to the back (Skel.limb would take it for a knee)
  elbow(K, a) {
    const b = K.b,
      d1 = vnorm(vsub(b[a + 1], b[a])),
      d2 = vnorm(vsub(b[a + 2], b[a + 1])),
      n = vnorm(vcross([0, 0, -1], d1)),
      m = vnorm(vsub(n, vmul(d2, vdot(n, d2))));
    return {
      l1: vdist(b[a], b[a + 1]),
      l2: vdist(b[a + 1], b[a + 2]),
      qa: qconj(qbasis(d1, n, vcross(d1, n))),
      qb: qconj(qbasis(d2, m, vcross(d2, m))),
    };
  },
  // fingers that lie along F, a level direction, with the back of the hand up
  flat: (i, F) => qmul(qbasis(F, EBB_UP, vcross(F, EBB_UP)), EBB_LIMBS.hand[i].q),
  // curl: the first finger, the others, the thumb: 0 straight, 1 closed. i: 0 the left hand, 1 the right
  fingers(K, i, [first, rest, thumb], t) {
    const o = i ? 38 : 24,
      sd = i ? 1 : -1;
    for (let f = 0; f < 4; f++) {
      const c = f ? rest : first,
        a = sd * (c + (0.05 - 0.04 * c) * drift(t * 0.7 + f * 7 + i * 40) + 0.03 * f * (1 - c));
      K.bend(o + f * 3, 0, 0, a * 1.22);
      K.bend(o + f * 3 + 1, 0, 0, a * 1.5);
      K.bend(o + f * 3 + 2, 0, 0, a * 0.95);
    }
    K.bend(o + 12, 0.5 * thumb, 0, sd * 0.45 * thumb);
    K.bend(o + 13, 0.65 * thumb, 0, sd * 0.35 * thumb);
    K.fk(o, o + 14);
  },
};

class EbbHung {
  // f: the saint. This reads where he is, what he is doing and which chains he still has, and sets his bones
  constructor(f) {
    this.f = f;
    this.heft = new EbbHeft(EBB_HUNG, EBB_H, EBB_LOOSE);
    this.arms = [1, -1].map(
      s =>
        new EbbLimb(
          EBB.arm,
          [
            [0.35 * s, -1, 0.05],
            [0.12 * s, -1, 0.25],
            [0, -1, 0.12],
          ],
          -1,
        ),
    );
    this.legs = [1, -1].map(
      s =>
        new EbbLimb(
          EBB.leg,
          [
            [0.05 * s, -1, 0.1],
            [0, -1, -0.2],
            [0.05 * s, -0.8, 0.62],
          ],
          1,
        ),
    );
    this.sway = [
      { x: 0, v: 0 }, // how far he leans because he is being hauled: to the front, and to his right
      { x: 0, v: 0 },
    ];
    this.sd = random() * 90;
    this.round = 0; // how many times the chains have turned him since they let him go
    this.up = 0; // how far up in the roof he still is, and how fast he comes down from there when nothing lets him down
    this.drop = 0;
    this.face = 0; // how far its two halves stand open
    const K = f.rig;
    for (const a of [7, 11]) K.rigs[a * 1000 + a + 2] = EBB_LIMBS.elbow(K, a);
  }
  d(k, i) {
    return this.heft.d(k, i);
  }
  kick(k, v, i) {
    this.heft.kick(k, v, i);
  }
  play(w) {
    this.heft.blend.switch(w);
  }
  // a blow goes through the whole of him. on: to his front, over: to his left
  jar(on, over, k) {
    this.kick('tip', on * k * 0.35);
    this.kick('tip', -over * k * 0.4, 2);
    this.kick('back', on * k * 0.7);
    this.kick('back', -over * k, 2);
    this.kick('head', -on * k * 1.5);
    this.kick('head', over * k * 1.4, 2);
    this.kick('hip', on * k * 0.8);
    this.kick('hip', over * k * 0.8, 1);
  }
  // nothing that hangs is ever quite still
  idle() {
    const H = this.heft,
      f = this.f,
      t = G.time,
      s = this.sd,
      k = f.state === 'sleep' ? 1.6 : 1;
    H.add('tip', 0, 0.022 * k * drift(t * 0.31 + s));
    H.add('tip', 2, 0.028 * k * drift(t * 0.27 + s + 20));
    H.add('up', 0, 0.05 * drift(t * 0.4 + s + 40));
    H.add('head', 0, 0.06 * drift(t * 0.33 + s + 60));
    H.add('head', 2, 0.09 * drift(t * 0.23 + s + 70));
    // he cannot move, but he can see
    if (f.state === 'walk' || f.state === 'down') H.add('head', 1, clamp(wrapA(yawOf(f.pos, G.player.pos) - f.yaw), -0.7, 0.7) * 0.8);
    H.add('lw', 1, 0.08 * drift(t * 0.36 + s + 11));
    H.add('lw', 2, 0.1 * drift(t * 0.29 + s + 13));
    H.add('rw', 1, 0.05 * drift(t * 0.34 + s + 17));
    H.add('rw', 2, 0.07 * drift(t * 0.25 + s + 19));
    H.add('curl', 0, 0.09 * drift(t * 0.5 + s + 5));
  }
  // how far up in the roof he still is
  above(dt) {
    const f = this.f;
    this.drop = f.state === 'sleep' || f.state === 'down' ? 0 : this.drop + 11 * dt;
    if (f.state === 'sleep') this.up = f.high;
    else if (f.state === 'down') {
      // they let him down in three goes
      const u = sat(f.st / (f.dur - 0.25)) * 3,
        i = floor(u);
      this.up = f.high * (1 - min(1, (i + smooth(0, 0.8, u - i)) / 3));
    } else if (this.up > 0) {
      // and if a chain breaks before that, he falls the rest of the way
      this.up = max(0, this.up - this.drop * dt);
      if (!this.up) this.kick('up', -this.drop * 0.6);
    }
    return this.up;
  }
  // there is a floor
  bottom() {
    const { x, v } = this.heft,
      u = EBB_HUNG.at('up'),
      t = EBB_HUNG.at('tip'),
      by = this.sway[0].x,
      hung = EBB.heart + EBB.air;
    // the further he is tipped over the less of him is under his heart
    const low = 0.95 + 1.15 * max(0, cos(x[t] + by)) - hung;
    if (x[u] < low) {
      x[u] = low;
      if (v[u] < 0) {
        // and it takes most of what he came with
        const k = clamp(1 + v[u] * 0.14, 0.25, 1);
        v[t] *= k;
        v[t + 2] *= k;
        v[u] *= -0.12;
      }
    }
    // the bow of his boat is four metres from it, and a little before him
    const h = hung + x[u] - 0.04;
    if (h + 4.04 * cos(x[t] + by) - 0.88 * sin(x[t] + by) > 0) return;
    const most = acos(clamp(-h / 4.135, -1, 1)) - 0.2145 - by;
    if (x[t] <= most) return;
    x[t] = most;
    if (v[t] > 0) v[t] *= -0.1;
  }
  // twisted up, and unwinding: how far from the way he faces
  twist() {
    const f = this.f,
      m = f.clip;
    if (!m.turn) return 0;
    const c = f.ct,
      T = TAU * m.turns,
      back = 5.2;
    let a = -back * smooth(0.25, m.hit - 0.15, c);
    if (c > m.hit) {
      // it gathers speed, runs, and is spent
      const u = sat((c - m.hit) / m.turn),
        g = u < 0.18 ? (u * u) / 0.36 : u < 0.82 ? u - 0.09 : 0.73 + (u - 0.82) * (1 - (u - 0.82) / 0.36);
      a = min(a + ((T + back) * g) / 0.82, T);
      // a little too far, and back
      const r = c - m.hit - m.turn * 0.96;
      if (r > 0) a += 0.6 * exp(-1.3 * r) * sin(2.6 * r);
    }
    this.round = a / TAU;
    return a;
  }
  pose(dt) {
    const f = this.f,
      K = f.rig,
      P = f.pos,
      H = this.heft,
      t = G.time;
    H.step(f.clip, f.ct, dt, () => this.idle());
    if (dt > 0) this.bottom();
    // a body on a chain leans the way it is being hauled, head first
    const yaw = (f.turned = f.yaw + this.twist()),
      s = sin(yaw),
      c = cos(yaw),
      fl = World.height(P[0], P[2]),
      on = f.acc[0] * s + f.acc[1] * c,
      over = f.acc[0] * c - f.acc[1] * s,
      nod = spring(this.sway[0], clamp(on * 0.034, -0.42, 0.42), 5, 0.3, dt),
      roll = spring(this.sway[1], clamp(-over * 0.034, -0.42, 0.42), 4.4, 0.28, dt),
      q = qmul(qaxis(0, 1, 0, yaw), qeuler(H.d('tip') + nod, H.d('tip', 1), H.d('tip', 2) + roll)),
      heart = [P[0] + s * H.d('fore'), fl + EBB.heart + EBB.air + H.d('up') + this.above(dt), P[2] + c * H.d('fore')];
    K.root(vsub(heart, qrot(q, [0, EBB.heart, 0])), q);
    // his chest is lashed to the boat, and his hips and legs swing under it
    const hn = H.d('hip') - nod * 0.55 - this.sway[0].v * 0.05,
      hr = H.d('hip', 1) - roll * 0.55,
      R3 = qmul(q, qeuler(H.d('back'), H.d('back', 1), H.d('back', 2))),
      R1 = qmul(q, qeuler(hn * 0.6, 0, hr * 0.6)),
      R2 = qslerp(R1, R3, 0.5),
      P3 = vadd(K.P[0], qrot(q, K.b[3]));
    vcopy(K.P[1], vsub(vsub(P3, qrot(R2, K.off[3])), qrot(R1, K.off[2])));
    K.R[1] = R1;
    K.L[2] = qmul(qconj(R1), R2);
    K.L[3] = qmul(qconj(R2), R3);
    const hook = f.cuts < 3 ? 1 : 0;
    K.bend(4, H.d('head') * 0.35 - nod * 0.3 * hook, H.d('head', 1) * 0.4, H.d('head', 2) * 0.35);
    K.bend(5, H.d('head') * 0.65 - nod * 0.3 * hook, H.d('head', 1) * 0.6, H.d('head', 2) * 0.65 - roll * 0.4);
    K.settle(dt);
    K.fk(2, 7);
    K.fk(10, 11);
    const will = f.state === 'turn' ? smooth(2.1, 2.6, f.ct) : 0,
      lead = [clamp((f.hub[0] - P[0]) * 0.3, -0.8, 0.8), clamp((f.hub[1] - P[2]) * 0.3, -0.8, 0.8)];
    for (let i = 0; i < 2; i++) {
      const g = i ? 'rw' : 'lw',
        x = H.d(g),
        z = H.d(g, 2),
        W = [heart[0] + c * x + s * z + lead[0], heart[1] + H.d(g, 1), heart[2] - s * x + c * z + lead[1]];
      if (!i) this.onto(W, fl);
      if (W[1] < fl + 0.2) W[1] = fl + 0.2;
      this.arm(i, dt, W, f.haul[i].gone < 0 ? 1 : 0, will, H.d('flat', i), fl, yaw);
    }
    const kn = sat(H.d('kneel'));
    for (let i = 0; i < 2; i++) this.leg(i, dt, kn, fl, yaw);
    const l = H.d('curl'),
      r = H.d('curl', 1);
    EBB_LIMBS.fingers(K, 0, [l, l, l], t);
    EBB_LIMBS.fingers(K, 1, [r, r, r], t);
    // his boat goes where he goes. With every chain that breaks his face stands open a little further, and there is a light behind it
    const m = EBB_MOVES.turn,
      ajar = f.state !== 'turn' ? 0.07 * f.cuts : f.ct > m.tear ? 0.62 : f.ct > m.wake ? 0.36 : 0.2;
    this.face = damp(this.face, ajar, f.state === 'turn' ? 9 : 5, dt);
    K.bend(22, 0, 0.75 * this.face);
    K.bend(23, 0, -0.75 * this.face);
    K.fk(20, 24);
    vcopy(f.skiff.p, K.P[20]);
    f.skiff.q = K.R[20];
  }
  // the hand comes down on the mark, wherever the rest of him has got to
  onto(W, fl) {
    const f = this.f,
      m = f.clip,
      c = f.ct;
    if (m !== EBB_MOVES.left || (f.state !== 'wind' && f.state !== 'recover')) return;
    const k = smooth(m.hit - 0.26, m.hit - 0.02, c) * (1 - smooth(m.hit + 0.62, m.hit + 0.9, c));
    if (k > 0) vcopy(W, vlerp(W, [f.mark[0] - sin(f.way) * 0.36, fl + 0.2, f.mark[2] - cos(f.way) * 0.36], k));
  }
  // held: 1 while a chain has that wrist, at W. will: how far he takes it there himself
  arm(i, dt, W, held, will, flat, fl, yaw) {
    const f = this.f,
      K = f.rig,
      u = i ? 11 : 7,
      cl = u - 1,
      h = u + 2,
      L = this.arms[i],
      hd = EBB_LIMBS.hand[i],
      aim = vnorm(held || will > 0 ? vsub(W, K.attach(3, K.b[u])) : qrot(K.R[3], [i ? -0.3 : 0.3, -1, 0]));
    // the collarbone goes up after it
    vcopy(K.P[cl], K.attach(3, K.b[cl]));
    K.R[cl] = qmul(qslerp(EBB_LIMBS.none, qfromTo(qrot(K.R[3], EBB_LIMBS.arm[i]), aim), 0.14 + 0.2 * sat(aim[1])), K.R[3]);
    const S = vcopy(K.P[u], K.attach(cl, K.b[u])),
      o = { low: [0.2, 0.18, 0.08], tip: [-0.7, 1.15] };
    let see = 0;
    if (held) {
      o.pin = W;
      if (i) {
        // the weight pulls that hand after it
        o.to = [null, null, vmad(W, vnorm(vsub(f.lead.p[2], W)), EBB.arm[2])];
        o.by = 30;
      }
    }
    L.step(dt, S, qmul(qaxis(0, 1, 0, yaw), qslerp(EBB_LIMBS.none, qmul(qaxis(0, -1, 0, yaw), K.R[3]), 0.35)), fl, held ? 2.5 : 1.6 * (1 - will), o);
    if (will > 0) {
      // by himself he does it as anybody would, with his elbow low, and the hand that he looks at has its fingers up
      const E = this.elbow(S, W, i, yaw);
      see = i ? 0 : smooth(2.2, 2.55, f.ct) * (1 - smooth(3.45, 3.65, f.ct));
      [E, W, vmad(W, vnorm(vadd(vmul(vnorm(vsub(W, E)), 1 - see), [0, see, 0])), EBB.arm[2])].forEach((p, k) => {
        vcopy(L.p[k + 1], vlerp(L.p[k + 1], p, will));
        vcopy(L.w[k + 1], L.p[k + 1]);
      });
      L.pole = vlerp(L.pole, vsub(E, vmul(vadd(S, W), 0.5)), will);
    }
    K.limb(u, u + 1, h, L.p[2].slice(), L.pole);
    const own = K.R[u + 1],
      hang = qmul(qfromTo(qrot(own, hd.d), vnorm(vsub(L.p[3], L.p[2]))), own);
    K.R[h] = hang;
    if (see > 0.01) {
      // and its palm is to his face
      const F = vnorm(vsub(L.p[3], L.p[2])),
        a = vsub(K.P[h], K.P[5]),
        B = vnorm(vmad(a, F, -vdot(a, F)));
      K.R[h] = qslerp(hang, qmul(qbasis(F, B, vcross(F, B)), hd.q), see);
    }
    if (flat > 0.01) {
      const e = vsub(K.P[h], S),
        a = lerp(yaw, atan2(e[0], e[2]), 0.45) + (i ? -0.2 : 0.2);
      K.R[h] = qslerp(hang, EBB_LIMBS.flat(i, [sin(a), 0, cos(a)]), smooth(0, 1, flat));
    }
  }
  // where his elbow is when his wrist is at W: under it, out to the side
  elbow(S, W, i, yaw) {
    const [a, b] = EBB.arm,
      d = vsub(W, S),
      l = clamp(vlen(d), abs(a - b) + 0.05, a + b - 0.02),
      u = vnorm(d),
      sd = i ? -0.55 : 0.55,
      p = [cos(yaw) * sd, -1, -sin(yaw) * sd],
      n = vnorm(vmad(p, u, -vdot(p, u))),
      on = (a * a - b * b + l * l) / (2 * l);
    return vmad(vmad(S, u, on), n, sqrt(max(0, a * a - on * on)));
  }
  leg(i, dt, kn, fl, yaw) {
    const K = this.f.rig,
      u = i ? 17 : 14,
      L = this.legs[i],
      S = vcopy(K.P[u], K.attach(1, K.b[u])),
      sd = i ? -1 : 1,
      o = { drag: 1.3 };
    if (kn > 0.02) {
      // on his knees: they are on the floor under him, a little ahead, and his feet are behind
      const s = sin(yaw),
        c = cos(yaw),
        at = (x, y, z) => [S[0] + c * x * sd + s * z, fl + y, S[2] - s * x * sd + c * z];
      o.to = [at(0.1, 0.17, 0.34), at(0.06, 0.24, -0.95), at(0.1, 0.07, -1.62)];
      o.by = 22 * kn;
      o.tip = [0.12, 1.75];
    }
    L.step(dt, S, K.R[1], fl, 2.2 * (1 - kn), o);
    K.limb(u, u + 1, u + 2, L.p[2].slice(), L.pole);
    // the foot points where its tip has got to, with its sole square to the way the knee bends
    const z = vnorm(vsub(L.p[3], L.p[2])),
      x0 = qrot(K.R[u + 1], [1, 0, 0]),
      x = vnorm(vmad(x0, z, -vdot(x0, z)));
    K.R[u + 2] = qmul(qbasis(x, vcross(z, x), z), EBB_LIMBS.foot);
  }
}
