// ───────────────────────── mason: a mesh written part by part, in the format of the baked scenery ─────────────────────────
// Every part has a frame of its own, so that the grain of a board runs along it whichever way the board lies (a_q in core/shaders.js).
// Faces of boards and blocks have normals that lean out a little at their edges: twelve triangles that take the light like something worn.
// far(f): what f writes is the simple version, seen from a distance. Runs in the ground worker.
const v3 = {
  add: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mix: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
  len: a => hypot(a[0], a[1], a[2]),
  norm: a => {
    const l = hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  },
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
};
// two directions square to d, the second as nearly upward as can be: [side, up]
const across3 = d => {
  const s = abs(d[1]) > 0.985 ? [1, 0, 0] : v3.norm([d[2], 0, -d[0]]);
  return [s, v3.cross(d, s)];
};
class Mason {
  constructor(R) {
    this.R = R; // its chance, for all the small unevenness
    this.n = 0;
    this.k = this.kf = 0;
    this.lod = 0;
    this.p = new Float32Array(1536 * 6);
    this.a = new Uint8Array(1536 * 14);
    this.ix = new Uint32Array(4096);
    this.fx = new Uint32Array(512);
    this.q = [0, 0, 0, 127];
  }
  far(f) {
    this.lod = 1;
    f();
    this.lod = 0;
  }
  // the frame that following corners belong to: columns X, Y (along the grain), Z
  frame(X, Y, Z) {
    const t = X[0] + Y[1] + Z[2];
    let x, y, z, w;
    if (t > 0) {
      const s = sqrt(t + 1) * 2;
      (w = s / 4), (x = (Y[2] - Z[1]) / s), (y = (Z[0] - X[2]) / s), (z = (X[1] - Y[0]) / s);
    } else if (X[0] > Y[1] && X[0] > Z[2]) {
      const s = sqrt(1 + X[0] - Y[1] - Z[2]) * 2;
      (w = (Y[2] - Z[1]) / s), (x = s / 4), (y = (Y[0] + X[1]) / s), (z = (Z[0] + X[2]) / s);
    } else if (Y[1] > Z[2]) {
      const s = sqrt(1 + Y[1] - X[0] - Z[2]) * 2;
      (w = (Z[0] - X[2]) / s), (x = (Y[0] + X[1]) / s), (y = s / 4), (z = (Z[1] + Y[2]) / s);
    } else {
      const s = sqrt(1 + Z[2] - X[0] - Y[1]) * 2;
      (w = (X[1] - Y[0]) / s), (x = (Z[0] + X[2]) / s), (y = (Z[1] + Y[2]) / s), (z = s / 4);
    }
    const f = w < 0 ? -127 : 127;
    this.q = [Math.round(x * f), Math.round(y * f), Math.round(z * f), Math.round(w * f)];
  }
  // paint: a material {l layer, s scale of its texture, c colour, r roughness, m metal, e glow}, how bright, and mixed with how much of another colour
  paint(m, k = 1, tint, much = 0) {
    if (!m.rgb) m.rgb = hexRGB(m.c);
    this.m = m;
    const T = tint && (tint.rgb || (tint.rgb = hexRGB(tint.c)));
    this.c = m.rgb.map((v, i) => clamp(sqrt(max(0, (T ? v + (T[i] - v) * much : v) * k)) * 255, 0, 255));
    this.ls = (m.l << 8) | clamp(Math.round(m.s * 16), 1, 255);
    return this;
  }
  v(x, y, z, nx, ny, nz, ao = 1) {
    if (this.n * 6 + 6 > this.p.length) {
      const p = new Float32Array(this.p.length * 2), a = new Uint8Array(this.a.length * 2);
      p.set(this.p);
      a.set(this.a);
      this.p = p;
      this.a = a;
    }
    const o = this.n * 6, b = this.n * 14, p = this.p, a = this.a, m = this.m, q = this.q, c = this.c;
    p[o] = x;
    p[o + 1] = y;
    p[o + 2] = z;
    p[o + 3] = nx;
    p[o + 4] = ny;
    p[o + 5] = nz;
    a[b] = c[0];
    a[b + 1] = c[1];
    a[b + 2] = c[2];
    a[b + 3] = m.r * 255;
    a[b + 4] = ao <= 0 ? 0 : ao >= 1 ? 255 : ao * 255;
    a[b + 5] = (m.m || 0) * 255;
    a[b + 6] = (m.e || 0) * 255;
    a[b + 7] = (m.sss || 0) * 255;
    a[b + 8] = this.ls & 255;
    a[b + 9] = this.ls >> 8;
    a[b + 10] = q[0];
    a[b + 11] = q[1];
    a[b + 12] = q[2];
    a[b + 13] = q[3];
    return this.n++;
  }
  tri(a, b, c) {
    const f = this.lod, k = f ? this.kf : this.k;
    let ix = f ? this.fx : this.ix;
    if (k + 3 > ix.length) {
      const g = new Uint32Array(ix.length * 2);
      g.set(ix);
      ix = f ? (this.fx = g) : (this.ix = g);
    }
    ix[k] = a;
    ix[k + 1] = b;
    ix[k + 2] = c;
    f ? (this.kf += 3) : (this.k += 3);
  }
  quad(a, b, c, d) {
    this.tri(a, b, c);
    this.tri(a, c, d);
  }
  // a block round o with half sizes h along X, Y (its grain), Z. o.soft: how far the normals lean out at the edges, o.jit: metres that corners are out of true,
  // o.taper: the far end along Y is so many times as thick, o.ao [top, sides, underside], o.end: ends along Y darker, o.no: faces to leave out ('b' underside, 'e' ends)
  box(o, X, Y, Z, h, s = {}) {
    // whichever way round it was given
    if ((X[1] * Y[2] - X[2] * Y[1]) * Z[0] + (X[2] * Y[0] - X[0] * Y[2]) * Z[1] + (X[0] * Y[1] - X[1] * Y[0]) * Z[2] < 0) Z = [-Z[0], -Z[1], -Z[2]];
    this.frame(X, Y, Z);
    const A = [X, Y, Z], soft = s.soft === undefined ? 0.22 : s.soft, jit = this.lod ? 0 : s.jit || 0, ao = s.ao || [1, 0.92, 0.7], P = [], R = this.R;
    for (let i = 0; i < 8; i++) {
      const a = i & 1 ? 1 : -1, b = i & 2 ? 1 : -1, c = i & 4 ? 1 : -1, t = b > 0 && s.taper !== undefined ? s.taper : 1,
        x = a * h[0] * t + (jit ? R.rnd(-jit, jit) : 0), y = b * h[1] + (jit ? R.rnd(-jit, jit) * 1.5 : 0), z = c * h[2] * t + (jit ? R.rnd(-jit, jit) * 0.6 : 0);
      P.push([o[0] + X[0] * x + Y[0] * y + Z[0] * z, o[1] + X[1] * x + Y[1] * y + Z[1] * z, o[2] + X[2] * x + Y[2] * y + Z[2] * z]);
    }
    for (let i = 0; i < 3; i++)
      for (const g of [-1, 1]) {
        const N = A[i], u = (i + 1) % 3, w = (i + 2) % 3, ny = N[1] * g;
        if (s.no && ((s.no.includes('b') && ny < -0.7) || (s.no.includes('e') && i === 1) || (s.no.includes('t') && ny > 0.7))) continue;
        const k = (ny > 0.6 ? ao[0] : ny < -0.6 ? ao[2] : ao[1]) * (i === 1 && s.end ? s.end : 1), c = [];
        for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          const id = ((i === 0 ? g : u === 0 ? a : b) > 0 ? 1 : 0) | ((i === 1 ? g : u === 1 ? a : b) > 0 ? 2 : 0) | ((i === 2 ? g : u === 2 ? a : b) > 0 ? 4 : 0),
            // long thin faces lean over their long edges only
            su = soft * min(1, h[w] / h[u] + 0.25), sw = soft * min(1, h[u] / h[w] + 0.25),
            n = v3.norm([N[0] * g + A[u][0] * a * su + A[w][0] * b * sw, N[1] * g + A[u][1] * a * su + A[w][1] * b * sw, N[2] * g + A[u][2] * a * su + A[w][2] * b * sw]), p = P[id];
          c.push(this.v(p[0], p[1], p[2], n[0], n[1], n[2], k));
        }
        g > 0 ? this.quad(c[0], c[1], c[2], c[3]) : this.quad(c[0], c[3], c[2], c[1]);
      }
  }
  // a squared timber from a to b, w and h half thick; up: which way its height goes, if not upward
  beam(a, b, w, h, s = {}) {
    const d = v3.sub(b, a), l = v3.len(d) || 1, Y = [d[0] / l, d[1] / l, d[2] / l];
    let [X, Z] = across3(Y);
    if (s.up) (X = v3.norm(v3.cross(Y, s.up))), (Z = v3.cross(X, Y));
    this.box(v3.mix(a, b, 0.5), X, Y, Z, [w, l / 2, h], { jit: 0.006, ...s });
  }
  // a round thing along points: a pole, a log, a rope, a pipe. r: how thick, a number or one for each point; n: sides; s.cap: closed ends; s.ao; s.lump: uneven by so much
  tube(P, r, n = 6, s = {}) {
    const N = P.length, rows = [], R = this.R;
    let S = null;
    for (let i = 0; i < N; i++) {
      const d = v3.norm(v3.sub(P[min(N - 1, i + 1)], P[max(0, i - 1)]));
      let [X, Z] = across3(d);
      // no twist from one point to the next
      if (S) (X = v3.norm(v3.add(S, d, -v3.dot(S, d)))), (Z = v3.cross(d, X));
      S = X;
      this.frame(X, d, v3.cross(X, d));
      const rr = (Array.isArray(r) ? r[i] : r) * (s.lump && !this.lod ? R.rnd(1 - s.lump, 1 + s.lump) : 1), row = [], k = s.ao === undefined ? 1 : Array.isArray(s.ao) ? s.ao[i] : s.ao, tw = (s.turn || 0) * i;
      for (let j = 0; j < n; j++) {
        const a = (j / n) * TAU + tw, c = cos(a), e = sin(a), m = [X[0] * c + Z[0] * e, X[1] * c + Z[1] * e, X[2] * c + Z[2] * e], q = s.lump && !this.lod ? rr * R.rnd(1 - s.lump * 0.7, 1 + s.lump * 0.7) : rr;
        row.push(this.v(P[i][0] + m[0] * q, P[i][1] + m[1] * q, P[i][2] + m[2] * q, m[0], m[1], m[2], k * (m[1] < -0.3 ? 0.7 : 1)));
      }
      rows.push(row);
    }
    for (let i = 0; i + 1 < N; i++)
      for (let j = 0; j < n; j++) {
        const q = (j + 1) % n;
        this.quad(rows[i][j], rows[i][q], rows[i + 1][q], rows[i + 1][j]);
      }
    if (s.cap !== false)
      for (const [i, g] of [[0, -1], [N - 1, 1]]) {
        const d = v3.norm(v3.sub(P[min(N - 1, i + 1)], P[max(0, i - 1)])), row = rows[i], k = (s.ao === undefined || Array.isArray(s.ao) ? 1 : s.ao) * 0.75, f = [];
        for (let j = 0; j < n; j++) {
          const o = row[j] * 6, p = this.p;
          f.push(this.v(p[o], p[o + 1], p[o + 2], d[0] * g, d[1] * g, d[2] * g, k));
        }
        for (let j = 1; j + 1 < n; j++) g > 0 ? this.tri(f[0], f[j], f[j + 1]) : this.tri(f[0], f[j + 1], f[j]);
      }
  }
  // something that hangs between a and b. sag: how far below the straight line in the middle; m: pieces
  rope(a, b, r, sag = 0.1, m = 4, s = {}) {
    const P = [];
    for (let i = 0; i <= m; i++) {
      const t = i / m, p = v3.mix(a, b, t);
      p[1] -= sag * 4 * t * (1 - t);
      P.push(p);
    }
    this.tube(P, r, s.n || 4, { cap: false, ...s });
    return P;
  }
  // a thin leaf seen from both sides: corners a b along the top, c d below
  leaf(a, b, c, d, ao = [1, 0.8]) {
    const n = v3.norm(v3.cross(v3.sub(b, a), v3.sub(d, a)));
    this.frame(v3.norm(v3.sub(b, a)), v3.cross(n, v3.norm(v3.sub(b, a))), n);
    for (const g of [1, -1]) {
      const f = [a, b, c, d].map((p, i) => this.v(p[0], p[1], p[2], n[0] * g, n[1] * g + 0.25, n[2] * g, ao[i < 2 ? 0 : 1]));
      g > 0 ? this.quad(f[0], f[1], f[2], f[3]) : this.quad(f[0], f[3], f[2], f[1]);
    }
  }
  // a flat plate with corners pts [[x, z], …] that go round facing up; its top at y (or y(x, z)), t thick; s.in: the top is that much smaller than the plate; s.no: 'b' without its underside
  plate(pts, y, t, s = {}) {
    const n = pts.length, f = typeof y === 'function' ? y : () => y, ao = s.ao || [1, 0.8, 0.45], inn = this.lod ? 0 : s.in || 0;
    let cx = 0, cz = 0;
    for (const p of pts) (cx += p[0] / n), (cz += p[1] / n);
    const g = s.grain || [1, 0, 0];
    this.frame(v3.norm([g[2], 0, -g[0]]), g, v3.cross(v3.norm([g[2], 0, -g[0]]), g));
    const T = pts.map(p => {
      const d = hypot(p[0] - cx, p[1] - cz) || 1, k = 1 - inn / d, x = cx + (p[0] - cx) * k, z = cz + (p[1] - cz) * k, e = 0.16;
      return this.v(x, f(x, z), z, ((p[0] - cx) / d) * e, 1, ((p[1] - cz) / d) * e, ao[0]);
    });
    for (let i = 1; i + 1 < n; i++) this.tri(T[0], T[i], T[i + 1]);
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l,
        // the top edge is broken off all round
        A = this.v(this.p[T[i] * 6], this.p[T[i] * 6 + 1], this.p[T[i] * 6 + 2], nx * 0.7, 0.7, nz * 0.7, ao[0] * 0.95),
        B = this.v(this.p[T[(i + 1) % n] * 6], this.p[T[(i + 1) % n] * 6 + 1], this.p[T[(i + 1) % n] * 6 + 2], nx * 0.7, 0.7, nz * 0.7, ao[0] * 0.95),
        C = this.v(b[0], f(b[0], b[1]) - t, b[1], nx, -0.15, nz, ao[1] * 0.8), D = this.v(a[0], f(a[0], a[1]) - t, a[1], nx, -0.15, nz, ao[1] * 0.8);
      if (inn) {
        const E = this.v(a[0], f(a[0], a[1]) - inn * 0.8, a[1], nx, 0.2, nz, ao[1]), F = this.v(b[0], f(b[0], b[1]) - inn * 0.8, b[1], nx, 0.2, nz, ao[1]);
        this.quad(A, E, F, B);
        this.quad(E, D, C, F);
      } else this.quad(A, D, C, B);
    }
    if (!(s.no && s.no.includes('b'))) {
      const U = pts.map(p => this.v(p[0], f(p[0], p[1]) - t, p[1], 0, -1, 0, ao[2]));
      for (let i = 1; i + 1 < n; i++) this.tri(U[0], U[i + 1], U[i]);
    }
  }
  // hands over buffers as core/gl.js reads them, 24 bytes a corner
  done() {
    const { n, p, a } = this, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < n; i++)
      for (let c = 0; c < 3; c++) {
        const v = p[i * 6 + c];
        if (v < lo[c]) lo[c] = v;
        if (v > hi[c]) hi[c] = v;
      }
    const ab = new ArrayBuffer(n * 24), u16 = new Uint16Array(ab), i16 = new Int16Array(ab), u8 = new Uint8Array(ab),
      ext = max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2], 0.1) * 1.0001, f = 65535 / ext;
    for (let i = 0; i < n; i++) {
      const o = i * 6, b = i * 14, w = i * 12, y = i * 24;
      for (let c = 0; c < 3; c++) u16[w + c] = (p[o + c] - lo[c]) * f;
      u16[w + 3] = a[b + 8] | (a[b + 9] << 8);
      const x = p[o + 3], v = p[o + 4], z = p[o + 5], s = abs(x) + abs(v) + abs(z) || 1;
      let ex = x / s, ey = v / s;
      if (z < 0) [ex, ey] = [(1 - abs(ey)) * (ex >= 0 ? 1 : -1), (1 - abs(ex)) * (ey >= 0 ? 1 : -1)];
      i16[w + 4] = Math.round(ex * 32767);
      i16[w + 5] = Math.round(ey * 32767);
      for (let c = 0; c < 8; c++) u8[y + 12 + c] = a[b + c];
      for (let c = 0; c < 4; c++) u8[y + 20 + c] = a[b + 10 + c];
    }
    const big = n > 65535, T = big ? Uint32Array : Uint16Array, cut = (l, k) => new T(l.subarray(0, k));
    return { ab, ix: cut(this.ix, this.k), ix2: this.kf ? cut(this.fx, this.kf) : null, st: 24, q: 1, big, n, k: this.k, k2: this.kf, far: 1, lo, hi, ext, sk: 0 };
  }
}
