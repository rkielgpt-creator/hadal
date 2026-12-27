// ───────────────────────── Ondrel's gown, and the hands that pray ─────────────────────────
// She goes about on twelve arms. A tip that is down stays where it is until she has left it behind; then it is lifted and set down ahead of her. Two side by side
// are never up together, and no more than a third of them unless she is in a hurry. The two lowest tiers of her gown lie over the arms and go with them.
const GOWN = {
  hem: 29, // the bones of the gown that ride on them, nine to an arm
  len: 2.85,
  down: [0, 6, 6, 7, 8, 11, 18, 40, 60], // how hard each joint keeps to its place: while the arm stands,
  up: [0, 6, 6, 7, 9, 12, 14, 16, 18], // is lifted,
  limp: [0, 5, 4, 3, 3, 3, 3, 3, 3], // or lies there
};
const GO_B = [0, 0, 0],
  GO_Q = [0, 0, 0, 1], // one place and one turn, handed on to be read at once and never kept
  GO_FLIP = [-1, 0, 0, 0];
// nine points, evenly along the curve that leaves A toward B and comes to D from C. Says how long that is
const STRUNG = new Float64Array(17 * 4);
function strung(T, A, B, C, D) {
  const S = STRUNG;
  let len = 0;
  for (let i = 0; i <= 16; i++) {
    const u = i / 16,
      v = 1 - u,
      a = v * v * v,
      b = 3 * u * v * v,
      c = 3 * u * u * v,
      d = u * u * u,
      o = i * 4;
    for (let k = 0; k < 3; k++) S[o + k] = a * A[k] + b * B[k] + c * C[k] + d * D[k];
    if (i) len += hypot(S[o] - S[o - 4], S[o + 1] - S[o - 3], S[o + 2] - S[o - 2]);
    S[o + 3] = len;
  }
  for (let j = 0, i = 1; j < 9; j++) {
    const s = (len * j) / 8;
    while (i < 16 && S[i * 4 + 3] < s) i++;
    const o = i * 4,
      f = (s - S[o - 1]) / (S[o + 3] - S[o - 1] + 1e-9);
    for (let k = 0; k < 3; k++) T[j][k] = lerp(S[o - 4 + k], S[o + k], f);
  }
  return len;
}
class Gown {
  // onTap(x, z): a tip has been set down
  constructor(onTap) {
    this.onTap = onTap;
    this.wide = 1; // how far out they stand, 1 as usual
    this.feel = null; // the one that is tasting the air: { s, t, dur }
    this.next = 2;
    this.arms = Array.from({ length: 12 }, (_, i) => {
      const s = new Strand(9, GOWN.len, { r: 0.13 }),
        ang = ((i + 0.5) / 12) * TAU;
      return Object.assign(s, {
        i,
        ang,
        reach: rnd(1.8, 2.25), // how far out it likes to stand
        lie: rnd(-0.8, 0.8),
        ph: i * 1.7,
        u: -1, // how far through a step it is. 1: it stands; under 0: it is not being walked on
        x: 0,
        z: 0,
        fx: 0,
        fz: 0,
        dur: 0.5,
        hop: 0.4,
        jerk: 0,
        T: Array.from({ length: 9 }, () => [0, 0, 0]),
        hold: GOWN.down.slice(),
        unrest: qconj(qlookY([0, -1, 0], [-sin(ang), 0, -cos(ang)])),
      });
    });
  }
  fresh() {
    for (const s of this.arms) {
      s.fresh = true;
      s.u = -1;
    }
  }
  // w: { g: her rig, row: whose bones the arms are, gy: the floor, y: how high she hangs over that, vel, mode, look: what they are curious about }
  step(dt, w) {
    const g = w.g,
      S = this.arms,
      down = qrot(g.R[1], [0, -1, 0]);
    w.t = G.time;
    w.sp = hypot(w.vel[0], w.vel[1]);
    for (const s of S) {
      const a = s.ang + g.yaw;
      s.root = g.attach(1, [sin(s.ang) * 0.5, 1.62, cos(s.ang) * 0.5]);
      s.out = [sin(a), 0, cos(a)];
      s.sd = [cos(a), 0, -sin(a)];
      s.jerk = damp(s.jerk, 0, 5, dt);
    }
    if (w.mode === 'rest') this.walk(dt, w);
    else {
      this.feel = null;
      for (const s of S) s.u = -1;
    }
    for (const s of S) s.k = this[w.mode](s, w);
    if (w.mode !== 'gather') this.apart();
    for (const s of S) {
      s.step(dt, s.root, vnorm(vmad(down, s.out, 0.45)), j => s.T[j], s.k, w.gy, w.mode === 'limp' ? -7 : -3, 2.4);
      s.frames(vmul(s.out, -1), (j, q, p) => {
        const i = GOWN.hem + s.i * 9 + j;
        GO_B[1] = (-j / 8) * GOWN.len;
        R.setBone(w.row, s.i * 9 + j, qmulTo(GO_Q, q, GO_FLIP), p, GO_B);
        g.P[i] = p;
        g.R[i] = qmul(q, s.unrest);
      });
    }
  }
  // two side by side do not lie through one another
  apart() {
    const S = this.arms;
    for (let i = 0; i < 12; i++) {
      const A = S[i].T,
        B = S[(i + 1) % 12].T;
      for (let j = 3; j < 9; j++)
        for (let k = max(3, j - 1); k < min(9, j + 2); k++) {
          const a = A[j],
            b = B[k],
            x = b[0] - a[0],
            z = b[2] - a[2],
            d = hypot(x, b[1] - a[1], z),
            r = 0.36 - 0.012 * (j + k);
          if (d >= r) continue;
          // away to its own side of the two; but a tip that stands, stands
          const m = S[i].sd,
            p = j > 6 && S[i].u === 1 ? 0 : r - d,
            q = k > 6 && S[(i + 1) % 12].u === 1 ? 0 : r - d,
            o = p && q ? 0.5 : 1;
          a[0] -= m[0] * p * o;
          a[2] -= m[2] * p * o;
          b[0] += m[0] * q * o;
          b[2] += m[2] * q * o;
        }
    }
  }
  walk(dt, w) {
    const S = this.arms,
      n = S.length,
      p = w.g.pos,
      lead = [clamp(w.vel[0] * 0.34, -0.9, 0.9), clamp(w.vel[1] * 0.34, -0.9, 0.9)];
    let up = 0,
      most = 0.6,
      who = null;
    this.taste(dt, w);
    for (const s of S) {
      const r = s.reach * this.wide;
      s.hx = p[0] + s.out[0] * r + lead[0];
      s.hz = p[2] + s.out[2] * r + lead[1];
      if (s.u < 0) {
        // it was doing something else. It goes on from where it is
        const q = s.p[8];
        s.x = q[0];
        s.z = q[2];
        s.u = 1;
        if (q[1] > w.gy + 0.4) this.lift(s, w);
      }
      if (s.u < 1) {
        up++;
        s.u = min(1, s.u + dt / s.dur);
        const e = s.u * s.u * (3 - 2 * s.u);
        s.x = lerp(s.fx, s.hx, e);
        s.z = lerp(s.fz, s.hz, e);
        if (s.u === 1) this.onTap(s.x, s.z);
      }
    }
    // the one that stands worst goes next
    for (let i = 0; i < n; i++) {
      const s = S[i];
      if (s.u < 1 || S[(i + 1) % n].u < 1 || S[(i + n - 1) % n].u < 1) continue;
      const e = hypot(s.hx - s.x, s.hz - s.z) + (hypot(s.x - s.root[0], s.z - s.root[2]) > 2.45 ? 1 : 0);
      if (e > most) {
        most = e;
        who = s;
      }
    }
    if (who && up < (w.sp > 2.4 || most > 1.6 ? 6 : 4)) this.lift(who, w);
  }
  lift(s, w) {
    s.fx = s.x;
    s.fz = s.z;
    s.u = 0;
    s.dur = clamp(0.62 - w.sp * 0.07, 0.24, 0.62) * rnd(0.9, 1.15);
    s.hop = rnd(0.28, 0.45) + min(0.25, w.sp * 0.05);
  }
  // now and then one of those in front comes up and tastes the air, to find out where he is
  taste(dt, w) {
    const f = this.feel;
    if (f) {
      if ((f.t += dt) < f.dur) return;
      f.s.u = -1;
      this.feel = null;
      return;
    }
    if (!w.look || w.sp > 1.6 || (this.next -= dt) > 0) return;
    this.next = rnd(1.8, 4.5);
    const p = w.g.pos,
      to = vnorm([w.look[0] - p[0], 0, w.look[2] - p[2]]),
      S = this.arms.filter(s => s.u === 1 && vdot(s.out, to) > 0.55);
    if (S.length) this.feel = { s: S[(random() * S.length) | 0], t: 0, dur: rnd(1.6, 2.8), to };
  }
  // ───── the shapes they take. Each fills in T, where the joints ought to be, and answers how hard they try
  rest(s, w) {
    const { gy, t } = w,
      A = s.root,
      h = max(0.1, A[1] - gy),
      e = clamp(s.u, 0, 1),
      f = this.feel && this.feel.s === s ? this.feel : null,
      fe = f ? smooth(0, 0.5, f.t) * smooth(f.dur, f.dur - 0.5, f.t) : 0;
    let dx = s.x - A[0],
      dz = s.z - A[2];
    const d = max(hypot(dx, dz), 1e-3);
    dx /= d;
    dz /= d;
    const along = min(1, d / 1.3) * clamp(1.5 - 0.32 * h, 0.35, 1),
      // it peels off the floor from the middle, and the tip comes last
      mid = e < 1 ? s.hop * 1.3 * sin(PI * min(1, e * 1.35)) : 0,
      tip = e < 1 ? s.hop * sin(PI * smooth(0.18, 1, e)) : 0,
      B = [A[0] + s.out[0] * 0.55, gy + h * 0.7, A[2] + s.out[2] * 0.55];
    let C = [s.x - dx * along, gy + 0.05 + mid, s.z - dz * along],
      D = [s.x, gy + 0.05 + tip, s.z];
    if (fe > 0) {
      const o = f.to,
        z = sin(t * 2.3 + s.ph) * 0.22;
      C = vlerp(C, [A[0] + o[0] * 1.75 - o[2] * z, gy + 0.1, A[2] + o[2] * 1.75 + o[0] * z], fe);
      D = vlerp(D, [A[0] + o[0] * 1.35 + o[2] * z, gy + 1.05 + 0.18 * sin(t * 3.1 + s.ph), A[2] + o[2] * 1.35 - o[0] * z], fe);
    }
    const len = strung(s.T, A, B, C, D);
    this.snake(s, 0.32 * sqrt(max(0, GOWN.len - len) * len), dz, -dx, w);
    // it is sure of its place before it is down
    const sure = fe > 0 ? 0 : smooth(0.55, 0.95, s.u);
    for (let j = 1; j < 9; j++) s.hold[j] = lerp(GOWN.up[j], GOWN.down[j], sure);
    return s.hold;
  }
  // what is left over of an arm lies in a bend, to the one side and then to the other, and in all of them the same way about, or they would cross; and none
  // is ever quite still
  snake(s, a, sx, sz, w) {
    a = min(a, 0.55);
    for (let j = 1; j < 8; j++) {
      const u = j / 8,
        v = sin(PI * u),
        o = a * sin(TAU * u) + 0.06 * v * sin(w.t * 1.2 + s.ph + u * 5);
      s.T[j][0] += sx * o;
      s.T[j][2] += sz * o;
      s.T[j][1] = max(w.gy + 0.06, s.T[j][1] + 0.05 * v * sin(w.t * 1.6 + s.ph - u * 4));
    }
  }
  each(s, f) {
    for (let j = 1; j < 9; j++) {
      const q = f(j / 8);
      for (let k = 0; k < 3; k++) s.T[j][k] = q[k];
    }
  }
  wave(s, w, u, sp, am) {
    return sin(w.t * sp + s.ph + u * 3.2) * am * u;
  }
  // hanging, or left behind by the rest of her
  trail(s, w) {
    const { root: r, out: o, sd } = s,
      lag = min(1, 1.7 / (w.sp * 0.16 + 1e-6)) * 0.16;
    this.each(s, u => {
      const a = 0.25 * u + this.wave(s, w, u, 1.6, 0.2),
        b = this.wave(s, w, u, 1.2, 0.3),
        y = r[1] - 2.7 * u;
      return [r[0] + o[0] * a + sd[0] * b - w.vel[0] * lag * u, w.y > 2 ? y : max(y, w.gy + 0.1), r[2] + o[2] * a + sd[2] * b - w.vel[1] * lag * u];
    });
    return 2.2;
  }
  // flung out flat by the floor
  splat(s, w) {
    const { root: r, out: o } = s;
    this.each(s, u => {
      const a = 0.2 + 2.3 * u;
      return [r[0] + o[0] * a, w.gy + max(0.06, (r[1] - w.gy) * pow(1 - u, 2.4)), r[2] + o[2] * a];
    });
    return 20;
  }
  // let down through the floor, to come up somewhere else
  plunge(s, w) {
    const { root: r, out: o, sd } = s,
      h = r[1] - w.gy;
    this.each(s, u => {
      const a = 0.25 + 1.15 * sin(u * PI * 0.62),
        b = this.wave(s, w, u, 9, 0.05);
      return [r[0] + o[0] * a + sd[0] * b, w.gy + h * (1 - u) + (0.55 + s.jerk) * sin(PI * u) - smooth(0.7, 1, u), r[2] + o[2] * a + sd[2] * b];
    });
    return 8;
  }
  spread(s, w) {
    const { root: r, out: o, sd } = s,
      h = r[1] - w.gy;
    this.each(s, u => {
      const a = 2.5 * u,
        b = this.wave(s, w, u, 5, 0.35);
      return [r[0] + o[0] * a + sd[0] * b, w.gy + h * (1 - u * 0.4) + 1.1 * u * u + this.wave(s, w, u, 4, 0.3), r[2] + o[2] * a + sd[2] * b];
    });
    return 7;
  }
  // wound round her
  gather(s, w) {
    const c = w.g.P[1];
    this.each(s, u => {
      const a = s.ang + w.g.yaw + u * 4.4,
        b = 0.55 + 0.3 * sin(u * PI);
      return [c[0] + sin(a) * b, s.root[1] - 1.1 * u + 0.4 * sin(u * 3), c[2] + cos(a) * b];
    });
    return 6;
  }
  // nobody is using them. They lie where they have dropped, and one or the other still twitches
  limp(s, w) {
    const { root: A, out: o, sd } = s,
      gy = w.gy + 0.06,
      a = s.lie * 0.7;
    if (random() < 0.004) s.jerk = rnd(0.2, 0.6);
    const D = [A[0] + o[0] * 1.75 + sd[0] * a, gy + s.jerk * 0.5, A[2] + o[2] * 1.75 + sd[2] * a],
      len = strung(
        s.T,
        A,
        [A[0] + o[0] * 0.5, max(gy, A[1] - 0.1), A[2] + o[2] * 0.5],
        [A[0] + o[0] * 1.2 - sd[0] * a * 0.5, gy + s.jerk, A[2] + o[2] * 1.2 - sd[2] * a * 0.5],
        D,
      );
    this.snake(s, 0.32 * sqrt(max(0, GOWN.len - len) * len), sd[0], sd[2], w);
    return GOWN.limp;
  }
}
// p, put out of a line with a thickness (and a little more) if it is in there
function outside(p, [a, b, r], more) {
  const ab = vsub(b, a),
    c = vmad(a, ab, sat(vdot(vsub(p, a), ab) / vdot(ab, ab))),
    d = vdist(p, c);
  return d < r + more ? vmad(c, vsub(p, c), (r + more) / (d + 1e-6)) : p;
}
// ───── her second pair of hands has not left off praying since she was drowned. What they do is where the tips of the fingers are, as she was sculpted: how far out
// to its own side, how high, and how far in front. hang: they have let go, and fall
const ORISON = {
  pray: [0, 3.57, 0.76],
  close: [0, 3.5, 0.6], // out of the way of the staff
  part: [0.34, 3.5, 0.82],
  clutch: [-0.17, 3.42, 0.5],
  hide: [0.07, 4.4, 0.44],
  lift: [0.42, 4.2, 0.8],
  reach: [0.24, 3.42, 1.28],
  wide: [1.12, 3.72, 0.74],
  hang: [0.5, 2.3, 0.6],
};
class Orison {
  constructor(g) {
    const J = i => [g.b[i][0], g.b[i][1], g.b[i][2]];
    this.g = g;
    this.want = 'pray';
    this.quick = 9;
    this.was = null;
    this.speed = [0, 0, 0];
    this.hung = 0;
    this.hands = [
      [22, 23, 1],
      [24, 25, -1],
    ].map(([u, f, side]) => {
      const S = J(u),
        E = J(f),
        W = ORISON.pray.slice(),
        a = vnorm(vsub(E, S)),
        b = vnorm(vsub(W, E)),
        n = vnorm(vsub(W, S)),
        e = vsub(E, S),
        p = vnorm(vmad(e, n, -vdot(e, n))), // the elbow, off the line from shoulder to fingers
        c = vnorm(vcross(a, vmul(p, -1)));
      return {
        u,
        f,
        side,
        S,
        l1: vlen(e),
        l2: vlen(vsub(W, E)),
        pole: p,
        rig: { qa: qconj(qbasis(a, c, vcross(a, c))), qb: qconj(qbasis(b, c, vcross(b, c))) },
        p: W,
        v: [0, 0, 0],
        tip: [0, 0, 0],
      };
    });
  }
  jolt(k) {
    for (const h of this.hands) for (let i = 0; i < 3; i++) h.v[i] += rnd(-1, 1) * k;
  }
  // fret: how busy they are with nothing, 0..1. hull: what they do not go into, as lines with a thickness
  step(dt, t, fret, hull) {
    const g = this.g,
      at = g.P[3],
      q = qconj(g.R[3]),
      to = ORISON[this.want],
      far = this.want === 'hang';
    // they are carried by the breast, and are left behind a little when that moves
    let pull = null;
    if (this.was && dt > 0) {
      const v = vmul(vsub(at, this.was), 1 / dt);
      if (vlen(v) < 60) pull = vmul(qrot(q, vsub(v, this.speed)), -0.16);
      this.speed = v;
    }
    this.was = at.slice();
    for (const h of this.hands) {
      // the beads go through her fingers one at a time, and each hand is slower than the other in its turn
      const b = this.want === 'pray' ? 1 : 0,
        s = h.side,
        go = t * 1.9,
        bead = b * smooth(0.55, 0.8, (go + (s > 0 ? 0 : 0.5)) % 1) * smooth(1, 0.85, (go + (s > 0 ? 0 : 0.5)) % 1),
        T = [
          s * to[0] + s * fret * 0.07 * sin(t * 3.1 + s),
          to[1] - 0.035 * bead + 0.012 * b * sin(t * 1.4) + fret * 0.09 * sin(t * 2.3 + s * 1.3),
          to[2] - 0.02 * bead + fret * 0.12 * sin(t * 1.7 + s * 2.1),
        ];
      if (pull) for (let i = 0; i < 3; i++) h.v[i] += clamp(pull[i], -1.6, 1.6);
      for (let i = 0; i < 3; i++) {
        const o = { x: h.p[i], v: h.v[i] };
        spring(o, T[i], this.quick, 0.55, dt);
        h.p[i] = o.x;
        h.v[i] = o.v;
      }
      h.p[0] = s > 0 ? max(h.p[0], -0.2) : min(h.p[0], 0.2);
      h.p[2] = max(h.p[2], 0.36);
    }
    // where they cross, the right one goes before the left
    const [l, r] = this.hands,
      by = 0.2 * smooth(0, -0.08, l.p[0] - r.p[0]) - (r.p[2] - l.p[2]);
    if (by > 0 && l.p[0] < r.p[0]) {
      r.p[2] += by * 0.6;
      l.p[2] = max(0.36, l.p[2] - by * 0.4);
    }
    this.hung = damp(this.hung, far ? 1 : 0, 3, dt);
    for (const h of this.hands) {
      const S = g.attach(3, h.S),
        s = h.side * 0.7;
      let W = g.attach(3, h.p);
      if (this.hung > 0.01)
        W = vlerp(W, vadd(S, vadd([0, -1.1, 0], vmul(vadd(dirY(g.yaw), [cos(g.yaw) * s, 0, -sin(g.yaw) * s]), 0.3))), this.hung * 0.8);
      for (const q of hull) W = outside(W, q, 0.15);
      h.tip = limbIK(g, S, W, h.l1, h.l2, qrot(g.R[3], h.pole), h.rig, h.u, h.f);
    }
  }
}

