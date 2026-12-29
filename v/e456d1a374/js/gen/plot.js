

class Plot extends Site {
  constructor(M, n) {
    M.forms[n.form].mend();
    super(M, n);
    this.F = M.forms[n.form];
    this.P = this.F.places.find(p => p.id === n.id);

    const b = n.box;
    this.trails = this.F.ways.filter(l => hits(l.bb, b[0] - 8, b[1] - 8, b[2] + 8, b[3] + 8)).concat(M.terra.passes.filter(p => hits(p.bb, b[0] - 8, b[1] - 8, b[2] + 8, b[3] + 8)));
    for (const w of this.F.worksOf(this.P)) this.c.work({ ...w, world: true });
  }
}
const PLOT_RIM = 7;

class PlotLat {
  constructor(site) {
    const n = site.n, b = n.box, x0 = Math.floor(b[0] - PLOT_RIM), z0 = Math.floor(b[1] - PLOT_RIM), M = site.realm;
    Object.assign(this, { site, x0, z0, k: 0 });
    this.w = (Math.ceil(b[2] + PLOT_RIM) - x0) / CELL + 1;
    this.d = (Math.ceil(b[3] + PLOT_RIM) - z0) / CELL + 1;
    const N = this.w * this.d;
    if (!(this.w > 0 && this.d > 0 && this.w <= 1023 && this.d <= 1023)) throw new RangeError('Invalid bounds for place ' + n.id);
    this.patch = M.terra.patch(x0, z0, x0 + this.w * CELL, z0 + this.d * CELL, site.F);
    this.march = new Marches(M, x0, z0, x0 + this.w * CELL, z0 + this.d * CELL);
    this.h = new Float32Array(N).fill(NaN);
    this.O = new Float32Array(N).fill(1);
    this.by = new Int16Array(N).fill(-1);
    for (const k of ['F', 'room', 'path', 'foot', 'shore', 'D']) this[k] = new Float32Array(N).fill(k === 'F' ? 0 : 99);
    this.land = { sites: [site], at: (x, z) => this.patch.land(x, z) };
    this.own = new Int8Array(((this.w + 1) >> 1) * ((this.d + 1) >> 1)).fill(-1);
  }

