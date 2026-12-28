// ───────────────────────── how a Gleaner hangs together ─────────────────────────
// A net has no joints. There are six laid ropes with the pull of the floats at one end of them and hands at the other, and all the rest hangs from those. NetBody works
// out where everything goes, from where the crown is, where its hands stand, and what the two in front are told to do. Nearly all of it is weight and water: the bundle
// swings from the crown, the sheets of net billow between the ropes, and whatever is struck goes the way it was struck.
// Its bones, and which way its ropes run, are written at the top of gleaner.js
const GLE_GAPS = [[0, 2], [2, 4], [4, 5], [5, 3], [3, 1]], // the ropes that each sheet hangs between. The way in, in front, stands open
  GLE_LONG = 2.165, // from the crown to the end of a rope that is pulled straight
  GLE_TOP = [0, 2.53, 0],
  GLE_DOWN = [0, -1, 0];
// how far a bunch of hands opens. -1 a fist, 0 at rest, 1 spread like a star: degrees, from the way the rope runs, of the forearms, the hands, and the bend of the fingers
const GLE_GRASP = [[4, -6, 64], [14, 24, 22], [58, 80, -6]],
  gleGrasp = (open, i) => (open < 0 ? lerp(GLE_GRASP[1][i], GLE_GRASP[0][i], min(1, -open)) : lerp(GLE_GRASP[1][i], GLE_GRASP[2][i], min(1, open))) * D2R;
// something with weight on the end of a spring. k: how stiff, c: how thick the water is
const pullTo = (o, to, k, c, h) => {
  for (let i = 0; i < 3; i++) {
    o.v[i] += ((to[i] - o.p[i]) * k - o.v[i] * c) * h;
    o.p[i] += o.v[i] * h;
  }
};
const weighed = () => ({ p: [0, 0, 0], v: [0, 0, 0] });
// a turn about a line that is given as it lay in the sculpture, for something that has been turned by q since
const turnOn = (q, a, by) => {
  const v = qrot(q, a);
  return qaxis(v[0], v[1], v[2], by);
};

