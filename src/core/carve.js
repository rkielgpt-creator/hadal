// ───────────────────────── carving: a skinned mesh parted along a surface, with a fresh wet face on either side ─────────────────────────
// `side` says for each vertex how far beyond the cut it lies (over 0: it goes). Triangles across the cut are truly split, and each closed shell that was cut
// through gets a face built from its own outline: hide, fat, muscle, bone, or whatever the creature is inside. No two are alike.
const CARVE_MAX = 30000;
// how a parted face is built. bone: thickness of the bone in it, as a share of the limb (0 none). jag: how uneven (m). sink: how far the middle lies back
const FACE = {
  meat: { bone: 0.27, jag: 0.006, sink: 0.004 },
  drowned: { bone: 0.25, jag: 0.007, sink: 0.006 },
  blubber: { bone: 0.16, jag: 0.006, sink: 0.004 },
  jelly: { bone: 0, jag: 0.005, sink: 0.012 },
  hollow: { bone: 0, jag: 0.002, sink: 0.09, open: 1 },
  wood: { bone: 0, jag: 0.05, sink: 0, spikes: 1 },
  rope: { bone: 0, jag: 0.045, sink: 0, spikes: 1 },
  wax: { bone: 0, jag: 0.006, sink: 0.004 },
  marrow: { bone: 0.5, jag: 0.012, sink: 0.004 },
  stone: { bone: 0, jag: 0.022, sink: 0.002, facet: 1 },
  slag: { bone: 0, jag: 0.02, sink: 0.012, facet: 1 },
  silt: { bone: 0, jag: 0.012, sink: 0.004 },
  light: { bone: 0, jag: 0.004, sink: 0.05 },
};
class CarveMesh {
  // vertices in the baker's own format, 28 bytes each, and triangles. The memory is shared out from a small pool
  constructor(lo, ext) {
    const m = CarveMesh.pool.pop() || CarveMesh.make();
    Object.assign(this, m);
    this.mem = m;
    this.ni = 0;
    this.n = 0;
    this.lo = lo;
    this.k = 65535 / ext;
  }
  static make() {
    const b = new Uint8Array(CARVE_MAX * 28);
    return { b, u16: new Uint16Array(b.buffer), i16: new Int16Array(b.buffer), u32: new Uint32Array(b.buffer), ix: new Uint32Array(CARVE_MAX * 6), from: new Int32Array(CARVE_MAX) };
  }
  copy(src, i) {
    if (this.n >= CARVE_MAX) return 0;
    const S = CarveMesh.w32(src),
      a = this.n * 7,
      s = i * 7,
      U = this.u32;
    for (let c = 0; c < 7; c++) U[a + c] = S[s + c];
    this.from[this.n] = -1;
    return this.n++;
  }
  // a new vertex on the edge between two old ones
  mid(src, i, j, t) {
    const near = t < 0.5 ? i : j,
      v = this.copy(src, near),
      a = v * 14,
      S = CarveMesh.w16(src),
      p = i * 14,
      q = j * 14;
    for (let c = 0; c < 3; c++) this.u16[a + c] = S[p + c] + (S[q + c] - S[p + c]) * t;
    for (let c = 12; c < 20; c++) this.b[v * 28 + c] = src[i * 28 + c] + (src[j * 28 + c] - src[i * 28 + c]) * t;
    return v;
  }
  put(p, n, col, rough, ao, metal, em, sss, layer, scale, bone) {
    if (this.n >= CARVE_MAX) return 0;
    this.from[this.n] = -1;
    const v = this.n++,
      a = v * 14,
      b = v * 28,
      s = abs(n[0]) + abs(n[1]) + abs(n[2]) || 1;
    for (let c = 0; c < 3; c++) this.u16[a + c] = clamp((p[c] - this.lo[c]) * this.k, 0, 65535);
    let x = n[0] / s,
      y = n[1] / s;
    if (n[2] < 0) {
      const X = (1 - abs(y)) * (x < 0 ? -1 : 1);
      y = (1 - abs(x)) * (y < 0 ? -1 : 1);
      x = X;
    }
    this.i16[a + 4] = x * 32767;
    this.i16[a + 5] = y * 32767;
    const B = this.b;
    B[b + 6] = clamp(round(scale * 16), 1, 255);
    B[b + 7] = layer;
    for (let c = 0; c < 3; c++) B[b + 12 + c] = 255 * Math.sqrt(sat(col[c]));
    B[b + 15] = 255 * sat(rough);
    B[b + 16] = 255 * sat(ao);
    B[b + 17] = 255 * sat(metal);
    B[b + 18] = 255 * sat(em);
    B[b + 19] = 255 * sat(sss);
    B[b + 20] = bone;
    B[b + 21] = B[b + 22] = B[b + 23] = 0;
    B[b + 24] = 255;
    B[b + 25] = B[b + 26] = B[b + 27] = 0;
    return v;
  }
  tri(a, b, c) {
    if (this.ni > this.ix.length - 3) return;
    this.ix[this.ni++] = a;
    this.ix[this.ni++] = b;
    this.ix[this.ni++] = c;
  }
  // normals of vertices from `from` on, worked out from their triangles
  smooth(from, i0) {
    // the same sums as with a list for every point, in the same order, without the lists
    const U = this.u16,
      ix = this.ix,
      lx = this.lo[0],
      ly = this.lo[1],
      lz = this.lo[2],
      q = this.k,
      N = new Float32Array((this.n - from) * 3);
    for (let i = i0; i < this.ni; i += 3) {
      const a = ix[i],
        b = ix[i + 1],
        c = ix[i + 2],
        ax = lx + U[a * 14] / q,
        ay = ly + U[a * 14 + 1] / q,
        az = lz + U[a * 14 + 2] / q,
        ux = lx + U[b * 14] / q - ax,
        uy = ly + U[b * 14 + 1] / q - ay,
        uz = lz + U[b * 14 + 2] / q - az,
        vx = lx + U[c * 14] / q - ax,
        vy = ly + U[c * 14 + 1] / q - ay,
        vz = lz + U[c * 14 + 2] / q - az,
        nx = uy * vz - uz * vy,
        ny = uz * vx - ux * vz,
        nz = ux * vy - uy * vx;
      if (a >= from) {
        const o = (a - from) * 3;
        N[o] += nx;
        N[o + 1] += ny;
        N[o + 2] += nz;
      }
      if (b >= from) {
        const o = (b - from) * 3;
        N[o] += nx;
        N[o + 1] += ny;
        N[o + 2] += nz;
      }
      if (c >= from) {
        const o = (c - from) * 3;
        N[o] += nx;
        N[o + 1] += ny;
        N[o + 2] += nz;
      }
    }
    for (let v = from; v < this.n; v++) {
      const o = (v - from) * 3,
        l = sqrt(N[o] * N[o] + N[o + 1] * N[o + 1] + N[o + 2] * N[o + 2]),
        far = l > 1e-9,
        n0 = far ? N[o] / l : 0,
        n1 = far ? N[o + 1] / l : 1,
        n2 = far ? N[o + 2] / l : 0,
        s = abs(n0) + abs(n1) + abs(n2);
      let x = n0 / s,
        y = n1 / s;
      if (n2 < 0) {
        const X = (1 - abs(y)) * (x < 0 ? -1 : 1);
        y = (1 - abs(x)) * (y < 0 ? -1 : 1);
        x = X;
      }
      this.i16[v * 14 + 4] = x * 32767;
      this.i16[v * 14 + 5] = y * 32767;
    }
  }
  // hand it to the graphics card. dm: damage of the vertices, 8 bytes each, or null
  mesh(ext, dm) {
    const vao = gl.createVertexArray(),
      vb = gl.createBuffer(),
      ib = gl.createBuffer(),
      big = this.n > 65535;
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vb);
    gl.bufferData(gl.ARRAY_BUFFER, this.b.subarray(0, this.n * 28), gl.STATIC_DRAW);
    for (let i = 0; i < 6; i++) gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(0, 4, gl.UNSIGNED_SHORT, false, 28, 0);
    gl.vertexAttribPointer(1, 2, gl.SHORT, true, 28, 8);
    gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 28, 12);
    gl.vertexAttribPointer(3, 4, gl.UNSIGNED_BYTE, true, 28, 16);
    gl.vertexAttribIPointer(4, 4, gl.UNSIGNED_BYTE, 28, 20);
    gl.vertexAttribPointer(5, 4, gl.UNSIGNED_BYTE, true, 28, 24);
    let db = null;
    if (dm) {
      db = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, db);
      gl.bufferData(gl.ARRAY_BUFFER, dm.subarray(0, this.n * 8), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(10);
      gl.enableVertexAttribArray(11);
      gl.vertexAttribPointer(10, 4, gl.BYTE, true, 8, 0);
      gl.vertexAttribPointer(11, 4, gl.UNSIGNED_BYTE, true, 8, 4);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, big ? this.ix.subarray(0, this.ni) : new Uint16Array(this.ix.subarray(0, this.ni)), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    const m = {
      vao,
      k: this.ni,
      n: this.n,
      lo: this.lo,
      ext,
      sk: 1,
      itype: big ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT,
      draw() {
        gl.bindVertexArray(vao);
        Mesh.tris += this.k / 3;
        gl.drawElements(gl.TRIANGLES, this.k, this.itype, 0);
      },
      free() {
        gl.deleteVertexArray(vao);
        for (const b of [vb, ib, db]) if (b) gl.deleteBuffer(b);
      },
    };
    return m;
  }
  done() {
    if (CarveMesh.pool.length < 3) CarveMesh.pool.push(this.mem);
    this.mem = this.b = this.ix = null;
  }
  static w16(u8) {
    return u8._w || (u8._w = new Uint16Array(u8.buffer, u8.byteOffset, u8.byteLength >> 1));
  }
  static w32(u8) {
    return u8._d || (u8._d = new Uint32Array(u8.buffer, u8.byteOffset, u8.byteLength >> 2));
  }
}
CarveMesh.pool = [];
// The stretches of triangles [from, to) that reach any 64 of the vertices with something in it that goes (T: Anatomy.tr, hit: as goneBones left
// it; without one, all of them). Each 64 of triangles that is in one is marked in `was`, for good. Returns how many numbers it wrote
function carveRuns(T, hit, k, was, out) {
  let m = 0;
  for (let t = 0, r = 0, q = 0; t < k; t += 192, r += 2, q++) {
    if (hit && hit[T[r + 1] + 1] === hit[T[r]]) continue;
    was[q] = 1;
    if (m && out[m - 1] === t) out[m - 1] = Math.min(k, t + 192);
    else {
      out[m++] = t;
      out[m++] = Math.min(k, t + 192);
    }
  }
  return m;
}
// N: how many are in P and in C already
function carveSort(ix, k, side, gone, P, C, N, from = 0) {
  // which triangles go whole, and which lie across
  let p = N[0],
    c = N[1];
  for (let t = from; t < k; t += 3) {
    const a = ix[t],
      b = ix[t + 1],
      d = ix[t + 2];
    if (gone[a] | gone[b] | gone[d]) continue;
    const m = (side[a] > 0 ? 1 : 0) + (side[b] > 0 ? 1 : 0) + (side[d] > 0 ? 1 : 0);
    if (m === 3) P[p++] = t;
    else if (m) C[c++] = t;
  }
  N[0] = p;
  N[1] = c;
}
// what goes is gone: only the 64s of vertices that have any such are gone through (hit: as goneBones left it; without one, all)
function carveGone(side, gone, n, hit) {
  for (let i = 0, b = 0; i < n; i += 64, b++) {
    if (hit && hit[b + 1] === hit[b]) continue;
    for (let e = Math.min(n, i + 64), v = i; v < e; v++) if (side[v] > 0) gone[v] = 1;
  }
}
function carveCopy(ix, P, np, to, S, D, out, from, cap) {
  let n = 0,
    o = 0;
  for (let i = 0; i < np; i++) {
    const t = P[i];
    for (let c = 0; c < 3; c++) {
      const v = ix[t + c];
      let q = to[v];
      if (q < 0) {
        if (n >= cap) q = 0;
        else {
          q = to[v] = n++;
          from[q] = v;
          const a = q * 7,
            s = v * 7;
          for (let k = 0; k < 7; k++) D[a + k] = S[s + k];
        }
      }
      out[o++] = q;
    }
  }
  return n;
}
function carveKeep(ix, k, gone, o, from = 0, m = 0) {
  for (let t = from; t < k; t += 3) {
    const a = ix[t],
      b = ix[t + 1],
      c = ix[t + 2];
    if (gone[a] | gone[b] | gone[c]) continue;
    o[m++] = a;
    o[m++] = b;
    o[m++] = c;
  }
  return m;
}
// the same for a whole body: a stretch that nothing was ever cut from (was, see carveRuns) is taken as it stands
function carveKept(ix, k, gone, o, was) {
  let m = 0;
  for (let t = 0, q = 0; t < k; ) {
    let e = q;
    while (e * 192 < k && !was[e]) e++;
    const to = Math.min(k, (e > q ? e : q + 1) * 192);
    if (e > q) {
      o.set(ix.subarray(t, to), m);
      m += to - t;
    } else m = carveKeep(ix, to, gone, o, t, m);
    t = to;
    q = e > q ? e : q + 1;
  }
  for (let i = m; i < 3; i++) o[i] = 0;
  return m;
}
const Carve = {
  // o: {c, n: the cut in bind space (n towards the piece), inside, matter, seed, bone: whose bone the body's face hangs on, pbone: the piece's}
  // Returns {piece: CarveMesh, segs}. Changes the hide: its triangles, its stump.
  split(h, side, o) {
    const an = h.an,
      d = an.d,
      src = an.u8,
      n = d.n,
      gone = h.gone || (h.gone = new Uint8Array(n)),
      was = h.was || (h.was = [new Uint8Array(an.tr.length >> 1), an.tr2 ? new Uint8Array(an.tr2.length >> 1) : null]),
      A = new CarveMesh(d.lo, d.ext), // what stays by the cut
      B = new CarveMesh(d.lo, d.ext), // what goes
      loops = new Map(),
      ix = d.ix,
      isl = o.n ? an.islands() : null,
      M = this.room(n, d.k);
    M.to.fill(-1, 0, n);
    M.N[0] = M.N[1] = 0;
    const ns = carveRuns(an.tr, o.hit, d.k, was[0], M.S);
    if (an.tr2) carveRuns(an.tr2, o.hit, d.k2, was[1], M.S2);
    for (let r = 0; r < ns; r += 2) carveSort(ix, M.S[r + 1], side, gone, M.P, M.C, M.N, M.S[r]);
    B.n = carveCopy(ix, M.P, M.N[0], M.to, CarveMesh.w32(src), B.u32, B.ix, B.from, CARVE_MAX);
    B.ni = M.N[0] * 3;
    for (let i = 0; i < M.N[1]; i++) this.cross(ix, M.C[i], src, side, A, B, M.to, isl, loops);
    carveGone(side, gone, n, o.hit);
    // stumps left by earlier cuts go with it if they hang on what went
    for (let i = (h.extra || []).length - 1; i >= 0; i--) {
      const x = h.extra[i];
      if (o.takes && o.takes(x)) {
        const at = B.n;
        for (let v = 0; v < x.n; v++) B.copy(x.src, v);
        for (let q = 0; q < x.ix.length; q += 3) B.tri(x.ix[q] + at, x.ix[q + 1] + at, x.ix[q + 2] + at);
        x.mesh.free();
        h.extra.splice(i, 1);
      }
    }
    if (o.n)
      for (const pts of loops.values()) {
        this.face(A, pts, o.c, o.n, o.bone, o, 1);
        this.face(B, pts, o.c, vmul(o.n, -1), o.pbone, o, -1);
      }
    if (o.dry) return A.done(), B; // a rehearsal: nothing of it is shown
    this.trim(h, d, gone);
    if (A.ni) {
      const m = A.mesh(d.ext, null);
      (h.extra = h.extra || []).push({ mesh: m, n: A.n, src: A.b.slice(0, A.n * 28), ix: A.ix.slice(0, A.ni), bone: o.bone, c: o.c, wet: 1 });
    }
    A.done();
    return B;
  },
  // A made-up limb is cut through a few times while nothing is happening, in each of the ways a body can be made inside. A script engine works
  // out slowly what it meets for the first time, and all of this met its first limb in the middle of a fight; it also leaves the memory for the
  // two halves ready. Nothing is drawn, nothing is kept, no dice are thrown. Work runs it once, a little at a time (Anatomy.soon).
  *rehearse() {
    const RINGS = 40,
      M = 24,
      n = RINGS * M,
      k = (RINGS - 1) * M * 6,
      ab = new ArrayBuffer(n * 28),
      b = new Uint8Array(ab),
      u16 = new Uint16Array(ab),
      ix = new Uint16Array(k);
    for (let r = 0, v = 0; r < RINGS; r++)
      for (let i = 0; i < M; i++, v++) {
        const a = (i / M) * TAU,
          up = sat((r - RINGS / 2 + 3) / 6);
        u16[v * 14] = 32768 + cos(a) * 3000;
        u16[v * 14 + 1] = 2000 + r * 1500;
        u16[v * 14 + 2] = 32768 + sin(a) * 3000;
        b[v * 28 + 6] = 16;
        for (let c = 12; c < 20; c++) b[v * 28 + c] = 128;
        b[v * 28 + 21] = 1;
        b[v * 28 + 24] = 255 - round(up * 255);
        b[v * 28 + 25] = round(up * 255);
      }
    for (let r = 0, t = 0; r < RINGS - 1; r++)
      for (let i = 0; i < M; i++) {
        const p = r * M + i,
          q = r * M + ((i + 1) % M);
        ix[t++] = p;
        ix[t++] = q;
        ix[t++] = q + M;
        ix[t++] = p;
        ix[t++] = q + M;
        ix[t++] = p + M;
      }
    const an = new Anatomy({ cpu: { ab, ix, ix2: null, st: 28, big: false, n, k, k2: 0, lo: [-0.5, 0, -0.5], ext: 1, sk: 1 } });
    for (const _ of an.steps()) yield;
    const side = new Float32Array(n),
      set = new Uint8Array(an.nb),
      seen = new Uint8Array(256),
      loc = new Uint8Array(256),
      rg = new Uint32Array(an.vb.length / 4 + 2),
      hit = new Uint32Array(((n + 63) >> 6) + 1),
      W = new Float32Array((n / 3 + 2) * 3),
      dm = new Uint8Array(n * 8 * 2);
    set[1] = 1;
    for (let i = 0; i < 36; i++) {
      const c = [0.01 * sin(i), 0.4 + 0.01 * (i % 7), 0],
        nn = vnorm([0.1 * cos(i * 1.7), 1, 0.1 * sin(i * 2.3)]),
        nr = limbRuns(an.vb, set, n, rg);
      side.fill(-1, 0, n);
      for (let r = 0; r < nr; r += 2) limbSide(an.pos, an.u8, 28, rg[r + 1], set, c, nn, i, side, rg[r]);
      hit.fill(0);
      seen.fill(0);
      for (let r = 0; r < nr; r += 2) goneBones(an.u8, side, rg[r + 1], seen, hit, rg[r]);
      goneSums(hit, (n + 63) >> 6);
      const o = { c, n: nn, bone: 1, matter: 'skin', seed: (i * 0.137) % 1, v: [0, 0, 0], id: 'armL', life: undefined, nr },
        B = this.split({ an, gone: null, was: null, extra: null }, side, { ...o, inside: { is: ['meat', 'hollow', 'wood'][i % 3] }, hit, pbone: o.bone, takes: null, dry: 1 }),
        X = [0, 0, 0],
        m = posedPoints(B.b, B.u16, B.n, an.d.lo, an.d.ext / 65535, R.bones, 0, W, X);
      pieceSkin(B.b, B.from, B.n, loc, 0, dm, dm, 60);
      for (const d of PIECE_CORNERS) farthest(W, m, X, d[0], d[1], d[2]);
      B.done();
      if (i & 1) yield;
    }
  },
  room(n, k) {
    let m = this.mem;
    if (!m || m.to.length < n || m.P.length < k / 3) {
      const t = max(k / 3, 60000);
      m = this.mem = { to: new Int32Array(max(n, 40000)), P: new Uint32Array(t), C: new Uint32Array(t), N: new Uint32Array(2), S: new Uint32Array(t / 32 + 4), S2: new Uint32Array(t / 32 + 4), K2: null, K4: null };
    }
    return m;
  },
  // a triangle across the cut: both sides get their share of it, and the cut its edge
  cross(ix, t, src, side, A, B, to, isl, loops) {
    let a = ix[t],
      b = ix[t + 1],
      c = ix[t + 2];
    const m = (side[a] > 0 ? 1 : 0) + (side[b] > 0 ? 1 : 0) + (side[c] > 0 ? 1 : 0),
      lone = m === 1 ? (side[a] > 0 ? 0 : side[b] > 0 ? 1 : 2) : side[a] <= 0 ? 0 : side[b] <= 0 ? 1 : 2;
    if (lone) {
      const q = a;
      if (lone === 1) {
        a = b;
        b = c;
        c = q;
      } else {
        a = c;
        c = b;
        b = q;
      }
    }
    const u = side[a] / (side[a] - side[b]),
      v = side[a] / (side[a] - side[c]),
      put = i => {
        if (to[i] < 0) {
          to[i] = B.copy(src, i);
          B.from[to[i]] = i;
        }
        return to[i];
      };
    let e, f;
    if (m === 1) {
      B.tri(put(a), B.mid(src, a, b, u), B.mid(src, a, c, v));
      e = A.mid(src, a, b, u);
      f = A.mid(src, a, c, v);
      const p = A.copy(src, b);
      A.tri(e, p, A.copy(src, c));
      A.tri(e, p + 1, f);
    } else {
      const p = A.copy(src, a);
      e = A.mid(src, a, b, u);
      f = A.mid(src, a, c, v);
      A.tri(p, e, f);
      const g = B.mid(src, a, b, u),
        k = B.mid(src, a, c, v),
        q = put(b),
        r = put(c);
      B.tri(g, q, r);
      B.tri(g, r, k);
    }
    this.seg(loops, isl ? isl[a] : 0, A, e, f);
  },
  seg(loops, id, A, e, f) {
    let l = loops.get(id);
    if (!l) loops.set(id, (l = []));
    const P = v => [A.lo[0] + A.u16[v * 14] / A.k, A.lo[1] + A.u16[v * 14 + 1] / A.k, A.lo[2] + A.u16[v * 14 + 2] / A.k];
    l.push(P(e), P(f));
  },
  // triangles of the body that are still there
  trim(h, d, gone) {
    // into memory that is kept from one cut to the next: the card takes its own copy
    const M = this.mem,
      mk = (ix, k, was) => {
        const at = 'K' + ix.BYTES_PER_ELEMENT;
        let o = M[at];
        if (!o || o.length < max(3, k)) o = M[at] = new ix.constructor(max(3, k, M.P.length * 3));
        return [o, carveKept(ix, k, gone, o, was)];
      };
    const [a, k] = mk(d.ix, d.k, h.was[0]);
    if (!h.cut) {
      h.cutB = gl.createBuffer();
      h.cut = h.dress(h.mesh.mkvao(null, null, 0));
      gl.bindVertexArray(h.cut);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, h.cutB);
      if (d.k2) {
        h.cutB2 = gl.createBuffer();
        h.cut2 = h.dress(h.mesh.mkvao(null, null, 1));
        gl.bindVertexArray(h.cut2);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, h.cutB2);
      }
    }
    gl.bindVertexArray(h.cut);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, h.cutB);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, a, gl.DYNAMIC_DRAW, 0, max(3, k));
    h.k = max(3, k);
    if (d.k2) {
      const [b, k2] = mk(d.ix2, d.k2, h.was[1]);
      gl.bindVertexArray(h.cut2);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, h.cutB2);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, b, gl.DYNAMIC_DRAW, 0, max(3, k2));
      h.k2 = max(3, k2);
    }
    gl.bindVertexArray(null);
  },
  // the face of a cut: rings from the skin in to the bone, following the outline that was cut
  face(B, pts, at, n, bone, o, sgn) {
    if (pts.length < 8) return;
    const F = FACE[o.inside.is] || FACE.meat,
      I0 = INSIDE[o.inside.is] || INSIDE.meat,
      I = { ...I0, ...o.inside },
      Mt = MATTER[o.matter] || MATTER.skin,
      c = [0, 0, 0];
    let wl = 0;
    for (let i = 0; i < pts.length; i += 2) {
      const l = vdist(pts[i], pts[i + 1]) + 1e-6;
      for (let k = 0; k < 3; k++) c[k] += ((pts[i][k] + pts[i + 1][k]) / 2) * l;
      wl += l;
    }
    for (let k = 0; k < 3; k++) c[k] /= wl;
    const U = vnorm(abs(n[1]) < 0.9 ? vcross([0, 1, 0], n) : vcross([1, 0, 0], n)),
      V_ = vcross(n, U);
    // straps, ribbons and cloth have no inside worth showing: only something with a body gets a face
    let xx = 0,
      yy = 0,
      xy = 0;
    for (const p of pts) {
      const qx = p[0] - c[0],
        qy = p[1] - c[1],
        qz = p[2] - c[2],
        x = qx * U[0] + qy * U[1] + qz * U[2],
        y = qx * V_[0] + qy * V_[1] + qz * V_[2];
      xx += x * x;
      yy += y * y;
      xy += x * y;
    }
    const tr = xx + yy,
      dt = Math.sqrt(max(0, tr * tr * 0.25 - (xx * yy - xy * xy)));
    if (tr * 0.5 - dt < (tr * 0.5 + dt) * 0.06) return;
    const
      M = F.spikes ? 30 : 24,
      Rr = new Float32Array(M),
      Hh = new Float32Array(M),
      Cn = new Float32Array(M);
    for (const p of pts) {
      const qx = p[0] - c[0],
        qy = p[1] - c[1],
        qz = p[2] - c[2],
        x = qx * U[0] + qy * U[1] + qz * U[2],
        y = qx * V_[0] + qy * V_[1] + qz * V_[2],
        r = hypot(x, y),
        a = ((atan2(y, x) / TAU) * M + M) % M,
        m = floor(a) % M;
      for (let j = m, e = 0; e < 2; e++, j = (m + 1) % M)
        if (r > Rr[j]) {
          Rr[j] = r;
          Hh[j] = qx * n[0] + qy * n[1] + qz * n[2];
          Cn[j] = 1;
        }
    }
    let have = 0;
    for (let i = 0; i < M; i++) have += Cn[i];
    if (have < M * 0.4) return;
    for (let i = 0; i < M; i++)
      if (!Cn[i]) {
        let a = 1,
          b = 1;
        while (!Cn[(i - a + M) % M]) a++;
        while (!Cn[(i + b) % M]) b++;
        const u = a / (a + b);
        Rr[i] = lerp(Rr[(i - a + M) % M], Rr[(i + b) % M], u);
        Hh[i] = lerp(Hh[(i - a + M) % M], Hh[(i + b) % M], u);
      }
    let mean = 0;
    for (let i = 0; i < M; i++) mean += Rr[i] / M;
    if (mean < 0.005) return;
    const sd = o.seed * 77 + sgn * 13,
      rn = (a, b) => {
        const s = sin((a + 1.3) * 127.1 + (b + 2.7) * 311.7 + sd) * 43758.5453;
        return s - floor(s);
      },
      T = min(0.35, Mt.T / mean),
      fat = min(0.3, (I.fat[3] === undefined ? I0.fat[3] : I.fat[3]) / mean),
      L = l => max(0, LAYERS.indexOf(l)),
      metal = Mt.metal || 0,
      // share of the radius, colour, roughness, layer, metal, how far it stands out (in jags), glow
      rings = F.open
        ? [
            [1.0, Mt.c, Mt.rough, L(Mt.tex), metal, 0.2, 0],
            [1 - T * 1.2 - 0.03, Mt.c, Mt.rough, L(Mt.tex), metal, 0.1, 0],
            [0.96 - T * 1.2 - 0.03, [0.012, 0.011, 0.01], 0.9, L('IRON'), 0, -9, 0],
            [0.8, [0.003, 0.003, 0.003], 0.95, L('IRON'), 0, -30, 0],
          ]
        : [
            [1.0, Mt.c, Mt.rough, L(Mt.tex), metal, 0.5, 0],
            [1 - T - 0.015, Mt.c, Mt.rough, L(Mt.tex), metal, 0.1, 0],
            [0.985 - T - 0.015, I.fat, I.rough, L(I.tex), 0, -0.2, 0],
            [1 - T - fat, I.fat, I.rough, L(I.tex), 0, 0.3, 0],
            [0.98 - T - fat, I.flesh, I.rough, L(I.tex), 0, 0.2, 0],
            [0.6, I.flesh, I.rough * 0.8, L(I.tex), 0, 1, 0.05],
            [0.36, vlerp(I.flesh, I.deep, 0.4), I.rough * 0.8, L(I.tex), 0, 0.4, 0.2],
          ];
    const g = I.glow && max(...I.glow) > 0.2 ? 1 : 0,
      v0 = B.n,
      i0 = B.ni,
      K = rings.length,
      jag = F.jag * (0.7 + 0.6 * rn(3, 3)) * (F.spikes ? min(1.6, mean / 0.04) : min(1.4, mean / 0.035));
    for (let j = 0; j < K; j++) {
      const q = rings[j],
        f = max(0.02, q[0]);
      for (let i = 0; i < M; i++) {
        const a = (i / M) * TAU,
          big = rn(floor(i / 3), j >> 1) - 0.5,
          fine = rn(i, j + 11) - 0.5,
          r = Rr[i] * f * (1 + (j > 1 && j < K - 1 ? fine * 0.07 : 0)),
          tooth = F.spikes ? pow(rn(i >> 1, floor(j / 2) + 40), 2.2) * (i & 1 ? 1 : 0.35) : 0,
          out = Hh[i] * f + jag * (F.spikes ? tooth * (j ? 1 : 0) : q[5] * (0.55 + big + fine * 0.6)) - (1 - f) * F.sink * (F.open ? 1 : 1) - (F.open && j > 1 ? F.sink * (j - 1) * 0.5 : 0),
          ca = cos(a) * r,
          sa = sin(a) * r;
        B.put(
          [c[0] + U[0] * ca + V_[0] * sa + n[0] * out, c[1] + U[1] * ca + V_[1] * sa + n[1] * out, c[2] + U[2] * ca + V_[2] * sa + n[2] * out],
          n,
          vmul(q[1], 0.75 + 0.5 * rn(i, j + 5)),
          q[2],
          F.open && j > 1 ? 0.1 : 0.55 + 0.45 * f,
          q[4],
          g * q[6],
          j > 1 ? I.sss : 0,
          q[3],
          j < 2 ? Mt.s : I.s,
          bone,
        );
      }
      if (j)
        for (let i = 0; i < M; i++) {
          const a = v0 + (j - 1) * M + i,
            b = v0 + (j - 1) * M + ((i + 1) % M),
            e = v0 + j * M + i,
            h = v0 + j * M + ((i + 1) % M);
          B.tri(a, b, h);
          B.tri(a, h, e);
        }
    }
    // the middle
    const q = rings[K - 1],
      mid = B.put(vmad(c, n, F.open ? -F.sink * (K - 1) * 0.5 : -F.sink + jag * 0.2), n, q[1], q[2], 0.5, 0, g, I.sss, q[3], I.s, bone);
    for (let i = 0; i < M; i++) B.tri(v0 + (K - 1) * M + i, v0 + (K - 1) * M + ((i + 1) % M), mid);
    B.smooth(v0, i0);
    if (F.bone && mean > 0.014) this.stub(B, vadd(c, vadd(vmul(U, (rn(1, 9) - 0.5) * 0.16 * mean), vmul(V_, (rn(2, 9) - 0.5) * 0.16 * mean))), n, U, V_, clamp(mean * F.bone, 0.006, 0.034), sgn, bone, rn);
  },
  // a snapped bone standing out of it
  stub(B, c, n, U, V_, r, sgn, bone, rn) {
    const M = 11,
      v0 = B.n,
      i0 = B.ni,
      out = r * (0.7 + 1.5 * rn(5, 5)) * (sgn > 0 ? 1 : 0.6),
      L = LAYERS.indexOf('MARROW'),
      Lb = LAYERS.indexOf('BONE'),
      lv = [
        [1.12, -0.012, [0.55, 0.4, 0.3], 0.35, Lb],
        [1.0, out * 0.4, [0.74, 0.64, 0.48], 0.45, Lb],
        [0.96, out, [0.78, 0.68, 0.52], 0.5, Lb],
        [0.7, out * 0.93, [0.62, 0.42, 0.32], 0.5, L],
        [0.62, out * 0.35, [0.3, 0.035, 0.028], 0.25, L],
      ];
    for (let j = 0; j < lv.length; j++) {
      const q = lv[j];
      for (let i = 0; i < M; i++) {
        const a = (i / M) * TAU,
          k = r * q[0] * (1 + 0.14 * (rn(i, 21) - 0.5)),
          h = q[1] + (j > 1 && j < 4 ? out * 0.75 * (rn(i, 31) - 0.35) : 0);
        B.put([c[0] + (U[0] * cos(a) + V_[0] * sin(a)) * k + n[0] * h, c[1] + (U[1] * cos(a) + V_[1] * sin(a)) * k + n[1] * h, c[2] + (U[2] * cos(a) + V_[2] * sin(a)) * k + n[2] * h], n, q[2], q[3], j > 3 ? 0.35 : 0.9, 0, 0, 0.3, q[4], 9, bone);
      }
      if (j)
        for (let i = 0; i < M; i++) {
          const a = v0 + (j - 1) * M + i,
            b = v0 + (j - 1) * M + ((i + 1) % M),
            e = v0 + j * M + i,
            h = v0 + j * M + ((i + 1) % M);
          B.tri(a, b, h);
          B.tri(a, h, e);
        }
    }
    const m = B.put(vmad(c, n, out * 0.3), n, [0.22, 0.02, 0.018], 0.25, 0.3, 0, 0, 0.3, L, 9, bone);
    for (let i = 0; i < M; i++) B.tri(v0 + 4 * M + i, v0 + 4 * M + ((i + 1) % M), m);
    B.smooth(v0, i0);
  },
};
