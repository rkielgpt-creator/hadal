// ───────────────────────── a cut that is really there ─────────────────────────
// For its first few pictures a wound is carved by the pixel shader (gore_glsl.js): the eye's ray is walked down into a hole that is only reckoned. Then this takes over. The
// trough of the wound is built once as true geometry, in the body's own format and tied to the same bones as the skin round it: two lips that stand up and roll
// back, two walls that go down through hide, fat and meat to where the edge stopped, and the bones it laid bare lying across it. The body's own
// pixels between the lips are left out from then on (uGV), so one looks into the trough itself. What crosses the edge of a body notches its outline, and a phone
// pays for a few hundred corners instead of a walk down every pixel.
// The shape is that of Wound.half, line, depth and at (wounds.js), and the hide's height is asked of the skin as it lies there, dents and all.
const Gash = {
  most: [5, 8, 12], // on one body
  // a face without a picture has no map of its own: this stands in for it, one for each body and its fluid (Section.wear)
  map(h) {
    const b = h.def.blood || {};
    return { refs: 1, born: G.time, hot: b.hot ? 1 : 0, neu: { blood: 0.62, brine: 0.6, sea: 0.45, water: 0.4, tar: 0.4, wax: 0.6, oil: 0.6, ink: 0.35 }[b.is] || 0.2 };
  },
  wants(h, w) {
    const M = MATTER[w.matter] || MATTER.skin;
    return w.on && !w.gash && w.kind !== 'stab' && w.D > max(0.008, M.T < 0.02 ? M.T : 0) && w.L > 0.028 && w.W > 0.005 && h.line >= 0 && h.an.n < 60000 && !M.metal && this.count(h) < this.most[R.q];
  },
  count: h => (h.extra || []).reduce((n, x) => n + (x.gash ? 1 : 0), 0),
  // the skin about it, as the wound sees it: V: across, along and up of each corner, dents and lips included, I: whose corner that is; T: the triangles between them
  V: new Float32Array(3000),
  I: new Int32Array(1000),
  T: new Uint16Array(6000),
  nv: 0,
  nt: 0,
  near(h, w) {
    const { pos: P, nrm: N, n, box: BX, tr } = h.an,
      A = h.ds,
      c = w.c,
      t = w.t,
      q = w.nn,
      s = w.side(),
      R_ = hyp(w.L, w.W * 1.6) + 0.06,
      R2 = R_ * R_,
      at = this.loc && this.loc.length >= n ? this.loc : (this.loc = new Int16Array(max(n, 20000)).fill(-1)),
      { V, I, T } = this,
      ix = h.an.d.ix,
      k3 = h.an.d.k;
    let nv = 0,
      nt = 0,
      lo = 1e9,
      hi = -1;
    for (let i = 0, p = 0; i < n && nv < 999; i++, p += 3) {
      if (BX && !(i & 63) && anBoxD(BX, (i >> 6) * 6, c[0], c[1], c[2]) > R2) {
        i += 63;
        p += 189;
        continue;
      }
      if (N[p] * q[0] + N[p + 1] * q[1] + N[p + 2] * q[2] < 6) continue;
      const k = A[i * 8] / 793.75 / 127,
        x = P[p] + N[p] * k - c[0],
        y = P[p + 1] + N[p + 1] * k - c[1],
        z = P[p + 2] + N[p + 2] * k - c[2];
      if (x * x + y * y + z * z > R2) continue;
      const e = x * q[0] + y * q[1] + z * q[2];
      if (e < -0.13 || e > 0.06) continue;
      V[nv * 3] = x * s[0] + y * s[1] + z * s[2];
      V[nv * 3 + 1] = x * t[0] + y * t[1] + z * t[2];
      V[nv * 3 + 2] = e;
      I[nv] = i;
      at[i] = nv++;
      if (i < lo) lo = i;
      hi = i;
    }
    for (let a = 0, b = 0; a < k3 && nt < 1998; a += 192, b += 2) {
      if (tr && (tr[b] > hi >> 6 || tr[b + 1] < lo >> 6)) continue;
      for (let i = a, e = Math.min(k3, a + 192); i < e && nt < 1998; i += 3) {
        const u = at[ix[i]],
          v = at[ix[i + 1]],
          m = at[ix[i + 2]];
        if ((u | v | m) < 0) continue;
        T[nt * 3] = u;
        T[nt * 3 + 1] = v;
        T[nt++ * 3 + 2] = m;
      }
    }
    for (let i = 0; i < nv; i++) at[I[i]] = -1;
    this.nv = nv;
    this.nt = nt;
    return nv > 3 && nt > 1;
  },
  // the skin at x, y of the wound's plane: out[0] how high it lies there (want: about where it is looked for), and the vertex that is nearest
  at(x, y, want, out) {
    const { V, I, T, nv, nt } = this;
    let b = 0,
      bd = 1e9,
      z = 1e9;
    for (let i = 0, o = 0; i < nt; i++, o += 3) {
      const p = T[o] * 3,
        q = T[o + 1] * 3,
        r = T[o + 2] * 3,
        ax = V[q] - V[p],
        ay = V[q + 1] - V[p + 1],
        bx = V[r] - V[p],
        by = V[r + 1] - V[p + 1],
        d = ax * by - ay * bx;
      if (d > -1e-10 && d < 1e-10) continue;
      const dx = x - V[p],
        dy = y - V[p + 1],
        u = (dx * by - dy * bx) / d,
        v = (ax * dy - ay * dx) / d;
      if (u < -0.01 || v < -0.01 || u + v > 1.01) continue;
      const e = V[p + 2] + (V[q + 2] - V[p + 2]) * u + (V[r + 2] - V[p + 2]) * v;
      if (Math.abs(e - want) < Math.abs(z - want)) z = e;
    }
    const far = z > 1;
    for (let i = 0, o = 0; i < nv; i++, o += 3) {
      const dx = x - V[o],
        dy = y - V[o + 1],
        dz = far ? 0 : z - V[o + 2],
        d = dx * dx + dy * dy + dz * dz;
      if (d < bd) {
        bd = d;
        b = i;
      }
    }
    out[0] = far ? V[b * 3 + 2] : z;
    return I[b];
  },
  *make(h, w) {
    if (!this.wants(h, w) || !h.ds) return null;
    // it stands open now, and the skin round it lies as it is going to lie
    w.gape = 1;
    w.gv = 0;
    if (!w.set_) {
      w.set_ = true;
      pressWound(h, w);
    }
    if (!this.near(h, w)) return null;
    const d = h.an.d,
      src = h.an.u8,
      A = new CarveMesh(d.lo, d.ext),
      M = MATTER[w.matter] || MATTER.skin,
      K = WOUND_KIND[w.kind] || WOUND_KIND.cut,
      s = w.side().slice(),
      { c, t, nn: n } = w,
      nc = clamp(round((w.L * 2) / [0.026, 0.019, 0.012][R.q]) + 2, 6, [12, 18, 30][R.q]),
      Q = [[0, 0.3, 0.65, 1], [0, 0.17, 0.4, 0.7, 1], [0, 0.1, 0.24, 0.45, 0.72, 1]][R.q],
      soft = M.hard > 0.5 ? 0.12 : M.look === 1 ? 0.5 : 1,
      sd0 = w.seed * 61,
      o = [0, 0, 0],
      lips = [[], []],
      walls = [[], []],
      place = (x, y, z) => [c[0] + s[0] * x + t[0] * y + n[0] * z, c[1] + s[1] * x + t[1] * y + n[1] * z, c[2] + s[2] * x + t[2] * y + n[2] * z],
      put = (v, x, y, z, a, b, e, kind, sx, sy, sw) => {
        // a, b, e: which way it faces, across, along and up
        const i = A.copy(src, v),
          p = place(x, y, z);
        for (let k = 0; k < 3; k++) A.u16[i * 14 + k] = clamp((p[k] - A.lo[k]) * A.k, 0, 65535);
        A.turn(i, s[0] * a + t[0] * b + n[0] * e, s[1] * a + t[1] * b + n[1] * e, s[2] * a + t[2] * b + n[2] * e);
        const m = i * 4;
        A.sc[m] = clamp(sx, 0, 1) * 65535;
        A.sc[m + 1] = clamp(sy, 0, 1) * 65535;
        A.sc[m + 2] = (kind * 65535) / 16 + 0.5;
        A.sc[m + 3] = clamp(sw, 0, 1) * 65535;
        return i;
      };
    A.tex = d.uv || null;
    A.ends = true;
    // how thick the body is under it: the trough never comes out on the other side
    const deep = min(1, (Hew.thick(h, c, n) * 0.62) / max(w.D, 1e-3));
    for (let i = 0; i < nc; i++) {
      const u = -0.997 + (1.994 * i) / (nc - 1),
        y = u * w.L,
        x0 = w.line(u),
        D = w.depth(u) * deep,
        end = sqrt(max(0, 1 - u * u)),
        mid = w.at(w.up, u);
      for (let j = 0; j < 2; j++) {
        const sd = j ? 1 : -1,
          hw = w.half(u, sd, 1),
          e0 = w.half(min(1, u + 0.07), sd, 1) - w.half(max(-1, u - 0.07), sd, 1),
          ty = -e0 / (0.14 * w.L), // how fast it closes there
          wv = 0.5 + 0.32 * sin(u * w.L * 70 + sd0 + sd) + 0.18 * sin(u * w.L * 170 - sd0 * 2 + sd * 3),
          lw = (0.005 + 0.42 * w.W * (0.6 + 0.6 * wv)) * soft + 0.0015,
          up = clamp(0.0022 + 0.16 * w.W, 0.002, 0.0085) * (0.35 + 0.9 * wv) * soft * (0.25 + 0.75 * end),
          xr = x0 + sd * hw;
        // the lip: out on the skin, its crest, over the edge, and in under it
        const v = this.at(xr + sd * 0.004, y, mid, o),
          z = o[0];
        this.at(xr + sd * lw, y, z, o);
        const zo = o[0],
          al = ((u + 1) * w.L) / 2, // metres of it, as the painter of lips wants them (Section.lip)
          low = 0.5 + 0.5 * clamp(-(w.g[0] * s[0] + w.g[1] * s[1] + w.g[2] * s[2]) * -sd, -1, 1);
        lips[j].push([
          put(v, xr + sd * lw, y, zo + 0.0007, sd * 0.25, 0, 1, 3, al, low, 0),
          put(v, xr + sd * lw * 0.4, y, lerp(z, zo, 0.4) + up, sd * 0.15, 0, 1, 3, al, low, 0.2),
          put(v, xr - sd * 0.0015 * soft, y, z + up * 0.55, -sd * 0.9, ty * 0.5, 0.5, 3, al, low, 0.5),
          put(v, xr + sd * 0.0015, y, z - 0.0055 * (0.4 + 0.6 * soft), -sd, ty, 0.05, 3, al, low, 0.86),
        ]);
        // and the wall under it, bellied where the fat swells out of it, drawn in where the meat has shrunk
        const W = [];
        for (let k = 0; k < Q.length; k++) {
          const q = Q[k],
            e = q * D + 0.003 * (1 - q),
            r = sin(u * 31 + q * 9 + sd0 + sd * 2) * sin(u * 13 - q * 17 + sd0),
            belly = K.id === 0 ? (q > 0.05 && q < 0.95 ? (q < 0.25 ? -0.0025 : 0.0022) + 0.0022 * r : 0) : 0.004 * r * (q < 1 ? 1 : 0),
            wd = max(0, hw * (1 - pow(q, K.wall)) + belly * soft * end),
            // across the wall: how steep it stands just here
            g = hw * K.wall * pow(max(q, 0.05), K.wall - 1);
          W.push(put(v, x0 + w.lean * e + sd * wd, y + w.tilt * e, lerp(z, mid, q * 0.8) - e, -sd * max(D, 0.004), ty * D, g, 7, (u * 0.5 + 0.5) * w.L * 4, e / 0.128, q));
        }
        walls[j].push(W);
      }
    }
    for (let j = 0; j < 2; j++)
      for (const G_ of [lips[j], walls[j]])
        for (let i = 0; i < nc - 1; i++)
          for (let k = 0; k < G_[i].length - 1; k++) {
            const a = G_[i][k],
              b = G_[i + 1][k],
              e = G_[i + 1][k + 1],
              f = G_[i][k + 1];
            if (j) (A.tri(a, e, b), A.tri(a, f, e));
            else (A.tri(a, b, e), A.tri(a, e, f));
          }
    // the bones across it
    for (const b of (w.bones || []).slice(0, 5)) {
      const N_ = 12;
      let i0 = -1,
        i1 = -1;
      for (let i = 0; i <= N_; i++) {
        const p = vsub(vlerp(b.a, b.b, i / N_), c),
          y = vdot(p, t),
          e = w.at(w.up, y / w.L) - vdot(p, n),
          u = y / w.L;
        if (u < -0.9 || u > 0.9 || e < 0.002) continue;
        const D = w.depth(u) * deep,
          q = e / max(D, 1e-3);
        if (q > 1.05 || abs(vdot(p, s) - w.line(u) - w.lean * e) > w.half(u, 1, 1) * (1 - pow(min(q, 1), K.wall)) + b.ra) continue;
        if (i0 < 0) i0 = i;
        i1 = i;
      }
      if (i0 < 0) continue;
      Section.rod({ I: { bone: (MATTER[b.is] || MATTER.bone).c }, o: { seed: w.seed } }, A, { a: vlerp(b.a, b.b, max(0, i0 - 1.4) / N_), b: vlerp(b.a, b.b, min(N_, i1 + 1.4) / N_), r: lerp(b.ra, b.rb, (i0 + i1) / 2 / N_) }, w.bone);
    }
    yield;
    if (!w.on || h.line < 0) {
      A.done();
      return null;
    }
    const map = this.map(h);
    Section.tell(A, 0, map);
    const x = { parts: [{ from: 0, to: A.ni, map }], n: A.n, src: A.b.slice(0, A.n * 28), sc: A.sc.slice(0, A.n * 4), uv: A.uv.slice(0, A.n * 2), ix: A.ix.slice(0, A.ni), bone: w.bone, c: c.slice(), wet: 0, gash: w };
    A.done();
    (h.extra = h.extra || []).push(x);
    this.pack(h);
    w.gash = x;
    h.open = (h.open || 0) | (1 << w.i);
    w.write();
    return x;
  },
  // the wound has closed, or the place is gone
  drop(h, w) {
    const x = w.gash;
    w.gash = null;
    h.open &= ~(1 << w.i);
    const i = (h.extra || []).indexOf(x);
    if (i < 0) return;
    h.extra.splice(i, 1);
    this.lose(x);
    this.pack(h);
  },
  // All that stands open on one body, and what is left where something came off, is one mesh and one call of the card
  pack(h) {
    const L = h.extra || [],
      d = h.an.d;
    if (h.pack) h.pack.free();
    h.pack = null;
    if (!L.length || h.line < 0) return;
    const A = new CarveMesh(d.lo, d.ext),
      D = (Carve.dm = Carve.dm || new Uint8Array(CARVE_MAX * 8));
    A.tex = d.uv || null;
    A.ends = true;
    for (const x of L) {
      const v = A.n,
        i0 = A.ni;
      if (v + x.n > CARVE_MAX) break;
      A.b.set(x.src, v * 28);
      A.sc.set(x.sc, v * 4);
      A.uv.set(x.uv, v * 2);
      x.dm ? D.set(x.dm, v * 8) : D.fill(0, v * 8, (v + x.n) * 8);
      for (let i = 0; i < x.ix.length; i++) A.ix[i0 + i] = x.ix[i] + v;
      A.n += x.n;
      A.ni += x.ix.length;
    }
    h.pack = A.mesh(d.ext, D);
    A.done();
  },
  // it is gone: nothing shows its cut any more
  lose(x) {
    for (const q of x.parts) Section.drop(q.map);
  },
};