  mineAt(x, z) {
    const { site } = this, C = this.patch.C, P = site.F.places;
    let a = -1, b = 1e18;
    for (let i = 0; i < C.length; i++) {
      const d = (C[i].x - x) ** 2 + (C[i].z - z) ** 2;
      if (d < b) (b = d), (a = i);
    }
    if (a !== this.patch.cell) return false;
    let c = null;
    b = 1e18;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], d = (p.x - x) ** 2 + (p.z - z) ** 2 - p.r * p.r;
      if (d < b) (b = d), (c = p);
    }
    return c === site.P;
  }
  *fill() {
    const { site, w, d, x0, z0, h, F, room, path, foot, shore, by, own } = this, n = site.n, T = site.T, fl = T.floor, heave = new Heave(site.realm.id, T, this.march), sea = site.current, poly = n.hull.poly, N = w * d, made = this.patch.base, mouth = n.kind === 'lair' ? new Float32Array(N).fill(99) : null;
    const tide = (this.tide = N <= 65536 ? new Float64Array(N * 3) : null);
    for (let j = 0; j < d; j++) {
      const z = z0 + j * CELL;
      for (let i = 0; i < w; i++) {
        const x = x0 + i * CELL, e = polyD(poly, x, z);
        if (e > PLOT_RIM) continue;
        const o = j * w + i;
        let y = this.patch.land(x, z), way = 99, bare = 0;
        for (const l of site.trails) {
          const b = l.bb;
          if (!(x > b[0] - 5 && z > b[1] - 5 && x < b[2] + 5 && z < b[3] + 5)) continue;
          way = min(way, l.d(x, z) - l.w);
        }
        if (mouth && n.way) {
          const [a, b, c] = n.way.b, u = sin(c), v = cos(c);
          mouth[o] = max(abs((x - a) * v - (z - b) * u) - n.way.w, abs((x - a) * u + (z - b) * v) - 6);
        }

        if (n.r) {
          const dx = x - n.x, dz = z - n.z, lx = dx * site.cos - dz * site.sin, lz = dx * site.sin + dz * site.cos, r = hypot(lx, lz);
          if (r < n.r + 5) {
            const q = site.roomD(lx, lz, r);
            room[o] = q;
            if (q < 3 && !n.lift) {
              const f = n.y + site.roomF(lx, lz);
              bare = abs(f - n.y);


              y = lerp(f, y, max(smooth(0.3, lerp(3, 0.9, smooth(0.8, 2.6, abs(f - y))), q), (1 - smooth(-0.3, 1.2, way)) * smooth(-0.1, 0.8, q)));
            }
          }
        }

        const n1 = gfbm(x * fl.freq, z * fl.freq, 3), n2 = gnoise(x * 0.62, z * 0.62), G = heave.at(x, z);
        sea.sample(x, z);
        if (tide) (tide[o * 3] = sea.bed), (tide[o * 3 + 1] = sea.shelf), (tide[o * 3 + 2] = sea.ripple);
        F[o] = y;
        if (y > -0.4) {
          const low = (1 - smooth(0.1, 0.55, y)) * (1 - smooth(0.01, 0.4, bare)) * smooth(-0.6, 1.2, way);
          y += G.own * (1 - 0.8 * smooth(0.5, -1, way)) * (1 - smooth(0, 0.5, bare)) + (G.amp * (n1 * 1.06 + n2 * 0.2) + sea.swell * (0.22 * sea.shelf - 0.19 * sea.bed + 0.013 * sea.ripple) * (y < 2 ? 1 : 0.4)) * (1 - 0.6 * smooth(0.5, -1.5, way)) * (1 - 0.7 * smooth(0, 0.8, bare));
          if (G.wet > 0 && low > 0) {
            const p = gnoise(x * 0.17 + 31, z * 0.21 - 7) + 0.35 * gnoise(x * 0.5 + 3, z * 0.5), th = 0.72 - G.wet * 1.25 - sea.bed * 0.36;
            y -= smooth(th, th + 0.58, p) * low * (max(y, 0) + 0.095);
          }
        }

        const firm = made ? this.held(x, z) : 0;
        h[o] = firm >= 1 ? y - 0.05 : y;
        path[o] = way;
        if (e < 1.5 && firm < 0.4 && this.mineAt(x, z)) by[o] = 0;
      }
      if (j % 8 === 7) yield;
    }

    const g = h.slice();
    for (let j = 1; j + 1 < d; j++)
      for (let i = 1; i + 1 < w; i++) {
        const o = j * w + i, a = abs(g[o + 1] - g[o - 1]), b = abs(g[o + w] - g[o - w]), s = max(a, b);
        if (!(s > 0.7) || g[o] < -1) continue;
        h[o] += (gridge((x0 + i * CELL) * 0.45, (z0 + j * CELL) * 0.45, 2) - 0.42) * heave.at(x0 + i * CELL, z0 + j * CELL).rough * 0.5 * smooth(0.95, 2.1, s) * 1.3;
      }
    yield;

    const S = new Uint8Array(N);
    for (let j = 0; j < d; j++)
      for (let i = 0; i < w; i++) {
        const o = j * w + i, y = h[o];
        if (y !== y) {
          S[o] = 3;
          continue;
        }
        const l = i ? h[o - 1] : y, r = i < w - 1 ? h[o + 1] : y, u = j ? h[o - w] : y, v = j < d - 1 ? h[o + w] : y;
        S[o] = y < -0.5 ? 2 : abs(r - l) > 0.95 || abs(v - u) > 0.95 ? 1 : 0;

        if (made && S[o] < 2 && this.held(x0 + i * CELL, z0 + j * CELL) > 0.4) S[o] = 2;
      }
    span2(S, w, d, 1, foot);
    span2(S, w, d, 2, shore);
    for (let o = 0; o < N; o++) if (by[o] < 0 && (S[o] === 3 || this.outside(o) > 1.2)) shore[o] = 99;


    const K = mouth ? null : site.realm.nodes.slice(site.F.first, site.F.first + site.F.places.length).find(q => q.kind === 'lair');
    if (K && K.way && K.box[0] - 4 < x0 + w * CELL && K.box[2] + 4 > x0 && K.box[1] - 4 < z0 + d * CELL && K.box[3] + 4 > z0) {
      const [a, b, c] = K.way.b, u = sin(c), v = cos(c);
      for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) {
        const x = x0 + i * CELL, z = z0 + j * CELL, r = hypot(x - K.x, z - K.z) - K.r;
        if (r < 4 && max(abs((x - a) * v - (z - b) * u) - K.way.w, abs((x - a) * u + (z - b) * v) - 6) > 0) shore[j * w + i] = max(shore[j * w + i], min(1.5, 4 - r));
      }
    }
    if (mouth) for (let o = 0; o < N; o++) shore[o] = max(shore[o], min(room[o], room[o] < 3 ? mouth[o] : path[o]));
    for (let j = 0; j + 2 < d; j += 2) for (let i = 0; i + 2 < w; i += 2) if (h[(j + 1) * w + i + 1] === h[(j + 1) * w + i + 1]) own[(j >> 1) * (w >> 1) + (i >> 1)] = this.mineAt(x0 + (i + 1) * CELL, z0 + (j + 1) * CELL) && !(made && hullD(made.hull, x0 + (i + 1) * CELL, z0 + (j + 1) * CELL) < LOCK - 4) ? 0 : -1;

    if (n.r) for (let o = 0; o < N; o++) if (room[o] > 0 && room[o] < 9) this.O[o] = h[o] - n.y > 1.2 ? 0 : 0.2;
    this.use('room');
  }

  held(x, z) {
    const b = this.patch.base, o = b.doors[0], d = hullD(b.hull, x, z);
    return d >= LOCK + SOFT || segD(x, z, o.x, o.z, o.ex + o.ux * 3, o.ez + o.uz * 3) < o.w - 0.1 ? 0 : lockAt(b, d, x, z);
  }

  outside(o) {
    return polyD(this.site.n.hull.poly, this.x0 + (o % this.w) * CELL, this.z0 + Math.floor(o / this.w) * CELL);
  }

  use(k) {
    if (k === 'yard') {
      if (!this.yard) this.yard = this.room.map((v, o) => min(v, this.path[o]));
    }
    this.D = this[k];
    return this;
  }
  at(x, z) {
    return Lattice.prototype.at.call(this, x, z);
  }
  sample(a, x, z, out) {
    return Lattice.prototype.sample.call(this, a, x, z, out);
  }
  dist(x, z) {
    return this.sample(this.D, x, z, 99);
  }
  mine(x, z) {
    return this.sample(this.by, x, z, -1) === 0;
  }
  owner(i, j) {
    return this.own[(j >> 1) * (this.w >> 1) + (i >> 1)];
  }
}

