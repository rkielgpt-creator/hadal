// ───────────────────────── Saint Ebb on his own feet ─────────────────────────
// The same body when nobody has hold of it. His feet stand on the floor and stay where they stand, his hips are carried by them, and his hands go where he
// wants them. He has been able to do this for a minute or two. At first he holds his arms out for balance and puts his feet down hard; it gets better.

class EbbStand {
  constructor(f) {
    this.f = f;
    const K = f.rig;
    this.heft = new EbbHeft(EBB_FREE, EBB_S, EBB_SURE, 0.75);
    this.steps = new Feet({
      homes: ['lf', 'rf'].map(k => [EBB_STAND[k][0], EBB_STAND[k][2]]),
      // he is three and a half times as long in the leg as you are, and goes about it accordingly
      stride: s => 3.45 * strideLen(s / 1.85, {}),
      duty: [0.66, 0.6],
      run: [30, 40],
      lift: [0.34, 0.34],
      reach: 0.5,
      twist: 0.45,
      quick: 0.55,
      max: 2.6,
      toe: 0.16,
      stagger: 0.1,
      span: 1.6,
      onStep: (i, p, k) => f.tread(i, p, k),
    });
    this.want = [new Float32Array(5), new Float32Array(5)];
    this.arms = new Arms(
      K,
      EBB.hands.map(h => [h.fist, [0, 0, 1]]),
      0.95,
    );
    this.arms.arms.forEach((a, i) => {
      const e = EBB_LIMBS.elbow(K, i ? 11 : 7);
      a.qa = e.qa;
      a.qb = e.qb;
    });
    // the middle of each palm, on its skin
    this.palm = EBB.hands.map(h => vmad(h.fist, vnorm(h.n), 0.13));
    this.sd = random() * 90;
    this.sure = 0; // how used he is to it
    this.lurch = 0; // -1 as a foot comes down, 1 when he is falling towards the next one
    this.go = 0; // 1 while his feet do as they like
    this.drop = 0;
    this.look = [0, 0];
    this.meld = null;
    this.face = 0.62;
    this.K = { knee: 2.68 * 0.985 };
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
  jar(on, over, k) {
    this.kick('hip', on * k * 0.35, 2);
    this.kick('hip', over * k * 0.35);
    this.kick('pel', on * k * 0.3);
    this.kick('wst', on * k * 0.7);
    this.kick('wst', -over * k * 0.5, 2);
    this.kick('chs', on * k * 0.9);
    this.kick('chs', -over * k * 0.9, 2);
    this.kick('head', -on * k * 1.4);
    this.kick('head', over * k * 1.3, 2);
  }
  // he takes over from the chains, wherever they had him
  begin(yaw) {
    const f = this.f,
      K = f.rig,
      F = this.steps,
      c = cos(yaw),
      s = sin(yaw);
    this.meld = { t: 0, T: 0.42, p: vsub(K.P[1], f.pos), R: K.R.slice(0, 52).map(q => q.slice()) };
    F.place(f.pos, yaw, (x, z) => World.height(x, z));
    F.f.forEach((p, i) => {
      const a = K.P[i ? 19 : 16],
        w = EBB_DEEDS.loose.eval(0, new Float32Array(EBB_FREE.n)),
        o = EBB_FREE.at(i ? 'rf' : 'lf');
      p.on = false;
      p.own = true;
      p.up = w[o + 1];
      p.ox = a[0] - (f.pos[0] + c * w[o] + s * w[o + 2]);
      p.oz = a[2] - (f.pos[2] - s * w[o] + c * w[o + 2]);
    });
  }
  // he breathes, he is never quite in balance, and he likes to feel his fingers move
  idle(acts) {
    const H = this.heft,
      t = G.time,
      s = this.sd,
      k = 1 - this.sure,
      w = acts ? 0.25 : 1;
    H.add('chs', 0, 0.03 * sin(t * 1.35 + s));
    H.add('hip', 0, 0.16 * k * w * drift(t * 0.7 + s));
    H.add('hip', 2, 0.12 * k * w * drift(t * 0.62 + s + 9));
    H.add('chs', 2, 0.09 * k * w * drift(t * 0.8 + s + 20));
    H.add('head', 2, 0.1 * drift(t * 0.31 + s + 30));
    H.add('head', 1, 0.08 * drift(t * 0.27 + s + 40));
    // at first his arms are up and out, as a child's are who has just let go of the chair
    for (let i = 0; i < 2; i++) {
      const g = i ? 'rh' : 'lh',
        sd = i ? -1 : 1;
      H.add(g, 0, sd * (0.1 * drift(t * 0.4 + s + 50 + i * 7) + 0.7 * k * w));
      H.add(g, 1, 0.12 * drift(t * 0.45 + s + 60 + i * 7) + w * k * ((i ? 1 : 1.55) + 0.5 * drift(t * 0.9 + s + 70 + i * 9)));
      H.add('el', i, 0.5 * k * w);
    }
    for (let i = 0; i < 2 && w === 1; i++) H.add('lc', i, 0.22 * drift(t * 0.75 + s + 80 + i * 3.1));
  }
  pose(dt) {
    const f = this.f,
      K = f.rig,
      P = f.pos,
      H = this.heft,
      F = this.steps,
      t = G.time,
      yaw = (f.turned = f.yaw),
      s = sin(yaw),
      c = cos(yaw),
      fl = World.height(P[0], P[2]),
      acts = f.state !== 'walk';
    if (dt > 0) this.sure = min(1, this.sure + dt / 45);
    H.step(f.clip, f.ct, dt, () => this.idle(acts));
    // feet. While he is new to it he sets them wide apart, and lifts them higher than he has to
    const raw = 1 - this.sure;
    for (let i = 0; i < 2; i++) F.o.homes[i][0] = (i ? -1 : 1) * (EBB_STAND.lf[0] + 0.24 * raw);
    F.o.lift[0] = F.o.lift[1] = 0.34 + 0.24 * raw;
    if (acts)
      for (let i = 0; i < 2; i++) {
        const w = this.want[i],
          g = i ? 'rf' : 'lf',
          q = i ? 'rt' : 'lt';
        w[0] = H.d(g);
        w[1] = max(0, H.d(g, 1));
        w[2] = H.d(g, 2);
        w[3] = H.d(q);
        w[4] = H.d(q, 1);
      }
    F.update(dt, P, yaw, f.v[0], f.v[1], f.yawv, (x, z) => World.height(x, z), acts ? this.want : null);
    const go = (this.go = damp(this.go, acts ? 0 : 1, 7, dt)),
      fz = i => s * (F.f[i].p[0] - P[0]) + c * (F.f[i].p[2] - P[2]),
      swing = clamp((fz(0) - fz(1)) / 3, -1, 1) * go, // which foot is out in front
      bear = clamp(F.side, -0.7, 0.7) * go, // and which one he is on
      fall = raw * go * (this.lurch = F.go ? -cos(2 * TAU * (F.ph - 0.07)) : damp(this.lurch, 0, 6, dt)), // he falls from one onto the other
      on = f.acc[0] * s + f.acc[1] * c,
      over = f.acc[0] * c - f.acc[1] * s;
    // the hips are where the pose has them, over the foot that carries him, and never higher than his legs are long
    const hip = [H.d('hip') + bear * 0.62, H.d('hip', 1), H.d('hip', 2) + clamp(F.fore, -0.8, 0.8) * 0.3 * go],
      A = [this.ankle(F.f[0]), this.ankle(F.f[1])];
    let need = 0;
    for (let i = 0; i < 2; i++) {
      const x = hip[0] + (i ? -0.34 : 0.34),
        ex = P[0] + c * x + s * hip[2] - A[i][0],
        ez = P[2] - s * x + c * hip[2] - A[i][2],
        l = this.K.knee;
      need = max(need, P[1] + 3.1 + hip[1] - A[i][1] - sqrt(max(0.3, l * l - ex * ex - ez * ez)));
    }
    this.drop = damp(this.drop, clamp(need, 0, 1.5), need > this.drop ? 24 : 7, dt);
    hip[1] -= this.drop;
    K.root([P[0], P[1], P[2]], qaxis(0, 1, 0, yaw));
    K.T[1] = hip;
    const lean = clamp(on * 0.02, -0.16, 0.16),
      tilt = clamp(over * 0.02, -0.14, 0.14);
    K.bend(1, H.d('pel') + lean + 0.05 * fall, H.d('pel', 1) - 0.2 * swing, H.d('pel', 2) + bear * (0.11 - 0.2 * raw) - tilt);
    K.bend(2, H.d('wst') + lean * 0.5 + 0.05 * fall, H.d('wst', 1) + 0.16 * swing, H.d('wst', 2) - bear * (0.1 + 0.08 * raw));
    K.bend(3, H.d('chs') + 0.06 * fall, H.d('chs', 1) + 0.24 * swing, H.d('chs', 2) - bear * (0.08 + 0.04 * raw));
    K.settle(dt);
    K.fk(1, 4);
    this.watch(dt, acts, yaw);
    const nod = -0.13 * fall,
      even = 0.3 * raw * bear; // his head he keeps level
    K.bend(4, H.d('head') * 0.4 + this.look[1] * 0.45 + nod * 0.5, H.d('head', 1) * 0.4 + this.look[0] * 0.45, H.d('head', 2) * 0.35 + even * 0.5);
    K.bend(5, H.d('head') * 0.6 + this.look[1] * 0.55 + nod * 0.5, H.d('head', 1) * 0.6 + this.look[0] * 0.55, H.d('head', 2) * 0.65 + even * 0.5);
    K.fk(4, 6);
    for (let i = 0; i < 2; i++) this.leg(i, A[i], F.f[i], fl, yaw);
    // his hands go with him where he sways, unless one of them is on the floor
    const B = this.arms;
    B.yaw = yaw;
    B.floor = fl;
    B.bulk.clear();
    B.bulk.put(K.P[1], K.P[3], 0.72);
    B.bulk.put(K.P[4], K.P[21], 0.5);
    for (let i = 0; i < 2; i++) {
      const g = i ? 'rh' : 'lh',
        z = i ? 'rz' : 'lz',
        sd = i ? -1 : 1,
        // a palm lies flat only once it is down there
        flat = sat(H.d('flat', i)) * smooth(1.4, 0.55, H.d(g, 1)),
        k = 1 - flat,
        x = H.d(g) + bear * 0.5 * k,
        y = H.d(g, 1) + (abs(swing) * 0.22 - this.drop * 0.6) * k,
        e = H.d('el', i),
        o = H.d(g, 2) - sd * swing * (i ? 0.7 : 1.05),
        W = [P[0] + c * x + s * o, max(fl + 0.3, P[1] + y), P[2] - s * x + c * o],
        zx = H.d(z),
        zz = H.d(z, 2),
        dir = vnorm([c * zx + s * zz, H.d(z, 1), -s * zx + c * zz]),
        px = sd * (0.55 + 0.5 * e),
        pz = 0.45 * e - 0.75;
      B.reach(i, W, dir, [c * px + s * pz, 0.95 * e - 0.55, -s * px + c * pz], dt, 0);
      if (flat > 0.01) {
        const q = K.P[i ? 11 : 7],
          a = lerp(yaw, atan2(W[0] - q[0], W[2] - q[2]), 0.4) - 0.15 * sd;
        B.lay(i, EBB_LIMBS.flat(i, [sin(a), 0, cos(a)]), { most: 1.5, at: [W[0], fl + 0.02, W[2]], p: this.palm[i], k: flat });
      }
      const r = i ? 'rc' : 'lc';
      EBB_LIMBS.fingers(K, i, [H.d(r), H.d(r, 1), H.d(r, 2)], t);
    }
    // the straps that held him to his boat are still round his chest
    K.R[20] = K.R[3];
    vcopy(K.P[20], K.attach(3, K.b[20]));
    const open = (this.face = max(0, H.d('face') * (1 + 0.12 * drift(t * 2.1 + this.sd))));
    K.bend(22, 0, 0.75 * open);
    K.bend(23, 0, -0.75 * open);
    K.fk(21, 24);
    if (this.meld) this.melt(dt);
  }
  // he looks at you, and at what you carry
  watch(dt, acts, yaw) {
    const K = this.f.rig,
      h = K.attach(3, K.b[5]),
      e = G.player.core ? G.player.core() : vadd(G.player.pos, [0, 1.2, 0]),
      m = qrot(K.R[3], [0, 0, 1]),
      own = atan2(m[0], m[2]),
      k = this.f.dead ? 0 : acts ? 0.45 : 1,
      to = clamp(wrapA(yawOf(h, e) - own), -1.1, 1.1) * k,
      nod = (clamp(atan2(h[1] - e[1], max(1.2, dist2(h, e))), -0.3, 0.8) + asinS(m[1])) * k;
    this.look[0] = damp(this.look[0], abs(wrapA(yawOf(h, e) - yaw)) > 2.4 ? 0 : to, 5, dt);
    this.look[1] = damp(this.look[1], clamp(nod, -0.6, 0.7), 5, dt);
  }
  ankle(p) {
    const [z, y] = ebbAnkle(p.pit);
    return [p.p[0] + sin(p.yaw) * z, p.p[1] + (p.up || 0) + y, p.p[2] + cos(p.yaw) * z];
  }
  leg(i, W, p, fl, yaw) {
    const K = this.f.rig,
      b = i ? 17 : 14,
      a = yaw + clamp(wrapA(p.yaw - yaw), -0.9, 0.9) * 0.7,
      sd = i ? -1 : 1,
      c = cos(yaw),
      s = sin(yaw);
    vcopy(K.P[b], K.attach(1, K.b[b]));
    K.limb(b, b + 1, b + 2, W, [sin(a) + c * sd * 0.22, 0.2, cos(a) - s * sd * 0.22]);
    K.raise(b, b + 1, b + 2, fl + 0.17);
    K.R[b + 2] = qmul(qaxis(0, 1, 0, p.yaw), qaxis(1, 0, 0, p.pit));
  }
  // what the chains had him doing goes over into what he does
  melt(dt) {
    const M = this.meld,
      K = this.f.rig,
      P = this.f.pos;
    M.t += dt;
    const k = smooth(0, M.T, M.t);
    if (k >= 1) {
      this.meld = null;
      return;
    }
    vcopy(K.P[1], vlerp(vadd(P, M.p), K.P[1], k));
    for (let i = 1; i < 52; i++) {
      K.R[i] = qslerp(M.R[i], K.R[i], k);
      if (i > 1) vcopy(K.P[i], vadd(K.P[K.par[i]], qrot(K.R[K.par[i]], K.off[i])));
    }
  }
}
// how far something points up, as an angle
const asinS = x => PI / 2 - acos(clamp(x, -1, 1));
