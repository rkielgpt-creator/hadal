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
    this.nm = 0;
    this.lo = lo;
    this.k = 65535 / ext;
    this.tex = null; // where the body's painted picture lies on it (attribute 12), if it has one
    this.ds = null; // what has been done to the body: 8 bytes a vertex, as Hide keeps them
    this.parts = []; // runs of triangles that show the face of a cut, each with its picture (section.js)
    this.ends = false; // it has lips, threads or faces on it: attribute 13 says where
  }
  static make() {
    const b = new Uint8Array(CARVE_MAX * 28);
    return {
      b,
      u16: new Uint16Array(b.buffer),
      i16: new Int16Array(b.buffer),
      u32: new Uint32Array(b.buffer),
      ix: new Uint32Array(CARVE_MAX * 6),
      from: new Int32Array(CARVE_MAX), // the vertex of the body it is a copy of; -1: new; -2 and less: it lies between two, see `mi`
      sc: new Uint16Array(CARVE_MAX * 4), // attribute 13: which part of a cut it is
      uv: new Int16Array(CARVE_MAX * 2),
      mi: new Int32Array(CARVE_MAX), // pairs of old vertices
      mt: new Float32Array(CARVE_MAX >> 1),
    };
  }
  copy(src, i) {
    if (this.n >= CARVE_MAX) return 0;
    const S = CarveMesh.w32(src),
      n = this.n,
      a = n * 7,
      s = i * 7,
      U = this.u32;
    for (let c = 0; c < 7; c++) U[a + c] = S[s + c];
    this.from[n] = -1;
    this.sc.fill(0, n * 4, n * 4 + 4);
    if (this.tex) {
      this.uv[n * 2] = this.tex[i * 2];
      this.uv[n * 2 + 1] = this.tex[i * 2 + 1];
    }
    return this.n++;
  }
  // a new vertex on the edge between two old ones
  mid(src, i, j, t) {
    const near = t < 0.5 ? i : j,
      v = this.copy(src, near),
      a = v * 14,
      S = CarveMesh.w16(src),
      p = i * 14,
      q = j * 14,
      T = this.tex;
    for (let c = 0; c < 3; c++) this.u16[a + c] = S[p + c] + (S[q + c] - S[p + c]) * t;
    for (let c = 12; c < 20; c++) this.b[v * 28 + c] = src[i * 28 + c] + (src[j * 28 + c] - src[i * 28 + c]) * t;
    if (T) for (let c = 0; c < 2; c++) this.uv[v * 2 + c] = T[i * 2 + c] + (T[j * 2 + c] - T[i * 2 + c]) * t;
    if (this.nm < this.mt.length) {
      const m = this.nm++;
      this.from[v] = -2 - m;
      this.mi[m * 2] = i;
      this.mi[m * 2 + 1] = j;
      this.mt[m] = t;
    }
    return v;
  }
  // another vertex with the looks and the bones of v, somewhere else and facing elsewhere. It is where it is: what was pushed in or out is reckoned in
  twin(v, p, nr) {
    if (this.n >= CARVE_MAX) return 0;
    const n = this.n++,
      U = this.u32;
    for (let c = 0; c < 7; c++) U[n * 7 + c] = U[v * 7 + c];
    this.from[n] = -1;
    this.sc.fill(0, n * 4, n * 4 + 4);
    this.uv[n * 2] = this.uv[v * 2];
    this.uv[n * 2 + 1] = this.uv[v * 2 + 1];
    for (let c = 0; c < 3; c++) this.u16[n * 14 + c] = clamp((p[c] - this.lo[c]) * this.k, 0, 65535);
    this.turn(n, nr[0], nr[1], nr[2]);
    return n;
  }
  turn(v, x, y, z) {
    const s = abs(x) + abs(y) + abs(z) || 1;
    x /= s;
    y /= s;
    if (z < 0) {
      const X = (1 - abs(y)) * (x < 0 ? -1 : 1);
      y = (1 - abs(x)) * (y < 0 ? -1 : 1);
      x = X;
    }
    this.i16[v * 14 + 4] = x * 32767;
    this.i16[v * 14 + 5] = y * 32767;
  }
  tint(v, col, layer, scale, rough, metal) {
    const B = this.b,
      b = v * 28;
    B[b + 6] = clamp(round(scale * 16), 1, 255);
    B[b + 7] = (B[b + 7] & 192) | layer;
    for (let c = 0; c < 3; c++) B[b + 12 + c] = 255 * Math.sqrt(sat(col[c]));
    B[b + 15] = 255 * sat(rough);
    B[b + 17] = 255 * sat(metal);
    B[b + 18] = 0;
  }
  // where a vertex is once blows have pushed the skin in or out: into O at o
  where(v, O, o) {
    const e = 1 / this.k,
      a = v * 14,
      f = this.from[v],
      D = this.ds;
    let w = 0;
    if (D && f !== -1) {
      if (f >= 0) w = D[f * 8];
      else {
        const m = -2 - f,
          i = D[this.mi[m * 2] * 8];
        w = i + (D[this.mi[m * 2 + 1] * 8] - i) * this.mt[m];
      }
      w *= 0.16 / 127;
    }
    let x = 0,
      y = 0,
      z = 0;
    if (w) {
      x = this.i16[a + 4] / 32767;
      y = this.i16[a + 5] / 32767;
      z = 1 - abs(x) - abs(y);
      const t = max(-z, 0);
      x += x >= 0 ? -t : t;
      y += y >= 0 ? -t : t;
      const l = w / Math.sqrt(x * x + y * y + z * z);
      x *= l;
      y *= l;
      z *= l;
    }
    O[o] = this.lo[0] + this.u16[a] * e + x;
    O[o + 1] = this.lo[1] + this.u16[a + 1] * e + y;
    O[o + 2] = this.lo[2] + this.u16[a + 2] * e + z;
  }
  // what had been done to the body lies on what was cut from it. wet: fresh blood along the cut. The new faces have none of it: theirs is painted on them
  damage(out, wet) {
    const D = this.ds,
      U = out,
      S = new Int8Array(out.buffer, out.byteOffset);
    for (let v = 0, d = 0; v < this.n; v++, d += 8) {
      const f = this.from[v];
      if (f === -1 || !D) {
        for (let k = 0; k < 8; k++) U[d + k] = 0;
      } else if (f >= 0) for (let k = 0; k < 8; k++) S[d + k] = D[f * 8 + k];
      else {
        const m = -2 - f,
          i = this.mi[m * 2] * 8,
          j = this.mi[m * 2 + 1] * 8,
          t = this.mt[m];
        for (let k = 0; k < 4; k++) S[d + k] = D[i + k] + (D[j + k] - D[i + k]) * t;
        for (let k = 4; k < 8; k++) U[d + k] = (D[i + k] & 255) + ((D[j + k] & 255) - (D[i + k] & 255)) * t;
        U[d + 4] = max(U[d + 4], wet);
      }
    }
  }
  put(p, n, col, rough, ao, metal, em, sss, layer, scale, bone) {
    if (this.n >= CARVE_MAX) return 0;
    this.from[this.n] = -1;
    this.sc.fill(0, this.n * 4, this.n * 4 + 4);
    this.uv[this.n * 2] = this.uv[this.n * 2 + 1] = 0;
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
    const parts = this.parts,
      more = [];
    if (this.tex) {
      const b = gl.createBuffer();
      more.push(b);
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, this.uv.subarray(0, this.n * 2), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(12);
      gl.vertexAttribPointer(12, 2, gl.SHORT, true, 4, 0);
    }
    if (parts.length || this.ends) {
      const b = gl.createBuffer();
      more.push(b);
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, this.sc.subarray(0, this.n * 4), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(13);
      gl.vertexAttribPointer(13, 4, gl.UNSIGNED_SHORT, true, 8, 0);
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
      parts,
      more: [], // other meshes that move with it (a weapon in the hand that was cut off)
      draw() {
        this.own();
        const M = this.more,
          p = Program.cur;
        if (!M.length || !p || !p.u || !p.u.uBox) return;
        for (const m of M) {
          R.mesh(p, m);
          if (p.u.uPicOn) m.pic ? p.set('uPic', m.pic).set('uPicOn', 1) : p.set('uPicOn', 0);
          m.own();
        }
      },
      own() {
        gl.bindVertexArray(vao);
        const P = this.parts,
          p = Program.cur;
        // a shadow does without the faces of the cuts (they come after the skin, which is drawn from both sides)
        if (P.length && P[0].from > 0 && p && p.name[0] === 'd') {
          Mesh.tris += P[0].from / 3;
          gl.drawElements(gl.TRIANGLES, P[0].from, this.itype, 0);
          return;
        }
        Mesh.tris += this.k / 3;
        // a face shows its own picture; one picture, or a pass that has no use for any, is one call
        if (P.length < 2 || !p || !p.u || !p.u.uSec) {
          Section.wear(P.length ? P[0].map : null);
          gl.drawElements(gl.TRIANGLES, this.k, this.itype, 0);
          return;
        }
        let at = 0;
        const size = big ? 4 : 2;
        for (let i = 0; i < P.length; i++) {
          const to = i === P.length - 1 ? this.k : P[i].to;
          Section.wear(P[i].map);
          if (to > at) gl.drawElements(gl.TRIANGLES, to - at, this.itype, at * size);
          at = to;
        }
      },
      free() {
        gl.deleteVertexArray(vao);
        for (const b of [vb, ib, db, ...more]) if (b) gl.deleteBuffer(b);
        for (const q of parts) Section.drop(q.map);
        for (const m of this.more) m.free();
        this.parts = this.more = [];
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
  // o: {c, n: the cut in bind space (n towards the piece), inside, matter, seed, bone: whose bone the piece's face hangs on, sbone: the stump's, if another}
  // Returns the piece, a CarveMesh. Changes the hide: its triangles, its stump.
  // All of it at once: tests and tools
  split(h, side, o) {
    const g = this.steps(h, side, o);
    for (;;) {
      const r = g.next();
      if (r.done) return r.value.fit(), r.value;
    }
  },
  // In steps: until B.fit() has been called the body stands there whole, and what it is given then has all been made ready.
  // dry: only to have done it; the hide is left as it is, and nothing comes of it
  turn: 0,
  *steps(h, side, o, dry = false) {
    if (!dry) this.turn++; // (a rehearsal under way sees by this that its papers have been taken, and stops)
    const turn = this.turn;
    const an = h.an,
      d = an.d,
      src = an.u8,
      n = d.n,
      gone = h.gone || (dry ? new Uint8Array(n) : (h.gone = new Uint8Array(n))),
      was = (!dry && h.was) || [new Uint8Array(an.tr.length >> 1), an.tr2 ? new Uint8Array(an.tr2.length >> 1) : null],
      A = new CarveMesh(d.lo, d.ext), // what stays by the cut
      B = new CarveMesh(d.lo, d.ext), // what goes
      ix = d.ix,
      cut = o.n ? Section.open() : null,
      M = this.room(n, d.k);
    A.tex = B.tex = d.uv || null;
    A.ds = B.ds = h.ds || null;
    M.to.fill(-1, 0, n);
    M.N[0] = M.N[1] = 0;
    const ns = carveRuns(an.tr, o.hit, d.k, was[0], M.S);
    if (an.tr2) carveRuns(an.tr2, o.hit, d.k2, was[1], M.S2);
    for (let r = 0; r < ns; r += 2) carveSort(ix, M.S[r + 1], side, gone, M.P, M.C, M.N, M.S[r]);
    yield;
    if (this.turn !== turn) return this.quit(A, B);
    B.n = carveCopy(ix, M.P, M.N[0], M.to, CarveMesh.w32(src), B.u32, B.ix, B.from, CARVE_MAX);
    B.ni = M.N[0] * 3;
    B.sc.fill(0, 0, B.n * 4);
    if (d.uv)
      for (let v = 0; v < B.n; v++) {
        B.uv[v * 2] = d.uv[B.from[v] * 2];
        B.uv[v * 2 + 1] = d.uv[B.from[v] * 2 + 1];
      }
    yield;
    if (this.turn !== turn) return this.quit(A, B);
    for (let i = 0; i < M.N[1]; i++) this.cross(ix, M.C[i], src, side, A, B, M.to, cut);
    if (dry) {
      yield;
      const g = this.turn === turn && Section.close(cut, h, A, B, o);
      while (this.turn === turn && !g.next().done) yield;
      if (this.turn === turn) yield o.with && o.with(B);
      if (this.turn === turn) {
        // what follows on it: the damage it carries, its buffers, what is left of the body
        const dm = (this.dm = this.dm || new Uint8Array(CARVE_MAX * 8));
        B.damage(dm, 60);
        yield;
        B.mesh(d.ext, dm).free();
        B.parts = [];
        if (this.turn === turn) yield this.left(ix, d.k, gone, was[0]);
      }
      return this.quit(A, B);
    }
    yield;
    h.was = was;
    carveGone(side, gone, n, o.hit);
    const old = [];
    // stumps left by earlier cuts go with it if they hang on what went
    for (let i = (h.extra || []).length - 1; i >= 0; i--) {
      const x = h.extra[i];
      if (o.takes && o.takes(x)) {
        const at = B.n,
          i0 = B.ni,
          room = min(x.n, CARVE_MAX - at);
        for (let v = 0; v < room; v++) {
          B.copy(x.src, v);
          for (let k = 0; k < 4; k++) B.sc[(at + v) * 4 + k] = x.sc[v * 4 + k];
          for (let k = 0; k < 2; k++) B.uv[(at + v) * 2 + k] = x.uv[v * 2 + k];
        }
        if (room === x.n) for (let q = 0; q < x.ix.length; q += 3) B.tri(x.ix[q] + at, x.ix[q + 1] + at, x.ix[q + 2] + at);
        for (const q of x.parts || x.mesh.parts) B.parts.push({ from: i0 + q.from, to: i0 + q.to, map: Section.hold(q.map) });
        old.push(x);
      }
    }
    if (cut) {
      yield;
      o.plan = yield* Section.close(cut, h, A, B, o);
    }
    let stump = null;
    if (A.ni) {
      yield;
      const dm = (this.dm = this.dm || new Uint8Array(CARVE_MAX * 8));
      A.damage(dm, 0);
      yield;
      const m = A.mesh(d.ext, dm);
      stump = { mesh: m, n: A.n, src: A.b.slice(0, A.n * 28), sc: A.sc.slice(0, A.n * 4), uv: A.uv.slice(0, A.n * 2), ix: A.ix.slice(0, A.ni), bone: o.sbone === undefined ? o.bone : o.sbone, c: o.c, nn: o.n, wet: 1 };
    }
    A.done();
    B.fit = () => {
      let open_ = false;
      for (const x of old) {
        if (x.mesh) x.mesh.free();
        else open_ = true;
        h.extra.splice(h.extra.indexOf(x), 1);
      }
      if (open_) Gash.pack(h);
      this.trim(h, d, gone);
      if (stump) (h.extra = h.extra || []).push(stump);
    };
    return B;
  },
  // nothing comes of these two: their memory goes back
  quit(...l) {
    for (const M of l) {
      for (const q of M.parts) Section.drop(q.map);
      M.done();
    }
    return null;
  },
  // how far beyond the cut each vertex of a limb lies; everything that is not of the limb stays (below 0). set: the bones that go, c, nn: the plane, ax: the way
  // the limb runs. Near a joint skin hangs on both bones, and going by that alone the cut would wander off along the border between them. So what lies beyond
  // the plane and hangs together with the limb goes too, as far out as the limb is thick
  // Returns how thick it took the limb to be, squared; r2: go by that, and do not look. tear: how torn it is, 0 to 1
  limb(...a) {
    const g = this.limbing(...a);
    for (;;) {
      const r = g.next();
      if (r.done) return r.value;
    }
  },
  // stop: says after the pause that somebody else has the tools now
  *limbing(h, set, c, nn, ax, sd, out, r2 = 0, tear = 0, stop = null) {
    const an = h.an,
      n = an.n,
      P = an.pos,
      u8 = an.u8,
      Q = this.room(n, an.d.k).Q,
      H = new Uint16Array(64), // how thick the limb is where it is cut
      isl = an.islands(),
      rag = Section.rags(h),
      rg = 0.6 + 1.9 * tear, // how far the edge strays
      // only the stretches of the skin that these bones move at all are asked: everything else stays, or hangs together with them and is come to from there
      RG = this.rg && this.rg.length >= an.vb.length / 4 + 2 ? this.rg : (this.rg = new Uint32Array(an.vb.length / 4 + 2)),
      nr = limbRuns(an.vb, set, n, RG);
    let cnt = 0;
    out.fill(-1, 0, n);
    for (let e = 0; e < nr; e += 2)
      for (let i = RG[e], p = i * 3, o = 20 + i * 28; i < RG[e + 1]; i++, p += 3, o += 28) {
        if ((set[u8[o]] ? u8[o + 4] : 0) + (set[u8[o + 1]] ? u8[o + 5] : 0) + (set[u8[o + 2]] ? u8[o + 6] : 0) + (set[u8[o + 3]] ? u8[o + 7] : 0) < 127) continue;
        const x = P[p] - c[0],
          y = P[p + 1] - c[1],
          z = P[p + 2] - c[2],
          d = x * nn[0] + y * nn[1] + z * nn[2];
        // the edge is not ruled with a ruler
        out[i] = d > 0.06 || d < -0.06 ? d : d + ragged(P[p], P[p + 1], P[p + 2], sd) * rg;
        if (d < 0.02 && d > -0.02) {
          const a = x * ax[0] + y * ax[1] + z * ax[2],
            r = Math.sqrt(max(0, x * x + y * y + z * z - a * a));
          H[min(63, (r * 200) | 0)]++;
          cnt++;
        }
      }
    let share = 0.8;
    if (cnt < 24 && !r2) {
      // cut below its joint (a head is cut at the neck): nothing there is wholly its own yet, so go by all there is, and leave the shoulders out of it
      share = 0.4;
      H.fill(0);
      cnt = 0;
      for (let i = 0, p = 0; i < n; i++, p += 3) {
        const x = P[p] - c[0],
          y = P[p + 1] - c[1],
          z = P[p + 2] - c[2],
          d = x * nn[0] + y * nn[1] + z * nn[2];
        if (d > 0.02 || d < -0.02) continue;
        const a = x * ax[0] + y * ax[1] + z * ax[2],
          r = Math.sqrt(max(0, x * x + y * y + z * z - a * a));
        if (r > 0.315) continue;
        H[(r * 200) | 0]++;
        cnt++;
      }
    }
    let R2 = r2;
    yield;
    if (stop && stop()) return 0;
    if (an.wo && (r2 || cnt > 5)) {
      let k = 0,
        g = 0;
      for (; g < 63 && k < cnt * share; g++) k += H[g];
      R2 = r2 || ((g / 200) * 1.45 + 0.01) ** 2;
      let a = 0,
        b = 0;
      const look = v => {
        for (let j = an.wo[v]; j < an.wo[v + 1]; j++) {
          const u = an.wl[j];
          if (out[u] !== -1 || rag[isl[u]]) continue; // (what only hangs over the limb stays with what it hangs from)
          const x = P[u * 3] - c[0],
            y = P[u * 3 + 1] - c[1],
            z = P[u * 3 + 2] - c[2],
            t = x * ax[0] + y * ax[1] + z * ax[2];
          if (x * x + y * y + z * z - t * t > R2 || t > 0.3) continue;
          const d = x * nn[0] + y * nn[1] + z * nn[2];
          if (d <= 0.0005) continue;
          out[u] = d > 0.06 ? d : max(0.0004, d + ragged(P[u * 3], P[u * 3 + 1], P[u * 3 + 2], sd) * rg);
          Q[b++] = u;
        }
      };
      for (let e = 0; e < nr; e += 2) for (let v = RG[e]; v < RG[e + 1]; v++) if (out[v] > 0) look(v);
      while (a < b) look(Q[a++]);
    }
    return R2;
  },
  // Scraps of a skin that hold on to their own side by nothing but what went to the other belong to that other; or bits of net and rag would hang in the air
  tidy(h, side, mid, nn) {
    const an = h.an,
      n = an.n,
      I = an.islands(),
      N = an.ni + 1,
      { wo, wl } = an;
    if (!wo) return;
    const { to: C, Q } = this.room(n, an.d.k),
      up = new Uint32Array(N),
      dn = new Uint32Array(N),
      L = [],
      rim = []; // the points along the cut
    for (let v = 0; v < n; v++) side[v] > 0 ? up[I[v]]++ : dn[I[v]]++;
    C.fill(-1, 0, n);
    // the pieces every skin that was cut has fallen into, how big each is, and which lie against each other
    const big = new Uint32Array(N * 2);
    for (let v = 0; v < n; v++) {
      const i = I[v];
      if (C[v] >= 0 || !up[i] || !dn[i]) continue;
      const id = L.length,
        s = side[v] > 0;
      let a = 0,
        b = 1;
      C[(Q[0] = v)] = id;
      while (a < b) {
        const x = Q[a++];
        let e = false;
        for (let j = wo[x], k = wo[x + 1]; j < k; j++) {
          const u = wl[j];
          if (side[u] > 0 !== s) e = true;
          else if (C[u] < 0) C[(Q[b++] = u)] = id;
        }
        if (e) rim.push(x);
      }
      L.push({ id, s, n: b, i, v, by: null, to: null, x: 0, y: 0, z: 0, e: 0 });
      const o = i * 2 + (s ? 1 : 0);
      if (b > big[o]) big[o] = b;
    }
    const few = q => q.n < max(14, min(140, big[q.i * 2 + (q.s ? 1 : 0)] * 0.3)),
      small = L.filter(few).sort((a, b) => a.n - b.n),
      root = q => {
        while (q.to) q = q.to;
        return q;
      };
    if (!small.length) return;
    for (const q of L) q.by = new Set();
    for (const v of rim) {
      const q = L[C[v]];
      for (let j = wo[v]; j < wo[v + 1]; j++) if (C[wl[j]] !== C[v]) q.by.add(L[C[wl[j]]]);
      if (!mid) continue;
      // which way it lies from the middle of the limb
      let x = an.pos[v * 3] - mid[0],
        y = an.pos[v * 3 + 1] - mid[1],
        z = an.pos[v * 3 + 2] - mid[2];
      const d = x * nn[0] + y * nn[1] + z * nn[2],
        l = hyp((x -= nn[0] * d), (y -= nn[1] * d), (z -= nn[2] * d)) + 1e-6;
      q.x += x / l;
      q.y += y / l;
      q.z += z / l;
      q.e++;
    }
    const was = L.map(q => q.s);
    for (const w of small) {
      const q = root(w);
      if (!few(q)) continue; // it has grown together with something since
      if (w.e > 5 && hyp(w.x, w.y, w.z) < w.e * 0.4) continue; // its rim goes all round the middle: that is no scrap but the limb, cut near its end
      const by = new Set([...q.by].map(root).filter(r => r !== q && r.s !== q.s));
      if (!by.size) continue;
      // it goes over, and is one with all it lies against
      q.s = !q.s;
      for (const r of by) {
        r.to = q;
        q.n += r.n;
        for (const x of r.by) q.by.add(x);
      }
    }
    const over = L.map((q, i) => root(q).s !== was[i]);
    if (over.includes(true)) for (let v = 0; v < n; v++) if (C[v] >= 0 && over[C[v]]) side[v] = side[v] > 0 ? -max(side[v], 0.001) : max(0.001, -side[v]);
  },
  room(n, k) {
    let m = this.mem;
    if (!m || m.to.length < n || m.P.length < k / 3) {
      const t = max(k / 3, 60000);
      m = this.mem = { to: new Int32Array(max(n, 40000)), Q: new Uint32Array(max(n, 40000)), P: new Uint32Array(t), C: new Uint32Array(t), N: new Uint32Array(2), S: new Uint32Array(t / 32 + 4), S2: new Uint32Array(t / 32 + 4), K2: null, K4: null };
    }
    return m;
  },
  // a triangle across the cut: both sides get their share of it, and the cut its edge
  cross(ix, t, src, side, A, B, to, cut) {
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
    const keep = i => {
        const q = A.copy(src, i);
        A.from[q] = i;
        return q;
      },
      e = A.mid(src, a, b, u),
      f = A.mid(src, a, c, v),
      g = B.mid(src, a, b, u),
      k = B.mid(src, a, c, v);
    if (m === 1) {
      B.tri(put(a), g, k);
      const p = keep(b),
        q = keep(c);
      A.tri(e, p, q);
      A.tri(e, q, f);
    } else {
      A.tri(keep(a), e, f);
      const q = put(b),
        r = put(c);
      B.tri(g, q, r);
      B.tri(g, r, k);
    }
    if (cut) Section.add(cut, src, a, b, c, A, e, f, g, k);
  },
  seg(loops, id, A, e, f) {
    let l = loops.get(id);
    if (!l) loops.set(id, (l = []));
    const P = v => [A.lo[0] + A.u16[v * 14] / A.k, A.lo[1] + A.u16[v * 14 + 1] / A.k, A.lo[2] + A.u16[v * 14 + 2] / A.k];
    l.push(P(e), P(f));
  },
  // the triangles of the body that are still there, in memory that is kept from one cut to the next: the card takes its own copy
  left(ix, k, gone, was) {
    const M = this.mem,
      at = 'K' + ix.BYTES_PER_ELEMENT;
    let o = M[at];
    if (!o || o.length < max(3, k)) o = M[at] = new ix.constructor(max(3, k, M.P.length * 3));
    return [o, carveKept(ix, k, gone, o, was)];
  },
  trim(h, d, gone) {
    const [a, k] = this.left(d.ix, d.k, gone, h.was[0]);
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
      // the coarse version, and on a phone behind it in the same list the one for far away, that throws its shadow and is its mirror picture (R.casts)
      const o = R.q < 2 && d.k4 ? d.k2 + (d.k3 || 0) : 0,
        [b, k2] = this.left(d.ix2, d.k2, gone, h.was[1]),
        w = b.BYTES_PER_ELEMENT;
      h.k2 = max(3, k2);
      gl.bindVertexArray(h.cut2);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, h.cutB2);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, (h.k2 + (o ? d.k4 : 0)) * w, gl.DYNAMIC_DRAW);
      gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, 0, b, 0, h.k2);
      if (o) {
        // (what is known of untouched stretches is known of the coarse list: the far one, a few thousand corners, is gone through whole)
        const [e, k4] = this.left(d.ix2.subarray(o, o + d.k4), d.k4, gone, this.all_ || (this.all_ = new Uint8Array(4096).fill(1)));
        h.k4 = max(3, k4);
        gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, h.k2 * w, e, 0, h.k4);
      }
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
        r = hyp(x, y),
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
