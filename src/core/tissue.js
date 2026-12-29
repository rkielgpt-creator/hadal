// ───────────────────────── tissue: what a blow leaves standing out of a body ─────────────────────────
// The wound itself is a picture let into the skin (gore_glsl.js). This is the part of it that is really there, and changes the outline: flaps of hide
// that hang by one edge and swing, strands across the gape that stretch and part, splinters, petals of torn plate, shards, lumps knocked out and flung,
// and what comes out of a belly. Blow.close() calls Tissue.wound(w, blow); everything is grown from the wound's own seed, so the same wound always
// grows the same things, and it is tied to the skin through the bones that carry the skin there, so it rides the body however it moves.
// The script moves only a few knots of each piece. The pieces themselves are fine nets of vertices written once, when they are made, and laid smoothly
// through the knots by the vertex shader (tissue_glsl.js); they are drawn with the body's own lighting. What grows, and when, is tissue_grow.js.
const TIS_BIN = 20;
const TIS_FAR = [64, 144, 400], // from how far off it only rides along, and from how far it swings in fewer steps, by the Detail setting: square metres
  TIS_MID = [4, 9, 20];
const TIS_GRID = 11, // the skin round a wound is kept as heights on a grid this many wide
  TIS_MU = 16, // and closer over its mouth: at so many places along it, so many across from lip to lip
  TIS_MV = 9,
  TIS_VW = 16; // words a vertex. In bytes: 0 the place on its piece ×4 floats, 16 facing ×4 bytes, 20 texture place ×2 floats, 28 colour + rough, 32 ao metal glow sss,
