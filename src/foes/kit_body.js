// ───────────────────────── creature kit, part 1: bodies ─────────────────────────
// Springs, breath and weight, feet that hold the ground, tails, and a skeleton for any shape. See docs/FOES.md.
// Everything here is told dt and gives back numbers; nothing here decides anything.

// ───────── springs: many at once, over plain arrays, so a whole body can lag, overshoot and be shoved for almost nothing
function springsStep(x, v, t, w, z, n, dt) {
  const k = Math.max(1, Math.ceil(dt / 0.009)),
    h = dt / k;
  for (let s = 0; s < k; s++)
    for (let i = 0; i < n; i++) {
      const a = w[i];
      v[i] += ((t[i] - x[i]) * a * a - 2 * z[i] * a * v[i]) * h;
      x[i] += v[i] * h;
    }
}
// slow noise from a table, -1..1: bodies ask for dozens of these every frame
const DRIFT = Float32Array.from({ length: 1025 }, (_, i) => n1((i % 1024) + 0.0));
function drift(x) {
  const i = Math.floor(x),
    f = x - i,
    a = DRIFT[i & 1023],
    b = DRIFT[(i & 1023) + 1];
  return a + (b - a) * f * f * (3 - 2 * f);
}
class Springs {
  // w: stiffness in radians a second (6 heavy and slow, 20 quick). z: 1 never overshoots, .4 swings a few times
  constructor(n, w = 14, z = 0.5) {
    this.n = n;
    this.x = new Float32Array(n);
    this.v = new Float32Array(n);
    this.t = new Float32Array(n);
    this.w = new Float32Array(n).fill(w);
    this.z = new Float32Array(n).fill(z);
  }
  tune(from, to, w, z) {
    for (let i = from; i < to; i++) {
      this.w[i] = w;
      this.z[i] = z;
    }
    return this;
  }
  kick(i, v) {
    this.v[i] += v;
  }
  step(dt) {
    springsStep(this.x, this.v, this.t, this.w, this.z, this.n, dt);
  }
  still() {
    this.x.set(this.t);
    this.v.fill(0);
  }
}

// ───────── breath and weight: slow life that never repeats. No sine waves in lockstep: rates wander, holds happen, weight goes over when it feels like it
class Sway {
  // o: rate breaths a second at rest, shift [shortest, longest] seconds between changes of weight
  constructor(seed = random() * 100, o = {}) {
    this.sd = seed;
    this.o = { rate: 0.24, shift: [2.2, 6.5], ...o };
    this.t = seed * 7;
    this.ph = seed % 1;
    this.b = 0; // breath: 0 empty, 1 full
    this.deep = 0; // how hard it is breathing, 0..1; rises with effort and lingers
    this.side = 0; // which leg has the weight, -1 right .. 1 left
    this.fore = 0; // weight on toes (+) or heels (-)
    this.sx = { x: 0, v: 0 };
    this.fx = { x: 0, v: 0 };
    this.to = 0;
    this.tf = 0;
    this.next = 0;
  }
  // slow noise of its own, -1..1: k chooses which, f how fast
  n(k, f = 0.3) {
    return drift(this.t * f + this.sd * 13.7 + k * 57.31);
  }
  step(dt, effort = 0) {
    this.t += dt;
    this.deep = effort > this.deep ? damp(this.deep, effort, 2.5, dt) : damp(this.deep, effort, 0.35, dt);
    const r = this.o.rate * (1 + 2.3 * this.deep) * (1 + 0.28 * this.n(1, 0.21));
    this.ph = (this.ph + r * dt) % 1;
    const p = this.ph;
    // in for a third, out for a half, and a pause at the bottom
    this.b = p < 0.36 ? smooth(0, 0.36, p) : p < 0.86 ? 1 - smooth(0.36, 0.86, p) : 0;
    this.next -= dt;
    if (this.next < 0) {
      const [a, b] = this.o.shift;
      this.next = rnd(a, b) * (1 - 0.5 * this.deep);
      this.to = this.to > 0.2 ? -rnd(0.35, 1) : this.to < -0.2 ? rnd(0.35, 1) : pick([-1, 1]) * rnd(0.3, 1);
      if (random() < 0.2) this.to = 0;
      this.tf = rnd(-0.6, 0.8);
    }
    this.side = spring(this.sx, this.to, 2.1, 0.86, dt);
    this.fore = spring(this.fx, this.tf, 1.6, 0.9, dt);
  }
}