function polyD(p, x, z) {
  let d = 1e9, out = false;
  for (let i = 0; i < p.length; i++) {
    const a = p[i], b = p[(i + 1) % p.length];
    d = min(d, segD(x, z, a[0], a[1], b[0], b[1]));
    if ((b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]) < 0) out = true;
  }
  return out ? d : -d;
}

function span2(S, w, d, from, out) {
  const A = CELL, B = CELL * 1.4, N = w * d, a = new Float32Array(N), b = new Float32Array(N);
  for (let o = 0; o < N; o++) S[o] >= from ? ((a[o] = 0), (b[o] = 24)) : ((a[o] = 24), (b[o] = 0));
  for (const f of [a, b]) {
    for (let j = 0; j < d; j++)
      for (let i = 0; i < w; i++) {
        const o = j * w + i;
        let v = f[o];
        if (i) v = min(v, f[o - 1] + A);
        if (j) {
          v = min(v, f[o - w] + A);
          if (i) v = min(v, f[o - w - 1] + B);
          if (i < w - 1) v = min(v, f[o - w + 1] + B);
        }
        f[o] = v;
      }
    for (let j = d - 1; j >= 0; j--)
      for (let i = w - 1; i >= 0; i--) {
        const o = j * w + i;
        let v = f[o];
        if (i < w - 1) v = min(v, f[o + 1] + A);
        if (j < d - 1) {
          v = min(v, f[o + w] + A);
          if (i < w - 1) v = min(v, f[o + w + 1] + B);
          if (i) v = min(v, f[o + w - 1] + B);
        }
        f[o] = v;
      }
  }
  for (let o = 0; o < N; o++) out[o] = S[o] >= from ? min(12, b[o]) - CELL / 2 : CELL / 2 - min(12, a[o]);
}