// 36 coat fuzz through layer, 40 how it is laid out, what it is, and its row in the picture of knots (two bytes), 44 its place for the fragment shader ×4 floats,
// 60 its place in the picture painted on the body ×2 shorts
// the same numbers for the same wound, and none taken from the game's own dice
const tisRand = s => {
  let a = (s * 4294967296) >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
// drops that fall and lumps that roll while the game goes on have dice of their own
const tisDie = tisRand(0.37),
  tisAny = (a, b) => a + tisDie() * (b - a);
// ───── what a surface is made of, as the bytes the shader wants. c is the colour as light sees it; the buffer keeps its root, as every mesh does
const tisByte = x => (x <= 0 ? 0 : x >= 1 ? 255 : (x * 255 + 0.5) | 0);
function tisPaint(c, o = {}) {
  const r = o.rough === undefined ? 0.5 : o.rough,
    layer = max(0, LAYERS.indexOf(o.tex || 'FLESH'));
  return {
    r: tisByte(Math.sqrt(max(0, c[0]))),
    g: tisByte(Math.sqrt(max(0, c[1]))),
    b: tisByte(Math.sqrt(max(0, c[2]))),
    rough: tisByte(r),
    ao: tisByte(o.ao === undefined ? 1 : o.ao),
    metal: tisByte(o.metal || 0),
    em: tisByte(o.em || 0),
    sss: tisByte(o.sss || 0),
    coat: tisByte(o.coat || 0),
    fuzz: tisByte((o.fuzz || 0) / 3),
    thr: tisByte(o.thr || 0),
    layer,
    s: o.s || 8,
    cut: o.cut === undefined ? 0 : o.cut, // 1: the layer is a net, and its holes are cut out as they are on the body
  };
}
// two of them mixed: t of the way from a to b
function tisMix(a, b, t) {
  const o = {};
  for (const k in a) o[k] = k === 'layer' || k === 's' || k === 'cut' || k === 'ax' ? (t < 0.5 ? a[k] : b[k]) : a[k] + (b[k] - a[k]) * t;
  return o;
}
// a paint with what has run over it: k of the way to the fluid W
function tisWetP(P, W, k) {
  if (k <= 0) return P;
  const o = tisMix(P, W, min(1, k));
  o.layer = P.layer;
  o.s = P.s;
  o.cut = P.cut;
  o.metal = P.metal * (1 - min(1, k));
  o.coat = max(P.coat, 255 * min(1, k));
  return o;
}
// ───── where something stiff is worked out before it is written to the buffer: its vertices in its own space, what each is made of, and its triangles
class TisShape {
  constructor(nv, ni) {
    this.t = new Uint32Array(nv * 5); // for each vertex the five words of its paint: texture place, then three of bytes
    this.tf = new Float32Array(this.t.buffer);
    this.tb = new Uint8Array(this.t.buffer);
    this.ix = new Uint16Array(ni);
    this.lp = new Float32Array(nv * 3);
    this.ln = new Float32Array(nv * 3);
    this.ck = new Uint8Array(nv); // is its layer a net
    this.vt = new Float32Array(nv * 4); // for the fragment shader: across and along it in metres, which face (1 outside, -1 raw), how far from its broken edge
    this.cap = nv;
    this.icap = ni;
    this.nv = this.ni = 0;
  }
  clear() {
    this.nv = this.ni = 0;
  }
  // a vertex at x y z, at texture place u,v (metres), painted with P, k times as bright; a b sd e: vt
  put(x, y, z, u, v, P, k = 1, a = u, b = v, sd = 1, e = 1) {
    if (this.nv >= this.cap) return this.cap - 1;
    const i = this.nv++,
      o = i * 20,
      B = this.tb,
      q = k === 1 ? 1 : Math.sqrt(k);
    this.tf[i * 5] = u * P.s;
    this.tf[i * 5 + 1] = v * P.s;
    B[o + 8] = min(255, P.r * q);
    B[o + 9] = min(255, P.g * q);
    B[o + 10] = min(255, P.b * q);
    B[o + 11] = P.rough;
    B[o + 12] = P.ao;
    B[o + 13] = P.metal;
    B[o + 14] = P.em;
    B[o + 15] = P.sss;
    B[o + 16] = P.coat;
    B[o + 17] = P.fuzz;
    B[o + 18] = P.thr;
    B[o + 19] = P.layer;
    this.ck[i] = P.cut || 0;
    this.vt[i * 4] = a;
    this.vt[i * 4 + 1] = b;
    this.vt[i * 4 + 2] = sd;
    this.vt[i * 4 + 3] = e;
    this.lp[i * 3] = x;
    this.lp[i * 3 + 1] = y;
    this.lp[i * 3 + 2] = z;
    return i;
  }
  // what vertex v was painted with, as TisBuf.put wants it
  paint(v) {
    const T = TisShape.tp,
      B = this.tb,
      q = v * 20;
    T.r = B[q + 8];
    T.g = B[q + 9];
    T.b = B[q + 10];
    T.rough = B[q + 11];
    T.ao = B[q + 12];
    T.metal = B[q + 13];
    T.em = B[q + 14];
    T.sss = B[q + 15];
    T.coat = B[q + 16];
    T.fuzz = B[q + 17];
    T.thr = B[q + 18];
    T.layer = B[q + 19];
    T.cut = this.ck[v];
    return T;
  }
  tri(a, b, c) {
    if (this.ni > this.icap - 3) return;
    this.ix[this.ni++] = a;
    this.ix[this.ni++] = b;
    this.ix[this.ni++] = c;
  }
  quad(a, b, c, d) {
    this.tri(a, b, c);
    this.tri(a, c, d);
  }
  // which way the vertices face, from the triangles
  normals() {
    const P = this.lp,
      N = this.ln;
    N.fill(0, 0, this.nv * 3);
    for (let i = 0; i < this.ni; i += 3) {
      const a = this.ix[i] * 3,
        b = this.ix[i + 1] * 3,
        c = this.ix[i + 2] * 3,
        ux = P[b] - P[a],
        uy = P[b + 1] - P[a + 1],
        uz = P[b + 2] - P[a + 2],
        vx = P[c] - P[a],
        vy = P[c + 1] - P[a + 1],
        vz = P[c + 2] - P[a + 2],
        nx = uy * vz - uz * vy,
        ny = uz * vx - ux * vz,
        nz = ux * vy - uy * vx;
      N[a] += nx;
      N[a + 1] += ny;
      N[a + 2] += nz;
      N[b] += nx;
      N[b + 1] += ny;
      N[b + 2] += nz;
      N[c] += nx;
      N[c + 1] += ny;
      N[c + 2] += nz;
    }
    for (let v = 0; v < this.nv * 3; v += 3) {
      const l = 1 / (Math.hypot(N[v], N[v + 1], N[v + 2]) || 1);
      N[v] *= l;
      N[v + 1] *= l;
      N[v + 2] *= l;
    }
  }
}
TisShape.tp = { s: 1 };
// ───── the skin near a wound, in the pose the body was modelled in: its triangles, and where a line dropped on to it lands
const TisSkin = {
  tri: new Uint32Array(40000),
  cs: new Uint32Array(TIS_BIN * TIS_BIN + 1), // the same triangles sorted into squares of the wound's plane, so that a line dropped on it need only look in one
  ci: new Uint32Array(60000),
  br: 1,
  bc: [0, 0, 0],
  bs: [0, 0, 0],
  bt: [0, 0, 0],
  n: 0,
  h: null,
  isl: -1,
  hit: { ok: false, t: 0, u: 0, v: 0, h: 0, p: [0, 0, 0], n: [0, 0, 0], near: 0 },
  // every triangle within r of c that faces the way the wound does
  gather(h, c, nn, r) {
    const an = h.an,
      P = an.pos,
      ix = an.d.ix,
      gone = h.gone,
      T = this.tri,
      r2 = (r + 0.07) * (r + 0.07);
    let n = 0;
    for (let b = 0; b < an.nb; b++) {
      if (an.to[b + 1] === an.to[b]) continue;
      const g = b * 4,
        dx = an.ball[g] - c[0],
        dy = an.ball[g + 1] - c[1],
        dz = an.ball[g + 2] - c[2],
        rr = an.ball[g + 3] + r;
      if (dx * dx + dy * dy + dz * dz > rr * rr) continue;
      for (let j = an.to[b], e = an.to[b + 1]; j < e && n < T.length; j++) {
        const t = an.tb[j],
          i0 = ix[t],
          i1 = ix[t + 1],
          i2 = ix[t + 2],
          a = i0 * 3,
          x = P[a] - c[0],
          y = P[a + 1] - c[1],
          z = P[a + 2] - c[2];
        if (x * x + y * y + z * z > r2) continue;
        if (gone && gone[i0] | gone[i1] | gone[i2]) continue;
        const b1 = i1 * 3,
          b2 = i2 * 3,
          ux = P[b1] - P[a],
          uy = P[b1 + 1] - P[a + 1],
          uz = P[b1 + 2] - P[a + 2],
          vx = P[b2] - P[a],
          vy = P[b2 + 1] - P[a + 1],
          vz = P[b2 + 2] - P[a + 2];
        if ((uy * vz - uz * vy) * nn[0] + (uz * vx - ux * vz) * nn[1] + (ux * vy - uy * vx) * nn[2] <= 0) continue;
        T[n++] = t;
      }
    }
    this.n = n;
    this.h = h;
    this.isl = an.isl ? an.isl[h.near(c)] : -1;
  },
  // sort what was gathered into squares of the plane through c that s and t span, out to r each way
  bin(c, s, t, r) {
    const P = this.h.an.pos,
      ix = this.h.an.d.ix,
      T = this.tri,
      n = this.n,
      G = TIS_BIN,
      cs = this.cs,
      k = G / (2 * r),
      lo = [0, 0],
      hi = [0, 0];
    vcopy(this.bc, c);
    vcopy(this.bs, s);
    vcopy(this.bt, t);
    this.br = r;
    for (let pass = 0; pass < 2; pass++) {
      if (pass) {
        // counts become starts
        let a = 0;
        for (let i = 0; i <= G * G; i++) {
          const q = cs[i];
          cs[i] = a;
          a += q;
        }
        if (a > this.ci.length) this.ci = new Uint32Array(a * 2);
      } else cs.fill(0);
      for (let j = 0; j < n; j++) {
        lo[0] = lo[1] = 1e9;
        hi[0] = hi[1] = -1e9;
        for (let q = 0; q < 3; q++) {
          const a = ix[T[j] + q] * 3,
            x = P[a] - c[0],
            y = P[a + 1] - c[1],
            z = P[a + 2] - c[2],
            u = (x * s[0] + y * s[1] + z * s[2] + r) * k,
            v = (x * t[0] + y * t[1] + z * t[2] + r) * k;
          if (u < lo[0]) lo[0] = u;
          if (u > hi[0]) hi[0] = u;
          if (v < lo[1]) lo[1] = v;
          if (v > hi[1]) hi[1] = v;
        }
        const x0 = max(0, lo[0] | 0),
          x1 = min(G - 1, hi[0] | 0),
          y0 = max(0, lo[1] | 0),
          y1 = min(G - 1, hi[1] | 0);
        if (hi[0] < 0 || hi[1] < 0) continue;
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) pass ? (this.ci[cs[y * G + x]++] = T[j]) : cs[y * G + x]++;
      }
    }
    // filling moved every start on to the next square's: move them back
    for (let i = G * G; i > 0; i--) cs[i] = cs[i - 1];
    cs[0] = 0;
  },
  // drop a line on to the skin at o, against the wound's normal. Of the places it meets the one nearest the height `at` is the skin we mean; a strap
  // or a sleeve that passes over it is another island, and counts as further
  cast(ox, oy, oz, nn, at = 0, tol = 1e9) {
    const an = this.h.an,
      P = an.pos,
      ix = an.d.ix,
      H = this.hit,
      G = TIS_BIN,
      gk = G / (2 * this.br),
      cx = ox - this.bc[0],
      cy = oy - this.bc[1],
      cz = oz - this.bc[2],
      gx = ((cx * this.bs[0] + cy * this.bs[1] + cz * this.bs[2] + this.br) * gk) | 0,
      gy = ((cx * this.bt[0] + cy * this.bt[1] + cz * this.bt[2] + this.br) * gk) | 0,
      T = this.ci,
      up = 0.12,
      x0 = ox + nn[0] * up,
      y0 = oy + nn[1] * up,
      z0 = oz + nn[2] * up,
      dx = -nn[0],
      dy = -nn[1],
      dz = -nn[2];
    let best = 1e9;
    H.ok = false;
    if (gx < 0 || gy < 0 || gx >= G || gy >= G) return false;
    for (let j = this.cs[gy * G + gx], je = this.cs[gy * G + gx + 1]; j < je; j++) {
      const t = T[j],
        a = ix[t] * 3,
        b = ix[t + 1] * 3,
        c = ix[t + 2] * 3,
        ax = P[b] - P[a],
        ay = P[b + 1] - P[a + 1],
        az = P[b + 2] - P[a + 2],
        bx = P[c] - P[a],
        by = P[c + 1] - P[a + 1],
        bz = P[c + 2] - P[a + 2],
        px = dy * bz - dz * by,
        py = dz * bx - dx * bz,
        pz = dx * by - dy * bx,
        det = ax * px + ay * py + az * pz;
      if (det < 1e-12) continue;
      const id = 1 / det,
        tx = x0 - P[a],
        ty = y0 - P[a + 1],
        tz = z0 - P[a + 2],
        u = (tx * px + ty * py + tz * pz) * id;
      if (u < -0.001 || u > 1.001) continue;
      const qx = ty * az - tz * ay,
        qy = tz * ax - tx * az,
        qz = tx * ay - ty * ax,
        v = (dx * qx + dy * qy + dz * qz) * id;
      if (v < -0.001 || u + v > 1.002) continue;
      const w = (bx * qx + by * qy + bz * qz) * id,
        h = up - w;
      if (abs(h - at) > tol) continue; // some other part of the body that passes over or under: not the skin we mean
      const s = abs(h - at) + (an.isl && an.isl[ix[t]] !== this.isl ? 0.012 : 0);
      if (s < best) {
        best = s;
        H.ok = true;
        H.t = t;
        H.u = u;
        H.v = v;
        H.h = h;
      }
    }
    if (!H.ok) return false;
    const t = H.t,
      a = ix[t],
      b = ix[t + 1],
      c = ix[t + 2],
      u = H.u,
      v = H.v,
      q = 1 - u - v,
      N = an.nrm;
    for (let k = 0; k < 3; k++) {
      H.p[k] = P[a * 3 + k] * q + P[b * 3 + k] * u + P[c * 3 + k] * v;
      H.n[k] = N[a * 3 + k] * q + N[b * 3 + k] * u + N[c * 3 + k] * v;
    }
    const l = 1 / (Math.hypot(H.n[0], H.n[1], H.n[2]) || 1);
    H.n[0] *= l;
    H.n[1] *= l;
    H.n[2] *= l;
    H.near = q >= u && q >= v ? a : u >= v ? b : c;
    return true;
  },
  // the paint of the body's own surface at a vertex, and where its texture lies there (TisSkin.uv)
  paint(v, o) {
    const an = this.h.an,
      B = an.u8,
      a = v * an.d.st;
    o = o || {};
    o.r = B[a + 12];
    o.g = B[a + 13];
    o.b = B[a + 14];
    o.rough = B[a + 15];
    o.ao = B[a + 16];
    o.metal = B[a + 17];
    o.em = B[a + 18];
    o.sss = B[a + 19];
    o.layer = B[a + 7] & 63;
    o.ax = B[a + 7] >> 6;
    o.s = B[a + 6] / 16 || 1;
    const K = LAYER_K,
      l = o.layer * 4;
    o.coat = tisByte(K[l]);
    o.fuzz = tisByte(K[l + 1] / 3);
    o.thr = tisByte(K[l + 2]);
    o.cut = K[l + 3] === 1 ? 1 : 0; // a net: its holes are cut out of what is made of it, as they are on the body
    return o;
  },
  // where the place cast() found lies in the picture painted on the body (Mesh.pic), as the two shorts the mesh keeps for each vertex
  pic(out) {
    const d = this.h.an.d,
      uv = d.uv,
      H = this.hit;
    out[0] = out[1] = 0;
    if (!uv) return out;
    const a = d.ix[H.t] * 2,
      b = d.ix[H.t + 1] * 2,
      c = d.ix[H.t + 2] * 2,
      q = 1 - H.u - H.v;
    out[0] = uv[a] * q + uv[b] * H.u + uv[c] * H.v;
    out[1] = uv[a + 1] * q + uv[b + 1] * H.u + uv[c + 1] * H.v;
    return out;
  },
  // the main shader lays a texture on a body by whichever axis its surface faces most. The same two numbers for a point p whose skin faces n
  uv(p, n, ax, out) {
    let x = p[0],
      y = p[1],
      z = p[2],
      nx = abs(n[0]),
      ny = abs(n[1]),
      nz = abs(n[2]);
    if (ax === 1) {
      [x, y] = [y, x];
      [nx, ny] = [ny, nx];
    } else if (ax === 2) {
      [y, z] = [z, y];
      [ny, nz] = [nz, ny];
    }
    if (nx > ny && nx > nz) {
      out[0] = z;
      out[1] = y;
    } else if (ny > nz) {
      out[0] = x;
      out[1] = z;
    } else {
      out[0] = x;
      out[1] = y;
    }
    return out;
  },
};
// ───── where things are tied on. Each tie is a point of the skin in the modelling pose, and is carried by the bones that carry the skin there
const TIS_TB = 12;
const tisTouch = new Uint8Array(64); // which knots met the body in this step
const tisBl = { b: new Uint8Array(12), w: new Float32Array(12) };
class TisTies {
  constructor(n) {
    this.b = new Float32Array(n * 3); // the point
    this.n = new Float32Array(n * 3); // the way the skin faces there
    this.g = new Float32Array(n * 3); // how far it is drawn in while the lips are still closed
    this.v = new Uint32Array(n * 3); // the triangle it lies in, and where in it
    this.f = new Float32Array(n * 3);
    this.c = new Float32Array(n * 9); // the triangle's corners
    this.i = new Uint8Array(n * TIS_TB); // the bones of each corner, and how much each: the tie goes exactly where the skin under it goes
    this.w = new Float32Array(n * TIS_TB);
    this.p = new Float32Array(n * 9); // how far, and which way, each corner has been pressed in or raised since
    this.d = new Float32Array(n); // how far under the skin the tie itself lies
    this.x = new Float32Array(n * 3); // where it is now
  }
  // tie k to the place TisSkin.cast found, d under the skin, drawn in by g (a vector) while the wound is shut. nn: which way is out, for what is tied deep
  // in the hole: that goes straight down into the wound, and not down from the skin at its lip, which on a thin limb already faces another way
  set(k, an, d = 0, gx = 0, gy = 0, gz = 0, nn = null) {
    const H = TisSkin.hit,
      ix = an.d.ix,
      u8 = an.u8,
      st = an.d.st,
      P = an.pos,
      f = [1 - H.u - H.v, H.u, H.v];
    for (let c = 0; c < 3; c++) {
      const a = ix[H.t + c],
        o = a * st + 20;
      this.b[k * 3 + c] = H.p[c];
      this.n[k * 3 + c] = nn ? nn[c] : H.n[c];
      this.v[k * 3 + c] = a;
      this.f[k * 3 + c] = f[c];
      let sum = 0;
      for (let q = 0; q < 4; q++) sum += u8[o + 4 + q];
      for (let q = 0; q < 4; q++) {
        this.i[k * TIS_TB + c * 4 + q] = u8[o + q];
        this.w[k * TIS_TB + c * 4 + q] = (u8[o + 4 + q] / (sum || 1)) * f[c];
      }
      for (let q = 0; q < 3; q++) this.c[k * 9 + c * 3 + q] = P[a * 3 + q];
    }
    this.g[k * 3] = gx;
    this.g[k * 3 + 1] = gy;
    this.g[k * 3 + 2] = gz;
    this.d[k] = d;
    this.p.fill(0, k * 9, k * 9 + 9);
  }
  // the wound shader moves each vertex along its normal (hollows, lips). a_wd.x is that push in sixteenths of a metre
  press(k, h) {
    const S = h.ds,
      N = h.an.nrm,
      v = this.v,
      p = this.p;
    if (!S) return;
    for (let c = 0; c < 3; c++) {
      const a = v[k * 3 + c],
        e = (S[a * 8] * 0.16) / 16129,
        o = k * 9 + c * 3;
      p[o] = N[a * 3] * e;
      p[o + 1] = N[a * 3 + 1] * e;
      p[o + 2] = N[a * 3 + 2] * e;
    }
  }
  // where tie k is now, with the wound `shut` (1 closed … 0 open): each corner goes as the shader sends it, and the tie lies between them as it did
  at(k, h, shut) {
    const o = k * 3,
      n = this.n,
      g = this.g,
      e = -this.d[k],
      ox = n[o] * e + g[o] * shut,
      oy = n[o + 1] * e + g[o + 1] * shut,
      oz = n[o + 2] * e + g[o + 2] * shut,
      B = R.bones,
      r = h.act.row * MAXB,
      C = this.c,
      p = this.p,
      X = this.x;
    let px = 0,
      py = 0,
      pz = 0;
    for (let c = 0; c < 3; c++) {
      const a = k * 9 + c * 3,
        x = C[a] + p[a] + ox,
        y = C[a + 1] + p[a + 1] + oy,
        z = C[a + 2] + p[a + 2] + oz;
      for (let q = 0; q < 4; q++) {
        const w = this.w[k * TIS_TB + c * 4 + q];
        if (w <= 0) continue;
        const m = (r + this.i[k * TIS_TB + c * 4 + q]) * 12;
        px += w * (B[m] * x + B[m + 1] * y + B[m + 2] * z + B[m + 3]);
        py += w * (B[m + 4] * x + B[m + 5] * y + B[m + 6] * z + B[m + 7]);
        pz += w * (B[m + 8] * x + B[m + 9] * y + B[m + 10] * z + B[m + 11]);
      }
    }
    X[o] = px;
    X[o + 1] = py;
    X[o + 2] = pz;
  }
  // how tie k is turned and carried, near enough: three rows of four, as a bone is
  mat(k, h, M) {
    const B = R.bones,
      r = h.act.row * MAXB;
    M.fill(0);
    for (let q = 0; q < TIS_TB; q++) {
      const w = this.w[k * TIS_TB + q];
      if (w <= 0) continue;
      const m = (r + this.i[k * TIS_TB + q]) * 12;
      for (let c = 0; c < 12; c++) M[c] += w * B[m + c];
    }
  }
}
// ───── one wound's place on its body: the frame it rides in, the shape of its rim, the skin round it
class TisSite {
  constructor(row) {
    this.row = row; // its three rows in the picture of knots: the frame it rides in, its lips, its floor
    this.lips = new Float32Array(128);
    this.lg = -1; // how far the lips were apart when they were last measured
    this.fat = []; // the thick strands that came out of it
    this.A = new TisTies(1);
    this.M = new Float32Array(12);
    this.c = [0, 0, 0];
    this.t = [0, 0, 0];
    this.nn = [0, 0, 0];
    this.s = [0, 0, 0];
    this.X = [0, 0, 0]; // now, in the world
    this.T = [0, 0, 0];
    this.S = [0, 0, 0];
    this.N = [0, 0, 0];
    this.hg = new Float32Array(TIS_GRID * TIS_GRID);
    this.hs = new Float32Array(TIS_GRID * TIS_GRID); // the same with what the blow has since pressed in or raised
    this.gv = new Int32Array(TIS_GRID * TIS_GRID * 3); // the three vertices under each place of the grid, and how much of each
    this.gf = new Float32Array(TIS_GRID * TIS_GRID * 3);
    this.mg = new Float32Array(TIS_MU * TIS_MV); // the same over the mouth itself
    this.ms = new Float32Array(TIS_MU * TIS_MV);
    this.mx = new Float32Array(TIS_MU * TIS_MV); // and how far the skin there has slid to the side by it, for on a round limb it is raised aslant
    this.mv = new Int32Array(TIS_MU * TIS_MV * 3);
    this.mf = new Float32Array(TIS_MU * TIS_MV * 3);
    this.mh = new Float32Array(TIS_MU * TIS_MV * 3);
    this.ma = new Float32Array(TIS_MU * 2); // where the lips are, with the wound fully open
    this.rq = [0, 0];
    this.xc = new Float32Array(9); // the middle line of the cut and half its width, at nine places along it
    this.hw = new Float32Array(9);
    this.fd = new Float32Array(9); // how deep the floor lies, and how far to the side
    this.fx = new Float32Array(9);
    this.balls = new Int16Array(8);
    this.q = [0, 0];
    this.on = false;
  }
  // set up for wound w, in three steps
  *open(w) {
    const h = w.h;
    this.on = false; // nobody may ask anything of it before it is ready
    this.mute = false;
    this.w = w;
    this.h = h;
    this.lg = -1;
    this.seed = w.seed;
    this.fat.length = 0;
    this.guts = false;
    this.L = w.L;
    this.W = w.W;
    this.D = w.D;
    this.kind = w.kind;
    vcopy(this.c, w.c);
    vcopy(this.t, w.t);
    vcopy(this.nn, w.nn);
    vcopy(this.s, w.side());
    this.fresh = 0.8;
    this.n = 0;
    this.shut = 1;
    this.gone = 0;
    this.mark();
    const R_ = (this.R = max(w.L, w.W) + 0.05);
    TisSkin.gather(h, w.c, w.nn, R_ * 1.45);
    yield;
    TisSkin.bin(w.c, this.s, this.t, R_ * 1.45);
    yield;
    // the bones that carry the middle of it
    if (!TisSkin.cast(w.c[0], w.c[1], w.c[2], w.nn)) return false;
    this.h0 = TisSkin.hit.h;
    this.A.set(0, h.an);
    this.matter = MATTER[w.matter] ? w.matter : 'skin';
    // the rim. The wound's own word for it if it has one (Wound.edge, Wound.floor), with the lips drawn fully apart; else an ellipse about the line the edge took
    const S = 9,
      o = [0, 0, 0],
      g = w.gape,
      any = w.off && w.off.some(x => x !== 0);
    for (let k = 0; k < S; k++) {
      const u = (k / (S - 1)) * 2 - 1,
        j = min(WOUND_STEPS - 2, (k / (S - 1)) * (WOUND_STEPS - 1)) | 0,
        f = (k / (S - 1)) * (WOUND_STEPS - 1) - j,
        dp = w.deep ? lerp(w.deep[j], w.deep[j + 1], f) : 1;
      let xc = any ? lerp(w.off[j], w.off[j + 1], f) : (w.bend || 0) * (u * u * w.L * w.L - w.L * w.L * 0.33),
        hw = w.W * Math.sqrt(max(0, 1 - u * u)),
        fd = w.D * dp * (1 - u * u * 0.6),
        fx = xc + clamp((w.lean || 0) * fd, -0.6 * hw, 0.6 * hw);
      if (w.edge) {
        w.gape = 1;
        const a = vdot(vsub(w.edge(u, 1, o), w.c), this.s),
          b = vdot(vsub(w.edge(u, -1, o), w.c), this.s);
        w.gape = g;
        xc = (a + b) / 2;
        hw = abs(a - b) / 2;
      }
      if (w.floor) {
        const p = vsub(w.floor(u, o), w.c);
        fd = max(0, -vdot(p, this.nn));
        fx = vdot(p, this.s);
      }
      this.xc[k] = xc;
      this.hw[k] = hw;
      this.fd[k] = fd;
      this.fx[k] = fx;
    }
    yield;
    // how high the skin stands over the wound's own plane, all round it: flaps lie on this, and nothing that hangs may pass through it
    const G = TIS_GRID,
      e = (2 * R_) / (G - 1);
    for (let j = 0; j < G; j++)
      for (let i = 0; i < G; i++) {
        const x = -R_ + i * e,
          y = -R_ + j * e;
        const ok = this.drop(x, y, this.h0),
          H = TisSkin.hit,
          o = (j * G + i) * 3;
        this.hg[j * G + i] = ok ? H.h : -9;
        for (let q = 0; q < 3; q++) {
          this.gv[o + q] = ok ? h.an.d.ix[H.t + q] : -1;
          this.gf[o + q] = q === 0 ? 1 - H.u - H.v : q === 1 ? H.u : H.v;
        }
      }
    // heights that were not found take their neighbours', so the edge of a limb does not become a cliff that throws things about
    for (let j = 0; j < G; j++)
      for (let i = 0; i < G; i++)
        if (this.hg[j * G + i] < -8) {
          let b = -9,
            bd = 99;
          for (let y = 0; y < G; y++)
            for (let x = 0; x < G; x++) {
              const v = this.hg[y * G + x],
                d = abs(x - i) + abs(y - j);
              if (v > -8 && d < bd) {
                bd = d;
                b = v - d * e * 0.9;
              }
            }
          this.hg[j * G + i] = b - 10; // marked, so that the next does not take it for skin
        }
    for (let i = 0; i < G * G; i++) if (this.hg[i] < -8) this.hg[i] += 10;
    yield;
    for (let k = 0, o = 0; k < TIS_MU; k++) {
      const u = (k / (TIS_MU - 1)) * 2 - 1,
        e0 = (this.ma[k * 2] = this.edge(u, -1)),
        e1 = (this.ma[k * 2 + 1] = this.edge(u, 1));
      for (let i = 0; i < TIS_MV; i++, o += 3) {
        const x = lerp(e0, e1, i / (TIS_MV - 1)),
          ok = this.drop(x, u * this.L, this.h0),
          H = TisSkin.hit;
        this.mg[k * TIS_MV + i] = ok ? H.h : this.skin(x, u * this.L);
        for (let q = 0; q < 3; q++) {
          const v = ok ? h.an.d.ix[H.t + q] : -1,
            f = (q === 0 ? 1 - H.u - H.v : q === 1 ? H.u : H.v) / 127,
            m = h.an.nrm;
          this.mv[o + q] = v;
          this.mf[o + q] = ok ? f * (m[v * 3] * this.nn[0] + m[v * 3 + 1] * this.nn[1] + m[v * 3 + 2] * this.nn[2]) : 0;
          this.mh[o + q] = ok ? f * (m[v * 3] * this.s[0] + m[v * 3 + 1] * this.s[1] + m[v * 3 + 2] * this.s[2]) : 0;
        }
      }
    }
    this.dent();
    // the rough bodies of the bones near by (Mesh.balls), for what hangs further than the skin we have measured
    const Bl = h.mesh.balls || [],
      near = [];
    for (let i = 0; i < Bl.length; i += 5) {
      const d = hyp(Bl[i + 1] - w.c[0], Bl[i + 2] - w.c[1], Bl[i + 3] - w.c[2]) - Bl[i + 4];
      if (d < 0.5) near.push([d, i]);
    }
    near.sort((a, b) => a[0] - b[0]);
    this.nb = min(8, near.length);
    for (let i = 0; i < this.nb; i++) this.balls[i] = near[i][1];
    this.pose();
    return (this.on = true);
  }
  // the blow dents the skin and raises its lips (the wound shader moves the vertices): the heights follow
  dent() {
    this.bent(this.hs, this.hg, this.gv, this.gf);
    this.bent(this.ms, this.mg, this.mv, this.mf);
    this.bent(this.mx, null, this.mv, this.mh);
  }
  bent(to, from, V, F) {
    const S = this.h.ds;
    for (let i = 0, o = 0; i < to.length; i++, o += 3) to[i] = (from ? from[i] : 0) + (S && V[o] >= 0 ? ((S[V[o] * 8] * F[o] + S[V[o + 1] * 8] * F[o + 1] + S[V[o + 2] * 8] * F[o + 2]) / 127) * 0.16 : 0);
  }
  // the skin at u along the mouth, x across, from lip to lip, more closely than skin() knows it: how high it stands over the wound's plane, and how far to the
  // side it has slid (rq)
  rim(u, x) {
    const a = clamp(u * 0.5 + 0.5, 0, 1) * (TIS_MU - 1),
      i = min(TIS_MU - 2, a | 0),
      f = a - i,
      E = this.ma,
      e0 = lerp(E[i * 2], E[i * 2 + 2], f),
      e1 = lerp(E[i * 2 + 1], E[i * 2 + 3], f),
      b = clamp((x - e0) / max(1e-4, e1 - e0), 0, 1) * (TIS_MV - 1),
      j = min(TIS_MV - 2, b | 0),
      g = b - j,
      o = i * TIS_MV + j,
      p = o + TIS_MV,
      H = this.ms,
      X = this.mx;
    this.rq[1] = lerp(lerp(X[o], X[o + 1], g), lerp(X[p], X[p + 1], g), f);
    return (this.rq[0] = lerp(lerp(H[o], H[o + 1], g), lerp(H[p], H[p + 1], g), f));
  }
  // the middle of the cut and half its width, u from -1 to 1 along it
  mid(u) {
    const k = clamp((u * 0.5 + 0.5) * 8, 0, 7.999),
      i = k | 0;
    return lerp(this.xc[i], this.xc[i + 1], k - i);
  }
  half(u) {
    const k = clamp((u * 0.5 + 0.5) * 8, 0, 7.999),
      i = k | 0;
    return lerp(this.hw[i], this.hw[i + 1], k - i);
  }
  deep(u) {
    const k = clamp((u * 0.5 + 0.5) * 8, 0, 7.999),
      i = k | 0;
    return lerp(this.fd[i], this.fd[i + 1], k - i);
  }
  floorX(u) {
    const k = clamp((u * 0.5 + 0.5) * 8, 0, 7.999),
      i = k | 0;
    return lerp(this.fx[i], this.fx[i + 1], k - i);
  }
  // where the open lip of side sd runs at u: how far across from the wound's middle
  edge(u, sd) {
    const w = this.w;
    return w.half ? w.line(u) + sd * w.half(u, sd, 1) : this.mid(u) + sd * this.half(u);
  }
  // the place TisSkin.hit has found, once the blow has pressed the skin in and raised the lips. That happens only as the wound opens (pressWound in wounds.js),
  // a breath after things have begun to grow here, so what it has not done yet is asked of the same bump
  raised(out = [0, 0, 0]) {
    const w = this.w,
      an = this.h.an,
      S = this.h.ds,
      H = TisSkin.hit,
      m = MATTER[w.matter],
      { c, s, t } = this;
    vcopy(out, H.p);
    for (let q = 0; q < 3; q++) {
      const a = an.d.ix[H.t + q],
        f = q === 0 ? 1 - H.u - H.v : q === 1 ? H.u : H.v,
        dx = an.pos[a * 3] - c[0],
        dy = an.pos[a * 3 + 1] - c[1],
        dz = an.pos[a * 3 + 2] - c[2];
      let o = S ? S[a * 8] / 793.75 : 0;
      if (!w.set_ && w.half && m) {
        const x0 = dx * s[0] + dy * s[1] + dz * s[2],
          y = dx * t[0] + dy * t[1] + dz * t[2],
          u = y / w.L,
          x = x0 - w.line(u);
        o += bumpAt(x, x0, y, w.L, max(0.002, w.half(u, x < 0 ? -1 : 1, 1)), w.depth(u), w.W, (m.lip || 0) * (m.metal ? 0.6 : 1.1), w.dent || 0, w.dentR || 0.08);
      }
      for (let k = 0; k < 3; k++) out[k] += (an.nrm[a * 3 + k] * o * f) / 127;
    }
    return out;
  }
  // the skin under the place x across and y along the wound. Leaves it in TisSkin.hit
  drop(x, y, at = 0, tol = 0.025 + 0.9 * hyp(x, y)) {
    const c = this.c,
      s = this.s,
      t = this.t;
    return TisSkin.cast(c[0] + s[0] * x + t[0] * y, c[1] + s[1] * x + t[1] * y, c[2] + s[2] * x + t[2] * y, this.nn, at, tol);
  }
  // how burnt the wound is, how hot still, and how dry (WOUND: char, heat, dry), in one whole number: each piece carries it on top of its seed (tisPre)
  mark() {
    const w = this.w,
      hem = this.matter === 'hem' ? 1 : 0; // an apron with molten metal behind it: its torn edge smoulders for as long as it hangs there
    this.tag = round(clamp(w.char || 0, hem * 0.55, 1) * 15) + 16 * round(clamp(w.heat || 0, hem * 0.35, 1) * 15) + 256 * round(clamp(w.dry || 0, 0, 1) * 7);
  }
  // how high the skin stands there over the wound's plane, from the grid; gx gy: how steeply it rises there, to the side and along
  skin(x, y) {
    const G = TIS_GRID,
      R_ = this.R,
      fx = ((x + R_) / (2 * R_)) * (G - 1),
      fy = ((y + R_) / (2 * R_)) * (G - 1);
    this.gx = this.gy = 0;
    if (fx < 0 || fy < 0 || fx > G - 1 || fy > G - 1) return -1;
    const i = min(G - 2, fx | 0),
      j = min(G - 2, fy | 0),
      a = fx - i,
      b = fy - j,
      H = this.hs,
      o = j * G + i,
      k = (G - 1) / (2 * R_),
      p = lerp(H[o], H[o + 1], a),
      q = lerp(H[o + G], H[o + G + 1], a);
    this.gx = lerp(H[o + 1] - H[o], H[o + G + 1] - H[o + G], b) * k;
    this.gy = (q - p) * k;
    return lerp(p, q, b);
  }
  // where it is now
  pose() {
    const A = this.A,
      h = this.h,
      M = this.M,
      w = this.w;
    A.mat(0, h, M);
    const c = this.c,
      T = this.T,
      N = this.N,
      S = this.S,
      X = this.X;
    A.at(0, h, 0);
    for (let r = 0; r < 3; r++) {
      const o = r * 4;
      T[r] = M[o] * this.t[0] + M[o + 1] * this.t[1] + M[o + 2] * this.t[2];
      N[r] = M[o] * this.nn[0] + M[o + 1] * this.nn[1] + M[o + 2] * this.nn[2];
      X[r] = A.x[r] - N[r] * this.h0; // the middle of the wound lies h0 under the skin its tie is on
    }
    let l = 1 / (Math.hypot(N[0], N[1], N[2]) || 1);
    N[0] *= l;
    N[1] *= l;
    N[2] *= l;
    const d = T[0] * N[0] + T[1] * N[1] + T[2] * N[2];
    T[0] -= N[0] * d;
    T[1] -= N[1] * d;
    T[2] -= N[2] * d;
    l = 1 / (Math.hypot(T[0], T[1], T[2]) || 1);
    T[0] *= l;
    T[1] *= l;
    T[2] *= l;
    S[0] = N[1] * T[2] - N[2] * T[1];
    S[1] = N[2] * T[0] - N[0] * T[2];
    S[2] = N[0] * T[1] - N[1] * T[0];
    this.shut = 1 - min(1, max(0, w.gape));
  }
  // a point of the modelling pose, carried as the middle of the wound is carried
  carry(p, out) {
    const M = this.M;
    out[0] = M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + M[3];
    out[1] = M[4] * p[0] + M[5] * p[1] + M[6] * p[2] + M[7];
    out[2] = M[8] * p[0] + M[9] * p[1] + M[10] * p[2] + M[11];
    return out;
  }
  // where the two lips are now, at sixteen places along the wound: how far to the side of its middle and how high over its plane the one, then the other;
  // and the floor under them: how far to the side, how high, and how the walls run down to it (WOUND_KIND)
  mouth() {
    const w = this.w,
      c = this.c,
      s = this.s,
      nn = this.nn,
      K = this.lips,
      o = TisSite.o;
    this.lg = w.gape;
    for (let k = 0; k < 16; k++) {
      const u = (k / 15) * 2 - 1;
      let a = 0,
        b = 0;
      if (w.edge) {
        w.edge(u, -1, o);
        a = (o[0] - c[0]) * s[0] + (o[1] - c[1]) * s[1] + (o[2] - c[2]) * s[2];
        w.edge(u, 1, o);
        b = (o[0] - c[0]) * s[0] + (o[1] - c[1]) * s[1] + (o[2] - c[2]) * s[2];
      } else {
        const m = this.mid(u),
          h = this.half(u) * (1 - this.shut);
        a = m - h;
        b = m + h;
      }
      if (a > b) [a, b] = [b, a];
      const ha = this.rim(u, a),
        xa = this.rq[1],
        hb = this.rim(u, b),
        xb = this.rq[1];
      K[k * 4] = min(a + xa, (a + b) / 2);
      K[k * 4 + 1] = ha;
      K[k * 4 + 2] = max(b + xb, (a + b) / 2);
      K[k * 4 + 3] = hb;
      K[64 + k * 4] = this.floorX(u);
      K[65 + k * 4] = -this.deep(u);
      K[66 + k * 4] = (WOUND_KIND[this.kind] || WOUND_KIND.cut).wall;
      // how far the skin that carries the picture of the hole stands out between the lips, on a round limb, a quarter of the way across, half and three
      // quarters: what lies in the hole is drawn in front of that. Three small numbers in one, each in quarters of a millimetre
      let bu = 0;
      for (let j = 2; j >= 0; j--) {
        let m = 0;
        for (let i = j * 2 + 1; i < j * 2 + 4; i++) m = max(m, this.rim(u, lerp(a, b, i / 8)) - lerp(ha, hb, i / 8));
        bu = bu * 128 + min(127, Math.ceil(m * 4000));
      }
      K[67 + k * 4] = bu;
    }
    // and how steeply the skin falls away outside them, halfway along
    const m = this.mid(0),
      h = this.half(0),
      e = 0.03;
    this.fl = clamp((this.skin(m - h - e, 0) - this.skin(m - h, 0)) / e, -3, 3);
    this.fr = clamp((this.skin(m + h + e, 0) - this.skin(m + h, 0)) / e, -3, 3);
  }
  // its frame and its lips, for the shader: what lies down in the hole is only to be seen through its mouth
  out(C) {
    if (this.fresh > 0 || abs(this.w.gape - this.lg) > 0.002) this.mouth();
    const o = this.row * TIS_CW * 4,
      X = this.X,
      S = this.S,
      T = this.T,
      N = this.N;
    for (let c = 0; c < 3; c++) {
      C[o + c] = X[c];
      C[o + 4 + c] = S[c];
      C[o + 8 + c] = T[c];
      C[o + 12 + c] = N[c];
    }
    C[o + 3] = this.L;
    C[o + 7] = this.fl;
    C[o + 11] = this.fr;
    C[o + 15] = 0.03;
    C.set(this.lips, o + TIS_CW * 4);
  }
  // is the body at its vertex v of the stuff that was cut? Skin and bare flesh pass for the same
  fleshy(v) {
    const m = this.h.matterAt(v),
      M = this.matter;
    return m === M || ((m === 'skin' || m === 'flesh') && (M === 'skin' || M === 'flesh'));
  }
  // what the body's own surface is painted with at x across, y along
  paintAt(x, y) {
    return TisSkin.paint(this.drop(x, y, this.h0) ? TisSkin.hit.near : this.A.v[0], {});
  }
  // keep a point (world) out of the body: above the skin we measured while it is over it, and outside the rough bodies of the bones. Says how far it was moved
  keep(P, o, m, hole) {
    const X = this.X,
      N = this.N,
      S = this.S,
      T = this.T,
      dx = P[o] - X[0],
      dy = P[o + 1] - X[1],
      dz = P[o + 2] - X[2],
      x = dx * S[0] + dy * S[1] + dz * S[2],
      y = dx * T[0] + dy * T[1] + dz * T[2],
      R_ = this.R;
    let moved = 0;
    if (x > -R_ && x < R_ && y > -R_ && y < R_) {
      let hs = this.skin(x, y) + m;
      const hh = dx * N[0] + dy * N[1] + dz * N[2];
      if (hole) {
        // over the mouth of the wound it may go down as far as the floor
        const u = y / this.L,
          hw = max(1e-4, this.half(u) * (1 - this.shut)),
          e = (x - this.mid(u)) / hw;
        if (u > -1 && u < 1 && e > -1 && e < 1) {
          const d = this.deep(u) * 0.9,
            b = hole === 2 ? m * 0.4 : m,
            c = (1 - abs(e)) * 3; // by and by from the lip in: at a step there a knot would be thrown to and fro for ever
          hs -= d * (1 - e * e) + b * min(1, c);
          this.gx += (d * 2 * e + (c < 1 ? b * 3 * sign(e) : 0)) / hw;
        }
      }
      if (hh < hs && hh > hs - 0.09) {
        // out by the shortest way, square to the skin: pushed straight up where it falls away steeply, a knot would be drawn back in by its neighbours and
        // pushed out again for ever
        const gx = clamp(this.gx, -2.5, 2.5),
          gy = clamp(this.gy, -2.5, 2.5),
          e = hs - hh,
          k = e / (1 + gx * gx + gy * gy),
          a = -gx * k,
          b = -gy * k;
        P[o] += N[0] * k + S[0] * a + T[0] * b;
        P[o + 1] += N[1] * k + S[1] * a + T[1] * b;
        P[o + 2] += N[2] * k + S[2] * a + T[2] * b;
        moved = e;
      }
      return moved;
    }
    const Bl = this.h.mesh.balls,
      B = R.bones,
      r0 = this.h.act.row * MAXB;
    for (let i = 0; i < this.nb; i++) {
      const b = this.balls[i],
        q = (r0 + Bl[b]) * 12,
        cx = Bl[b + 1],
        cy = Bl[b + 2],
        cz = Bl[b + 3],
        wx = B[q] * cx + B[q + 1] * cy + B[q + 2] * cz + B[q + 3],
        wy = B[q + 4] * cx + B[q + 5] * cy + B[q + 6] * cz + B[q + 7],
        wz = B[q + 8] * cx + B[q + 9] * cy + B[q + 10] * cz + B[q + 11],
        ex = P[o] - wx,
        ey = P[o + 1] - wy,
        ez = P[o + 2] - wz,
        rr = Bl[b + 4] * 0.9 + m,
        d2 = ex * ex + ey * ey + ez * ez;
      if (d2 >= rr * rr || d2 < 1e-10) continue;
      const d = Math.sqrt(d2),
        e = (rr - d) / d;
      P[o] += ex * e;
      P[o + 1] += ey * e;
      P[o + 2] += ez * e;
      moved = max(moved, rr - d);
    }
    return moved;
  }
}
TisSite.o = [0, 0, 0];
// ───── the buffers. A piece's vertices are written once, when it is made, into room of its own; where the piece is now goes each frame into the picture of
// knots (ctl), a few numbers a piece
const TisBuf = {
  nv: 0,
  md: 0, // what put() writes for the vertices of the piece being made: how it is laid out (0 sheet, 1 strand, 2 stiff), what it is, its row
  kd: 0,
  row: 0,
  init(nv, ni, rows) {
    this.nv = nv;
    this.u = new Uint32Array(nv * TIS_VW);
    this.f = new Float32Array(this.u.buffer);
    this.b = new Uint8Array(this.u.buffer);
    this.c = new Int8Array(this.u.buffer);
    this.s = new Int16Array(this.u.buffer);
    this.ix = new Uint16Array(ni);
    this.rows = rows;
    this.ctl = new Float32Array(TIS_CW * rows * 4);
  },
  // room for n vertices that no piece in use has; -1 if there is none
  take(n, all) {
    let at = 0;
    for (let t = 0; t < 400; t++) {
      let hit = null;
      for (const x of all) if (x.on && x.vn && x.v0 < at + n && x.v0 + x.vn > at && (!hit || x.v0 + x.vn > hit.v0 + hit.vn)) hit = x;
      if (!hit) return at + n <= this.nv ? at : -1;
      at = hit.v0 + hit.vn;
    }
    return -1;
  },
  // vertex v. p0…p3: its place on the piece as the shader reads it; nx ny nz: its facing (or what stands for it); paint P, k times as bright; tu tv: its
  // texture place; a b: across and along the piece in metres, sd: which face, e: how far from the torn edge; pu pv: its place in the body's picture
  put(v, p0, p1, p2, p3, nx, ny, nz, P, k, tu, tv, a, b, sd, e, pu, pv) {
    const o = v * TIS_VW,
      o4 = o * 4,
      F = this.f,
      B = this.b,
      C = this.c,
      q = k === 1 ? 1 : Math.sqrt(k);
    F[o] = p0;
    F[o + 1] = p1;
    F[o + 2] = p2;
    F[o + 3] = p3;
    C[o4 + 16] = nx * 127;
    C[o4 + 17] = ny * 127;
    C[o4 + 18] = nz * 127;
    C[o4 + 19] = P.cut || 0;
    F[o + 5] = tu * P.s;
    F[o + 6] = tv * P.s;
    B[o4 + 28] = min(255, P.r * q);
    B[o4 + 29] = min(255, P.g * q);
    B[o4 + 30] = min(255, P.b * q);
    B[o4 + 31] = P.rough;
    B[o4 + 32] = P.ao;
    B[o4 + 33] = P.metal;
    B[o4 + 34] = P.em;
    B[o4 + 35] = P.sss;
    B[o4 + 36] = P.coat;
    B[o4 + 37] = P.fuzz;
    B[o4 + 38] = P.thr;
    B[o4 + 39] = P.layer;
    B[o4 + 40] = this.md;
    B[o4 + 41] = this.kd;
    B[o4 + 42] = this.row & 255;
    B[o4 + 43] = this.row >> 8;
    F[o + 11] = a;
    F[o + 12] = b;
    F[o + 13] = sd;
    F[o + 14] = e;
    this.s[o * 2 + 30] = pu;
    this.s[o * 2 + 31] = pv;
  },
  // the vertices from v0 on go to the card
  lo: 1e9,
  hi: 0,
  send(v0, n) {
    this.lo = min(this.lo, v0);
    this.hi = max(this.hi, v0 + n);
  },
  flush() {
    if (this.hi <= this.lo) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, Tissue.vb);
    gl.bufferSubData(gl.ARRAY_BUFFER, this.lo * TIS_VW * 4, this.u, this.lo * TIS_VW, (this.hi - this.lo) * TIS_VW);
    this.lo = 1e9;
    this.hi = 0;
  },
};
// ───── a sheet that hangs by one edge: a flap of hide, a petal of burst skin, a strip of cloth. Knots in rows: row 0 lies under whole skin a little way back
// from the lip, row 1 on the lip itself, and both are held there, so the sheet leaves the body the way the skin was going and no seam shows where it
// does; the rows after are free, out to the torn edge
const TIS_SU = 7,
  TIS_SR = 6,
  TIS_SN = TIS_SU * TIS_SR,
  TIS_SV = 960, // the most vertices a sheet has, and the most corners of triangles
  TIS_SI = 5400;
