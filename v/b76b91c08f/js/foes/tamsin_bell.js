// ───────────────────────── what hangs from Tamsin: her cloth, and the great bell ─────────────────────────

// Cloth hung from her hips, in panels of two or three bones. It keeps its pleats, comes late, and her knees push it out of the way
class TamPanel {
  // first, n: its bones. end: where the last of them stops, as modelled. k: how much it holds its own shape
  constructor(sk, first, n, end, k) {
    this.sk = sk;
    this.first = first;
    this.n = n;
    this.k = k;
    const b = [];
    for (let i = 0; i < n; i++) b.push(sk.b[first + i].slice(0, 3));
    b.push(end);
    this.rest = b.slice(1).map((p, i) => vsub(p, b[i]));
    this.dir = this.rest.map(vnorm);
    this.len = this.rest.map(vlen);
    this.out = vnorm([b[0][0], 0, b[0][2] + 0.02]);
    this.p = b.map(p => p.slice());
    this.q = b.map(p => p.slice());
    this.fresh = true;
  }
  // q0: how the hips are turned. legs: [[a, b, r], …] it may not go through
  step(dt, q0, legs, floor) {
    const { p, q, n, sk, len } = this,
      root = sk.attach(sk.par[this.first], sk.b[this.first]),
      out = qrot(q0, this.out);
    if (this.fresh || vdist(root, p[0]) > 2) {
      this.fresh = false;
      p[0] = root;
      for (let i = 0; i < n; i++) p[i + 1] = vadd(p[i], qrot(q0, this.rest[i]));
      for (let i = 0; i <= n; i++) q[i] = p[i].slice();
    }
    const N = 2,
      h = min(dt, 0.033) / N,
      dr = exp(-2.6 * h),
      hold = 1 - exp(-this.k * h),
      was = p[0];
    for (let s = 0; s < N; s++) {
      p[0] = vlerp(was, root, (s + 1) / N);
      for (let i = 1; i <= n; i++) {
        const a = p[i],
          b = q[i],
          x = (a[0] - b[0]) * dr,
          y = (a[1] - b[1]) * dr,
          z = (a[2] - b[2]) * dr,
          o = a.slice(),
          t = vadd(p[i - 1], qrot(q0, this.rest[i - 1]));
        a[0] += x + (t[0] - a[0]) * hold;
        a[1] += y - 9.5 * h * h + (t[1] - a[1]) * hold;
        a[2] += z + (t[2] - a[2]) * hold;
        for (const [A, B, r] of legs) {
          const e = vsub(B, A),
            v = vsub(a, vmad(A, e, clamp(vdot(vsub(a, A), e) / vdot(e, e)))),
            d = vdot(v, out),
            side = vlen(vsub(v, vmul(out, d)));
          if (side >= r) continue;
          const k = (sqrt(r * r - side * side) - d) * 0.8;
          if (k > 0)
            for (let c = 0; c < 3; c++) {
              // moved, not thrown: the leg takes the speed out of it again
              a[c] += out[c] * k;
              o[c] += out[c] * k * 0.92;
            }
        }
        if (a[1] < floor + 0.03) a[1] = floor + 0.03;
        const c = vsub(a, p[i - 1]);
        q[i] = o;
        p[i] = vmad(p[i - 1], c, len[i - 1] / (vlen(c) || 1));
      }
    }
    for (let i = 0; i < n; i++) {
      sk.P[this.first + i] = p[i].slice();
      sk.R[this.first + i] = qmul(qfromTo(qrot(q0, this.dir[i]), vnorm(vsub(p[i + 1], p[i]))), q0);
    }
  }
}

