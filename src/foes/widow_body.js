// ───────────────────────── how a Lantern Widow is carried ─────────────────────────
// She goes on four hands: two of her own in front, and behind her his. This is where they stand and how they let go of the floor, how her lamp hangs, and what her clothes
// do meanwhile. The dials it is posed with and what she does with them are in widow.js and widow_moves.js
const WDB = { body: 1, loins: 2, up: 3, low: 4, pouch: 5, tongue: 8, waist: 11, chest: 12, neck: 13, head: 14, rod: 15, lamp: 19, roots: 20, armL: 26, armR: 39, his: 52, hips: 53, face: 54, hisL: 55, hisR: 61, legs: 67, skirts: 71, veil: 103, shirt: 121, edge: 125 };
const WID_LIGHT = [0, 1.58, 0.74], // the middle of the flame, as modelled
  WID_DROP = 0.38, // and how far under its ring the weight of the lamp is
  // a: the first bone of the arm, and n of its fingers. way: where they point on the floor, ahead: how far from the wrist their tips stand. bent: how far the wrist is bent
  // back to stand like that. pole: where its elbow goes
  WID_HANDS = [1, -1, 1, -1].map((s, i) => {
    const his = i > 1,
      w = vnorm(his ? [s * 0.42, 0, -1] : [s * 0.22, 0, 1]);
    return { a: [WDB.armL, WDB.armR, WDB.hisL, WDB.hisR][i], n: his ? 3 : 10, s, his, way: w, ahead: his ? 0.18 : 0.222, bent: (his ? 46 : 36) * D2R, pole: his ? [s * 0.85, 0.7, 0.25] : [s * 0.9, 0.55, -0.45] };
  });
// how the joints of a finger that holds nothing are bent, from how they stand on the floor: claws, at rest, a fist. The knuckle and the next, and the same of the thumb
const WID_GRASP = [[-6, 38, 100], [-38, -12, 46], [-16, 10, 34], [-10, 0, 30]],
  widGrasp = (j, g) => (g < 0 ? lerp(WID_GRASP[j][1], WID_GRASP[j][0], min(1, -g)) : lerp(WID_GRASP[j][1], WID_GRASP[j][2], min(1, g))) * D2R;

