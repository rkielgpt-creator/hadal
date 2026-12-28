// ───────────────────────── creature kit, part 6: four legs ─────────────────────────
// A dog goes on its toes. What looks like a knee bent the wrong way is its heel, and its real shoulder is up beside its neck, on a blade that nothing but
// muscle holds to it. Paws knows how a body like that gets about:
//   gait(dt, sp)   which foot falls when: the walk, the trot and the gallop, each with a beat of its own, and a change of step between them
//   back(dt, o)    hips and withers at the heights you ask for, however the spine is bent between them, and what the gait does to all of it
//   legs(dt, o)    every leg bent to its paw: blades swing, wrists and hocks roll over the toes, paws hang while they are in the air
// Give a Beast's `feet` homes in the order left fore, right fore, left hind, right hind. Call gait() from `over` and the other two from `shape`. See hound.js.

// falls: when each foot comes down, in parts of a stride. down: how much of the stride it stays there
const PAW_GAITS = [
  { falls: [0.25, 0.75, 0, 0.5], down: 0.64 }, // walk: one after the other, a hind foot into the place its fore foot leaves
  { falls: [0.375, 0.875, 0.875, 0.375], down: 0.45 }, // trot: two and two, across
  { falls: [0.22, 0.1, 0.6, 0.7], down: 0.26 }, // gallop: both hind, both fore, and twice in the air
];
const PAW_FLAT = [0, 0, 0],
  PAW_FREE = [0, 0];
// the sums of one leg (legs)
const PW_AT = [0, 0, 0], PW_P = [0, 0, 0], PW_J = [0, 0, 0], PW_D = [0, 0, 0], PW_W = [0, 0, 0], PW_BONE = [0, 0, 0], PW_POLE = [0, 0, 0],
  PW_YAW = [0, 0, 0, 1], PW_Q = [0, 0, 0, 1], PW_Q2 = [0, 0, 0, 1];

class Paws {
  // sk: a Skel. feet: the Feet that go with it. o:
  //   legs    the bones of each leg from the top: [blade (0 if it has none), upper, lower, paw, toes], in the order of the feet
  //   spine   [hips, loin, back, chest]: the fore legs hang from the chest, the hind ones from the hips
  //   from    the speeds at which it breaks into a trot, and into a gallop
  //   bounce  how much its body shows of all this. lead: 1 or -1, which side goes first
  constructor(sk, feet, o) {
    this.sk = sk;
    this.feet = feet;
    this.o = { from: [1.8, 3.9], bounce: 1, lead: 1, ...o };
    this.w = [1, 0, 0]; // how much of each gait there is in its step now
    this.g = 0;
    this.on = 0; // 0 standing, 1 on its way
    this.sink = [0, 0]; // how far a long stride pulls withers and hips down
    this.load = [0, 0, 0, 0]; // how much of the weight each leg has
    this.shift = []; // for each leg: how its blade has slid, and how paw and toes are turned (lists of their own, for the body keeps them)
    this.turnP = [];
    this.turnT = [];
    feet.o.duty = [0.64, 0.64];
    feet.o.phase = PAW_GAITS[0].falls.map(x => (1 - x) % 1);
    const b = sk.b;
    this.lean0 = this.o.legs.map(([, a, , , t]) => atan2(b[a][2] - b[t][2], b[a][1] - b[t][1]));
    this.long = this.o.legs.map(([, a, l, p, t]) => vdist(b[a], b[l]) + vdist(b[l], b[p]) + vdist(b[p], b[t]));
  }
  // which foot of the four: with the other side leading, left and right change places
  fall(g, i) {
    return PAW_GAITS[g].falls[this.o.lead > 0 ? i : i ^ 1];
  }
  // sp: metres a second over the ground. Before Feet moves
  gait(dt, sp) {
    const F = this.feet,
      W = this.w,
      u = this.o.from;
    // it changes step at one speed and back at a lower one, as anything does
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
    // a foot is hurried toward its place in the new beat or kept waiting for it, but never sent back
    const most = (0.55 * dt * max(sp, 0.35)) / F.o.stride(sp),
      P = F.o.phase;
    for (let i = 0; i < 4; i++) {
      const e = (((1 - this.fall(this.g, i) - P[i] + 1.5) % 1) + 1) % 1 - 0.5;
      P[i] = F.go ? (P[i] + clamp(e * (1 - exp(-6 * dt)), -most, most) + 1) % 1 : (P[i] + e + 1) % 1;
    }
    this.on = damp(this.on, F.go ? 1 : 0, F.go ? 9 : 6, dt);
  }
  // Metres: front and rear, how far withers and hips are above where they rest; x, z, the hips out of their place.
  // Radians: arch, + with the back up; side, + bent round to its left; roll, + over onto its right side; turn, of the hips. level: how much it follows the ground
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
      // walking, it goes up over each leg in turn, hips and withers by turns, and swings them round after its feet
      front += n * (w * 0.014 * cos(2 * a - 7.16) - t * 0.02 * cos(2 * a - 1.26) - g * 0.045 * cos(a - 1.82));
      rear += n * (w * 0.017 * cos(2 * a - 4.02) - t * 0.02 * cos(2 * a - 1.26) - g * 0.042 * cos(a - 4.96));
      hip = -n * s * (w * 0.09 * cos(a) + t * 0.055 * cos(a - 5.5));
      chest = n * s * (t * 0.05 * cos(a - 5.5) - w * 0.07 * cos(a - 1.57));
      tilt = -n * s * w * 0.055 * cos(a - 5.15);
      // a gallop is the back closing and opening: all four feet together under it, and then as far apart as they go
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
    // bent as it is, the whole of it is tipped until the withers are where they should be
    const v = vsub(K.P[c], K.P[h]),
      far0 = vlen(v),
      up = clamp(b[c][1] + front - b[h][1] - rear, -0.97 * far0, 0.97 * far0),
      flat = max(1e-4, hyp(v[0], v[2])),
      out = sqrt(far0 * far0 - up * up) / flat;
    K.R[h] = qmul(qfromTo(vmul(v, 1 / far0), [(v[0] * out) / far0, up / far0, (v[2] * out) / far0]), K.R[h]);
    K.fk(l, c + 1);
    // how much further down the body has to come for its feet to stay where they are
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
  // hang: [fore, hind], 0 while the ground has the feet, 1 while the body has them. set(i): where the body has paw i then, [out, up, forward] of where it rests.
  // fold: [fore, hind], how much further its paws are folded back, radians. lie: 0..1, elbows and knees lie down beside it instead of standing up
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
      // where its toes are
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
      // how far the body has come past them: that swings the blade, and tips the paw over its toes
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
      // too far for the leg: the paw stands up on its toes until it is not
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
      // lying down, elbows and hocks stay above the floor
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
