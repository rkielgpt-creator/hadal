// ───────────────────────── the Fathomer's skeleton ─────────────────────────
// Takes a pose (control channels, see anim.js) and two feet already placed in the world (see gait.js) and poses the bones.
// On top of a plain humanoid it has: hips that sink until both soles reach the ground, soles that lie on slopes, a left hand that can
// join the right on the grip (channel x1), shoulders that breathe, and hanging things (leads, rope tail, kelp) that swing.
const HDANGLE = [
  // bone, parent, pivot (bind), length, stiffness toward rest, drag, how far it may swing (rad), out: which way his body does not lie behind it
  { i: 22, par: 1, p: [-0.178, 1.02, 0.105], l: 0.19, k: 3, d: 1.5, m: 0.95 },
  { i: 23, par: 1, p: [0.2, 1.03, 0.045], l: 0.17, k: 4, d: 1.7, m: 0.95 },
  { i: 24, par: 1, p: [0.12, 1.02, 0.178], l: 0.22, k: 3, d: 2.2, m: 0.95 },
  { i: 25, par: 1, p: [-0.09, 1.02, -0.19], l: 0.16, k: 7, d: 2.4, m: 0.7 },
  { i: 26, par: 3, p: [0.0, 1.5, -0.13], l: 0.3, k: 3, d: 4, m: 0.55, out: [0, 0, -1] },
  { i: 27, par: 3, p: [0.17, 1.5, -0.1], l: 0.28, k: 2.8, d: 3.8, m: 0.55, out: [0.34, 0, -0.94] },
  { i: 28, par: 3, p: [-0.17, 1.5, -0.1], l: 0.28, k: 3.3, d: 4, m: 0.55, out: [-0.34, 0, -0.94] },
];
const HBLADE = 1.3; // from the middle of the grip to the point
// what his arms and what hangs from him are worked out in: never kept. And four places on him that are only ever read
const HR_PIN = [0, 0, 0], HR_T = [0, 0, 0], HR_D = [0, 0, 0], HR_REST = [0, 0, 0], HR_Q = [0, 0, 0, 1], HR_Q2 = [0, 0, 0, 1],
  HR_HIP = [0, 0, 0], HR_W = [0, 0, 0], HR_CHD = [0, 0, 0], HR_G = [0, 0, 0], HR_FW = [0, 0, 0], HR_Q3 = [0, 0, 0, 1], HR_QB0 = [0, 0, 0, 1],
  HR_QB = [0, 0, 0, 1], HR_QA = [0, 0, 0, 1], V_FWD = [0, 0, 1],
  HR_A = [
    { a: null, fq: null, fq0: [0, 0, 0, 1] },
    { a: null, fq: null, fq0: [0, 0, 0, 1] },
  ],
  HR_F0 = [0, 0.95, 0], HR_F1 = [0, 1.4, 0], HR_F2 = [0, 1.7, 0], HR_F3 = [0, 1.74, 0.07];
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
    bindGrip(this.arms[0], bones[9], this.gripL);
    bindGrip(this.arms[1], bones[13], this.gripR);
    this.legs = [limb(14, 15, 16, [0, 0, -1]), limb(18, 19, 20, [0, 0, -1])];
    this.edge = [0, 1, 0];
    this.swordQ = Q();
    this.swordP = [0, 0, 0];
    this.swordD = [0, 0, 1];
    this.lampP = [0, 0, 0];
    this.lampD = [0, 0, 1];
    this.feet = [0, 1].map(() => ({ w: [0, 0, 0], gy: 0, lift: 0, yaw: 0, pit: 0, sp: 0, sr: 0 }));
    this.ground = o.ground || (() => 0);
    this.react = { q: Q(), p: [0, 0, 0] };
    this.sink = 0;
    this.breath = 0;
    this.look = null;
    this.lookW = 0;
    this.ly = { x: 0, v: 0 };
    this.lp = { x: 0, v: 0 };
    this.bulk = new Bulk();
    this.onSh = 0; // 1: the anchor is on his shoulder
    this.free = 0; // 1: the anchor is out of his hand, and the hand may turn as it likes
    this.aim = 0; // 1: the blade has to go exactly where the pose says, whatever it passes through
    this.reach = 0;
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
  // q: turned how, as its parent sees it. (The bones are written in place: ownOf in core/anim.js)
  fk(i, par, q) {
    const M = this.mine || ownOf(this);
    this.P[i] = this.attachTo(M.P[i], par, this.b[i]);
    this.R[i] = qmulTo(M.R[i], this.R[par], q);
  }
  // s: 0 left, 1 right. G: where the grip should be, dir: where the fist's tunnel points
  // hold, hang: see reachGrip
  arm(s, G, dir, el, qA, dt, hold, hang) {
    const { P, R: Rr, b: J } = this,
      M = this.mine || ownOf(this),
      cl = s ? 10 : 6,
      ua = cl + 1,
      rig = this.arms[s],
      sx = s ? -1 : 1;
    // the shoulder rises and rolls toward where the hand goes, more so when it goes up
    const S0 = boneRideTo(HR_T, P, Rr, J, 3, ua),
      aim = vnormTo(HR_T, vsubTo(HR_T, G, S0)),
      up = sat(aim[1] * 1.4),
      qs = qslerpTo(HR_Q, QID, qfromToTo(HR_Q, qrotTo(HR_D, Rr[3], rig.a), aim), 0.22 + 0.16 * up);
    P[cl] = boneRideTo(M.P[cl], P, Rr, J, 3, cl);
    Rr[cl] = qmulTo(M.R[cl], qmulTo(HR_Q, qs, Rr[3]), qaxisTo(HR_Q2, 0, 0, 1, sx * this.breath * 0.05));
    const S = boneRideTo(M.P[ua], P, Rr, J, cl, ua),
      pole = HR_D;
    pole[0] = sx * (0.55 + 0.5 * sin(el));
    pole[1] = -0.75 * cos(el);
    pole[2] = -0.62 + 0.3 * sin(el);
    return reachGrip(this, s, G, S, dir, qrotTo(pole, qA, pole), dt, hold, hang);
  }
  // what is in the way of his hands: trunk, helmet and visor, thighs, shins
  fill() {
    const P = this.P,
      b = this.bulk;
    b.clear();
    b.put(this.attachTo(HR_T, 1, HR_F0), this.attachTo(HR_D, 3, HR_F1), 0.185);
    b.put(this.attachTo(HR_T, 5, HR_F2), this.attachTo(HR_D, 5, HR_F3), 0.135);
    b.put(P[14], P[15], 0.095);
    b.put(P[15], P[16], 0.08);
    b.put(P[18], P[19], 0.095);
    b.put(P[19], P[20], 0.08);
  }
  // F: two feet {w, gy, lift, yaw, pit, sp, sr}
  solve(p, dt, F = this.feet) {
    const g = GROUPS,
      M = this.mine || ownOf(this),
      at = (k, i = 0) => p[g[k].o + i],
      qy = qaxisTo(M.R[0], 0, 1, 0, this.yaw),
      J = this.b,
      P = this.P,
      Rr = this.R,
      H = this.hipH;
    this.feet = F;
    const air = clamp(at('air'), 0, 1),
      bp = at('body');
    // body frame: pitch the whole figure about its centre (rolls, falls)
    const cy = H - at('cy'),
      qb = qaxisTo(HR_QB0, 1, 0, 0, bp),
      ys = sin(this.yaw),
      yc = cos(this.yaw),
      pos = this.pos,
      // the place in o, which is not kept, pitched about the centre and put into the world
      body = o => {
        o[1] -= H;
        if (abs(bp) > 1e-4) qrotTo(o, qb, o);
        const rx = o[0],
          ry = o[1] + cy,
          rz = o[2];
        o[0] = pos[0] + yc * rx + ys * rz;
        o[1] = pos[1] + ry;
        o[2] = pos[2] - ys * rx + yc * rz;
        return o;
      },
      qB = qmulTo(HR_QB, qy, qb),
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
    const hip = HR_HIP;
    hip[0] = at('hip', 0);
    hip[1] = H + at('hip', 1) + this.sink;
    hip[2] = at('hip', 2);
    body(hip);
    Rr[1] = qmulTo(M.R[1], rq, qmulTo(HR_Q, qB, qeulerTo(HR_Q, at('hipR', 0), at('hipR', 1), at('hipR', 2))));
    // feet to ankles, before the hips settle, so that a long lunge lowers the body instead of tearing the back foot off the floor
    const A = HR_A;
    for (let s = 0; s < 2; s++) {
      const ft = s ? 20 : 16,
        to = ft + 1,
        f = F[s],
        fq0 = qmulTo(A[s].fq0, qaxisTo(HR_Q, 0, 1, 0, f.yaw), qmulTo(HR_Q2, qaxisTo(HR_Q2, 1, 0, 0, f.sp * (1 - air)), qaxisTo(HR_Q3, 0, 0, 1, f.sr * (1 - air)))),
        pq = qaxisTo(HR_Q, 1, 0, 0, f.pit),
        w = vcopy(HR_W, f.w);
      let fq = qmulTo(M.R[ft], fq0, pq);
      if (air > 0) {
        HR_T[0] = at(s ? 'rf' : 'lf', 0);
        HR_T[1] = at(s ? 'rf' : 'lf', 1);
        HR_T[2] = at(s ? 'rf' : 'lf', 2);
        vlerpTo(w, w, body(HR_T), air);
        fq = qslerp(fq, qmul(qmul(qB, qaxis(0, 1, 0, at(s ? 'rfR' : 'lfR', 0))), pq), air);
      }
      const ank = J[ft];
      let a;
      if (f.pit > 0) {
        HR_T[0] = J[to][0] - J[ft][0];
        HR_T[1] = 0;
        HR_T[2] = J[to][2] - J[ft][2];
        HR_D[0] = ank[0] - J[to][0];
        HR_D[1] = ank[1];
        HR_D[2] = ank[2] - J[to][2];
        a = vaddTo(M.P[ft], vaddTo(HR_T, w, qrotTo(HR_T, fq0, HR_T)), qrotTo(HR_D, fq, HR_D));
      } else {
        HR_T[0] = HR_T[2] = 0;
        HR_T[1] = ank[1];
        a = vaddTo(M.P[ft], w, qrotTo(HR_T, fq, HR_T));
      }
      if (air > 0) vlerpTo(a, a, w, air);
      A[s].a = a;
      A[s].fq = fq;
    }
    if (air < 0.5) {
      const mx = (this.len.th + this.len.sh) * 0.992;
      let low = 0;
      for (let s = 0; s < 2; s++) {
        if (F[s].lift > 0.02) continue;
        const T = vaddTo(HR_T, hip, qrotTo(HR_T, Rr[1], vsubTo(HR_T, J[s ? 18 : 14], J[1]))),
          h = hyp(A[s].a[0] - T[0], A[s].a[2] - T[2]),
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
    P[1] = vaddTo(M.P[1], hip, rp);
    P[0] = vcopy(M.P[0], this.pos);
    Rr[0] = qy;
    const br = this.breath * 0.022;
    this.fk(2, 1, qeulerTo(HR_Q, at('ch', 0) * 0.42 - br * 0.5, at('ch', 1) * 0.42, at('ch', 2) * 0.42));
    this.fk(3, 2, qeulerTo(HR_Q, at('ch', 0) * 0.58 - br, at('ch', 1) * 0.58, at('ch', 2) * 0.58));
    // head: authored pose plus a look that arrives a little late and settles
    let ly = 0,
      lp = 0;
    if (this.look && this.lookW > 0.01) {
      const hp = boneRideTo(HR_T, P, Rr, J, 3, 5),
        l = qrotTo(HR_T, qconjTo(HR_Q, Rr[3]), vsubTo(HR_T, this.look, hp)),
        a = atan2(l[0], l[2]);
      if (abs(a) < 2.2) {
        ly = clamp(a, -1.2, 1.2);
        lp = clamp(-atan2(l[1], hyp(l[0], l[2])), -0.7, 0.6);
      }
    }
    const ldt = min(dt, 0.04);
    spring(this.ly, ly * this.lookW, 9, 0.85, ldt);
    spring(this.lp, lp * this.lookW, 9, 0.85, ldt);
    const hw = 1 - 0.75 * this.lookW,
      hq = qeulerTo(HR_Q, (at('hd', 0) + this.lp.x) * 0.5, (at('hd', 1) * (this.look ? hw : 1) + this.ly.x) * 0.5, at('hd', 2) * 0.5);
    this.fk(4, 3, hq);
    this.fk(5, 4, hq);
    // legs
    for (let s = 0; s < 2; s++) {
      const th = s ? 18 : 14,
        ft = th + 2,
        to = th + 3,
        f = F[s],
        sx = s ? -1 : 1,
        { a, fq, fq0 } = A[s];
      const T = boneRideTo(M.P[th], P, Rr, J, 1, th);
      HR_T[0] = sx * 0.2;
      HR_T[1] = 0.12;
      HR_T[2] = 1;
      let pole = qrotTo(HR_T, fq0, HR_T);
      if (air > 0) pole = vlerp(pole, qrot(qB, [sx * 0.3, 0.1, 1]), air);
      P[ft] = limbIK(this, T, a, this.len.th, this.len.sh, pole, this.legs[s], th, th + 1);
      Rr[ft] = fq;
      P[to] = vaddTo(M.P[to], P[ft], qrotTo(HR_T, fq, vsubTo(HR_T, J[to], J[ft])));
      Rr[to] = f.pit > 0 ? qmulTo(M.R[to], fq0, qaxisTo(HR_Q, 1, 0, 0, f.pit * 0.15)) : fq;
    }
    this.fill();
    // arms: targets ride on the chest position but keep the character's heading, so blade arcs stay exactly as authored
    HR_CHD[0] = HR_CHD[2] = 0;
    HR_CHD[1] = J[3][1];
    const chD = vmulTo(HR_CHD, vsubTo(HR_CHD, P[3], body(HR_CHD)), 0.85),
      qA = qmulTo(HR_QA, rq, qB);
    // where a hand belongs: in HR_G, for both of them one after the other, since reachGrip only reads it
    const target = k => {
      const G = HR_G;
      G[0] = at(k, 0);
      G[1] = J[3][1] + at(k, 1);
      G[2] = at(k, 2);
      vaddTo(G, body(G), chD);
      if (rq[3] < 0.99999) vaddTo(G, P[1], qrotTo(HR_T, rq, vsubTo(HR_T, G, P[1])));
      return G;
    };
    const point = k => {
      const y = at(k, 0),
        t = at(k, 1);
      HR_T[0] = sin(y) * cos(t);
      HR_T[1] = sin(t);
      HR_T[2] = cos(y) * cos(t);
      return qrot(qA, HR_T);
    };
    const fw = qrotTo(HR_FW, qA, V_FWD),
      rh = target('rh'),
      sw = point('sw');
    let GR = this.bulk.off(rh, 0.055, fw),
      dir = sw;
    if (this.free < 1) {
      dir = this.bulk.lean(GR, sw, -0.24, HBLADE, 0.03);
      if ((this.onSh = damp(this.onSh, this.flat ? 1 : 0, 12, dt)) >= 0.01) dir = perch(GR, dir, this.attach(3, [-0.24, 1.585, 0]), this.onSh);
      if (this.aim > 0) {
        GR = vlerp(GR, rh, this.aim);
        dir = swing(dir, sw, this.aim);
      }
      dir = this.rest(GR, dir, sat(at('x2')), 1 - air);
    }
    this.arms[1].firm = this.aim;
    const Ga = this.arm(1, GR, dir, at('re'), qA, dt, 1 - this.free, sw);
    this.swordP = Ga;
    this.swordD = dir;
    turnEdge(this, dir, dt, qy);
    // the left hand: holding the lantern, or closed round the end of the grip under the right
    const two = sat(at('x1'));
    const la = point('la');
    let GL = this.bulk.off(target('lh'), 0.055, fw);
    // the left hand holds the end of the grip; hauling, it reaches past the right and takes the chain
    this.reach = damp(this.reach, this.haul ? 1 : 0, 14, dt);
    if (two > 0.001) GL = vlerp(GL, vmad(Ga, dir, lerp(-0.15, 0.21, this.reach)), two);
    this.lampP = this.arm(0, GL, dir, at('le'), qA, dt, two > 0.001 ? two : 0, la);
    this.lampD = two > 0.001 ? swing(la, dir, two) : la;
    // and his arms are in the way of what hangs from them
    this.bulk.put(P[7], P[8], 0.07);
    this.bulk.put(P[11], P[12], 0.075);
    this.bulk.put(P[12], P[13], 0.06);
    for (const q of this.sw) this.swing(q, dt);
  }
  // tip: 1 lets the point of the blade rest on the floor. It never goes through the floor in any case, except to bite
  rest(G, dir, tip, k) {
    const u = HBLADE * 0.8,
      gy = this.ground(G[0] + dir[0] * u, G[2] + dir[2] * u);
    this.tipGap = G[1] + dir[1] * HBLADE - gy;
    if (tip > 0.01) {
      dir = vnorm(vlerp(dir, tilt(G, dir, HBLADE, gy + 0.015), tip * k));
      this.tipGap = lerp(this.tipGap, 0, tip * k);
    }
    return above(G, dir, HBLADE, gy - (this.dig || 0.05), 1 - k);
  }
  // a hanging thing: a weight on a short line, pulled gently back to how it was sewn on
  swing(q, dt) {
    // q.t and q.o belong to q alone and are written where they are; the rest is scratch
    const { P, R: Rr, b: J } = this,
      M = this.mine,
      A = vaddTo(HR_PIN, P[q.par], qrotTo(HR_T, Rr[q.par], vsubTo(HR_T, q.p, J[q.par]))),
      rest = qrotTo(HR_REST, Rr[q.par], V_DOWN),
      N = 2,
      h = min(dt, 0.04) / N;
    if (!q.t || vdist(q.t, A) > 1) {
      q.t = vmad(A, rest, q.l);
      q.o = q.t.slice();
      q.gone = 0;
    }
    if (h <= 0) return;
    // what lies on his back is lifted by the air when he runs, and slaps down again
    let lift = 0;
    if (q.out) {
      const v = P[q.i] ? min(vdist(A, P[q.i]) / dt, 7) : 0;
      q.gone += dt * (2 + 1.4 * v);
      lift = 0.55 * v * v * max(0, 0.45 + n1(q.gone + 9 * q.i)) * h * h;
      qrotTo(HR_W, Rr[q.par], q.out);
    }
    const dr = exp(-q.d * h),
      kr = 1 - exp(-q.k * h);
    const t = q.t,
      o = q.o,
      l = q.l;
    for (let n = 0; n < N; n++) {
      const v0 = (t[0] - o[0]) * dr,
        v1 = (t[1] - o[1]) * dr,
        v2 = (t[2] - o[2]) * dr;
      o[0] = t[0];
      o[1] = t[1];
      o[2] = t[2];
      t[0] = t[0] + v0;
      t[1] = t[1] + v1;
      t[2] = t[2] + v2;
      t[1] -= 9.8 * h * h;
      if (lift) vmadTo(t, t, HR_W, lift);
      const r0 = A[0] + rest[0] * l,
        r1 = A[1] + rest[1] * l,
        r2 = A[2] + rest[2] * l;
      t[0] = t[0] + (r0 - t[0]) * kr;
      t[1] = t[1] + (r1 - t[1]) * kr;
      t[2] = t[2] + (r2 - t[2]) * kr;
      const d = vnormTo(HR_D, vsubTo(HR_D, t, A));
      if (q.out) {
        const into = vdot(d, HR_W);
        if (into < 0) vnormTo(d, vmadTo(d, d, HR_W, -into));
      }
      const c = vdot(d, rest);
      if (c < cos(q.m)) {
        const side = vnormTo(HR_T, vsubTo(HR_T, d, vmulTo(HR_T, rest, c))),
          cm = cos(q.m),
          sm = sin(q.m);
        d[0] = rest[0] * cm + side[0] * sm;
        d[1] = rest[1] * cm + side[1] * sm;
        d[2] = rest[2] * cm + side[2] * sm;
      }
      t[0] = A[0] + d[0] * l;
      t[1] = A[1] + d[1] * l;
      t[2] = A[2] + d[2] * l;
    }
    // nothing hangs into the body: keep it on the outside of its pivot
    const d = vnormTo(HR_D, vsubTo(HR_D, t, A));
    // (what he puts on later, a sinker, comes with lists of its own)
    Rr[q.i] = qmulTo(M.R[q.i] || (M.R[q.i] = [0, 0, 0, 1]), qfromToTo(HR_Q, rest, d), Rr[q.par]);
    P[q.i] = vcopy(M.P[q.i] || (M.P[q.i] = [0, 0, 0]), A);
  }
  upload(row) {
    for (let i = 0; i < this.n; i++) R.setBone(row, i, this.R[i], this.P[i], this.b[i]);
  }
  // world position of a bind-space point rigidly attached to bone i
  attach(i, p) {
    // one list (the answer) instead of three, the same sums
    const b = this.b[i],
      P = this.P[i],
      q = this.R[i],
      x = q[0],
      y = q[1],
      z = q[2],
      w = q[3],
      v0 = p[0] - b[0],
      v1 = p[1] - b[1],
      v2 = p[2] - b[2],
      tx = 2 * (y * v2 - z * v1),
      ty = 2 * (z * v0 - x * v2),
      tz = 2 * (x * v1 - y * v0);
    return [P[0] + (v0 + w * tx + y * tz - z * ty), P[1] + (v1 + w * ty + z * tx - x * tz), P[2] + (v2 + w * tz + x * ty - y * tx)];
  }
  // the same into o, for a place that is read at once or that is the caller's alone
  attachTo(o, i, p) {
    return boneAt(o, this.P[i], this.R[i], p, this.b[i]);
  }
}