// ───────── feet: each holds its place on the ground until it has a reason to move. Any number of them
// homes: where each foot rests, [x, z] in body space (+x is the creature's left, +z its front)
// phase: when in the stride each foot lifts. two legs [0,.5]; a trot [0,.5,.5,0]; a walk on four [0,.5,.25,.75]
class Feet {
  constructor(o) {
    this.o = {
      phase: o.homes.length === 2 ? [0, 0.5] : o.homes.map((h, i) => ((i % 2) * 0.5 + (i >> 1) * 0.25) % 1),
      stride: s => strideLen(s, {}), // metres for a whole cycle at speed s
      duty: [0.62, 0.38], // share of the cycle a foot is down, walking and running
      run: [2.2, 4.6], // speeds between which walking becomes running
      lift: [0.075, 0.2],
      reach: 0.17, // how far a standing foot lets the body drift before it steps
      twist: 0.55, // and how far it lets the body turn, radians
      quick: 0.25, // seconds for a small step while standing
      max: 0.95, // a foot is dragged rather than left further behind than this
      free: max(1, o.homes.length >> 1), // feet allowed off the ground at once while standing
      toe: 0.1, // toes turned out
      turn: null, // or, while it stands, how far each foot is turned
      stagger: 1, // how much of the standing feet's fore and aft offset is kept while it walks. On two legs a guard's back foot would trail for ever
      span: 9, // a planted foot is never asked to reach further than this before or behind the body: past it the hips would have to sink
      ...o,
    };
    this.n = o.homes.length;
    this.ph = random();
    this.drag = 0; // 1 while something hauls it along
    this.go = false;
    this.air = 0;
    this.stood = 0;
    this.run = 0;
    this.side = 0; // where the weight is held up from, in body space, smoothed
    this.fore = 0;
    this.f = o.homes.map((h, i) => ({
      p: [0, 0, 0],
      yaw: 0,
      pit: 0,
      up: 0,
      on: true,
      u: 1,
      dur: 0.25,
      from: [0, 0, 0],
      fy: 0,
      ty: 0,
      fp: 0,
      done: false,
      own: false,
      ox: 0,
      oz: 0,
      rx: 0,
      rz: 0,
      ry: 0,
      side: h[0] < 0 ? -1 : 1,
    }));
    this.fresh = true;
  }
  // stand it here, feet at home
  place(pos, yaw, ground) {
    const s = sin(yaw),
      c = cos(yaw);
    this.f.forEach((f, i) => {
      const h = this.o.homes[i];
      f.p[0] = pos[0] + c * h[0] + s * h[1];
      f.p[2] = pos[2] - s * h[0] + c * h[1];
      f.p[1] = ground(f.p[0], f.p[2]);
      f.yaw = yaw + this.out(i, 0);
      f.pit = f.up = 0;
      f.on = true;
      f.u = 1;
      f.own = f.done = false;
    });
    this.fresh = this.go = false;
  }
  // which way foot i points, from the body: as the stance has it while it stands, straight ahead with the toes a little out once it walks
  out(i, sp) {
    const o = this.o,
      t = this.f[i].side * o.toe;
    return o.turn ? lerp(o.turn[i], t, smooth(0.5, 2.4, sp)) : t;
  }
  lift(f, dur) {
    f.on = false;
    f.own = false;
    f.u = 0;
    f.dur = dur;
    f.from[0] = f.p[0];
    f.from[1] = f.p[1];
    f.from[2] = f.p[2];
    f.fy = f.yaw;
    f.ty = 0;
    f.fp = f.pit;
  }
  down(f, i, k) {
    f.on = true;
    f.done = true;
    f.own = false;
    f.u = 1;
    f.up = 0;
    if (this.o.onStep) this.o.onStep(i, f, k);
  }
  // pos, yaw: the body. vx, vz: its speed in the world. w: how fast it is turning.
  // want: null when it walks or stands. During a move, what the pose asks of each foot in body space: [[x, y, z, yaw, pitch], …]
  update(dt, pos, yaw, vx, vz, w, ground, want) {
    const o = this.o;
    if (this.fresh || hyp(this.f[0].p[0] - pos[0], this.f[0].p[2] - pos[2]) > 3 + o.max) this.place(pos, yaw, ground);
    const sp = hyp(vx, vz),
      run = (this.run = smooth(o.run[0], o.run[1], sp)),
      full = o.stride(sp),
      // the faster it goes the shorter each foot is down, and only when that is not enough does the stride itself shorten
      duty = max(0.26, min(lerp(o.duty[0], o.duty[1], run), (2 * o.span) / full)),
      T = min(full, (2 * o.span) / duty) / max(sp, 0.35),
      s = sin(yaw),
      c = cos(yaw),
      go = !want && sp > 0.22;
    if (go && !this.go) {
      // set off with the foot that is in the air already, or else the one that trails furthest behind the way it is going
      let k = 0,
        m = 1e9,
        u = 0;
      this.f.forEach((f, i) => {
        const d = f.on ? (f.p[0] - pos[0]) * vx + (f.p[2] - pos[2]) * vz : -1e6 - f.u;
        if (d < m) {
          m = d;
          k = i;
          u = f.on ? 0 : f.u;
        }
        f.done = false;
      });
      this.ph = (duty + 0.002 + (1 - duty) * u - o.phase[k] + 2) % 1;
    }
    this.go = go;
    this.air = 0;
    for (let i = 0; i < this.n; i++) if (!this.f[i].on) this.air++;
    const A = (duty * T * max(sp, 0.35)) / 2; // it sets a foot down this far ahead of where it stands, and picks it up as far behind
    let beat = dt / T;
    if (go) {
      // Shoved, setting off or changing its mind, it has a foot further behind than the beat would have it: the beat hurries until they agree,
      // and with nothing else in the air a foot that is much too far behind goes at once.
      let late = 0;
      for (let i = 0; i < this.n; i++) {
        const f = this.f[i],
          h = o.homes[i],
          q = (this.ph + o.phase[i]) % 1;
        if (!f.on || q >= duty) continue;
        const x = f.p[0] - pos[0] - c * h[0] - s * h[1] * o.stagger,
          z = f.p[2] - pos[2] + s * h[0] - c * h[1] * o.stagger,
          back = -(x * vx + z * vz) / sp,
          e = hyp(max(0, back), (x * vz - z * vx) / sp) / A;
        late = max(late, (back / A + 1) * duty * 0.5 - q);
        if (e > 1.25 && !this.air) {
          this.ph = (this.ph + duty - q) % 1;
          this.air++;
        }
      }
      beat *= 1 + clamp((late - 0.04) * 8, 0, 1.7);
      this.ph = (this.ph + beat) % 1;
      this.stood = 0;
    } else this.stood += dt;
    if (this.drag) {
      // pulled along: feet trail on their toes, never lifted
      for (let i = 0; i < this.n; i++) {
        const f = this.f[i],
          h = o.homes[i],
          ex = pos[0] + c * h[0] + s * (h[1] - 0.45) - f.p[0],
          ez = pos[2] - s * h[0] + c * (h[1] - 0.45) - f.p[2],
          e = hyp(ex, ez),
          k = e > 0.16 ? (e - 0.16) / e : 0;
        f.p[0] += ex * k;
        f.p[2] += ez * k;
        f.p[1] = ground(f.p[0], f.p[2]);
        f.on = true;
        f.own = f.done = false;
        f.u = 1;
        f.up = 0;
        f.yaw = dampA(f.yaw, yaw, 6, dt);
        f.pit = damp(f.pit, 0.95, 14, dt);
      }
      this.go = false;
      this.stood = 0;
      return;
    }
    let worst = -1,
      wm = 0;
    for (let i = 0; i < this.n; i++) {
      const f = this.f[i],
        h = o.homes[i];
      if (want) this.obey(dt, f, i, want[i], pos, yaw, s, c, vx, vz, ground);
      else {
        const q = (this.ph + o.phase[i]) % 1;
        if (f.on) {
          f.up = 0;
          if (go) {
            if (q < duty) {
              f.done = false;
              const u = q / duty;
              // roll from heel to toe through the time it is down
              f.pit = u > 0.62 ? pow((u - 0.62) / 0.38, 1.5) * lerp(0.55, 0.85, run) : u < 0.14 ? (-(0.14 - u) / 0.14) * 0.22 : 0;
            } else if (!f.done) this.lift(f, max(0.09, (1 - duty) * T));
          } else {
            f.pit = damp(f.pit, 0, 9, dt);
            const hx = h[0] + f.rx,
              hz = h[1] + f.rz,
              ex = pos[0] + c * hx + s * hz - f.p[0],
              ez = pos[2] - s * hx + c * hz - f.p[2],
              e = hyp(ex, ez) / o.reach + abs(wrapA(yaw + this.out(i, 0) + f.ry - f.yaw)) / o.twist,
              m = this.stood > 0.45 ? e * 1.9 : e; // having stopped, it tidies its stance
            if (m > 1 && m > wm) {
              wm = m;
              worst = i;
            }
          }
        } else {
          // in the air: the place it will land is worked out afresh every frame, so it always lands under a moving body
          const du = go ? min(dt / 0.09, beat / (1 - duty)) : dt / f.dur;
          f.u += du;
          const left = (max(0, 1 - f.u) * dt) / du,
            y2 = yaw + w * left,
            s2 = sin(y2),
            c2 = cos(y2),
            k = go ? left + (duty * T) / 2 : left,
            hx = h[0] + (go ? 0 : f.rx),
            hz = go ? h[1] * o.stagger : h[1] + f.rz;
          this.swing(
            f,
            i,
            pos[0] + vx * k + c2 * hx + s2 * hz,
            pos[2] + vz * k - s2 * hx + c2 * hz,
            y2 + this.out(i, go ? sp : 0) + (go ? 0 : f.ry),
            run,
            ground,
            go,
          );
        }
      }
    }
    if (worst >= 0 && this.air < o.free) {
      const f = this.f[worst];
      this.lift(f, o.quick * rnd(0.85, 1.2));
      // people never stand quite the same way twice
      f.rx = rnd(-0.2, 0.3) * o.reach * f.side;
      f.rz = rnd(-0.35, 0.35) * o.reach;
      f.ry = rnd(-0.16, 0.2) * f.side;
    }
    // which feet carry it
    let a = 0,
      b = 0,
      m = 0;
    for (let i = 0; i < this.n; i++) {
      const f = this.f[i],
        k = f.on ? 1 : 0.12,
        x = f.p[0] - pos[0],
        z = f.p[2] - pos[2];
      a += (c * x - s * z) * k;
      b += (s * x + c * z) * k;
      m += k;
    }
    const e = 1 - exp(-9 * dt);
    this.side += (a / m - this.side) * e;
    this.fore += (b / m - this.fore) * e;
  }
  swing(f, i, tx, tz, ty, run, ground, go) {
    const o = this.o,
      u = min(1, f.u),
      e = u * u * (3 - 2 * u) * 0.62 + u * 0.38,
      d = hyp(tx - f.from[0], tz - f.from[2]),
      lf = lerp(o.lift[0], o.lift[1], run) * (go ? 1 : lerp(0.45, 1, sat(d / 0.4)));
    f.p[0] = lerp(f.from[0], tx, e);
    f.p[2] = lerp(f.from[2], tz, e);
    f.p[1] = lerp(f.from[1], ground(tx, tz), e);
    f.up = lf * pow(sin(PI * pow(u, 0.82)), 1.15);
    // the way it began to turn is the way it goes on turning, however far the body spins meanwhile
    f.ty += wrapA(ty - f.fy - f.ty);
    f.yaw = f.fy + f.ty * e;
    f.pit = lerp(f.fp, go ? lerp(lerp(0.55, 1.15, run), -0.22, smooth(0, 0.8, u)) : sin(PI * u) * 0.3, smooth(0, go ? 0.2 : 0.5, u));
    if (f.u >= 1) {
      f.p[1] = ground(f.p[0], f.p[2]);
      this.down(f, i, go ? 1 : 0.4);
    }
  }
  obey(dt, f, i, t, pos, yaw, s, c, vx, vz, ground) {
    const o = this.o,
      wx = pos[0] + c * t[0] + s * t[2],
      wz = pos[2] - s * t[0] + c * t[2],
      // faster than anything can step it leaps. The foot it pushes off from stays until the leg is out, and then both go with the body
      sp = hyp(vx, vz),
      leap = f.own ? sp > 4.5 : sp > 6 && (wx - f.p[0]) * vx + (wz - f.p[2]) * vz > 0.12 * sp;
    f.done = false;
    if (leap || (t[1] > 0.012 && (f.on || f.own || f.u > 0.6))) {
      // the pose has this foot in the air
      if (!f.own) {
        f.own = true;
        f.on = false;
        f.ox = f.p[0] - wx;
        f.oz = f.p[2] - wz;
      }
      const k = exp((leap ? -24 : -13) * dt);
      f.ox *= k;
      f.oz *= k;
      f.p[0] = wx + f.ox;
      f.p[2] = wz + f.oz;
      f.p[1] = damp(f.p[1], ground(f.p[0], f.p[2]), 20, dt);
      f.up = damp(f.up, leap ? max(t[1], 0.05) : t[1], 30, dt);
      f.yaw = dampA(f.yaw, yaw + t[3], 16, dt);
      f.pit = damp(f.pit, leap && t[2] > 0.3 ? t[4] - 0.3 : t[4], 22, dt); // the one in front comes down on its heel
      return;
    }
    if (f.own) {
      f.p[1] = ground(f.p[0], f.p[2]);
      this.down(f, i, 1);
    }
    const ex = wx - f.p[0],
      ez = wz - f.p[2],
      e = hyp(ex, ez);
    if (f.on) {
      f.up = 0;
      f.pit = damp(f.pit, t[4], 16, dt);
      if (e > o.reach * 1.35 || abs(wrapA(yaw + t[3] - f.yaw)) > o.twist * 1.4) this.lift(f, clamp(0.21 - e * 0.09, 0.09, 0.2));
    } else {
      f.u += dt / f.dur;
      const left = max(0, 1 - f.u) * f.dur;
      this.swing(f, i, wx + vx * left, wz + vz * left, yaw + t[3], 0, ground, false);
    }
    if (e > o.max) {
      // pulled along faster than it can step: it drags
      const k = (e - o.max) / e;
      f.p[0] += ex * k;
      f.p[2] += ez * k;
      f.from[0] += ex * k;
      f.from[2] += ez * k;
    }
  }
}