class TisSheet {
  constructor(row) {
    const N = TIS_SN;
    this.row = row;
    this.p = new Float32Array(N * 3);
    this.q = new Float32Array(N * 3);
    this.v = new Float32Array(N * 3);
    this.th = new Float32Array(N); // how thick it is at each knot
    this.lu = new Float32Array(N); // how far each knot is from the next along the hinge, from the one nearer the hinge, and from the two across
    this.lv = new Float32Array(N);
    this.la = new Float32Array(N);
    this.lb = new Float32Array(N);
    this.ca = new Float32Array(N); // how far the sheet wants to be bent at each knot, from the way it was going: cosine and sine of it
    this.sa = new Float32Array(N);
    this.ks = new Float32Array(N); // and how much it insists
    this.te = new Float32Array(N); // no knot gets further from the lip than this
    this.bx = new Float32Array(N); // where each knot lay from the one nearer the lip: how far to the side, and how far on
    this.by = new Float32Array(N);
    this.A = new TisTies(TIS_SU * 2);
    this.ax = new Float32Array(TIS_SU * 6);
    this.ix = new Uint16Array(TIS_SI);
    this.jv = [0, 0, 0];
    this.on = false;
    this.kind = 0;
    this.ps = 0; // when it is drawn: 0 with the body, 1 after it, fading into the walls it grows from, 2 last, seen through (Tissue.index)
    this.v0 = this.vn = this.ni = 0;
  }
  // o: nu nv knots (two rows of nv are the held ones), hx hy: the lip in the wound's plane, dx dy: which way the sheet lay from there, len: how far,
  // skew, shut: how far the lip is drawn in while the wound is shut, back: how far behind the lip it is rooted, th0 th1: how thick at lip and edge,
  // open: how far it stands off at the lip, curl: at each row after, k0 k1: how stiff, is: what the fragment shader takes it for (1 hide, 3 cloth, 0 plain),
  // top(i, j): paint of the outside or null for the body's own, under(f): of the raw side (hide takes the body's inside), wet: [paint, amount],
  // sub: how finely it is divided, rag ragS: how ragged its edge and its sides, or bite(g): how much of its length is missing at g across, body(g): how thick it is there, dep: how deep
  // under the skin each knot of its root lies, folds: how much wider it is than its root, so that it must fall in folds, fold fw: and how deep and how close together those are drawn (radians a knot), hole: it grows from inside the wound, p1 p2: numbers for the shader, grav damp drag kick pop soft
  make(site, o, rnd) {
    const nu = (this.nu = o.nu),
      nv = (this.nv = o.nv),
      N = nu * nv,
      an = site.h.an,
      A = this.A,
      s = site.s,
      t = site.t,
      nn = site.nn,
      S = TisSheet,
      RB = S.rb,
      KP = S.kp,
      P = this.p,
      H = TisSkin.hit,
      tp = S.tp,
      back = o.back === undefined ? 0.003 : o.back,
      hk = g => 0.72 + 0.28 * min(1, 3 * min(g, 1 - g)); // thinner at its torn ends
    this.site = site;
    this.age = 0;
    this.fade = 1;
    this.flesh = !!o.flesh;
    this.grav = o.grav === undefined ? 1 : o.grav;
    this.damp = o.damp === undefined ? 2.2 : o.damp;
    this.drag = o.drag === undefined ? 0.55 : o.drag;
    this.go = 1;
    this.idle = 0;
    this.soft = o.soft || 0;
    this.jig = 0;
    this.seed = rnd();
    this.p1 = o.p1 || 0;
    this.p2 = o.p2 || 0;
    this.fo = o.fold || 0;
    this.fw = o.fw || 0;
    this.hole = !!o.hole;
    this.ps = this.hole ? 1 : 0;
    // where each knot lay while it was still skin, and what the skin was there
    let lh = site.h0,
      axis = 0,
      nref = nn,
      kin = site.fleshy(site.A.v[0]) ? site.A.v[0] : -1;
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const n = j * nu + i,
          f = j < 2 ? 0 : (j - 1) / (nv - 2),
          d = j ? o.len[i] * (o.row ? o.row(f) : f) : -back,
          sk = o.skew ? o.skew[i] * f : 0,
          x = o.hx[i] + o.dx[i] * d - o.dy[i] * sk,
          y = o.hy[i] + o.dy[i] * d + o.dx[i] * sk,
          hit = site.drop(x, y, j < 2 ? site.h0 : lh, j < 2 ? undefined : 0.015);
        if (j < 2) {
          if (!hit) return false;
          const g = o.shut ? o.shut[i] : 0;
          A.set(n, an, o.dep ? o.dep[i] : o.th0 * 0.5 * hk(i / (nu - 1)) + 0.0003, (s[0] * o.dx[i] + t[0] * o.dy[i]) * g, (s[1] * o.dx[i] + t[1] * o.dy[i]) * g, (s[2] * o.dx[i] + t[2] * o.dy[i]) * g, o.dep ? nn : null);
        }
        if (hit) lh = H.h;
        for (let c = 0; c < 3; c++) RB[n * 3 + c] = hit ? H.p[c] : site.c[c] + s[c] * x + t[c] * y + nn[c] * lh;
        this.th[n] = lerp(o.th0, o.th1, Math.pow(f, 0.7)) * (o.body || hk)(i / (nu - 1));
        // the outside: the body's own paint there, or what the caller says
        let T = o.top ? o.top(i, j) : null;
        const k = n * 16;
        if (!T) {
          // what hangs is all of one stuff: where a buckle or a lamp sat on the hide, it wears what the hide beside it wears
          const v = hit && site.fleshy(H.near) ? (kin = H.near) : kin < 0 && hit ? H.near : kin < 0 ? site.A.v[0] : kin;
          T = TisSkin.paint(v, tp);
          if (hit) TisSkin.pic(S.pc);
          if (j === 1 && i === nu >> 1) {
            axis = T.ax;
            if (hit) nref = [H.n[0], H.n[1], H.n[2]];
          }
        }
        KP[k] = T.r;
        KP[k + 1] = T.g;
        KP[k + 2] = T.b;
        KP[k + 3] = T.rough;
        KP[k + 4] = T.ao;
        KP[k + 5] = T.metal;
        KP[k + 6] = T.em;
        KP[k + 7] = T.sss;
        KP[k + 8] = T.coat;
        KP[k + 9] = T.fuzz;
        KP[k + 10] = T.thr;
        KP[k + 11] = T.layer;
        KP[k + 12] = T.s;
        KP[k + 13] = T.cut || 0;
        KP[k + 14] = S.pc[0];
        KP[k + 15] = S.pc[1];
      }
    // which way round it is
    const e1 = [RB[3] - RB[0], RB[4] - RB[1], RB[5] - RB[2]],
      e2 = [RB[nu * 3] - RB[0], RB[nu * 3 + 1] - RB[1], RB[nu * 3 + 2] - RB[2]],
      sg = (this.sg = vdot(vcross(e1, e2), nn) >= 0 ? 1 : -1);
    this.asg = vdot(e1, vcross(e2, nn)) >= 0 ? 1 : -1;
    // how long everything is, and how it wants to lie
    const D = (a, b) => hyp(RB[a * 3] - RB[b * 3], RB[a * 3 + 1] - RB[b * 3 + 1], RB[a * 3 + 2] - RB[b * 3 + 2]);
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const n = j * nu + i,
          f = j < 2 ? 0 : (j - 1) / (nv - 2);
        this.lu[n] = i < nu - 1 ? D(n, n + 1) * (o.folds ? lerp(1, o.folds, min(1, f * 1.6)) : 1) : 0;
        this.lv[n] = j ? max(0.0015, D(n, n - nu)) : 0;
        this.la[n] = i < nu - 1 && j < nv - 1 ? D(n, n + nu + 1) : 0;
        this.lb[n] = i < nu - 1 && j < nv - 1 ? D(n + 1, n + nu) : 0;
        this.te[n] = j > 1 ? this.te[n - nu] + this.lv[n] * 1.12 : 0;
        const a = j === 2 ? o.open * (o.openAt ? o.openAt(i / (nu - 1)) : 1) : j > 2 ? o.curl * (0.6 + 0.8 * rnd()) : 0;
        this.ca[n] = Math.cos(a);
        this.sa[n] = Math.sin(a);
        this.ks[n] = j > 1 ? lerp(o.k0, o.k1, f) : 0;
        if (j > 1) {
          // a tongue narrows towards its tip: each knot keeps its place beside the line the sheet was running on, as well as along it
          const a = n - nu,
            b = a - nu,
            ia = a - (i > 0 ? 1 : 0),
            ib = a + (i < nu - 1 ? 1 : 0),
            dr = vnorm([RB[a * 3] - RB[b * 3], RB[a * 3 + 1] - RB[b * 3 + 1], RB[a * 3 + 2] - RB[b * 3 + 2]]),
            ax = [RB[ib * 3] - RB[ia * 3], RB[ib * 3 + 1] - RB[ia * 3 + 1], RB[ib * 3 + 2] - RB[ia * 3 + 2]],
            sg_ = [RB[n * 3] - RB[a * 3], RB[n * 3 + 1] - RB[a * 3 + 1], RB[n * 3 + 2] - RB[a * 3 + 2]],
            an_ = vnorm(vmad(ax, dr, -vdot(ax, dr)));
          this.by[n] = max(0.001, vdot(sg_, dr));
          this.bx[n] = vdot(sg_, an_);
        }
      }
    // ── its fine net. Lines across (g, 0…1 along the hinge) and lines along (v: the two held rows, then f, 0 at the lip…1 at the torn edge), closer together
    // where the edge is rounded off
    const sub = o.sub || 2,
      wid = S.rw,
      UL = S.ul,
      VL = S.vl,
      RG = S.rg,
      thin = !!o.coarse; // on the light tier the rounding is one line of vertices, not two
    let wid0 = 0,
      len0 = 0;
    for (let j = 0; j < nv; j++) {
      wid[j] = 0;
      for (let i = 0; i < nu - 1; i++) wid[j] += this.lu[j * nu + i];
    }
    wid0 = max(0.002, wid[1]);
    for (let i = 0; i < nu; i++) len0 += o.len[i] / nu;
    const rr = clamp(o.th0 * 0.45, 0.001, 0.004), // how wide the rounding of the edge is
      du = min(0.22, rr / wid0),
      dv = min(0.3, rr / max(0.004, len0));
    let nU = 0,
      nV = 0;
    const cu = (nu - 1) * sub,
      cv = (nv - 2) * sub;
    UL[nU++] = 0;
    if (!thin) UL[nU++] = du * 0.3;
    UL[nU++] = du * 0.85;
    for (let k = 1; k < cu; k++) if (k / cu > du * 1.3 && k / cu < 1 - du * 1.3) UL[nU++] = k / cu;
    UL[nU++] = 1 - du * 0.85;
    if (!thin) UL[nU++] = 1 - du * 0.3;
    UL[nU++] = 1;
    VL[nV++] = -1;
    VL[nV++] = -0.5;
    VL[nV++] = 0;
    for (let k = 1; k < cv; k++) if (k / cv < 1 - dv * 1.3) VL[nV++] = k / cv;
    VL[nV++] = 1 - dv * 0.85;
    if (!thin) VL[nV++] = 1 - dv * 0.3;
    VL[nV++] = 1;
    // how far the torn edge is bitten back at each line across, on two scales, and now and then a deeper notch; and the two sides at each line along
    const rag = o.rag === undefined ? 0.2 : o.rag,
      ragS = o.ragS === undefined ? 0.05 : o.ragS,
      co = [rnd(), rnd(), rnd(), rnd(), rnd(), rnd()];
    for (let a = 0; a < nU; a++) {
      const g = UL[a] * 4.999,
        k = g | 0;
      RG[a] = o.bite ? o.bite(UL[a]) : rag * (0.55 * lerp(co[k], co[k + 1], g - k) + 0.45 * rnd()) * (rnd() < 0.1 ? 2 : 1);
    }
    for (let c = 0; c < nV; c++) {
      RG[32 + c] = VL[c] <= 0 ? 0 : ragS * rnd() * min(1, VL[c] * 4);
      RG[64 + c] = VL[c] <= 0 ? 0 : ragS * rnd() * min(1, VL[c] * 4);
    }
    const NT = nU * nV,
      vn = NT * 2,
      B = TisBuf,
      v0 = B.take(vn, Tissue.all);
    if (v0 < 0 || vn > TIS_SV) return false;
    this.v0 = v0;
    this.vn = vn;
    B.md = 0;
    B.kd = o.is || 0;
    B.row = this.row;
    const flat = !!o.top,
      Un = o.under || null,
      wet = o.wet || null,
      uv = [0, 0],
      bp = [0, 0, 0],
      Q = S.q,
      I = this.ix;
    let ni = 0;
    for (let c = 0; c < nV; c++)
      for (let a = 0; a < nU; a++) {
        const root = VL[c] < 0,
          Aa = UL[a],
          g = root ? Aa : lerp(RG[32 + c], 1 - RG[64 + c], Aa),
          f = root ? 0 : VL[c] * (1 - RG[a]),
          u = g * (nu - 1),
          v = root ? 1 + VL[c] : 1 + f * (nv - 2),
          i0 = min(nu - 2, u | 0),
          j0 = min(nv - 2, v | 0),
          fu = u - i0,
          fv = v - j0,
          n00 = j0 * nu + i0,
          w00 = (1 - fu) * (1 - fv),
          w10 = fu * (1 - fv),
          w01 = (1 - fu) * fv,
          w11 = fu * fv,
          len = lerp(o.len[i0], o.len[i0 + 1], fu),
          ww = lerp(wid[j0], wid[j0 + 1], fv),
          eF = root ? 1 : (1 - VL[c]) * (1 - RG[a]) * len,
          eL = Aa * ww,
          eR = (1 - Aa) * ww,
          e = min(eF, eL, eR),
          h = 0.5 * lerp(o.th0, o.th1, Math.pow(f, 0.7)) * hk(g),
          r = clamp(h * 1.2, 0.0008, 0.004),
          x = min(1, e / r),
          zp = Math.sqrt(x * (2 - x)),
          z = h * zp;
        // the facing: straight out of the sheet, leaning outward over the edge as the rounding turns
        let ou = max(0, 1 - eR / r) - max(0, 1 - eL / r),
          ov = max(0, 1 - eF / r);
        const ol = hyp(ou, ov),
          sl = x < 1 && ol > 0 ? min(6, (h * (1 - x)) / (r * max(zp, 0.08))) / ol : 0;
        ou *= sl;
        ov *= sl;
        const nl = 1 / Math.sqrt(ou * ou + ov * ov + 1);
        for (let q = 0; q < 16; q++) Q[q] = KP[n00 * 16 + q] * w00 + KP[(n00 + 1) * 16 + q] * w10 + KP[(n00 + nu) * 16 + q] * w01 + KP[(n00 + nu + 1) * 16 + q] * w11;
        const nk = (n00 + (fu > 0.5 ? 1 : 0) + (fv > 0.5 ? nu : 0)) * 16;
        tp.r = Q[0];
        tp.g = Q[1];
        tp.b = Q[2];
        tp.rough = Q[3];
        tp.ao = Q[4];
        tp.metal = Q[5];
        tp.em = Q[6];
        tp.sss = Q[7];
        tp.coat = Q[8];
        tp.fuzz = Q[9];
        tp.thr = Q[10];
        tp.layer = KP[nk + 11];
        tp.s = KP[nk + 12];
        tp.cut = KP[nk + 13];
        const am = g * wid0,
          bm = root ? VL[c] * back : f * len;
        if (flat) {
          uv[0] = am;
          uv[1] = bm;
        } else {
          for (let q = 0; q < 3; q++) bp[q] = RB[n00 * 3 + q] * w00 + RB[(n00 + 1) * 3 + q] * w10 + RB[(n00 + nu) * 3 + q] * w01 + RB[(n00 + nu + 1) * 3 + q] * w11;
          TisSkin.uv(bp, nref, axis, uv);
        }
        // the outside, wetter towards its torn edge
        // (e, on this side: how far from the edge of the skin; under 0, on the cut face, how deep under the skin)
        const vt = v0 + c * nU + a,
          T = wet ? tisWetP(tp, wet[0], wet[1] * smooth(0.25, 1, max(f, 1 - min(Aa, 1 - Aa) * 4.4))) : tp;
        B.put(vt, u, v, z, 0, ou * nl, ov * nl, nl, T, 1, uv[0], uv[1], am, bm, 1, B.kd !== 1 ? e : x < 0.99 ? z - h : max(1e-5, e - r), Q[14], Q[15]);
        // the raw side: hide shows the body's inside there (the shader paints it, and wants the skin's colour for the pale edge); cloth its own back
        const U_ = Un ? (typeof Un === 'function' ? Un(f, g) : Un) : tp;
        if (!Un) {
          tp.layer = o.inLayer || tp.layer;
          tp.s = o.inS || tp.s;
          tp.cut = 0;
        }
        B.put(vt + NT, u, v, -z, 0, ou * nl, ov * nl, -nl, U_, Un ? 0.8 + 0.4 * rnd() : 1, am + 0.37, bm, am, bm, -1, e, Q[14], Q[15]);
        if (a && c) {
          const p = vt - nU - 1,
            q = vt - nU,
            w = vt - 1;
          if (sg > 0) {
            I[ni++] = p;
            I[ni++] = q;
            I[ni++] = vt;
            I[ni++] = p;
            I[ni++] = vt;
            I[ni++] = w;
            I[ni++] = p + NT;
            I[ni++] = vt + NT;
            I[ni++] = q + NT;
            I[ni++] = p + NT;
            I[ni++] = w + NT;
            I[ni++] = vt + NT;
          } else {
            I[ni++] = p;
            I[ni++] = vt;
            I[ni++] = q;
            I[ni++] = p;
            I[ni++] = w;
            I[ni++] = vt;
            I[ni++] = p + NT;
            I[ni++] = q + NT;
            I[ni++] = vt + NT;
            I[ni++] = p + NT;
            I[ni++] = vt + NT;
            I[ni++] = w + NT;
          }
        }
      }
    this.ni = ni;
    B.send(v0, vn);
    // it starts where it lay, a hair off the skin, and is flung the way the edge went
    site.pose();
    const w = [0, 0, 0],
      kv = o.kick || w;
    for (let i = 0; i < nu * 2; i++) {
      A.press(i, site.h);
      A.at(i, site.h, site.shut);
      for (let c = 0; c < 3; c++) this.ax[i * 3 + c] = A.x[i * 3 + c];
    }
    for (let n = 0; n < N; n++) {
      const j = (n / nu) | 0,
        f = j < 2 ? 0 : (j - 1) / (nv - 2);
      site.carry([RB[n * 3], RB[n * 3 + 1], RB[n * 3 + 2]], w);
      for (let c = 0; c < 3; c++) {
        P[n * 3 + c] = j > 1 ? w[c] + site.N[c] * (0.001 + 0.004 * f) : A.x[n * 3 + c];
        this.q[n * 3 + c] = P[n * 3 + c];
        this.v[n * 3 + c] = kv[c] * f * (0.6 + 0.8 * rnd()) + site.N[c] * ((o.pop || 0) * f + (o.folds && j > 1 ? ((n % nu) & 1 ? 0.5 : -0.5) : 0));
      }
    }
    this.on = true;
    return true;
  }
  // the held rows follow the skin. k: how far through this frame's steps we are, n: how many steps; ride: it is not being swung this frame (too far
  // off, or the clock stands), and goes with the skin whole
  pin(k, n, ride) {
    const A = this.A,
      s = this.site,
      nu = this.nu,
      P = this.p,
      X = this.ax,
      N = nu * this.nv,
      n2 = nu * 2;
    if (k === 0) {
      for (let i = 0; i < n2; i++) {
        if (s.fresh > 0) A.press(i, s.h);
        A.at(i, s.h, s.shut);
      }
      // carried off in one step (a body that is put somewhere else): everything goes with it
      const jx = A.x[nu * 3] - X[nu * 3],
        jy = A.x[nu * 3 + 1] - X[nu * 3 + 1],
        jz = A.x[nu * 3 + 2] - X[nu * 3 + 2],
        j2 = jx * jx + jy * jy + jz * jz;
      this.go = ride ? 1 : tisGo(this.drag, j2, 0.02);
      this.idle = j2 > 6e-6 ? 0 : this.idle + 1;
      if (j2 > 0.09) {
        for (let n = 0; n < N; n++) {
          P[n * 3] += jx;
          P[n * 3 + 1] += jy;
          P[n * 3 + 2] += jz;
        }
        for (let i = 0; i < n2 * 3; i++) X[i] = A.x[i];
        this.v.fill(0);
      } else if (this.soft) {
        // soft fat is set shivering by every start and stop of the body under it
        const J = this.jv,
          d = hyp(jx - J[0], jy - J[1], jz - J[2]);
        this.jig = min(0.0025 * this.soft, this.jig + d * 0.25 * this.soft);
        J[0] = jx;
        J[1] = jy;
        J[2] = jz;
      }
    }
    const f = 1 / (n - k),
      dr = this.go;
    for (let i = 0; i < n2; i++) {
      const o = i * 3,
        dx = (A.x[o] - X[o]) * f,
        dy = (A.x[o + 1] - X[o + 1]) * f,
        dz = (A.x[o + 2] - X[o + 2]) * f;
      X[o] += dx;
      X[o + 1] += dy;
      X[o + 2] += dz;
      P[o] = X[o];
      P[o + 1] = X[o + 1];
      P[o + 2] = X[o + 2];
      // what hangs on it goes most of the way with it at once: flesh is heavy, but it is not left behind
      if (i >= nu)
        for (let q = o + nu * 3; q < N * 3; q += nu * 3) {
          P[q] += dx * dr;
          P[q + 1] += dy * dr;
          P[q + 2] += dz * dr;
        }
    }
  }
  step(h, it) {
    const { p: P, q: Q, v: V, nu, nv, site: s, asg } = this,
      C = tisTouch.fill(0),
      N = nu * nv,
      g = 9.8 * this.grav * h,
      dm = Math.exp(-(this.damp + tisCalm(this.idle)) * h),
      n2 = nu * 2;
    for (let o = n2 * 3; o < N * 3; o += 3) {
      Q[o] = P[o];
      Q[o + 1] = P[o + 1];
      Q[o + 2] = P[o + 2];
      V[o] *= dm;
      V[o + 1] = V[o + 1] * dm - g;
      V[o + 2] *= dm;
      P[o] += V[o] * h;
      P[o + 1] += V[o + 1] * h;
      P[o + 2] += V[o + 2] * h;
    }
    for (let k = 0; k < it; k++) {
      // each free knot is drawn to where the sheet would stand if it bent there by just what it wants to, turning about the line of its neighbours:
      // which way it curls is thus decided, and not only how much
      for (let n = n2; n < N; n++) {
        const ks = this.ks[n];
        if (ks <= 0) continue;
        const i = n % nu,
          o = n * 3,
          a = o - nu * 3,
          b = a - nu * 3,
          ia = a - (i > 0 ? 3 : 0),
          ib = a + (i < nu - 1 ? 3 : 0);
        let dx = P[a] - P[b],
          dy = P[a + 1] - P[b + 1],
          dz = P[a + 2] - P[b + 2];
        const dl = 1 / (Math.sqrt(dx * dx + dy * dy + dz * dz) || 1);
        dx *= dl;
        dy *= dl;
        dz *= dl;
        let ax = (P[ib] - P[ia]) * asg,
          ay = (P[ib + 1] - P[ia + 1]) * asg,
          az = (P[ib + 2] - P[ia + 2]) * asg;
        const ad = ax * dx + ay * dy + az * dz;
        ax -= dx * ad;
        ay -= dy * ad;
        az -= dz * ad;
        const l = 1 / (Math.sqrt(ax * ax + ay * ay + az * az) || 1),
          c = this.ca[n],
          sn = this.sa[n] * l,
          lv = this.by[n],
          lx = this.bx[n] * l * asg;
        // what bends a knot out bends the two before it back, as it must, or the sheet would swim: the held ones do not give
        const ex = P[a] + (dx * c + (ay * dz - az * dy) * sn) * lv + ax * lx - P[o],
          ey = P[a + 1] + (dy * c + (az * dx - ax * dz) * sn) * lv + ay * lx - P[o + 1],
          ez = P[a + 2] + (dz * c + (ax * dy - ay * dx) * sn) * lv + az * lx - P[o + 2],
          wo = n < n2 + nu ? ks : n < n2 + 2 * nu ? ks / 5 : ks / 6,
          wa = n < n2 + nu ? 0 : wo * 2,
          wb = n < n2 + 2 * nu ? 0 : wo;
        P[o] += ex * wo;
        P[o + 1] += ey * wo;
        P[o + 2] += ez * wo;
        P[a] -= ex * wa;
        P[a + 1] -= ey * wa;
        P[a + 2] -= ez * wa;
        P[b] += ex * wb;
        P[b + 1] += ey * wb;
        P[b + 2] += ez * wb;
      }
      // nothing stretches
      for (let j = 2; j < nv; j++)
        for (let i = 0; i < nu; i++) {
          const n = j * nu + i,
            o = n * 3;
          tisLink(P, o, o - nu * 3, this.lv[n], j === 2 ? 1 : 0.62, 1);
          if (i < nu - 1) {
            tisLink(P, o, o + 3, this.lu[n], 0.5, 0.9);
            if (j < nv - 1) {
              tisLink(P, o, o + nu * 3 + 3, this.la[n], 0.5, 0.5);
              tisLink(P, o + 3, o + nu * 3, this.lb[n], 0.5, 0.5);
            }
          }
        }
      // nor is any of it farther from its root than it can be; and what the body under it says comes last, or the two would quarrel for ever
      for (let n = n2; n < N; n++) {
        tisTaut(P, n * 3, (nu + (n % nu)) * 3, this.te[n]);
        if (s.keep(P, n * 3, this.th[n] * 0.5 + 0.0008, this.hole) > 0) C[n] = 1;
      }
    }
    const ih = 1 / h;
    for (let n = n2; n < N; n++) {
      const o = n * 3;
      // what lies against the body does not bounce off it: wet things cling
      const k = C[n] ? 0.2 * ih : ih;
      V[o] = clamp((P[o] - Q[o]) * k, -7, 7);
      V[o + 1] = clamp((P[o + 1] - Q[o + 1]) * k, -7, 7);
      V[o + 2] = clamp((P[o + 2] - Q[o + 2]) * k, -7, 7);
    }
    return false;
  }
  // its knots, into the picture the shader reads. The held rows are drawn where they are, under the skin; the rest a hair nearer the eye
  out(C) {
    const { p: P, nu, nv } = this;
    for (let j = 0; j < nv; j++)
      for (let i = 0, o = (this.row + j) * TIS_CW * 4, n = j * nu * 3; i < nu; i++, o += 4, n += 3) {
        C[o] = P[n];
        C[o + 1] = P[n + 1];
        C[o + 2] = P[n + 2];
        C[o + 3] = j < 2 ? 0 : 1;
      }
    this.head(C, this.hole ? this.site.row : -1);
  }
  // what the shader must know of the whole piece. st: the wound it lies down in (TisSite.row), or -1
  head(C, st) {
    const o = (this.row * TIS_CW + 8) * 4;
    C[o] = this.nu;
    C[o + 1] = this.nv;
    C[o + 2] = this.fade;
    C[o + 3] = this.sg;
    C[o + 4] = this.seed + this.site.tag;
    C[o + 5] = this.p1;
    C[o + 6] = this.p2;
    C[o + 7] = this.jig;
    C[o + 8] = st;
    C[o + 9] = 1;
    C[o + 10] = this.fo;
    C[o + 11] = this.fw;
  }
}
TisSheet.rb = new Float32Array(TIS_SN * 3); // where the knots lay in the modelling pose, what each is painted with, and the lines of the fine net: all of it only while one is made
TisSheet.kp = new Float32Array(TIS_SN * 16);
TisSheet.q = new Float32Array(16);
TisSheet.pc = [0, 0];
TisSheet.tp = {};
TisSheet.rw = new Float32Array(TIS_SR);
TisSheet.ul = new Float32Array(32);
TisSheet.vl = new Float32Array(32);
TisSheet.rg = new Float32Array(96);
// two knots of P kept l apart: a moves by wa of what is wrong, the other by the rest, k how firmly
function tisLink(P, a, b, l, wa, k) {
  const dx = P[b] - P[a],
    dy = P[b + 1] - P[a + 1],
    dz = P[b + 2] - P[a + 2],
    d = Math.sqrt(dx * dx + dy * dy + dz * dz);
  if (d < 1e-7) return;
  const e = ((d - l) / d) * k,
    ea = e * wa,
    eb = e * (1 - wa);
  P[a] += dx * ea;
  P[a + 1] += dy * ea;
  P[a + 2] += dz * ea;
  P[b] -= dx * eb;
  P[b + 1] -= dy * eb;
  P[b + 2] -= dz * eb;
}
// how much of the way a hanging thing goes at once with the skin that holds it: dr of it, but in one frame no more than l is left behind, or a limb that is
// flung would draw it out into a thread. d2: the square of how far the skin went
const tisGo = (dr, d2, l) => (d2 > 1e-8 ? max(dr, 1 - l / Math.sqrt(d2)) : dr);
// when the skin that holds it has hardly moved for a second (n frames), what hangs has done its swinging: it is let settle, and no shine on it trembles
const tisCalm = n => (n > 45 ? 18 * smooth(45, 120, n) : 0);
// knot a comes no farther than l from b, which does not give
function tisTaut(P, a, b, l) {
  const dx = P[a] - P[b],
    dy = P[a + 1] - P[b + 1],
    dz = P[a + 2] - P[b + 2],
    d2 = dx * dx + dy * dy + dz * dz;
  if (d2 <= l * l) return;
  const e = l / Math.sqrt(d2);
  P[a] = P[b] + dx * e;
  P[a + 1] = P[b + 1] + dy * e;
  P[a + 2] = P[b + 2] + dz * e;
}
// ───── a film: the thin wet sheet that binds hide to meat, still holding to both sides of the wound. As they part it is drawn out, and goes: first in
// slits, then in strings, and then most of those let go. Its knots lie in rows from the one side to the other, the first and the last held fast
class TisFilm extends TisSheet {
  constructor(row) {
    super(row);
    this.kind = 3;
    this.ps = 2;
  }
  // o: u0 u1: from where to where along the wound (-1 to 1), dep: how far down it holds (a share of the depth there), slack: how much longer than the way
  // across, waist: how much narrower half way, tear: how far it gives way in the end (0 whole … 1 gone), in: seconds for that, thick: how much it hides
  make(site, o, rnd) {
    const nu = (this.nu = o.nu || 7),
      nv = (this.nv = o.nv || 6),
      N = nu * nv,
      an = site.h.an,
      s = site.s,
      A = this.A,
      P = this.p,
      X = [0, 0, 0],
      wob = [rnd() * TAU, rnd() * TAU];
    this.site = site;
    this.age = 0;
    this.fade = 1;
    this.flesh = true;
    this.jig = 0;
    this.soft = 0;
    this.sg = 1;
    this.seed = rnd();
    this.tear = o.tear;
    this.in = o.in || 0.4;
    this.p1 = 0;
    this.p2 = o.thick || 1;
    this.fo = this.fw = 0;
    this.grav = 0.7;
    // where it holds: on either wall, at its own depth, a little unevenly
    for (let e = 0; e < 2; e++)
      for (let i = 0; i < nu; i++) {
        const u = lerp(o.u0, o.u1, i / (nu - 1)),
          sd = e ? 1 : -1,
          dep = o.dep * (1 + 0.35 * sin(i * 1.3 + wob[e])),
          hw = site.half(u) * (1 - 0.8 * dep) + 0.0006,
          x = lerp(site.mid(u), site.floorX(u), dep) + sd * hw,
          d = site.deep(u) * dep;
        if (!site.drop(x, u * site.L, site.h0)) return false;
        A.set(e * nu + i, an, d, -s[0] * sd * hw, -s[1] * sd * hw, -s[2] * sd * hw, site.nn);
        A.press(e * nu + i, site.h);
        A.at(e * nu + i, site.h, 0);
      }
    // how it would lie, spread out: that is how long its threads are. Between its two ends it is narrower
    const at = (i, j, out) => {
        const f = j / (nv - 1),
          w = sin(PI * f) * o.waist,
          g = i / (nu - 1),
          k = clamp((g + (0.5 - g) * w) * (nu - 1), 0, nu - 1.001),
          a = k | 0,
          t = k - a;
        for (let c = 0; c < 3; c++) out[c] = lerp(lerp(A.x[a * 3 + c], A.x[a * 3 + 3 + c], t), lerp(A.x[(nu + a) * 3 + c], A.x[(nu + a) * 3 + 3 + c], t), f);
        return out;
      },
      Y = [0, 0, 0],
      D = (i, j, i1, j1) => vlen(vsub(at(i, j, X), at(i1, j1, Y)));
    let wid = 0,
      len = 0;
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const n = j * nu + i;
        this.lu[n] = i < nu - 1 ? D(i, j, i + 1, j) * 1.02 : 0;
        this.lv[n] = j ? max(0.0004, D(i, j, i, j - 1) * o.slack) : 0;
        if (j === 0) wid += this.lu[n];
        if (i === nu >> 1) len += this.lv[n];
        this.th[n] = 0;
      }
    this.of = null;
    if (!this.net(o.sub || 2, 2, wid, len)) return false;
    // it starts folded up between the lips
    site.pose();
    for (let i = 0; i < nu * 2; i++) {
      A.at(i, site.h, site.shut);
      for (let c = 0; c < 3; c++) this.ax[i * 3 + c] = A.x[i * 3 + c];
    }
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        at(i, j, X);
        const n = (j * nu + i) * 3,
          f = sin((PI * j) / (nv - 1));
        for (let c = 0; c < 3; c++) {
          P[n + c] = X[c] - site.N[c] * 0.004 * f;
          this.v[n + c] = 0;
        }
      }
    this.on = true;
    return true;
  }
  // its vertices: a plain net seen from both sides, sub to each piece between two knots, wid across and len along, of kind kd
  net(sub, kd, wid, len) {
    const cu = (this.nu - 1) * sub,
      cv = (this.nv - 1) * sub,
      nU = cu + 1,
      NT = nU * (cv + 1),
      vn = NT * 2,
      B = TisBuf,
      v0 = B.take(vn, Tissue.all),
      I = this.ix,
      Pt = TisFilm.pt || (TisFilm.pt = tisPaint([0.3, 0.05, 0.04], { rough: 0.2, coat: 1 }));
    if (v0 < 0) return false;
    this.v0 = v0;
    this.vn = vn;
    B.md = 0;
    B.kd = kd;
    B.row = this.row;
    let ni = 0;
    for (let c = 0; c <= cv; c++)
      for (let a = 0; a < nU; a++) {
        const v = v0 + c * nU + a,
          g = a / cu,
          f = c / cv,
          am = g * wid,
          bm = f * len,
          e = min(g, 1 - g) * wid,
          b = (kd === 6 ? f : min(f, 1 - f)) * len; // from the end it holds by
        B.put(v, a / sub, c / sub, 0, 0, 0, 0, 1, Pt, 1, am, bm, am, b, 2, e, 0, 0);
        B.put(v + NT, a / sub, c / sub, 0, 0, 0, 0, -1, Pt, 1, am, bm, am, b, 2, e, 0, 0);
        if (a && c) {
          const p = v - nU - 1,
            q = v - nU,
            w = v - 1;
          for (const [x, y, z] of [[p, q, v], [p, v, w]]) {
            I[ni++] = x;
            I[ni++] = y;
            I[ni++] = z;
            I[ni++] = x + NT;
            I[ni++] = z + NT;
            I[ni++] = y + NT;
          }
        }
      }
    this.ni = ni;
    B.send(v0, vn);
    return true;
  }
  // or the thin fat skin a loop of gut hangs by: it fills the loop from the one leg to the other, and lies wherever they lie (lay, from TisChain.out)
  web(site, gut, rnd) {
    this.nu = 5;
    this.nv = 6;
    this.site = site;
    this.age = this.jig = this.soft = this.p1 = this.fo = this.fw = 0;
    this.fade = this.sg = this.p2 = 1;
    this.flesh = true;
    this.seed = rnd();
    if (!this.net(R.q > 1 ? 3 : 2, 6, gut.r[0] * 3.2, gut.len * 0.46)) return false;
    this.of = gut;
    gut.web = this;
    this.on = true;
    return true;
  }
  lay(C) {
    const { p: P, nu, nv, of: G } = this,
      K = G.p,
      N = this.site.N,
      T = this.site.T;
    for (let j = 0; j < nv; j++) {
      const f = j / (nv - 1),
        s = 0.3 + f * (G.n * 0.5 - 1.15),
        a = s | 0,
        t = s - a,
        b = G.n - 1 - a,
        ph = j * 1.7 + this.seed * 9;
      for (let i = 0; i < nu; i++) {
        const g = i / (nu - 1),
          n = (j * nu + i) * 3,
          w = g * (1 - g) * 0.02 * sin(ph + i * 0.9) * (1 - f), // never quite flat
          z = g * (1 - g) * 0.012 * cos(ph * 1.3 - i);
        for (let c = 0; c < 3; c++) P[n + c] = lerp(lerp(K[a * 3 + c], K[a * 3 + 3 + c], t), lerp(K[b * 3 + c], K[b * 3 - 3 + c], t), g) + N[c] * w + T[c] * z;
      }
    }
    this.fade = G.fade;
    this.put(C);
  }
  pin(k, n, ride) {
    if (this.of) return;
    const A = this.A,
      s = this.site,
      nu = this.nu,
      P = this.p,
      X = this.ax,
      L = (this.nv - 1) * nu;
    if (k === 0) {
      for (let i = 0; i < nu * 2; i++) {
        if (s.fresh > 0) A.press(i, s.h);
        A.at(i, s.h, s.shut);
      }
      const jx = A.x[0] - X[0],
        jy = A.x[1] - X[1],
        jz = A.x[2] - X[2];
      this.go = tisGo(0.9, jx * jx + jy * jy + jz * jz, 0.006);
      if (ride || jx * jx + jy * jy + jz * jz > 0.09) {
        for (let q = nu * 3; q < L * 3; q += 3) {
          P[q] += jx;
          P[q + 1] += jy;
          P[q + 2] += jz;
        }
        this.v.fill(0);
        for (let i = 0; i < nu * 6; i++) X[i] = A.x[i];
      }
    }
    const f = 1 / (n - k);
    for (let i = 0; i < nu * 2; i++) {
      const o = i * 3,
        q = (i < nu ? i : L + i - nu) * 3,
        far = i < nu ? 0 : 1;
      for (let c = 0; c < 3; c++) {
        const d = (A.x[o + c] - X[o + c]) * f;
        X[o + c] += d;
        P[q + c] = X[o + c];
        // the rest goes with whichever side is nearer
        for (let j = 1; j < this.nv - 1; j++) {
          const w = far ? j / (this.nv - 1) : 1 - j / (this.nv - 1);
          P[(j * nu + (i % nu)) * 3 + c] += d * w * this.go;
        }
      }
    }
  }
  step(h, it) {
    if (this.of) return false;
    const { p: P, q: Q, v: V, nu, nv } = this,
      a = nu * 3,
      z = (nv - 1) * nu * 3,
      g = 9.8 * this.grav * h,
      dm = Math.exp(-9 * h);
    for (let o = a; o < z; o += 3) {
      Q[o] = P[o];
      Q[o + 1] = P[o + 1];
      Q[o + 2] = P[o + 2];
      P[o] += V[o] * dm * h;
      P[o + 1] += (V[o + 1] * dm - g) * h;
      P[o + 2] += V[o + 2] * dm * h;
    }
    for (let k = 0; k < it; k++)
      for (let j = 1; j < nv; j++)
        for (let i = 0; i < nu; i++) {
          const n = j * nu + i,
            o = n * 3;
          tisLink(P, o, o - a, this.lv[n], j === nv - 1 ? 0 : j === 1 ? 1 : 0.5, 0.9);
          if (i < nu - 1 && j < nv - 1) tisLink(P, o, o + 3, this.lu[n], 0.5, 0.5);
        }
    const ih = 1 / h;
    for (let o = a; o < z; o++) V[o] = clamp((P[o] - Q[o]) * ih, -4, 4);
    // it gives way as it is drawn out
    const e = min(1, this.age / this.in);
    this.p1 = this.tear * e * (2 - e);
    return false;
  }
  out(C) {
    if (!this.of) this.put(C);
  }
  put(C) {
    const { p: P, nu, nv } = this;
    for (let j = 0; j < nv; j++)
      for (let i = 0, o = (this.row + j) * TIS_CW * 4, n = j * nu * 3; i < nu; i++, o += 4, n += 3) {
        C[o] = P[n];
        C[o + 1] = P[n + 1];
        C[o + 2] = P[n + 2];
        C[o + 3] = 1;
      }
    this.head(C, this.site.row);
  }
}
// ───── a strand tied at one end or both: a thread, a yarn, a string of flesh across a gape, a fibre of muscle, a loop of gut. A line of knots, and round it
// a smooth skin of rings the shader stands on the curve through them
const TIS_CN = 14,
  TIS_CK = 12,
  TIS_CV = 620, // the most vertices a strand has, and the most corners of triangles
  TIS_CI = 3400;
