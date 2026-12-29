








const PAW_GAITS = [
  { falls: [0.25, 0.75, 0, 0.5], down: 0.64 },
  { falls: [0.375, 0.875, 0.875, 0.375], down: 0.45 },
  { falls: [0.22, 0.1, 0.6, 0.7], down: 0.26 },
];
const PAW_FLAT = [0, 0, 0],
  PAW_FREE = [0, 0];

const PW_AT = [0, 0, 0], PW_P = [0, 0, 0], PW_J = [0, 0, 0], PW_D = [0, 0, 0], PW_W = [0, 0, 0], PW_BONE = [0, 0, 0], PW_POLE = [0, 0, 0],
  PW_YAW = [0, 0, 0, 1], PW_Q = [0, 0, 0, 1], PW_Q2 = [0, 0, 0, 1];

class Paws {





  constructor(sk, feet, o) {
    this.sk = sk;
    this.feet = feet;
    this.o = { from: [1.8, 3.9], bounce: 1, lead: 1, ...o };
    this.w = [1, 0, 0];
    this.g = 0;
    this.on = 0;
    this.sink = [0, 0];
    this.load = [0, 0, 0, 0];
    this.shift = [];
    this.turnP = [];
    this.turnT = [];
    feet.o.duty = [0.64, 0.64];
    feet.o.phase = PAW_GAITS[0].falls.map(x => (1 - x) % 1);
    const b = sk.b;
    this.lean0 = this.o.legs.map(([, a, , , t]) => atan2(b[a][2] - b[t][2], b[a][1] - b[t][1]));
    this.long = this.o.legs.map(([, a, l, p, t]) => vdist(b[a], b[l]) + vdist(b[l], b[p]) + vdist(b[p], b[t]));
  }

  fall(g, i) {
    return PAW_GAITS[g].falls[this.o.lead > 0 ? i : i ^ 1];
  }

  gait(dt, sp) {
    const F = this.feet,
      W = this.w,
      u = this.o.from;

    if (this.g < 2 && sp > u[this.g]) this.g++;
    else if (this.g > 0 && sp < u[this.g - 1] * 0.8) this.g--;
    let s = 0,
      down = 0;
    for (let i = 0; i < 3; i++) {
      W[i] = F.go ? damp(W[i], i === this.g ? 1 : 0, 7, dt) : i === this.g ? 1 : 0;
      s += W[i];
      down += W[i] * PAW_GAITS[i].down;
    }
    for (let i = 0; i < 3; i++) W[i] /= s;
    F.o.duty[0] = F.o.duty[1] = down / s;

    const most = (0.55 * dt * max(sp, 0.35)) / F.o.stride(sp),
      P = F.o.phase;
    for (let i = 0; i < 4; i++) {
      const e = (((1 - this.fall(this.g, i) - P[i] + 1.5) % 1) + 1) % 1 - 0.5;
      P[i] = F.go ? (P[i] + clamp(e * (1 - exp(-6 * dt)), -most, most) + 1) % 1 : (P[i] + e + 1) % 1;
    }
    this.on = damp(this.on, F.go ? 1 : 0, F.go ? 9 : 6, dt);
  }


  back(dt, { front = 0, rear = 0, x = 0, z = 0, arch = 0, side = 0, roll = 0, turn = 0, level = 1 } = {}) {
    const K = this.sk,
      F = this.feet,
      f = F.f,
      [w, t, g] = this.w,
      [h, l, m, c] = this.o.spine,
      b = K.b,
      a = F.ph * TAU,
      n = this.on * this.o.bounce,
      s = this.o.lead,
      y = K.P[0][1];
    let hip = 0,
      chest = 0,
      tilt = 0,
      lift = 0;
    if (n > 0.004) {

      front += n * (w * 0.014 * cos(2 * a - 7.16) - t * 0.02 * cos(2 * a - 1.26) - g * 0.045 * cos(a - 1.82));
      rear += n * (w * 0.017 * cos(2 * a - 4.02) - t * 0.02 * cos(2 * a - 1.26) - g * 0.042 * cos(a - 4.96));
      hip = -n * s * (w * 0.09 * cos(a) + t * 0.055 * cos(a - 5.5));
      chest = n * s * (t * 0.05 * cos(a - 5.5) - w * 0.07 * cos(a - 1.57));
      tilt = -n * s * w * 0.055 * cos(a - 5.15);

      const k = n * g * cos(a - 3.46);
      arch += 0.36 * k;
      z += 0.06 * k;
      lift = n * g * 0.012 * cos(2 * a - 6.8);
    }
    const S = this.sink,
      e = 1 - exp(-14 * dt);
    front += ((f[0].p[1] + f[1].p[1]) / 2 - y) * level + lift - S[0];
    rear += ((f[2].p[1] + f[3].p[1]) / 2 - y) * level + lift - S[1];
    K.T[h] = [x, rear, z];
    K.L[h] = qmul(qaxis(0, 0, 1, roll + tilt), qeuler(-arch * 0.5, turn + hip - side * 0.3, 0));
    K.bend(l, arch * 0.34, side * 0.4 - hip * 0.6, -tilt * 0.5);
    K.bend(m, arch * 0.38, side * 0.5 - hip * 0.4 + chest * 0.5, -tilt * 0.5);
    K.bend(c, arch * 0.28, side * 0.4 + chest * 0.5, 0);
    K.fk(1, c + 1);

    const v = vsub(K.P[c], K.P[h]),
      far0 = vlen(v),
      up = clamp(b[c][1] + front - b[h][1] - rear, -0.97 * far0, 0.97 * far0),
      flat = max(1e-4, hyp(v[0], v[2])),
      out = sqrt(far0 * far0 - up * up) / flat;
    K.R[h] = qmul(qfromTo(vmul(v, 1 / far0), [(v[0] * out) / far0, up / far0, (v[2] * out) / far0]), K.R[h]);
    K.fk(l, c + 1);

    for (let q = 0; q < 2; q++) {
      const T = K.R[q ? h : c],
        J = K.P[q ? h : c],
        j = b[q ? h : c];
      let d = 0;
      for (let i = q * 2; i < q * 2 + 2; i++) {
        const L = this.o.legs[i],
          p = f[i].p;
        if (!f[i].on) continue;
        const o = vadd(J, qrot(T, vsub(b[L[1]], j))),
          r = this.long[i] * 0.95,
          far = hyp(o[0] - p[0], o[2] - p[2]);
        d = max(d, o[1] - p[1] - b[L[4]][1] - sqrt(max(0.02, r * r - far * far)));
      }
      S[q] = clamp(S[q] + d * e, 0, 0.16);
    }
  }


