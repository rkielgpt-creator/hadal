// ───────────────────────── tissue: what a blow leaves standing out of a body ─────────────────────────
// The wound itself is a picture let into the skin (gore_glsl.js). This is the part of it that is really there, and changes the outline: flaps of hide
// that hang by one edge and swing, strands across the gape that stretch and part, splinters, petals of torn plate, shards, lumps knocked out and flung,
// and what comes out of a belly. Blow.close() calls Tissue.wound(w, blow); everything is grown from the wound's own seed, so the same wound always
// grows the same things, and it is tied to the skin through the bones that carry the skin there, so it rides the body however it moves.
// One buffer of vertices in the world, refilled each frame, drawn with the body's own lighting (the main fragment shader behind a small vertex shader).
const TIS_BIN = 20;
const TIS_STRIDE = 40, // bytes a vertex: place and how far it is drawn towards the eye, normal, texture place, colour + rough, ao metal glow sss, coat fuzz through layer
  TIS_VERTS = 20000,
  TIS_IDX = 90000,
  TIS_GRID = 11, // the skin round a wound is kept as heights on a grid this many wide
  TIS_LIFT = 0.0022; // everything is drawn this much nearer than it is, so what lies on the skin never fights with it
const VS_TISSUE =
  GLSL_COMMON +
  `layout(location=0) in vec4 t_p;layout(location=1) in vec4 t_n;layout(location=2) in vec2 t_u;layout(location=3) in vec4 t_c;layout(location=4) in vec4 t_m;layout(location=5) in vec4 t_s;
uniform mat4 uVP;uniform vec3 uMT[48];out vec3 vP;out vec3 vB;out vec3 vN;out vec4 vC;out vec4 vK;flat out vec3 vL;flat out vec4 vF;flat out vec3 vG;out mat3 vR;
void main(){vec3 n=normalize(t_n.xyz),a=abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.),t=normalize(cross(a,n));vR=mat3(t,cross(n,t),n);vN=vec3(0.,0.,1.);vP=t_p.xyz;vB=vec3(t_u,0.);
 float la=floor(t_s.w*255.+.5);vL=vec3(la,1.,0.);vF=vec4(t_s.x,t_s.y*3.,t_s.z,0.);vG=uMT[int(la)];vC=t_c;vK=t_m;vec3 e=uEye-vP;gl_Position=uVP*vec4(vP+e*(t_p.w/max(length(e),.3)),1.);}`;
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
// ───── what a surface is made of, as the bytes the shader wants. c is the colour as light sees it; the buffer keeps its root, as every mesh does
const tisByte = x => (x <= 0 ? 0 : x >= 1 ? 255 : (x * 255 + 0.5) | 0);
function tisPaint(c, o = {}) {
  const r = o.rough === undefined ? 0.5 : o.rough;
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
    layer: max(0, LAYERS.indexOf(o.tex || 'FLESH')),
    s: o.s || 8,
  };
}
// two of them mixed: t of the way from a to b
function tisMix(a, b, t) {
  const o = {};
  for (const k in a) o[k] = k === 'layer' || k === 's' ? (t < 0.5 ? a[k] : b[k]) : a[k] + (b[k] - a[k]) * t;
  return o;
}
// ───── the fixed half of a piece: what each of its vertices is made of, and its triangles. Where the vertices are is worked out each frame
class TisShape {
  constructor(nv, ni, grid) {
    this.t = new Uint32Array(nv * 5); // for each vertex the five words that never change: texture place, then three of bytes
    this.tf = new Float32Array(this.t.buffer);
    this.tb = new Uint8Array(this.t.buffer);
    this.ix = new Uint16Array(ni);
    this.lp = new Float32Array(nv * 3); // where it is and which way it faces in its own space, for the pieces that do not bend
    this.ln = new Float32Array(nv * 3);
    if (grid) {
      // a sheet: which knot each vertex hangs on, how far along the knot's normal, how (0 up, 1 down, 2 outward from the knot `vi`)
      this.vn = new Uint8Array(nv);
      this.vo = new Float32Array(nv);
      this.vm = new Uint8Array(nv);
      this.vi = new Uint8Array(nv);
    }
    this.cap = nv;
    this.icap = ni;
    this.nv = this.ni = 0;
  }
  clear() {
    this.nv = this.ni = 0;
  }
  // a vertex at texture place u,v (metres), painted with P, k times as bright
  vert(u, v, P, k = 1) {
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
    return i;
  }
  // the same with a place and a facing of its own
  put(x, y, z, u, v, P, k) {
    const i = this.vert(u, v, P, k);
    this.lp[i * 3] = x;
    this.lp[i * 3 + 1] = y;
    this.lp[i * 3 + 2] = z;
    return i;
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
  // which way the vertices from v0 on face, from the triangles from i0 on
  normals(v0, i0) {
    const P = this.lp,
      N = this.ln;
    N.fill(0, v0 * 3, this.nv * 3);
    for (let i = i0; i < this.ni; i += 3) {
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
      for (const q of [a, b, c])
        if (q >= v0 * 3) {
          N[q] += nx;
          N[q + 1] += ny;
          N[q + 2] += nz;
        }
    }
    for (let v = v0 * 3; v < this.nv * 3; v += 3) {
      const l = 1 / (Math.hypot(N[v], N[v + 1], N[v + 2]) || 1);
      N[v] *= l;
      N[v + 1] *= l;
      N[v + 2] *= l;
    }
  }
}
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
    return o;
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
  // tie k to the place TisSkin.cast found, d under the skin, drawn in by g (a vector) while the wound is shut
  set(k, an, d = 0, gx = 0, gy = 0, gz = 0) {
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
      this.n[k * 3 + c] = H.n[c];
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
  constructor() {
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
    this.xc = new Float32Array(9); // the middle line of the cut and half its width, at nine places along it
    this.hw = new Float32Array(9);
    this.fd = new Float32Array(9); // how deep the floor lies, and how far to the side
    this.fx = new Float32Array(9);
    this.balls = new Int16Array(8);
    this.q = [0, 0];
    this.on = false;
  }
  // set up for wound w
  open(w) {
    const h = w.h;
    this.on = true;
    this.w = w;
    this.h = h;
    this.seed = w.seed;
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
    const R_ = (this.R = max(w.L, w.W) + 0.05);
    TisSkin.gather(h, w.c, w.nn, R_ * 1.45);
    TisSkin.bin(w.c, this.s, this.t, R_ * 1.45);
    // the bones that carry the middle of it
    if (!TisSkin.cast(w.c[0], w.c[1], w.c[2], w.nn)) {
      this.on = false;
      return false;
    }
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
    this.dent();
    // the rough bodies of the bones near by (Mesh.balls), for what hangs further than the skin we have measured
    const Bl = h.mesh.balls || [],
      near = [];
    for (let i = 0; i < Bl.length; i += 5) {
      const d = hypot(Bl[i + 1] - w.c[0], Bl[i + 2] - w.c[1], Bl[i + 3] - w.c[2]) - Bl[i + 4];
      if (d < 0.5) near.push([d, i]);
    }
    near.sort((a, b) => a[0] - b[0]);
    this.nb = min(8, near.length);
    for (let i = 0; i < this.nb; i++) this.balls[i] = near[i][1];
    this.pose();
    return true;
  }
  // the blow dents the skin and raises its lips (the wound shader moves the vertices): the heights follow
  dent() {
    const S = this.h.ds,
      V = this.gv,
      F = this.gf,
      n = TIS_GRID * TIS_GRID;
    for (let i = 0, o = 0; i < n; i++, o += 3) this.hs[i] = this.hg[i] + (S && V[o] >= 0 ? ((S[V[o] * 8] * F[o] + S[V[o + 1] * 8] * F[o + 1] + S[V[o + 2] * 8] * F[o + 2]) / 127) * 0.16 : 0);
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
  // the skin under the place x across and y along the wound. Leaves it in TisSkin.hit
  drop(x, y, at = 0, tol = 0.025 + 0.9 * hypot(x, y)) {
    const c = this.c,
      s = this.s,
      t = this.t;
    return TisSkin.cast(c[0] + s[0] * x + t[0] * y, c[1] + s[1] * x + t[1] * y, c[2] + s[2] * x + t[2] * y, this.nn, at, tol);
  }
  // how high the skin stands there over the wound's plane, from the grid
  skin(x, y) {
    const G = TIS_GRID,
      R_ = this.R,
      fx = ((x + R_) / (2 * R_)) * (G - 1),
      fy = ((y + R_) / (2 * R_)) * (G - 1);
    if (fx < 0 || fy < 0 || fx > G - 1 || fy > G - 1) return -1;
    const i = min(G - 2, fx | 0),
      j = min(G - 2, fy | 0),
      a = fx - i,
      b = fy - j,
      H = this.hs,
      o = j * G + i;
    return lerp(lerp(H[o], H[o + 1], a), lerp(H[o + G], H[o + G + 1], a), b);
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
  // a point under the skin is only seen through the mouth of the wound, which is a picture on the skin and has no depth of its own. How far it must
  // be drawn towards the eye to stand before that picture: nothing if the line from it to the eye comes out through skin that is whole
  pull(x, y, z) {
    const X = this.X,
      N = this.N,
      S = this.S,
      T = this.T,
      E = Tissue.eye,
      dx = x - X[0],
      dy = y - X[1],
      dz = z - X[2],
      px = dx * S[0] + dy * S[1] + dz * S[2],
      py = dx * T[0] + dy * T[1] + dz * T[2],
      ph = dx * N[0] + dy * N[1] + dz * N[2],
      hs = this.skin(px, py);
    if (ph >= hs - 0.0004) return TIS_LIFT;
    const ex = E[0] - x,
      ey = E[1] - y,
      ez = E[2] - z,
      el = 1 / (Math.sqrt(ex * ex + ey * ey + ez * ez) || 1),
      en = (ex * N[0] + ey * N[1] + ez * N[2]) * el;
    if (en < 0.05) return 0;
    const tt = (hs - ph) / en,
      qx = px + (ex * S[0] + ey * S[1] + ez * S[2]) * el * tt,
      qy = py + (ex * T[0] + ey * T[1] + ez * T[2]) * el * tt,
      u = qy / this.L;
    if (u < -1 || u > 1 || abs(qx - this.mid(u)) > this.half(u) * (1 - this.shut) + 0.0015) return 0;
    return tt + TIS_LIFT;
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
          e = (x - this.mid(u)) / max(1e-4, this.half(u) * (1 - this.shut));
        if (u > -1 && u < 1 && e > -1 && e < 1) hs -= this.deep(u) * (1 - e * e) * 0.9 + m;
      }
      if (hh < hs && hh > hs - 0.09) {
        const e = hs - hh;
        P[o] += N[0] * e;
        P[o + 1] += N[1] * e;
        P[o + 2] += N[2] * e;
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
// ───── the one buffer everything is written into, each frame
const TisBuf = {
  f: null,
  u: null,
  ix: null,
  nv: 0,
  ni: 0,
  // room for a shape: its fixed words go in now, its places follow. Gives the first vertex, or -1 when the buffer is full
  room(sh) {
    const n = sh.nv,
      b = this.nv;
    if (b + n > TIS_VERTS || this.ni + sh.ni > TIS_IDX) return -1;
    const U = this.u,
      T = sh.t;
    for (let i = 0, o = b * 10 + 5, s = 0; i < n; i++, o += 10, s += 5) {
      U[o] = T[s];
      U[o + 1] = T[s + 1];
      U[o + 2] = T[s + 2];
      U[o + 3] = T[s + 3];
      U[o + 4] = T[s + 4];
    }
    const X = this.ix,
      S = sh.ix;
    for (let i = 0, o = this.ni, e = sh.ni; i < e; i++) X[o + i] = S[i] + b;
    this.nv += n;
    this.ni += sh.ni;
    return b;
  },
};
// ───── a sheet that hangs by one edge: a flap of hide, a petal of burst skin, a strip of cloth. Knots in rows from the hinge (row 0) to the free edge
const TIS_SU = 7,
  TIS_SR = 6,
  TIS_SN = TIS_SU * TIS_SR;
class TisSheet {
  constructor() {
    const N = TIS_SN;
    this.p = new Float32Array(N * 3);
    this.q = new Float32Array(N * 3);
    this.v = new Float32Array(N * 3);
    this.nm = new Float32Array(N * 3);
    this.th = new Float32Array(N); // how thick it is at each knot
    this.lu = new Float32Array(N); // how far each knot is from the next along the hinge, from the one nearer the hinge, and from the two across
    this.lv = new Float32Array(N);
    this.la = new Float32Array(N);
    this.lb = new Float32Array(N);
    this.l2 = new Float32Array(N); // and from the one two rows nearer: shorter than the two rows laid straight, by as much as it curls
    this.ca = new Float32Array(N); // how far the sheet wants to be bent at each knot: cosine and sine of it
    this.sa = new Float32Array(N);
    this.ks = new Float32Array(N); // and how much it insists
    this.te = new Float32Array(N); // no knot gets further from its hinge than this
    this.d0 = new Float32Array(TIS_SU * 2); // the way each column lay at the hinge, in the wound's plane
    this.A = new TisTies(TIS_SU);
    this.ax = new Float32Array(TIS_SU * 3);
    this.sh = new TisShape(TIS_SN * 2 + (TIS_SR * 2 + TIS_SU) * 3, TIS_SN * 12 + (TIS_SR * 2 + TIS_SU) * 12, true);
    this.on = false;
    this.kind = 0;
  }
  // o: nu nv, hx hy: the hinge in the wound's plane, dx dy: which way it lay from there, len: how far, shut: how far the hinge is drawn in while the wound is shut,
  // th0 th1: how thick at hinge and edge, open: how far it stands off at the hinge, curl: at each row after, k0 k1: how stiff, top(i, j, hit): paint of the outside
  // or null for the body's own, under(f), rim(f): paint of the raw side and of the cut edge, wet: [paint, amount], grav, damp, drag, kick
  make(site, o, rnd) {
    const nu = (this.nu = o.nu),
      nv = (this.nv = o.nv),
      N = nu * nv,
      an = site.h.an,
      A = this.A,
      sh = this.sh,
      s = site.s,
      t = site.t,
      nn = site.nn,
      RB = (TisSheet.rb = TisSheet.rb || new Float32Array(TIS_SN * 3)),
      uv = [0, 0],
      P = this.p,
      tp = {};
    this.site = site;
    this.age = 0;
    this.fade = 1;
    this.flesh = !!o.flesh;
    this.grav = o.grav === undefined ? 1 : o.grav;
    this.damp = o.damp === undefined ? 2.2 : o.damp;
    this.drag = o.drag === undefined ? 0.55 : o.drag;
    sh.clear();
    for (let i = 0; i < nu; i++) {
      if (!site.drop(o.hx[i], o.hy[i], site.h0)) return false;
      const g = o.shut ? o.shut[i] : 0;
      A.set(i, an, o.th0 * 0.5 - 0.0006, (s[0] * o.dx[i] + t[0] * o.dy[i]) * g, (s[1] * o.dx[i] + t[1] * o.dy[i]) * g, (s[2] * o.dx[i] + t[2] * o.dy[i]) * g);
      this.d0[i * 2] = o.dx[i];
      this.d0[i * 2 + 1] = o.dy[i];
    }
    // where each knot lay while it was still skin, and what the skin was there
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const n = j * nu + i,
          f = j / (nv - 1),
          d = o.len[i] * (o.row ? o.row(f) : f),
          sk = o.skew ? o.skew[i] * f : 0,
          x = o.hx[i] + o.dx[i] * d - o.dy[i] * sk,
          y = o.hy[i] + o.dy[i] * d + o.dx[i] * sk,
          hit = site.drop(x, y, j ? TisSheet.lh : site.h0, j ? 0.015 : undefined),
          H = TisSkin.hit;
        if (hit) TisSheet.lh = H.h;
        for (let c = 0; c < 3; c++) RB[n * 3 + c] = hit ? H.p[c] : site.c[c] + s[c] * x + t[c] * y + nn[c] * (TisSheet.lh || 0);
        const e = 1 - abs((i / (nu - 1)) * 2 - 1); // 0 at the torn ends, 1 in the middle
        this.th[n] = lerp(o.th0, o.th1, Math.pow(f, 0.7)) * (0.72 + 0.28 * min(1, e * 3));
        // the outside
        let T = o.top ? o.top(i, j) : null;
        if (!T) {
          T = TisSkin.paint(hit ? H.near : site.A.v[0], tp);
          TisSkin.uv([RB[n * 3], RB[n * 3 + 1], RB[n * 3 + 2]], hit ? H.n : nn, T.ax, uv);
        } else {
          uv[0] = x;
          uv[1] = y;
        }
        const v = sh.vert(uv[0], uv[1], T, 1);
        if (o.wet) tisWet(sh, v, o.wet[0], o.wet[1] * smooth(0.25, 1, max(f, 1 - e * 2.2)));
        sh.vn[v] = n;
        sh.vo[v] = 0.5;
        sh.vm[v] = 0;
      }
    // the raw side
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const n = j * nu + i,
          f = j / (nv - 1),
          v = sh.vert(o.hx[i] + o.dx[i] * o.len[i] * f + 0.37, o.hy[i] + o.dy[i] * o.len[i] * f, o.under(f, i / (nu - 1)), 0.8 + 0.4 * rnd());
        sh.vn[v] = n;
        sh.vo[v] = -0.5;
        sh.vm[v] = 1;
      }
    // which way round it is
    const e1 = [RB[3] - RB[0], RB[4] - RB[1], RB[5] - RB[2]],
      e2 = [RB[nu * 3] - RB[0], RB[nu * 3 + 1] - RB[1], RB[nu * 3 + 2] - RB[2]],
      d0 = [s[0] * o.dx[0] + t[0] * o.dy[0], s[1] * o.dx[0] + t[1] * o.dy[0], s[2] * o.dx[0] + t[2] * o.dy[0]],
      sg = (this.sg = vdot(vcross(e1, e2), nn) >= 0 ? 1 : -1);
    this.asg = vdot(e1, vcross(d0, nn)) >= 0 ? 1 : -1;
    for (let j = 0; j < nv - 1; j++)
      for (let i = 0; i < nu - 1; i++) {
        const a = j * nu + i,
          b = a + 1,
          c = a + nu + 1,
          d = a + nu;
        if (sg > 0) {
          sh.quad(a, b, c, d);
          sh.quad(N + a, N + d, N + c, N + b);
        } else {
          sh.quad(a, d, c, b);
          sh.quad(N + a, N + b, N + c, N + d);
        }
      }
    // the cut edge, all the way round but for the hinge: skin, the pale layer under it, then what the raw side is
    let last = -1;
    const wall = (i, j, ii, jj) => {
      const n = j * nu + i,
        f = j / (nv - 1),
        g = i / (nu - 1),
        v = sh.nv,
        top = sh.vert(0, 0, o.rim(f, g), 1);
      // the top of the edge takes the colour of the skin beside it, wet
      for (let c = 8; c < 20; c++) sh.tb[top * 20 + c] = sh.tb[n * 20 + c];
      sh.tf[top * 5] = sh.tf[n * 5];
      sh.tf[top * 5 + 1] = sh.tf[n * 5 + 1];
      if (o.wet) tisWet(sh, top, o.wet[0], o.wet[1]);
      sh.vert(g * 0.1 + 0.2, f * 0.05, o.rim(f, g), 0.85 + 0.3 * rnd());
      sh.vert(g * 0.1 + 0.2, f * 0.05 + 0.004, o.under(f, g), 0.8);
      for (let k = 0; k < 3; k++) {
        sh.vn[v + k] = n;
        sh.vo[v + k] = k === 0 ? 0.5 : k === 1 ? 0.5 - (o.skin || 0.3) : -0.5;
        sh.vm[v + k] = 2;
        sh.vi[v + k] = jj * nu + ii;
      }
      if (last >= 0) {
        if (sg > 0) {
          sh.quad(last, v, v + 1, last + 1);
          sh.quad(last + 1, v + 1, v + 2, last + 2);
        } else {
          sh.quad(last, last + 1, v + 1, v);
          sh.quad(last + 1, last + 2, v + 2, v + 1);
        }
      }
      last = v;
    };
    for (let j = 0; j < nv - 1; j++) wall(0, j, 1, j);
    wall(0, nv - 1, 1, nv - 2);
    for (let i = 1; i < nu - 1; i++) wall(i, nv - 1, i, nv - 2);
    wall(nu - 1, nv - 1, nu - 2, nv - 2);
    for (let j = nv - 2; j >= 0; j--) wall(nu - 1, j, nu - 2, j);
    // how long everything is, and how it wants to lie
    const D = (a, b) => hypot(RB[a * 3] - RB[b * 3], RB[a * 3 + 1] - RB[b * 3 + 1], RB[a * 3 + 2] - RB[b * 3 + 2]);
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const n = j * nu + i,
          f = j / (nv - 1);
        this.lu[n] = i < nu - 1 ? D(n, n + 1) : 0;
        this.lv[n] = j ? max(0.0015, D(n, n - nu)) : 0;
        this.la[n] = i < nu - 1 && j < nv - 1 ? D(n, n + nu + 1) : 0;
        this.lb[n] = i < nu - 1 && j < nv - 1 ? D(n + 1, n + nu) : 0;
        this.te[n] = j ? this.te[n - nu] + this.lv[n] * 1.04 : 0;
        const a = j === 1 ? o.open * (o.openAt ? o.openAt(i / (nu - 1)) : 1) : j ? o.curl * (0.6 + 0.8 * rnd()) : 0;
        this.ca[n] = Math.cos(a);
        this.sa[n] = Math.sin(a);
        this.ks[n] = lerp(o.k0, o.k1, f);
        this.l2[n] = j > 1 ? (this.lv[n] + this.lv[n - nu]) * Math.cos(min(1.3, abs(a)) / 2) : 0;
      }
    // it starts where it lay, a hair off the skin, and is flung the way the edge went
    site.pose();
    const w = [0, 0, 0],
      kv = o.kick || w;
    for (let i = 0; i < nu; i++) {
      A.press(i, site.h);
      A.at(i, site.h, site.shut);
      for (let c = 0; c < 3; c++) this.ax[i * 3 + c] = A.x[i * 3 + c];
    }
    for (let n = 0; n < N; n++) {
      const j = (n / nu) | 0,
        f = j / (nv - 1);
      site.carry([RB[n * 3], RB[n * 3 + 1], RB[n * 3 + 2]], w);
      for (let c = 0; c < 3; c++) {
        P[n * 3 + c] = j ? w[c] + site.N[c] * (0.001 + 0.004 * f) : A.x[(n % nu) * 3 + c];
        this.q[n * 3 + c] = P[n * 3 + c];
        this.v[n * 3 + c] = kv[c] * f * (0.6 + 0.8 * rnd()) + site.N[c] * (o.pop || 0) * f;
      }
    }
    this.on = true;
    return true;
  }
  // the hinge follows the skin. k: how far through this frame's steps we are, n: how many steps
  pin(k, n) {
    const A = this.A,
      s = this.site,
      nu = this.nu,
      P = this.p,
      X = this.ax,
      N = nu * this.nv,
      dr = this.drag;
    if (k === 0) {
      for (let i = 0; i < nu; i++) {
        if (s.fresh > 0) A.press(i, s.h);
        A.at(i, s.h, s.shut);
      }
      // carried off in one step (a body that is put somewhere else): everything goes with it
      const jx = A.x[0] - X[0],
        jy = A.x[1] - X[1],
        jz = A.x[2] - X[2];
      if (jx * jx + jy * jy + jz * jz > 0.09) {
        for (let n = 0; n < N; n++) {
          P[n * 3] += jx;
          P[n * 3 + 1] += jy;
          P[n * 3 + 2] += jz;
        }
        for (let i = 0; i < nu * 3; i++) X[i] = A.x[i];
        this.v.fill(0);
      }
    }
    const f = 1 / (n - k);
    for (let i = 0; i < nu; i++) {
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
      for (let q = o + nu * 3; q < N * 3; q += nu * 3) {
        P[q] += dx * dr;
        P[q + 1] += dy * dr;
        P[q + 2] += dz * dr;
      }
    }
  }
  step(h, it) {
    const { p: P, q: Q, v: V, nu, nv, site: s } = this,
      C = tisTouch.fill(0),
      N = nu * nv,
      g = 9.8 * this.grav * h,
      dm = Math.exp(-this.damp * h),
      S = s.S,
      T = s.T;
    for (let o = nu * 3; o < N * 3; o += 3) {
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
      // the first row is turned to where the hinge would have it stand; the rest only resist being folded, and keep the curl they were given
      for (let i = 0; i < nu; i++) {
        const o = (nu + i) * 3,
          a = i * 3,
          ks = this.ks[nu + i],
          x = this.d0[i * 2],
          y = this.d0[i * 2 + 1],
          dx = S[0] * x + T[0] * y,
          dy = S[1] * x + T[1] * y,
          dz = S[2] * x + T[2] * y,
          ia = (i > 0 ? i - 1 : i) * 3,
          ib = (i < nu - 1 ? i + 1 : i) * 3;
        let ax = (P[ib] - P[ia]) * this.asg,
          ay = (P[ib + 1] - P[ia + 1]) * this.asg,
          az = (P[ib + 2] - P[ia + 2]) * this.asg;
        const ad = ax * dx + ay * dy + az * dz;
        ax -= dx * ad;
        ay -= dy * ad;
        az -= dz * ad;
        const l = 1 / (Math.sqrt(ax * ax + ay * ay + az * az) || 1),
          c = this.ca[nu + i],
          sn = this.sa[nu + i] * l,
          lv = this.lv[nu + i];
        P[o] += (P[a] + (dx * c + (ay * dz - az * dy) * sn) * lv - P[o]) * ks;
        P[o + 1] += (P[a + 1] + (dy * c + (az * dx - ax * dz) * sn) * lv - P[o + 1]) * ks;
        P[o + 2] += (P[a + 2] + (dz * c + (ax * dy - ay * dx) * sn) * lv - P[o + 2]) * ks;
      }
      for (let n = nu * 2; n < N; n++) if (this.ks[n] > 0) tisLink(P, n * 3, (n - nu * 2) * 3, this.l2[n], n < nu * 3 ? 1 : 0.6, this.ks[n]);
      // nothing stretches
      for (let j = 1; j < nv; j++)
        for (let i = 0; i < nu; i++) {
          const n = j * nu + i,
            o = n * 3;
          tisLink(P, o, o - nu * 3, this.lv[n], j === 1 ? 1 : 0.62, 1);
          if (i < nu - 1) {
            tisLink(P, o, o + 3, this.lu[n], 0.5, 0.9);
            if (j < nv - 1) {
              tisLink(P, o, o + nu * 3 + 3, this.la[n], 0.5, 0.5);
              tisLink(P, o + 3, o + nu * 3, this.lb[n], 0.5, 0.5);
            }
          }
        }
      for (let n = nu; n < N; n++) if (s.keep(P, n * 3, this.th[n] * 0.5 + 0.0008) > 0) C[n] = 1;
    }
    const ih = 1 / h;
    for (let n = nu; n < N; n++) {
      const o = n * 3,
        a = (n % nu) * 3,
        dx = P[o] - P[a],
        dy = P[o + 1] - P[a + 1],
        dz = P[o + 2] - P[a + 2],
        d = Math.sqrt(dx * dx + dy * dy + dz * dz),
        te = this.te[n];
      if (d > te) {
        const e = te / d;
        P[o] = P[a] + dx * e;
        P[o + 1] = P[a + 1] + dy * e;
        P[o + 2] = P[a + 2] + dz * e;
      }
      // what lies against the body does not bounce off it: wet things cling
      const k = C[n] ? 0.2 * ih : ih;
      V[o] = clamp((P[o] - Q[o]) * k, -7, 7);
      V[o + 1] = clamp((P[o + 1] - Q[o + 1]) * k, -7, 7);
      V[o + 2] = clamp((P[o + 2] - Q[o + 2]) * k, -7, 7);
    }
  }
  fill() {
    const B = TisBuf,
      sh = this.sh,
      b = B.room(sh);
    if (b < 0) return;
    const { p: P, nm: M, nu, nv, th, sg } = this,
      F = B.f,
      U = B.u,
      fd = this.fade;
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const n = (j * nu + i) * 3,
          a = (j * nu + (i > 0 ? i - 1 : i)) * 3,
          c = (j * nu + (i < nu - 1 ? i + 1 : i)) * 3,
          d = ((j > 0 ? j - 1 : j) * nu + i) * 3,
          e = ((j < nv - 1 ? j + 1 : j) * nu + i) * 3,
          ux = P[c] - P[a],
          uy = P[c + 1] - P[a + 1],
          uz = P[c + 2] - P[a + 2],
          vx = P[e] - P[d],
          vy = P[e + 1] - P[d + 1],
          vz = P[e + 2] - P[d + 2],
          nx = uy * vz - uz * vy,
          ny = uz * vx - ux * vz,
          nz = ux * vy - uy * vx,
          l = sg / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
        M[n] = nx * l;
        M[n + 1] = ny * l;
        M[n + 2] = nz * l;
      }
    for (let v = 0, o = b * 10; v < sh.nv; v++, o += 10) {
      const n = sh.vn[v] * 3,
        m = sh.vm[v],
        k = th[sh.vn[v]] * sh.vo[v] * fd;
      let nx = M[n],
        ny = M[n + 1],
        nz = M[n + 2];
      let x = P[n],
        y = P[n + 1],
        z = P[n + 2];
      if (fd < 1) {
        // going: it draws back into its hinge
        const a = (sh.vn[v] % nu) * 3;
        x = P[a] + (x - P[a]) * fd;
        y = P[a + 1] + (y - P[a + 1]) * fd;
        z = P[a + 2] + (z - P[a + 2]) * fd;
      }
      F[o] = x + nx * k;
      F[o + 1] = y + ny * k;
      F[o + 2] = z + nz * k;
      F[o + 3] = TIS_LIFT;
      if (m === 1) {
        nx = -nx;
        ny = -ny;
        nz = -nz;
      } else if (m === 2) {
        // the cut edge faces away from the sheet
        const q = sh.vi[v] * 3;
        let ox = P[n] - P[q],
          oy = P[n + 1] - P[q + 1],
          oz = P[n + 2] - P[q + 2];
        const d = ox * nx + oy * ny + oz * nz;
        ox -= nx * d;
        oy -= ny * d;
        oz -= nz * d;
        const l = 1 / (Math.sqrt(ox * ox + oy * oy + oz * oz) || 1),
          w = sh.vo[v] * 0.9; // and a little the way of the side it is nearer, so the edge is rounded and not ruled
        nx = ox * l + nx * w;
        ny = oy * l + ny * w;
        nz = oz * l + nz * w;
        const l2 = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
        nx *= l2;
        ny *= l2;
        nz *= l2;
      }
      U[o + 4] = ((nx * 127) & 255) | (((ny * 127) & 255) << 8) | (((nz * 127) & 255) << 16);
    }
  }
}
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
// vertex v of a shape takes on what has run over it: k of the way to the fluid W
function tisWet(sh, v, W, k) {
  const B = sh.tb,
    o = v * 20 + 8;
  if (k <= 0) return;
  k = min(1, k);
  B[o] += (W.r - B[o]) * k;
  B[o + 1] += (W.g - B[o + 1]) * k;
  B[o + 2] += (W.b - B[o + 2]) * k;
  B[o + 3] += (W.rough - B[o + 3]) * k;
  B[o + 5] *= 1 - k; // no metal shows through it
  B[o + 8] = max(B[o + 8], 255 * k);
  B[o + 9] *= 1 - k;
}
// ───── a chain of knots: a strand across the gape, a tendon, a thread, a fibre of muscle, a loop of gut. Tied at one end or at both
const TIS_CN = 14,
  TIS_CK = 6;
class TisChain {
  constructor() {
    const N = TIS_CN;
    this.p = new Float32Array(N * 3);
    this.q = new Float32Array(N * 3);
    this.v = new Float32Array(N * 3);
    this.r = new Float32Array(N); // how thick, slack
    this.l = new Float32Array(N); // how long each piece is, slack
    this.ro = new Float32Array(N * 3); // where each knot would stand if it were stiff, from its tie, in the wound's frame
    this.kr = new Float32Array(N); // and how stiff it is there
    this.A = new TisTies(2);
    this.ax = new Float32Array(6);
    this.sh = new TisShape(N * TIS_CK + 4, (N - 1) * TIS_CK * 6 + 4 * TIS_CK * 3);
    this.fr = new Float32Array(3);
    this.on = false;
    this.kind = 1;
  }
  // o: n knots, K sides, a: [x, y, depth, shut] of the first tie in the wound's plane, b: the same for the other end or null, len: slack length (else what it
  // spans now), r(f): radius along it, paint(f), st: how hard it resists being drawn out (1 not at all), brk: parts when drawn out by this much, weak: where,
  // rest(k) → [x, y, h] where knot k stands from the first tie and stiff(f): how firmly, grav, damp, drag, hole: may lie inside the wound, flesh
  make(site, o, rnd) {
    const n = (this.n = o.n),
      K = (this.K = o.K || 4),
      A = this.A,
      an = site.h.an,
      s = site.s,
      t = site.t,
      P = this.p;
    this.site = site;
    this.age = 0;
    this.fade = 1;
    this.flesh = !!o.flesh;
    this.grav = o.grav === undefined ? 1 : o.grav;
    this.damp = o.damp === undefined ? 2.5 : o.damp;
    this.drag = o.drag === undefined ? 0.5 : o.drag;
    this.st = o.st === undefined ? 1 : o.st;
    this.brk = o.brk || 0;
    this.weak = o.weak === undefined ? (n / 2) | 0 : o.weak;
    this.cut = -1;
    this.hole = !!o.hole;
    this.two = !!o.b;
    this.thin = o.thin || 0;
    this.tip = o.tip === undefined ? 0.25 : o.tip;
    const tie = (k, q) => {
      if (!site.drop(q[0], q[1], site.h0)) return false;
      const g = q[3] || 0,
        m = site.mid(q[1] / site.L),
        d = q[0] > m ? -1 : 1; // drawn in towards the middle line while the wound is shut
      A.set(k, an, q[2] || 0, s[0] * d * g, s[1] * d * g, s[2] * d * g);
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
        this.ro[k * 3 + c] = q ? q[c] : 0;
        P[k * 3 + c] = (o.b ? lerp(A.x[c], A.x[3 + c], f) : A.x[c]) + (q ? site.S[c] * q[0] + site.T[c] * q[1] + site.N[c] * q[2] : o.b ? 0 : -site.N[c] * 0.001 * k);
        this.q[k * 3 + c] = P[k * 3 + c];
        this.v[k * 3 + c] = o.kick ? o.kick[c] * f * (0.5 + rnd()) : 0;
      }
      this.kr[k] = o.stiff ? o.stiff(f) : 0;
      this.r[k] = o.r(f, k);
      if (k) span += hypot(P[k * 3] - P[k * 3 - 3], P[k * 3 + 1] - P[k * 3 - 2], P[k * 3 + 2] - P[k * 3 - 1]);
    }
    const len = o.len || span;
    for (let k = 0; k < n - 1; k++) this.l[k] = max(0.0008, len / (n - 1)) * (o.seg ? o.seg(k) : 1);
    // what it is made of does not change; only which pieces are still joined
    const sh = this.sh;
    sh.clear();
    let at = 0;
    for (let k = 0; k < n; k++) {
      const f = k / (n - 1),
        Pt = o.paint(f, k),
        c = this.r[k] * TAU;
      for (let j = 0; j < K; j++) sh.vert((j / K) * max(c, 0.004) * (o.wrap || 1), at, Pt, 0.82 + 0.36 * rnd());
      at += this.l[k] || 0;
    }
    for (let e = 0; e < 4; e++) sh.vert(0, e < 2 ? e * at : at * 0.5, o.paint(e === 0 ? 0 : e === 1 ? 1 : this.weak / (n - 1), 0), 0.8);
    this.join();
    this.on = true;
    return true;
  }
  // its triangles, as it is joined now
  join() {
    const sh = this.sh,
      n = this.n,
      K = this.K,
      e = n * K;
    sh.ni = 0;
    for (let k = 0; k < n - 1; k++) {
      if (k === this.cut) continue;
      for (let j = 0; j < K; j++) {
        const a = k * K + j,
          b = k * K + ((j + 1) % K);
        sh.quad(a, b, b + K, a + K);
      }
    }
    // ends that hang free are closed with a point
    const cap = (k, v, fwd) => {
      for (let j = 0; j < K; j++) {
        const a = k * K + j,
          b = k * K + ((j + 1) % K);
        fwd ? sh.tri(a, b, v) : sh.tri(b, a, v);
      }
    };
    cap(0, e, false);
    cap(n - 1, e + 1, true);
    if (this.cut >= 0) {
      cap(this.cut, e + 2, true);
      cap(this.cut + 1, e + 3, false);
    }
  }
  pin(k, n) {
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
      dr = this.drag,
      dx = (A.x[0] - X[0]) * f,
      dy = (A.x[1] - X[1]) * f,
      dz = (A.x[2] - X[2]) * f;
    for (let c = 0; c < (this.two ? 6 : 3); c++) X[c] += (A.x[c] - X[c]) * f;
    // each half goes with the end it still hangs on
    const half = this.two && this.cut >= 0 ? this.cut : m - 1,
      ex = this.two ? (A.x[3] - X[3]) * f : 0;
    for (let i = 1; i < m; i++) {
      const o = i * 3,
        far = i > half;
      if (far && this.two) {
        P[o] += (A.x[3] - X[3]) * f * dr;
        P[o + 1] += (A.x[4] - X[4]) * f * dr;
        P[o + 2] += (A.x[5] - X[5]) * f * dr;
      } else {
        P[o] += dx * dr;
        P[o + 1] += dy * dr;
        P[o + 2] += dz * dr;
      }
    }
    P[0] = X[0];
    P[1] = X[1];
    P[2] = X[2];
    if (this.two) {
      const o = (m - 1) * 3;
      P[o] = X[3];
      P[o + 1] = X[4];
      P[o + 2] = X[5];
    }
    return ex;
  }
  step(h, it) {
    const { p: P, q: Q, v: V, n, site: s, l: L } = this,
      C = tisTouch.fill(0),
      g = 9.8 * this.grav * h,
      dm = Math.exp(-this.damp * h),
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
    for (let k = 0; k < it; k++) {
      for (let i = 1; i < last; i++) {
        const kr = this.kr[i];
        if (kr <= 0) continue;
        // what is stiff stands the way it was made, however the body turns
        const o = i * 3,
          R0 = this.ro,
          a = i > this.cut && this.cut >= 0 && this.two ? (n - 1) * 3 : 0,
          x = R0[o] - R0[a],
          y = R0[o + 1] - R0[a + 1],
          z = R0[o + 2] - R0[a + 2];
        P[o] += (P[a] + S[0] * x + T[0] * y + Nn[0] * z - P[o]) * kr;
        P[o + 1] += (P[a + 1] + S[1] * x + T[1] * y + Nn[1] * z - P[o + 1]) * kr;
        P[o + 2] += (P[a + 2] + S[2] * x + T[2] * y + Nn[2] * z - P[o + 2]) * kr;
      }
      for (let i = 0; i < n - 1; i++) {
        if (i === this.cut) continue;
        const o = i * 3,
          a = i === 0 ? 0 : i === n - 2 && this.two ? 1 : 0.5,
          st = this.cut >= 0 ? 1 : i === this.weak ? this.st * 0.45 : this.st;
        tisLink(P, o, o + 3, L[i], a, st);
      }
      for (let i = 1; i < last; i++) if (s.keep(P, i * 3, this.r[i] + 0.0006, this.hole) > 0) C[i] = 1;
    }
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
        len += hypot(P[i * 3 + 3] - P[i * 3], P[i * 3 + 4] - P[i * 3 + 1], P[i * 3 + 5] - P[i * 3 + 2]);
        slack += L[i];
      }
      if (len > slack * this.brk) {
        this.cut = this.weak;
        this.join();
        return true;
      }
    }
    return false;
  }
  fill() {
    const B = TisBuf,
      sh = this.sh,
      b = B.room(sh);
    if (b < 0) return;
    const { p: P, n, K, r: Rr, l: L, site: s } = this,
      F = B.f,
      U = B.u,
      fd = this.fade,
      deep = this.hole,
      px = Tissue.px;
    // a frame carried along it, so it does not twist
    let rx = s.N[0],
      ry = s.N[1],
      rz = s.N[2],
      o = b * 10;
    const tip = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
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
      const bx = ty * rz - tz * ry,
        by = tz * rx - tx * rz,
        bz = tx * ry - ty * rx;
      // drawn out it thins; where it has parted it ends in a point
      const la = k > 0 && k - 1 !== this.cut ? hypot(P[q] - P[q - 3], P[q + 1] - P[q - 2], P[q + 2] - P[q - 1]) / L[k - 1] : 0,
        lb = k < n - 1 && k !== this.cut ? hypot(P[q + 3] - P[q], P[q + 4] - P[q + 1], P[q + 5] - P[q + 2]) / L[k] : 0,
        str = la && lb ? (la + lb) / 2 : la || lb || 1,
        end = (k === this.cut || k === this.cut + 1) && this.cut >= 0 ? 0.3 : (k === n - 1 && !this.two) || (k === 0 && this.free0) ? this.tip : 1;
      let r = (Rr[k] / Math.sqrt(max(0.4, str))) * end * fd;
      const x = P[q],
        y = P[q + 1],
        z = P[q + 2],
        pull = deep ? s.pull(x, y, z) : TIS_LIFT;
      // far off a thread is drawn as wide as it must be to be seen at all
      if (this.thin) {
        const ex = Tissue.eye[0] - x,
          ey = Tissue.eye[1] - y,
          ez = Tissue.eye[2] - z;
        r = max(r, Math.sqrt(ex * ex + ey * ey + ez * ez) * px * this.thin);
      }
      for (let j = 0; j < K; j++, o += 10) {
        const cs = TIS_COS[K][j],
          sn = TIS_SIN[K][j],
          nx = rx * cs + bx * sn,
          ny = ry * cs + by * sn,
          nz = rz * cs + bz * sn;
        F[o] = x + nx * r;
        F[o + 1] = y + ny * r;
        F[o + 2] = z + nz * r;
        F[o + 3] = pull;
        U[o + 4] = ((nx * 127) & 255) | (((ny * 127) & 255) << 8) | (((nz * 127) & 255) << 16);
      }
      // the points that close the ends
      const e = k === 0 ? 0 : k === n - 1 ? 1 : k === this.cut ? 2 : k === this.cut + 1 && this.cut >= 0 ? 3 : -1;
      if (e >= 0) {
        const sgn = e === 0 || e === 3 ? -1 : 1,
          w = r * (e > 1 || !((e === 0 && !this.free0) || (e === 1 && this.two)) ? 1.6 : 0.2) * sgn;
        tip[e * 3] = x + tx * w;
        tip[e * 3 + 1] = y + ty * w;
        tip[e * 3 + 2] = z + tz * w;
        const oo = (b + n * K + e) * 10;
        F[oo] = tip[e * 3];
        F[oo + 1] = tip[e * 3 + 1];
        F[oo + 2] = tip[e * 3 + 2];
        F[oo + 3] = pull;
        U[oo + 4] = ((tx * sgn * 127) & 255) | (((ty * sgn * 127) & 255) << 8) | (((tz * sgn * 127) & 255) << 16);
      }
      if (k === 0 && n === 1) break;
    }
    // ends that are not there: fold them on to a point that is
    for (let e = 2; e < 4; e++)
      if (this.cut < 0) {
        const oo = (b + n * K + e) * 10,
          a = b * 10;
        F[oo] = F[a];
        F[oo + 1] = F[a + 1];
        F[oo + 2] = F[a + 2];
        F[oo + 3] = F[a + 3];
        U[oo + 4] = U[a + 4];
      }
  }
}
const TIS_COS = [],
  TIS_SIN = [];
