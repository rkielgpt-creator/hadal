// ───────────────────────── what cliffs and hills hide ─────────────────────────
// Once a picture the land is looked over from the eye, outward along some seventy lines, and for every line it is noted how steeply one must look up to see past
// everything up to there. A thing whose top lies under that all along its width is behind the land: it need not be sent. It never hides what can be seen: the land
// is taken a hand lower than it is, a thing a line wider, and where the heights are not known nothing hides anything.
// Land that becomes: a front runs outward from where the light began (R.addTile). What lies well behind it has settled: nothing of it changes any more, and it can
// be drawn like all other land, by the plain programs, its props one by one. Only what the front is passing just now needs programs that throw pixels away: a phone must
// shade everything behind such things too. (bec() in core/shaders.js: settled from 2.1 on, and the drawing on the ground is gone by 1.95 of the band)
const Front = {
  home(b, x, top, z, r) {
    return !b || (!b.out && b.cap > 1 && b.r - hyp(x - b.x, z - b.z) - r - max(0, top) * 0.35 > b.band * 2.1 + 4);
  },
  // nothing of it is there yet
  silt(b, x, z, r) {
    return !b.out && b.r - (hyp(x - b.x, z - b.z) - r) < -9;
  },
};
const Ridge = {
  LINES: 72,
  STEPS: 40,
  on: false,
  far: null, // how far each step is
  up: null, // [line][step] → the steepest slope up to there
  a0: 0, // where the first line looks, and how many of them go into a radian
  k: 0,
  E: [0, 0, 0],
  // heights: R.ground, a square sheet of the land round the player. The eye looks along V, wide: half its view in radians
  // open: land that is still on its way out of the silt or back into it, [middle x, z, how far it reaches, its front]: it hides only where it has settled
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
  // is the box round x, y, z (half as large as a, b, c) wholly behind the land?
  hides(x, y, z, a, b, c) {
    const E = this.E, X = x - E[0], Z = z - E[2], r = sqrt(a * a + c * c), d = sqrt(X * X + Z * Z), near = d - r;
    if (near < 4) return false;
    let t = atan2(X, Z) - this.a0;
    if (t < -PI) t += TAU;
    else if (t > PI) t -= TAU;
    const L = this.LINES, S = this.STEPS, w = (r / near) * this.k + 1, m = t * this.k;
    const from = floor(m - w), to = floor(m + w) + 1;
    if (from < 0 || to >= L) return false; // partly out of the lines
    const top = y + b - E[1], s = top > 0 ? top / near : top / (d + r);
    // the last step that lies before it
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
