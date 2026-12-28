// ───────────────────────── terrain: the land of one node as a lattice, a mesh and the grids the game walks on ─────────────────────────
const CELL = 0.5, // lattice spacing in metres; the mesh uses 1 m squares where nobody walks
  TILE = 16; // the walking grids come in squares of this many metres
const LAYER_ID = {
  stone: 0,
  sand: 1,
  bone: 2,
  iron: 3,
  brass: 4,
  cloth: 5,
  leather: 6,
  skin: 7,
  slime: 8,
  reef: 9,
  wood: 10,
  nacre: 11,
  mail: 12,
  kelp: 13,
  rope: 14,
  flesh: 15,
};
// written colours are what the eye sees; the shader wants light
const hexRGB = s =>
  [1, 3, 5].map(i => {
    const v = parseInt(s.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });

class Lattice {
  // the part of the plane one site may own, sampled
  constructor(site, sites) {
    const b = site.n.box,
      M = LOCK + 1,
      x0 = Math.floor(b[0] - M),
      z0 = Math.floor(b[1] - M);
    this.site = site;
    this.x0 = x0;
    this.z0 = z0;
    this.w = (Math.ceil(b[2] + M) - x0) / CELL + 1;
    this.d = (Math.ceil(b[3] + M) - z0) / CELL + 1;
    this.land = new Land(sites);
    this.k = sites.length - 1;
    const N = this.w * this.d;
    if (!(this.w > 0 && this.d > 0 && this.w <= 1023 && this.d <= 1023))
      throw new RangeError('Invalid terrain bounds for ' + (site.n.tpl || site.n.kind));
    this.h = new Float32Array(N).fill(NaN);
    this.D = new Float32Array(N).fill(1e3);
    this.F = new Float32Array(N);
    this.O = new Float32Array(N);
    this.by = new Int16Array(N).fill(-1);
  }
  // fills row by row, so the main thread can stop between rows if it has to do the work itself
  *fill() {
    const { w, d, x0, z0, land, h, D, F, O, by } = this,
      n = this.site.n,
      M = LOCK + SOFT;
    // squares of 4 m that lie wholly outside are not looked at
    const B = 8,
      bw = Math.ceil(w / B),
      out = new Uint8Array(bw * Math.ceil(d / B));
    for (let j = 0; j < d; j += B)
      for (let i = 0; i < w; i += B) if (hullD(n.hull, x0 + (i + 3.5) * CELL, z0 + (j + 3.5) * CELL) > M + 2.6) out[(j / B) * bw + i / B] = 1;
    for (let j = 0; j < d; j++) {
      const z = z0 + j * CELL;
      for (let i = 0; i < w; i++) {
        if (out[(j >> 3) * bw + (i >> 3)]) continue;
        const x = x0 + i * CELL,
          hd = hullD(n.hull, x, z);
        if (hd > M) continue;
        const o = j * w + i;
        h[o] = land.at(x, z, hd);
        D[o] = land.D;
        F[o] = land.F;
        O[o] = land.O;
        by[o] = land.by;
      }
      if (j % 6 === 5) yield;
    }
  }
  at(x, z) {
    const u = (x - this.x0) / CELL,
      v = (z - this.z0) / CELL,
      i = Math.floor(u),
      j = Math.floor(v);
    if (i < 0 || j < 0 || i >= this.w - 1 || j >= this.d - 1) return NaN;
    const a = u - i,
      b = v - j,
      o = j * this.w + i,
      h = this.h;
    return (h[o] * (1 - a) + h[o + 1] * a) * (1 - b) + (h[o + this.w] * (1 - a) + h[o + this.w + 1] * a) * b;
  }
  sample(arr, x, z, out) {
    const i = Math.round((x - this.x0) / CELL),
      j = Math.round((z - this.z0) / CELL);
    return i < 0 || j < 0 || i >= this.w || j >= this.d ? out : arr[j * this.w + i];
  }
  dist(x, z) {
    return this.sample(this.D, x, z, 1e3);
  }
  // is this point fixed by this very site (and so free for it to build on)?
  mine(x, z) {
    return this.sample(this.by, x, z, -1) === this.k;
  }
  // which site's build a 1 m square belongs to: the youngest of those fixing its nine points; -1 while any is loose
  owner(i, j) {
    const { w, by } = this;
    let m = 0;
    for (let b = 0; b < 3; b++)
      for (let a = 0; a < 3; a++) {
        const v = by[(j + b) * w + i + a];
        if (v < 0) return -1;
        if (v > m) m = v;
      }
    return m;
  }
}

// contact shade: every thing that stands on the ground darkens it a little around its foot
function shadeGround(lat, puts) {
  const ao = new Float32Array(lat.h.length).fill(1),
    { w, d, x0, z0 } = lat;
  for (const p of puts) {
    if (p.air || p.role === 'spire') continue;
    const r = p.k.r * p.s,
      hh = p.k.h * p.s,
      flat = hh < 0.3,
      reach = flat ? 0.35 : 0.5 + min(hh, 5) * 0.55,
      k = flat ? 0.22 : min(0.75, 0.35 + hh * 0.14),
      R = r + reach,
      i0 = max(0, Math.floor((p.wx - R - x0) / CELL)),
      i1 = min(w - 1, Math.ceil((p.wx + R - x0) / CELL)),
      j0 = max(0, Math.floor((p.wz - R - z0) / CELL)),
      j1 = min(d - 1, Math.ceil((p.wz + R - z0) / CELL));
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) {
        const e = hypot(x0 + i * CELL - p.wx, z0 + j * CELL - p.wz) - r * 0.85;
        if (e < reach) ao[j * w + i] *= 1 - k * (1 - smooth(-0.1, reach, e));
      }
  }
  return ao;
}