// ───────── a skeleton for any body. Bones as the bakers write them: [x, y, z, parent] at rest, parents first
// P[i] world position, R[i] world rotation (both rewritten every frame: copy with .slice() if you keep one)
const SL_D = [0, 0, 0], SL_W = [0, 0, 0], SL_DN = [0, 0, 0], SL_P = [0, 0, 0], SL_E = [0, 0, 0], SL_T = [0, 0, 0], SL_A1 = [0, 0, 0], SL_B1 = [0, 0, 0],
  SL_N = [0, 0, 0], SL_NB = [0, 0, 0], SL_Q = [0, 0, 0, 1]; // what a limb is worked out in: never kept
class Skel {
  constructor(bones) {
    this.b = bones;
    this.n = bones.length;
    this.par = Int16Array.from(bones, b => (b.length > 3 ? b[3] : -1));
    this.P = bones.map(b => [b[0], b[1], b[2]]);
    this.R = bones.map(() => Q());
    this.own = bones.map(() => Q()); // where the turns that are worked out here are written: R[i] is this list, or one that somebody else has put there
    this.L = bones.map(() => Q()); // rotation against the parent; identity is the rest pose
    this.T = bones.map(() => null); // extra shift in the parent's frame, or null
    this.off = bones.map((b, i) => (this.par[i] < 0 ? [b[0], b[1], b[2]] : vsub(b, bones[this.par[i]])));
    this.jolt = new Springs(this.n * 3, 17, 0.38); // shoves: a turning vector for each bone, always on its way back to nothing
    this.jolts = false;
    this.rigs = {};
    this.without = []; // bones whose part this one does not have
  }
  // where the whole body is
  root(pos, q) {
    vcopy(this.P[0], pos);
    this.R[0] = q;
  }
  // pose one joint: nod, turn, tilt in radians, in its parent's frame
  bend(i, nod = 0, turn = 0, tilt = 0) {
    this.L[i] = qeuler(nod, turn, tilt);
  }
  // work out bones [a, b) from their parents
  fk(a = 1, b = this.n) {
    const { P, R, L, T, off, par, jolt } = this;
    for (let i = a; i < b; i++) {
      const p = par[i],
        q = R[p],
        o = off[i],
        t = T[i];
      const x = t ? o[0] + t[0] : o[0],
        y = t ? o[1] + t[1] : o[1],
        z = t ? o[2] + t[2] : o[2],
        tx = 2 * (q[1] * z - q[2] * y),
        ty = 2 * (q[2] * x - q[0] * z),
        tz = 2 * (q[0] * y - q[1] * x),
        pp = P[p],
        me = P[i];
      me[0] = pp[0] + x + q[3] * tx + q[1] * tz - q[2] * ty;
      me[1] = pp[1] + y + q[3] * ty + q[2] * tx - q[0] * tz;
      me[2] = pp[2] + z + q[3] * tz + q[0] * ty - q[1] * tx;
      let r = qmulTo(this.own[i], q, L[i]);
      if (this.jolts) {
        const k = i * 3,
          jx = jolt.x[k],
          jy = jolt.x[k + 1],
          jz = jolt.x[k + 2];
        if (jx * jx + jy * jy + jz * jz > 1e-7) r = qmulTo(r, qnorm(qset(SL_Q, jx * 0.5, jy * 0.5, jz * 0.5, 1)), r);
      }
      R[i] = r;
    }
  }
  // a blow at world point p along dir with force f: bones near it are thrown round their joints, and it runs down to their parents
  shove(p, dir, f, spread = 0.45) {
    this.jolts = true;
    for (let i = 1; i < this.n; i++) {
      const a = this.P[i],
        k = exp(-pow(vdist(a, p) / spread, 2));
      if (k < 0.05) continue;
      const q = this.par[i] > 0 ? this.P[this.par[i]] : a,
        ax = vcross(vsub(p, q), dir);
      for (let c = 0; c < 3; c++) this.jolt.v[i * 3 + c] += clamp(ax[c] * f * k * 6, -14, 14);
    }
  }
  settle(dt) {
    if (!this.jolts) return;
    this.jolt.step(dt);
    let m = 0;
    for (let i = 0; i < this.n * 3; i++) m = max(m, abs(this.jolt.x[i]), abs(this.jolt.v[i]) * 0.05);
    if (m < 0.002) this.jolts = false;
  }
  // bone a, that ends at bone b, turned about its own length further than the skin between it and `up` can follow (an elbow over the back does that): from `most`
  // on, radians, the next joint takes the rest of it. Call it after limb(). Not for one that goes all the way round
  unwring(up, a, b, most = 1.65) {
    const d = vnorm(vsub(this.b[b], this.b[a])),
      r = qmul(qconj(this.R[up]), this.R[a]),
      t = wrapA(2 * atan2(r[0] * d[0] + r[1] * d[1] + r[2] * d[2], r[3])),
      over = t - clamp(t, -most, most);
    if (over) this.R[a] = qmul(this.R[a], qaxis(d[0], d[1], d[2], -over));
  }
  // bend a two-bone limb (joints a, b, with the end c) so that c reaches W, its elbow or knee toward `pole`. Returns where c got to
  limb(a, b, c, W, pole) {
    const k = a * 1000 + c;
    let g = this.rigs[k];
    if (!g) {
      const S = this.b[a],
        E = this.b[b],
        H = this.b[c],
        d1 = vnorm(vsub(E, S)),
        d2 = vnorm(vsub(H, E));
      let n = vcross(d1, d2);
      if (vlen(n) < 0.02) n = vcross(abs(d1[2]) < 0.9 ? [0, 0, 1] : [0, 1, 0], d1); // modelled dead straight: it bends like a knee, to the front
      n = vnorm(vsub(n, vmul(d1, vdot(n, d1))));
      const nb = vnorm(vsub(n, vmul(d2, vdot(n, d2))));
      g = this.rigs[k] = {
        l1: vdist(S, E),
        l2: vdist(E, H),
        qa: qconj(qbasis(d1, n, vcross(d1, n))),
        qb: qconj(qbasis(d2, nb, vcross(d2, nb))),
      };
    }
    // every limb of every such creature in every frame: its lines live in the scratch lists before the class, and only the two turns are made anew
    const S = this.P[a];
    let d = vsubTo(SL_D, W, S),
      L = vlen(d);
    const mx = (g.l1 + g.l2) * 0.998;
    if (L > mx) {
      W = vmadTo(SL_W, S, d, mx / L);
      d = vsubTo(SL_D, W, S);
      L = mx;
    }
    L = max(L, abs(g.l1 - g.l2) + 0.01);
    const dn = vnormTo(SL_DN, d),
      m = (g.l1 * g.l1 - g.l2 * g.l2 + L * L) / (2 * L),
      h = sqrt(max(0, g.l1 * g.l1 - m * m)),
      p = vnormTo(SL_P, vsubTo(SL_P, pole, vmulTo(SL_P, dn, vdot(pole, dn)))),
      E = vaddTo(SL_E, vmadTo(SL_E, S, dn, m), vmulTo(SL_T, p, h)),
      a1 = vnormTo(SL_A1, vsubTo(SL_A1, E, S)),
      b1 = vnormTo(SL_B1, vsubTo(SL_B1, W, E)),
      n = vnormTo(SL_N, vcrossTo(SL_N, p, a1)),
      nb = vnormTo(SL_NB, vsubTo(SL_NB, n, vmulTo(SL_NB, b1, vdot(n, b1))));
    this.R[a] = qmulTo(this.own[a], qbasisTo(SL_Q, a1, n, vcrossTo(SL_T, a1, n)), g.qa);
    this.R[b] = qmulTo(this.own[b], qbasisTo(SL_Q, b1, nb, vcrossTo(SL_T, b1, nb)), g.qb);
    vcopy(this.P[b], E);
    vcopy(this.P[c], W);
    return this.P[c];
  }
  // an elbow or knee b that has come down below height y: the limb is turned about the line from a to c, as little as it takes, until it is clear.
  // Returns which way it points then, or nothing if it was clear
  raise(a, b, c, y) {
    const P = this.P,
      S = P[a],
      E = P[b];
    if (E[1] >= y) return null;
    const n = vnormTo(SL_DN, vsubTo(SL_DN, P[c], S)),
      C = vmadTo(SL_E, S, n, vdot(vsubTo(SL_E, E, S), n)),
      x = vsubTo(SL_P, E, C),
      z = vcrossTo(SL_NB, n, x),
      up = hyp(x[1], z[1]);
    if (up < 1e-3) return null;
    const top = atan2(z[1], x[1]),
      wide = acos(clamp((y - C[1]) / up, -1, 1)),
      t = abs(top) <= wide ? 0 : top - sign(top) * wide;
    if (!t) return null;
    const pole = vmad(vmul(x, cos(t)), z, sin(t));
    this.limb(a, b, c, P[c].slice(), pole);
    return pole;
  }
  // world position of a point given where it was in the rest pose, riding on bone i
  attach(i, p) {
    return vadd(this.P[i], qrotTo(SL_T, this.R[i], vsubTo(SL_T, p, this.b[i])));
  }
  // the same into o, a list of the caller's own
  attachTo(o, i, p) {
    return vaddTo(o, this.P[i], qrotTo(SL_T, this.R[i], vsubTo(SL_T, p, this.b[i])));
  }
  upload(row) {
    for (let i = 0; i < this.n; i++) R.setBone(row, i, this.R[i], this.P[i], this.b[i]);
    for (const i of this.without) R.pinchBone(row, i, this.P[i]);
  }
}

