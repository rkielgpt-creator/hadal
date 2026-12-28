// ───────────────────────── the Fathomer's skeleton ─────────────────────────
// Takes a pose (control channels, see anim.js) and two feet already placed in the world (see gait.js) and poses the bones.
// On top of a plain humanoid it has: hips that sink until both soles reach the ground, soles that lie on slopes, a left hand that can
// join the right on the grip (channel x1), shoulders that breathe, and hanging things (leads, rope tail, kelp) that swing.
const HDANGLE = [
  // bone, parent, pivot (bind), length, stiffness toward rest, drag, how far it may swing (rad)
  { i: 22, par: 1, p: [-0.178, 1.02, 0.105], l: 0.19, k: 3, d: 1.5, m: 0.95 },
  { i: 23, par: 1, p: [0.2, 1.03, 0.045], l: 0.17, k: 4, d: 1.7, m: 0.95 },
  { i: 24, par: 1, p: [0.12, 1.02, 0.178], l: 0.22, k: 3, d: 2.2, m: 0.95 },
  { i: 25, par: 1, p: [-0.09, 1.02, -0.19], l: 0.16, k: 7, d: 2.4, m: 0.7 },
  { i: 26, par: 3, p: [0.0, 1.5, -0.13], l: 0.3, k: 26, d: 4.5, m: 0.5 },
  { i: 27, par: 3, p: [0.17, 1.5, -0.1], l: 0.28, k: 26, d: 4.2, m: 0.5 },
  { i: 28, par: 3, p: [-0.17, 1.5, -0.1], l: 0.28, k: 26, d: 4.2, m: 0.5 },
];
const HBLADE = 1.3; // from the middle of the grip to the point
class HeroRig {
  constructor(bones, o = {}) {
    this.b = bones;
    this.n = bones.length;
    this.P = bones.map(b => [b[0], b[1], b[2]]);
    this.R = bones.map(() => Q());
    this.pos = [0, 0, 0];
    this.yaw = 0;
    this.o = o;
    this.gripR = o.gripR || [-0.632, 0.995, 0.03];
    this.gripL = o.gripL || [0.632, 0.995, 0.03];
    const J = i => [bones[i][0], bones[i][1], bones[i][2]],
      d = (a, b) => vsub(J(b), J(a));
    this.len = { ua: vlen(d(7, 8)), fa: vlen(d(8, 9)), th: vlen(d(14, 15)), sh: vlen(d(15, 16)) };
    this.hipH = bones[1][1];
    const limb = (u, f, h, hint) => {
      const a = vnorm(d(u, f)),
        b = vnorm(d(f, h)),
        n = vnorm(vcross(a, hint)),
        nb = vnorm(vsub(n, vmul(b, vdot(n, b))));
      return { a, b, qa: qconj(qbasis(a, n, vcross(a, n))), qb: qconj(qbasis(b, nb, vcross(b, nb))) };
    };
    this.arms = [limb(7, 8, 9, [0, 0, 1]), limb(11, 12, 13, [0, 0, 1])];
    this.legs = [limb(14, 15, 16, [0, 0, -1]), limb(18, 19, 20, [0, 0, -1])];
    this.edge = [0, 1, 0];
    this.swordQ = Q();
    this.swordP = [0, 0, 0];
    this.swordD = [0, 0, 1];
    this.lampP = [0, 0, 0];
    this.lampD = [0, 0, 1];
    this.feet = [0, 1].map(() => ({ w: [0, 0, 0], gy: 0, lift: 0, yaw: 0, pit: 0, sp: 0, sr: 0 }));
    this.fDir = [
      [0, -1, 0],
      [0, -1, 0],
    ];
    this.ground = o.ground || (() => 0);
    this.react = { q: Q(), p: [0, 0, 0] };
    this.sink = 0;
    this.breath = 0;
    this.look = null;
    this.lookW = 0;
    this.ly = { x: 0, v: 0 };
    this.lp = { x: 0, v: 0 };
    this.sw = HDANGLE.filter(q => q.i < this.n).map(q => ({ ...q, t: null, o: null }));
  }
  bind(i) {
    return this.b[i];
  }
  toW(p) {
    const s = sin(this.yaw),
      c = cos(this.yaw);
    return [this.pos[0] + c * p[0] + s * p[2], this.pos[1] + p[1], this.pos[2] - s * p[0] + c * p[2]];
  }
  fk(i, par, q) {
    this.P[i] = vadd(this.P[par], qrot(this.R[par], vsub(this.b[i], this.b[par])));
    this.R[i] = q;
  }
  // two-bone reach from S to W; returns where the wrist or ankle really got to
  ik(S, W, l1, l2, pole, rig, iu, il) {
    let d = vsub(W, S),
      L = vlen(d);
    const mx = (l1 + l2) * 0.9985;
    if (L > mx) {
      W = vmad(S, d, mx / L);
      d = vsub(W, S);
      L = mx;
    }
    L = max(L, abs(l1 - l2) + 0.02);
    const dn = vmul(d, 1 / max(vlen(d), 1e-6)),
      a = (l1 * l1 - l2 * l2 + L * L) / (2 * L),
      h = sqrt(max(0, l1 * l1 - a * a)),
      p = vnorm(vsub(pole, vmul(dn, vdot(pole, dn)))),
      E = vadd(vmad(S, dn, a), vmul(p, h)),
      a1 = vnorm(vsub(E, S)),
      b1 = vnorm(vsub(W, E)),
      n = vnorm(vcross(a1, vmul(p, -1))),
      nb = vnorm(vsub(n, vmul(b1, vdot(n, b1))));
    this.R[iu] = qmul(qbasis(a1, n, vcross(a1, n)), rig.qa);
    this.R[il] = qmul(qbasis(b1, nb, vcross(b1, nb)), rig.qb);
    this.P[iu] = S;
    this.P[il] = E;
    return W;
  }
  // s: 0 left, 1 right. G: where the grip should be, dir: where the fist's tunnel points
  arm(s, G, dir, el, qA) {
    const { P, R: Rr, b: J } = this,
      cl = s ? 10 : 6,
      ua = cl + 1,
      fa = cl + 2,
      hn = cl + 3,
      rig = this.arms[s],
      gb = s ? this.gripR : this.gripL,
      sx = s ? -1 : 1;
    // the shoulder rises and rolls toward where the hand goes, more so when it goes up
    const S0 = vadd(P[3], qrot(Rr[3], vsub(J[ua], J[3]))),
      aim = vnorm(vsub(G, S0)),
      up = sat(aim[1] * 1.4),
      qs = qslerp(Q(), qfromTo(qrot(Rr[3], rig.a), aim), 0.22 + 0.16 * up);
    P[cl] = vadd(P[3], qrot(Rr[3], vsub(J[cl], J[3])));
    Rr[cl] = qmul(qmul(qs, Rr[3]), qaxis(0, 0, 1, sx * this.breath * 0.05));
    const S = vadd(P[cl], qrot(Rr[cl], vsub(J[ua], J[cl])));
    const pole = qrot(qA, [sx * (0.55 + 0.5 * sin(el)), -0.75 * cos(el), -0.62 + 0.3 * sin(el)]);
    let fd = this.fDir[s],
      q = Q(),
      W = G;
    const go = vsub(gb, J[hn]),
      f0 = vnorm([go[0], go[1], 0]);
    for (let it = 0; it < 2; it++) {
      let o1 = vsub(fd, vmul(dir, vdot(fd, dir)));
      if (vlen(o1) < 0.12) o1 = vsub(vmul(pole, -1), vmul(dir, vdot(vmul(pole, -1), dir)));
      o1 = vnorm(o1);
      q = qmul(qbasis(o1, vcross(dir, o1), dir), qconj(qbasis(f0, vcross([0, 0, 1], f0), [0, 0, 1])));
      W = vsub(G, qrot(q, go));
      W = this.ik(S, W, this.len.ua, this.len.fa, pole, rig, ua, fa);
      fd = vnorm(vsub(W, P[fa]));
    }
    this.fDir[s] = fd;
    P[hn] = W;
    Rr[hn] = q;
    return vadd(W, qrot(q, go));
  }
  // F: two feet {w, gy, lift, yaw, pit, sp, sr}
  solve(p, dt, F = this.feet) {
    const g = GROUPS,
      at = (k, i = 0) => p[g[k].o + i],
      qy = qaxis(0, 1, 0, this.yaw),
      J = this.b,
      P = this.P,
      Rr = this.R,
      H = this.hipH;
    this.feet = F;
    const air = clamp(at('air'), 0, 1),
      bp = at('body');
    // body frame: pitch the whole figure about its centre (rolls, falls)
    const C0 = [0, H, 0],
      cy = H - at('cy'),
      qb = qaxis(1, 0, 0, bp),
      body = v => {
        const r = abs(bp) > 1e-4 ? qrot(qb, vsub(v, C0)) : vsub(v, C0);
        return this.toW([r[0], r[1] + cy, r[2]]);
      },
      qB = qmul(qy, qb),
      rq = this.react.q,
      rp = this.react.p;
    // the lower foot decides how far the hips come down
    let lo = 1e9,
      av = 0;
    for (const f of F) {
      const d = f.gy - this.pos[1];
      lo = min(lo, d);
      av += d * 0.5;
    }
    this.sink = damp(this.sink, clamp(lo * 0.8 + av * 0.2, -0.38, 0.22) * (1 - air), 13, dt);
    let hip = body([at('hip', 0), H + at('hip', 1) + this.sink, at('hip', 2)]);
    Rr[1] = qmul(rq, qmul(qB, qeuler(at('hipR', 0), at('hipR', 1), at('hipR', 2))));
    // feet to ankles, before the hips settle, so that a long lunge lowers the body instead of tearing the back foot off the floor
    const A = [];
    for (let s = 0; s < 2; s++) {
      const ft = s ? 20 : 16,
        to = ft + 1,
        f = F[s],
        fq0 = qmul(qaxis(0, 1, 0, f.yaw), qmul(qaxis(1, 0, 0, f.sp * (1 - air)), qaxis(0, 0, 1, f.sr * (1 - air)))),
        pq = qaxis(1, 0, 0, f.pit);
      let fq = qmul(fq0, pq),
        w = [f.w[0], f.w[1], f.w[2]];
      const loc = [at(s ? 'rf' : 'lf', 0), at(s ? 'rf' : 'lf', 1), at(s ? 'rf' : 'lf', 2)];
      if (air > 0) {
        w = vlerp(w, body(loc), air);
        fq = qslerp(fq, qmul(qmul(qB, qaxis(0, 1, 0, at(s ? 'rfR' : 'lfR', 0))), pq), air);
      }
      const ball = [J[to][0], 0, J[to][2]],
        ank = J[ft],
        cx = [J[ft][0], 0, J[ft][2]],
        bw = vadd(w, qrot(fq0, vsub(ball, cx)));
      let a = f.pit > 0 ? vadd(bw, qrot(fq, vsub(ank, ball))) : vadd(w, qrot(fq, [0, ank[1], 0]));
      if (air > 0) a = vlerp(a, w, air);
      A.push({ a, fq, fq0 });
    }
    if (air < 0.5) {
      const mx = (this.len.th + this.len.sh) * 0.992;
      let low = 0;
      for (let s = 0; s < 2; s++) {
        if (F[s].lift > 0.02) continue;
        const T = vadd(hip, qrot(Rr[1], vsub(J[s ? 18 : 14], J[1]))),
          h = hypot(A[s].a[0] - T[0], A[s].a[2] - T[2]),
          v = T[1] - A[s].a[1],
          ok = sqrt(max(0.02, mx * mx - h * h));
        low = max(low, v - ok);
      }
      // quickly, but never in one frame: turning round in mid-stride may leave a planted foot far behind for a moment
      const was = this.low || 0;
      this.low = max(damp(was, min(low, 0.3), 30, dt), min(low * 0.6, was + 1.3 * dt));
      this.low = clamp(this.low, was - 2.2 * dt, was + 2.6 * dt);
      hip[1] -= this.low * (1 - air * 2);
    }
    P[1] = vadd(hip, rp);
    P[0] = this.pos.slice();
    Rr[0] = qy;
    const br = this.breath * 0.022;
    this.fk(2, 1, qmul(Rr[1], qeuler(at('ch', 0) * 0.42 - br * 0.5, at('ch', 1) * 0.42, at('ch', 2) * 0.42)));
    this.fk(3, 2, qmul(Rr[2], qeuler(at('ch', 0) * 0.58 - br, at('ch', 1) * 0.58, at('ch', 2) * 0.58)));
    // head: authored pose plus a look that arrives a little late and settles
    let ly = 0,
      lp = 0;
    if (this.look && this.lookW > 0.01) {
      const hp = vadd(P[3], qrot(Rr[3], vsub(J[5], J[3]))),
        l = qrot(qconj(Rr[3]), vsub(this.look, hp)),
        a = atan2(l[0], l[2]);
      if (abs(a) < 2.2) {
        ly = clamp(a, -1.2, 1.2);
        lp = clamp(-atan2(l[1], hypot(l[0], l[2])), -0.7, 0.6);
      }
    }
    const ldt = min(dt, 0.04);
    spring(this.ly, ly * this.lookW, 9, 0.85, ldt);
    spring(this.lp, lp * this.lookW, 9, 0.85, ldt);
    const hw = 1 - 0.75 * this.lookW,
      hq = qeuler((at('hd', 0) + this.lp.x) * 0.5, (at('hd', 1) * (this.look ? hw : 1) + this.ly.x) * 0.5, at('hd', 2) * 0.5);
    this.fk(4, 3, qmul(Rr[3], hq));
    this.fk(5, 4, qmul(Rr[4], hq));
    // arms: targets ride on the chest position but keep the character's heading, so blade arcs stay exactly as authored
    const chD = vmul(vsub(P[3], body([0, J[3][1], 0])), 0.85),
      qA = qmul(rq, qB);
    const target = k => {
      let G = vadd(body([at(k, 0), J[3][1] + at(k, 1), at(k, 2)]), chD);
      if (rq[3] < 0.99999) G = vadd(P[1], qrot(rq, vsub(G, P[1])));
      return G;
    };
    const point = k => {
      const y = at(k, 0),
        t = at(k, 1);
      return qrot(qA, [sin(y) * cos(t), sin(t), cos(y) * cos(t)]);
    };
    const GR = target('rh'),
      dir = this.rest(GR, point('sw'), sat(at('x2')), 1 - air),
      Ga = this.arm(1, GR, dir, at('re'), qA);
    this.swordP = Ga;
    this.swordD = dir;
    this.turnEdge(dir, dt, qy);
    // the left hand: holding the lantern, or closed round the end of the grip under the right
    const two = sat(at('x1'));
    let GL = target('lh'),
      dl = point('la');
    if (two > 0.001) {
      GL = vlerp(GL, vmad(Ga, dir, -0.15), two);
      dl = vnorm(vlerp(dl, dir, two));
    }
    this.lampP = this.arm(0, GL, dl, at('le'), qA);
    this.lampD = dl;
    // legs
    for (let s = 0; s < 2; s++) {
      const th = s ? 18 : 14,
        ft = th + 2,
        to = th + 3,
        f = F[s],
        sx = s ? -1 : 1,
        { a, fq, fq0 } = A[s];
      const T = vadd(P[1], qrot(Rr[1], vsub(J[th], J[1])));
      let pole = qrot(fq0, [sx * 0.2, 0.12, 1]);
      if (air > 0) pole = vlerp(pole, qrot(qB, [sx * 0.3, 0.1, 1]), air);
      P[ft] = this.ik(T, a, this.len.th, this.len.sh, pole, this.legs[s], th, th + 1);
      Rr[ft] = fq;
      P[to] = vadd(P[ft], qrot(fq, vsub(J[to], J[ft])));
      Rr[to] = f.pit > 0 ? qmul(fq0, qaxis(1, 0, 0, f.pit * 0.15)) : fq;
    }
    for (const q of this.sw) this.swing(q, dt);
  }
  // tip: 1 lets the point of the blade rest on the floor. It never goes through the floor in any case, except to bite
  rest(G, dir, tip, k) {
    const at = u => this.ground(G[0] + dir[0] * u, G[2] + dir[2] * u),
      to = y => {
        const s = clamp((y - G[1]) / HBLADE, -0.985, 0.6),
          c = sqrt(1 - s * s),
          h = hypot(dir[0], dir[2]) || 1;
        return [(dir[0] / h) * c, s, (dir[2] / h) * c];
      },
      gy = at(HBLADE * 0.8);
    this.tipGap = G[1] + dir[1] * HBLADE - gy;
    if (tip > 0.01) {
      dir = vnorm(vlerp(dir, to(gy + 0.015), tip * k));
      this.tipGap = lerp(this.tipGap, 0, tip * k);
    }
    const deep = this.dig || 0.05;
    if (k > 0.5 && G[1] + dir[1] * HBLADE < gy - deep) dir = to(gy - deep);
    return dir;
  }
  // the edge turns into the direction of travel, and settles upright when the blade rests
  turnEdge(dir, dt, qy) {
    const v = vsub(dir, this._pd || dir);
    this._pd = dir;
    let e = vsub(v, vmul(dir, vdot(v, dir))),
      e0 = this.edge;
    const sp = vlen(e) / max(dt, 1e-3);
    if (this.flat) {
      let u = qrot(qy, this.flat);
      if (vdot(u, e0) < 0) u = vmul(u, -1);
      e0 = vlerp(e0, u, 1 - exp(-16 * dt));
    } else if (sp > 0.4) {
      e = vnorm(e);
      if (vdot(e, e0) < 0) e = vmul(e, -1);
      e0 = vlerp(e0, e, 1 - exp(-min(sp * 3, 30) * dt));
    } else {
      let u = abs(dir[1]) > 0.9 ? qrot(qy, [1, 0, 0]) : [0, 1, 0];
      if (vdot(u, e0) < 0) u = vmul(u, -1);
      e0 = vlerp(e0, u, 1 - exp(-2.5 * dt));
    }
    this.edge = vnorm(vsub(e0, vmul(dir, vdot(e0, dir))));
    this.swordQ = qlookZ(dir, this.edge);
  }
  // a hanging thing: a weight on a short line, pulled gently back to how it was sewn on
  swing(q, dt) {
    const { P, R: Rr, b: J } = this,
      A = vadd(P[q.par], qrot(Rr[q.par], vsub(q.p, J[q.par]))),
      rest = qrot(Rr[q.par], [0, -1, 0]),
      N = 2,
      h = min(dt, 0.04) / N;
    if (!q.t || vdist(q.t, A) > 1) {
      q.t = vmad(A, rest, q.l);
      q.o = q.t.slice();
    }
    if (h <= 0) return;
    const dr = exp(-q.d * h),
      kr = 1 - exp(-q.k * h);
    for (let n = 0; n < N; n++) {
      const v = vmul(vsub(q.t, q.o), dr);
      q.o = q.t.slice();
      q.t = vadd(q.t, v);
      q.t[1] -= 9.8 * h * h;
      const r = vmad(A, rest, q.l);
      q.t = vlerp(q.t, r, kr);
      let d = vnorm(vsub(q.t, A));
      const c = vdot(d, rest);
      if (c < cos(q.m)) {
        const side = vnorm(vsub(d, vmul(rest, c)));
        d = vadd(vmul(rest, cos(q.m)), vmul(side, sin(q.m)));
      }
      q.t = vmad(A, d, q.l);
    }
    // nothing hangs into the body: keep it on the outside of its pivot
    const d = vnorm(vsub(q.t, A));
    Rr[q.i] = qmul(qfromTo(rest, d), Rr[q.par]);
    P[q.i] = A;
  }
  upload(row) {
    for (let i = 0; i < this.n; i++) R.setBone(row, i, this.R[i], this.P[i], this.b[i]);
  }
  // world position of a bind-space point rigidly attached to bone i
  attach(i, p) {
    return vadd(this.P[i], qrot(this.R[i], vsub(p, this.b[i])));
  }
}
