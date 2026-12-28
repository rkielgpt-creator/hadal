// ───────────────────────── the Stilt Mourner's balance: a weight four metres up, on two points ─────────────────────────
// An inverted pendulum, for real: the body falls away from whatever foot is under it, and every step is placed where it will catch that fall.
// Nothing here is a walk cycle. Push it and the next foot goes somewhere else.
class Stilts {
  constructor(ground, o = {}) {
    this.ground = ground;
    this.o = { width: 0.44, om: 1.85, reach: 0.98, err: 0.035, lift: 0.24, onStep() {}, ...o };
    this.c = [0, 0]; // the weight, over the ground
    this.v = [0, 0];
    this.p = [0, 0]; // the point that holds it up just now
    this.vd = [0, 0]; // speed it is trying for
    this.f = [1, -1].map(side => ({
      side,
      p: [0, 0, 0],
      to: [0, 0],
      from: [0, 0, 0],
      yaw: 0,
      fy: 0,
      on: true,
      u: 1,
      dur: 0.5,
      up: 0,
      out: 0,
      jolt: 0,
    }));
    this.sup = 0; // which foot has the weight
    this.t = 0;
    this.T = 0.8;
    this.mode = 'stand';
    this.wild = 0; // how far out of its reach the last catch was, 0..1
    this.lost = 0; // seconds past saving
    this.trip = 0; // seconds of real stumbling left: no help from anywhere
    this.err = [0, 0];
    this.goal = [0, 0]; // where the weight wants to be when it stands
    this.off = [0, 0]; // how far the weight is falling away from what holds it, body space, smoothed: +left, +front
    this.hurry = 0;
    this.spot = [0, 0];
    this.steps = 0;
    this.quick = 16; // how smartly a foot follows a pose that holds it
    this.wob = random() * 99;
  }
  place(x, z, yaw) {
    const s = sin(yaw),
      c = cos(yaw);
    this.c = [x, z];
    this.p = [x, z];
    this.goal = [x, z];
    this.spot = [x, z];
    this.v = [0, 0];
    this.vd = [0, 0];
    for (const f of this.f) {
      const w = (f.side * this.o.width) / 2;
      f.p = [x + c * w, 0, z - s * w];
      f.p[1] = this.ground(f.p[0], f.p[2]);
      f.yaw = yaw;
      f.on = true;
      f.up = f.out = f.jolt = 0;
      f.u = 1;
    }
    this.mode = 'stand';
    this.t = this.trip = this.wild = this.lost = 0;
    this.off = [0, 0];
  }
  // a shove: metres a second given to the weight, and which foot (or none) was knocked and how far
  shove(vx, vz, foot, kx = 0, kz = 0) {
    this.v[0] += vx;
    this.v[1] += vz;
    this.trip = max(this.trip, 0.5 + hypot(vx, vz) * 0.9);
    if (foot >= 0) {
      const f = this.f[foot];
      f.jolt = 1;
      if (f.on) {
        f.p[0] += kx;
        f.p[2] += kz;
        f.p[1] = this.ground(f.p[0], f.p[2]);
      } else {
        this.err[0] += kx * 1.6;
        this.err[1] += kz * 1.6;
      }
    }
  }
  lift(f, dur) {
    f.on = false;
    f.u = 0;
    f.dur = dur;
    vcopy(f.from, f.p);
    f.fy = f.yaw;
  }
  land(f, i) {
    f.on = true;
    f.u = 1;
    f.up = f.out = 0;
    f.p[1] = this.ground(f.p[0], f.p[2]);
    this.steps++;
    this.o.onStep(i, f, sat(0.45 + this.wild + hypot(this.v[0], this.v[1]) * 0.25));
  }
  // seconds a step takes at speed s: slow and doubtful in place, quicker as it goes
  beat(s) {
    return s < 0.15 ? 1.02 : lerp(0.86, 0.54, smooth(0.2, 2.3, s));
  }
  swing(f, dt, tx, tz, yaw, hi) {
    f.u = min(1, f.u + dt / max(0.05, f.dur));
    const u = f.u,
      e = u * u * (3 - 2 * u),
      e2 = e * 0.7 + u * 0.3,
      d = hypot(tx - f.from[0], tz - f.from[2]);
    f.p[0] = lerp(f.from[0], tx, e2);
    f.p[2] = lerp(f.from[2], tz, e2);
    f.p[1] = lerp(f.from[1], this.ground(tx, tz), e2);
    // up quickly, a wait at the top, and down like a stamp
    f.up = hi * (0.45 + 0.55 * sat(d / 0.5)) * pow(sin(PI * pow(u, 0.8)), 0.8);
    f.out = 0.1 * sin(PI * u) * sat(d / 0.4);
    f.yaw = f.fy + wrapA(yaw - f.fy) * e;
  }
  weigh(dt, px, pz, help, gx, gz) {
    // move the weight for dt, held up at (px, pz). help 0..1: how much it is steadied toward (gx, gz) by a crutch, or by nerve
    const w2 = this.o.om * this.o.om,
      n = max(1, Math.ceil(dt / 0.009)),
      h = dt / n,
      c = this.c,
      v = this.v;
    for (let i = 0; i < n; i++) {
      let ax = w2 * (c[0] - px) * (1 - help) + help * ((gx - c[0]) * 7.5 - v[0] * 4.6),
        az = w2 * (c[1] - pz) * (1 - help) + help * ((gz - c[1]) * 7.5 - v[1] * 4.6);
      v[0] += ax * h;
      v[1] += az * h;
      c[0] += v[0] * h;
      c[1] += v[1] * h;
    }
    this.p[0] = px;
    this.p[1] = pz;
  }
  // walking, and treading in place: never still
  tread(dt, yaw, turn, vx, vz) {
    const o = this.o,
      om = o.om,
      s = sin(yaw),
      c = cos(yaw),
      A = this.f[this.sup],
      B = this.f[1 - this.sup];
    this.vd[0] = damp(this.vd[0], vx, 2.6, dt);
    this.vd[1] = damp(this.vd[1], vz, 2.6, dt);
    if (hypot(vx, vz) < 0.1) {
      // told to stay: it stays about here
      this.vd[0] += clamp((this.spot[0] - this.c[0]) * 0.5, -0.4, 0.4) * dt * 2.6;
      this.vd[1] += clamp((this.spot[1] - this.c[1]) * 0.5, -0.4, 0.4) * dt * 2.6;
    } else {
      this.spot[0] = this.c[0] + this.v[0] * 0.5;
      this.spot[1] = this.c[1] + this.v[1] * 0.5;
    }
    const sp = hypot(this.vd[0], this.vd[1]),
      wide = o.width * (1 + 0.25 * smooth(1, 2.2, sp)),
      e0 = exp(-om * this.t),
      E1 = exp(om * this.T),
      b0 = this.T / (E1 - 1),
      l0 = (-A.side * wide) / (E1 + 1),
      // how far from the walk it meant to be doing it has been thrown
      dx = (this.c[0] + this.v[0] / om - A.p[0]) * e0 - (this.vd[0] * b0 + c * l0),
      dz = (this.c[1] + this.v[1] / om - A.p[2]) * e0 - (this.vd[1] * b0 - s * l0),
      hurry = this.t < 0.05 ? this.hurry * 0.5 : smooth(0.1, 0.34, hypot(dx, dz)),
      T = max(0.36, this.T * (1 - 0.5 * hurry)),
      dbl = min(0.15, T * 0.2) * (1 - hurry * 0.7);
    this.hurry = hurry;
    this.t += dt;
    let px = A.p[0],
      pz = A.p[2];
    if (this.t < dbl && B.on) {
      const k = smooth(0, 1, this.t / dbl);
      px = lerp(B.p[0], px, k);
      pz = lerp(B.p[2], pz, k);
    } else if (B.on) this.lift(B, max(0.2, T - this.t));
    this.weigh(dt, px, pz, 0, 0, 0);
    // where the fall will have got to when the other foot comes down, and so where that foot must be
    const left = max(0, T - this.t),
      E = exp(om * left),
      x0 = this.c[0] + this.v[0] / om,
      x1 = this.c[1] + this.v[1] / om,
      ex = px + (x0 - px) * E,
      ez = pz + (x1 - pz) * E,
      T2 = this.beat(sp),
      E2 = exp(om * T2),
      bl = wide / (E2 + 1),
      bf = T2 / (E2 - 1);
    let tx = ex - this.vd[0] * bf + c * B.side * bl + this.err[0],
      tz = ez - this.vd[1] * bf - s * B.side * bl + this.err[1];
    // the legs do not cross, unless it is that or fall
    const lx = c * (tx - A.p[0]) - s * (tz - A.p[2]),
      gap = lx * B.side,
      least = lerp(0.2, -0.8, hurry);
    if (gap < least) {
      tx += c * B.side * (least - gap);
      tz -= s * B.side * (least - gap);
    }
    // nor reach further than they are long
    const bx = this.c[0] + this.v[0] * left,
      bz = this.c[1] + this.v[1] * left,
      d = hypot(tx - bx, tz - bz);
    this.wild = damp(this.wild, smooth(0.62, o.reach, d), 9, dt);
    if (d > o.reach) {
      tx = bx + ((tx - bx) / d) * o.reach;
      tz = bz + ((tz - bz) / d) * o.reach;
      this.lost += dt * smooth(o.reach, o.reach * 1.9, d);
    } else this.lost = max(0, this.lost - dt * 0.8);
    const q = World.collide(tx, tz, 0.1);
    B.to[0] = q[0];
    B.to[1] = q[1];
    if (!B.on) {
      B.dur = max(0.16, T - dbl);
      this.swing(B, dt, B.to[0], B.to[1], yaw + turn * left, o.lift);
      if (this.t >= T || B.u >= 1) {
        this.land(B, 1 - this.sup);
        this.sup = 1 - this.sup;
        this.t = 0;
        this.T = T2 * rnd(0.93, 1.09);
        // no two steps land quite where they were meant to
        this.err[0] = rnd(-1, 1) * o.err;
        this.err[1] = rnd(-1, 1) * o.err;
      }
    }
  }
  // standing to do something: feet at given places, the weight steadied over `goal`. homes: [[x,z,yaw],[x,z,yaw]] in the world
  // a fourth number in a home is how high the pose holds that foot: then the pose has it, and the other one has everything
  // help: 1 with the crutch planted, less without. Returns true when it is standing where it was asked to
  stand(dt, yaw, homes, help) {
    const om = this.o.om,
      a = this.f[0],
      b = this.f[1];
    this.wob += dt;
    this.trip = max(0, this.trip - dt);
    this.vd[0] = damp(this.vd[0], 0, 4, dt);
    this.vd[1] = damp(this.vd[1], 0, 4, dt);
    // press on whichever foot will bring it back
    const on = (a.on ? 1 : 0) + (b.on ? 1 : 0),
      x0 = this.c[0] + this.v[0] / om,
      x1 = this.c[1] + this.v[1] / om;
    let px = this.goal[0],
      pz = this.goal[1];
    if (on === 2) {
      const dx = b.p[0] - a.p[0],
        dz = b.p[2] - a.p[2],
        L = dx * dx + dz * dz + 1e-6,
        k = sat(((x0 * 2.2 - this.goal[0] * 1.2 - a.p[0]) * dx + (x1 * 2.2 - this.goal[1] * 1.2 - a.p[2]) * dz) / L);
      px = a.p[0] + dx * k;
      pz = a.p[2] + dz * k;
    } else if (on === 1) {
      const q = a.on ? a : b;
      px = q.p[0];
      pz = q.p[2];
    }
    const k = help * (1 - 0.85 * sat(this.trip * 1.6)),
      w = 0.055 * (1.25 - help);
    this.weigh(dt, px, pz, k, this.goal[0] + w * n1(this.wob * 0.9), this.goal[1] + w * n1(this.wob * 0.77 + 40));
    let settled = true;
    for (let i = 0; i < 2; i++) {
      const f = this.f[i],
        h = homes[i],
        e = hypot(h[0] - f.p[0], h[1] - f.p[2]);
      if (h[3] > 0.02 || f.own) {
        if (h[3] > 0.02) {
          f.on = false;
          f.own = true;
          f.u = 0.5;
          f.up = f.out = 0;
          f.p[0] = damp(f.p[0], h[0], this.quick, dt);
          f.p[2] = damp(f.p[2], h[1], this.quick, dt);
          f.p[1] = this.ground(f.p[0], f.p[2]);
          f.yaw = dampA(f.yaw, h[2], 8, dt);
        } else {
          f.own = false;
          this.wild = max(this.wild, 0.6);
          this.land(f, i);
        }
        settled = false;
      } else if (!f.on) {
        settled = false;
        this.swing(f, dt, h[0], h[1], h[2], this.o.lift * 0.8);
        if (f.u >= 1) this.land(f, i);
      } else if ((e > 0.13 || abs(wrapA(h[2] - f.yaw)) > 0.4) && on === 2) {
        settled = false;
        const g = this.f[1 - i],
          e2 = hypot(homes[1 - i][0] - g.p[0], homes[1 - i][1] - g.p[2]);
        if (e >= e2 || e2 < 0.13) this.lift(f, clamp(0.26 + e * 0.22, 0.28, 0.5));
        break;
      }
    }
    const far = hypot(x0 - px, x1 - pz);
    this.wild = damp(this.wild, smooth(0.3, 0.8, far), 8, dt);
    // with the crutch well planted it may stand as wide as it likes. Knock it then, and there is nothing under it
    this.lost = far > 1.25 && k < 0.6 ? this.lost + dt : max(0, this.lost - dt);
    return settled;
  }
  // from standing to walking: keep whatever fall there is, give the weight to the foot it is leaning on least badly
  go() {
    if (this.mode === 'tread') return;
    this.mode = 'tread';
    for (const f of this.f)
      if (f.own) {
        f.own = false;
        f.on = true;
        f.u = 1;
      }
    this.hurry = 0;
    this.spot[0] = this.c[0];
    this.spot[1] = this.c[1];
    const a = this.f[0],
      b = this.f[1],
      x = this.c[0] + this.v[0] / this.o.om,
      z = this.c[1] + this.v[1] / this.o.om;
    if (a.on && b.on) this.sup = hypot(x - a.p[0], z - a.p[2]) < hypot(x - b.p[0], z - b.p[2]) ? 0 : 1;
    else this.sup = a.on ? 0 : 1;
    // it leans over the foot that stays before the other comes up
    const A = this.f[this.sup],
      k = 0.55;
    if (a.on && b.on) {
      this.v[0] += (A.p[0] - x) * k * this.o.om;
      this.v[1] += (A.p[2] - z) * k * this.o.om;
    }
    this.t = this.f[1 - this.sup].on ? 0 : this.f[1 - this.sup].u * this.T;
    this.T = 0.7;
  }
  halt(x, z) {
    if (this.mode === 'stand') return;
    this.mode = 'stand';
    this.goal[0] = x === undefined ? this.c[0] + this.v[0] * 0.25 : x;
    this.goal[1] = z === undefined ? this.c[1] + this.v[1] * 0.25 : z;
  }
  // what the rest of the body should know about it
  feel(dt, yaw) {
    const s = sin(yaw),
      c = cos(yaw),
      x = this.c[0] + (this.v[0] - this.vd[0]) / this.o.om - this.p[0],
      z = this.c[1] + (this.v[1] - this.vd[1]) / this.o.om - this.p[1];
    this.off[0] = damp(this.off[0], clamp(c * x - s * z, -1, 1), 9, dt);
    this.off[1] = damp(this.off[1], clamp(s * x + c * z, -1, 1), 9, dt);
    for (const f of this.f) f.jolt = damp(f.jolt, 0, 7, dt);
  }
}
