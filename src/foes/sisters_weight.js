// ───────────────────────── what Vesper swings: the weight that drove the light, on the chain that carried it ─────────────────────────
// The chain runs from the barrel on her back through a ring at her hip and the eye of the handle in her hand, and what is left over hangs from there with
// a hundredweight of iron at its end. The weight is thrown, not held: it is two heavy points, the ring it hangs by and its foot, that fall, swing, drag and
// come to rest. A blow only leads it. While `lead` is 0 nobody holds it back; at 1 it goes where the handle points, as fast as iron will follow.
//   out    metres of chain beyond her hand. Whatever is paid out turns the barrel, and the wheels, and spins the governor up
//   aim    where a blow wants the foot of it to be, or null for "along the handle"
const SWUNG = { eye: 0.225, long: 0.36, r: 0.105, rest: 0.17, pitch: 0.0595, links: 72, spool: [-0.096, 1.41, -0.258], ring: [-0.278, 1.045, -0.035] };
class ClockWeight {
  constructor(assets) {
    this.row = R.takeRow();
    this.act = { mesh: assets.sisWeight, m: m4(), em: 0.04, rim: 0.3 };
    this.links = { mesh: assets.sisChain, skin: 1, row: this.row, em: 0.03, rim: 0.25, noRefl: true };
    this.a = null; // the ring it hangs by, and where that was
    this.a0 = [0, 0, 0];
    this.b = [0, 0, 0]; // its foot
    this.b0 = [0, 0, 0];
    this.eye = [0, 0, 0];
    this.out = SWUNG.rest;
    this.run = 0; // metres a second the chain is running out (+) or in (-)
    this.d = [0, -1, 0];
    this.speed = 0;
    this.low = false; // on the ground
    this.press = 0; // 1: it is dragged, and all of its hundredweight keeps it down
    this.pts = [];
    this.t = 0;
  }
  free() {
    R.freeRow(this.row);
  }
  // lead 0..1, out: metres of chain it may have now
  step(f, dt, eye, dir, lead, out, aim) {
    const L = SWUNG.long;
    this.t += dt;
    if (!this.a || dist2(this.a, eye) > 6 || abs(this.a[1] - eye[1]) > 6) {
      this.a = [eye[0], eye[1] - this.out, eye[2]];
      this.b = [eye[0], eye[1] - this.out - L, eye[2]];
      this.a0 = this.a.slice();
      this.b0 = this.b.slice();
      this.eye = eye.slice();
    }
    if (dt > 1e-4) {
      this.run = damp(this.run, clamp((out - this.out) / dt, -14, 14), 20, dt);
      this.out = out;
    }
    const n = clamp(Math.ceil(dt * 150), 1, 5),
      h = dt / n,
      was = this.eye,
      { a, b, a0, b0 } = this,
      keep = exp(-0.55 * h),
      hold = 1 - exp(-(lead > 0.98 ? 46 : 26 * lead) * h),
      foot = this.b.slice();
    if (dt > 1e-4)
      for (let s = 1; s <= n; s++) {
        const e = vlerp(was, eye, s / n);
        for (const [p, q, m] of [
          [a, a0, 1],
          [b, b0, 1],
        ])
          for (let c = 0; c < 3; c++) {
            const v = (p[c] - q[c]) * keep;
            q[c] = p[c];
            p[c] += v - (c === 1 ? (12.5 + 34 * this.press) * m * h * h : 0);
          }
        if (hold > 0.001) {
          const to = aim || vmad(e, dir, out + L);
          for (let c = 0; c < 3; c++) b[c] += (to[c] - b[c]) * hold;
        }
        for (let k = 0; k < 7; k++) {
          // the chain does not stretch
          let x = a[0] - e[0],
            y = a[1] - e[1],
            z = a[2] - e[2],
            l = sqrt(x * x + y * y + z * z) + 1e-9;
          if (l > out) {
            const q = (l - out) / l;
            a[0] -= x * q;
            a[1] -= y * q;
            a[2] -= z * q;
          }
          // and the rod does not bend. Nearly all the weight is at its foot
          x = b[0] - a[0];
          y = b[1] - a[1];
          z = b[2] - a[2];
          l = sqrt(x * x + y * y + z * z) + 1e-9;
          const q = (l - L) / l,
            w = 0.82;
          a[0] += x * q * w;
          a[1] += y * q * w;
          a[2] += z * q * w;
          b[0] -= x * q * (1 - w);
          b[1] -= y * q * (1 - w);
          b[2] -= z * q * (1 - w);
          // the ground, and her own skirts
          const stand = clamp((a[1] - b[1]) / L),
            fb = World.height(b[0], b[2]) + SWUNG.r + 0.045 * stand * stand,
            fa = World.height(a[0], a[2]) + 0.09;
          this.low = b[1] < fb + 0.012;
          if (b[1] < fb) {
            b[1] = fb;
            const g = 1 - exp(-7 * h);
            b0[0] += (b[0] - b0[0]) * g;
            b0[2] += (b[2] - b0[2]) * g;
          }
          if (a[1] < fa) a[1] = fa;
          for (const p of [a, b]) {
            const X = p[0] - f.pos[0],
              Z = p[2] - f.pos[2],
              r = hypot(X, Z) + 1e-9,
              R_ = p === b ? 0.36 : 0.3;
            if (r < R_ && p[1] - f.pos[1] < 1.2 && !f.dead) {
              p[0] += (X / r) * (R_ - r);
              p[2] += (Z / r) * (R_ - r);
            }
          }
        }
      }
    this.speed = dt > 1e-4 ? damp(this.speed, vdist(foot, b) / dt, 30, dt) : this.speed;
    this.eye = eye.slice();
    this.d = vnorm(vsub(b, a));
    this.act.m = m4trs(a, qfromTo([0, -1, 0], this.d));
  }
  // a point of the whole length from the handle's eye (0) to the foot (1) and beyond
  at(u) {
    const l = vdist(this.eye, this.a),
      t = u * (l + SWUNG.long);
    return t < l ? vlerp(this.eye, this.a, t / (l + 1e-9)) : vmad(this.a, this.d, t - l);
  }
  // the links, counted from the weight's end, so that they run through her hand when it flies
  draw(rig) {
    const from = rig.attach(3, SWUNG.spool),
      ring = rig.attach(1, SWUNG.ring),
      P = [];
    const hang = (a, b, more, n) => {
      const l = vdist(a, b),
        sag = more > 0 ? min(sqrt(0.375 * (l + 0.02) * more), 0.7 * (l + more)) : 0;
      for (let i = P.length ? 1 : 0; i <= n; i++) {
        const u = i / n,
          p = vlerp(a, b, u);
        p[1] -= sag * 4 * u * (1 - u);
        p[1] = max(p[1], World.height(p[0], p[2]) + 0.03);
        P.push(p);
      }
    };
    const tight = clamp(abs(this.run) / 3 + clamp(this.speed / 9) * 0.7);
    hang(from, ring, 0.03 * (1 - tight), 5);
    hang(ring, this.eye, lerp(0.22, 0.004, tight), 10);
    hang(this.eye, vmad(this.a, this.d, 0.012), max(0, this.out - vdist(this.eye, this.a)), 12);
    // backwards along it
    let i = P.length - 1,
      run = 0.02,
      k = 0;
    const row = this.row;
    for (; k < SWUNG.links && i > 0; ) {
      const a = P[i],
        b = P[i - 1],
        l = vdist(a, b);
      if (run >= l || l < 1e-6) {
        run -= l;
        i--;
        continue;
      }
      const p = vlerp(a, b, run / l),
        d = vmul(vsub(a, b), 1 / l);
      R.setBone(row, k, qfromTo([0, 0, 1], d), p, BONE_AT0);
      run += SWUNG.pitch;
      k++;
    }
    for (; k < SWUNG.links; k++) setBoneS(row, k, BONE_STILL, from, 0, 0, 0);
  }
}