  legs(dt, { hang = PAW_FREE, set = null, fold = PAW_FREE, lie = 0 } = {}) {
    const K = this.sk,
      b = K.b,
      F = this.feet.f,
      [hips, , , chest] = this.o.spine;
    for (let i = 0; i < 4; i++) {
      const [blade, up, low, paw, toe] = this.o.legs[i],
        fore = i < 2,
        side = i % 2 ? -1 : 1,
        f = F[i],
        k = clamp(hang[fore ? 0 : 1], 0, 1),
        fl = fold[fore ? 0 : 1],
        body = K.R[fore ? chest : hips],
        yaw = qaxisTo(PW_YAW, 0, 1, 0, f.yaw);

      const at = vcopy(PW_AT, f.p);
      at[1] = f.p[1] + b[toe][1] + f.up;
      if (k > 0.002) {
        const o = set ? set(i) : PAW_FLAT,
          p = PW_P;
        p[0] = b[toe][0] + side * o[0];
        p[1] = b[toe][1] + o[1];
        p[2] = b[toe][2] + o[2];
        K.attachTo(p, fore ? chest : hips, p);
        p[1] = max(p[1], World.height(p[0], p[2]) + 0.034);
        vlerpTo(at, at, p, k);
      }

      const J = K.attachTo(PW_J, fore ? chest : hips, b[up]),
        d = vsubTo(PW_D, J, at),
        s = sin(f.yaw),
        c = cos(f.yaw);
      let lean = atan2(d[0] * s + d[2] * c, max(0.14, d[1]));
      if (k > 0.002) {
        const q = qrotTo(PW_P, qconjTo(PW_Q, body), d);
        lean = lerp(lean, atan2(q[2], max(0.14, q[1])), k);
      }
      lean = clamp(lean - this.lean0[i], -1.15, 1.15);
      const ld = (this.load[i] = damp(this.load[i], f.on && k < 0.5 ? 1 - 0.6 * sat(abs(lean) * 1.6) : 0, 16, dt));
      if (blade) {
        K.bend(blade, lean * 0.52, 0, 0);
        const T = this.shift[i] || (this.shift[i] = [0, 0, 0]);
        T[0] = 0;
        T[1] = 0.016 * (ld - 0.5);
        T[2] = -0.012 * lean;
        K.T[blade] = T;
        K.fk(blade, blade + 1);
      }
      K.fk(up, up + 1);
      const stand = k > 0.002 ? qslerpTo(PW_YAW, yaw, body, k) : yaw,
        bone = vsubTo(PW_BONE, b[paw], b[toe]);
      let tip = lerp(lean * (fore ? 0.6 : 0.5) + f.pit * (f.on ? 0.8 : fore ? 1.35 : 1.05), 0, k) + fl;

      const S = K.P[up],
        r = (vdist(b[up], b[low]) + vdist(b[low], b[paw])) * 0.985;
      const W = PW_W;
      vaddTo(W, at, qrotTo(W, stand, qrotTo(W, qaxisTo(PW_Q, 1, 0, 0, tip), bone)));
      const over = vdist(S, W) - r;
      if (over > 0) {
        const e = vsubTo(PW_P, S, at),
          to = atan2(e[0] * s + e[2] * c, max(0.02, e[1])) - atan2(bone[2], bone[1]);
        tip += wrapA(to - tip) * sat(over / 0.05) * (1 - k);
        vaddTo(W, at, qrotTo(W, stand, qrotTo(W, qaxisTo(PW_Q, 1, 0, 0, tip), bone)));
      }
      const q = qmulTo(this.turnP[i] || (this.turnP[i] = Q()), stand, qaxisTo(PW_Q, 1, 0, 0, tip)),
        pole = PW_POLE;
      pole[0] = side * (fore ? 0.16 : 0.2);
      pole[1] = fore ? 0 : 0.05;
      pole[2] = fore ? -1 : 1;
      qrotTo(pole, body, pole);
      pole[1] *= 1 - lie;
      K.limb(up, low, paw, W, pole);

      if (k > 0.3) K.raise(up, low, paw, World.height(K.P[low][0], K.P[low][2]) + 0.055);
      K.R[paw] = q;
      vcopy(K.P[toe], at);
      const air = max(k, f.on ? 0 : sat(f.up / 0.05));
      K.R[toe] = qslerpTo(
        this.turnT[i] || (this.turnT[i] = Q()),
        qmulTo(PW_Q, stand, qaxisTo(PW_Q, 1, 0, 0, max(0, f.pit - 0.3) * 0.7)),
        qmulTo(PW_Q2, q, qaxisTo(PW_Q2, 1, 0, 0, fore ? 0.4 : 0.3)),
        air,
      );
    }
  }
}