for (let k = 0; k <= TIS_CK; k++) {
  TIS_COS.push(Array.from({ length: k }, (_, j) => Math.cos((j / k) * TAU)));
  TIS_SIN.push(Array.from({ length: k }, (_, j) => Math.sin((j / k) * TAU)));
}
// ───── things that do not bend: a splinter, a shard, a petal of torn plate, a curl of wax, the broken end of a bone. Carried whole by the skin they stand in
class TisBit {
  constructor() {
    this.A = new TisTies(1);
    this.sh = new TisShape(128, 540);
    this.M = new Float32Array(12);
    this.on = false;
    this.kind = 2;
  }
  // build(sh) lays it out about the tie at x, y of the wound's plane: x across the wound, y along it, z out of the skin
  make(site, x, y, shut, build, o = {}) {
    if (!site.drop(x, y, site.h0)) return false;
    const A = this.A,
      sh = this.sh,
      s = site.s,
      d = x > site.mid(y / site.L) ? -1 : 1;
    A.set(0, site.h.an, 0, s[0] * d * shut, s[1] * d * shut, s[2] * d * shut);
    sh.clear();
    build(sh);
    sh.normals(0, 0);
    const n = [A.n[0], A.n[1], A.n[2]],
      e1 = vnorm(vmad(s, n, -vdot(s, n))),
      e2 = vcross(e1, n),
      P = sh.lp,
      N = sh.ln;
    for (let i = 0; i < sh.nv * 3; i += 3)
      for (const V of [P, N]) {
        const a = V[i],
          b = V[i + 1],
          c = V[i + 2];
        for (let k = 0; k < 3; k++) V[i + k] = e1[k] * a + e2[k] * b + n[k] * c + (V === P ? A.b[k] : 0);
      }
    this.site = site;
    this.fade = 1;
    this.age = 0;
    this.flesh = !!o.flesh;
    this.hole = !!o.hole;
    this.on = true;
    return true;
  }
  pin() {}
  step() {
    return false;
  }
  fill() {
    const B = TisBuf,
      sh = this.sh,
      b = B.room(sh);
    if (b < 0) return;
    const A = this.A,
      s = this.site,
      M = this.M,
      F = B.f,
      U = B.u,
      P = sh.lp,
      N = sh.ln,
      fd = this.fade;
    if (s.fresh > 0) A.press(0, s.h);
    A.mat(0, s.h, M);
    A.at(0, s.h, s.shut);
    // it stands where its tie stands, and is turned as the skin there is turned
    const bx = A.b[0],
      by = A.b[1],
      bz = A.b[2],
      ax = A.x[0],
      ay = A.x[1],
      az = A.x[2],
      k = 1 / (Math.sqrt(M[0] * M[0] + M[4] * M[4] + M[8] * M[8]) || 1);
    for (let v = 0, o = b * 10, i = 0; v < sh.nv; v++, o += 10, i += 3) {
      const x = (P[i] - bx) * fd,
        y = (P[i + 1] - by) * fd,
        z = (P[i + 2] - bz) * fd,
        wx = ax + M[0] * x + M[1] * y + M[2] * z,
        wy = ay + M[4] * x + M[5] * y + M[6] * z,
        wz = az + M[8] * x + M[9] * y + M[10] * z,
        nx = (M[0] * N[i] + M[1] * N[i + 1] + M[2] * N[i + 2]) * k,
        ny = (M[4] * N[i] + M[5] * N[i + 1] + M[6] * N[i + 2]) * k,
        nz = (M[8] * N[i] + M[9] * N[i + 1] + M[10] * N[i + 2]) * k;
      F[o] = wx;
      F[o + 1] = wy;
      F[o + 2] = wz;
      F[o + 3] = this.hole ? s.pull(wx, wy, wz) : TIS_LIFT;
      U[o + 4] = ((nx * 127) & 255) | (((ny * 127) & 255) << 8) | (((nz * 127) & 255) << 16);
    }
  }
}
// a tapering prism with flat sides: a splinter, a sliver of glass, a spike of bone. o: base, dir, len, r0, r1, K, rings, flat, bend [x,y,z], paint(f, face)
function tisSpike(sh, o, rnd) {
  const K = o.K || 3,
    Rn = o.rings || 3,
    d = vnorm(o.dir),
    e1 = vnorm(vcross(d, abs(d[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])),
    e2 = vcross(d, e1),
    a0 = rnd() * TAU,
    cr = [],
    bend = o.bend || [0, 0, 0],
    fl = o.flat || 1;
  for (let j = 0; j < K; j++) cr.push([a0 + ((j + (rnd() - 0.5) * 0.5) / K) * TAU, 0.7 + 0.6 * rnd()]);
  for (let j = 0; j < K; j++)
    for (let i = 0; i < Rn; i++) {
      const f = i / (Rn - 1),
        r = lerp(o.r0, o.r1 || 0.0003, pow(f, o.tp || 1)),
        P = o.paint(f, j),
        sd = 0.8 + 0.4 * rnd();
      let b = 0;
      for (const C of [cr[j], cr[(j + 1) % K]]) {
        const cx = cos(C[0]) * r * C[1],
          sy = sin(C[0]) * r * C[1] * fl,
          g = o.len * f;
        b = sh.put(o.base[0] + d[0] * g + bend[0] * f * f + e1[0] * cx + e2[0] * sy, o.base[1] + d[1] * g + bend[1] * f * f + e1[1] * cx + e2[1] * sy, o.base[2] + d[2] * g + bend[2] * f * f + e1[2] * cx + e2[2] * sy, j * 0.013 + (C === cr[j] ? 0 : r * 1.5), g, P, sd);
      }
      if (i) sh.quad(b - 3, b - 2, b, b - 1);
    }
}
// a flat broken piece standing at a slant: o: org, a, b (the two ways it lies), ra, rb, th, n corners, top, under, rim paints
function tisPlate(sh, o, rnd) {
  const n = o.n || 6,
    a = vnorm(o.a),
    c = vnorm(vcross(a, o.b)),
    b = vcross(c, a),
    pts = [],
    h = o.th * 0.5,
    at = (p, s) => [o.org[0] + a[0] * p[0] + b[0] * p[1] + c[0] * s, o.org[1] + a[1] * p[0] + b[1] * p[1] + c[1] * s, o.org[2] + a[2] * p[0] + b[2] * p[1] + c[2] * s];
  for (let j = 0; j < n; j++) {
    const g = ((j + (rnd() - 0.5) * 0.7) / n) * TAU,
      k = 0.55 + 0.7 * rnd();
    pts.push([cos(g) * o.ra * k, sin(g) * o.rb * k]);
  }
  for (const s of [1, -1]) {
    const P = s > 0 ? o.top : o.under,
      q = at([0, 0], h * s * 1.3),
      c0 = sh.put(q[0], q[1], q[2], 0, 0, P, 1);
    for (let j = 0; j < n; j++) {
      const q = at(pts[j], h * s);
      sh.put(q[0], q[1], q[2], pts[j][0], pts[j][1], P, 0.85 + 0.3 * rnd());
    }
    for (let j = 0; j < n; j++) s > 0 ? sh.tri(c0, c0 + 1 + j, c0 + 1 + ((j + 1) % n)) : sh.tri(c0, c0 + 1 + ((j + 1) % n), c0 + 1 + j);
  }
  for (let j = 0; j < n; j++) {
    const p = pts[j],
      q = pts[(j + 1) % n],
      v = sh.nv,
      sd = 0.75 + 0.5 * rnd(),
      w = [at(p, h), at(p, -h), at(q, -h), at(q, h)];
    for (let k = 0; k < 4; k++) sh.put(w[k][0], w[k][1], w[k][2], j * 0.02 + (k > 1 ? 0.01 : 0), k === 1 || k === 2 ? o.th : 0, o.rim, sd);
    sh.quad(v, v + 1, v + 2, v + 3);
  }
}
// a strip that curls: a petal of plate bent out, a shaving of wax, a slab of wood lifted off the grain. o: org, dir (the way it grows at the root),
// up (which way its outer face looks there), len, w0, w1, th, curl (how far it has rolled by its end), rings, top, under, rim, jag
function tisRibbon(sh, o, rnd) {
  const Rn = o.rings || 6,
    dir = vnorm(o.dir),
    up = vnorm(vmad(o.up, dir, -vdot(o.up, dir))),
    side = vcross(up, dir),
    c = o.org.slice(),
    seg = o.len / (Rn - 1),
    h = o.th * 0.5,
    v0 = sh.nv;
  let lean = 0;
  for (let i = 0; i < Rn; i++) {
    const f = i / (Rn - 1),
      g = o.curl * f * (o.ease ? f : 1),
      cg = cos(g),
      sg = sin(g),
      nr = [up[0] * cg - dir[0] * sg, up[1] * cg - dir[1] * sg, up[2] * cg - dir[2] * sg],
      w = lerp(o.w0, o.w1, pow(f, o.tp || 1)) * (i && i < Rn - 1 ? 1 + (o.jag || 0) * (rnd() - 0.5) : 1) * 0.5;
    if (i) {
      const gm = o.curl * (f - 0.5 / (Rn - 1)) * (o.ease ? f : 1);
      for (let k = 0; k < 3; k++) c[k] += (dir[k] * cos(gm) + up[k] * sin(gm)) * seg;
      lean += (o.skew || 0) * seg * (rnd() - 0.3);
    }
    const T = o.top(f),
      Un = o.under(f),
      E = o.rim(f),
      sd = 0.85 + 0.3 * rnd();
    // top left and right, under left and right, then the two edges with corners of their own
    for (let k = 0; k < 8; k++) {
      const s = k === 0 || k === 2 || k === 4 || k === 5 ? -1 : 1,
        t = k < 2 || k === 4 || k === 6 ? 1 : -1;
      sh.put(c[0] + side[0] * (w * s + lean) + nr[0] * h * t, c[1] + side[1] * (w * s + lean) + nr[1] * h * t, c[2] + side[2] * (w * s + lean) + nr[2] * h * t, w * s + (k > 3 ? 0.3 : 0), f * o.len, k < 2 ? T : k < 4 ? Un : E, sd);
    }
    if (i) {
      const b = v0 + i * 8,
        a = b - 8;
      sh.quad(a, b, b + 1, a + 1);
      sh.quad(a + 2, a + 3, b + 3, b + 2);
      sh.quad(a + 4, a + 5, b + 5, b + 4);
      sh.quad(a + 6, b + 6, b + 7, a + 7);
    }
  }
  // the end is closed
  const e = v0 + (Rn - 1) * 8;
  sh.quad(e + 4, e + 5, e + 7, e + 6);
}
// ───── a lump knocked clean out: skin on one face, a rind of fat, torn flesh behind. It flies, lands, and lies there
const TIS_LS = 8,
  TIS_LR = 5;
class TisChunk {
  constructor() {
    this.sh = new TisShape(TIS_LS * TIS_LR + 2, TIS_LS * TIS_LR * 6);
    this.x = [0, 0, 0];
    this.v = [0, 0, 0];
    this.w = [0, 0, 0];
    this.q = [0, 0, 0, 1];
    this.pts = new Float32Array(18);
    this.on = false;
  }
  // o: a, b, c half sizes (c through the skin), skin, fat, flesh paints, blood, v
  make(site, o, rnd) {
    const sh = this.sh,
      S = TIS_LS,
      Rn = TIS_LR,
      out = [];
    sh.clear();
    for (let j = 0; j < S; j++) out.push(0.7 + 0.55 * rnd());
    const top = sh.put(0, 0, o.c * 0.42, 0, 0, o.skin, 1);
    for (let i = 1; i <= Rn; i++) {
      const g = (i / (Rn + 1)) * PI,
        z = cos(g),
        rr = sin(g),
        P = i === 1 ? o.skin : i === 2 ? o.fat : i === 3 ? tisMix(o.fat, o.flesh, 0.6) : o.flesh;
      for (let j = 0; j < S; j++) {
        const a = ((j + (i > 2 ? (rnd() - 0.5) * 0.5 : 0)) / S) * TAU,
          k = out[j] * (i > 2 ? 0.75 + 0.5 * rnd() : i === 2 ? 1.04 : 1),
          x = cos(a) * rr * k * o.a,
          y = sin(a) * rr * k * o.b;
        sh.put(x, y, (z > 0 ? z * 0.5 : z * (0.7 + 0.6 * rnd())) * o.c, x, y, P, i > 1 ? 0.75 + 0.5 * rnd() : 1);
      }
    }
    const bot = sh.put((rnd() - 0.5) * o.a * 0.5, (rnd() - 0.5) * o.b * 0.5, -o.c * (0.8 + 0.4 * rnd()), 0.1, 0.1, o.flesh, 0.8);
    for (let j = 0; j < S; j++) {
      const k = (j + 1) % S;
      sh.tri(top, 1 + j, 1 + k);
      for (let i = 0; i < Rn - 1; i++) sh.quad(1 + i * S + j, 1 + (i + 1) * S + j, 1 + (i + 1) * S + k, 1 + i * S + k);
      sh.tri(bot, 1 + (Rn - 1) * S + k, 1 + (Rn - 1) * S + j);
    }
    sh.normals(0, 0);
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
    return true;
  }
  step(dt) {
    this.t += dt;
    if (this.t > this.life) {
      this.fade -= dt * 1.2;
      if (this.fade <= 0) this.on = false;
      return;
    }
    if (this.still || dt < 0.0015) return;
    const N = dt > 0.02 ? 2 : 1,
      h = min(dt, 0.033) / N;
    for (let s = 0; s < N; s++) this.sub(h);
    // it sheds as it goes
    this.dt -= dt;
    if (this.wet > 0 && this.dt <= 0 && !this.rest) {
      this.dt = 0.05 + 0.08 * random();
      this.wet -= 0.07;
      Spill.bead(this.bid, this.x[0], this.x[1], this.x[2], this.v[0] * 0.5 + rnd(-0.3, 0.3), this.v[1] * 0.5, this.v[2] * 0.5 + rnd(-0.3, 0.3), rnd(0.004, 0.009), 1.6, 0);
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
    const l = 1 / hypot(q[0], q[1], q[2], q[3]);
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
        Snd.play('thudFlesh', { p: [x, g, z], v: 0.12 + 0.25 * kk, r: 1.7 + 0.3 * random() });
        if (this.wet > 0 && g >= 0) Stains.add(x, z, rnd(0.6, 1.1) * this.r * (0.8 + kk), { blood: this.blood, dir: atan2(v[2], v[0]), long: 1.4, tail: 0.6 });
      }
      const ut = [u[0], 0, u[2]],
        ul = hypot(ut[0], ut[2]),
        f = ul > 1e-4 ? min(0.9 * j, 0.9 * ul * k) / ul : 0,
        J = [-ut[0] * f, j, -ut[2] * f],
        T = vcross(p, J);
      for (let c = 0; c < 3; c++) {
        v[c] += J[c];
        w[c] += T[c] * ii;
      }
      if (ul > 0.6 && this.wet > 0 && g >= 0 && random() < 0.2) {
        this.wet -= 0.05;
        Stains.add(x, z, rnd(0.02, 0.04), { kind: 'drag', blood: this.blood, dir: atan2(v[2], v[0]), long: 1.8, k: 0.6 });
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
        if (this.wet > 0 && !this.sunk) Stains.pool(X[0], X[2], clamp(this.r * 1.6, 0.03, 0.12), this.blood, 3);
      }
    } else this.rest = 0;
    if (this.sunk && this.t > 7) this.life = min(this.life, this.t + 0.1);
  }
  fill() {
    const B = TisBuf,
      sh = this.sh,
      b = B.room(sh);
    if (b < 0) return;
    const [x, y, z, w] = this.q,
      X = this.x,
      k = this.fade,
      F = B.f,
      U = B.u,
      P = sh.lp,
      N = sh.ln,
      m0 = 1 - 2 * (y * y + z * z),
      m1 = 2 * (x * y - w * z),
      m2 = 2 * (x * z + w * y),
      m3 = 2 * (x * y + w * z),
      m4 = 1 - 2 * (x * x + z * z),
      m5 = 2 * (y * z - w * x),
      m6 = 2 * (x * z - w * y),
      m7 = 2 * (y * z + w * x),
      m8 = 1 - 2 * (x * x + y * y);
    for (let v = 0, o = b * 10, i = 0; v < sh.nv; v++, o += 10, i += 3) {
      F[o] = X[0] + (m0 * P[i] + m1 * P[i + 1] + m2 * P[i + 2]) * k;
      F[o + 1] = X[1] + (m3 * P[i] + m4 * P[i + 1] + m5 * P[i + 2]) * k + 0.002;
      F[o + 2] = X[2] + (m6 * P[i] + m7 * P[i + 1] + m8 * P[i + 2]) * k;
      F[o + 3] = 0;
      const nx = m0 * N[i] + m1 * N[i + 1] + m2 * N[i + 2],
        ny = m3 * N[i] + m4 * N[i + 1] + m5 * N[i + 2],
        nz = m6 * N[i] + m7 * N[i + 1] + m8 * N[i + 2];
      U[o + 4] = ((nx * 127) & 255) | (((ny * 127) & 255) << 8) | (((nz * 127) & 255) << 16);
    }
  }
}
const vnorm4 = q => {
  const l = 1 / (hypot(q[0], q[1], q[2], q[3]) || 1);
  return [q[0] * l, q[1] * l, q[2] * l, q[3] * l];
};
// ───── the whole of it
const Tissue = {
  eye: [0, 0, 0],
  px: 0.0012,
  rare: 1, // how often the rare things happen (the test rigs turn it up)
  ready: false,
  live: 0,
  sites: [],
  items: [], // sheets, chains and bits, all of them, in use or not
  chunks: [],
  init() {
    const q = R.q,
      B = TisBuf;
    B.u = new Uint32Array(TIS_VERTS * 10);
    B.f = new Float32Array(B.u.buffer);
    B.ix = new Uint16Array(TIS_IDX);
    this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);
    this.vb = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    gl.bufferData(gl.ARRAY_BUFFER, B.u.byteLength, gl.DYNAMIC_DRAW);
    const S = TIS_STRIDE;
    for (const [i, n, t, nm, o] of [
      [0, 4, gl.FLOAT, false, 0],
      [1, 4, gl.BYTE, true, 16],
      [2, 2, gl.FLOAT, false, 20],
      [3, 4, gl.UNSIGNED_BYTE, true, 28],
      [4, 4, gl.UNSIGNED_BYTE, true, 32],
      [5, 4, gl.UNSIGNED_BYTE, true, 36],
    ]) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, n, t, nm, S, o);
    }
    this.ib = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, B.ix.byteLength, gl.DYNAMIC_DRAW);
    gl.bindVertexArray(null);
    R.P.tissue = new Program('tissue', VS_TISSUE, FS_MAIN, (R.Q.hq ? 'HQ=1 ' : '') + (R.Q.wet ? 'WETREF=' + R.Q.wet + ' GLOW=1 ' : '') + (R.Q.balls ? 'BALLS=' + R.Q.balls + ' ' : '') + 'SKIN=1 CUT=1');
    this.sites = Array.from({ length: [10, 16, 24][q] }, () => new TisSite());
    this.items = [];
    for (let i = 0; i < [10, 18, 28][q]; i++) this.items.push(new TisSheet());
    for (let i = 0; i < [18, 36, 60][q]; i++) this.items.push(new TisChain());
    for (let i = 0; i < [16, 30, 48][q]; i++) this.items.push(new TisBit());
    this.chunks = Array.from({ length: [3, 6, 9][q] }, () => new TisChunk());
    this.it = [2, 3, 4][q];
    this.qs = [0.5, 0.8, 1][q];
    this.groups = [];
    Bus.on('gore', e => {
      if (e.level === 'none') this.wipe();
      else if (e.level === 'less') {
        for (const x of this.items) if (x.on && x.flesh) this.free(x);
        for (const c of this.chunks) c.on = false;
      }
    });
    this.ready = true;
  },
  wipe() {
    for (const x of this.items) x.on = false;
    for (const s of this.sites) s.on = false;
    for (const c of this.chunks) c.on = false;
    this.live = 0;
  },
  free(x) {
    x.on = false;
    if (--x.site.n <= 0) x.site.on = false;
  },
  // everything that grew on creature f goes at once (it is healed, or gone)
  clear(f) {
    if (!this.ready || !f || !f.hides) return;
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
      const free = [0, 0, 0];
      for (const x of this.items) if (!x.on) free[x.kind]++;
      if (free[0] >= (R.q ? 3 : 2) && free[1] >= (R.q ? 10 : 5) && free[2] >= (R.q ? 6 : 4) && this.sites.some(s => !s.on)) return;
      let old = null;
      for (const s of this.sites) if (s.on && (!old || s.born < old.born)) old = s;
      if (!old) return;
      for (const x of this.items) if (x.on && x.site === old) x.on = false;
      old.on = false;
    }
  },
  clock: 0,
  // Blow.close() tells us of each wound a blow leaves
  wound(w, blow) {
    if (!this.ready || !w || !w.on || !w.h || !w.h.an || !w.h.act) return;
    this.grow(w, (blow && blow.o && blow.o.power) || 1, blow);
  },
  add(site, kind, f) {
    const x = this.get(kind);
    if (!x) return null;
    if (!f(x)) return null;
    site.n++;
    return x;
  },
  // a hinge along one lip, from u0 to u1 of the wound's length. The sheet lay towards the middle of the wound from there
  lip(site, o, u0, u1, side, lenAt) {
    const nu = o.nu;
    o.hx = [];
    o.hy = [];
    o.dx = [];
    o.dy = [];
    o.len = [];
    o.shut = [];
    o.skew = [];
    for (let i = 0; i < nu; i++) {
      const g = i / (nu - 1),
        u = lerp(u0, u1, g),
        hw = site.half(u);
      o.skew.push(side * (g - 0.5) * (u1 - u0) * site.L * (o.taper === undefined ? 0.55 : o.taper)); // narrower at its free edge than at its root
      o.hx.push(site.mid(u) + side * (hw + 0.0008));
      o.hy.push(u * site.L);
      o.dx.push(-side);
      o.dy.push(0);
      o.len.push(max(0.003, lenAt(g, hw)));
      o.shut.push(hw);
    }
    return o;
  },
  grow(w, pw, blow) {
    const lvl = Wounds.level;
    if (lvl === 'none') return;
    w.tis = w.seed;
    w.tisL = w.L;
    for (const s of this.sites) if (s.on && s.w === w && !s.gone) s.gone = 1; // torn wider: what grew before goes, and it grows again
    this.room();
    const site = this.sites.find(s => !s.on);
    if (!site || !site.open(w)) return;
    site.n = 0;
    site.born = ++this.clock;
    const rnd = tisRand(w.seed),
      h = w.h,
      def = h.def || {},
      inn = INSIDE[def.inside] ? def.inside : 'meat',
      I = INSIDE[inn],
      m = site.matter,
      M = MATTER[m],
      q = R.q,
      qs = this.qs,
      full = lvl === 'full',
      wetIn = inn === 'meat' || inn === 'drowned' || inn === 'blubber' || inn === 'jelly' || inn === 'light',
      fleshy = (m === 'skin' || m === 'flesh') && wetIn,
      L = site.L,
      W = site.W,
      D = site.D,
      kind = w.kind,
      sz = clamp(max(L, W) / 0.05, 0.35, 1.25), // small wounds grow small things
      heavy = pw >= 1.5,
      glow = inn === 'jelly' || inn === 'light' ? 0.3 : 0,
      io = { rough: I.rough, sss: I.sss, coat: I.coat, tex: I.tex, s: I.s, em: glow },
      fat = tisPaint(I.fat, { ...io, rough: min(1, I.rough + 0.12), coat: I.coat * 0.7 }),
      flesh = tisPaint(I.flesh, io),
      dark = tisPaint(vmul(I.flesh, 0.45), io),
      bl = SPILLS[def.blood] || SPILLS.blood,
      wet = tisPaint(bl.c2 ? tisMix3(bl.col, bl.c2, 0.5) : bl.col, { rough: 0.1, coat: 1 }),
      fresh = tisPaint(vmul(M.c, 1.15), { rough: min(1, M.rough + 0.1), metal: M.metal || 0, tex: M.tex, s: M.s }),
      rr = (a, b) => a + (b - a) * rnd(),
      pick = () => (rnd() < 0.5 ? -1 : 1),
      sheet = o => this.add(site, 0, x => x.make(site, o, rnd)),
      chain = o => this.add(site, 1, x => x.make(site, o, rnd)),
      bit = (x, y, shut, o, build) => this.add(site, 2, b => b.make(site, x, y, shut, build, o)),
      // a place on a lip: [x, y, half width there]
      onLip = (side, u = rr(-0.85, 0.85), k = 1) => [site.mid(u) + side * site.half(u) * k, u * L, site.half(u)];
    // ── hide that hangs: flaps of skin, petals of a burst, strips of cloth, tongues of leather
    if (fleshy && full) {
      const under = (f, g) => (f < 0.01 ? tisMix(fat, flesh, 0.6) : tisMix(flesh, dark, 0.6 * rnd())),
        rim = () => fat,
        th0 = clamp(I.fat[3] * 0.5 + 0.006, 0.007, 0.012),
        base = { th0, th1: 0.0035, under, rim, wet: [wet, 0.3], flesh: true, skin: 0.3, top: null };
      if (kind === 'crush') {
        const n = q ? 4 + ((rnd() * 3) | 0) : 3 + ((rnd() * 2) | 0),
          a0 = rnd() * TAU;
        for (let p = 0; p < n; p++) {
          const o = { ...base, nu: 5, nv: q ? 5 : 4, hx: [], hy: [], dx: [], dy: [], len: [], skew: [], open: rr(1.2, 2.2), curl: rr(0.4, 0.9), k0: 0.3, k1: 0.25, pop: 1.5 },
            aw = (TAU / n) * rr(0.35, 0.6);
          for (let i = 0; i < 5; i++) {
            const g = i / 4,
              a = a0 + (p / n) * TAU + (g - 0.5) * aw,
              cx = sin(a) * W * 0.92,
              cy = cos(a) * L * 0.92,
              l = hypot(cx, cy) || 1;
            o.hx.push(cx);
            o.hy.push(cy);
            o.dx.push(-cx / l);
            o.dy.push(-cy / l);
            o.len.push(max(0.006, min(l * 0.6, 0.032) * (0.45 + 0.55 * (1 - abs(g * 2 - 1))) * rr(0.7, 1.05)));
            o.skew.push(-(g - 0.5) * aw * l * 0.75);
          }
          sheet(o);
        }
      } else {
        const lean = w.lean || 0,
          big = kind === 'cut' && (abs(lean) > 0.2 || rnd() < 0.4) && L > 0.03;
        if (big) {
          const side = abs(lean) > 0.1 ? sign(lean) : pick(),
            uc = rr(-0.25, 0.25),
            us = rr(0.4, 0.68),
            len = clamp(W * (1.5 + abs(lean)) + 0.012, 0.018, 0.042) * rr(0.8, 1.2);
          sheet(this.lip(site, { ...base, nu: q ? 7 : 5, nv: q ? 6 : 4, open: rr(0.9, 1.7), curl: rr(0.35, 0.8), k0: 0.2, k1: 0.2, pop: 1 }, uc - us, uc + us, side, g => len * (0.35 + 0.65 * pow(sin(PI * g), 0.5)) * rr(0.8, 1.1)));
        }
        const n = kind === 'stab' ? 1 + (rnd() < 0.5) : round((1 + L * 12) * qs * rr(0.6, 1.2)) - (big ? 1 : 0);
        for (let i = 0; i < min(4, n); i++) {
          const uc = rr(-0.8, 0.8),
            us = clamp(rr(0.012, 0.03) / L, 0.08, 0.45),
            len = rr(0.012, 0.034) * (kind === 'stab' ? 0.7 : 1);
          sheet(this.lip(site, { ...base, nu: 5, nv: 4, th0: th0 * 0.8, open: rr(0.8, 2.0), curl: rr(0.4, 0.9), k0: 0.25, k1: 0.25, pop: 0.6 }, uc - us, uc + us, pick(), g => len * (0.4 + 0.6 * pow(sin(PI * g), 0.5)) * rr(0.75, 1.1)));
        }
      }
    } else if (m === 'cloth' || m === 'leather' || m === 'silt') {
      const stiff = m === 'leather',
        n = stiff ? 1 + (rnd() < 0.5) : min(5, round((2 + L * 16) * qs)),
        inner = stiff ? tisPaint(vmul(M.c, 1.5), { rough: 0.95, tex: 'LEATHER', s: 6 }) : null;
      for (let i = 0; i < n; i++) {
        const uc = rr(-0.8, 0.8),
          us = clamp((stiff ? rr(0.02, 0.04) : rr(0.006, 0.014)) / L, 0.05, 0.5),
          len = stiff ? rr(0.02, 0.045) : rr(0.03, 0.09) * (kind === 'stab' ? 0.5 : 1),
          bp = inner || site.paintAt(...onLip(pick(), uc)),
          o = {
            nu: stiff ? 4 : 3,
            nv: stiff ? 4 : q ? 6 : 4,
            th0: stiff ? 0.004 : 0.0018,
            th1: stiff ? 0.003 : 0.0014,
            open: stiff ? rr(0.7, 1.5) : rr(0.5, 2.2),
            curl: stiff ? rr(0.05, 0.25) : rr(-0.2, 0.3),
            k0: stiff ? 0.8 : 0.3,
            k1: stiff ? 0.6 : 0.03,
            under: () => bp,
            rim: () => bp,
            top: null,
            skin: 0.5,
            damp: stiff ? 3 : 3.5,
            pop: 0.8,
          };
        sheet(this.lip(site, o, uc - us, uc + us, pick(), g => len * rr(0.55, 1.1)));
      }
    }
    // ── threads, yarns, strands of rope that have come unlaid
    if (m === 'cloth' || m === 'rope' || m === 'silt') {
      const rope = m === 'rope',
        n = min(rope ? 7 : 8, round((3 + L * (rope ? 26 : 34)) * qs));
      for (let i = 0; i < n; i++) {
        const side = pick(),
          p = onLip(side, undefined, 0.95),
          bp = site.paintAt(p[0], p[1]),
          tip = rope ? tisMix(bp, fresh, 0.7) : bp,
          len = rope ? rr(0.03, 0.09) : rr(0.02, 0.07),
          r0 = rope ? rr(0.0035, 0.0065) : 0.0006,
          tw = rr(-9, 9),
          ph = rnd() * TAU,
          ox = side * rr(0.2, 0.9),
          oy = rr(-0.5, 0.5);
        chain({
          n: rope ? 8 : 6,
          K: rope ? (q ? 5 : 4) : 3,
          a: [p[0], p[1], 0.001, p[2] * 0.95],
          len,
          r: f => r0 * (rope ? 1 - 0.45 * f : 1),
          paint: f => (f > 0.6 ? tip : bp),
          thin: rope ? 0 : 0.7,
          tip: rope ? 0.5 : 1,
          grav: rope ? 0.7 : 0.5,
          damp: rope ? 3 : 5,
          // it springs out of the lay it was twisted in, still curled
          rest: (k, f) => [(ox * f + sin(f * tw + ph) * 0.18 * f) * len, (oy * f + cos(f * tw + ph) * 0.18 * f) * len, f * len * 0.75],
          stiff: f => (rope ? 0.3 * (1 - f) + 0.04 : 0.1 * (1 - f)),
          wrap: 3,
        });
      }
    }
    // ── what is hard breaks, and the pieces stand in the wound
    if (m === 'wood') {
      const n = min(9, round((3 + L * 30) * qs)),
        pale = tisPaint(vmul(INSIDE.wood.fat, 1.5), { rough: 0.8, tex: 'WOOD', s: 3 });
      for (let i = 0; i < n; i++) {
        const side = pick(),
          p = onLip(side, undefined, rr(0.75, 1.15)),
          bp = site.paintAt(p[0], p[1]),
          along = pick(),
          len = rr(0.02, 0.065) * (kind === 'crush' ? 0.8 : 1) * sz;
        // splinters run with the grain: along the cut, lifting
        bit(p[0], p[1], p[2], {}, sh =>
          tisSpike(sh, { base: [0, 0, -0.003], dir: [side * rr(0, 0.5), along * rr(0.5, 1), rr(0.25, 0.9)], len, r0: rr(0.0028, 0.006) * sqrt(sz), K: 3, rings: 4, flat: rr(0.4, 0.8), tp: 0.8, bend: [0, 0, len * rr(0, 0.3)], paint: (f, j) => (j === 0 ? bp : pale) }, rnd),
        );
      }
    } else if (m === 'wax' || m === 'tar') {
      const n = min(4, round((2 + L * 14) * qs)),
        wx = tisPaint(m === 'wax' ? vmul(M.c, 1.1) : M.c, { rough: M.rough, sss: m === 'wax' ? 1 : 0, coat: 0.5, tex: M.tex, s: M.s });
      for (let i = 0; i < n; i++) {
        const side = pick(),
          p = onLip(side, undefined, 1),
          bp = site.paintAt(p[0], p[1]);
        bit(p[0], p[1], p[2], {}, sh =>
          tisRibbon(sh, { org: [0, 0, 0], dir: [side * 0.5, rr(-0.4, 0.4), 0.8], up: [side, 0, 0], len: rr(0.025, 0.055) * sz, w0: rr(0.008, 0.016) * sz, w1: rr(0.003, 0.007) * sz, th: 0.0016, curl: rr(3.5, 8), rings: 9, top: () => bp, under: () => wx, rim: () => wx, skew: 0.5 }, rnd),
        );
      }
    } else if (M.metal) {
      const n = min(5, round((2 + L * 16) * qs)),
        inner = tisPaint(vmul(M.c, 0.45), { rough: 0.45, metal: 1, tex: M.tex, s: M.s }),
        edge = tisPaint(vmul(M.c, 1.5), { rough: 0.12, metal: 1, tex: M.tex, s: M.s });
      for (let i = 0; i < n; i++) {
        const side = pick(),
          p = onLip(side, kind === 'crush' ? undefined : rr(-0.7, 0.7), 1),
          bp = site.paintAt(p[0], p[1]),
          w0 = rr(0.012, 0.028) * sz;
        bit(p[0], p[1], p[2], {}, sh =>
          tisRibbon(sh, { org: [0, 0, -0.001], dir: [side * rr(-0.1, 0.5), rr(-0.3, 0.3), 1], up: [side, 0, 0.2], len: rr(0.014, 0.038) * sz, w0, w1: w0 * rr(0.1, 0.35), th: rr(0.0016, 0.0026), curl: rr(0.5, 1.7), rings: 5, tp: 1.3, jag: 0.3, top: () => bp, under: () => inner, rim: () => edge, skew: 0.4 }, rnd),
        );
      }
    } else if (M.hard && m !== 'wood') {
      const glass = m === 'glass',
        n = min(7, round((3 + L * 26) * qs)),
        gl_ = tisPaint(M.c, { rough: 0.05, coat: 1, thr: 0.5, tex: M.tex, s: M.s });
      for (let i = 0; i < n; i++) {
        const side = pick(),
          inside = i > 2 && rnd() < 0.5,
          p = onLip(side, undefined, inside ? rr(0.2, 0.7) : rr(0.85, 1.1)),
          bp = site.paintAt(p[0], p[1]),
          tilt = rr(0.3, 1.25);
        bit(p[0], p[1], inside ? 0 : p[2], { hole: inside }, sh =>
          glass
            ? tisSpike(sh, { base: [0, 0, -0.003], dir: [side * cos(tilt), rr(-0.6, 0.6), sin(tilt)], len: rr(0.015, 0.05) * sz, r0: rr(0.004, 0.009) * sz, K: 3, rings: 3, flat: 0.22, paint: () => gl_ }, rnd)
            : tisPlate(sh, { org: [0, 0, inside ? -min(D * 0.5, 0.012) : 0.002], a: [side * cos(tilt), rr(-0.5, 0.5), sin(tilt)], b: [rr(-0.3, 0.3), 1, 0], ra: rr(0.007, 0.02) * sz, rb: rr(0.005, 0.014) * sz, th: clamp(M.T * 0.3, 0.0022, 0.006), n: 5 + ((rnd() * 2) | 0), top: bp, under: fresh, rim: fresh }, rnd),
        );
      }
    }
    // ── the wet inside: strings of it still span the gape, and the cut ends of muscle stand out of its walls
    if (full && wetIn && D > 0.008) {
      if (kind !== 'stab' && W > 0.007) {
        const n = min(7, round((2 + L * 28) * qs * rr(0.7, 1.3)));
        for (let i = 0; i < n; i++) {
          // only where the gape is narrow enough for a string of flesh to have held: towards its ends, if it is wide
          let u = rr(-0.8, 0.8);
          for (let t = 0; t < 4 && site.half(u) > 0.028; t++) u = sign(u || 1) * lerp(abs(u), 1, 0.45);
          if (site.half(u) > 0.034) continue;
          const hw = site.half(u) * 0.93,
            mx = site.mid(u),
            nk = q ? 8 : 6,
            r0 = rr(0.0008, 0.0018),
            P = tisMix(tisMix(flesh, fat, 0.5 * rnd()), wet, 0.2),
            parts = rnd() < 0.55;
          chain({
            n: nk,
            K: q ? 4 : 3,
            a: [mx - hw, u * L, 0.0015, hw],
            b: [mx + hw, u * L + rr(-0.012, 0.012), 0.0015, hw],
            len: 2 * hw * (parts ? rr(0.5, 0.8) : rr(1, 1.12)),
            r: f => r0 * (1 + 1.2 * pow(abs(f * 2 - 1), 3)),
            paint: () => P,
            brk: parts ? rr(1.05, 1.5) : 0,
            weak: 2 + ((rnd() * (nk - 4)) | 0),
            grav: 0.6,
            damp: 8,
            drag: 0.85,
            hole: true,
            flesh: true,
            thin: 0.5,
            wrap: 2,
          });
        }
      }
      if (D > 0.014) {
        const n = min(6, round((2 + L * 20) * qs));
        for (let i = 0; i < n; i++) {
          const side = pick(),
            p = onLip(side, undefined, 0.88),
            len = rr(0.009, 0.024),
            r0 = rr(0.0012, 0.0022),
            oy = rr(-0.5, 0.5),
            oz = rr(0, 0.5);
          chain({
            n: 5,
            K: 3,
            a: [p[0], p[1], rr(0.003, min(0.014, D * 0.5)), p[2] * 0.88],
            len,
            r: f => r0 * (1 - 0.5 * f),
            paint: f => (f < 0.3 ? flesh : tisMix(flesh, wet, 0.4)),
            rest: (k, f) => [-side * f * len * 0.8, oy * f * len, oz * f * len],
            stiff: f => 0.45 * (1 - f) + 0.06,
            grav: 0.5,
            damp: 5,
            hole: true,
            flesh: true,
            thin: 0.5,
          });
        }
      }
      // a bone that was reached hard is broken, and an end of it stands out
      if (heavy && w.bones && w.bones.length && D > 0.04 && I.bone && rnd() < 0.4) {
        const bone = tisPaint(vmul(I.bone, 0.8), { rough: 0.6, tex: 'MARROW', s: 2 }),
          red = tisMix(bone, flesh, 0.7),
          n = 1 + (rnd() < 0.5);
        for (let i = 0; i < n; i++) {
          const u = rr(-0.3, 0.3),
            len = D * 0.6 + rr(0.005, 0.015) * (i ? 0.5 : 1);
          bit(site.mid(u) + rr(-0.3, 0.3) * site.half(u), u * L, 0, { hole: true, flesh: true }, sh =>
            tisSpike(sh, { base: [0, 0, -D * 0.6], dir: [rr(-0.4, 0.4), rr(-0.5, 0.5), 1], len, r0: rr(0.006, 0.01) * (i ? 0.5 : 1), r1: i ? 0.0006 : 0.003, K: 5, rings: 4, flat: rr(0.7, 1), tp: 2.2, paint: (f, j) => (f < 0.3 ? red : bone) }, rnd),
          );
        }
      }
    }
    // ── a heavy blow knocks pieces clean out
    if (full && fleshy && heavy && kind !== 'stab') {
      const n = q ? 1 + (rnd() < 0.45) + (kind === 'crush') : 1,
        sk = site.paintAt(0, 0),
        P = G.player && G.player.pos,
        away = P ? vnorm([site.X[0] - P[0], 0, site.X[2] - P[2]]) : [0, 0, 0];
      for (let i = 0; i < n; i++) {
        const c = this.chunks.find(c => !c.on);
        if (!c) break;
        const a = clamp(W * rr(0.7, 1.5), 0.012, 0.04) * (i ? 0.7 : 1),
          sd = rr(-2.2, 2.2),
          v = [site.N[0] * rr(1, 2.4) + site.T[0] * sd + away[0] * rr(0, 1.2), rr(1.6, 3.4) + site.N[1], site.N[2] * rr(1, 2.4) + site.T[2] * sd + away[2] * rr(0, 1.2)];
        c.make(site, { a, b: a * rr(1.1, 1.9), c: a * rr(0.4, 0.75), skin: sk, fat, flesh, blood: def.blood || 'blood', v }, rnd);
      }
    }
    // ── and from a belly laid open something may come out and hang. Rare
    if (heavy && kind !== 'stab' && D >= 0.045 && L >= 0.06 && this.trunk(w) && rnd() < 0.3 * this.rare && q) {
      const loop = (o, len, r, P, two) =>
        chain({
          n: TIS_CN,
          K: TIS_CK,
          a: [site.mid(-0.2), -0.2 * L, D * 0.6, 0],
          b: two ? [site.mid(0.3), 0.3 * L, D * 0.6, 0] : null,
          len,
          r,
          paint: P,
          rest: (k, f) => [sin(f * 9) * 0.012, cos(f * 7) * 0.012 * (two ? 0 : 1), (two ? sin(f * PI) : f) * 0.05 - D * 0.3],
          grav: 1,
          damp: 2.2,
          drag: 0.7,
          hole: true,
          tip: 0.7,
          wrap: 1,
          ...o,
        });
      if (wetIn && full) {
        const gut = tisPaint(tisMix3(tisMix3(I.fat, I.flesh, 0.62), bl.col, 0.15), { rough: 0.16, coat: 1, sss: 0.9, tex: I.tex, s: I.s, em: glow }),
          ph = rnd() * 9;
        if (I.roe && rnd() < 0.5) {
          // a string of roe sacs
          const egg = tisPaint(I.eggs, { rough: 0.12, coat: 1, sss: 1, tex: 'MEMBRANE', s: 5, em: I.eggGlow || 0 });
          loop({ flesh: true }, rr(0.16, 0.26), (f, k) => (k & 1 ? rr(0.011, 0.017) : 0.004) * (1 - 0.3 * f), (f, k) => (k & 1 ? egg : gut), false);
        } else {
          // a loop of gut, and sometimes a second, shorter
          loop({ flesh: true }, rr(0.2, 0.34), f => 0.0105 * (1 + 0.2 * sin(f * 19 + ph)), () => gut, true);
          if (rnd() < 0.5) loop({ flesh: true, a: [site.mid(0.1), 0.1 * L, D * 0.6, 0], b: [site.mid(-0.35), -0.35 * L, D * 0.6, 0] }, rr(0.12, 0.2), f => 0.0095 * (1 + 0.2 * sin(f * 23 + ph)), () => gut, true);
        }
        if (h.spill) Spill.burst(site.X.slice(), site.N.slice(), { blood: h.spill, amount: 0.6, speed: 1.2, wide: 0.6 });
      } else if (inn === 'hollow' || inn === 'rope') {
        if (m === 'rope' || m === 'cloth') {
          // what it was stuffed with
          const wool = tisPaint([0.36, 0.31, 0.23], { rough: 1, fuzz: 2, tex: 'WOOL', s: 6 }),
            bp = site.paintAt(0, 0);
          for (let i = 0; i < 2; i++) loop({ n: 7, grav: 0.6, damp: 4, a: [site.mid(rr(-0.4, 0.4)), rr(-0.4, 0.4) * L, D * 0.4, 0] }, rr(0.05, 0.1), (f, k) => rr(0.012, 0.02) * (1 - 0.4 * f), () => wool, false);
          loop({ K: 5 }, rr(0.16, 0.28), () => 0.006, () => bp, false);
        } else {
          // something that had made its home in the dark of the suit
          const eel = tisPaint([0.02, 0.028, 0.03], { rough: 0.1, coat: 1, tex: 'SLIME', s: 5 });
          loop({}, rr(0.2, 0.3), f => 0.011 * (1 - 0.75 * f * f) * (f < 0.1 ? 0.6 + 4 * f : 1), () => eel, false);
          Spill.burst(site.X.slice(), site.N.slice(), { blood: 'water', amount: 0.8, speed: 1.2, wide: 0.5 });
        }
      }
    }
    if (!site.n) site.on = false;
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
        for (const w of h.w) if (w.on && !w.live && (w.tis !== w.seed || w.tisL !== w.L) && w.kind) this.grow(w, w.kind === 'crush' ? 1.6 : 1.2, null);
      }
    let live = 0;
    for (const s of this.sites) {
      if (!s.on) continue;
      if (s.h.line < 0 || !Wounds.hides.includes(s.h)) {
        s.on = false;
        continue;
      }
      if (!s.gone && (!s.w.on || s.w.seed !== s.seed)) s.gone = 1;
      s.pose();
      // too far off to be seen swinging: it only rides along
      const E = this.eye;
      s.far = (s.X[0] - E[0]) * (s.X[0] - E[0]) + (s.X[1] - E[1]) * (s.X[1] - E[1]) + (s.X[2] - E[2]) * (s.X[2] - E[2]) > 400;
      if (s.fresh > 0) s.dent();
      s.fresh -= dt;
    }
    const n = dt < 0.002 ? 0 : clamp(round(dt * 120), 1, R.q ? 3 : 2),
      hh = n ? min(dt, 0.04) / n : 0,
      it = this.it;
    for (const x of this.items) {
      if (!x.on) continue;
      const s = x.site;
      if (!s.on) {
        x.on = false;
        continue;
      }
      if (s.gone) {
        x.fade -= dt * 5;
        if (x.fade <= 0) {
          this.free(x);
          continue;
        }
      }
      live++;
      x.age += dt;
      if (x.kind === 2) continue;
      if (!n || s.far) x.pin(0, 1);
      else
        for (let k = 0; k < n; k++) {
          x.pin(k, n);
          if (x.step(hh, it) && x.flesh && s.h.spill) {
            // a strand parts: a drop or two is flung from it
            const c = x.cut * 3,
              id = Spill.id(s.h.spill);
            for (let j = 0; j < 2; j++) Spill.bead(id, x.p[c], x.p[c + 1], x.p[c + 2], s.N[0] * 0.5 + rnd(-0.5, 0.5), 0.6 + random(), s.N[2] * 0.5 + rnd(-0.5, 0.5), rnd(0.003, 0.006), 1.2, 0);
          }
        }
    }
    for (const c of this.chunks)
      if (c.on) {
        c.step(dt);
        live++;
      }
    this.live = live;
  },
  draw(VP, eye) {
    if (!this.ready || !this.live) return;
    const B = TisBuf,
      G_ = this.groups,
      Z = [0, 0, 0, 0];
    vcopy(this.eye, eye);
    this.px = 1.2 / (R.main.h || 720);
    B.nv = B.ni = 0;
    G_.length = 0;
    // one run of triangles for each body, so each can be drawn as its body is (fading with it, flashing with it)
    for (const s of this.sites) s.drawn = false;
    for (const s of this.sites) {
      if (!s.on || s.drawn) continue;
      const h = s.h,
        i0 = B.ni;
      for (const t of this.sites) if (t.on && t.h === h) t.drawn = true;
      if (h.act.hide) continue;
      for (const x of this.items) if (x.on && x.site.h === h) x.fill();
      if (B.ni > i0) G_.push(h.act, i0, B.ni - i0);
    }
    for (let k = 0; k < 2; k++) {
      const i0 = B.ni;
      for (const c of this.chunks) if (c.on && c.still === !!k) c.fill();
      if (B.ni > i0) G_.push(k, i0, B.ni - i0);
    }
    if (!B.ni) return;
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, B.u, 0, B.nv * 10);
    gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, 0, B.ix, 0, B.ni);
    const p = R.P.tissue.use();
    p.set('uVP', VP);
    R.lit(p, eye);
    if (p.u.uFront) R.frontUniform(p);
    p.set('uMK', LAYER_K).set('uMT', LAYER_T).set('uFrm', 0);
    Gore.ground(p);
    if (p.u.uRimD) p.set('uRimD', R.rimD).set('uRimC', R.rimC);
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);
    for (let i = 0; i < G_.length; i += 3) {
      const a = G_[i];
      if (typeof a === 'number') p.set('uOwn', a).set('uFx', 1, 1, 0.05, 0).set('uFlash', Z).set('uDis', Z).set('uTint', 1, 1, 1).set('uEmC', 1, 1, 1);
      else
        p.set('uOwn', a._id || 0)
          .set('uFx', a.em === undefined ? 1 : a.em, a.ds || 1, a.rim === undefined ? 0.05 : a.rim, a.glow || 0)
          .set('uFlash', a.flash || Z)
          .set('uDis', a.dis || Z)
          .set('uTint', a.tint || [1, 1, 1])
          .set('uEmC', a.emc || [1, 1, 1]);
      gl.drawElements(gl.TRIANGLES, G_[i + 2], gl.UNSIGNED_SHORT, G_[i + 1] * 2);
    }
    gl.bindVertexArray(null);
  },
};
const tisMix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