// ───────── two arms on a body that is no Humanoid. They find their elbows, turn their wrists and go round things as the hero's do (see reachGrip in core/anim.js)
class Arms {
  // sk: a Skel whose first bones come in a person's order: 1 hips, 3 chest, 6 7 8 9 the left collarbone, arm, forearm and hand, 10 11 12 13 the right ones
  // grips: for the left hand and the right, as modelled: the middle of the fist, and which way a shaft in it runs, out past the thumb
  // room: how near the spine an elbow likes to be
  constructor(sk, grips, room) {
    const b = sk.b;
    this.sk = sk;
    this.P = sk.P;
    this.R = sk.R;
    this.yaw = 0; // which way the body faces: keep it up to date
    this.len = { ua: vdist(b[7], b[8]), fa: vdist(b[8], b[9]) };
    this.room = room;
    this.bulk = new Bulk(); // what they go round: fill it before they reach
    this.pit = new Bulk();
    this.floor = -Infinity; // and what they stay above
    this.arms = grips.map(([g, z], i) => {
      const u = i ? 11 : 7,
        a = vnorm(vsub(b[u + 1], b[u])),
        f = vnorm(vsub(b[u + 2], b[u + 1])),
        n = vnorm(vcross(a, f)),
        nf = across(n, f),
        arm = { a, b: f, qa: qconj(qbasis(a, n, vcross(a, n))), qb: qconj(qbasis(f, nf, vcross(f, nf))) };
      bindGrip(arm, b[u + 2], g, z);
      arm.far = this.len.ua + this.len.fa + arm.palm;
      return arm;
    });
  }
  // the fist of arm i (0 left, 1 right) to G. dir: the way a shaft in it runs; hold: 1 closed round one, 0 loose, and then it turns toward dir as far as a
  // forearm turns; pole: where the pose has the elbow. Returns where the middle of the fist got to
  reach(i, G, dir, pole, dt, hold = 1) {
    const { sk, P, R } = this,
      cl = i ? 10 : 6,
      ua = cl + 1,
      arm = this.arms[i],
      S0 = sk.attach(3, sk.b[ua]),
      far = vdist(G, S0);
    if (far > arm.far) G = vlerp(S0, G, arm.far / far);
    if (G[1] < this.floor + 0.085) G = [G[0], this.floor + 0.085, G[2]]; // the knuckles of a fist
    // the shoulder rises and rolls toward where the hand goes
    const aim = vnorm(vsub(G, S0));
    P[cl] = sk.attach(3, sk.b[cl]);
    R[cl] = qmul(qslerp(Q(), qfromTo(qrot(R[3], arm.a), aim), 0.22 + 0.16 * sat(aim[1] * 1.4)), R[3]);
    const got = reachGrip(this, i, G, sk.attach(cl, sk.b[ua]), dir, pole, dt, hold, dir);
    this.clear(i);
    return got;
  }
  // half of what the hand turns is the forearm's: put back after a limb has been bent anew
  share(i) {
    const { b, was } = this.arms[i],
      R = this.R,
      fa = i ? 12 : 8;
    R[fa] = qmul(R[fa], qaxis(b[0], b[1], b[2], was.share));
  }
  // its elbow off the floor
  clear(i) {
    const u = i ? 11 : 7;
    if (this.sk.raise(u, u + 1, u + 2, this.floor + 0.045)) this.share(i);
  }
  // and then the open hand turned to q, as far as a wrist bends (most, radians). at: the arm follows until point p of the hand, as modelled, is there, or k of the way.
  // way: from its wrist to the pads of its fingers, as modelled: they go round whatever is in the way, r clear of it. k and r shrink as it closes on something it holds
  lay(i, q, { most = 0.9, at, p, k = 1, way, r = 0 } = {}) {
    const { sk, P, R, yaw } = this,
      u = i ? 11 : 7,
      fa = u + 1,
      h = u + 2,
      S = P[u],
      own = R[h],
      W0 = P[h],
      arm = this.arms[i],
      pole = vsub(P[fa], vlerp(S, W0, 0.5)),
      f0 = vnorm(vsub(W0, P[fa])),
      side = i ? -1 : 1,
      fw = rotY([0.6 * side, -0.1, 0.8], yaw), // the way out for a hand that finds itself in the middle of something
      pit = this.pit;
    pit.clear();
    pit.put(S, S, this.len.ua * 0.62); // it does not go through its own shoulder either
    let f = null,
      hand = own;
    const low = this.floor + 0.02 + r * 0.5;
    for (let n = 0; ; n++) {
      // from where the forearm has it
      const from = f ? qmul(qfromTo(f0, f), own) : own,
        a = 2 * acos(min(1, abs(from[0] * q[0] + from[1] * q[1] + from[2] * q[2] + from[3] * q[3])));
      hand = a > most ? qslerp(from, q, most / a) : q;
      if (n === 2 || (!at && !way)) break;
      let W = at ? pit.off(vlerp(W0, vsub(at, qrot(hand, vsub(p, sk.b[h]))), k), 0, fw, 0.05) : W0;
      if (way) {
        const w = qrot(hand, way);
        for (const e of [1, 0.5, 0]) {
          const v = vmad(W, w, e),
            c = this.bulk.off(v, r, fw);
          if (c !== v) W = vadd(W, vsub(c, v));
          if (c[1] < low) W = [W[0], W[1] + low - c[1], W[2]];
        }
      }
      if (W === W0) break;
      W = sk.limb(u, fa, h, W, pole);
      f = vnorm(vsub(W, P[fa]));
    }
    if (f) {
      this.share(i);
      this.clear(i);
    }
    R[h] = hand;
  }
}

