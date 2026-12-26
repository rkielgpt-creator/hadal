// ───────────────────────── the Hollow Fathomer, part 1: what hangs on the hero's skeleton ─────────────────────────
// Bones 0..21 are the hero's and are posed by the kit. Everything after them is worked out here: a helm that opens, a lamprey, and loose things.
const HB = {
  DOL: 22,
  DOR: 23,
  MW0: 24,
  MW1: 25,
  MW2: 26,
  LIP: 27,
  TNG: 35,
  LN: 36,
  CK: 41,
  KB: 46,
  KL: 47,
  KR: 48,
  BOOK: 49,
  LEAD: 50,
  SPL: 51,
  SPR: 52,
  EEL: 53,
  N: 57,
};
// The mouth. open: 0 shut in the helm .. 1 as wide as it goes; reach: metres it is pushed out; gape: how the lips stand, a little different each
class HollowMaw {
  constructor(rig, o = {}) {
    this.g = rig;
    this.o = { door: 1.25, home: -0.052, out: 0.05, long: 0, ...o };
    this.s = new Springs(14, 15, 0.42); // 0 doors, 1 reach, 2 yaw, 3 pitch, 4.. lips, 12 tongue, 13 scale
    this.s.tune(0, 1, 13, 0.34);
    this.s.tune(1, 2, 16, 0.5);
    this.s.tune(2, 4, 8, 0.55);
    this.s.tune(4, 12, 17, 0.4);
    this.s.tune(13, 14, 14, 0.8);
    this.sd = random() * 40;
    this.open = 0;
    this.reach = 0;
    this.aim = null; // a point in the world the mouth would like to be at
    this.t = 0;
  }
  pose(dt) {
    const { g, s, o } = this,
      P = g.P,
      R_ = g.R,
      b = g.b,
      T = s.t,
      w = sat(this.open);
    this.t += dt;
    const t = this.t;
    T[0] = w * o.door;
    T[1] = lerp(o.home, o.out, w * (2 - w)) + this.reach;
    T[13] = lerp(0.62, 1.06, w);
    T[12] = w > 0.7 ? 0.012 + 0.012 * sin(t * 7) : 0;
    const wide = lerp(1.42, 0.04, smooth(0.15, 1, w)); // how far each lip is folded forward over the teeth
    for (let i = 0; i < 8; i++)
      T[4 + i] = wide + (n1(t * 0.9 + this.sd + i * 7.7) * 0.3 + 0.1 * sin(t * 3.1 - i * 0.785)) * (0.25 + 0.75 * w) * (1.1 - 0.5 * w);
    let yw = n1(t * 0.35 + this.sd) * 0.22 * w,
      pt = n1(t * 0.41 + this.sd + 9) * 0.22 * w;
    const long = o.long,
      H = long ? this.rear(dt, t, w) : R_[5];
    if (this.aim) {
      const l = qrot(qconj(H), vsub(this.aim, P[HB.MW0]));
      yw += clamp(atan2(l[0], l[2]), -0.34, 0.34) * w * 0.8;
      pt += clamp(-atan2(l[1], hypot(l[0], l[2])), -0.6, 0.8) * w * 0.8;
    }
    T[2] = yw;
    T[3] = pt;
    s.step(min(dt, 0.04));
    const X = s.x;
    if (!long && w > 0.35 !== !!this.was) {
      this.was = w > 0.35;
      Snd.play(this.was ? 'hollowOpen' : 'hollowShut', { p: P[5], v: this.was ? 0.8 : 0.5 });
    }
    // doors swing about upright hinges by the ears
    for (let k = 0; k < 2; k++) {
      const i = HB.DOL + k;
      const h = o.hinge && !k ? o.hinge : null;
      P[i] = g.attach(5, h || b[i]);
      R_[i] = qmul(H, qaxis(0, 1, 0, (k ? -1 : 1) * max(-0.02, X[0] * (k ? 0.92 : 1.06))));
      if (h) P[i] = vadd(P[i], qrot(R_[i], vsub(b[i], h)));
    }
    // the neck slides out of the helm and bends toward what it wants
    const r0 = qmul(H, qeuler(X[3] * 0.35, X[2] * 0.35, 0)),
      r1 = qmul(H, qeuler(X[3] * 0.7, X[2] * 0.7, 0)),
      r2 = qmul(H, qeuler(X[3], X[2], 0.06 * sin(t * 1.3)));
    if (!long) P[HB.MW0] = vadd(g.attach(5, b[HB.MW0]), qrot(H, [0, 0, X[1] * 0.25]));
    R_[HB.MW0] = r0;
    P[HB.MW1] = vadd(P[HB.MW0], qrot(r0, vadd(vsub(b[HB.MW1], b[HB.MW0]), [0, 0, X[1] * 0.35])));
    R_[HB.MW1] = r1;
    P[HB.MW2] = vadd(P[HB.MW1], qrot(r1, vadd(vsub(b[HB.MW2], b[HB.MW1]), [0, 0, X[1] * 0.4])));
    R_[HB.MW2] = r2;
    const k = X[13];
    for (let i = 0; i < 8; i++) {
      const a = (i * TAU) / 8,
        j = HB.LIP + i,
        d = vsub(b[j], b[HB.MW2]);
      P[j] = vadd(P[HB.MW2], qrot(r2, vmul(d, k)));
      R_[j] = qmul(r2, qaxis(-cos(a), sin(a), 0, -X[4 + i]));
    }
    P[HB.TNG] = vadd(P[HB.MW2], qrot(r2, vadd(vmul(vsub(b[HB.TNG], b[HB.MW2]), k), [0, 0, X[12]])));
    R_[HB.TNG] = r2;
    this.size = k;
  }
  // no helm, only neck: it stands up out of the collar in a bow and bends down over you. Returns which way the mouth faces when at rest
  rear(dt, t, w) {
    const { g, s, sd } = this,
      P = g.P,
      R_ = g.R,
      b = g.b,
      k = sat(this.reach / 0.4), // striking: the bow goes straight
      up = this.up || 0,
      A = [-0.34, -0.12, 0.62, 1.22],
      Z = [0.55, 0.95, 1.2, 1.4];
    let yw = 0;
    if (this.aim) yw = clamp(wrapA(yawOf(P[3], this.aim) - g.yaw), -1.3, 1.3) * (0.35 + 0.65 * w);
    this.ny = damp(this.ny || 0, yw, 6, dt);
    P[HB.EEL] = g.attach(3, b[HB.EEL]);
    let q = null;
    for (let i = 0; i < 4; i++) {
      const j = HB.EEL + i,
        u = (i + 1) / 4,
        a = lerp(
          lerp(A[i], Z[i], k) + 0.13 * sin(t * 1.5 - i * 0.8 + sd) * (1 - k) + n1(t * 0.5 + sd + i) * 0.14 - up * (0.25 + 0.2 * i),
          1.42 + 0.06 * i,
          this.limp || 0,
        ),
        y = g.yaw + this.ny * u + 0.2 * sin(t * 1.05 - i * 0.7 + sd) * u * (1 - k),
        r = 0.16 * sin(t * 0.8 - i * 0.6) * (1 - k) * (1 - (this.limp || 0));
      q = qslerp(qmul(R_[3], qaxis(1, 0, 0, a * 0.3)), qmul(qaxis(0, 1, 0, y), qeuler(a, 0, r)), 0.35 + 0.65 * u);
      R_[j] = q;
      const n = vmul(i < 3 ? vsub(b[j + 1], b[j]) : vsub(b[j], b[j - 1]), 1 + 0.55 * k);
      P[i < 3 ? j + 1 : HB.MW0] = vadd(P[j], qrot(q, n));
    }
    return qmul(qaxis(0, 1, 0, g.yaw + this.ny * 1.1), qaxis(1, 0, 0, 0.12 - up * 0.8 + 0.5 * (this.limp || 0)));
  }
  // the middle of the mouth, and which way it faces
  at() {
    return this.g.P[HB.MW2];
  }
  dir() {
    return qrot(this.g.R[HB.MW2], [0, 0, 1]);
  }
}
// like R.setBone, for bones that also grow and shrink
function setBoneK(row, i, q, p, b, k) {
  R.setBone(row, i, q, p, b);
  if (k === 1) return;
  const o = (row * MAXB + i) * 12,
    B = R.bones;
  for (let r = 0; r < 3; r++) {
    const a = o + r * 4;
    B[a] *= k;
    B[a + 1] *= k;
    B[a + 2] *= k;
    B[a + 3] = p[r] - (B[a] * b[0] + B[a + 1] * b[1] + B[a + 2] * b[2]);
  }
}
// a small thing on a short line: swings from bone `par` at the bind point `p`, length l. up: it floats
class Dangle {
  constructor(i, par, p, l, o = {}) {
    Object.assign(this, { i, par, p, l, k: 3, d: 1.8, m: 1, up: 0, t: null, o: null }, o);
  }
  step(g, p, k, dt) {
    const A = g.attach(this.par, p),
      rest = qrot(g.R[this.par], [0, this.up ? 1 : -1, 0]),
      L = this.l * k,
      N = 2,
      h = min(dt, 0.04) / N;
    if (!this.t || vdist(this.t, A) > 1) {
      this.t = vmad(A, rest, L);
      this.o = this.t.slice();
    }
    if (h > 0) {
      const dr = exp(-this.d * h),
        kr = 1 - exp(-this.k * h),
        gr = this.up ? 3.2 : -9.8;
      for (let n = 0; n < N; n++) {
        const T = this.t,
          O = this.o,
          x = T[0],
          y = T[1],
          z = T[2];
        T[0] += (x - O[0]) * dr;
        T[1] += (y - O[1]) * dr + gr * h * h;
        T[2] += (z - O[2]) * dr;
        O[0] = x;
        O[1] = y;
        O[2] = z;
        for (let c = 0; c < 3; c++) T[c] += (A[c] + rest[c] * L - T[c]) * kr;
        let d = vnorm(vsub(T, A));
        const c = vdot(d, rest);
        if (c < cos(this.m)) d = vadd(vmul(rest, cos(this.m)), vmul(vnorm(vsub(d, vmul(rest, c))), sin(this.m)));
        vcopy(T, vmad(A, d, L));
      }
    }
    g.R[this.i] = qmul(qfromTo(rest, vnorm(vsub(this.t, A))), g.R[this.par]);
    g.P[this.i] = A;
  }
}
// ───────── capes, painted once each when their owner appears
const CAPES = {
  // base: the wool; hem: what it has faded to; stripe: stitched border or null; rot: how torn, 0..1
  oxblood: { base: [82, 30, 26], hem: [146, 138, 122], stripe: [150, 118, 62], rot: 0.35, w: 0.5, fl: 0.6, h: 1.2 },
  black: { base: [30, 29, 27], hem: [92, 92, 84], stripe: null, rot: 0.25, w: 0.5, fl: 0.42, h: 1.14, wet: 1 },
  slate: { base: [58, 64, 66], hem: [128, 138, 134], stripe: [120, 116, 96], rot: 0.55, w: 0.48, fl: 0.5, h: 1.1 },
  white: { base: [150, 146, 130], hem: [84, 82, 66], stripe: [96, 40, 34], rot: 0.3, w: 0.5, fl: 0.7, h: 1.26 },
  sail: { base: [122, 104, 78], hem: [74, 64, 50], stripe: null, rot: 0.5, w: 0.56, fl: 0.3, h: 1.0, patch: 1 },
  kelp: { base: [44, 50, 30], hem: [112, 108, 78], stripe: null, rot: 0.8, w: 0.44, fl: 0.4, h: 1.05 },
  rust: { base: [92, 56, 38], hem: [66, 58, 48], stripe: [44, 40, 34], rot: 0.6, w: 0.46, fl: 0.5, h: 0.92, patch: 1 },
  blue: { base: [36, 44, 56], hem: [120, 128, 128], stripe: [156, 140, 90], rot: 0.15, w: 0.52, fl: 0.62, h: 1.24 },
};
const seeded = s => () => ((s = (s * 16807 + 11) % 2147483647) & 0xffffff) / 0xffffff;
function capeArt(c, seed) {
  const W = 192,
    H = 256,
    r = seeded(1 + floor(abs(seed) * 977) + 3),
    mk = () => {
      const e = document.createElement('canvas');
      e.width = W;
      e.height = H;
      return e;
    },
    A = mk(),
    a = A.getContext('2d'),
    B_ = mk(),
    b = B_.getContext('2d'),
    rgb = (q, k = 1, o = 1) => `rgba(${q.map(v => min(255, v * k) | 0)},${o})`;
  a.fillStyle = rgb(c.base);
  a.fillRect(0, 0, W, H);
  b.fillStyle = `rgba(${c.wet ? 96 : 226},0,0,1)`;
  b.fillRect(0, 0, W, H);
  // cloudy wear, then threads
  for (let i = 0; i < 90; i++) {
    const x = r() * W,
      y = r() * H,
      s = 10 + r() * 46,
      g = a.createRadialGradient(x, y, 0, x, y, s),
      k = r() < 0.5 ? [0, 0, 0] : c.hem;
    g.addColorStop(0, rgb(k, 1, 0.05 + 0.1 * r()));
    g.addColorStop(1, rgb(k, 1, 0));
    a.fillStyle = g;
    a.fillRect(x - s, y - s, 2 * s, 2 * s);
  }
  for (let i = 0; i < 700; i++) {
    const x = r() * W,
      y = r() * H,
      l = 6 + r() * 30;
    a.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.10)' : rgb(c.hem, 1, 0.07);
    if (r() < 0.6) a.fillRect(x, y, 1, l);
    else a.fillRect(x, y, l, 1);
  }
  // it has stood in the tide: bleached upward from the hem, with a line at each high water
  const g = a.createLinearGradient(0, H, 0, H * 0.45);
  g.addColorStop(0, rgb(c.hem, 1, 0.85));
  g.addColorStop(0.35, rgb(c.hem, 1, 0.4));
  g.addColorStop(1, rgb(c.hem, 1, 0));
  a.fillStyle = g;
  a.fillRect(0, 0, W, H);
  for (let k = 0; k < 4; k++) {
    a.strokeStyle = rgb(c.hem, 1.15, 0.3);
    a.lineWidth = 1 + r();
    a.beginPath();
    const y0 = H * (0.62 + 0.09 * k + 0.03 * r()),
      f = 2 + r() * 3,
      p = r() * 6;
    for (let x = 0; x <= W; x += 4) a.lineTo(x, y0 + sin((x / W) * f * TAU + p) * 4 + (r() - 0.5) * 2);
    a.stroke();
  }
  if (c.patch)
    for (let i = 0; i < 4; i++) {
      const x = r() * W * 0.75,
        y = H * (0.12 + r() * 0.6),
        w = 22 + r() * 30,
        h = 22 + r() * 34,
        k = 0.65 + r() * 0.7;
      a.save();
      a.translate(x + w / 2, y + h / 2);
      a.rotate((r() - 0.5) * 0.3);
      a.fillStyle = rgb(c.base, k, 0.9);
      a.fillRect(-w / 2, -h / 2, w, h);
      a.setLineDash([3, 3]);
      a.strokeStyle = rgb(c.hem, 1.1, 0.75);
      a.strokeRect(-w / 2 + 2, -h / 2 + 2, w - 4, h - 4);
      a.restore();
    }
  if (c.stripe) {
    // a sounding line's marks sewn down both edges
    a.strokeStyle = rgb(c.stripe, 1, 0.85);
    b.strokeStyle = 'rgba(110,160,0,1)';
    for (const x of [9, W - 9])
      for (const q of [a, b]) {
        q.lineWidth = 1.6;
        q.beginPath();
        q.moveTo(x, 6);
        q.lineTo(x, H);
        for (let y = 10; y < H; y += 12) {
          q.moveTo(x, y);
          q.lineTo(x + (x < W / 2 ? 1 : -1) * (y % 60 < 12 ? 11 : 6), y);
        }
        q.stroke();
      }
  }
  // folds sewn in at the neck
  for (let i = 0; i < 9; i++) {
    const x = ((i + 0.5) / 9) * W,
      q = a.createLinearGradient(0, 0, 0, H * 0.3);
    q.addColorStop(0, 'rgba(0,0,0,.4)');
    q.addColorStop(1, 'rgba(0,0,0,0)');
    a.fillStyle = q;
    a.fillRect(x - 2, 0, 5, H * 0.3);
  }
  // what the water took
  a.globalCompositeOperation = 'destination-out';
  a.fillStyle = '#000';
  a.beginPath();
  a.moveTo(0, H);
  let y = H - 10 * r();
  for (let x = 0; x <= W;) {
    const s = 5 + r() * 12,
      deep = r() < 0.3 + 0.4 * c.rot ? 18 + r() * 90 * c.rot : 3 + r() * 14;
    a.lineTo(x, y);
    a.lineTo(x + s * 0.5, H - deep);
    x += s;
    y = H - r() * 9;
  }
  a.lineTo(W, H);
  a.fill();
  for (let i = 0; i < 16 * c.rot; i++) {
    const x = 14 + r() * (W - 28),
      yy = H * (0.3 + 0.65 * sqrt(r())),
      s = 2 + r() * 9 * c.rot;
    a.beginPath();
    for (let k = 0; k < 9; k++) {
      const t = (k / 9) * TAU,
        q = s * (0.6 + 0.7 * r());
      a.lineTo(x + cos(t) * q * 0.7, yy + sin(t) * q * 1.5);
    }
    a.fill();
  }
  return { art: canvasTexture(A, { flip: 1 }), art2: canvasTexture(B_, { flip: 1 }) }; // the top row of the canvas is the neck
}
// ───────── the armour when there is nobody in it: every piece still hangs together, nothing holds it up. It goes down like clothes off a hook
class HollowHeap {
  constructor(rig, k, ground) {
    this.g = rig;
    this.k = k;
    this.ground = ground;
    this.t = 0;
    const P = rig.P,
      R_ = rig.R;
    // point, parent, how thick it lies, how much of its length it may lose
    this.J = [
      [1, -1, 0.11, 0],
      [2, 1, 0.12, 0.8],
      [3, 2, 0.15, 0.75],
      [5, 3, 0.11, 0],
      [7, 3, 0.1, 0.3],
      [8, 7, 0.05, 0.15],
      [9, 8, 0.045, 0.1],
      [11, 3, 0.1, 0.3],
      [12, 11, 0.05, 0.15],
      [13, 12, 0.045, 0.1],
      [14, 1, 0.09, 0.4],
      [15, 14, 0.07, 0.2],
      [16, 15, 0.08, 0.2],
      [18, 1, 0.09, 0.4],
      [19, 18, 0.07, 0.2],
      [20, 19, 0.08, 0.2],
    ].map(([i, p, r, s]) => ({ i, p, r: r * k, s, l: p < 0 ? 0 : vdist(rig.b[i], rig.b[p]), q: P[i].slice(), R0: R_[i].slice() }));
    this.at = {};
    this.J.forEach(j => (this.at[j.i] = j));
    const y = rig.yaw,
      f = random() < 0.6 ? 1 : -1; // it folds over its own knees, or sits down backwards
    this.tip = qmul(qaxis(cos(y), 0, -sin(y), f * rnd(1.05, 1.45)), qaxis(0, 1, 0, rnd(-0.5, 0.5)));
    this.fwd = vmul(dirY(y), f);
    this.C0 = R_[3].slice();
    this.S0 = R_[2].slice();
    this.L0 = R_[1].slice();
    this.H0 = R_[5].slice();
    this.roll = 0;
    this.spin = rnd(3, 6);
    this.hv = vadd(vmul(this.fwd, rnd(0.7, 1.2)), [rnd(-0.4, 0.4), 0, rnd(-0.4, 0.4)]);
    this.ax = vnorm([this.hv[2], 0, -this.hv[0]]);
    this.hit = 0;
  }
  step(dt) {
    const { J, at, g } = this,
      N = 3,
      h = min(dt, 0.04) / N;
    this.t += dt;
    const loose = this.t > 0.12;
    for (let n = 0; n < N; n++) {
      for (const j of J) {
        const p = g.P[j.i],
          x = p[0],
          y = p[1],
          z = p[2],
          dr = exp(-2.5 * h);
        p[0] += (x - j.q[0]) * dr;
        p[1] += (y - j.q[1]) * dr - 9.8 * h * h;
        p[2] += (z - j.q[2]) * dr;
        j.w = p[1] - y;
        j.q[0] = x;
        j.q[1] = y;
        j.q[2] = z;
      }
      for (let it = 0; it < 4; it++)
        for (const j of J) {
          if (j.p < 0 || (loose && j.i === 5)) continue;
          const a = g.P[j.p],
            b = g.P[j.i],
            d = vsub(b, a),
            L = vlen(d) + 1e-6,
            lo = j.l * (1 - j.s),
            w = L > j.l ? j.l : L < lo ? lo : L;
          if (w === L) continue;
          // the nearer piece drags the further one; pushed together, they only ease apart
          const f = (L - w) / L,
            u = L > w ? 0.3 : 0.06,
            v = L > w ? 0.7 : 0.1;
          for (let c = 0; c < 3; c++) {
            a[c] += d[c] * f * u;
            b[c] -= d[c] * f * v;
          }
        }
      for (const j of J) {
        const p = g.P[j.i],
          y = this.ground(p[0], p[2]) + j.r;
        if (p[1] < y) {
          const v = j.w; // how fast it was going before anything else pulled at it
          p[1] = y;
          j.q[1] = y + (j.i === 5 ? v * 0.3 : 0);
          j.q[0] = lerp(j.q[0], p[0], 0.5);
          j.q[2] = lerp(j.q[2], p[2], 0.5);
          if (v < -0.006 && !j.down) {
            j.down = 1;
            this.hit++;
            if (j.i === 5 || j.i === 3 || j.i === 1 || random() < 0.3)
              Snd.play(j.i === 5 ? 'hollowHelm' : 'hollowPlate', { p, v: j.i === 3 ? 1 : 0.6, r: rnd(0.85, 1.15) });
            if (j.i === 3 || j.i === 1) FX.splashOrDust([p[0], 0, p[2]], 0.3);
          }
        }
      }
    }
    // plates turn with the line between their two ends
    const lie = smooth(0.02, 0.62, this.t),
      bump = 0.09 * sin(min(1, max(0, this.t - 0.5) * 3) * PI);
    g.R[3] = qmul(qslerp(Q(), this.tip, lie * (1 - bump)), this.C0);
    g.R[2] = qslerp(this.S0, g.R[3], 0.5);
    g.R[1] = qmul(qslerp(Q(), this.tip, lie * 0.3), this.L0);
    for (const i of [6, 10]) {
      g.R[i] = g.R[3];
      g.P[i] = vadd(g.P[3], qrot(g.R[3], vsub(g.b[i], g.b[3])));
    }
    for (const [i, c] of [
      [7, 8],
      [8, 9],
      [11, 12],
      [12, 13],
      [14, 15],
      [15, 16],
      [18, 19],
      [19, 20],
    ]) {
      const j = at[i],
        rest = qrot(j.R0, vnorm(vsub(g.b[c], g.b[i]))),
        d = vsub(g.P[c], g.P[i]);
      g.R[i] = vlen(d) > 0.03 ? qmul(qfromTo(rest, vnorm(d)), j.R0) : g.R[i];
    }
    g.R[9] = qmul(qmul(g.R[8], qconj(at[8].R0)), at[9].R0);
    g.R[13] = qmul(qmul(g.R[12], qconj(at[12].R0)), at[13].R0);
    for (const [a, b] of [
      [16, 15],
      [20, 19],
    ]) {
      g.R[a] = qmul(qslerp(Q(), qmul(g.R[b], qconj(at[b].R0)), 0.8), at[a].R0);
      g.R[a + 1] = g.R[a];
      g.P[a + 1] = vadd(g.P[a], qrot(g.R[a], vsub(g.b[a + 1], g.b[a])));
    }
    // the helm rolls a little way by itself
    if (loose) {
      const p = g.P[5];
      const s = exp(-1.6 * dt);
      this.hv[0] *= s;
      this.hv[2] *= s;
      p[0] += this.hv[0] * dt;
      p[2] += this.hv[2] * dt;
      at[5].q[0] += this.hv[0] * dt;
      at[5].q[2] += this.hv[2] * dt;
      this.roll += hypot(this.hv[0], this.hv[2]) * 6.5 * dt;
      g.R[5] = qmul(qaxis(this.ax[0], 0, this.ax[2], this.roll), this.H0);
    } else g.R[5] = g.R[3];
    g.R[4] = g.R[5];
    g.P[4] = vadd(g.P[5], qrot(g.R[5], vsub(g.b[4], g.b[5])));
  }
}
// ───────── a chain between two points, laid as short stiff lengths (the mesh `hol_chain`, one bone each)
class HollowChain {
  constructor(assets, row) {
    this.n = 36;
    this.l = 0.2;
    this.act = { mesh: assets.hol_chain, skin: 1, row, em: 0, rim: 0.2, hide: true };
    this.row = row;
    this.p = null;
    this.wave = 0;
  }
  hide() {
    this.act.hide = true;
    this.p = null;
  }
  // from a to b; slack 0 taut .. 1; gy the floor
  lay(a, b, slack, gy, t) {
    if (!this.act.mesh) return;
    this.act.hide = false;
    const L = vdist(a, b),
      want = L * (1 + 0.16 * slack) + 0.05,
      n = clamp(Math.ceil(want / this.l), 1, this.n),
      d = vnorm(vsub(b, a)),
      s = vnorm(vcross(d, [0, 1, 0])),
      sag = slack * min(0.9, 0.2 * L);
    const at = u => {
      const k = sin(PI * u),
        p = vlerp(a, b, u);
      p[1] = max(gy + 0.03, p[1] - sag * k * 1.1);
      const w = 0.07 * slack * k * sin(u * 17 - t * 21) * min(1, L * 0.4);
      p[0] += s[0] * w;
      p[2] += s[2] * w;
      return p;
    };
    let q = at(0),
      up = [0, 1, 0];
    for (let i = 0; i < this.n; i++) {
      const b0 = [0, 0, i * this.l];
      if (i >= n) {
        setBoneK(this.row, 60 + i, Q(), a, b0, 0.0001);
        continue;
      }
      const e = at((i + 1) / n),
        v = vsub(e, q),
        l = vlen(v) || 1e-4;
      setBoneK(this.row, 60 + i, qlookZ(vmul(v, 1 / l), up), q, b0, max(0.4, l / this.l));
      q = e;
    }
  }
}