// The great bell, the wheel and the chain. Everything follows from where the ring on her back is: go away from the middle of the floor and it rises
const PEAL = {
  up: 17.9, // how high the wheel hangs
  wheel: 0.62,
  link: 0.52, // one bone of the chain: two links
  n: 50,
  crown: 4.42, // of the bell, over its lip
  rim: 2.5,
  tongue: 3.35, // where that hangs, over the lip
};
class Peal {
  constructor(assets, at) {
    this.at = at; // the middle of the floor
    this.row = R.takeRow();
    const still = (mesh, o) => ({ mesh, m: m4(), em: 0, rim: 0.05, ...o });
    this.act = { mesh: assets.tamChain, skin: 1, row: max(0, this.row), copies: 1, stride: 0, em: 0, rim: 0.05, hide: this.row < 0 };
    this.bell = still(assets.tamBell);
    this.tongue = still(assets.tamTongue);
    this.wheel = still(assets.tamWheel, { noShadow: true });
    this.block = still(assets.tamBlock, { noShadow: true });
    this.acts = [this.act, this.bell, this.tongue, this.wheel, this.block];
    this.pts = Array.from({ length: PEAL.n + 1 }, () => [0, 0, 0]);
    this.yaw = null; // which way the wheel stands
    this.lip = 5; // how far the lip is off the floor
    this.v = 0; // and how fast it rises
    this.sw = new Springs(4, 1.5, 0.05).tune(2, 4, 1.9, 0.045); // the bell's swing about its crown, two ways, and the tongue's
    this.turn = random() * TAU;
    this.shiver = 0;
    this.t = random() * 9;
    this.creak = 0;
  }
  free() {
    if (this.row >= 0) R.freeRow(this.row);
    this.row = -1;
  }
  // with the bell on the floor, how high the ring has to be when it is d away from the middle
  over(d) {
    const r = PEAL.link * PEAL.n - (PEAL.up - PEAL.crown) - PEAL.wheel * PI * 1.02;
    return PEAL.up - sqrt(max(1, r * r - d * d));
  }
  // a: the ring. s: where the chain lies over her shoulder, and k how much it has to
  step(a, s, k, dt) {
    const W = [this.at[0], this.at[1] + PEAL.up, this.at[2]],
      dx = a[0] - W[0],
      dz = a[2] - W[2],
      d = hypot(dx, dz),
      r = PEAL.wheel;
    this.t += dt;
    if (this.yaw === null) this.yaw = atan2(dx, dz);
    this.yaw = dampA(this.yaw, atan2(dx, dz), 4 * sat(d / 1.5), dt);
    const u = dirY(this.yaw),
      // where a chain from q leaves the wheel, as an angle round it
      leave = q => {
        const x = (q[0] - W[0]) * u[0] + (q[2] - W[2]) * u[2],
          y = q[1] - W[1];
        return atan2(y, x) + acos(r / max(hypot(x, y), r + 0.01));
      },
      on = f => [W[0] + u[0] * r * cos(f), W[1] + r * sin(f), W[2] + u[2] * r * cos(f)];
    let f = leave(a),
      T = on(f),
      l0 = vdist(a, s);
    const S = vlerp(vmad(a, vnorm(vsub(T, a)), l0), s, k);
    f = leave(S);
    T = on(f);
    l0 = vdist(a, S);
    const l1 = vdist(S, T),
      l2 = r * (PI - f);
    let hang = PEAL.link * PEAL.n - l0 - l1 - l2, // what is left of it on the other side
      lip = PEAL.up - hang - PEAL.crown,
      slack = 0;
    if (lip < 0) {
      slack = -lip;
      hang -= slack;
      lip = 0;
    }
    if (dt > 0) this.v = clamp(damp(this.v, (lip - this.lip) / dt, 24, dt), -30, 30);
    this.lip = lip;
    const run = l0 + l1;
    this.creak += abs(run - (this.run || run));
    this.run = run;
    this.sw.step(dt);
    this.shiver = damp(this.shiver, 0, 1.6, dt);
    this.turn += 0.03 * drift(this.t * 0.06) * dt;
    const top = on(PI),
      x = this.sw.x,
      crown = [top[0] + sin(x[0]) * hang * 0.05, W[1] - hang, top[2] + sin(x[1]) * hang * 0.05],
      q = qmul(qmul(qaxis(0, 0, 1, -x[0]), qaxis(1, 0, 0, x[1])), qaxis(0, 1, 0, this.turn));
    this.crown = crown;
    this.p = vsub(crown, qrot(q, [0, PEAL.crown, 0]));
    this.bell.m = m4trs(this.p, q);
    this.tongue.m = m4trs(vadd(this.p, qrot(q, [0, PEAL.tongue, 0])), qmul(qaxis(0, 0, 1, -x[2]), qaxis(1, 0, 0, x[3])));
    const qw = qaxis(0, 1, 0, this.yaw);
    this.wheel.m = m4trs(W, qmul(qw, qaxis(1, 0, 0, -run / r)));
    this.block.m = m4trs(W, qw);
    // the chain, link by link
    const sag = max(0.16 + 0.03 * l1 * k, sqrt(0.375 * slack * l1)),
      side = [u[2], 0, -u[0]],
      long = l1 + slack,
      at = z => {
        if (z < l0) return vlerp(a, S, z / l0);
        z -= l0;
        if (z < long) {
          const e = z / long,
            m = 4 * e * (1 - e),
            w = m * (0.03 + 0.34 * this.shiver) * sin(this.t * 11 - e * 13);
          return vadd(vlerp(S, T, e), [side[0] * w, -m * sag, side[2] * w]);
        }
        z -= long;
        if (z < l2) return on(f + z / r);
        return vlerp(top, crown, clamp((z - l2) / max(hang, 0.01)));
      };
    for (let i = 0; i <= PEAL.n; i++) this.pts[i] = at(i * PEAL.link);
    if (this.row >= 0) for (let i = 0; i < PEAL.n; i++) R.setBone(this.row, i, qfromTo([0, 0, 1], vnorm(vsub(this.pts[i + 1], this.pts[i]))), this.pts[i], [0, 0, i * PEAL.link]);
  }
  // which way the chain pulls at the ring
  pull() {
    return vnorm(vsub(this.pts[1], this.pts[0]));
  }
  // it is struck, or brought up short: k 1 a full toll. mute: whoever did it makes the sound of it
  toll(k = 1, dir = rnd(TAU), mute) {
    this.shiver = min(1.4, this.shiver + 0.8 * k);
    this.sw.kick(0, sin(dir) * 0.1 * k);
    this.sw.kick(1, cos(dir) * 0.1 * k);
    this.sw.kick(2, sin(dir) * 1.05 * k);
    this.sw.kick(3, cos(dir) * 1.05 * k);
    if (!mute) Snd.play('tamsinBell', { p: [this.at[0], this.at[1] + this.lip + 1.4, this.at[2]], v: min(1.2, 0.1 + 1.02 * k), r: rnd(0.985, 1.015) });
  }
  // how far a place is inside the bell's wall: more than 0 is under it
  under(p) {
    return PEAL.rim - hypot(p[0] - this.at[0], p[2] - this.at[2]);
  }
}