// ───── the beads. They come down from her collar on both sides, hang in a loop under each wrist, go through her fingers, and what is left of the string hangs down
// from between her hands, with a pearl like a sun at the end of it. None of her legs was ever made, so their bones carry it: 14 to 16 the string, 17 the pearl,
// 18 and 19 the loops (tools/mend.py)
const ROSARY = {
  hand: [0.057, 3.28, 0.7], // where they leave a hand,
  knot: [0, 3.13, 0.705], // and where the two ends come together
  wrist: [0.127, 3.075, 0.605],
  l: 0.22, // one joint of the string
};
class Rosary {
  constructor(g) {
    this.g = g;
    this.s = new Strand(6, ROSARY.l * 5);
    this.loops = [new Strand(2, 0.16), new Strand(2, 0.16)];
  }
  fresh() {
    for (const s of [this.s, ...this.loops]) s.fresh = true;
  }
  step(dt, gy, hull) {
    const g = this.g,
      B = ROSARY,
      at = (i, s, p) => g.attach(i, [s * p[0], p[1], p[2]]),
      ahead = dirY(g.yaw),
      a = at(23, 1, B.hand),
      b = at(25, -1, B.hand),
      x = vdist(a, b) / 2,
      // held together the ends hang straight down from her fingers; the further apart her hands are, the flatter they lie
      l = pow(pow(0.16, 4) + pow(1.06 * x, 4), 0.25),
      root = vlerp(a, b, 0.5),
      s = this.s;
    root[1] -= sqrt(max(0, l * l - x * x));
    this.hang(s, dt, root, gy, hull);
    for (let i = 0; i < 4; i++) {
      const to = i < 3 ? s.p[i + 1] : s.p[5];
      this.put(14 + i, s.p[i], vsub(s.p[i], to), ahead, [0, B.knot[1] - i * B.l, B.knot[2]]);
    }
    for (const [i, side] of [
      [0, 1],
      [1, -1],
    ]) {
      const q = this.loops[i],
        w = at(side > 0 ? 23 : 25, side, B.wrist);
      this.hang(q, dt, w, gy, []);
      this.put(18 + i, w, vsub(w, q.p[1]), ahead, [side * B.wrist[0], B.wrist[1], B.wrist[2]]);
    }
  }
  hang(s, dt, root, gy, hull) {
    const was = s.p[0].slice(),
      still = s.fresh ? 1 : 1 - exp(-2.4 * dt);
    s.step(dt, root, null, null, 0, gy, -9, 0.4);
    // it swings from her hands, but not for ever
    for (let i = 1; i < s.n; i++) {
      const p = s.p[i],
        q = s.q[i];
      for (let k = 0; k < 3; k++) q[k] = p[k] - lerp(p[k] - q[k], still < 1 ? (root[k] - was[k]) / 2 : 0, still);
      for (const b of hull) vcopy(p, outside(p, b, 0.06));
    }
  }
  // bone i, so that what was sculpted at the place `rest` is at p, and hangs along up
  put(i, p, up, ahead, rest) {
    const g = this.g,
      q = qlookY(vnorm(up), ahead);
    g.R[i] = q;
    g.P[i] = vsub(p, qrot(q, vsub(rest, g.b[i])));
  }
}