class WidowHands {
  constructor(sk, axes, seed) {
    this.sk = sk;
    this.seed = seed;
    const b = sk.b,
      line = new Map(axes.map(a => [a[0], [a[1], a[2], a[3]]]));
    this.L = WID_HANDS.map(h => {
      const W = b[h.a + 2],
        first = h.a + 3;
      return {
        ...h,
        first,
        foot: vmul(h.way, h.ahead),
        up: [-h.way[0] * h.ahead, W[1], -h.way[2] * h.ahead], // from where the fingers stand to the wrist
        tip: [h.way[2], 0, -h.way[0]], // it goes over them about this line
        fore: vnorm(vsub(W, b[h.a + 1])),
        hinge: line.get(h.his ? first : first + 2),
        lines: Array.from({ length: h.n }, (_, i) => line.get(first + i)),
        q: 0,
        g: 0,
        at: [0, 0, 0],
      };
    });
  }
  // hand i. f: where it stands (Feet). o: { k how far it is doing something else, at where, flex, twist, grip, elbow, yaw of the body, t }
  place(i, dt, f, o) {
    const K = this.sk,
      h = this.L[i],
      b = h.a,
      k = o.k || 0,
      flat = qaxis(0, 1, 0, f.yaw);
    // on the floor it goes over its own finger ends as she passes. In the air it hangs from the wrist, and it comes down fingers first
    h.q = damp(h.q, f.on ? clamp(f.pit, 0, 0.8) * 0.85 : lerp(1.0, 0.2, smooth(0.25, 0.95, f.u)), f.on ? 15 : 20, dt);
    const tip = qmul(flat, qaxis(h.tip[0], 0, h.tip[2], h.q));
    let W = vadd(vadd(f.p, qrot(flat, h.foot)), qrot(tip, h.up));
    W[1] += f.up;
    if (k > 0.003) W = vlerp(W, o.at, min(1, k));
    K.L[b] = Q();
    K.fk(b, b + 1);
    const s = sin(o.yaw),
      c = cos(o.yaw),
      e = o.elbow || 0,
      back = clamp(e - 1),
      x = lerp(h.pole[0], h.s * 0.55, back),
      y = lerp(h.pole[1] - 1.25 * min(e, 1), 0.1, back),
      z = lerp(h.pole[2], -1, back);
    vcopy(h.at, K.limb(b, b + 1, b + 2, W, [c * x + s * z, y, c * z - s * x]));
    const free = smooth(0, 0.65, k);
    K.R[b + 2] = free
      ? qslerp(tip, qmul(K.R[b + 1], qmul(qaxis(h.fore[0], h.fore[1], h.fore[2], (o.twist || 0) * h.s), qaxis(h.hinge[0], h.hinge[1], h.hinge[2], h.bent + (o.flex || 0)))), free)
      : tip;
    // its fingers lie flat while the hand goes over them, curl up under it, and are put down one after the other
    h.g = damp(h.g, o.grip || 0, 16, dt);
    const n = h.his ? 1 : 5;
    for (let j = 0; j < n; j++) {
      const late = f.on ? 0 : sat(f.u * 1.5 - 0.35 - j * 0.07),
        on = f.on ? -h.q * 0.85 : lerp(0.75, -0.12, late),
        stir = 0.09 * drift(o.t * 0.7 + this.seed + i * 7 + j * 2.3),
        g = clamp(h.g + stir + (h.g > 0.2 ? 0.05 * j : 0), -1, 1),
        th = !h.his && j === 4,
        A = lerp(on, widGrasp(th ? 2 : 0, g) + 0.1 * (j - 1.5) * (g < 0 ? 1 : 0.3), free) * (th && !free ? 0.4 : 1),
        B = lerp(f.on ? 0 : 0.35 * (1 - late), widGrasp(th ? 3 : 1, g), free);
      this.bend(h, j * 2, A);
      this.bend(h, j * 2 + 1, h.his ? B * 1.35 : B);
    }
    if (h.his) this.bend(h, 2, lerp(0, widGrasp(2, h.g), free));
    K.fk(h.first, h.first + h.n);
    return h.at;
  }
  bend(h, j, a) {
    const x = h.lines[j];
    this.sk.L[h.first + j] = qaxis(x[0], x[1], x[2], a);
  }
}

// The lamp: a weight on a short chain, in water. It is always a little behind, and when she stops it goes on
class WidowLamp {
  constructor(sk) {
    this.sk = sk;
    this.fresh = true;
    this.p = [0, 0, 0];
    this.v = [0, 0, 0];
    this.a = 0; // which way round it has turned on its chain
    this.w = 0;
  }
  // cast: 1 when it is thrown, and flies out in line with the end of its bracket
  step(dt, yaw, cast = 0) {
    const K = this.sk,
      at = K.attach(WDB.lamp - 1, K.b[WDB.lamp]),
      to = cast > 0.01 && vnorm(vsub(at, K.P[WDB.lamp - 1])),
      p = this.p,
      v = this.v;
    if (this.fresh || vdist(p, at) > 2.5) {
      this.fresh = false;
      vcopy(p, vadd(at, [0, -WID_DROP, 0]));
      v.fill(0);
      this.a = yaw;
      this.w = 0;
    }
    const N = dt > 0.012 ? 2 : 1,
      h = min(dt, 0.04) / N;
    if (h > 1e-5)
      for (let n = 0; n < N; n++) {
        const o = p.slice(),
          air = exp(-5 * h);
        for (let i = 0; i < 3; i++) p[i] += v[i] * air * h;
        p[1] -= 34 * h * h;
        if (to) for (let i = 0, e = 1 - exp(-45 * cast * h); i < 3; i++) p[i] += (at[i] + to[i] * WID_DROP - p[i]) * e;
        const d = vsub(p, at),
          l = vlen(d) || 1;
        for (let i = 0; i < 3; i++) p[i] = at[i] + (d[i] * WID_DROP) / l;
        // it lies down where there is floor in the way
        const low = World.height(p[0], p[2]) + 0.13;
        if (p[1] < low) {
          p[1] = low;
          v[0] *= 0.8;
          v[2] *= 0.8;
        }
        for (let i = 0; i < 3; i++) v[i] = clamp((p[i] - o[i]) / h, -7, 7);
        this.w += (wrapA(yaw - this.a) * 14 - this.w * 1.3 + (v[0] * cos(yaw) - v[2] * sin(yaw)) * 1.2) * h;
        this.a += this.w * h;
      }
    let d = vsub(p, at);
    if (vlen(d) < 0.05) d = [0, -1, 0];
    K.P[WDB.lamp] = at;
    K.R[WDB.lamp] = qmul(qfromTo([0, -1, 0], vnorm(d)), qaxis(0, 1, 0, this.a));
  }
}

