






const Front = {
  home(b, x, top, z, r) {
    return !b || (!b.out && b.cap > 1 && b.r - hyp(x - b.x, z - b.z) - r - max(0, top) * 0.35 > b.band * 2.1 + 4);
  },

  silt(b, x, z, r) {
    return !b.out && b.r - (hyp(x - b.x, z - b.z) - r) < -9;
  },
};
const Ridge = {
  LINES: 72,
  STEPS: 40,
  on: false,
  far: null,
  up: null,
  a0: 0,
  k: 0,
  E: [0, 0, 0],


  look(E, V, wide, g, open = null) {
    this.on = false;
    if (!g || wide > 1.45) return;
    const L = this.LINES, S = this.STEPS, D = g.data, W = g.w, H = g.h, kx = W / g.sx, kz = H / g.sz;
    if (!this.up) {
      this.up = new Float32Array(L * S);
      this.far = new Float32Array(S);
      for (let i = 0, t = 1.6; i < S; i++) (this.far[i] = t), (t += max(0.8, t * 0.075));
    }
    const U = this.up, F = this.far, mid = atan2(-V[2], -V[10]);
    this.E[0] = E[0];
    this.E[1] = E[1];
    this.E[2] = E[2];
    this.a0 = mid - wide;
    this.k = (L - 1) / (2 * wide);
    let any = false;
    for (let l = 0; l < L; l++) {
      const a = this.a0 + l / this.k, dx = sin(a), dz = cos(a);
      let m = -9;
      for (let i = 0; i < S; i++) {
        const t = F[i], x = ((E[0] + dx * t - g.x0) * kx) | 0, z = ((E[2] + dz * t - g.z0) * kz) | 0;
        if (x > 0 && z > 0 && x < W && z < H && !(open && open.length && this.unset(open, E[0] + dx * t, E[2] + dz * t))) {
          const s = (D[z * W + x] - 0.3 - E[1]) / t;
          if (s > m) m = s;
        }
        U[l * S + i] = m;
      }
      if (m > -0.05) any = true;
    }
    this.on = any;
  },
  unset(open, x, z) {
    for (const t of open) if (sqrt((x - t.c[0]) ** 2 + (z - t.c[2]) ** 2) < t.rad && !Front.home(t.b, x, 8, z, 1)) return true;
    return false;
  },

  hides(x, y, z, a, b, c) {
    const E = this.E, X = x - E[0], Z = z - E[2], r = sqrt(a * a + c * c), d = sqrt(X * X + Z * Z), near = d - r;
    if (near < 4) return false;
    let t = atan2(X, Z) - this.a0;
    if (t < -PI) t += TAU;
    else if (t > PI) t -= TAU;
    const L = this.LINES, S = this.STEPS, w = (r / near) * this.k + 1, m = t * this.k;
    const from = floor(m - w), to = floor(m + w) + 1;
    if (from < 0 || to >= L) return false;
    const top = y + b - E[1], s = top > 0 ? top / near : top / (d + r);

    let i = 0, j = S;
    const F = this.far;
    while (j - i > 1) {
      const h = (i + j) >> 1;
      if (F[h] < near) i = h;
      else j = h;
    }
    const U = this.up;
    for (let l = from; l <= to; l++) if (U[l * S + i] <= s) return false;
    return true;
  },
};
