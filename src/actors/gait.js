// ───────────────────────── feet that stay where they are put ─────────────────────────
// Every sole is locked to a spot in the world until it is lifted. Walking swings a foot to where the body is going to be; standing
// shuffles one foot at a time back under the hips; an authored move says where the feet should be and they get there by stepping.
// A planted foot passes under the hips over speed × (time it is down). Keep that within what a nearly straight leg can span, about 0.45 m either
// side, or the hips have to sink to reach it and he runs in a crouch (tests/gait.js measures this)
const heroStride = s => (s < 1.9 ? lerp(0.92, 1.62, smooth(0.3, 1.9, s)) : lerp(1.62, 3.3, smooth(1.9, 6.2, s)));
const HFOOTW = 0.022; // how high a sole must be authored before it counts as lifted
class Steps {
  constructor() {
    this.f = [0, 1].map(() => ({
      x: 0,
      z: 0,
      yaw: 0,
      lift: 0,
      pit: 0,
      gy: 0,
      sp: 0,
      sr: 0,
      w: [0, 0, 0],
      air: 0,
      u: 0,
      dur: 0.25,
      h: 0.05,
      a: [0, 0, 0, 0],
      ox: 0,
      oz: 0,
      oy: 0,
      hop: 0,
    }));
    this.ph = 0;
    this.mode = '';
    this.fresh = true;
    this.on = null; // (foot, strength) when a sole lands
    this.lx = 0;
    this.lz = 0;
  }
  // where the pose would like foot s to rest, in the world
  home(s, p, pos, yaw) {
    const o = GROUPS[s ? 'rf' : 'lf'].o,
      r = GROUPS[s ? 'rfR' : 'lfR'].o,
      c = cos(yaw),
      n = sin(yaw);
    return [pos[0] + c * p[o] + n * p[o + 2], pos[2] - n * p[o] + c * p[o + 2], yaw + p[r], p[r + 1]];
  }
  place(p, pos, yaw) {
    for (let s = 0; s < 2; s++) {
      const h = this.home(s, p, pos, yaw),
        F = this.f[s];
      F.x = h[0];
      F.z = h[1];
      F.yaw = h[2];
      F.pit = h[3];
      F.lift = F.air = F.ox = F.oz = F.oy = F.hop = 0;
    }
    this.fresh = false;
    this.mode = '';
  }
  // o: {pos, yaw, v:[x,z], want: speed asked for, dir: its heading, leg: how far the hips turn toward travel, ground, w: half width}
  walk(p, dt, o) {
    if (this.fresh) this.place(p, o.pos, o.yaw);
    const s = hypot(o.v[0], o.v[1]),
      go = o.want > 0.12 || s > 0.7;
    if (this.mode !== (go ? 'go' : 'stay')) {
      const was = this.mode;
      this.mode = go ? 'go' : 'stay';
      if (go) this.setOff(o, s);
      else if (was === 'go')
        for (const F of this.f)
          if (F.air) {
            F.dur = clamp(0.3 - s * 0.02, 0.18, 0.3);
            F.u = min(F.u, 0.8);
            F.h = 0.05;
          }
      if (was !== 'go' && was !== 'stay')
        for (const F of this.f) {
          F.hop = 0;
          F.ox = F.oz = F.oy = 0;
          if (F.lift > 0.01) this.raise(F, 0.2, 0.04);
        }
    }
    if (go) this.cycle(p, dt, o, s);
    else this.settle(p, dt, o);
    this.floor(o, dt);
  }
  raise(F, dur, h) {
    F.air = 1;
    F.u = 0;
    F.dur = dur;
    F.h = h;
    F.a[0] = F.x;
    F.a[1] = F.z;
    F.a[2] = F.yaw;
    F.a[3] = F.gy;
  }
  // first step: the foot left behind goes first
  setOff(o, s) {
    const d = s > 0.4 ? vnorm([o.v[0], 0, o.v[1]]) : dirY(o.dir),
      b = this.f.map(F => (F.x - o.pos[0]) * d[0] + (F.z - o.pos[2]) * d[2]),
      duty = this.duty(s);
    const air = this.f.findIndex(F => F.air),
      first = air >= 0 ? air : b[0] < b[1] ? 0 : 1,
      q = duty + (air >= 0 ? this.f[air].u * (1 - duty) : 0);
    this.ph = (q + (first ? 0.5 : 0)) % 1;
  }
  duty(s) {
    return s < 4.4 ? lerp(0.62, 0.34, smooth(1.6, 4.4, s)) : lerp(0.34, 0.305, smooth(4.4, 6, s));
  }
  cycle(p, dt, o, s) {
    const se = max(s, min(o.want * 0.7, 2.9)),
      // with his eyes on a foe: going round it slowly he steps and closes, never crossing his feet; giving ground, the steps are short and feel their way
      shuf = o.shuffle || 0,
      wary = o.back || 0,
      L = lerp(heroStride(se), 1.1, shuf) * (1 - 0.14 * wary) * (o.stride || 1),
      duty = lerp(this.duty(s), 0.48, shuf) + 0.05 * wary,
      rate = (se / L) * (o.rate || 1),
      run = smooth(2.2, 4.4, s),
      dash = smooth(4.6, 6, s),
      A = L * duty * 0.5,
      land = A * 0.94 - 0.045 * run; // a runner comes down nearly under himself, and pushes off far behind
    this.rate = rate;
    this.ph = (this.ph + rate * dt) % 1;
    // aim for where the body will be, leaning on what is being asked more than on what is happening
    const wx = sin(o.dir) * o.want,
      wz = cos(o.dir) * o.want,
      px = lerp(o.v[0], wx, 0.4),
      pz = lerp(o.v[1], wz, 0.4),
      pl = hypot(px, pz) || 1,
      dx = px / pl,
      dz = pz / pl,
      hy = o.yaw + (o.leg || 0),
      fw = dx * sin(hy) + dz * cos(hy); // 1 forward, -1 back
    const wd = lerp(lerp(o.w || 0.12, 0.075, run * (1 - wary)), 0.25, shuf) + 0.025 * wary,
      cs = cos(hy),
      sn = sin(hy);
    for (let k = 0; k < 2; k++) {
      const F = this.f[k],
        q = (this.ph + (k ? 0.5 : 0)) % 1,
        sx = k ? -1 : 1,
        limp = o.limp && k ? o.limp : 0;
      if (q < duty) {
        if (F.air) this.land(k, 0.35 + s * 0.13);
        const u = q / duty;
        const f = max(fw, 0),
          b = max(-fw, 0);
        const toe = u > 0.6 ? pow((u - 0.6) / 0.4, 1.5) * lerp(0.6, 0.95, run) : 0,
          heel = u < 0.16 ? (-(0.16 - u) / 0.16) * lerp(0.26, 0.12, run) : 0;
        F.pit = (toe + heel) * f + (u < 0.3 ? (0.3 - u) * 1.5 : 0) * b;
        F.lift = 0;
        F.gy = o.ground(F.x, F.z);
        // the body has run on past this foot: let the sole drag rather than tear the leg
        const ex = F.x - o.pos[0],
          ez = F.z - o.pos[2],
          e = hypot(ex, ez),
          M = 0.74;
        if (e > M) {
          F.x = o.pos[0] + (ex / e) * M;
          F.z = o.pos[2] + (ez / e) * M;
        }
      } else {
        const u = (q - duty) / (1 - duty);
        if (!F.air) this.raise(F, 0, 0);
        F.u = u;
        const tr = ((1 - u) * (1 - duty)) / max(rate, 0.1),
          ty = o.yaw + (o.leg || 0) + clamp((o.turn || 0) * tr * 0.6, -0.5, 0.5),
          tx = o.pos[0] + px * tr + dx * land + cos(ty) * sx * wd,
          tz = o.pos[2] + pz * tr + dz * land - sin(ty) * sx * wd,
          e = u * u * (3 - 2 * u) * 0.65 + u * 0.35;
        F.x = lerp(F.a[0], tx, e);
        F.z = lerp(F.a[1], tz, e);
        F.yaw = F.a[2] + wrapA(ty + sx * lerp(0.16, 0.08, run) - F.a[2]) * smooth(0.05, 0.85, u);
        const g1 = o.ground(tx, tz),
          g = lerp(F.a[3], g1, e),
          up = (lerp(0.06, 0.27, run) + 0.09 * dash * max(fw, 0) + abs(g1 - F.a[3]) * 0.25) * (1 - limp * 0.7) * (1 - 0.3 * shuf - 0.25 * wary);
        F.gy = max(g, o.ground(F.x, F.z));
        // walking, the toe skims; running, the heel is thrown up behind first and the knee comes through after it
        F.lift = up * pow(sin(PI * pow(u, lerp(0.8, 0.64, run))), 1.1) + 0.006;
        F.pit = lerp(
          lerp(0.6, 1.4, run) * max(fw, 0) - 0.1 * max(-fw, 0),
          lerp(-0.26, -0.12, run) * max(fw, 0) + 0.45 * max(-fw, 0),
          smooth(0, 0.85, u),
        );
      }
    }
  }
  settle(p, dt, o) {
    let busy = false;
    const s = hypot(o.v[0], o.v[1]);
    const H = [0, 1].map(k => this.home(k, p, o.pos, o.yaw));
    for (let k = 0; k < 2; k++) {
      const F = this.f[k],
        h = H[k];
      if (!F.air) continue;
      busy = true;
      F.u = min(1, F.u + dt / F.dur);
      const tr = (1 - F.u) * F.dur,
        tx = h[0] + o.v[0] * tr * 0.9,
        tz = h[1] + o.v[1] * tr * 0.9,
        e = F.u * F.u * (3 - 2 * F.u);
      F.x = lerp(F.a[0], tx, e);
      F.z = lerp(F.a[1], tz, e);
      F.yaw = F.a[2] + wrapA(h[2] + clamp((o.turn || 0) * tr, -0.6, 0.6) - F.a[2]) * e;
      F.gy = max(lerp(F.a[3], o.ground(tx, tz), e), o.ground(F.x, F.z));
      F.lift = F.h * sin(PI * pow(F.u, 0.85));
      F.pit = damp(F.pit, lerp(0.35, h[3] - 0.12, smooth(0.1, 0.9, F.u)), 22, dt);
      if (F.u >= 1) {
        this.land(k, 0.22 + s * 0.12);
        F.pit = -0.06;
      }
    }
    // planted: does either foot need to move? the one further from home goes first
    let best = -1,
      bn = 1;
    for (let k = 0; k < 2; k++) {
      const F = this.f[k],
        h = H[k];
      if (F.air) continue;
      F.lift = 0;
      F.gy = o.ground(F.x, F.z);
      F.pit = damp(F.pit, h[3], 11, dt);
      const need = hypot(F.x - h[0], F.z - h[1]) / 0.125 + abs(wrapA(F.yaw - h[2])) / 0.55;
      if (need > bn) {
        bn = need;
        best = k;
      }
    }
    if (best >= 0 && (!busy || bn > 3.2)) {
      const F = this.f[best],
        q = min(bn, 4);
      this.raise(F, lerp(0.3, 0.17, smooth(1, 3.6, q)), lerp(0.035, 0.085, smooth(1, 3, q)));
    }
  }
  land(k, v) {
    const F = this.f[k];
    F.air = 0;
    F.lift = 0;
    this.hit = max(this.hit || 0, v);
    if (this.on) this.on(k, v);
  }
  // feet for an authored move. Low feet stay locked to the floor; if they were left in the wrong place they take a quick step to the right one
  act(p, dt, o) {
    if (this.fresh) this.place(p, o.pos, o.yaw);
    const g = GROUPS,
      air = p[g.air.o],
      bp = abs(wrapA(p[g.body.o]));
    const start = this.mode !== o.key;
    this.mode = o.key;
    for (let k = 0; k < 2; k++) {
      const F = this.f[k],
        h = this.home(k, p, o.pos, o.yaw),
        y = p[g[k ? 'rf' : 'lf'].o + 1],
        low = y < HFOOTW && air < 0.02 && bp < 0.15;
      if (start) {
        F.ox = F.x - h[0];
        F.oz = F.z - h[1];
        F.oy = wrapA(F.yaw - h[2]);
        F.lk = false;
        F.hop = 0;
        if (F.lift > 0.02 && low) {
          F.hop = 1e-3;
          F.hx = F.ox;
          F.hz = F.oz;
          F.hy = F.oy;
          F.hh = F.lift;
        }
        F.air = 0;
      }
      if (low) {
        if (!F.lk) {
          F.lk = true;
          F.wx = h[0] + F.ox;
          F.wz = h[1] + F.oz;
          F.wy = h[2] + F.oy;
          if (!start && F.up > 0.03) {
            this.hit = max(this.hit || 0, 0.4);
            if (this.on) this.on(k, 0.6);
          }
          F.up = 0;
        }
        if (F.hop > 0) {
          // a short corrective step
          F.hop = min(1, F.hop + dt / 0.15);
          const e = smooth(0, 1, F.hop);
          F.ox = F.hx * (1 - e);
          F.oz = F.hz * (1 - e);
          F.oy = F.hy * (1 - e);
          F.x = h[0] + F.ox;
          F.z = h[1] + F.oz;
          F.yaw = h[2] + F.oy;
          F.lift = (F.hh || 0) * (1 - e) + 0.05 * sin(PI * F.hop);
          F.lk = false;
          if (F.hop >= 1) {
            F.hop = 0;
            F.hh = 0;
            F.lift = 0;
            F.lk = true;
            F.wx = F.x;
            F.wz = F.z;
            F.wy = F.yaw;
            if (this.on) this.on(k, 0.35);
          }
        } else {
          F.x = F.wx;
          F.z = F.wz;
          F.yaw = F.wy;
          F.lift = 0;
          F.ox = F.x - h[0];
          F.oz = F.z - h[1];
          F.oy = wrapA(F.yaw - h[2]);
          if (hypot(F.ox, F.oz) > (o.slack || 0.3) || abs(F.oy) > 0.9) {
            F.hop = 1e-3;
            F.hx = F.ox;
            F.hz = F.oz;
            F.hy = F.oy;
            F.hh = 0;
          }
        }
        F.pit = damp(F.pit, h[3], 24, dt);
      } else {
        F.lk = false;
        F.hop = 0;
        F.up = max(F.up || 0, y);
        const q = exp(-13 * dt);
        F.ox *= q;
        F.oz *= q;
        F.oy *= q;
        F.x = h[0] + F.ox;
        F.z = h[1] + F.oz;
        F.yaw = h[2] + F.oy;
        F.lift = y;
        F.pit = damp(F.pit, h[3], 24, dt);
      }
      F.gy = o.ground(F.x, F.z);
    }
    this.floor(o, dt);
  }
  // soles lie on the slope they stand on
  floor(o, dt) {
    for (const F of this.f) {
      const s = sin(F.yaw),
        c = cos(F.yaw),
        near = 1 - smooth(0.02, 0.16, F.lift);
      let sp = 0,
        sr = 0;
      if (near > 0) {
        const a = o.ground(F.x + s * 0.13, F.z + c * 0.13),
          b = o.ground(F.x - s * 0.09, F.z - c * 0.09),
          l = o.ground(F.x + c * 0.05, F.z - s * 0.05),
          r = o.ground(F.x - c * 0.05, F.z + s * 0.05);
        sp = clamp(atan2(b - a, 0.22), -0.6, 0.6) * near;
        sr = clamp(atan2(l - r, 0.1), -0.4, 0.4) * near;
      }
      F.sp = damp(F.sp, sp, 20, dt);
      F.sr = damp(F.sr, sr, 20, dt);
      F.w[0] = F.x;
      F.w[1] = F.gy + F.lift;
      F.w[2] = F.z;
    }
  }
}
// ───────── what the rest of the body does while the feet carry it
// Opposite shoulder and hip go forward together: a positive yaw carries the left side back.
// out: pose to add to; ph: phase (left foot lands at 0); s speed; dx,dz: direction of travel in the body's own frame; leg: turn of the hips
function strideBody(out, ph, s, dx, dz, leg, o) {
  const G = GROUPS,
    W = smooth(0.15, 0.9, s) * (o.w === undefined ? 1 : o.w);
  if (W <= 0) return;
  const run = smooth(2.3, 4.4, s),
    dash = smooth(4.6, 6, s),
    hv = o.heavy === undefined ? 1 : o.heavy,
    c1 = cos(ph * TAU),
    s1 = sin(ph * TAU),
    t2 = ph * 2 * TAU,
    limp = o.limp || 0,
    // down fast onto the landing leg, up slowly: this is where the weight is
    bob = -cos(t2 - lerp(0.75, 1.9, run) + 0.3 * dash) * 0.85 - 0.15 * cos(t2 * 2 - lerp(1.0, 2.9, run)),
    hp = G.hip.o,
    hr = G.hipR.o,
    ch = G.ch.o,
    hd = G.hd.o;
  const shuf = o.shuffle || 0,
    wary = o.back || 0;
  if (shuf > 0.01 || wary > 0.01) {
    // circling: he sinks as he opens and rises a little as he closes, shoulders level, and the lantern goes ahead of him to look
    // giving ground: weight forward over the front foot, chin down, the light held out between them
    const m = W * shuf,
      w = W * wary;
    out[hp + 1] -= m * (0.03 + 0.012 * cos(t2)) + w * 0.035;
    out[hp] += m * dx * 0.03;
    out[ch] += m * 0.03 + w * 0.12;
    out[hd] -= m * 0.02 + w * 0.1;
    out[ch + 2] -= m * dx * 0.05;
    out[G.lh.o] += m * dx * 0.07 - w * 0.06;
    out[G.lh.o + 1] += m * 0.03 + w * 0.09;
    out[G.lh.o + 2] += w * 0.09;
    out[G.rh.o + 1] += w * 0.05 + m * 0.03;
    out[G.sw.o + 1] += w * 0.16 + m * 0.08;
  }
  out[hp] += (s1 * lerp(0.034, 0.018, run) * (1 - 0.6 * shuf) + limp * 0.03 * (0.5 + 0.5 * s1)) * W;
  out[hp + 1] += (lerp(-0.012, -0.05, run) + 0.012 * dash + bob * lerp(0.016, 0.043, run) * hv - limp * 0.045 * max(0, -s1)) * W;
  out[hp + 2] += (run * 0.03 + 0.012 * cos(t2) * (1 - run)) * W;
  const lean = (lerp(0.045, 0.17, run) + 0.1 * dash) * max(dz, -0.4),
    side = lerp(0.035, 0.09, run) * dx;
  out[hr] += (lean * 0.6 + 0.02 * cos(t2 - 1.2)) * W;
  out[hr + 1] += (-c1 * (lerp(0.11, 0.2, run) + 0.06 * dash) * (1 - 0.8 * shuf - 0.35 * wary) + leg * 0.78) * W;
  out[hr + 2] += (s1 * lerp(0.055, 0.035, run) - side - limp * 0.07 * max(0, -s1)) * W;
  out[ch] += (lean * 0.8 + bob * -0.028 * (0.4 + run) + limp * 0.1 * max(0, -s1)) * W;
  out[ch + 1] += (c1 * (lerp(0.17, 0.34, run) + 0.08 * dash) * (1 - 0.8 * shuf - 0.45 * wary) - leg * 0.74) * W;
  out[ch + 2] += (-s1 * lerp(0.03, 0.045, run) - side * 0.35) * W;
  out[hd] += (-lean * 1.05 + bob * 0.03 * (0.5 + run)) * W;
  out[hd + 1] -= c1 * lerp(0.07, 0.11, run) * W;
  out[hd + 2] += s1 * 0.02 * W;
  const rh = G.rh.o,
    lh = G.lh.o,
    sw = lerp(0.035, 0.075, run) * (o.arms === undefined ? 1 : o.arms),
    b2 = -cos(t2 - lerp(1.5, 2.5, run));
  out[rh + 2] += c1 * sw * W;
  out[rh + 1] += b2 * lerp(0.008, 0.022, run) * W;
  // the lantern arm is the free one: it drives, elbow bent, up in front and down behind
  out[lh + 2] -= c1 * sw * lerp(0.9, 1.7, run) * W;
  out[lh + 1] += (b2 * lerp(0.008, 0.024, run) - c1 * lerp(0.006, 0.055, run)) * W;
  out[lh] -= c1 * 0.012 * W;
  out[G.sw.o + 1] += (b2 * lerp(0.022, 0.05, run) + s1 * 0.02) * (o.arms === undefined ? 1 : o.arms) * W;
  out[G.sw.o] -= c1 * 0.035 * W;
}