class TisChain {
  constructor(row) {
    const N = TIS_CN;
    this.row = row;
    this.p = new Float32Array(N * 3);
    this.q = new Float32Array(N * 3);
    this.v = new Float32Array(N * 3);
    this.r = new Float32Array(N); // how thick, slack
    this.l = new Float32Array(N); // how long each piece is, slack
    this.ro = new Float32Array(N * 3); // where each knot would stand if it were stiff, from its tie, in the wound's frame
    this.kr = new Float32Array(N); // and how stiff it is there
    this.lie = new Float32Array(N); // how surely a loop of gut lies on something there
    this.A = new TisTies(2);
    this.ax = new Float32Array(6);
    this.ix = new Uint16Array(TIS_CI);
    this.on = false;
    this.kind = 1;
    this.v0 = this.vn = this.ni = 0;
  }
  // o: n knots, K sides, a: [x, y, depth, shut] of the first tie in the wound's plane, b: the same for the other end or null, len: slack length (else what it
  // spans now), r(f): radius along it, paint(f), st: how hard it resists being drawn out (1 not at all), brk: parts when drawn out by this much, weak: where,
  // rest(k) → [x, y, h] where knot k stands from the first tie and stiff(f): how firmly, grav, damp, drag, hole: may lie inside the wound, flesh,
  // is: what the fragment shader takes it for (2 wet string, 4 muscle, 5 molten, 6 gut, 8 vessel or sinew, 10 yarn, 0 plain), p1 p2: numbers for it,
  // sub: rings to a piece, cool: seconds a molten thread takes to go dark, wide(f): how much wider than thick it is there (0 round … 1 four times),
  // tube: it is hollow, and its free end open, lump: how uneven its end is, feed: seconds it takes to be drawn out to its length, push: rest and stiff only
  // hold while it is drawn out, and then it falls as it likes, apart: it lies over itself and over others like it, beat: a heart drives it
  make(site, o, rnd) {
    const n = (this.n = o.n),
      K = (this.K = min(TIS_CK, o.K || 4)),
      A = this.A,
      an = site.h.an,
      s = site.s,
      P = this.p;
    this.site = site;
    this.age = 0;
    this.fade = 1;
    this.flesh = !!o.flesh;
    this.grav = o.grav === undefined ? 1 : o.grav;
    this.damp = o.damp === undefined ? 2.5 : o.damp;
    this.drag = o.drag === undefined ? 0.5 : o.drag;
    this.go = 1;
    this.idle = 0;
    this.st = o.st === undefined ? 1 : o.st;
    this.brk = o.brk || 0;
    this.weak = o.weak === undefined ? (n / 2) | 0 : o.weak;
    this.cut = -1;
    this.hole = !!o.hole;
    this.ps = this.hole ? (o.is === 2 ? 2 : 1) : 0;
    this.two = !!o.b;
    this.thin = o.thin || 0;
    this.tip = o.tip === undefined ? 0.25 : o.tip;
    this.seed = rnd();
    this.p1 = o.p1 || 0;
    this.p2 = o.p2 || 0;
    this.cool = o.cool || 0;
    this.life = o.life || 0;
    this.feed = o.feed || 0;
    this.beat = o.beat ? 1 : 0;
    this.pu = 0;
    this.push = !!o.push;
    this.apart = !!o.apart;
    this.gut = o.is === 6;
    this.web = null;
    this.lie.fill(0);
    const tie = (k, q) => {
      if (!site.drop(q[0], q[1], site.h0)) return false;
      const g = q[3] || 0,
        m = site.mid(q[1] / site.L),
        d = q[0] > m ? -1 : 1; // drawn in towards the middle line while the wound is shut
      A.set(k, an, q[2] || 0, s[0] * d * g, s[1] * d * g, s[2] * d * g, q[2] > 0.004 ? site.nn : null);
      A.press(k, site.h);
      A.at(k, site.h, site.shut);
      return true;
    };
    if (!tie(0, o.a) || (o.b && !tie(1, o.b))) return false;
    for (let c = 0; c < 6; c++) this.ax[c] = A.x[c];
    site.pose();
    let span = 0;
    for (let k = 0; k < n; k++) {
      const f = k / (n - 1),
        q = o.rest ? o.rest(k, f) : null;
      for (let c = 0; c < 3; c++) {
        // what is tied at both ends and stiff stands straight across: when it parts, each half still stands out from its own wall
        this.ro[k * 3 + c] = q ? q[c] : o.b && o.stiff ? (c < 2 ? o.b[c] - o.a[c] : (o.a[2] || 0) - (o.b[2] || 0)) * f : 0;
        P[k * 3 + c] = (o.b ? lerp(A.x[c], A.x[3 + c], f) : A.x[c]) + (q ? site.S[c] * q[0] + site.T[c] * q[1] + site.N[c] * q[2] : o.b ? 0 : -site.N[c] * 0.001 * k);
        this.q[k * 3 + c] = P[k * 3 + c];
        this.v[k * 3 + c] = o.kick ? o.kick[c] * f * (0.5 + rnd()) : 0;
      }
      this.kr[k] = o.stiff ? o.stiff(f) : 0;
      this.r[k] = o.r(f, k);
      if (k) span += hyp(P[k * 3] - P[k * 3 - 3], P[k * 3 + 1] - P[k * 3 - 2], P[k * 3 + 2] - P[k * 3 - 1]);
    }
    const len = o.len || span;
    this.len = 0;
    for (let k = 0; k < n - 1; k++) this.len += this.l[k] = max(0.0008, len / (n - 1)) * (o.seg ? o.seg(k) : 1);
    // its skin: rings of K round it, `sub` to each piece, and each end closed with a rounded cap, or left open where it is a tube. What it is made of
    // does not change
    const sub = o.sub || (K > 5 ? 3 : 2),
      nr = (n - 1) * sub + 1,
      K1 = K + 1,
      caps = K > 5 ? 3 : 2,
      vn = (nr + caps + (o.tube ? 6 : caps)) * K1,
      B = TisBuf,
      v0 = B.take(vn, Tissue.all),
      I = this.ix,
      seg = max(0.0008, len / (n - 1)),
      rm = o.r(0.5, (n / 2) | 0),
      out = [],
      jut = [];
    if (v0 < 0 || vn > TIS_CV) return false;
    this.v0 = v0;
    this.vn = vn;
    B.md = 1;
    B.kd = o.is || 0;
    B.row = this.row;
    // never quite round, and its end never quite even
    const oa = rnd() * TAU,
      ok = o.oval === undefined ? 0.08 : o.oval;
    for (let j = 0; j <= K; j++) {
      out.push(j === K ? out[0] : 1 + ok * cos(2 * (j / K) * TAU + oa) + (rnd() - 0.5) * ok);
      jut.push(j === K ? jut[0] : 1 + (o.lump || 0) * (rnd() * 2 - 1));
    }
    let ni = 0,
      ring = 0;
    const lay = (sp, sc, axl, nr_, na_, sd = 1) => {
      const f = sp / (n - 1),
        k = min(n - 1, round(sp)),
        k0 = min(n - 2, sp | 0),
        r0 = lerp(this.r[k0], this.r[k0 + 1], sp - k0),
        Pt = o.paint(f, k),
        br = 0.92 + 0.16 * rnd(),
        at = sp * seg + axl * r0,
        e = this.two && B.kd !== 2 ? 1 : (n - 1 - sp) * seg - (axl > 0 ? 0 : axl * r0),
        wd = o.wide ? clamp(o.wide(f), 0, 1) : 0,
        b = v0 + ring * K1;
      // the seam runs along its underside; round a gut the way is told from the side that is opposite to it
      for (let j = 0; j < K1; j++) {
        const a = (j / K - (B.kd === 6 ? 0.5 : 0)) * rm * TAU;
        B.put(b + j, sp, (j / K) * TAU + PI, sc * out[j], axl > 0 ? axl * jut[j] : axl, nr_, na_, wd, Pt, br, a, at, a, at, sd, e, 0, 0);
      }
      if (ring)
        for (let j = 0; j < K; j++) {
          const a = b - K1 + j;
          I[ni++] = a;
          I[ni++] = a + 1;
          I[ni++] = a + K1 + 1;
          I[ni++] = a;
          I[ni++] = a + K1 + 1;
          I[ni++] = a + K1;
        }
      ring++;
    };
    if (caps > 2) {
      lay(0, 0.02, -1, 0, -1);
      lay(0, 0.55, -0.83, 0.55, -0.83);
      lay(0, 0.88, -0.48, 0.88, -0.48);
    } else {
      lay(0, 0.02, -1, 0, -1);
      lay(0, 0.72, -0.7, 0.72, -0.7);
    }
    const z = n - 1;
    for (let k = 0; k < nr - (o.tube ? 1 : 0); k++) lay(k / sub, 1, 0, 1, 0);
    if (o.tube) {
      // the wall turns in over its broken edge, and runs back down inside
      lay(z, 1.02, 0, 0.9, 0.4);
      lay(z, 0.94, 0.16, 0.3, 0.95);
      lay(z, 0.76, 0.17, -0.3, 0.95);
      lay(z, 0.66, 0.02, -0.95, 0.3, -1);
      lay(z - 0.3, 0.62, 0, -1, 0, -1);
      lay(z - 0.8, 0.5, 0, -1, 0, -1);
      lay(z - 0.95, 0.02, 0, 0, 1, -1);
    } else if (caps > 2) {
      lay(z, 0.88, 0.48, 0.88, 0.48);
      lay(z, 0.55, 0.83, 0.55, 0.83);
      lay(z, 0.02, 1, 0, 1);
    } else {
      lay(z, 0.72, 0.7, 0.72, 0.7);
      lay(z, 0.02, 1, 0, 1);
    }
    this.ni = ni;
    B.send(v0, vn);
    if (this.apart) site.fat.push(this);
    this.on = true;
    return true;
  }
  pin(k, n, ride) {
    const A = this.A,
      s = this.site,
      P = this.p,
      X = this.ax,
      m = this.n;
    if (k === 0) {
      for (let i = 0; i < (this.two ? 2 : 1); i++) {
        if (s.fresh > 0) A.press(i, s.h);
        A.at(i, s.h, s.shut);
      }
      const jx = A.x[0] - X[0],
        jy = A.x[1] - X[1],
        jz = A.x[2] - X[2];
      this.go = ride ? 1 : tisGo(this.drag, jx * jx + jy * jy + jz * jz, this.two ? 0.005 : 0.012);
      this.idle = jx * jx + jy * jy + jz * jz > 6e-6 ? 0 : this.idle + 1;
      if (jx * jx + jy * jy + jz * jz > 0.09) {
        for (let i = 0; i < m; i++) {
          P[i * 3] += jx;
          P[i * 3 + 1] += jy;
          P[i * 3 + 2] += jz;
        }
        for (let i = 0; i < 6; i++) X[i] = A.x[i];
        this.v.fill(0);
      }
    }
    const f = 1 / (n - k),
      dr = this.go,
      dx = (A.x[0] - X[0]) * f,
      dy = (A.x[1] - X[1]) * f,
      dz = (A.x[2] - X[2]) * f;
    // each half goes with the end it still hangs on
    const half = this.two && this.cut >= 0 ? this.cut : m - 1;
    for (let i = 1; i < m; i++) {
      const o = i * 3;
      if (i > half && this.two) {
        P[o] += (A.x[3] - X[3]) * f * dr;
        P[o + 1] += (A.x[4] - X[4]) * f * dr;
        P[o + 2] += (A.x[5] - X[5]) * f * dr;
      } else {
        P[o] += dx * dr;
        P[o + 1] += dy * dr;
        P[o + 2] += dz * dr;
      }
    }
    for (let c = 0; c < (this.two ? 6 : 3); c++) X[c] += (A.x[c] - X[c]) * f;
    P[0] = X[0];
    P[1] = X[1];
    P[2] = X[2];
    if (this.two) {
      const o = (m - 1) * 3;
      P[o] = X[3];
      P[o + 1] = X[4];
      P[o + 2] = X[5];
    }
  }
  step(h, it) {
    const { p: P, q: Q, v: V, n, site: s, l: L } = this,
      C = tisTouch.fill(0),
      g = 9.8 * this.grav * h,
      dm = Math.exp(-(this.damp + tisCalm(this.idle)) * h),
      S = s.S,
      T = s.T,
      Nn = s.N,
      last = this.two ? n - 1 : n;
    for (let i = 1; i < last; i++) {
      const o = i * 3;
      Q[o] = P[o];
      Q[o + 1] = P[o + 1];
      Q[o + 2] = P[o + 2];
      V[o] *= dm;
      V[o + 1] = V[o + 1] * dm - g;
      V[o + 2] *= dm;
      P[o] += V[o] * h;
      P[o + 1] += V[o + 1] * h;
      P[o + 2] += V[o + 2] * h;
    }
    let len = 0,
      slack = 0;
    // it is drawn out of the wound by what parts the wound, not there all at once
    const fd = this.feed && this.age < this.feed ? 0.18 + 0.82 * smooth(0, this.feed, this.age) : 1,
      hold = this.push ? max(0, 1 - this.age / (this.feed * 1.35)) : 1;
    for (let k = 0; k < it; k++) {
      for (let i = 1; i < last; i++) {
        const kr = this.kr[i] * hold;
        if (kr <= 0) continue;
        // what is stiff stands the way it was made, however the body turns
        const o = i * 3,
          R0 = this.ro,
          a = i > this.cut && this.cut >= 0 && this.two ? (n - 1) * 3 : 0,
          x = R0[o] - R0[a],
          y = R0[o + 1] - R0[a + 1],
          z = R0[o + 2] - R0[a + 2];
        P[o] += (P[a] + (S[0] * x + T[0] * y + Nn[0] * z) * fd - P[o]) * kr;
        P[o + 1] += (P[a + 1] + (S[1] * x + T[1] * y + Nn[1] * z) * fd - P[o + 1]) * kr;
        P[o + 2] += (P[a + 2] + (S[2] * x + T[2] * y + Nn[2] * z) * fd - P[o + 2]) * kr;
      }
      for (let i = 0; i < n - 1; i++) {
        if (i === this.cut) continue;
        const o = i * 3,
          a = i === 0 ? 0 : i === n - 2 && this.two ? 1 : 0.5,
          st = this.cut >= 0 ? 1 : i === this.weak ? this.st * 0.45 : this.st;
        tisLink(P, o, o + 3, L[i] * fd, a, st);
      }
      if (this.apart) tisApart(this, last);
      for (let i = 1; i < last; i++) if (s.keep(P, i * 3, this.r[i] + 0.0006, this.hole) > 0) C[i] = 1;
      if (this.gut) tisOver(this, C);
    }
    if (this.gut) for (let i = 1; i < last; i++) this.lie[i] += (C[i] - this.lie[i]) * 0.12;
    // a limb that is flung leaves the free end behind, and those few turns do not reach it: what is still too long is taken up from the tie outward, for
    // flesh gives a little and no more
    const whole = this.two && this.cut < 0,
      far = whole ? n >> 1 : this.two ? this.cut : n - 1,
      give = whole ? max(1.1, (hyp(P[n * 3 - 3] - P[0], P[n * 3 - 2] - P[1], P[n * 3 - 1] - P[2]) / this.len) * 1.15) : 1.1;
    for (let i = 1; i <= far; i++) tisTaut(P, i * 3, i * 3 - 3, L[i - 1] * fd * give);
    if (this.two) for (let i = n - 2; i > far; i--) tisTaut(P, i * 3, i * 3 + 3, L[i] * fd * give);
    const ih = 1 / h;
    for (let i = 1; i < last; i++) {
      const o = i * 3,
        k = C[i] ? 0.2 * ih : ih;
      V[o] = clamp((P[o] - Q[o]) * k, -7, 7);
      V[o + 1] = clamp((P[o + 1] - Q[o + 1]) * k, -7, 7);
      V[o + 2] = clamp((P[o + 2] - Q[o + 2]) * k, -7, 7);
    }
    // drawn out too far, it parts at its weakest place and both ends spring back
    if (this.brk && this.cut < 0) {
      for (let i = 0; i < n - 1; i++) {
        len += hyp(P[i * 3 + 3] - P[i * 3], P[i * 3 + 4] - P[i * 3 + 1], P[i * 3 + 5] - P[i * 3 + 2]);
        slack += L[i];
      }
      if (len > slack * this.brk) {
        this.cut = this.weak;
        return true;
      }
    }
    return false;
  }
  // its knots, into the picture the shader reads: where each is and how thick, and beside it a way across the strand that is carried along it without
  // twisting, with how far that knot is drawn towards the eye
  out(C) {
    const { p: P, n, r: Rr, l: L, site: s } = this,
      deep = this.hole,
      o0 = this.row * TIS_CW * 4,
      o1 = o0 + TIS_CW * 4;
    let rx = s.N[0],
      ry = s.N[1],
      rz = s.N[2];
    for (let k = 0; k < n; k++) {
      const a = (k > 0 && k - 1 !== this.cut ? k - 1 : k) * 3,
        c = (k < n - 1 && k !== this.cut ? k + 1 : k) * 3,
        q = k * 3;
      let tx = P[c] - P[a],
        ty = P[c + 1] - P[a + 1],
        tz = P[c + 2] - P[a + 2];
      const tl = 1 / (Math.sqrt(tx * tx + ty * ty + tz * tz) || 1);
      tx *= tl;
      ty *= tl;
      tz *= tl;
      const d = rx * tx + ry * ty + rz * tz;
      rx -= tx * d;
      ry -= ty * d;
      rz -= tz * d;
      let rl = Math.sqrt(rx * rx + ry * ry + rz * rz);
      if (rl < 1e-4) {
        // it runs straight along what we steered by: any other way will do
        rx = ty;
        ry = tz;
        rz = -tx;
        const e = rx * tx + ry * ty + rz * tz;
        rx -= tx * e;
        ry -= ty * e;
        rz -= tz * e;
        rl = Math.sqrt(rx * rx + ry * ry + rz * rz) || 1;
      }
      rx /= rl;
      ry /= rl;
      rz /= rl;
      let pk = 1;
      if (this.gut) {
        // a gut is turned so that the side it hangs by looks into its loop: the vessels come round it from there
        const q1 = max(0, min(k, n - 1 - k) - 1) * 3,
          q2 = (n - 1) * 3 - q1,
          mx = (P[q1] + P[q2]) / 2 - P[q],
          my = (P[q1 + 1] + P[q2 + 1]) / 2 - P[q + 1],
          mz = (P[q1 + 2] + P[q2 + 2]) / 2 - P[q + 2],
          e = mx * tx + my * ty + mz * tz,
          ux = mx - tx * e,
          uy = my - ty * e,
          uz = mz - tz * e,
          ul = Math.sqrt(ux * ux + uy * uy + uz * uz) || 1,
          m = smooth(0.25, 0.8, ul / Rr[k]) / ul;
        rx = rx * (1 - m * ul) - ux * m;
        ry = ry * (1 - m * ul) - uy * m;
        rz = rz * (1 - m * ul) - uz * m;
        rl = 1 / (Math.sqrt(rx * rx + ry * ry + rz * rz) || 1);
        rx *= rl;
        ry *= rl;
        rz *= rl;
        pk = tisNear(this, k, tx, ty, tz, rx, ry, rz);
      }
      // drawn out it thins; a free end tapers
      const la = k > 0 && k - 1 !== this.cut ? hyp(P[q] - P[q - 3], P[q + 1] - P[q - 2], P[q + 2] - P[q - 1]) / L[k - 1] : 0,
        lb = k < n - 1 && k !== this.cut ? hyp(P[q + 3] - P[q], P[q + 4] - P[q + 1], P[q + 5] - P[q + 2]) / L[k] : 0,
        str = la && lb ? (la + lb) / 2 : la || lb || 1,
        end = k === n - 1 && !this.two ? this.tip : 1,
        x = P[q],
        y = P[q + 1],
        z = P[q + 2],
        o = o0 + k * 4,
        b = o1 + k * 4;
      C[o] = x;
      C[o + 1] = y;
      C[o + 2] = z;
      C[o + 3] = (Rr[k] / Math.sqrt(max(0.4, str))) * end * (1 + 0.28 * this.pu * (k / n));
      C[b] = rx;
      C[b + 1] = ry;
      C[b + 2] = rz;
      C[b + 3] = pk;
    }
    const o = o0 + 14 * 4;
    C[o] = n;
    C[o + 1] = this.cut;
    C[o + 2] = this.thin;
    C[o + 3] = this.fade;
    C[o + 4] = this.seed + s.tag;
    C[o + 5] = this.cool ? max(0, 1 - this.age / this.cool) : this.p1;
    C[o + 6] = this.p2;
    C[o + 7] = this.hole ? s.row : -1;
    if (this.web && this.web.on && this.web.of === this) this.web.lay(C);
  }
}
// a gut is kept off the body where its curve really runs, for that cuts the corners its knots make: over the edge of a lip it would sink into it
function tisOver(a, C) {
  const P = a.p,
    M = tisOver.m,
    n = a.n;
  for (let i = 1; i < n - 1; i++)
    for (let h = 0; h < (i < n - 2 ? 2 : 1); h++) {
      const o = i * 3;
      for (let c = 0; c < 3; c++) M[c] = h ? (P[o - 3 + c] + 23 * (P[o + c] + P[o + 3 + c]) + P[o + 6 + c]) / 48 : (P[o - 3 + c] + 4 * P[o + c] + P[o + 3 + c]) / 6;
      const x = M[0],
        y = M[1],
        z = M[2];
      if (a.site.keep(M, 0, a.r[i] + 0.0006, i < 2 || i > n - 4 ? 1 : 2) <= 0) continue;
      for (let j = 0; j <= h; j++) {
        P[o + j * 3] += M[0] - x;
        P[o + j * 3 + 1] += M[1] - y;
        P[o + j * 3 + 2] += M[2] - z;
      }
      C[i] = 1;
    }
}
tisOver.m = [0, 0, 0];
// which side of knot k of a gut is pressed against another loop, or lies on the skin, and how closely: no light gets in there. Told in the plane across it (T
// the way it runs, r the side it is turned by), two numbers in one, as the shader unpacks them
function tisNear(a, k, tx, ty, tz, rx, ry, rz) {
  const P = a.p,
    N = a.site.N,
    o = k * 3,
    l = a.lie[k] * 0.75;
  let x = -N[0] * l,
    y = -N[1] * l,
    z = -N[2] * l;
  for (const b of a.site.fat) {
    if (!b.gut) continue;
    for (let j = 0; j < b.n; j++) {
      if (b === a && j > k - 3 && j < k + 3) continue;
      const q = j * 3,
        dx = b.p[q] - P[o],
        dy = b.p[q + 1] - P[o + 1],
        dz = b.p[q + 2] - P[o + 2],
        d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1,
        w = 1 - (d / (a.r[k] + b.r[j]) - 0.95) / 0.75;
      if (w <= 0) continue;
      const e = (min(1, w) * min(1, w) * 0.8) / d;
      x += dx * e;
      y += dy * e;
      z += dz * e;
    }
  }
  const f = x * rx + y * ry + z * rz,
    g = x * (ty * rz - tz * ry) + y * (tz * rx - tx * rz) + z * (tx * ry - ty * rx),
    m = 1 / max(1, Math.sqrt(f * f + g * g));
  return Math.round((f * m + 1) * 127.5) + 256 * Math.round((g * m + 1) * 127.5);
}
// a thick strand does not lie inside itself, nor in another that came out of the same wound
function tisApart(a, last) {
  const P = a.p,
    L = a.l;
  // nor does it kink: every second knot keeps its distance
  for (let i = 0; i < a.n - 2; i++) {
    const o = i * 3,
      l = (L[i] + L[i + 1]) * (a.age < a.feed ? 0.18 + 0.82 * smooth(0, a.feed, a.age) : 1) * 0.86,
      d = hyp(P[o + 6] - P[o], P[o + 7] - P[o + 1], P[o + 8] - P[o + 2]);
    if (d < l) tisLink(P, o, o + 6, l, i === 0 ? 0 : i === a.n - 3 ? 1 : 0.5, 0.6);
  }
  for (let i = 1; i < last; i++) {
    const o = i * 3;
    for (const b of a.site.fat) {
      const Q = b.p,
        j1 = b === a ? i - 3 : b.n;
      for (let j = b === a ? 0 : 1; j < j1; j++) {
        const q = j * 3,
          dx = P[o] - Q[q],
          dy = P[o + 1] - Q[q + 1],
          dz = P[o + 2] - Q[q + 2],
          rr = (a.r[i] + b.r[j]) * 0.98,
          d2 = dx * dx + dy * dy + dz * dz;
        if (d2 >= rr * rr || d2 < 1e-10) continue;
        const d = Math.sqrt(d2),
          e = ((rr - d) / d) * 0.45;
        P[o] += dx * e;
        P[o + 1] += dy * e;
        P[o + 2] += dz * e;
        if (j) {
          Q[q] -= dx * e;
          Q[q + 1] -= dy * e;
          Q[q + 2] -= dz * e;
        }
      }
    }
  }
}
// ───── things that keep their shape: a splinter, a flake of shell, a lip of torn plate, the broken end of a bone; and what is soft but heavy, as a lobe of
// liver, which only leans and quivers. Carried whole by the skin they stand in
class TisBit {
  constructor(row) {
    this.row = row;
    this.A = new TisTies(1);
    this.M = new Float32Array(12);
    this.ix = new Uint16Array(1200); // more if it needs more
    this.of = [0, 0, 0]; // how far what is soft leans now, how fast it moves, and where its tie was
    this.ov = [0, 0, 0];
    this.ox = [0, 0, 0];
    this.on = false;
    this.kind = 2;
    this.v0 = this.vn = this.ni = 0;
  }
  // build(sh) lays it out about the tie at x, y of the wound's plane: x across the wound, y along it, z out of the skin. o: is, p1, p2, hole, flesh,
  // grow: seconds in which it comes to its size, rise: metres it comes up out of the wound in that time, soft: how far it sags and sways, in metres,
  // cool: seconds in which something molten goes dark (p1 sinks)
  make(site, x, y, shut, build, o = {}) {
    if (!site.drop(x, y, site.h0)) return false;
    const A = this.A,
      sh = TisBit.sh,
      s = site.s,
      d = x > site.mid(y / site.L) ? -1 : 1;
    A.set(0, site.h.an, 0, s[0] * d * shut, s[1] * d * shut, s[2] * d * shut);
    sh.clear();
    const n = [A.n[0], A.n[1], A.n[2]],
      e1 = vnorm(vmad(s, n, -vdot(s, n))),
      e2 = vcross(e1, n),
      t0 = site.raised();
    // for what follows the skin: where that lies at another place of the wound's plane, how it faces there, in the piece's own frame, and how high it is over
    // that plane; h: how high the skin was found next to it, for on a body of many plates and folds there may be more than one skin under a place
    sh.h = TisSkin.hit.h;
    sh.at = (x, y, h, tol) => {
      if (!site.drop(x, y, h, tol)) return null;
      const m = TisSkin.hit.n,
        p = vsub(site.raised(), t0);
      return [vdot(p, e1), vdot(p, e2), vdot(p, n), vdot(m, e1), vdot(m, e2), vdot(m, n), TisSkin.hit.h];
    };
    build(sh);
    if (!o.normals) sh.normals();
    const P = sh.lp,
      N = sh.ln,
      W = sh.vt,
      B = TisBuf,
      vn = sh.nv,
      v0 = B.take(vn, Tissue.all);
    if (v0 < 0 || !vn || sh.ni > TIS_BI) return false;
    let z0 = 1e9,
      z1 = -1e9;
    for (let i = 0; i < vn * 3; i += 3) {
      if (P[i + 2] < z0) z0 = P[i + 2];
      if (P[i + 2] > z1) z1 = P[i + 2];
    }
    this.v0 = v0;
    this.vn = vn;
    B.md = 2;
    B.kd = o.is || 0;
    B.row = this.row;
    for (let v = 0, i = 0; v < vn; v++, i += 3) {
      const a = P[i],
        b = P[i + 1],
        c = P[i + 2],
        q = v * 4;
      B.put(v0 + v, e1[0] * a + e2[0] * b + n[0] * c, e1[1] * a + e2[1] * b + n[1] * c, e1[2] * a + e2[2] * b + n[2] * c, (c - z0) / max(1e-5, z1 - z0),
        e1[0] * N[i] + e2[0] * N[i + 1] + n[0] * N[i + 2], e1[1] * N[i] + e2[1] * N[i + 1] + n[1] * N[i + 2], e1[2] * N[i] + e2[2] * N[i + 1] + n[2] * N[i + 2], sh.paint(v), 1, sh.tf[v * 5], sh.tf[v * 5 + 1], W[q], W[q + 1], W[q + 2], W[q + 3], 0, 0);
    }
    if (sh.ni > this.ix.length) this.ix = new Uint16Array(sh.ni);
    // the wound's frame is a left-handed one: what goes round one way in it goes round the other way in the world
    for (let i = 0; i < sh.ni; i += 3) {
      this.ix[i] = sh.ix[i] + v0;
      this.ix[i + 1] = sh.ix[i + 2] + v0;
      this.ix[i + 2] = sh.ix[i + 1] + v0;
    }
    this.ni = sh.ni;
    B.send(v0, vn);
    this.site = site;
    this.fade = 1;
    this.age = 0;
    this.seed = o.seed === undefined ? (v0 % 97) / 97 : o.seed;
    this.p1 = o.p1 || 0;
    this.p2 = o.p2 || 0;
    this.flesh = !!o.flesh;
    this.hole = !!o.hole;
    this.ps = this.hole ? 1 : 0;
    this.grow = o.grow === undefined ? 0.14 : o.grow;
    this.rise = o.rise || 0;
    this.soft = o.soft || 0;
    this.cool = o.cool || 0;
    this.of.fill(0);
    this.ov.fill(0);
    this.ox[0] = 1e9;
    this.on = true;
    return true;
  }
  pin() {}
  step() {
    return false;
  }
  // what is soft hangs a little way down from where it would stand, lags behind when the body starts and swings on when it stops
  sway(dt) {
    const X = this.A.x,
      O = this.of,
      V = this.ov,
      Q = this.ox,
      far = Q[0] > 1e8 || (X[0] - Q[0]) * (X[0] - Q[0]) + (X[1] - Q[1]) * (X[1] - Q[1]) + (X[2] - Q[2]) * (X[2] - Q[2]) > 0.09,
      m = this.soft * 1.6;
    for (let c = 0; c < 3; c++) {
      if (!far) O[c] -= (X[c] - Q[c]) * 0.35;
      Q[c] = X[c];
      if (far || dt < 0.002) continue;
      const h = min(dt, 0.03);
      V[c] += ((c === 1 ? -this.soft : 0) - O[c]) * 240 * h;
      V[c] *= Math.exp(-7 * h);
      O[c] = clamp(O[c] + V[c] * h, -m, m);
    }
  }
  // it stands where its tie stands, and is turned as the skin there is turned
  out(C) {
    const A = this.A,
      s = this.site,
      M = this.M,
      o = this.row * TIS_CW * 4,
      g = this.grow > 0 && this.age < this.grow ? smooth(0, 1, this.age / this.grow) : 1,
      dn = this.rise * (1 - g);
    if (s.fresh > 0) A.press(0, s.h);
    A.mat(0, s.h, M);
    A.at(0, s.h, s.shut);
    for (let r = 0; r < 3; r++) {
      C[o + r * 4] = M[r * 4];
      C[o + r * 4 + 1] = M[r * 4 + 1];
      C[o + r * 4 + 2] = M[r * 4 + 2];
      C[o + r * 4 + 3] = A.x[r] - s.N[r] * dn;
      C[o + 20 + r] = this.of[r];
    }
    C[o + 12] = this.fade * (0.3 + 0.7 * g);
    C[o + 13] = this.hole ? s.row : -1;
    C[o + 14] = C[o + 15] = 0;
    C[o + 16] = this.seed + s.tag;
    C[o + 17] = this.cool ? this.p1 * max(0.1, 1 - this.age / this.cool) : this.p1;
    C[o + 18] = this.p2;
    C[o + 19] = C[o + 23] = 0;
  }
}
const TIS_BV = 2600, // the most vertices something stiff has, and the most corners of triangles
  TIS_BI = 15000;
