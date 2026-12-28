// ───────────────────────── how the Fathomer carries himself ─────────────────────────
// HeroMotion turns "where am I going, how am I feeling, which move am I in" into a pose, every frame. Stances are mixed by weight
// (calm, on guard, hurt, spent), the gait is laid over them, an authored move replaces them, and springs carry weight across every change.
const HST = {}; // stance poses, one per way of being, for standing (i), walking (w) and running (r)
{
  const guard = HGUARD,
    calm = HCALM,
    P = (n, b, o) => (HST[n] = mkPose({ ...b, ...o }));
  P('calm_i', calm, {});
  P('calm_w', calm, {
    hip: [0, -0.02, 0],
    hipR: [2, 0, 0],
    ch: [2, 1, 0],
    hd: [0, 0, 0],
    rh: [-0.265, -0.03, 0.375],
    lh: [0.32, -0.23, 0.26],
    lf: [0.1, 0, 0.05],
    rf: [-0.1, 0, -0.05],
  });
  P('calm_r', calm, {
    hip: [0, -0.02, 0],
    hipR: [3, 0, 0],
    ch: [3, 2, 0],
    hd: [0, 0, 0],
    rh: [-0.26, -0.03, 0.385],
    sw: [-172, 41],
    lh: [0.35, -0.2, 0.27],
    lf: [0.1, 0, 0.05],
    rf: [-0.1, 0, -0.05],
  });
  P('guard_i', guard, {});
  P('guard_w', guard, {
    hip: [0, -0.075, 0],
    hipR: [4, -9, 0],
    ch: [5, -4, 0],
    hd: [-3, 12, 0],
    rh: [-0.33, -0.38, 0.14],
    sw: [4, -29],
    lh: [0.33, -0.09, 0.32],
    lf: [0.13, 0, 0.1],
    rf: [-0.14, 0, -0.1],
    rfR: [-18, 0],
  });
  P('guard_r', guard, {
    hip: [0, -0.03, 0],
    hipR: [3, 0, 0],
    ch: [4, -5, 0],
    hd: [0, 4, 0],
    rh: [-0.37, -0.4, -0.06],
    sw: [-154, -13],
    lh: [0.33, -0.13, 0.3],
    lf: [0.1, 0, 0.05],
    rf: [-0.1, 0, -0.05],
    rfR: [-8, 0],
    re: [-14],
  });
  P('dash', guard, {
    hip: [0, -0.04, 0],
    hipR: [4, 0, 0],
    ch: [6, -7, 0],
    hd: [-2, 6, 0],
    rh: [-0.35, -0.35, -0.2],
    sw: [-166, -7],
    lh: [0.29, -0.13, 0.26],
    lf: [0.09, 0, 0.05],
    rf: [-0.09, 0, -0.05],
    rfR: [-6, 0],
    re: [-24],
  });
  // badly hurt: the lantern arm is folded over the ribs, the anchor is a crutch
  P('hurt_i', guard, {
    hip: [-0.02, -0.1, -0.03],
    hipR: [9, -12, -3],
    ch: [21, -8, 7],
    hd: [-13, 20, -6],
    rh: [-0.3, -0.24, 0.33],
    sw: [18, -48],
    lh: [0.12, -0.24, 0.2],
    la: [-30, -8],
    lf: [0.15, 0, 0.19],
    rf: [-0.16, 0, -0.1],
    rfR: [-30, 0],
    le: [14],
    x2: [1],
  });
  P('hurt_w', guard, {
    hip: [-0.01, -0.085, 0],
    hipR: [7, -4, -2],
    ch: [17, -3, 5],
    hd: [-10, 5, -4],
    rh: [-0.36, -0.38, 0.0],
    sw: [-150, -42],
    lh: [0.13, -0.24, 0.21],
    la: [-30, -8],
    lf: [0.12, 0, 0.05],
    rf: [-0.12, 0, -0.05],
    rfR: [-14, 0],
    le: [14],
    x2: [1],
  });
  // spent: bent over the grip, waiting for the air to come back
  P('spent_i', guard, {
    hip: [0, -0.135, -0.05],
    hipR: [15, -14, 0],
    ch: [27, -4, 0],
    hd: [-20, 16, 0],
    rh: [-0.2, -0.27, 0.42],
    sw: [6, -46],
    lh: [0.27, -0.47, 0.27],
    la: [15, -6],
    lf: [0.18, 0, 0.23],
    rf: [-0.2, 0, -0.17],
    x2: [1],
  });
  P('spent_w', guard, {
    hip: [0, -0.1, 0],
    hipR: [9, -7, 0],
    ch: [18, -4, 0],
    hd: [-13, 10, 0],
    rh: [-0.35, -0.41, 0.02],
    sw: [-140, -40],
    lh: [0.33, -0.34, 0.26],
    x2: [0.8],
  });
  // the lantern under the cape (src/game/dark.js): bent low over it, the cloth in his fist, the anchor held back where it catches no light
  P('dark_i', guard, {
    hip: [0.01, -0.12, -0.03],
    hipR: [9, -16, 0],
    ch: [15, -10, 3],
    hd: [-13, 26, 0],
    rh: [-0.35, -0.36, 0.05],
    sw: [-158, -24],
    lh: [0.16, -0.21, 0.27],
    la: [-24, -10],
    lf: [0.14, 0, 0.17],
    rf: [-0.15, 0, -0.12],
    rfR: [-24, 0],
    le: [26],
  });
  // not a step: down behind the cloth, one more heap on the ground
  P('dark_h', guard, {
    hip: [0.02, -0.36, -0.05],
    hipR: [20, -14, 0],
    ch: [30, -10, 4],
    hd: [-28, 22, 0],
    rh: [-0.33, -0.3, 0.1],
    sw: [-158, -14],
    lh: [0.38, -0.24, 0.2],
    la: [-24, -10],
    lf: [0.17, 0, 0.25],
    rf: [-0.16, 0, -0.17],
    rfR: [-36, 0],
    le: [4],
  });
  P('dark_w', guard, {
    hip: [0.01, -0.135, 0],
    hipR: [10, -8, 0],
    ch: [16, -8, 3],
    hd: [-15, 16, 0],
    rh: [-0.37, -0.37, -0.03],
    sw: [-157, -20],
    lh: [0.16, -0.21, 0.28],
    la: [-24, -10],
    lf: [0.13, 0, 0.06],
    rf: [-0.13, 0, -0.06],
    rfR: [-14, 0],
    le: [26],
  });
  P('dark_r', guard, {
    hip: [0.01, -0.07, 0],
    hipR: [7, -4, 0],
    ch: [13, -9, 2],
    hd: [-8, 10, 0],
    rh: [-0.37, -0.39, -0.1],
    sw: [-160, -12],
    lh: [0.16, -0.2, 0.27],
    la: [-24, -10],
    lf: [0.1, 0, 0.05],
    rf: [-0.1, 0, -0.05],
    rfR: [-8, 0],
    re: [-14],
    le: [26],
  });
}
// carries momentum across every change of target. Feet are not in it: they have their own rules (gait.js)
class HeroBlend {
  constructor() {
    this.off = new Float32Array(NCH);
    this.vel = new Float32Array(NCH);
    this.last = new Float32Array(NCH);
    this.lv = new Float32Array(NCH);
    this.skip = new Uint8Array(NCH);
    for (const g of ['lf', 'rf', 'lfR', 'rfR']) for (let i = 0; i < GROUPS[g].k; i++) this.skip[GROUPS[g].o + i] = 1;
    this.w = 14;
    this.fresh = true;
    this.pend = false;
  }
  switch(w = 14) {
    this.w = w;
    this.pend = true;
  }
  // the direction of the blade, said the other way (Heft.turn)
  turn(s) {
    const i = GROUPS.sw.o;
    this.last[i] += PI * s;
    this.last[i + 1] = PI - this.last[i + 1];
    this.lv[i + 1] *= -1;
  }
  // from where it is the blade can go to where it should be round his side or over the top: the shorter of the two
  nearer(p) {
    const { off, vel, last } = this,
      i = GROUPS.sw.o,
      y = off[i],
      t = off[i + 1],
      y2 = wrapA(last[i] + PI - p[i]),
      t2 = PI - last[i + 1] - p[i + 1],
      far = (y, t) => hyp(y * cos(p[i + 1] + t / 2), t);
    if (far(y2, t2) < far(y, t)) {
      off[i] = y2;
      off[i + 1] = t2;
      vel[i + 1] *= -1;
      last[i] = p[i] + y2;
      last[i + 1] = p[i + 1] + t2;
    }
  }
  apply(p, dt) {
    const { off, vel, last, lv, skip } = this;
    if (this.fresh) {
      this.fresh = this.pend = false;
      last.set(p);
      off.fill(0);
      vel.fill(0);
      lv.fill(0);
    }
    if (this.pend) {
      this.pend = false;
      for (let i = 0; i < NCH; i++) {
        off[i] = last[i] - p[i];
        vel[i] = clamp(lv[i], -14, 14);
      }
      for (const g of ['sw', 'la']) off[GROUPS[g].o] = wrapA(off[GROUPS[g].o]);
      this.nearer(p);
      const b = GROUPS.body.o;
      if (abs(off[b]) > PI) off[b] = wrapA(off[b]);
    }
    const w = this.w,
      e = exp(-w * dt);
    for (let i = 0; i < NCH; i++) {
      if (skip[i]) continue;
      const x = off[i],
        v = vel[i],
        a = (v + w * x) * dt;
      off[i] = (x + a) * e;
      vel[i] = (v - w * a) * e;
      const y = p[i] + off[i];
      lv[i] = dt > 1e-4 ? (y - last[i]) / dt : lv[i];
      last[i] = y;
      p[i] = y;
    }
    return p;
  }
}
const heroMix = (o, a, b, k) => {
  for (let i = 0; i < NCH; i++) o[i] = a[i] + (b[i] - a[i]) * k;
  return o;
};
const HUPPER = ['ch', 'hd', 'lh', 'la', 'le', 'rh', 'sw', 're', 'x1', 'x2'];
class HeroMotion {
  constructor(body) {
    this.body = body;
    this.rig = body.rig;
    this.steps = new Steps();
    this.blend = new HeroBlend();
    this.pose = new Float32Array(NCH);
    this.a = new Float32Array(NCH);
    this.c = new Float32Array(NCH);
    this.tmp = new Float32Array(NCH);
    this.sd = random() * 100;
    this.heft = new Heft(this);
    this.hw = {};
    this.past = [];
    this.reset();
  }
  reset() {
    this.blend.fresh = true;
    this.steps.fresh = true;
    this.heft.reset();
    this.fight = 0;
    this.hurt = 0;
    this.spent = 0;
    this.dash = 0;
    this.dark = 0; // the lantern under his cape
    this.low = 0; // and he crouches
    this.leg = 0;
    this.bph = 0;
    this.eff = 0;
    this.pv = [0, 0];
    this.py = null;
    this.turn = 0;
    this.lean = [0, 1, 2, 3].map(() => ({ x: 0, v: 0 })); // pitch, roll, twist, drop
    this.arm = [0, 1, 2].map(() => ({ x: 0, v: 0 })); // how the blade trails: yaw, pitch, reach
    this.hit = [0, 1, 2].map(() => ({ x: 0, v: 0 })); // blows taken and given: pitch, twist, roll
    this.recoil = { x: 0, v: 0 };
    this.fid = null;
    this.waits = [];
    this.idle = 0;
    this.ease = false; // the fight is over for him, though it was only just now
    this.nudge = [0, 0, 0, 0];
    this.nT = 2;
    this.hark = 0;
    this.bpl = 0;
  }
  // a blow lands on us: push of the body in its own frame (pitch forward +, twist, roll)
  shove(p, y, r = 0) {
    this.hit[0].v += p;
    this.hit[1].v += y;
    this.hit[2].v += r;
  }
  drop(v) {
    this.lean[3].v -= v;
  }
  // No two swings alike. How he gathers for a blow and how he comes out of it differ a little each time, and more as he tires; the blow itself, from
  // just before it can bite until it no longer can, is always exactly as authored
  own(P, m) {
    const g = GROUPS,
      c = m.clip,
      t = m.ct,
      a = c.win[0][0],
      b = c.win[c.win.length - 1][1];
    if (this.ownKey !== m.key) {
      this.ownKey = m.key;
      const v = this.vary || (this.vary = new Float32Array(8));
      for (let i = 0; i < 8; i++) v[i] = rnd(-1, 1);
    }
    const v = this.vary,
      out = smooth(b + 0.02, b + 0.2, t) * (1 - smooth(c.dur - 0.22, c.dur, t)),
      k = smooth(0, a * 0.5, t) * (1 - smooth(a * 0.62, a * 0.92, t)) * 0.8 + out;
    if (k > 0.001) {
      P[g.rh.o] += v[0] * 0.025 * k;
      P[g.rh.o + 1] += v[1] * 0.04 * k;
      P[g.rh.o + 2] += v[2] * 0.025 * k;
      P[g.sw.o] += v[3] * 0.1 * k;
      P[g.sw.o + 1] += v[4] * 0.09 * k;
      P[g.ch.o] += v[5] * 0.05 * k;
      P[g.ch.o + 1] += v[3] * 0.07 * k;
      P[g.ch.o + 2] += v[6] * 0.055 * k;
      P[g.hd.o + 1] -= v[3] * 0.06 * k;
      P[g.hd.o + 2] += v[7] * 0.12 * k;
      P[g.lh.o] += v[6] * 0.05 * k;
      P[g.lh.o + 1] += v[7] * 0.07 * k;
      P[g.lh.o + 2] += v[5] * 0.05 * k;
      P[g.hip.o + 1] -= (0.5 + 0.5 * v[2]) * 0.02 * k;
    }
    // worn out, the weight of the anchor takes him along with it
    const tired = max(m.spent || 0, (m.hurt || 0) * 0.6) * out;
    if (tired > 0.001) {
      P[g.ch.o] += 0.15 * tired;
      P[g.hd.o] += 0.08 * tired;
      P[g.hip.o + 1] -= 0.035 * tired;
      P[g.rh.o + 1] -= 0.06 * tired;
      P[g.lh.o + 1] -= 0.05 * tired;
    }
  }
  // where a pose holds the grip before the arm has been asked to reach it, and where the right shoulder is, in his own frame (as HeroRig.solve has them)
  grip(P) {
    const g = GROUPS,
      J = this.rig.b,
      H = this.rig.hipH,
      at = (k, i = 0) => P[g[k].o + i],
      turn = qaxis(1, 0, 0, at('body')),
      up = H - at('cy'),
      body = v => {
        const r = qrot(turn, [v[0], v[1] - H, v[2]]);
        return [r[0], r[1] + up, r[2]];
      },
      sink = this.rig.sink - (this.rig.low || 0) * max(0, 1 - at('air') * 2),
      R1 = qmul(turn, qeuler(at('hipR', 0), at('hipR', 1), at('hipR', 2))),
      R2 = qmul(R1, qeuler(at('ch', 0) * 0.42, at('ch', 1) * 0.42, at('ch', 2) * 0.42)),
      R3 = qmul(R2, qeuler(at('ch', 0) * 0.58, at('ch', 1) * 0.58, at('ch', 2) * 0.58)),
      hip = body([at('hip', 0), H + at('hip', 1) + sink, at('hip', 2)]),
      chest = vadd(vadd(hip, qrot(R1, vsub(J[2], J[1]))), qrot(R2, vsub(J[3], J[2])));
    return {
      turn,
      G: vadd(body([at('rh', 0), J[3][1] + at('rh', 1), at('rh', 2)]), vmul(vsub(chest, body([0, J[3][1], 0])), 0.85)),
      S: vadd(chest, qrot(R3, vsub(J[11], J[3]))),
    };
  }
  // The finish goes in where the creature's life is, whatever its size and however it has fallen. The clip says how he strikes; here his hips and his back
  // give the height that is wanted, his hands take up the rest, and the blade points the way.
  // m.into: { p: where, in the world; k: how much of this (0..1); near: the least there may be between his grip and it }
  drive(P, m) {
    const { p, k, near = 0.3 } = m.into,
      g = GROUPS,
      c = cos(m.yaw),
      s = sin(m.yaw),
      x = p[0] - m.pos[0],
      z = p[2] - m.pos[2],
      L = [c * x - s * z, p[1] - m.pos[1], s * x + c * z],
      point = turn => {
        const y = P[g.sw.o],
          t = P[g.sw.o + 1];
        return qrot(turn, [sin(y) * cos(t), sin(t), cos(y) * cos(t)]);
      },
      // how far the line of the blade passes from it
      miss = q => {
        const d = point(q.turn),
          to = vsub(L, q.G);
        return vsub(to, vmul(d, vdot(to, d)));
      };
    let q = this.grip(P),
      e = miss(q);
    const air = clamp(P[g.air.o], 0, 1),
      lift = clamp(e[1], -0.6, 0.4) * k;
    P[g.cy.o] -= lift * 0.9 * air; // off the floor he can be as high as he likes
    P[g.hip.o + 1] += clamp(lift * 0.42, -0.24, 0.05) * (1 - air);
    P[g.ch.o] += clamp(-lift * 0.85, -0.24, 0.5) * (1 - 0.6 * air);
    P[g.hd.o] -= clamp(-lift * 0.4, -0.1, 0.25) * (1 - 0.6 * air);
    q = this.grip(P);
    e = miss(q);
    const n = vlen(e),
      back = qconj(q.turn);
    let G = vmad(q.G, e, (k * min(n, 0.34)) / max(n, 1e-4));
    // no further than his arm goes, and never with the hand inside the creature
    const arm = vsub(G, q.S),
      r = vlen(arm);
    if (r > 0.54) G = vmad(q.S, arm, 0.54 / r);
    const gap = vdist(L, G);
    if (gap < near) G = vmad(G, vnorm(vsub(G, L)), (near - gap) * k);
    const mv = qrot(back, vsub(G, q.G)),
      d = qrot(back, vnorm(vlerp(point(q.turn), vnorm(vsub(L, G)), k)));
    for (let i = 0; i < 3; i++) P[g.rh.o + i] += mv[i];
    P[g.sw.o] += wrapA(atan2(d[0], d[2]) - P[g.sw.o]);
    P[g.sw.o + 1] = atan2(d[1], hyp(d[0], d[2]));
  }
  // a blow at something that stands low: he goes into his knees and bends to it, and the blade comes by that much lower. k: 0..1
  stoop(P, k) {
    const g = GROUPS;
    P[g.hip.o + 1] -= 0.15 * k;
    P[g.hip.o + 2] -= 0.05 * k;
    P[g.hipR.o] += 0.2 * k;
    P[g.ch.o] += 0.3 * k;
    P[g.hd.o] -= 0.12 * k;
    P[g.rh.o + 1] -= 0.2 * k;
    P[g.sw.o + 1] -= 0.3 * k;
  }
  // m: {t, pos, yaw, v, want, dir, fight, hurt, spent, dash, lock, clip, ct, key, upper(0..1), brake, effort, into, stoop(0..1)}
  frame(m, dt) {
    const g = GROUPS,
      P = this.pose,
      A = this.a,
      C = this.c,
      s = hyp(m.v[0], m.v[1]),
      sy = sin(m.yaw),
      cy = cos(m.yaw),
      lx = cy * m.v[0] - sy * m.v[1],
      lz = sy * m.v[0] + cy * m.v[1];
    // out of any move he comes back to his guard; only a breath later does the anchor go up on the shoulder (straight from a blow it went through his neck)
    this.warm = m.clip ? 1.1 : max(0, (this.warm || 0) - dt);
    if (m.foes || m.clip) this.ease = false;
    const on = (m.fight && !this.ease) || this.warm > 0;
    this.fight = damp(this.fight, on ? 1 : 0, on ? (m.clip ? 12 : 7) : 2.6, dt);
    this.hurt = damp(this.hurt, m.hurt || 0, 2.5, dt);
    this.spent = damp(this.spent, m.spent || 0, m.spent ? 5 : 1.6, dt);
    this.dash = damp(this.dash, m.dash ? 1 : 0, 6, dt);
    this.dark = damp(this.dark, m.dark || 0, m.dark ? 9 : 13, dt);
    const F = smooth(0, 1, this.fight),
      D = this.dark > 0.004 ? smooth(0, 1, this.dark) : 0,
      U = smooth(0, 1, this.hurt) * (1 - 0.75 * this.dash),
      E = smooth(0, 1, this.spent) * (1 - U) * (1 - this.dash);
    // which way are the hips pointing? they turn toward the way he is walking, and he backs up when that is behind him
    const dl = s > 0.5 ? atan2(lx, lz) : m.want > 0.1 ? wrapA(m.dir - m.yaw) : 0;
    let lt = 0,
      shuf = 0,
      wary = 0;
    if (m.lock && (s > 0.35 || m.want > 0.1)) {
      const back = this.back ? abs(dl) > 1.45 : abs(dl) > 1.85;
      this.back = back;
      lt = back ? wrapA(dl + PI) : dl;
      lt = clamp(lt, -1.15, 1.15) * smooth(0.2, 1.6, max(s, m.want * 0.6));
      const slow = 1 - smooth(2, 2.9, s);
      shuf = smooth(0.75, 0.97, abs(sin(dl))) * slow;
      wary = smooth(0.5, 0.95, -cos(dl));
      lt *= 1 - 0.72 * shuf;
    } else this.back = false;
    this.shuf = damp(this.shuf || 0, shuf, 7, dt);
    this.wary = damp(this.wary || 0, wary, 7, dt);
    this.leg = damp(this.leg, lt, 9, dt);
    // stance
    const walk = smooth(0.25, 1.3, s),
      run = smooth(2.3, 4.2, s) * (m.lock && !m.dash ? 0.3 : 1),
      dash = this.dash * smooth(3.5, 5.4, s);
    heroMix(A, HST.calm_i, HST.guard_i, F);
    if (U > 0) heroMix(A, A, HST.hurt_i, U);
    if (E > 0) heroMix(A, A, HST.spent_i, E * 0.9);
    this.low = damp(this.low, m.low || 0, m.low ? 3.4 : 8, dt);
    if (D > 0) heroMix(A, A, this.low > 0.004 ? heroMix(C, HST.dark_i, HST.dark_h, smooth(0, 1, this.low)) : HST.dark_i, D);
    if (walk > 0) {
      heroMix(C, HST.calm_w, HST.guard_w, F);
      if (U > 0) heroMix(C, C, HST.hurt_w, U);
      if (E > 0) heroMix(C, C, HST.spent_w, E * 0.8);
      if (D > 0) heroMix(C, C, HST.dark_w, D);
      heroMix(A, A, C, walk);
    }
    if (run > 0) {
      heroMix(C, HST.calm_r, HST.guard_r, max(F, 0.0));
      if (D > 0) heroMix(C, C, HST.dark_r, D);
      heroMix(A, A, C, run);
    }
    if (dash > 0) heroMix(A, A, D > 0 ? heroMix(C, HST.dash, HST.dark_r, D) : HST.dash, dash);
    // so much for the rest of him. The arm with the anchor takes its time (heft.js)
    const hw = this.hw;
    hw.walk = walk;
    hw.run = run;
    hw.dash = this.dash;
    hw.U = U;
    hw.E = E;
    hw.D = D;
    hw.low = this.low;
    hw.lock = m.lock && !m.dash;
    this.heft.apply(A, m, dt, on, hw, this.fid ? this.fid.w : 0);
    const still = 1 - walk;
    this.drift(A, m, dt, still, F);
    P.set(A);
    if (s > 0.05)
      strideBody(P, this.steps.ph, s, s > 0.3 ? lx / s : 0, s > 0.3 ? lz / s : 0, this.leg, {
        heavy: 1 + 0.35 * U + 0.3 * E,
        limp: U * 0.9 * (1 - run),
        arms: lerp(0.55, 1, F) * (1 - 0.7 * D),
        shuffle: this.shuf,
        back: this.wary,
      });
    else {
      P[g.hipR.o + 1] += this.leg * 0.7;
      P[g.ch.o + 1] -= this.leg * 0.66;
    }
    // authored move
    let upper = 0;
    if (m.clip) {
      if (this.fid && this.fid.guard) {
        this.fid = null; // the move has the body now
        this.idle = 0;
      }
      m.clip.eval(m.ct, this.tmp);
      upper = m.upper || 0;
      if (upper > 0) {
        for (const k of HUPPER) {
          const q = g[k];
          for (let i = 0; i < q.k; i++) P[q.o + i] = lerp(P[q.o + i], this.tmp[q.o + i], upper);
        }
      } else {
        P.set(this.tmp);
        if (m.tilt) P[g.body.o] += m.tilt; // a ladder that leans
        if (m.clip.atk && m.clip.win && m.clip.win.length) this.own(P, m);
        if (m.stoop > 0.01) this.stoop(P, m.stoop);
        if (m.into) this.drive(P, m);
      }
    } else this.fidget(P, m, dt, s);
    this.listen(P, m, dt, m.clip ? 0 : 1 - F);
    this.slope(P, m, dt, m.clip && !(upper > 0) ? 0.4 : 1);
    this.springs(P, m, dt, s, lx, lz);
    if (m.teeter && !m.clip) this.teeter(P, m.teeter);
    this.blend.apply(P, dt);
    // feet
    const o = this.so || (this.so = {});
    o.pos = m.pos;
    o.yaw = m.yaw;
    o.v = m.v;
    o.want = m.want;
    o.dir = m.dir;
    o.leg = this.leg;
    o.turn = this.turn;
    o.ground = this.rig.ground;
    o.limp = U;
    o.shuffle = this.shuf;
    o.back = this.wary;
    o.w = 0.12 + 0.02 * F;
    o.key = m.key;
    o.slack = m.clip && m.clip.slack;
    this.steps.hit = 0;
    if (m.clip && !(upper > 0)) this.steps.act(P, dt, o);
    else this.steps.walk(P, dt, o);
    if (this.steps.hit && s > 0.6 && !m.clip) {
      const k = this.steps.hit;
      this.lean[3].v -= 0.1 + k * 0.16;
      this.arm[1].v -= 0.5 * k;
      this.lean[0].v += 0.12 * k;
    }
    this.rig.look = m.look || null;
    this.rig.lookW = damp(this.rig.lookW, m.look ? (m.lookW === undefined ? 0.85 : m.lookW) : 0, 6, dt);
    // on his shoulder it lies the way that keeps its arms clear of his neck and his iron
    const up = P[g.sw.o + 1];
    this.rig.flat = !m.clip && sin(up) > 0.3 && cos(P[g.sw.o]) * cos(up) < -0.3 ? HCARRY : null;
    this.rig.dig = (m.clip && m.clip.dig) || 0.05;
    this.rig.haul = m.clip && m.clip.haul;
    const away = this.body.swordFree;
    this.rig.free = away ? smooth(0, 1, away.k) : 0;
    this.rig.aim = m.into ? m.into.k : 0;
    this.rig.pos = m.pos;
    this.rig.yaw = m.yaw;
    this.body.frame(P, dt, m.t, this.steps.f);
  }
  // he has run up to an edge and catches himself: his trunk goes out over it and is pulled back, his arms go round
  teeter(P, q) {
    const g = GROUPS,
      t = q.t,
      e = q.k * smooth(0, 0.1, t) * (1 - smooth(0.6, 1.25, t)),
      out = q.k * smooth(0, 0.08, t) * exp(-4.2 * t),
      back = e * smooth(0.12, 0.38, t),
      w = t * 12.5;
    P[g.ch.o] += 0.52 * out - 0.2 * back;
    P[g.hip.o + 2] += 0.1 * out - 0.1 * back;
    P[g.hip.o + 1] -= 0.07 * e;
    P[g.hd.o] += 0.26 * e;
    P[g.x1.o] *= 1 - e;
    P[g.lh.o] += 0.3 * e;
    P[g.lh.o + 1] += (0.34 + 0.2 * sin(w)) * e;
    P[g.lh.o + 2] += 0.2 * cos(w) * e;
    P[g.rh.o] -= 0.24 * e;
    P[g.rh.o + 1] += (0.26 + 0.17 * sin(w + 2.4)) * e;
    P[g.rh.o + 2] += 0.17 * cos(w + 2.4) * e;
  }
  // breath and small shifts of weight, never the same twice
  drift(A, m, dt, still, F) {
    const g = GROUPS,
      t = m.t + this.sd;
    this.eff = damp(this.eff, clamp(m.effort || 0, 0, 1), 0.7, dt);
    const e = this.eff,
      rate = lerp(0.21, 0.29, F) + 0.62 * e + 0.12 * this.hurt;
    this.bph = (this.bph + rate * dt) % 1;
    const u = this.bph;
    if (u < this.bpl && this.onBreath) this.onBreath(this.eff, this.hurt);
    this.bpl = u;
    const b = (u < 0.42 ? smooth(0, 0.42, u) : 1 - smooth(0.42, 0.97, u)) * 2 - 1,
      a = 0.6 + 1.5 * e + 0.5 * this.hurt;
    this.br = b * a;
    this.rig.breath = b * a;
    A[g.hip.o + 1] -= 0.0035 * b * a;
    A[g.rh.o + 1] += 0.006 * b * a;
    A[g.lh.o + 1] += 0.007 * b * a;
    A[g.ch.o] -= 0.012 * b * a * (1 + e);
    A[g.hd.o] += 0.014 * b * a * (1 + e);
    A[g.sw.o + 1] += 0.012 * b * a;
    if (still <= 0) return;
    const w = still,
      x = n1(t * 0.19) * 0.7 + n1(t * 0.47 + 9) * 0.3,
      z = n1(t * 0.23 + 40),
      q = n1(t * 0.31 + 77);
    A[g.hip.o] += (0.02 + 0.006 * F) * x * w;
    A[g.hip.o + 2] += 0.012 * z * w;
    A[g.hip.o + 1] -= 0.007 * abs(x) * w;
    A[g.hipR.o + 2] += 0.02 * x * w;
    A[g.ch.o + 2] -= 0.024 * x * w;
    A[g.ch.o + 1] += 0.03 * q * w;
    A[g.hd.o + 1] += 0.05 * n1(t * 0.27 + 13) * w * (1 - this.hark);
    A[g.hd.o + 2] += 0.03 * n1(t * 0.21 + 5) * w;
    A[g.rh.o] += 0.008 * q * w;
    A[g.sw.o] += 0.05 * n1(t * 0.33 + 60) * F * w;
    A[g.sw.o + 1] += 0.035 * z * F * w;
    A[g.lh.o] += 0.012 * n1(t * 0.29 + 21) * w;
    A[g.lh.o + 2] += 0.014 * n1(t * 0.36 + 33) * w;
    // now and then a foot is set down somewhere better
    if ((this.nT -= dt) < 0) {
      this.nT = rnd(2.4, 5) * lerp(1.7, 1, F);
      const k = random() < 0.5 ? 0 : 2,
        r = lerp(0.045, 0.075, F);
      this.nudge[k] = rnd(-r, r);
      this.nudge[k + 1] = rnd(-r, r);
    }
    A[g.lf.o] += this.nudge[0];
    A[g.lf.o + 2] += this.nudge[1];
    A[g.rf.o] += this.nudge[2];
    A[g.rf.o + 2] += this.nudge[3];
  }
  // into the hill going up, back from it going down, uphill hip high when standing across it
  slope(P, m, dt, k) {
    const g = GROUPS,
      h = this.rig.ground,
      sy = sin(m.yaw) * 0.32,
      cy = cos(m.yaw) * 0.32,
      [x, , z] = m.pos,
      f = (h(x + sy, z + cy) - h(x - sy, z - cy)) / 0.64,
      r = (h(x + cy, z - sy) - h(x - cy, z + sy)) / 0.64;
    this.sf = damp(this.sf || 0, clamp(f, -0.8, 0.8), 7, dt);
    this.sr = damp(this.sr || 0, clamp(r, -0.8, 0.8), 7, dt);
    P[g.hipR.o] += this.sf * 0.16 * k;
    P[g.ch.o] += this.sf * 0.2 * k;
    P[g.hd.o] -= this.sf * 0.24 * k;
    P[g.hip.o + 2] += this.sf * 0.05 * k;
    P[g.hipR.o + 2] += this.sr * 0.16 * k;
    P[g.ch.o + 2] -= this.sr * 0.2 * k;
  }
  // someone is speaking to him down the line: he goes still, and tips his head
  listen(P, m, dt, k) {
    const g = GROUPS;
    this.hark = damp(this.hark, m.hear && k > 0.5 ? 1 : 0, 2.2, dt);
    if (this.hark < 0.01) return;
    const w = smooth(0, 1, this.hark);
    P[g.hd.o + 2] += 0.17 * w;
    P[g.hd.o] += 0.1 * w;
    P[g.hd.o + 1] -= 0.12 * w;
    P[g.ch.o + 2] += 0.03 * w;
  }
  springs(P, m, dt, s, lx, lz) {
    const g = GROUPS,
      h = min(dt, 0.04),
      sy = sin(m.yaw),
      cy = cos(m.yaw);
    if (dt > 1e-4) {
      const ax = (m.v[0] - this.pv[0]) / max(dt, 1 / 240),
        az = (m.v[1] - this.pv[1]) / max(dt, 1 / 240),
        q = 1 - exp(-16 * dt);
      this.ax = lerp(this.ax || 0, clamp(cy * ax - sy * az, -30, 30), q);
      this.az = lerp(this.az || 0, clamp(sy * ax + cy * az, -30, 30), q);
      this.pv[0] = m.v[0];
      this.pv[1] = m.v[1];
      const w = this.py === null ? 0 : wrapA(m.yaw - this.py) / max(dt, 1 / 240);
      this.py = m.yaw;
      this.turn = lerp(this.turn, clamp(w, -14, 14), q);
    }
    const free = m.clip && !m.upper ? 0.25 : 1,
      L = this.lean,
      A = this.arm,
      H = this.hit;
    spring(L[0], clamp((this.az || 0) * 0.016, -0.2, 0.2) * free, 11, 0.55, h);
    spring(L[1], clamp(-(this.ax || 0) * 0.014 - this.turn * s * 0.0035, -0.24, 0.24) * free, 10, 0.62, h);
    spring(L[2], clamp(this.turn * 0.045, -0.35, 0.35) * free, 9, 0.6, h);
    spring(L[3], 0, 17, 0.5, h);
    spring(A[0], clamp(-this.turn * 0.09 - (this.ax || 0) * 0.008, -0.7, 0.7) * free, 8, 0.45, h);
    spring(A[1], clamp(-(this.az || 0) * 0.009, -0.25, 0.25) * free, 9, 0.4, h);
    spring(this.recoil, 0, 26, 0.5, h);
    spring(H[0], 0, 17, 0.42, h);
    spring(H[1], 0, 17, 0.42, h);
    spring(H[2], 0, 15, 0.42, h);
    const p = L[0].x,
      r = L[1].x;
    // lean from the ankles: the hips travel, the back bends less
    P[g.hip.o + 2] += p * 0.34;
    P[g.hip.o] -= r * 0.4;
    P[g.hip.o + 1] += clamp(L[3].x, -0.14, 0.05) - abs(p) * 0.1;
    P[g.hipR.o] += p * 0.75 + H[0].x * 0.25;
    P[g.hipR.o + 2] += r * 0.7 + H[2].x * 0.3;
    P[g.ch.o] += p * 0.35 - L[3].x * 1.1 + H[0].x;
    P[g.ch.o + 1] += L[2].x * 0.6 + H[1].x;
    P[g.ch.o + 2] += r * 0.25 + H[2].x * 0.7;
    P[g.hd.o] += -p * 0.7 - L[3].x * 0.8 + H[0].x * 0.7;
    P[g.hd.o + 1] += L[2].x * 0.5 - H[1].x * 0.4;
    P[g.hd.o + 2] -= r * 0.6;
    P[g.hip.o + 2] -= abs(H[0].x) * 0.12;
    P[g.sw.o] += A[0].x;
    P[g.sw.o + 1] += A[1].x + this.recoil.x * 0.5 + L[3].x * 1.5;
    P[g.rh.o + 1] += L[3].x * 0.5;
    P[g.lh.o + 1] += L[3].x * 0.6;
    P[g.rh.o + 2] -= this.recoil.x * 0.1;
    P[g.rh.o] += A[0].x * 0.05;
  }
  // small things he does when nothing is asked of him
  fidget(P, m, dt, s) {
    const free = !this.heft.c; // not while he has the anchor on its way somewhere
    if (m.won && free && !this.fid && s < 0.3 && !(m.want > 0.1) && !m.busy) m.shed = this.startFidget('i_shed');
    const f = this.fid,
      shed = f && f.n === 'i_shed' && !m.foes;
    // face to face and nobody moving: something small, every few seconds
    const wait = m.fight && m.foes && !shed && s < 0.3 && !(m.want > 0.1) && !m.busy && this.fight > 0.9;
    if (f && f.set && (f.set = G.cut)) f.w = min(1, f.w + dt / 0.35); // a scene has asked for it
    else if (wait && (!f || f.guard)) {
      this.idle += dt;
      if (!f && free && this.idle > (this.nextG || 2.5) && this.hurt < 0.3 && this.spent < 0.3) {
        const n = HWAITS.filter(x => !this.waits.includes(x)),
          k = n[(random() * n.length) | 0];
        this.startFidget(k, true);
      }
      if (f) f.w = min(1, f.w + dt / 0.25);
    } else if ((m.fight && !shed) || s > 0.3 || m.want > 0.1 || m.busy) {
      this.idle = 0;
      if (f) {
        f.w -= dt / 0.16;
        if (f.w <= 0) this.endFidget();
      }
    } else {
      this.idle += dt;
      // a great shape goes over: he looks up
      if (!f && free && m.above && !this.saw && this.idle > 0.3) this.startFidget('i_sky');
      this.saw = m.above;
      if (!f && free && this.idle > (this.next || 7) && this.hurt < 0.3 && this.spent < 0.3) {
        const n = HIDLES.filter(x => !this.past.includes(x) && (x !== 'i_line' || typeof Story === 'undefined' || Story.wouldAsk()));
        this.startFidget(n[(random() * n.length) | 0]);
      }
      if (f) f.w = min(1, f.w + dt / 0.35);
    }
    const q = this.fid;
    if (!q) return;
    q.t += dt;
    if (q.n === 'i_shed' && q.t > 1.5) this.ease = true; // with that it is on his shoulder, and there it stays
    const c = q.c;
    if (q.t >= c.dur) {
      this.endFidget();
      return;
    }
    c.eval(q.t, this.tmp);
    const w = smooth(0, 1, q.w) * smooth(0, 0.3, c.dur - q.t);
    for (let i = 0; i < NCH; i++) P[i] = lerp(P[i], this.tmp[i], w);
    for (const e of c.ev || [])
      if (q.t >= e[0] && !q.did[e[0]]) {
        q.did[e[0]] = 1;
        e[1](this.body, this);
      }
    // the anchor stands by itself while he uses the hand
    const b = this.body;
    if (c.stand && q.w > 0.98 && q.t > c.stand[0] && q.t < c.stand[1]) {
      if (!b.swordFree) b.swordFree = { p: this.rig.swordP.slice(), q: this.rig.swordQ.slice(), k: 1 };
    } else if (b.swordFree && b.swordFree.k === 1) b.swordFree.k = 0.999;
  }
  startFidget(n, guard) {
    if (!HC[n]) return false;
    this.fid = { c: HC[n], n, t: 0, w: 0, did: {}, guard, set: G.cut };
    if (guard) {
      this.waits = [n, ...this.waits].slice(0, 2);
      this.nextG = rnd(1.8, 4.5);
      this.blend.switch(12);
      return true;
    }
    // nothing is seen again until four others have been
    this.past = [n, ...this.past].slice(0, 4);
    this.blend.switch(9);
    return true;
  }
  endFidget() {
    this.fid = null;
    this.idle = 0;
    this.next = rnd(8, 17);
    this.blend.switch(8);
    const b = this.body;
    if (b.swordFree && b.swordFree.k === 1) b.swordFree.k = 0.999;
  }
}
const HCARRY = vnorm([0.94, 0.32, 0.15]); // which way its arms point then
const HWAITS = ['g_grip', 'g_neck', 'g_lamp', 'g_rock', 'g_knock'];
const HIDLES = ['i_lamp', 'i_line', 'i_salt', 'i_sky', 'i_roll', 'i_blade', 'i_back', 'i_floor', 'i_sigh'];
