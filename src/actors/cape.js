// ───────────────────────── the Fathomer's cloth: cut like a garment, heavy with water, and it stays behind him ─────────────────────────
// Cloth (anim.js) does the threads; this adds a cutting pattern, slits, and the rule that a cape never comes up over its wearer's head.
function capeBehind(p, q, n0, n, NX, F, k, free = 0) {
  // F, for each row: a frame (origin, across, up, forward) and how high and how far forward its threads may go
  // free: so many threads from the left edge go where his hand takes them
  for (let i = n0; i < n; i++) {
    if (free && i % NX < free) continue;
    const r = ((i / NX) | 0) * 14,
      o = i * 3,
      x = p[o] - F[r],
      y = p[o + 1] - F[r + 1],
      z = p[o + 2] - F[r + 2],
      a = Math.abs(x * F[r + 3] + z * F[r + 4]),
      u = x * F[r + 5] + y * F[r + 6] + z * F[r + 7] - F[r + 11],
      w = x * F[r + 8] + y * F[r + 9] + z * F[r + 10] - F[r + 12] - (a > F[r + 13] ? (a - F[r + 13]) * 1.6 : 0);
    if (u > 0) {
      const f = u * k;
      p[o] -= F[r + 5] * f;
      p[o + 1] -= F[r + 6] * f;
      p[o + 2] -= F[r + 7] * f;
      q[o] += (p[o] - q[o]) * 0.2;
      q[o + 1] += (p[o + 1] - q[o + 1]) * 0.2;
      q[o + 2] += (p[o + 2] - q[o + 2]) * 0.2;
    }
    if (w > 0) {
      const f = w * k;
      p[o] -= F[r + 8] * f;
      p[o + 1] -= F[r + 9] * f;
      p[o + 2] -= F[r + 10] * f;
    }
  }
}
// More cloth than there is room for at the neck, and what is too much stands in folds, all the way down. This lays the cloth as it hangs when nothing
// moves it, and HeroCloth measures its threads on that: they are as long as they were cut, and it remembers how it was folded.
// cols: where the threads lie across it, 0..1 · wide: metres of cloth, at the neck and at the hem · span: and how many metres of it are to be seen from
// behind · folds: which way each thread stands, 1 out, -1 in · drop(u): how long it is there. → rows of points [across, down, out]
function gathered({ cols, rows, wide, span, folds, drop }) {
  return Array.from({ length: rows }, (_, j) => {
    const v = j / (rows - 1),
      W = lerp(wide[0], wide[1], v),
      S = lerp(span[0], span[1], v),
      // how much of a piece of cloth is left to be seen when both its threads stand so far apart
      left = (i, a) => {
        const l = W * (cols[i + 1] - cols[i]),
          d = min(abs(a * (folds[i + 1] - folds[i])), l * 0.96);
        return sqrt(l * l - d * d);
      };
    let lo = 0,
      hi = W;
    for (let k = 0; k < 40; k++) {
      const a = (lo + hi) / 2;
      let x = 0;
      for (let i = 0; i + 1 < cols.length; i++) x += left(i, a);
      if (x > S) lo = a;
      else hi = a;
    }
    let x = -S / 2;
    return cols.map((u, i) => {
      if (i) x += left(i - 1, lo);
      return [x, v * drop(u), lo * folds[i]];
    });
  });
}
// folds for somebody else's: n threads, so many folds from side to side, and whose they are
const pleats = (n, folds, whose) =>
  Array.from({ length: n }, (_, i) => {
    const u = i / (n - 1),
      a = whose * 2.7;
    return sin(TAU * (folds * u + 0.13 * sin(u * 5.1 + a)) + a * 0.37) * (0.78 + 0.22 * sin(u * 9.7 + a * 1.9));
  });