const TL_R = [0, 0, 0],
  TL_D = [0, 0, 0],
  TL_E = [0, 0, 0],
  TL_Q = [0, 0, 0, 1], // what a tail is worked out in: never kept
  TL_OVER = [-1, 0, 0, 0];
// ───────── loose things: ribbons, tails, straps, hair, chains. A strand hung from a bone, written straight into bones [first, first+n)
class Tail {
  // rig: Humanoid or Skel. from: the bone it hangs from. at: its root in the rest pose. first, n: its own bones. len: its length
  // o: r thickness, grav (+ floats up), drag, stir how much the water moves it, dir its rest direction in the parent's rest frame, round for a cord or a chain (bind: the way it was modelled, if not straight down;
  // rest: 1 when it was modelled with bends in it, and then it may hang as it likes from its root)
  // target(i): where joint i is wanted, if anything but its weight has a say in it, and pull: how hard, 1/s
  constructor(rig, from, at, first, n, len, o = {}) {
    this.rig = rig;
    this.from = from;
    this.at = at;
    this.first = first;
    this.n = n;
    this.s = new Strand(n, len, { r: o.r || 0.04 });
    this.o = { grav: -8, drag: 3, stir: 0.1, dir: [0, -1, 0], hint: [0, 0, -1], ...o };
    this.sd = random() * 50;
    this.up = vdot(this.o.bind || [0, -1, 0], [0, 1, 0]) < 0 ? 1 : 0; // most ribbons are modelled hanging down
    this.R = Array.from({ length: n }, () => Q()); // the turn of each of its bones, written over in every frame
    this.way = o.rest ? Array.from({ length: n - 1 }, (_, k) => vnorm(vsub(rig.b[first + k + 1], rig.b[first + k]))) : null;
  }
  step(dt, t, ground, grav = this.o.grav) {
    if (Perf.off.cloth) return;
    const g = this.rig,
      o = this.o,
      root = g.attachTo(TL_R, this.from, this.at),
      q = g.R[this.from],
      P = this.s.p;
    this.s.step(dt, root, this.way ? null : vnormTo(TL_D, qrotTo(TL_D, q, o.dir)), o.target, o.pull || 0, ground, grav, o.drag);
    if (o.stir)
      for (let k = 1; k < this.n; k++) {
        const a = t * 1.6 + this.sd + k * 0.7;
        P[k][0] += sin(a) * o.stir * dt * k;
        P[k][2] += cos(a * 0.8) * o.stir * dt * k;
      }
    if (o.round) {
      // a round line has no front: each joint turns only as far as it must from the one above, so it never wrings itself flat
      let r = q,
        d = qrotTo(TL_D, q, o.bind || WDOWN);
      for (let k = 0; k < this.n; k++) {
        if (k < this.n - 1) {
          const e = vnormTo(TL_E, vsubTo(TL_E, P[k + 1], P[k]));
          if (this.way) d = qrotTo(TL_D, r, this.way[k]);
          r = qmulTo(this.R[k], qfromToTo(TL_Q, d, e), r);
          d = vcopy(TL_D, e);
        }
        g.P[this.first + k] = P[k];
        g.R[this.first + k] = r;
      }
      return;
    }
    this.s.frames(qrotTo(TL_D, q, o.hint), (k, qn, p) => {
      g.P[this.first + k] = p;
      g.R[this.first + k] = this.up ? qmulTo(this.R[k], qn, TL_OVER) : qset(this.R[k], qn[0], qn[1], qn[2], qn[3]);
    });
  }
}