// the visible ground of a site: [positions u16x4, normals i16x2, colour u8x4, material u8x4] as the terrain shader reads it
function* terrainMesh(lat, ao, T) {
  const { w, d, h, D, F, x0, z0, k } = lat,
    index = new Int32Array(w * d).fill(-1),
    vx = [],
    tri = [];
  const vert = o => {
    if (index[o] < 0) {
      index[o] = vx.length;
      vx.push(o);
    }
    return index[o];
  };
  const own = new Int16Array((w >> 1) * (d >> 1)),
    ow = w >> 1;
  for (let j = 0; j + 2 < d; j += 2) for (let i = 0; i + 2 < w; i += 2) own[(j >> 1) * ow + (i >> 1)] = lat.owner(i, j);
  const O = (i, j) => (i < 0 || j < 0 || i + 2 >= w || j + 2 >= d ? -1 : own[(j >> 1) * ow + (i >> 1)]);
  // small squares where people walk and where the land bends sharply
  const fine = (i, j) => {
    const c = (j + 1) * w + i + 1;
    if (D[c] < 5.5) return true;
    const a = h[j * w + i],
      b = h[j * w + i + 2],
      e = h[(j + 2) * w + i],
      f = h[(j + 2) * w + i + 2],
      m = h[c];
    if (abs(m - (a + b + e + f) * 0.25) > 0.07) return true;
    return (
      abs(h[j * w + i + 1] - (a + b) * 0.5) > 0.09 ||
      abs(h[(j + 1) * w + i] - (a + e) * 0.5) > 0.09 ||
      abs(h[(j + 1) * w + i + 2] - (b + f) * 0.5) > 0.09 ||
      abs(h[(j + 2) * w + i + 1] - (e + f) * 0.5) > 0.09
    );
  };
  // beside hand-made ground, whose own mesh ends raggedly, the lattice runs on a few metres underneath it
  const sites = lat.land.sites;
  if (sites[0].base && k > 0) {
    const rim = [];
    for (let j = 0; j + 2 < d; j += 2)
      for (let i = 0; i + 2 < w; i += 2) {
        if (O(i, j) !== 0) continue;
        let near = false;
        for (let b = -4; b <= 4 && !near; b++) for (let a = -4; a <= 4; a++) if (O(i + a * 2, j + b * 2) === k) near = true;
        if (near) rim.push((j >> 1) * ow + (i >> 1));
      }
    for (const c of rim) own[c] = k;
  }
  const isFine = new Uint8Array(own.length);
  for (let j = 0; j + 2 < d; j += 2) for (let i = 0; i + 2 < w; i += 2) if (O(i, j) === k) isFine[(j >> 1) * ow + (i >> 1)] = fine(i, j) ? 1 : 0;
  const quad = (a, b, c, e) => {
    // split along the flatter diagonal
    if (abs(h[a] - h[e]) <= abs(h[b] - h[c])) tri.push(vert(a), vert(c), vert(e), vert(a), vert(e), vert(b));
    else tri.push(vert(a), vert(c), vert(b), vert(b), vert(c), vert(e));
  };
  for (let j = 0; j + 2 < d; j += 2) {
    for (let i = 0; i + 2 < w; i += 2) {
      if (O(i, j) !== k) continue;
      const o = j * w + i;
      if (isFine[(j >> 1) * ow + (i >> 1)]) {
        for (let b = 0; b < 2; b++) for (let a = 0; a < 2; a++) quad(o + b * w + a, o + b * w + a + 1, o + (b + 1) * w + a, o + (b + 1) * w + a + 1);
        continue;
      }
      // a neighbour with small squares, or one built by another site, puts a point in the middle of the shared edge
      const mid = (a, b) => O(a, b) !== k || isFine[(b >> 1) * ow + (a >> 1)];
      const s = mid(i, j - 2),
        n = mid(i, j + 2),
        l = mid(i - 2, j),
        r = mid(i + 2, j);
      if (!s && !n && !l && !r) quad(o, o + 2, o + 2 * w, o + 2 * w + 2);
      else {
        const c = o + w + 1,
          rim = [o];
        if (l) rim.push(o + w);
        rim.push(o + 2 * w);
        if (n) rim.push(o + 2 * w + 1);
        rim.push(o + 2 * w + 2);
        if (r) rim.push(o + w + 2);
        rim.push(o + 2);
        if (s) rim.push(o + 1);
        for (let q = 0; q < rim.length; q++) tri.push(vert(c), vert(rim[q]), vert(rim[(q + 1) % rim.length]));
      }
    }
    if (j % 16 === 0) yield;
  }
  // vertices
  const n = vx.length,
    ab = new ArrayBuffer(n * 20),
    u16 = new Uint16Array(ab),
    i16 = new Int16Array(ab),
    u8 = new Uint8Array(ab),
    // A long shortcut can exceed 128 metres. Use the same grid on both sides
    // of the seam, even when its neighbour is a tiny room.
    units = 128, ext = 65535 / units,
    lo = [x0, 1e9, z0];
  let hi = -1e9;
  for (const o of vx) {
    if (h[o] < lo[1]) lo[1] = h[o];
    if (h[o] > hi) hi = h[o];
  }
  lo[1] = n ? Math.floor(lo[1]) : 0;
  const c = {
      f0: hexRGB(T.tint.floor[0]),
      f1: hexRGB(T.tint.floor[1]),
      wet: hexRGB(T.tint.wet),
      r0: hexRGB(T.tint.rock[0]),
      r1: hexRGB(T.tint.rock[1]),
      gr: hexRGB(T.tint.growth),
    },
    layer = typeof T.mat === 'number' ? T.mat : LAYER_ID[T.mat] === undefined ? 1 : LAYER_ID[T.mat],
    sc = Math.round((T.matScale || 0.45) * 16);
  for (let q = 0; q < n; q++) {
    const o = vx[q],
      i = o % w,
      j = (o - i) / w,
      x = x0 + i * CELL,
      z = z0 + j * CELL,
      y = h[o] - (sites[0].base && lat.by[o] === 0 ? 0.025 : 0);
    // slope from whatever neighbours are known
    const hl = i > 0 && h[o - 1] === h[o - 1] ? h[o - 1] : y,
      hr = i < w - 1 && h[o + 1] === h[o + 1] ? h[o + 1] : y,
      hd = j > 0 && h[o - w] === h[o - w] ? h[o - w] : y,
      hu = j < d - 1 && h[o + w] === h[o + w] ? h[o + w] : y;
    let nx = hl - hr,
      ny = 2 * CELL,
      nz = hd - hu;
    const nl = Math.sqrt(nx * nx + ny * ny + nz * nz);
    nx /= nl;
    ny /= nl;
    nz /= nl;
    // hollows are darker: compare with the ring around
    let sum = 0,
      cnt = 0;
    for (let a = 0; a < 8; a++) {
      const ii = i + DX8[a] * 3,
        jj = j + DZ8[a] * 3;
      if (ii < 0 || jj < 0 || ii >= w || jj >= d) continue;
      const v = h[jj * w + ii];
      if (v === v) {
        sum += clamp((v - y) / 1.8, -0.4, 1);
        cnt++;
      }
    }
    const hollow = cnt ? sum / cnt : 0,
      shade = clamp(ao[o] * (1 - 0.62 * max(0, hollow)) + 0.12 * max(0, -hollow), 0.06, 1);
    // Silt settles in the channel. Exposed ridges catch a paler edge.
    const sea = lat.site.current;
    sea.sample(x, z);
    const n1 = gfbm(x * 0.35, z * 0.35, 3),
      n2 = gnoise(x * 1.9, z * 1.9),
      t = sat(0.48 + n1 * 1.06 + n2 * 0.17 + sea.shelf * 0.29 + sea.ripple * 0.065),
      rel = y - F[o],
      rk = sat(smooth(0.88, 0.62, ny) + smooth(0.9, 2.4, rel) * 0.65 + smooth(0.1, 0.45, gnoise(x * 0.5 + 7, z * 0.5)) * 0.45),
      damp_ = max(smooth(0.05, -0.25, y), sea.bed * 0.58 * smooth(1.8, 0, y)),
      grow = smooth(0.28, 0.0, abs(y - 0.02)) * smooth(-0.1, 0.35, gnoise(x * 0.8 + 2, z * 0.8)) * 0.6,
      t2 = sat(0.5 + n2 * 0.7 + n1 * 0.6);
    for (let a = 0; a < 3; a++) {
      let v = c.f0[a] + (c.f1[a] - c.f0[a]) * t;
      v += (c.wet[a] - v) * damp_;
      v += (c.r0[a] + (c.r1[a] - c.r0[a]) * t2 - v) * rk * 0.82;
      v += (c.gr[a] - v) * grow;
      u8[q * 20 + 12 + a] = clamp(Math.sqrt(v) * 255, 0, 255);
    }
    u8[q * 20 + 15] = 219; // roughness .86
    u8[q * 20 + 16] = shade * 255;
    u8[q * 20 + 17] = rk * 255;
    u8[q * 20 + 18] = 0;
    u8[q * 20 + 19] = 0;
    u16[q * 10] = (x - lo[0]) * units;
    u16[q * 10 + 1] = (y - lo[1]) * units;
    u16[q * 10 + 2] = (z - lo[2]) * units;
    u16[q * 10 + 3] = (layer << 8) | sc;
    // octahedral normal, z up in the packing as the shader unfolds it
    const s = abs(nx) + abs(ny) + abs(nz);
    let ex = nx / s,
      ey = ny / s;
    if (nz < 0) {
      const a = (1 - abs(ey)) * (ex >= 0 ? 1 : -1),
        b = (1 - abs(ex)) * (ey >= 0 ? 1 : -1);
      ex = a;
      ey = b;
    }
    i16[q * 10 + 4] = Math.round(ex * 32767);
    i16[q * 10 + 5] = Math.round(ey * 32767);
    if (q % 2500 === 2499) yield;
  }
  const big = n > 65535,
    ix = big ? new Uint32Array(tri) : new Uint16Array(tri);
  return { ab, ix, ix2: null, st: 20, big, n, k: ix.length, k2: 0, lo, ext, hi: [x0 + (w - 1) * CELL, hi, z0 + (d - 1) * CELL], sk: 0 };
}
const DX8 = [1, 1, 0, -1, -1, -1, 0, 1],
  DZ8 = [0, 1, 1, 1, 0, -1, -1, -1];