class NetBody {
  constructor(sk, grips, seed) {
    const b = sk.b,
      dir = (i, j) => vnorm(vsub(b[j], b[i])),
      half = (i, j, k) => vnorm(vadd(dir(i, j), dir(j, k)));
    this.sk = sk;
    this.seed = seed;
    this.turns = grips;
    this.fresh = true;
    this.sink = 0; // how far the ropes that stand have pulled the crown down
    this.swing = { ...weighed(), a: [0, 0], x: [0, 0], w: [0, 0], b: [0, 0], bw: [0, 0], y: 0, yw: 0, tip: PI };
    this.ropes = GLE_ANG.map((a, i) => {
      const n = GLB.ropes[i],
        front = i < 2,
        arm = j => {
          const e = front ? n + 5 + 5 * j : n + 4,
            h = front ? e + 1 : n + 5,
            s = vnorm([b[h + 1][0] - b[h][0], 0, b[h + 1][2] - b[h][2]]),
            fore = dir(e, h);
          return { e, h, k: h + 1, f: front ? h + 2 : -1, t: front ? h + 3 : h + 2, fore, len: vdist(b[e], b[h]), s, ax: [-s[2], 0, s[0]], rest: acos(-fore[1]), n: i * 3 + j };
        };
      return {
        i, n, front,
        out: [sin(a), 0, cos(a)],
        home: [sin(a) * GLE_RING, 0, cos(a) * GLE_RING],
        way: [dir(n, n + 1), half(n, n + 1, n + 2), half(n + 1, n + 2, n + 3), half(n + 2, n + 3, n + 4), dir(n + 3, n + 4)], // how it runs at each of its joints, as modelled
        l1: vdist(b[n], b[n + 2]),
        l2: vdist(b[n + 2], b[n + 4]),
        x: [weighed(), weighed(), weighed(), weighed()], // bow, knee, shin, and its end when nothing holds that down
        d: weighed(), // and the way that its hands point then
        c: [0, 0, 0],
        arms: (front ? [0, 1, 2] : [0]).map(arm),
        toe: 0, // how far it is up on its fingers
        limp: null, // a rope and nothing more, once it is dead
      };
    });
    this.webs = GLE_GAPS.map(([i, j], g) =>
      [0, 1, 2].map(k => {
        const w = GLB.web + g * 3 + k,
          A = b[GLB.ropes[i] + 1 + k],
          B = b[GLB.ropes[j] + 1 + k];
        return { ...weighed(), w, A: GLB.ropes[i] + 1 + k, B: GLB.ropes[j] + 1 + k, off: vsub(b[w], vlerp(A, B, 0.5)), yaw: yawOf(A, B), wide: vdist(A, B), q: null };
      }),
    );
    this.webs.forEach((L, g) => L.forEach((o, k) => (o.q = qconj(this.lie(b, g, k)))));
    const tail = (from, at, first, n, o) => new Tail(sk, from, at, first, n, b.slice(first, first + n).reduce((s, p, i, L) => s + (i ? vdist(p, L[i - 1]) : 0), 0), { round: true, rest: true, ...o });
    this.hairs = GLB.hair.map((h, i) => tail(i ? 6 : GLB.face, b[h], h, 3, { r: 0.02, grav: -6, drag: 4, stir: 0.1 }));
    this.limps = GLB.limp.map(h => tail(GLB.belly, b[h], h, 3, { r: 0.05, grav: -9, drag: 2.2, stir: 0.02 }));
    this.ends = [0, 4, 1, 2].map((g, i) => tail(GLB.web + g * 3 + 1, b[GLB.ends + i * 2], GLB.ends + i * 2, 2, { r: 0.04, grav: -10, drag: 1.4, stir: 0.04 }));
    this.floats = Array.from({ length: 7 }, (_, i) => {
      const m = GLB.floats + i * 2,
        s = new Strand(3, vdist(GLE_TOP, b[m]) + vdist(b[m], b[m + 1]), { r: 0.06 });
      return { m, s, long: s.l, way: dir(m, m + 1), sd: seed + i * 3.1, free: 0, late: 1.7 + 1.4 * abs(n1(seed + i * 7.7)) };
    });
  }
  // which way joint k of sheet g lies: across from rope to rope, and down
  lie(P, g, k) {
    const o = this.webs[g][k],
      up = k ? P[o.w - 1] : P[GLB.crown],
      on = k < 2 ? P[o.w + 1] : P[o.w],
      y = vnorm(vsub(up, on)),
      x = vsub(P[o.B], P[o.A]),
      z = vnorm(vcross(x, y));
    return qbasis(vcross(y, z), y, z);
  }
  update(dt, o) {
    this.hub(o);
    this.bundle(dt, o);
    let more = -1;
    for (const r of this.ropes) more = max(more, this.rope(r, dt, o));
    // with its hands far out it hangs lower between them: a rope is only so long
    this.sink = this.fresh ? 0 : damp(this.sink, clamp(this.sink + more, 0, 0.55), more > 0 ? 20 : 6, dt);
    this.sheets(dt, o);
    this.hangers(dt, o);
    for (let i = 0; i < this.turns.length; i++) {
      const a = this.turns[i],
        k = clamp(o.let * 1.25 - 0.25 * abs(n1(this.seed + i * 5.3)) + 0.1 * max(0, drift(o.t * 0.5 + i * 9.1)), 0, 1);
      this.sk.L[GLB.grips + i] = qaxis(a[0], a[1], a[2], -1.35 * k);
    }
    this.sk.fk(GLB.grips, GLB.grips + this.turns.length);
    this.fresh = false;
  }
  // the crown, and where the floats have it
  hub(o) {
    const K = this.sk;
    K.root([o.pos[0], o.floor, o.pos[2]], qaxis(0, 1, 0, o.yaw));
    K.T[1] = [o.crown[0], o.crown[1] - this.sink, o.crown[2]];
    K.bend(1, o.tilt[0], o.turn, o.tilt[1]);
    K.fk(1, 2);
  }
  // the bundle, and those who sleep in it. It hangs, so it is always late: behind when the crown sets off, on past it when that stops
  bundle(dt, o) {
    const K = this.sk,
      S = this.swing;
    K.T[2] = [0, -o.drop, 0];
    K.fk(2, 3);
    const A = K.P[2],
      s = sin(o.yaw),
      c = cos(o.yaw),
      wx = c * o.swing[1] + s * o.swing[0],
      wz = c * o.swing[0] - s * o.swing[1];
    if (this.fresh) {
      vcopy(S.p, A);
      S.v.fill(0);
      S.a.fill(0);
      S.x = [wx, wz];
      S.w.fill(0);
      S.b.fill(0);
      S.bw.fill(0);
      S.y = o.yaw;
      S.yw = 0;
    } else if (dt > 1e-4) {
      const k = 1 - exp(-26 * dt),
        N = dt > 0.018 ? 2 : 1,
        h = min(dt, 0.04) / N;
      for (const [i, j] of [[0, 0], [1, 2]]) {
        const v = clamp((A[j] - S.p[j]) / dt, -12, 12);
        S.a[i] += (clamp((v - S.v[j]) / dt, -45, 45) - S.a[i]) * k;
        S.v[j] = v;
      }
      vcopy(S.p, A);
      for (let n = 0; n < N; n++) {
        for (let i = 0; i < 2; i++) {
          const f = -12.5 * (S.x[i] - (i ? wz : wx)) - 1.25 * S.w[i] - S.a[i] * 0.95;
          S.w[i] += f * h;
          S.x[i] = clamp(S.x[i] + S.w[i] * h, -0.8, 0.8);
          S.bw[i] += (-38 * S.b[i] - 2.6 * S.bw[i] - S.a[i] * 0.7) * h;
          S.b[i] = clamp(S.b[i] + S.bw[i] * h, -0.4, 0.4);
        }
        S.yw += (wrapA(o.yaw + o.turn * 0.8 - S.y) * 27 - S.yw * 3) * h;
        S.y += S.yw * h;
      }
    }
    // let down to the floor it comes to rest on it, and lies over
    const high = A[1] - o.floor,
      a = acos(clamp((high - 0.3) / 0.98, 0, 1));
    if (a < 0.02) S.tip = hypot(S.x[0], S.x[1]) > 0.12 ? atan2(S.x[0], S.x[1]) : o.yaw + PI + 0.4 * n1(this.seed);
    const d = vnorm([sin(a) * sin(S.tip) + S.x[0] * cos(a), -cos(a), sin(a) * cos(S.tip) + S.x[1] * cos(a)]),
      R2 = qmul(qfromTo(GLE_DOWN, d), qaxis(0, 1, 0, S.y));
    K.L[2] = qmul(qconj(K.R[1]), R2);
    K.fk(2, 3);
    K.L[3] = qmul(qmul(qconj(K.R[2]), qfromTo(GLE_DOWN, vnorm([S.b[0], -1, S.b[1]]))), K.R[2]);
    const t = o.t,
      n = (k, f) => drift(t * f + this.seed + k * 31.7),
      F = o.face;
    // asleep, and dreaming. Hers is the one that knows you are there
    K.bend(4, 0.07 * n(1, 0.3) - F[0] * F[2] - 0.32 * F[0], F[0] * F[1] + 0.08 * n(2, 0.24), 0.06 * n(3, 0.2) + 0.16 * F[0] * n(4, 0.5));
    K.bend(5, 0.07 * n(5, 0.27) + 0.06 * o.stir, 0.09 * n(6, 0.22), 0.06 * n(7, 0.25));
    K.bend(6, 0.06 * n(8, 0.31), 0.08 * n(9, 0.21) - 0.08 * o.stir, 0.06 * n(10, 0.23));
    K.fk(3, 7);
  }
  // one rope, from the crown to its hands. Returns how much lower the crown would have to be for it to reach
  rope(r, dt, o) {
    const K = this.sk,
      { P, R, b } = K,
      n = r.n,
      f = o.F[r.i],
      arm = r.front ? o.hands[r.i] : null,
      cast = o.cast,
      cut = !!o.lost[GLE_PARTS[r.i]], // nothing at the end of it any more
      w = arm ? arm.w * (1 - cast) : 0,
      N = dt > 0.018 ? 2 : 1,
      h = min(dt, 0.04) / N,
      t = o.t;
    K.fk(n, n + 1);
    const H = P[n];
    // where it stands, or where it is told to
    const gy = w > 0 ? lerp(f.p[1], World.height(arm.at[0], arm.at[2]), w) : f.p[1],
      at = w > 0 ? [lerp(f.p[0], arm.at[0], w), gy, lerp(f.p[2], arm.at[2], w)] : f.p,
      yaw = w > 0 ? f.yaw + wrapA(o.yaw + arm.yaw - f.yaw) * w : f.yaw,
      qy = qaxis(0, 1, 0, yaw),
      up = f.up * (1 - w),
      fly = max(cast, sat(o.air * 6)),
      free = cut ? 1 : max(w * (arm ? 1 - arm.flat : 0), (1 - w) * 0.85 * sat(f.up / 0.13), fly),
      place = p => {
        const q = rotY([p[0] - r.home[0], p[1], p[2] - r.home[2]], yaw);
        return [at[0] + q[0], at[1] + p[1] + up, at[2] + q[2]];
      };
    // the hands flat on the floor. The heels of them come up first, and before that it goes up on its fingers rather than be pulled over
    const heel = clamp(max(0, f.pit) * (1 - w) + r.toe, 0, 1.05),
      W = [],
      Rh = [];
    for (const a of r.arms) {
      const q = heel > 0.001 ? qmul(turnOn(qy, a.ax, -heel), qy) : qy,
        kn = place(b[a.k]);
      Rh.push(q);
      W.push(vsub(kn, qrot(q, vsub(b[a.k], b[a.h]))));
    }
    const rise = W[0][1] - up - at[1] - b[r.arms[0].h][1];
    let C;
    if (r.front) {
      C = place(b[n + 4]);
      C[1] += rise;
    } else {
      const a = r.arms[0],
        q = rotY(a.fore, yaw);
      C = vmad(W[0], q, -a.len);
    }
    {
      // it leans a little after the crown
      const q = rotY([b[n][0] - b[n + 4][0], 0, b[n][2] - b[n + 4][2]], yaw),
        k = r.front ? 0.09 : 0.2,
        x = clamp((H[0] - C[0] - q[0]) * k, -0.1, 0.1),
        z = clamp((H[2] - C[2] - q[2]) * k, -0.1, 0.1);
      C[0] += x;
      C[2] += z;
      if (!r.front) {
        const a = r.arms[0],
          d = vnorm(vsub(C, W[0]));
        C = vmad(W[0], d, a.len);
      }
    }
    if (cut) {
      const q = rotY(r.out, o.yaw + 0.2 * drift(t * 0.7 + r.i * 9));
      C = [H[0] + q[0] * 0.8, H[1] - 1.45 + 0.12 * drift(t * 0.9 + r.i * 5), H[2] + q[2] * 0.8];
    }
    if (w > 0) C = vlerp(C, [arm.at[0], lerp(arm.at[1], gy + b[n + 4][1], arm.flat), arm.at[2]], w);
    if (fly > 0) {
      // nothing holds it down: it trails under the crown, and is flung wide
      const c = P[1],
        a = o.yaw + GLE_ANG[r.i],
        q = lerp(0.42, 1.92, cast);
      C = vlerp(C, [c[0] + sin(a) * q, c[1] + lerp(-2.02, -0.62, cast) + 0.1 * sin(t * 8 + r.i * 2) * cast, c[2] + cos(a) * q], fly);
    }
    // no longer than it is. One that stands holds on, and it is the crown that gives
    let d = vsub(C, H),
      L = vlen(d);
    const over = L - GLE_LONG,
      need = free < 0.3 && !cut && !o.dead ? -d[1] - sqrt(max(0.1, GLE_LONG * GLE_LONG * 1.03 - d[0] * d[0] - d[2] * d[2])) : -1;
    r.toe = damp(r.toe, free < 0.3 ? clamp((over + 0.04) * 6, 0, 0.7) : 0, 16, dt);
    if (over > 0 && free >= 0.3) {
      C = vmad(H, d, GLE_LONG / L);
      d = vsub(C, H);
      L = GLE_LONG;
    }
    // the hand's end of it comes last, and the rest goes before
    const X = r.x,
      tip = X[3];
    if (this.fresh || dt <= 0) {
      vcopy(tip.p, C);
      tip.v.fill(0);
    } else if (free > 0) for (let i = 0; i < N; i++) pullTo(tip, C, 230, 15, h);
    else {
      for (let i = 0; i < 3; i++) tip.v[i] = clamp((C[i] - tip.p[i]) / max(dt, 0.004), -9, 9);
      vcopy(tip.p, C);
    }
    // and where the crown goes too fast for its hands, it drags them after it
    if (free > 0 && !this.fresh) {
      const e = vsub(tip.p, H),
        k = vlen(e) / (GLE_LONG * 1.06);
      if (k > 1) tip.p = vmad(H, e, 1 / k);
    }
    const E = free > 0 ? vlerp(C, tip.p, free) : C;
    // the bend of it: up and out, and round over its whole length
    const k = max(1, L / GLE_LONG),
      l1 = r.l1 * k,
      l2 = r.l2 * k,
      dn = vmul(d, 1 / max(L, 1e-4)),
      l = max(L, abs(l1 - l2) + 0.02),
      m = (l1 * l1 - l2 * l2 + l * l) / (2 * l),
      hh = sqrt(max(0, l1 * l1 - m * m)),
      o0 = rotY(r.out, o.yaw),
      a0 = lerp(1, 0.4, w),
      pole = [o0[0] * a0, lerp(0.45, 1, w), o0[2] * a0],
      u0 = vnorm(vmad(pole, dn, -vdot(pole, dn))),
      // a leg has its knee at the top. An arm carries its elbow out to the side, or under it
      e0 = arm ? arm.elbow * w * (r.i ? 1 : -1) : 0,
      p0 = e0 ? vmad(vmul(u0, cos(e0)), vcross(dn, u0), sin(e0)) : u0,
      knee = vmad(vmad(H, dn, m), p0, hh),
      e1 = vnorm(vsub(knee, H)),
      e2 = vnorm(vsub(C, knee)),
      n1_ = vnorm(vmad(p0, e1, -vdot(p0, e1))),
      n2_ = vnorm(vmad(p0, e2, -vdot(p0, e2))),
      off = vsub(E, C),
      to = [vmad(vlerp(H, knee, 0.4207), n1_, 0.1), knee, vmad(vmad(vlerp(knee, C, 0.5245), n2_, 0.068), off, 0.4)];
    if (o.limp > 0) this.slack(r, H, dt, o);
    else {
      for (let i = 0; i < 3; i++) {
        const q = X[i];
        if (this.fresh || dt <= 0) {
          vcopy(q.p, to[i]);
          q.v.fill(0);
        } else
          for (let j = 0; j < N; j++) {
            pullTo(q, to[i], [420, 300, 260][i], [20, 14, 13][i], h);
          }
        const u = vsub(q.p, to[i]),
          far = vlen(u);
        if (far > 0.32) q.p = vmad(to[i], u, 0.32 / far);
        // the knee is late as well, but no later than the rope lets it be
        if (i === 1)
          for (const [o_, l_] of [[H, l1], [E, l2], [H, l1]]) {
            const v = vsub(q.p, o_),
              e = vlen(v) / (l_ * 1.05);
            if (e > 1) q.p = vmad(o_, v, 1 / e);
          }
        P[n + 1 + i] = q.p;
      }
      vcopy(P[n + 4], E);
    }
    // how it runs at each joint, and each turned no further than it must be from the one before
    const T = [0, 1, 2, 3].map(i => vnorm(vsub(P[n + i + 1], P[n + i])));
    let q = R[n];
    for (let i = 0; i < 4; i++) {
      const a = i ? vnorm(vadd(T[i - 1], T[i])) : T[0];
      q = qmul(qfromTo(qrot(q, r.way[i]), a), q);
      R[n + i] = q;
    }
    const loose = max(free, o.limp),
      wayEnd = r.front ? r.way[4] : r.arms[0].fore;
    // the hands follow the end of the rope as that follows the rest
    const D = r.d;
    if (this.fresh || loose <= 0 || dt <= 0) {
      vcopy(D.p, T[3]);
      D.v.fill(0);
    } else for (let i = 0; i < N; i++) pullTo(D, T[3], 210, 13, h);
    const dir = vnorm(D.p),
      carried = qmul(qfromTo(qrot(q, wayEnd), dir), q),
      stood = r.front ? qmul(qfromTo(rotY(wayEnd, yaw), T[3]), qy) : qmul(qfromTo(rotY(wayEnd, yaw), vnorm(vsub(W[0], P[n + 4]))), qy);
    R[n + 4] = loose <= 0 ? stood : loose >= 1 ? carried : qslerp(stood, carried, loose);
    // and the hands themselves
    const open = arm ? lerp(arm.open, 0.9, cast) : lerp(o.wake * 0.2, 0.8, cast),
      Rc = R[n + 4];
    for (let j = 0; j < r.arms.length; j++) {
      const a = r.arms[j],
        z = this.seed + a.n * 17.3,
        n2 = drift(t * 0.7 + z),
        n3 = drift(t * 0.9 + z + 40),
        op = clamp(lerp(open, 0.35, o.limp) + 0.12 * n2, -1, 1),
        phi = gleGrasp(op, 0) + 0.08 * n3 * loose,
        th = gleGrasp(op, 1) + 0.16 * n2,
        curl = gleGrasp(op, 2) + 0.2 * n3,
        // drumming on the floor while it thinks
        tap = -0.4 * max(0, drift(t * 1.6 + z) - 0.35) * (1 - loose) * o.tap,
        E1 = r.front ? K.attach(n + 4, b[a.e]) : P[n + 4],
        ax = qrot(Rc, a.ax);
      if (r.front) vcopy(P[a.e], E1);
      let Q1 = Rh[j],
        Q2 = tap ? qmul(turnOn(qy, a.ax, -tap), qy) : qy,
        Q3 = Q2,
        V1 = W[j];
      if (loose > 0) {
        const Rf = r.front ? qmul(qaxis(ax[0], ax[1], ax[2], phi - a.rest), Rc) : Rc,
          Wf = vadd(E1, qrot(Rf, vsub(b[a.h], b[a.e]))),
          turn = v => qmul(qaxis(ax[0], ax[1], ax[2], v - PI / 2), Rc);
        V1 = loose >= 1 ? Wf : vlerp(V1, Wf, loose);
        Q1 = loose >= 1 ? turn(th) : qslerp(Q1, turn(th), loose);
        Q2 = loose >= 1 ? turn(th - curl) : qslerp(Q2, turn(th - curl), loose);
        Q3 = loose >= 1 ? turn(th - curl * 2) : qslerp(Q3, turn(th - curl * 2), loose);
        // not through the floor
        const low = gy + 0.055 - V1[1];
        if (low > -0.2) {
          if (low > 0) V1 = [V1[0], V1[1] + low, V1[2]];
          const e = qrot(Q1, a.s),
            g = smooth(-0.2, 0, low);
          if (e[1] < 0) {
            const q = qslerp(Q(), qfromTo(e, vnorm([e[0], max(0, 0), e[2] + 1e-4])), g);
            Q1 = qmul(q, Q1);
            Q2 = qmul(q, Q2);
            Q3 = qmul(q, Q3);
          }
        }
      }
      // an arm is no longer than it is
      const reach = vsub(V1, E1),
        long = vlen(reach);
      if (long > a.len * 1.05) V1 = vmad(E1, reach, (a.len * 1.05) / long);
      if (r.front) {
        const ref = loose <= 0 ? qy : loose >= 1 ? Rc : qslerp(qy, Rc, loose);
        R[a.e] = qmul(qfromTo(qrot(ref, a.fore), vnorm(vsub(V1, E1))), ref);
      }
      vcopy(P[a.h], V1);
      R[a.h] = Q1;
      vcopy(P[a.k], vadd(V1, qrot(Q1, vsub(b[a.k], b[a.h]))));
      R[a.k] = Q2;
      if (a.f > 0) {
        vcopy(P[a.f], vadd(P[a.k], qrot(Q2, vsub(b[a.f], b[a.k]))));
        R[a.f] = Q3;
      }
      vcopy(P[a.t], vadd(V1, qrot(Q1, vsub(b[a.t], b[a.h]))));
      R[a.t] = loose > 0 ? qslerp(Q1, Q2, 0.4) : Q1;
    }
    return need;
  }
  // a rope that nobody pulls on any more
  slack(r, H, dt, o) {
    const P = this.sk.P,
      n = r.n;
    if (!r.limp) {
      const s = (r.limp = new Strand(5, r.l1 + r.l2, { r: 0.05 })),
        h = clamp(dt, 0.004, 0.033) / 2;
      s.fresh = false;
      for (let k = 0; k < 5; k++) {
        const v = k ? r.x[k - 1].v : [0, 0, 0],
          a = this.seed + r.i * 9.7 + k * 3.3;
        vcopy(s.p[k], P[n + k]);
        s.q[k] = vmad(s.p[k], [v[0] + 1.6 * n1(a), v[1], v[2] + 1.6 * n1(a + 50)], -h);
      }
    }
    r.limp.step(dt, H, null, null, 0, o.floor, -9.5, 1.3);
    for (let k = 1; k < 5; k++) vcopy(P[n + k], r.limp.p[k]);
  }
  // the net itself, between the ropes. It wants to be halfway between them, and hangs in a bag where they come together. draw: the purse line pulled tight
  sheets(dt, o) {
    const { P, R, b } = this.sk,
      N = dt > 0.018 ? 2 : 1,
      h = min(dt, 0.04) / N,
      C = P[GLB.crown],
      dead = o.limp;
    for (const L of this.webs)
      L.forEach((q, k) => {
        const A = P[q.A],
          B = P[q.B],
          l = vdist(A, B),
          loose = clamp(1 - l / q.wide, -0.6, 0.85),
          off = rotY(q.off, atan2(B[0] - A[0], B[2] - A[2]) - q.yaw),
          f = loose > 0 ? 1 + 0.9 * loose : 1 + 1.3 * loose,
          t = o.t * 0.5 + q.w * 7.7 + this.seed;
        let T = [(A[0] + B[0]) / 2 + off[0] * f + 0.03 * drift(t), (A[1] + B[1]) / 2 + off[1] * f - (0.22 + 0.14 * k) * q.wide * max(0, loose), (A[2] + B[2]) / 2 + off[2] * f + 0.03 * drift(t + 20)];
        if (o.draw > 0) T = vlerp(T, [lerp(C[0], T[0], 0.24), o.floor + 1.72 - 0.42 * k, lerp(C[2], T[2], 0.24)], o.draw * [0.2, 0.65, 0.96][k]);
        if (dead > 0) T[1] -= 0.5 * dead;
        if (this.fresh || dt <= 0) {
          vcopy(q.p, T);
          q.v.fill(0);
        } else for (let i = 0; i < N; i++) pullTo(q, T, (170 - 38 * k) * (1 - 0.7 * dead), 9 - k, h);
        const u = vsub(q.p, T),
          far = vlen(u);
        if (far > 0.7) vcopy(q.p, vmad(T, u, 0.7 / far));
        q.p[1] = max(q.p[1], o.floor + 0.03);
        P[q.w] = q.p;
      });
    this.webs.forEach((L, g) => L.forEach((q, k) => (R[q.w] = qmul(this.lie(P, g, k), q.q))));
    void b;
  }
  // hair, arms that nobody holds, what is tied to the hem, and the floats, which go the other way
  hangers(dt, o) {
    const { P, R, b } = this.sk,
      t = o.t,
      y = o.floor + 0.02;
    for (const q of this.hairs) q.step(dt, t, y);
    for (const q of this.limps) q.step(dt, t, y);
    for (const q of this.ends) q.step(dt, t, y);
    const root = this.sk.attach(GLB.crown, GLE_TOP),
      Rc = R[GLB.crown];
    for (const f of this.floats) {
      const { s, m } = f;
      if (this.fresh || s.fresh || vdist(root, s.p[0]) > 3) {
        s.fresh = false;
        s.l = f.long;
        f.free = 0;
        [GLE_TOP, b[m], b[m + 1]].forEach((p, i) => {
          s.p[i] = vadd(root, qrot(Rc, vsub(p, GLE_TOP)));
          s.q[i] = s.p[i].slice();
        });
      }
      // at the end the lines run out, one after another, and what floats goes up to where the sea is
      if (o.dead > f.late) {
        f.free = min(1.5, f.free + dt * 0.9);
        s.l = min(f.long * 2.3, s.l + dt * f.free);
      }
      s.step(dt, root, null, null, 0, -99, 6.5, 2.7);
      for (let i = 1; i < 3; i++) {
        const a = t * 0.45 + f.sd + i;
        s.p[i][0] += 0.055 * drift(a) * dt * i;
        s.p[i][2] += 0.055 * drift(a + 30) * dt * i;
      }
      const e0 = vnorm(vsub(s.p[1], s.p[0])),
        e1 = vnorm(vsub(s.p[2], s.p[1])),
        d = qrot(Rc, f.way);
      vcopy(P[m], s.p[1]);
      vcopy(P[m + 1], s.p[2]);
      R[m] = qmul(qfromTo(d, vnorm(vadd(e0, e1))), Rc);
      R[m + 1] = qmul(qfromTo(d, e1), Rc);
    }
  }
  // struck at p, along dir, f hard: whatever is near is thrown that way
  knock(p, dir, f) {
    const hit = (q, at, k) => {
      const d = vdist(at, p) / 0.55,
        e = exp(-d * d) * f * k;
      if (e > 0.02) for (let i = 0; i < 3; i++) q.v[i] += dir[i] * e;
    };
    for (const r of this.ropes) for (let i = 0; i < 3; i++) hit(r.x[i], r.x[i].p, 5.5);
    for (const L of this.webs) for (const q of L) hit(q, q.p, 6.5);
    const S = this.swing;
    S.w[0] += dir[0] * f * 1.5;
    S.w[1] += dir[2] * f * 1.5;
    S.bw[0] += dir[0] * f * 1.6;
    S.bw[1] += dir[2] * f * 1.6;
    S.yw += (dir[0] * (p[2] - S.p[2]) - dir[2] * (p[0] - S.p[0])) * f * 5;
  }
}