// Wool that has hung in the same folds for years goes back into them. Each thread stands out from the line between its two neighbours, or in from it,
// by so much and to that side; crumpled in a fall and folded the wrong way round, the cloth works itself through and is right again after a second.
// set: how far each stands out as it was cut, 9 where there is a slit or an edge · k: how much of the difference is made up in one go
function clothSet(p, set, n0, n, nx, k) {
  const w = nx * 3;
  for (let i = n0; i < n; i++) {
    if (set[i] > 8) continue;
    const o = i * 3,
      l = o - 3,
      r = o + 3,
      u = o - w,
      d = i + nx < n ? o + w : o,
      tx = p[r] - p[l],
      ty = p[r + 1] - p[l + 1],
      tz = p[r + 2] - p[l + 2],
      vx = p[d] - p[u],
      vy = p[d + 1] - p[u + 1],
      vz = p[d + 2] - p[u + 2],
      x = vy * tz - vz * ty,
      y = vz * tx - vx * tz,
      z = vx * ty - vy * tx,
      q = 1 / (sqrt(x * x + y * y + z * z) + 1e-9),
      out = ((p[o] - (p[l] + p[r]) * 0.5) * x + (p[o + 1] - (p[l + 1] + p[r + 1]) * 0.5) * y + (p[o + 2] - (p[l + 2] + p[r + 2]) * 0.5) * z) * q,
      f = (set[i] - out) * k * q,
      g = f * 0.5;
    p[o] += x * f;
    p[o + 1] += y * f;
    p[o + 2] += z * f;
    p[l] -= x * g;
    p[l + 1] -= y * g;
    p[l + 2] -= z * g;
    p[r] -= x * g;
    p[r + 1] -= y * g;
    p[r + 2] -= z * g;
  }
}
// the same, asked of one thread: how far it stands out as the cloth lies now
function clothOut(p, o, up, down) {
  const l = o - 3,
    r = o + 3,
    T = [p[r] - p[l], p[r + 1] - p[l + 1], p[r + 2] - p[l + 2]],
    V = [p[down] - p[up], p[down + 1] - p[up + 1], p[down + 2] - p[up + 2]],
    N = vnorm(vcross(V, T));
  return vdot(N, [p[o] - (p[l] + p[r]) / 2, p[o + 1] - (p[l + 1] + p[r + 1]) / 2, p[o + 2] - (p[l + 2] + p[r + 2]) / 2]);
}
// Slung round to one side by a fall, it does not stay there: each thread slides back across his back to where it hung, without gathering speed.
// home: how far across from the middle of the pins each belongs · at: that middle · s, c: sine and cosine of the way he faces · free: as above
function clothHome(p, q, home, n0, n, at, s, c, k, nx, free) {
  for (let i = n0, o = n0 * 3; i < n; i++, o += 3) {
    if (free && i % nx < free) continue;
    const f = (home[i] - (p[o] - at[0]) * c + (p[o + 2] - at[2]) * s) * k;
    p[o] += c * f;
    q[o] += c * f;
    p[o + 2] -= s * f;
    q[o + 2] -= s * f;
  }
}
// What a cloth lies on, as a list of its own that is written over whenever it is asked for. L: [bone, a point of it as modelled, bone, point, how thick], or
// [the joint where it begins, the joint where it ends, how thick]. It goes by their places in g.P of this very moment: read it at once
const clothOn = (g, L) => {
  const own = L.map(q => (q.length > 3 ? [[0, 0, 0], [0, 0, 0], q[4]] : [null, null, q[2]]));
  return () => {
    for (let i = 0; i < L.length; i++) {
      const q = L[i],
        o = own[i];
      if (q.length > 3) {
        g.attachTo(o[0], q[0], q[1]);
        g.attachTo(o[1], q[2], q[3]);
      } else {
        o[0] = g.P[q[0]];
        o[1] = g.P[q[1]];
      }
    }
    return own;
  };
};
const CLOTH_MID = [0, 0, 0];
class HeroCloth extends Cloth {
  // on top of Cloth's fields: cut(i, j) → [x, y] in metres on the table, or [x, y, z] as it hangs (gathered); slits: [[column, from row], …];
  // back(F) fills one frame per free row
  constructor(o) {
    super(o);
    const { nx, ny } = o,
      np = nx * this.pr,
      at = o.cut || ((i, j) => [(i / (nx - 1) - 0.5) * (o.w + ((o.flare || 0) * j) / (ny - 1)), (j * o.h) / (ny - 1)]),
      hung = at(0, 0).length > 2,
      id = (i, j) => j * nx + i,
      torn = (a, b, j) => (o.slits || []).some(([c, r]) => j >= r && a <= c && b > c),
      C = [],
      tie = (i, j, k, l, s) => {
        const a = id(i, j),
          b = id(k, l);
        if (a < np && b < np) return;
        if (torn(min(i, k), max(i, k), max(j, l))) return;
        const A = at(i, j),
          B_ = at(k, l);
        C.push([a, b, hung ? hyp(A[0] - B_[0], A[1] - B_[1], A[2] - B_[2]) : hyp(A[0] - B_[0], A[1] - B_[1]), s]);
      };
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        if (i + 1 < nx) tie(i, j, i + 1, j, 1);
        if (j + 1 < ny) tie(i, j, i, j + 1, 1);
        if (i + 1 < nx && j + 1 < ny) {
          // aslant both ways; in cloth that hangs in folds by turns, which holds it as well and is half the work
          if (!hung || (i + j) % 2) tie(i, j, i + 1, j + 1, 0.4);
          if (!hung || !((i + j) % 2)) tie(i + 1, j, i, j + 1, 0.4);
        }
        if (i + 2 < nx && !hung) tie(i, j, i + 2, j, o.stiffX || 0.12);
        if (j + 2 < ny) tie(i, j, i, j + 2, o.stiffY || 0.16);
      }
    const m = C.length;
    this.a = new Int32Array(m);
    this.b = new Int32Array(m);
    this.l = new Float32Array(m);
    this.wa = new Float32Array(m);
    this.wb = new Float32Array(m);
    C.forEach((c, i) => {
      const wi = c[0] < np ? 0 : 1,
        wj = c[1] < np ? 0 : 1;
      this.a[i] = c[0] * 3;
      this.b[i] = c[1] * 3;
      this.l[i] = c[2];
      this.wa[i] = (c[3] * wi) / (wi + wj);
      this.wb[i] = (c[3] * wj) / (wi + wj);
    });
    clothOrder(this);
    if (hung) {
      // measured by the same rule that will hold it so: laid out as it is worn, and asked where each thread stands
      const P = new Float32Array(nx * ny * 3);
      this.set = new Float32Array(nx * ny).fill(9);
      this.home = new Float32Array(nx * ny);
      for (let j = 0; j < ny; j++)
        for (let i = 0; i < nx; i++) {
          const [x, y, z] = at(i, j);
          P.set([-x, -y, -z], id(i, j) * 3);
          this.home[id(i, j)] = -x;
        }
      for (let j = this.pr; j < ny; j++)
        for (let i = 1; i + 1 < nx; i++)
          if (!torn(i - 1, i + 1, j)) this.set[id(i, j)] = clothOut(P, id(i, j) * 3, id(i, j - 1) * 3, id(i, min(j + 1, ny - 1)) * 3);
    }
    this.F = o.back ? new Float32Array(ny * 14) : null;
  }
  // threads that a hand has hold of. g: { k: how firmly, 0 to 1, free, at: [[thread, [x, y, z], and this one more or less firmly, 1 if left out], …] }
  pull(g) {
    const { p, q } = this;
    for (const [i, a, firm = 1] of g.at) {
      const o = i * 3;
      for (let j = 0; j < 3; j++) {
        const d = (a[j] - p[o + j]) * g.k * firm;
        p[o + j] += d;
        q[o + j] += d; // it goes along with the hand and is not flung by it
      }
    }
  }
  step(dt, t, ground) {
    if (Perf.off.cloth) return;
    const { p, q, nx: NX, ny } = this,
      np = NX * this.pr,
      n = NX * ny,
      N = 2,
      h = min(dt, 0.033) / N;
    if (h <= 0) return;
    const pins = this.pins;
    for (let j = 0; j < this.pr; j++) for (let i = 0; i < NX; i++) pins[j * NX + i] = this.pin(i, j, pins[j * NX + i] || [0, 0, 0]);
    if (hyp(pins[0][0] - p[0], pins[0][1] - p[1], pins[0][2] - p[2]) > 1.6) {
      this.reset();
      return;
    }
    // most of the wearer's own travel is inherited, so the cloth trails instead of whipping
    const an = this.anchor(),
      L = this.la || an,
      kx = (an[0] - L[0]) * this.inh,
      ky = (an[1] - L[1]) * this.inh * 0.8,
      kz = (an[2] - L[2]) * this.inh,
      da = wrapA(an[3] - L[3]) * this.inh,
      ca = cos(da),
      sa = sin(da);
    this.la = an;
    if (hyp(kx, kz) < 1) clothCarry(p, q, np, L, ca, sa, kx, ky, kz);
    const mid = vlerpTo(CLOTH_MID, pins[0], pins[NX - 1], 0.5),
      // how still he stands: none of it from a metre and three quarters a second on, nor when he lies there
      calm = sat(1.2 - hyp(kx, kz) / (this.inh * dt * 1.5)) * sat((an[1] - ground - 0.6) * 5);
    const col = this.colliders(),
      cb = this.cb,
      nc = min(24, col.length);
    this.packColliders(col, nc);
    if (this.F) this.back(this.F);
    const its = this.it || 4,
      w = this.wind,
      m = this.a.length,
      dr = exp(-(this.drag || 2.6) * h),
      wx = n1(t * 0.43 + 7) * 0.9 + (w ? w[0] : 0),
      wz = n1(t * 0.37 + 31) * 0.9 + (w ? w[2] : 0),
      back = this.home && calm ? 1 - exp(-1.4 * calm * h) : 0,
      done = typeof Loom === 'undefined' || this.grips ? -1 : Loom.step(this, nc, dr, wx, wz, this.grav || -12, h * h, t, ground + 0.015, mid, an[3], back); // the loops below, elsewhere; what a hand holds stays here
    if (!done) this.reset();
    if (done >= 0) return;
    for (let s = 0; s < N; s++) {
      clothMove(
        p,
        q,
        np,
        n,
        NX,
        ny,
        dr,
        wx,
        wz,
        this.grav || -12,
        h * h,
        t,
      );
      const f = (s + 1) / N;
      for (let i = 0; i < np; i++) {
        const k = i * 3,
          a = pins[i];
        q[k] = p[k] = lerp(p[k], a[0], f);
        q[k + 1] = p[k + 1] = lerp(p[k + 1], a[1], f);
        q[k + 2] = p[k + 2] = lerp(p[k + 2], a[2], f);
      }
      const g = this.grips;
      if (back) clothHome(p, q, this.home, np, n, mid, sin(an[3]), cos(an[3]), back, NX, g ? g.free : 0);
      for (let it = 0; it < its; it++) {
        if (g) this.pull(g);
        clothSolve(p, this.a, this.b, this.l, this.wa, this.wb, m);
        if (this.set && it < 2) clothSet(p, this.set, np, n, NX, 0.25);
        if (it >= its - 2) clothPush(p, q, np, n, cb, nc);
        if (this.F && it === its - 2) capeBehind(p, q, np, n, NX, this.F, 0.55, g ? g.free : 0);
      }
      if (g) this.pull(g);
      if (!clothFloor(p, q, np, n, ground + 0.015)) {
        this.reset();
        return;
      }
    }
  }
}