// the grids the game walks on, in 16 m squares: height where this site fixes the ground (NaN elsewhere) and distance to the edge
function walkGrids(lat) {
  const out = [],
    { x0, z0, w, d, h, D, by, k } = lat,
    M = TILE / CELL,
    tx0 = Math.floor(x0 / TILE),
    tz0 = Math.floor(z0 / TILE),
    tx1 = Math.floor((x0 + (w - 1) * CELL) / TILE),
    tz1 = Math.floor((z0 + (d - 1) * CELL) / TILE);
  for (let tz = tz0; tz <= tz1; tz++)
    for (let tx = tx0; tx <= tx1; tx++) {
      const H = new Float32Array((M + 1) * (M + 1)).fill(NaN),
        W = new Float32Array((M + 1) * (M + 1)).fill(99);
      let any = false, provisional;
      const oi = (tx * TILE - x0) / CELL,
        oj = (tz * TILE - z0) / CELL;
      for (let b = 0; b <= M; b++) {
        const j = oj + b;
        if (j < 0 || j >= d) continue;
        for (let a = 0; a <= M; a++) {
          const i = oi + a;
          if (i < 0 || i >= w) continue;
          const o = j * w + i,
            q = b * (M + 1) + a;
          if (by[o] === k) {
            H[q] = h[o];
            any = true;
          }
          if (D[o] < 90) {
            // The option beyond a fork has no mesh yet. A provisional
            // height keeps interpolation at the lip local until a real
            // neighbour claims that cell. Only fixed ground can be entered.
            if (by[o] < 0 && D[o] < 2) {
              if (!provisional) provisional = new Float32Array(H.length).fill(NaN);
              provisional[q] = h[o];
            }
            W[q] = by[o] < 0 ? max(1, D[o]) : D[o];
            if (D[o] < 1) any = true;
          }
        }
      }
      if (any) out.push({ tx, tz, h: H, w: W, p: provisional });
    }
  return out;
}