// What hangs from her: the skirts, that lie down round her when she kneels, the veil, his shirt tails, the roots of the light, and his legs, which he has no more use for
class WidowCloth {
  constructor(sk) {
    this.sk = sk;
    sk.bind = sk.b;
    const chain = (first, n, m) => Array.from({ length: n }, (_, i) => first + i * m),
      b = sk.b,
      tail = (from, first, n, o) => new Tail(sk, from, b[first], first, n, Array.from({ length: n - 1 }, (_, i) => vdist(b[first + i], b[first + i + 1])).reduce((x, y) => x + y, 0), { round: true, rest: true, ...o });
    this.sets = new Hangings(sk, [
      {
        chains: chain(WDB.skirts, 8, 4), m: 4, g: 7, air: 3.2, hold: [7, 3, 1], tilt: 0.12, rise: 0.22, flap: 1.3,
        limbs: [
          [WDB.body, WDB.loins, 0.33], [WDB.armL + 1, WDB.armL + 2, 0.06], [WDB.armR + 1, WDB.armR + 2, 0.06], [WDB.hisL, WDB.hisL + 1, 0.09], [WDB.hisR, WDB.hisR + 1, 0.09],
          ...[0, 2].map(i => [WDB.edge + i, WDB.edge + i + 1, 0.08, 1]), ...[4, 6].map(i => [WDB.edge + i, WDB.edge + i + 1, 0.1, 1]), // the edges of her jaws
        ],
        ties: [[0, 2], [2, 4], [4, 6], [1, 3], [3, 5], [5, 7]],
      },
      {
        chains: chain(WDB.veil, 6, 3), m: 3, g: 6, air: 3.6, hold: [9, 5], tilt: 0.75, rise: 0.15, flap: 1.8,
        limbs: [[WDB.waist, WDB.neck, 0.13], [WDB.armL, WDB.armL + 1, 0.075], [WDB.armR, WDB.armR + 1, 0.075]],
        ties: [[0, 2], [2, 4], [4, 5], [5, 3], [3, 1]],
      },
    ]);
    // they trail out behind him as they were modelled, and are not let curl up under him
    this.legs = tail(WDB.hips, WDB.legs, 4, { r: 0.075, grav: -10, drag: 5, stir: 0.03, target: i => sk.attach(WDB.hips, b[WDB.legs + i]), pull: [0, 9, 6, 4] });
    this.shirt = [0, 1].map(i => tail(WDB.hips, WDB.shirt + i * 2, 2, { r: 0.05, grav: -6, drag: 4, stir: 0.15 }));
    this.roots = [0, 1, 2].map(i => tail(WDB.lamp, WDB.roots + i * 2, 2, { r: 0.02, grav: -4, drag: 3.4, stir: 0.35 }));
    this.o = { floor: 0, hold: 1, loose: 0 };
  }
  // loose: 1 when nothing holds it up any more
  step(dt, t, floor, loose) {
    const o = this.o;
    o.floor = floor;
    o.loose = loose;
    this.sets.step(dt, t, o);
    this.legs.step(dt, t, floor);
    for (const s of this.shirt) s.step(dt, t, floor);
    for (const s of this.roots) s.step(dt, t, floor);
  }
  still() {
    this.sets.fresh = true;
    for (const s of [this.legs, ...this.shirt, ...this.roots]) s.s.fresh = true;
  }
}
