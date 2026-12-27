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
class HeroCloth extends Cloth {
  // on top of Cloth's fields: cut(i, j) → [x, y] in metres on the table; slits: [[column, from row], …]; back(F) fills one frame per free row
  constructor(o) {
    super(o);
    const { nx, ny } = o,
      np = nx * this.pr,
      at = o.cut || ((i, j) => [(i / (nx - 1) - 0.5) * (o.w + ((o.flare || 0) * j) / (ny - 1)), (j * o.h) / (ny - 1)]),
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
        C.push([a, b, hypot(A[0] - B_[0], A[1] - B_[1]), s]);
      };
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        if (i + 1 < nx) tie(i, j, i + 1, j, 1);
        if (j + 1 < ny) tie(i, j, i, j + 1, 1);
        if (i + 1 < nx && j + 1 < ny) {
          tie(i, j, i + 1, j + 1, 0.4);
          tie(i + 1, j, i, j + 1, 0.4);
        }
        if (i + 2 < nx) tie(i, j, i + 2, j, o.stiffX || 0.12);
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
    const { p, q, nx: NX, ny } = this,
      np = NX * this.pr,
      n = NX * ny,
      N = 2,
      h = min(dt, 0.033) / N;
    if (h <= 0) return;
    const pins = this.pins;
    for (let j = 0; j < this.pr; j++) for (let i = 0; i < NX; i++) pins[j * NX + i] = this.pin(i, j);
    if (hypot(pins[0][0] - p[0], pins[0][1] - p[1], pins[0][2] - p[2]) > 1.6) {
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
    if (hypot(kx, kz) < 1) clothCarry(p, q, np, L, ca, sa, kx, ky, kz);
    const col = this.colliders(),
      cb = this.cb,
      nc = min(24, col.length);
    this.packColliders(col, nc);
    if (this.F) this.back(this.F);
    const its = this.it || 4,
      w = this.wind,
      m = this.a.length,
      dr = exp(-(this.drag || 2.6) * h);
    for (let s = 0; s < N; s++) {
      clothMove(
        p,
        q,
        np,
        n,
        NX,
        ny,
        dr,
        n1(t * 0.43 + 7) * 0.9 + (w ? w[0] : 0),
        n1(t * 0.37 + 31) * 0.9 + (w ? w[2] : 0),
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
      for (let it = 0; it < its; it++) {
        if (g) this.pull(g);
        clothSolve(p, this.a, this.b, this.l, this.wa, this.wb, m);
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