TisBit.sh = new TisShape(TIS_BV, TIS_BI);
// ───── a lump knocked clean out: skin on one face, a rind of fat, torn flesh behind. It flies, lands, and lies there
const TIS_LS = 22,
  TIS_LR = 9;
class TisChunk {
  constructor(row) {
    this.row = row;
    this.ix = new Uint16Array(TIS_LS * TIS_LR * 6 + 60);
    this.x = [0, 0, 0];
    this.v = [0, 0, 0];
    this.w = [0, 0, 0];
    this.q = [0, 0, 0, 1];
    this.pts = new Float32Array(18);
    this.on = false;
    this.v0 = this.vn = this.ni = 0;
  }
  // o: a, b, c half sizes (c through the skin), skin: its paint, blood, u: what is inside it, as Tissue.inside has it for the shader, v
  make(site, o, rnd) {
    const sh = TisBit.sh,
      S = R.q > 1 ? TIS_LS : R.q ? 16 : 12,
      Rn = TIS_LR,
      // hide draws itself together as soon as nothing holds it: the piece is bent, up at two sides and down at the others
      c1 = 0.35 + 0.4 * rnd(),
      c2 = 0.15 + 0.35 * rnd(),
      w = [0, 0, 0, 0, 0, 0].map(() => rnd() * TAU),
      // its outline wanders, and so does its underside
      rim = a => 1 + 0.2 * sin(a + w[0]) + 0.15 * sin(2 * a + w[1]) + 0.12 * sin(3 * a + w[2]) + 0.05 * sin(5 * a + w[5]),
      low = a => 1 + 0.28 * sin(a + w[3]) + 0.2 * sin(2 * a + w[4]),
      // ring by ring from the middle of its skin over the edge to the middle of its raw side: how far out, how high, and how far from the edge of the skin
      Z = [[0.45, 0.34, 1], [0.82, 0.27, 1], [1, 0.12, 1], [1, 0.12, 0], [1.04, -0.04, -0.16], [1.04, -0.04, 0.1], [0.97, -0.38, 0.5], [0.6, -0.84, 1.1], [0.02, -1, 1.6]];
    sh.clear();
    const top = sh.put(0, 0, o.c * 0.36, 0, 0, o.skin, 1, 0, 0, 1, o.a);
    for (let i = 0; i < Rn; i++)
      for (let j = 0; j <= S; j++) {
        const a = (j / S) * TAU,
          k = rim(a) * Z[i][0],
          x = cos(a) * k * o.a,
          y = sin(a) * k * o.b,
          z = o.c * (Z[i][1] * (i > 5 ? low(a) : 1) + c1 * pow(x / o.a, 2) - c2 * pow(y / o.b, 2)),
          w = Z[i][2];
        sh.put(x, y, z, x, y, o.skin, 1, x + z * 0.7, y + z * 0.7, i > 4 ? -1 : 1, i < 3 ? (1 - Z[i][0]) * o.a + 1e-4 : w * o.c - (i < 5 ? 1e-4 : 0));
      }
    for (let j = 0; j < S; j++) sh.tri(top, 1 + j, 2 + j);
    for (let i = 0; i < Rn - 1; i++) {
      if (i === 2 || i === 4) continue; // the edge of the skin, and that of the cut face, are there twice, once for either side of it
      const b = 1 + i * (S + 1);
      for (let j = 0; j < S; j++) sh.quad(b + j, b + S + 1 + j, b + S + 2 + j, b + 1 + j);
    }
    sh.normals();
    // where the ring closes, and where skin and raw side meet, they are one surface
    const P = sh.lp,
      N = sh.ln,
      one = (a, b) => {
        const v = vnorm([N[a * 3] + N[b * 3], N[a * 3 + 1] + N[b * 3 + 1], N[a * 3 + 2] + N[b * 3 + 2]]);
        for (let c = 0; c < 3; c++) N[a * 3 + c] = N[b * 3 + c] = v[c];
      };
    for (let i = 0; i < Rn; i++) one(1 + i * (S + 1), 1 + i * (S + 1) + S);
    for (const i of [2, 4]) for (let j = 0; j <= S; j++) one(1 + i * (S + 1) + j, 1 + (i + 1) * (S + 1) + j);
    const B = TisBuf,
      vn = sh.nv,
      v0 = B.take(vn, Tissue.all),
      W = sh.vt;
    if (v0 < 0) return false;
    this.v0 = v0;
    this.vn = vn;
    B.md = 2;
    B.kd = 1;
    B.row = this.row;
    for (let v = 0, i = 0; v < vn; v++, i += 3) B.put(v0 + v, P[i], P[i + 1], P[i + 2], 0, N[i], N[i + 1], N[i + 2], sh.paint(v), 1, sh.tf[v * 5], sh.tf[v * 5 + 1], W[v * 4], W[v * 4 + 1], W[v * 4 + 2], W[v * 4 + 3], 0, 0);
    for (let i = 0; i < sh.ni; i++) this.ix[i] = sh.ix[i] + v0;
    this.ni = sh.ni;
    B.send(v0, vn);
    this.u = o.u;
    this.seed = rnd();
    this.pts.set([o.a, 0, 0, -o.a, 0, 0, 0, o.b, 0, 0, -o.b, 0, 0, 0, o.c * 0.5, 0, 0, -o.c]);
    this.r = max(o.a, o.b);
    vcopy(this.x, vmad(site.X, site.N, 0.02 + o.c));
    vcopy(this.v, o.v);
    this.w = [(rnd() - 0.5) * 22, (rnd() - 0.5) * 22, (rnd() - 0.5) * 22];
    // it leaves the way it lay in the body
    const m = [site.S, site.T, site.N],
      tr = m[0][0] + m[1][1] + m[2][2];
    if (tr > 0) {
      const s = Math.sqrt(tr + 1) * 2;
      this.q = [(m[1][2] - m[2][1]) / s, (m[2][0] - m[0][2]) / s, (m[0][1] - m[1][0]) / s, 0.25 * s];
    } else this.q = vnorm4([rnd() - 0.5, rnd() - 0.5, rnd() - 0.5, rnd() - 0.5]);
    this.blood = o.blood;
    this.bid = Spill.id(o.blood);
    this.t = 0;
    this.life = 16 + 10 * rnd();
    this.wet = 1;
    this.rest = 0;
    this.still = false;
    this.sunk = false;
    this.dt = 0;
    this.fade = 1;
    this.on = true;
    Tissue.dirty = true;
    return true;
  }
  step(dt) {
    this.t += dt;
    if (this.t > this.life) {
      this.fade -= dt * 1.2;
      if (this.fade <= 0) {
        this.on = false;
        Tissue.dirty = true;
      }
      return;
    }
    if (this.still || dt < 0.0015) return;
    const N = dt > 0.02 ? 2 : 1,
      h = min(dt, 0.033) / N;
    for (let s = 0; s < N; s++) this.sub(h);
    // it sheds as it goes
    this.dt -= dt;
    if (this.wet > 0 && this.dt <= 0 && !this.rest) {
      this.dt = 0.05 + 0.08 * tisDie();
      this.wet -= 0.07;
      Spill.bead(this.bid, this.x[0], this.x[1], this.x[2], this.v[0] * 0.5 + tisAny(-0.3, 0.3), this.v[1] * 0.5, this.v[2] * 0.5 + tisAny(-0.3, 0.3), tisAny(0.004, 0.009), 1.6, 0);
    }
  }
  sub(h) {
    const X = this.x,
      v = this.v,
      w = this.w,
      P = this.pts,
      q = this.q,
      wet0 = X[1] < 0.02 && World.height(X[0], X[2]) < 0;
    v[1] -= 9.8 * h;
    if (wet0) {
      const e = exp(-3.5 * h);
      for (let c = 0; c < 3; c++) {
        v[c] *= e;
        w[c] *= e;
      }
      v[1] += 9.8 * h * lerp(1.3, 0.7, smooth(1, 6, this.t));
      if (!this.sunk) {
        this.sunk = true;
        FX.splash([X[0], 0, X[2]], 0.12, 4);
        BloodWater.cloud(X[0], X[2], this.r * 3, this.blood);
        Snd.play('plop', { p: X.slice(), v: 0.25, r: 1.5 });
      }
    }
    for (let c = 0; c < 3; c++) X[c] += v[c] * h;
    const a = 0.5 * h,
      qx = q[0],
      qy = q[1],
      qz = q[2],
      qw = q[3];
    q[0] += a * (w[0] * qw + w[1] * qz - w[2] * qy);
    q[1] += a * (w[1] * qw + w[2] * qx - w[0] * qz);
    q[2] += a * (w[2] * qw + w[0] * qy - w[1] * qx);
    q[3] -= a * (w[0] * qx + w[1] * qy + w[2] * qz);
    const l = 1 / hyp(q[0], q[1], q[2], q[3]);
    for (let c = 0; c < 4; c++) q[c] *= l;
    let on = 0;
    const ii = 1 / (0.4 * this.r * this.r);
    for (let i = 0; i < 18; i += 3) {
      const p = qrot(q, [P[i], P[i + 1], P[i + 2]]),
        x = X[0] + p[0],
        y = X[1] + p[1],
        z = X[2] + p[2],
        g = World.height(x, z);
      if (y > g) continue;
      const u = vadd(v, vcross(w, p)),
        vn = u[1];
      on++;
      X[1] += (g - y) * 0.5;
      if (vn > 0) continue;
      const rn = vcross(p, [0, 1, 0]),
        k = 1 / (1 + ii * vdot(rn, rn)),
        j = -(1 + (vn < -1.5 ? 0.1 : 0)) * vn * k;
      if (vn < -1 && this.t - (this.kt || -1) > 0.12) {
        this.kt = this.t;
        const kk = min(1, -vn * 0.2);
        Snd.play('thudFlesh', { p: [x, g, z], v: 0.12 + 0.25 * kk, r: 1.7 + 0.3 * tisDie() });
        if (this.wet > 0 && g >= 0) Stains.add(x, z, tisAny(0.6, 1.1) * this.r * (0.8 + kk), { blood: this.blood, dir: atan2(v[2], v[0]), long: 1.4, tail: 0.6 });
      }
      const ut = [u[0], 0, u[2]],
        ul = hyp(ut[0], ut[2]),
        f = ul > 1e-4 ? min(0.9 * j, 0.9 * ul * k) / ul : 0,
        J = [-ut[0] * f, j, -ut[2] * f],
        T = vcross(p, J);
      for (let c = 0; c < 3; c++) {
        v[c] += J[c];
        w[c] += T[c] * ii;
      }
      if (ul > 0.6 && this.wet > 0 && g >= 0 && tisDie() < 0.2) {
        this.wet -= 0.05;
        Stains.add(x, z, tisAny(0.02, 0.04), { kind: 'drag', blood: this.blood, dir: atan2(v[2], v[0]), long: 1.8, k: 0.6 });
      }
    }
    const wl = vlen(w);
    if (wl > 30) for (let c = 0; c < 3; c++) w[c] *= 30 / wl;
    if (on) {
      const e = exp(-(4 + 3 * on) * h);
      for (let c = 0; c < 3; c++) w[c] *= e;
      v[0] *= exp(-3 * h);
      v[2] *= exp(-3 * h);
      this.rest = vlen(v) + wl * this.r < 0.25 ? this.rest + h : 0;
      if (this.rest > 0.35) {
        this.still = true;
        Tissue.dirty = true;
        if (this.wet > 0 && !this.sunk) Stains.pool(X[0], X[2], clamp(this.r * 1.6, 0.03, 0.12), this.blood, 3);
      }
    } else this.rest = 0;
    if (this.sunk && this.t > 7) this.life = min(this.life, this.t + 0.1);
  }
  // where it is and how it is turned, into the picture the shader reads
  out(C) {
    const [x, y, z, w] = this.q,
      X = this.x,
      o = this.row * TIS_CW * 4;
    C[o] = 1 - 2 * (y * y + z * z);
    C[o + 1] = 2 * (x * y - w * z);
    C[o + 2] = 2 * (x * z + w * y);
    C[o + 3] = X[0];
    C[o + 4] = 2 * (x * y + w * z);
    C[o + 5] = 1 - 2 * (x * x + z * z);
    C[o + 6] = 2 * (y * z - w * x);
    C[o + 7] = X[1] + 0.002;
    C[o + 8] = 2 * (x * z - w * y);
    C[o + 9] = 2 * (y * z + w * x);
    C[o + 10] = 1 - 2 * (x * x + y * y);
    C[o + 11] = X[2];
    C[o + 12] = this.fade;
    C[o + 13] = -1;
    C[o + 14] = C[o + 15] = 0;
    C[o + 16] = this.seed;
    C.fill(0, o + 17, o + 24);
  }
}
const vnorm4 = q => {
  const l = 1 / (hyp(q[0], q[1], q[2], q[3]) || 1);
  return [q[0] * l, q[1] * l, q[2] * l, q[3] * l];
};
// ───── the whole of it
const Tissue = {
  eye: [0, 0, 0],
  px: 0.0012,
  rare: 1, // how often the rare things happen, and what comes out of a belly then (gut roe liver lung, or null: as it falls out). For the test rigs
  what: null,
  ready: false,
  live: 0,
  dirty: true, // the list of triangles must be made again: something was made or has gone
  sites: [],
  due: [], // wounds that have yet to grow what they grow: {w, pw}
  later: [], // and what there is no hurry for
  job: null, // what is being made: see tend
  met: new WeakSet(),
  tried: 0,
  items: [], // sheets, strands and stiff things, all of them, in use or not
  chunks: [],
  all: [],
  Z: [0, 0, 0, 0],
  W1: [1, 1, 1],
  init() {
    const q = R.q,
      B = TisBuf,
      nw = [10, 16, 24][q],
      ns = [5, 10, 16][q],
      nf = [1, 4, 7][q],
      nc = [14, 30, 46][q],
      nb = [10, 20, 32][q],
      nk = [3, 6, 9][q];
    B.init([10000, 24000, 44000][q], [44000, 110000, 200000][q], nw * 3 + (ns + nf) * TIS_SR + nc * 2 + nb + nk);
    this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);
    this.vb = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    gl.bufferData(gl.ARRAY_BUFFER, B.u.byteLength, gl.DYNAMIC_DRAW);
    for (const [i, n, t, nm, o] of [
      [0, 4, gl.FLOAT, false, 0],
      [1, 4, gl.BYTE, true, 16],
      [2, 2, gl.FLOAT, false, 20],
      [3, 4, gl.UNSIGNED_BYTE, true, 28],
      [4, 4, gl.UNSIGNED_BYTE, true, 32],
      [5, 4, gl.UNSIGNED_BYTE, true, 36],
      [6, 4, gl.UNSIGNED_BYTE, false, 40],
      [7, 4, gl.FLOAT, false, 44],
      [8, 2, gl.SHORT, true, 60],
    ]) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, n, t, nm, TIS_VW * 4, o);
    }
    this.ib = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, B.ix.byteLength, gl.DYNAMIC_DRAW);
    gl.bindVertexArray(null);
    this.tex = texture({ w: TIS_CW, h: B.rows, ifmt: gl.RGBA32F, filter: gl.NEAREST });
    R.P.tissue = new Program('tissue', VS_TISSUE, FS_TISSUE, (R.Q.hq ? 'HQ=1 ' : '') + (R.Q.wet ? 'WETREF=' + R.Q.wet + ' GLOW=1 ' : '') + (R.Q.balls ? 'BALLS=' + R.Q.balls + ' ' : '') + 'SKIN=1 CUT=1 TISSUE=1');
    this.pic = TisPic.paint();
    this.sites = Array.from({ length: nw }, (_, i) => new TisSite(i * 3));
    this.items = [];
    let row = nw * 3;
    for (let i = 0; i < ns; i++, row += TIS_SR) this.items.push(new TisSheet(row));
    for (let i = 0; i < nf; i++, row += TIS_SR) this.items.push(new TisFilm(row));
    for (let i = 0; i < nc; i++, row += 2) this.items.push(new TisChain(row));
    for (let i = 0; i < nb; i++, row++) this.items.push(new TisBit(row));
    this.chunks = [];
    for (let i = 0; i < nk; i++, row++) this.chunks.push(new TisChunk(row));
    this.all = this.items.concat(this.chunks);
    this.it = [2, 3, 4][q];
    this.groups = [];
    Bus.on('gore', e => {
      if (e.level === 'none') this.wipe();
      else if (e.level === 'less') {
        for (const x of this.items) if (x.on && x.flesh) this.free(x);
        for (const c of this.chunks) c.on = false;
        this.dirty = true;
      }
    });
    this.dirty = true;
    this.ready = true;
  },
  wipe() {
    this.due.length = this.later.length = 0;
    this.job = null;
    for (const x of this.items) x.on = false;
    for (const s of this.sites) s.on = false;
    for (const c of this.chunks) c.on = false;
    this.live = 0;
    this.dirty = true;
  },
  free(x) {
    x.on = false;
    this.dirty = true;
    if (--x.site.n <= 0) x.site.on = false;
  },
  // everything that grew on creature f goes at once (it is healed, or gone)
  clear(f) {
    if (!this.ready || !f || !f.hides) return;
    this.due = this.due.filter(d => !f.hides.includes(d.w.h));
    for (const x of this.items) if (x.on && f.hides.includes(x.site.h)) this.free(x);
    for (const s of this.sites) if (s.on && f.hides.includes(s.h)) s.on = false;
  },
  get(kind) {
    for (const x of this.items) if (!x.on && x.kind === kind) return x;
    return null;
  },
  // a new wound must find things to grow: the oldest growths give theirs up, at the moment of the blow when nobody is looking at them
  room() {
    for (let t = 0; t < 6; t++) {
      const free = [0, 0, 0, 0];
      for (const x of this.items) if (!x.on) free[x.kind]++;
      if (free[0] >= 2 && free[1] >= (R.q ? 8 : 5) && free[2] >= (R.q ? 5 : 3) && free[3] >= (R.q ? 1 : 0) && this.sites.some(s => !s.on)) return;
      // the oldest goes, but one nobody is looking at before one in view
      let old = null,
        b = 0;
      const E = this.eye,
        C = R.cam && R.cam.fwd;
      for (const s of this.sites) {
        if (!s.on) continue;
        const d = [s.X[0] - E[0], s.X[1] - E[1], s.X[2] - E[2]],
          k = s.born - (vdot(d, d) > 100 || (C && vdot(d, C) < 0) ? 1e6 : 0);
        if (!old || k < b) ((old = s), (b = k));
      }
      if (!old) return;
      for (const x of this.items) if (x.on && x.site === old) x.on = false;
      old.on = false;
      this.dirty = true;
    }
  },
  clock: 0,
  // Blow.close() tells us of each wound a blow leaves. What grows out of it is made in the next few frames, a step at a time and the largest wound first: the
  // moment of the blow has enough to do, and nobody sees a flap that comes a thirtieth of a second late
  wound(w, blow) {
    if (!this.ready || !w || !w.on || !w.h || !w.h.an || !w.h.act) return;
    this.owe(w, (blow && blow.o && blow.o.power) || 1);
  },
  owe(w, pw) {
    w.tis = w.seed;
    w.tisL = w.L;
    if (Wounds.level === 'none') return;
    const d = this.due.find(d => d.w === w);
    if (d) d.pw = max(d.pw, pw);
    else this.due.push({ w, pw });
  },
  // a step of it, and more as long as the picture has time for it. One that is full already leaves it for the next, three times running at most
  tend() {
    if ((Purse.left() < 0.5 || Cuts.spent > 0.5 || Wounds.hitT === G.time) && (this.idle = (this.idle || 0) + 1) < 4) return;
    this.idle = 0;
    const end = performance.now() + min(R.q < 2 ? 0.8 : 1.5, Purse.left() * 0.7);
    do {
      if (!this.job && this.due.length) {
        let b = 0;
        for (let i = 1; i < this.due.length; i++) if (this.due[i].w.L * this.due[i].w.D > this.due[b].w.L * this.due[b].w.D) b = i;
        const d = this.due.splice(b, 1)[0];
        if (!d.w.on || d.w.h.line < 0) continue;
        this.job = this.grow(d.w, d.pw);
      } else if (!this.job) this.job = this.later.shift();
      if (this.job.next().done) this.job = null;
    } while ((this.job || this.due.length || this.later.length) && performance.now() < end);
  },
  // a body that has come near (Wounds.ready): its bones are laid before the first blow asks for them. And since a browser runs slowly what it has never run
  // before, a wound is grown on each of the first few of them that nobody ever sees
  meet(h) {
    if (!this.ready || Wounds.level === 'none' || !h.an || this.met.has(h.an)) return;
    this.met.add(h.an);
    this.later.push(this.rehearse(h));
  },
  *rehearse(h) {
    yield* Skeleton.ahead(h);
    yield;
    if (h.line < 0 || this.tried > 2) return;
    const an = h.an,
      w = new Wound(h, 0);
    let v = floor(an.n * 0.3);
    for (; v < an.n; v += 101) if (h.matterAt(v) === 'skin') break;
    if (v >= an.n) return;
    this.tried++;
    for (let i = 0; i < 3; i++) (w.c[i] = an.pos[v * 3 + i]), (w.nn[i] = an.nrm[v * 3 + i]);
    vcopy(w.nn, vnorm(w.nn));
    vcopy(w.t, vnorm(vcross(w.nn, abs(w.nn[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0])));
    w.L = 0.07;
    w.W = 0.024;
    w.D = 0.05;
    w.gape = 1;
    w.age = w.heat = w.char = w.lean = w.tilt = w.dent = w.dentR = w.bend = 0;
    w.kind = 'cut';
    w.matter = 'skin';
    w.seed = 0.171 + 0.29 * this.tried;
    w.bone = an.dom[v];
    w.deep.fill(1);
    w.on = true;
    w.found(1);
    yield;
    yield* this.grow(w, 1.6, true);
  },
  add(site, kind, f) {
    const x = this.get(kind);
    if (!x) return null;
    if (!f(x)) return null;
    if (site.mute) x.fade = 0;
    site.n++;
    this.dirty = true;
    return x;
  },
  // what body h is made of inside and what runs in it, as the tables have it, and as the five colours the shader paints raw edges with
  inside(h) {
    const b = h.spill || (h.def && h.def.blood);
    if (h.tisIn && h.tisIn.b === b) return h.tisIn;
    const def = h.def || { inside: 'hollow' },
      ins = typeof def.inside === 'string' ? { is: def.inside } : def.inside || {},
      is = INSIDE[ins.is] ? ins.is : 'meat',
      I = { ...INSIDE[is], ...ins },
      bl = (typeof b === 'string' ? SPILLS[b] : b) || SPILLS.blood,
      bc = bl.c2 ? tisMix3(bl.col, bl.c2, 0.5) : bl.col,
      ft = I.fat[3] === undefined ? INSIDE[is].fat[3] : I.fat[3],
      soft = clamp(ft / 0.012, 0.3, 1.5) * (I.sss > 0.3 ? 1 : 0.3), // how soft and how nearly clear its fat is
      dim = I.look === 1 ? 0.74 : 1, // what has lain drowned is darker and bluer in the meat than what still lives
      F = tisRed(I.flesh, I.look, 0).map((c, i) => c * (i > 1 ? lerp(1, dim, 0.5) : dim)),
      E = tisRed(I.deep, I.look, 0.25),
      O = I.organ || vmul(I.flesh, 0.6),
      // fat: its colour, and how much of it there is; flesh, and how far light goes into it; blood; the depth, and how wide the pale edge of a cut hide is; organs
      u = new Float32Array([I.fat[0], I.fat[1], I.fat[2], clamp(ft / 0.01, 0, 2.5), F[0], F[1], F[2], clamp(I.sss - 0.3, 0, 0.7) * min(1, soft), bc[0], bc[1], bc[2], bl.glow || 0, E[0], E[1], E[2], 0.0012, O[0], O[1], O[2], 0, ...(I.own || [0, 0, 0, 0])]);
    return (h.tisIn = { b, is, I, bl, bc, ft, soft, u, F });
  },
  // is the wound in the trunk? By the bones under it if the body has them, else by where it is in the body
  trunk(w) {
    if (w.bones && w.bones.length) return w.bones.some(b => b.rib || b.spine);
    const d = w.h.an.d;
    if (!d || !d.lo || !d.ext) return false;
    const y = (w.c[1] - d.lo[1]) / (d.ext[1] || 1);
    return y > 0.35 && y < 0.78 && abs(w.c[0] - (d.lo[0] + d.ext[0] / 2)) < d.ext[0] * 0.25;
  },
  step(dt) {
    if (!this.ready) return;
    // wounds nobody told us of: opened by a blunt thing, a fall, or torn wider since
    if (Wounds.level !== 'none')
      for (const h of Wounds.hides) {
        if (h.line < 0 || !h.w || !h.an) continue;
        for (const w of h.w) if (w.on && !w.live && (w.tis !== w.seed || w.tisL !== w.L) && w.kind) this.owe(w, w.kind === 'crush' ? 1.6 : 1.2);
      }
    if (this.job || this.due.length || this.later.length) Perf.mark('tend'), this.tend(), Perf.end();
    let live = 0;
    for (const s of this.sites) {
      if (!s.on) continue;
      if (s.h.line < 0 || !Wounds.hides.includes(s.h)) {
        s.on = false;
        this.dirty = true;
        continue;
      }
      if (!s.gone && (!s.w.on || s.w.seed !== s.seed)) s.gone = 1;
      if (!s.gone) s.mark();
      s.pose();
      // too far off to be seen swinging: it only rides along. And not quite near: it swings, but in fewer steps
      const E = this.eye,
        d2 = (s.X[0] - E[0]) * (s.X[0] - E[0]) + (s.X[1] - E[1]) * (s.X[1] - E[1]) + (s.X[2] - E[2]) * (s.X[2] - E[2]);
      s.far = d2 > TIS_FAR[R.q];
      s.lax = d2 > TIS_MID[R.q];
      if (s.fresh > 0) s.dent();
      s.fresh -= dt;
    }
    const n = dt < 0.002 ? 0 : clamp(round(dt * 120), 1, R.q ? 3 : 2),
      hh = n ? min(dt, 0.04) / n : 0,
      n1 = n > 1 ? n - 1 : n,
      h1 = n1 ? min(dt, 0.04) / n1 : 0,
      it = this.it,
      jd = Math.exp(-5 * dt);
    for (const x of this.items) {
      if (!x.on) continue;
      const s = x.site;
      if (!s.on) {
        x.on = false;
        this.dirty = true;
        continue;
      }
      // what the wound it grew from has lost, and what was only ever there for a moment, draws back and is gone
      if (s.gone || (x.life && x.age > x.life)) {
        x.fade -= dt * 5;
        if (x.fade <= 0) {
          this.free(x);
          continue;
        }
      }
      live++;
      x.age += dt;
      if (x.kind === 2) {
        if (x.soft && !s.far) x.sway(dt);
        continue;
      }
      if (x.beat) this.throb(x);
      if (x.jig) x.jig *= jd;
      // what has hung still for some seconds is left as it hangs until its body stirs
      if (!n || s.far || x.idle > 200) x.pin(0, 1, true);
      else
        for (let k = 0, m = s.lax ? n1 : n; k < m; k++) {
          x.pin(k, m);
          if (x.step(s.lax ? h1 : hh, s.lax ? 2 : it) && x.flesh && s.h.spill) {
            // a strand parts: a drop or two is flung from it
            const c = x.cut * 3,
              id = Spill.id(s.h.spill);
            for (let j = 0; j < 2; j++) Spill.bead(id, x.p[c], x.p[c + 1], x.p[c + 2], s.N[0] * 0.5 + tisAny(-0.5, 0.5), 0.6 + tisDie(), s.N[2] * 0.5 + tisAny(-0.5, 0.5), tisAny(0.003, 0.006), 1.2, 0);
          }
        }
    }
    for (const c of this.chunks)
      if (c.on) {
        World.ref = c.x ? c.x[1] - 0.25 : World.ref;
        c.step(dt);
        live++;
      }
    if (G.player) World.ref = G.player.pos[1];
    this.live = live;
  },
  // a cut artery swells with each beat for as long as it pours (Spill.pours)
  throb(x) {
    const w = x.site.w;
    x.pu = 0;
    for (const q of Spill.pours)
      if (q.w === w && q.pulse && q.t < q.time) {
        const f = q.ph - Math.floor(q.ph);
        x.pu = (f < 0.12 ? f / 0.12 : Math.exp((0.12 - f) * 4.2)) * (1 - q.t / q.time);
        return;
      }
  },
  // the list of triangles, made again when something was made or has gone: one run for each body, so each can be drawn as its body is (fading with it,
  // flashing with it), then the lumps that fly and those that lie; then what grows out of the walls of a wound and fades into them; and last, over all of
  // it, strings and films, which are seen through. Five words a run: whose it is (for a lump: does it lie), where it starts, how long, the body (for a
  // lump: what is inside it), and which of the three it is
  index() {
    const B = TisBuf,
      G_ = this.groups,
      X = B.ix,
      cap = X.length;
    let ni = 0;
    G_.length = 0;
    const run = (h, k) => {
      const i0 = ni;
      for (const x of this.items)
        if (x.on && x.site.h === h && x.ps === k && ni + x.ni <= cap) {
          const I = x.ix;
          for (let i = 0, e = x.ni; i < e; i++) X[ni++] = I[i];
        }
      if (ni > i0) G_.push(h.act, i0, ni - i0, h, k);
    };
    for (let k = 0; k < 3; k++) {
      for (const s of this.sites) s.drawn = false;
      for (const s of this.sites) {
        if (!s.on || s.drawn) continue;
        for (const t of this.sites) if (t.on && t.h === s.h) t.drawn = true;
        run(s.h, k);
      }
      if (k) continue;
      for (const c of this.chunks) c.drawn = !c.on;
      for (const c of this.chunks) {
        if (c.drawn) continue;
        const i0 = ni;
        for (const d of this.chunks)
          if (!d.drawn && d.still === c.still && d.u === c.u && ni + d.ni <= cap) {
            const I = d.ix;
            for (let i = 0, e = d.ni; i < e; i++) X[ni++] = I[i];
            d.drawn = true;
          }
        c.drawn = true;
        if (ni > i0) G_.push(c.still ? 1 : 0, i0, ni - i0, c.u, 0);
      }
    }
    gl.bindVertexArray(this.vao);
    if (ni) gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, 0, X, 0, ni);
    this.ni = ni;
    this.dirty = false;
  },
  // the knots of all of it as they are now, and the list of triangles if anything was made or has gone: before the first pass (Gore.send)
  lay(eye) {
    if (!this.ready || !this.live) return;
    const C = TisBuf.ctl;
    vcopy(this.eye, eye);
    this.px = 1.2 / (R.main.h || 720);
    // where every piece is now: its few knots, into the picture the vertex shader reads
    let top = 0;
    for (const s of this.sites)
      if (s.on) {
        s.out(C);
        top = max(top, s.row + 3);
      }
    for (const x of this.all)
      if (x.on) {
        x.out(C);
        const e = x.row + (x.nv || (x.kind === 1 ? 2 : 1));
        if (e > top) top = e;
      }
    if (this.dirty) {
      this.index();
      gl.bindVertexArray(null);
    }
    TisBuf.flush();
    if (!this.groups.length) return;
    gl.activeTexture(gl.TEXTURE15);
    gl.bindTexture(gl.TEXTURE_2D, this.tex.t);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    // only the rows that are not as the card has them: what lies still, or is free, costs nothing. A few rows between two that changed go with them
    const W = TIS_CW * 4,
      O = TisBuf.had || (TisBuf.had = new Float32Array(C.length).fill(NaN));
    let from = -1,
      to = -1;
    const go = () => gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, from, TIS_CW, to - from, gl.RGBA, gl.FLOAT, C, from * W);
    for (let r = 0; r < top; r++) {
      const e = r * W + W;
      let i = e - W;
      while (i < e && C[i] === O[i]) i++;
      if (i === e) continue;
      for (; i < e; i++) O[i] = C[i];
      if (from >= 0 && r - to > 5) (go(), (from = r));
      else if (from < 0) from = r;
      to = r + 1;
    }
    if (from >= 0) go();
  },
  draw(VP, eye) {
    const G_ = this.groups,
      Z = this.Z;
    if (!this.ready || !this.live || !G_.length || this.dirty) return;
    gl.bindVertexArray(this.vao);
    const p = R.P.tissue.use();
    p.set('uVP', VP);
    R.lit(p, eye);
    if (p.u.uFront) R.frontUniform(p);
    p.set('uFrm', 0).set('uTis', this.tex).set('uTP', this.pic).set('uPx', this.px);
    Gore.ground(p);
    if (p.u.uRimD) p.set('uRimD', R.rimD).set('uRimC', R.rimC);
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);
    let film = 0,
      shown;
    for (let i = 0; i < G_.length; i += 5) {
      const a = G_[i],
        lump = a === 0 || a === 1,
        h = G_[i + 3];
      if (lump) p.set('uOwn', a).set('uFx', 1, 1, 0.05, 0).set('uFlash', Z).set('uDis', Z).set('uTint', this.W1).set('uEmC', this.W1).set('uTI', h);
      else {
        if (a.hide) continue;
        p.set('uOwn', a._id || 0)
          .set('uFx', a.em === undefined ? 1 : a.em, a.ds || 1, a.rim === undefined ? 0.05 : a.rim, a.glow || 0)
          .set('uFlash', a.flash || Z)
          .set('uDis', R.gone(a))
          .set('uTint', a.tint || this.W1)
          .set('uEmC', a.emc || this.W1)
          .set('uTI', this.inside(h).u);
      }
      if (G_[i + 4] !== film) {
        // what is laid over: the shader has already taken its share of its own colour, and the picture's fourth number, whose pixel it is, stays that of
        // what lies behind
        film = G_[i + 4];
        gl.enable(gl.BLEND);
        gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
        gl.depthMask(film < 2);
      }
      p.set('uTW', 1, film, 0, 0);
      if (p.u.uPic) {
        const pic = !lump && a.mesh && a.mesh.pic;
        pic ? p.set('uPic', pic).set('uPicOn', 1) : (Program.bound[p.u.uPic.slot] || p.set('uPic', R.noPic), p.set('uPicOn', 0));
      }
      Mesh.tris += G_[i + 2] / 3;
      gl.drawElements(gl.TRIANGLES, G_[i + 2], gl.UNSIGNED_SHORT, G_[i + 1] * 2);
    }
    if (film) {
      gl.disable(gl.BLEND);
      gl.depthMask(true);
    }
    gl.bindVertexArray(null);
  },
};
const tisMix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
// flesh that never sees the sun is grey and violet by its table, but blood stands in it: as on the cut faces (section.js) it is drawn most of the way to red.
// look: which inside it is (INSIDE), k: how much of its own colour it keeps besides
const tisRed = (c, look, k) => {
  if (look > 2) return [c[0], c[1], c[2]];
  const l = c[0] * 0.25 + c[1] * 0.68 + c[2] * 0.07,
    q = 1 - smooth(0.28, 0.5, l); // but flesh that is white, as a cuttlefish's is, stays white
  return [lerp(c[0], max(c[0], l * 2), 0.6 * q), lerp(c[1], l * 0.36, 0.62 * (1 - k) * q), lerp(c[2], l * 0.34, 0.7 * (1 - k) * q)];
};
