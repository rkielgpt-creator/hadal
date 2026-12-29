// ───────────────────────── streamed ground: tiles that come and go, and the windows that travel with the player (sea shadow, sea light, water depth) ─────────────────────────
// Everything here fades. A window that moves or a wall that arrives is blended in over a few frames, never swapped at a stroke.
const BECOME = {
  // lines: how bright the seam and the drawing on the ground are, how thin and how long they stay (1: a ceremony). reach: metres round the lantern within which they are seen, 0: everywhere.
  // A tile may bring its own: R.addTile({ …, lines: 1, reach: 0 })
  new: { speed: 8.5, band: 9, gold: 1, lines: 0.33, reach: 7 }, // first light
  back: { speed: 22, band: 12, gold: 0, lines: 0, reach: 0 }, // ground that was lit before and is only being fetched again
};
// one flame into the box; and the box into bytes (square root, so faint light keeps its steps)
function splatGlow(F, W, H, x, y, z, k, r, g, b) {
  const R = 5.5,
    x0 = max(1, floor(x - R)),
    x1 = min(W - 2, floor(x + R)),
    y0 = max(0, floor(y - R)),
    y1 = min(H - 1, floor(y + R)),
    z0 = max(1, floor(z - R)),
    z1 = min(W - 2, floor(z + R));
  for (let c = z0; c <= z1; c++)
    for (let b2 = y0; b2 <= y1; b2++)
      for (let a = x0; a <= x1; a++) {
        const dx = a + 0.5 - x,
          dy = b2 + 0.5 - y,
          dz = c + 0.5 - z,
          d2 = dx * dx + dy * dy + dz * dz;
        if (d2 > 30) continue;
        const w = 1 - d2 / 30,
          i = (k * w * w) / (d2 + 0.55),
          o = (a + W * (b2 + H * c)) * 3;
        F[o] += r * i;
        F[o + 1] += g * i;
        F[o + 2] += b * i;
      }
}
function packGlow(F, B, n) {
  for (let i = 0; i < n; i++) {
    B[i * 4] = min(255, sqrt(F[i * 3] * 0.25) * 255);
    B[i * 4 + 1] = min(255, sqrt(F[i * 3 + 1] * 0.25) * 255);
    B[i * 4 + 2] = min(255, sqrt(F[i * 3 + 2] * 0.25) * 255);
  }
}
const NEAREST = (a, b) => a.mesh._d - b.mesh._d || (a.mesh._no || 0) - (b.mesh._no || 0);
// the sea's shadow: within so many metres of the middle of the map a prop is drawn in full detail; and the order of a share of casters
const SEA_FINE = 17,
  CAST_ORDER = (a, b) => (a.kind === 'terr' || a.kind === 'plain' ? 0 : 1) - (b.kind === 'terr' || b.kind === 'plain' ? 0 : 1) || (a.mesh._no || 0) - (b.mesh._no || 0);
const GROUND_ORDER = ['plain', 'instS', 'inst', 'sway', 'terrS', 'terr', 'plainC', 'instC', 'swayC', 'terrC'], // what is solid first: a phone then shades nothing that it hides (C can throw pixels away, S is stone, wood and metal alone: R.init)
  NO_LIGHT = new Float32Array(32),
  O_GRAIN = ['plainC', 'grP', 'instC', 'grI', 'swayC', 'grI', 'terrC', 'grT'];
Object.assign(R, {
  tiles: new Map(),
  // t: {key, statics, born: 'new' | 'back' | false, from: [x, z], hold: 0..1, done()}   see docs/RENDER.md
  addTile(t) {
    if (this.tiles.has(t.key)) this.cutTile(t.key);
    let lo = [1e9, 1e9, 1e9],
      hi = [-1e9, -1e9, -1e9];
    for (const s of t.statics) {
      if (!s.c) this.bound(s);
      for (let k = 0; k < 3; k++) {
        lo[k] = min(lo[k], s.c[k] - s.rad);
        hi[k] = max(hi[k], s.c[k] + s.rad);
      }
    }
    if (!t.statics.length) {
      // nothing but a bank of silt
      t.c = [t.silt[0], 1, t.silt[1]];
      t.rad = t.silt[2];
    } else {
      t.c = vlerp(lo, hi, 0.5);
      t.rad = vdist(lo, hi) / 2;
      for (const s of t.statics) if (s.kind === 'sway') {
        Batches.enclose(s);
        if (!s.drift) continue;
        t.restRadius = max(t.restRadius || t.rad, vdist(t.c, s.c) + s.restRadius);
        t.drift = max(t.drift || 0, s.drift);
      }
    }
    const how = t.born === true ? 'new' : t.born || false,
      b = BECOME[how],
      f = t.from || (this.cam ? [this.cam.pos[0], this.cam.pos[2]] : [t.c[0], t.c[2]]);
    t.b = null;
    if (b) {
      // the front has to pass the farthest corner before the tile is finished
      let far = 0;
      for (const s of t.statics) far = max(far, hyp(s.c[0] - f[0], s.c[2] - f[1]) + s.rad);
      this.becoming = true;
      t.b = { x: f[0], z: f[1], r: 0, end: far + b.band * (b.gold ? 2 : 1.6) + hi[1] * 0.35, age: 0, dir: 1, sd: random(), ...b };
      t.b.cap = t.hold === undefined ? 9 : t.hold;
      if (t.lines !== undefined) t.b.lines = t.lines;
      if (t.reach !== undefined) t.b.reach = t.reach;
      // which way it lies from there, and half the angle it takes up
      const dx = (lo[0] + hi[0]) / 2 - f[0], dz = (lo[2] + hi[2]) / 2 - f[1], wide = hyp(hi[0] - lo[0], hi[2] - lo[2]) / 2, way = hyp(dx, dz);
      t.b.fan = [atan2(dx, dz), way > wide ? Math.asin(wide / way) : PI * (1 - (0.5 * way) / wide)];
    }
    this.tiles.set(t.key, t);
    this.tileL = [...this.tiles.values()];
    if (!t.b) this.shadowsChanged(0.35);
    else if (t.b.cap > 1) t.b.sh = 1; // its shadows follow once enough of it stands
    return t;
  },
  // A roll, sprint or beacon jump can otherwise arrive before the reveal
  // wave. Keep its noisy edge beyond the player's feet, even on frame one.
  revealFloor(p) {
    for (const t of this.tiles.values()) {
      const b = t.b;
      if (t.floor && b && !b.out && b.cap > 1)
        b.r = max(b.r, hyp(p[0] - b.x, p[2] - b.z) + max(0, p[1]) * 0.35 + b.band + 5);
    }
  },
  // has the ground at this point set? 0 still silt, 1 yes. Flames and lights that stand on new ground wait for this
  stood(p) {
    let k = 1;
    if (!this.becoming) return k; // (asked for every flame, lamp and prop in every picture)
    const L = this.tileL;
    for (let i = 0; i < L.length; i++) {
      const t = L[i],
        b = t.b;
      if (!b || b.out || dist2(p, t.c) > t.rad) continue;
      k = min(k, b.cap < 1 ? 0 : sat((b.r - hyp(p[0] - b.x, p[2] - b.z) - max(p[1], 0) * 0.35 - b.band * 0.8) / 2.5));
    }
    return k;
  },
  // a half-shape may now go on and become
  letTile(key) {
    const t = this.tiles.get(key);
    if (t && t.b) {
      t.b.cap = 9;
      t.b.sh = 1;
    }
  },
  // back into silt; done() is called when nothing of it is drawn any more
  dropTile(key) {
    const t = this.tiles.get(key);
    if (!t) return;
    const seen = this.cam && this.vis_(this.frustum(this.cam.VP), t) && vdist(t.c, this.cam.pos) - t.rad < 60;
    if (!seen) return this.cutTile(key);
    if (!t.b) t.b = { x: t.c[0], z: t.c[2], r: 1e3, end: 1e4, age: 0, sd: random(), ...BECOME.new, cap: 9 };
    t.b.dir = -1;
    t.b.out = 1;
    this.shadowsChanged(0.8);
  },
  cutTile(key) {
    const t = this.tiles.get(key);
    if (!t) return;
    this.tiles.delete(key);
    this.tileL = [...this.tiles.values()];
    // The shadow queue can span several frames and still reference this tile.
    if (this.sea) this.sea.job = null;
    for (const s of t.statics) this.freeGrains(s);
    if (t.done) t.done();
    this.shadowsChanged(0.35);
  },
  // A fading tile is no longer in World.live but still owns vertex arrays.
  // Release it before the region's packs go, along with any pending blends.
  resetGround() {
    for (const key of this.tiles.keys()) this.cutTile(key);
    for (const t of [this.hgt2, this.vis2, this.spareHgt, this.spareVis]) if (t) t.free();
    this.hgt2 = this.vis2 = this.spareHgt = this.spareVis = null;
    this.hgtK = this.visK = 0;
    this.banks?.clear();
    this._groups?.clear();
    this.nearBanks = [];
    this.front = this.seaAt = null;
    this.frontK = this._rf = this.glowNext = 0;
    this.hisOk = false;
    if (this.sea) Object.assign(this.sea, { job: null, now: true, k: 0 });
  },
  // world bounds for a static that came without
  bound(s) {
    const m = s.mesh,
      a = s.m || m4(),
      p = [(m.lo[0] + m.hi[0]) / 2, (m.lo[1] + m.hi[1]) / 2, (m.lo[2] + m.hi[2]) / 2];
    s.c = m4pt(a, p);
    s.rad = (vdist(m.lo, m.hi) / 2) * hyp(a[0], a[1], a[2]);
  },
  stepTiles(dt) {
    let any = false;
    for (const t of this.tiles.values()) {
      const b = t.b,
        key = t.key;
      if (!b) continue;
      any = true;
      b.age += dt;
      if (b.out) {
        b.k = (b.k === undefined ? 1 : b.k) - dt / 1.6;
        if (b.k <= 0) this.cutTile(key);
        continue;
      }
      b.r += b.speed * dt * (0.55 + 0.45 * smooth(0, 1.2, b.age)) * (1 + 1.6 * smooth(26, 60, b.r)); // far out nobody sees it pass, and until it has, that land costs more
      if (b.sh === 1 && b.r > min(b.end * 0.45, 13)) {
        b.sh = 2;
        this.shadowsChanged(1.4);
      }
      if (b.r > b.end && b.cap > 1) {
        t.b = null;
        for (const s of t.statics) this.freeGrains(s);
        this.shadowsChanged(0.8);
        if (t.set) t.set();
      }
    }
    this.becoming = any;
  },
  // ───── banks of silt over ground that has not decided: each belongs to a tile (t.silt = [x, z, radius]) and fades with it
  stepSilt(dt) {
    const B = (this.banks = this.banks || new Map());
    let front = null;
    for (const [k, t] of this.tiles) {
      if (t.silt && !B.has(k)) B.set(k, { s: t.silt, k: 0 });
      if (t.b && !t.b.out && t.b.cap > 1 && t.b.gold && (!front || t.b.age < front.age)) front = t.b;
    }
    if (front) this.front = front;
    if (front) this.wake(front, dt);
    const F = this.front;
    this.frontK = damp(this.frontK || 0, front ? 1 : 0, front ? 6 : 0.7, dt);
    if (F && !front) F.r += F.speed * dt; // the last front runs on after its tile has set
    for (const [k, b] of B) {
      const t = this.tiles.get(k),
        on = t && !(t.b && t.b.out);
      b.k = on ? min(1, b.k + dt / 1.5) : b.k - dt / 3;
      if (b.k <= 0 && !on) B.delete(k);
    }
    // the nearest three of them
    const L = this.nearBanks || (this.nearBanks = []),
      eye = this.cam && this.cam.pos;
    L.length = 0;
    if (B.size)
      for (const b of B.values()) {
        if (!(b.k > 0.01)) continue;
        b.off = hyp(b.s[0] - (eye ? eye[0] : 0), b.s[1] - (eye ? eye[2] : 0)) - b.s[2];
        if (b.off >= 46) continue;
        let i = L.length;
        while (i > 0 && L[i - 1].off > b.off) i--;
        if (i < 3) L.splice(i, 0, b);
        if (L.length > 3) L.length = 3;
      }
  },
  // the front runs over water as a ring of small rises, and every wick it passes catches
  wake(b, dt) {
    if (typeof World === 'undefined' || !World.height) return;
    const c = this.rr;
    this.wakeT = (this.wakeT || 0) + dt;
    if (this.q && this.wakeT > 0.05 && b.r < 34) {
      this.wakeT = 0;
      for (let i = 0; i < 6; i++) {
        const a = random() * TAU,
          x = b.x + sin(a) * (b.r - 3),
          z = b.z + cos(a) * (b.r - 3);
        if (max(abs(x - c[0]), abs(z - c[1])) < c[2] * 0.45 && World.height(x, z) < -0.03) {
          this.splash(x, z, 0.35, 0.05);
          break;
        }
      }
    }
    for (const f of FX.flames) {
      if (f.caught || f.still) continue;
      const d = b.r - hyp(f.p[0] - b.x, f.p[2] - b.z);
      if (d < 0 || d > b.band * 2 + 6) continue;
      const k = this.stood(f.p);
      if (f.caught === undefined) f.caught = k < 0.4 ? 0 : 1;
      else if (k >= 0.4) {
        f.caught = 1;
        if (dist2(f.p, this.cam.pos) > 30) continue;
        const col = f.col || (f.cold ? [0.2, 0.95, 1.05] : [1.5, 0.62, 0.16]),
          p = [f.p[0], f.p[1] + f.s * 0.5, f.p[2]];
        FX.flash(p, clamp(f.s * 5, 0.25, 1.1), vmul(col, 0.7), 0.4, 0);
        if (f.s > 0.05) FX.embers(p, f.s > 0.12 ? 7 : 3, 0.5, vmul(col, 1.6));
        Snd.catches(f);
      }
    }
  },
  siltUniforms(p) {
    const l = this.nearBanks || [],
      a = (this._sl = this._sl || new Float32Array(12));
    l.forEach((b, i) => a.set([b.s[0], b.s[1], b.s[2], smooth(0, 1, b.k)], i * 4));
    p.set('uSl', a).set('uSln', l.length).set('uSilt', this.silt);
    this.frontUniform(p);
  },
  frontUniform(p) {
    const F = this.front;
    F ? p.set('uFront', F.x, F.z, F.r, this.frontK) : p.set('uFront', 0, 0, 0, 0);
    p.set('uBnC', this.bornC).set('uBnD', this.bornD);
  },
  drawSilt(use) {
    const l = this.nearBanks || [];
    if (!l.length) return;
    const p = use(this.P.silt, 0.016);
    p.set('uHgt', this.hgt2 || this.hgt).set('uHR', this.hgt2 ? this.hr2 : this.hr);
    gl.bindVertexArray(this.emptyVao);
    for (const b of l) {
      p.set('uB', b.s[0], b.s[1], b.s[2], smooth(0, 1, b.k));
      gl.drawArrays(gl.POINTS, 0, [900, 2200, 5000][this.q]);
    }
  },
  // ───── two windows that fade: how much sea light reaches each point, and the height of the ground for the water
  // Ping-pong the two texture allocations used for each moving window.
  // Never overwrite the sample that the outgoing half of a fade still reads.
  windowTexture(o, old) {
    const { w, h, d, data } = o;
    if (old?.stream && old.w === w && old.h === h && old.d === d) {
      gl.activeTexture(gl.TEXTURE15);
      gl.bindTexture(old.target, old.t);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      if (d) gl.texSubImage3D(old.target, 0, 0, 0, 0, w, h, d, gl.RED, gl.UNSIGNED_BYTE, data);
      else gl.texSubImage2D(old.target, 0, 0, 0, w, h, gl.RED, gl.FLOAT, data);
      return old;
    }
    if (old) old.free();
    const t = d
      ? texture({ w, h, d, target: gl.TEXTURE_3D, ifmt: gl.R8, fmt: gl.RED, type: gl.UNSIGNED_BYTE, data })
      : texture({ w, h, ifmt: gl.R16F, fmt: gl.RED, type: gl.FLOAT, data });
    t.stream = true;
    t.d = d;
    return t;
  },
  // how much of the sea overhead can be seen from here, 0 to 1, out of the box that the card has
  skyAt(p) {
    const o = this.skyBox;
    if (!o) return 1;
    const i = floor(((p[0] - o.lo[0]) / o.size[0]) * o.w), j = floor(((p[1] - o.lo[1]) / o.size[1]) * o.h), k = floor(((p[2] - o.lo[2]) / o.size[2]) * o.d);
    return i < 0 || k < 0 || i >= o.w || k >= o.d ? 1 : o.data[i + o.w * (clamp(j, 0, o.h - 1) + o.h * k)] / 255;
  },
  // Eyes get used to the dark: under roofs and between high walls the picture opens by up to a third, and closes again in the open. Looked for where he stands and along the way he looks
  adapt(focus, dt) {
    const f = this.cam.fwd, q = this._ea || (this._ea = [0, 0, 0]), n = [0, 2, 5, 9, 14];
    let s = 0;
    for (let i = 0; i < 5; i++) {
      q[0] = focus[0] + f[0] * n[i];
      q[1] = focus[1] + 1.2;
      q[2] = focus[2] + f[2] * n[i];
      s += this.skyAt(q) * (i ? 0.15 : 0.4);
    }
    const to = 1 + 0.35 * (1 - smooth(0.15, 0.55, s));
    this.eyes = dt > 0 ? damp(this.eyes, to, to > this.eyes ? 1.3 : 2.6, dt) : to;
  },
  setSky(o) {
    this.skyBox = o;
    if (this.vis2) this.endSky();
    const now = !this.skySet || o.now, t = this.windowTexture(o, now ? this.vis : this.spareVis);
    if (now) {
      this.vis = t;
      this.vLo = o.lo;
      this.vSz = o.size;
      this.skySet = 1;
    } else {
      this.spareVis = null;
      this.vis2 = t;
      this.vLo2 = o.lo;
      this.vSz2 = o.size;
      this.visK = 0.001;
    }
  },
  endSky() {
    if (this.vis.stream) this.spareVis = this.vis;
    else this.vis.free();
    this.vis = this.vis2;
    this.vLo = this.vLo2;
    this.vSz = this.vSz2;
    this.vis2 = null;
    this.visK = 0;
  },
  setGround(o) {
    this.ground = o; // R.low_ asks it whether there is water in sight
    if (this.hgt2) this.endGround();
    const now = !this.hgtSet || o.now, t = this.windowTexture(o, now ? this.hgt : this.spareHgt),
      r = [o.x0, o.z0, o.sx, o.sz];
    if (now) {
      this.hgt = t;
      this.hr = r;
      this.hgtSet = 1;
    } else {
      this.spareHgt = null;
      this.hgt2 = t;
      this.hr2 = r;
      this.hgtK = 0.001;
    }
  },
  endGround() {
    if (this.hgt.stream) this.spareHgt = this.hgt;
    else this.hgt.free();
    this.hgt = this.hgt2;
    this.hr = this.hr2;
    this.hgt2 = null;
    this.hgtK = 0;
  },
  // ───── sea shadow: one map that covers the ground round the player. When he nears its rim, or the ground changes, the next one is drawn
  // a piece at a time into a second map, then the first fades into it
  initSea() {
    const Q = this.Q;
    this.sea = { r: Q.shR, move: Q.shR * 0.3, a: this.seaMap(), b: this.seaMap(), k: 0, job: null, want: 0, now: true };
    this.seaLast = [0, 0, 0];
  },
  seaMap() {
    const t = new Target(this.Q.shS, this.Q.shS, { color: false, depth: 'shadow' });
    return { t, M: m4(), c: [1e9, 0, 1e9], L: [0, 1, 0] };
  },
  buildStaticShadow() {
    this.sea.now = true; // the next picture draws it whole
  },
  focusShadow(x, z) {
    this.seaAt = x === undefined ? null : [x, 0, z]; // hold the window here; without arguments it follows the player again
  },
  shadowsChanged(secs = 0.8) {
    this.sea.want = max(this.sea.want, secs);
  },
  seaMatrix(m, c) {
    const v = m4look(this.L, [0, 0, 0], [0, 1, 0]),
      p = m4pt(v, c),
      r = this.sea.r,
      s = (2 * r) / this.Q.shS,
      x = floor(p[0] / s) * s,
      y = floor(p[1] / s) * s;
    m.v = v;
    m.x = x;
    m.y = y;
    m.M = m4mul(m4ortho(x - r, x + r, y - r, y + r, -p[2] - 66, -p[2] + 44), v);
    m.c = c.slice();
    m.L = this.L.slice();
  },
  casters(m) {
    const l = [],
      r = this.sea.r,
      put = s => {
        if (s.shadow === false) return;
        if (s.c) {
          const p = m4pt(m.v, s.c);
          if (abs(p[0] - m.x) > r + s.rad || abs(p[1] - m.y) > r + s.rad) return;
        }
        l.push(s);
      };
    for (const s of this.statics) put(s);
    for (const t of this.tiles.values()) if (!t.b || (t.b.sh === 2 && !t.b.out)) for (const s of t.statics) put(s);
    // what each cluster is charged against the allowance: its triangles as it used to be drawn, whole and at one level of detail
    l.far = Uint8Array.from(l, s => (s.vao2 && s.c && dist2(s.c, m.c) - s.rad > SEA_FINE ? 1 : 0));
    l.cost = Float64Array.from(l, (s, i) => ((l.far[i] && s.mesh.k2 ? s.mesh.k2 : s.mesh.k) / 3) * (s.n || 1));
    l.planes = this.frustum(m.M);
    return l;
  },
  // draws casters until the allowance is spent; true when the map is finished
  // The allowance is counted in the triangles the clusters used to cost, so a map takes as many pictures as it always did and the fade
  // between two maps begins when it did. What is sent is less: every prop decides for itself (Batches.cast), and all the props of
  // one mesh in a picture's share go out together. A depth map does not care in which order it is drawn.
  castSome(m, l, tris) {
    m.t.bind();
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.BLEND);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(1.5, 2);
    if (l.cursor === undefined) {
      gl.clear(gl.DEPTH_BUFFER_BIT);
      l.cursor = 0;
    }
    let end = l.cursor;
    while (end < l.length && tris > 0) tris -= l.cost[end++];
    const part = (this._cast = this._cast || []),
      texel = (2 * this.sea.r) / m.t.w;
    part.length = 0;
    for (let i = l.cursor; i < end; i++) {
      l[i].far_ = l.far[i];
      part.push(l[i]);
    }
    part.sort(CAST_ORDER);
    let lp = null,
      lm = null;
    this.share(this.cam.pos, true);
    for (let i = 0; i < part.length; i++) {
      const s = part[i],
        whole = s.kind === 'terr' || s.kind === 'plain',
        p = whole ? this.P.dplain : this.P.dinst;
      if (p !== lp) (lp = p).use().set('uVP', m.M);
      if (whole) p.set('uM', s.m || (this._id = this._id || m4()));
      if (s.mesh !== lm) this.mesh(p, (lm = s.mesh));
      if (!whole && s.n) i = Batches.cast(part, i, l.planes, m.c, SEA_FINE, texel);
      else {
        const l = s.far_ ? s.mesh.has(1) : 0;
        s.mesh.draw(l ? s.vao2 : s.vao, s.n, l);
      }
    }
    l.cursor = end;
    gl.disable(gl.POLYGON_OFFSET_FILL);
    return l.cursor >= l.length;
  },
  stepSea(focus, dt) {
    const S = this.sea,
      f = this.seaAt || focus,
      turned = vdot(S.a.L, this.L) < 0.9999;
    if (S.now || dist2(f, S.a.c) > S.r * 0.75) {
      // first picture, or carried off to somewhere else: draw it whole, at once
      S.now = false;
      S.job = null;
      S.k = 0;
      S.want = 0;
      this.seaMatrix(S.a, f);
      this.castSome(S.a, this.casters(S.a), 1e12);
      return;
    }
    if (S.job) {
      if (this.castSome(S.b, S.job.l, this.q ? 150e3 : 90e3)) {
        S.k = 0.001;
        S.secs = S.job.secs;
        S.job = null;
      }
    } else if (S.k > 0) {
      S.k += dt / max(S.secs, 0.02);
      if (S.k >= 1) {
        const a = S.a;
        S.a = S.b;
        S.b = a;
        S.k = 0;
      }
    } else if (S.want > 0 || turned || dist2(f, S.a.c) > S.move) {
      this.seaMatrix(S.b, f);
      S.job = { l: this.casters(S.b), secs: max(S.want, turned ? 0.6 : 0.12) };
      S.want = 0;
    }
  },
  stepGround(focus) {
    const dt = clamp(this.t - (this._gt === undefined ? this.t : this._gt), 0, 0.1);
    this._gt = this.t;
    this.stepTiles(dt);
    this.stepSilt(dt);
    if (this.vis2 && (this.visK += dt / 1.2) >= 1) this.endSky();
    if (this.hgt2 && (this.hgtK += dt / 1.2) >= 1) this.endGround();
    this.stepSea(focus, dt);
    this.adapt(focus, dt);
  },
  // ───── the light of all small flames near the player, in one coarse box (one-metre cells). Cheap enough to make afresh whenever something changed
  GW: 48,
  GH: 14,
  stepGlow(focus) {
    if (!this.Q.wet) return;
    const W = this.GW,
      H = this.GH,
      n = W * W * H;
    if (!this.glowT) {
      this.glowT = texture({ w: W, h: H, d: W, target: gl.TEXTURE_3D, ifmt: gl.RGBA8, fmt: gl.RGBA, type: gl.UNSIGNED_BYTE, data: new Uint8Array(n * 4) });
      this.glowF = new Float32Array(n * 3);
      this.glowB = new Uint8Array(n * 4);
      this.glowLo = [1e6, 0, 0];
      this.glowSum = -1;
      this.glowNext = 0;
    }
    if (this.frame < this.glowNext) return;
    this.glowNext = this.frame + 12;
    const x0 = round(focus[0] / 4) * 4 - W / 2,
      // where he stands high, the box reaches further down: the lamps below him go on burning on their ground
      y0 = round((focus[1] - (typeof World === 'undefined' ? 0 : clamp(focus[1] - World.land(focus[0], focus[2]) || 0, 0, 6))) / 2) * 2 - 3,
      z0 = round(focus[2] / 4) * 4 - W / 2,
      L = (this._gl = this._gl || []);
    L.length = 0;
    let sum = x0 * 3 + z0 * 7 + y0;
    const lit = (f, k, c) => {
      const x = f.p[0] - x0,
        y = f.p[1] - y0,
        z = f.p[2] - z0;
      if (x < 1 || z < 1 || x > W - 1 || z > W - 1 || y < -3 || y > H + 3) return;
      const on = (f.on === undefined ? 1 : f.on) * this.stood(f.p);
      if (on < 0.02) return;
      L.push([x, y, z, k * on, c]);
      sum += on * (1 + x + z * 1.7);
    };
    for (const f of FX.flames) lit(f, f.light === undefined ? clamp(f.s * 5.5, 0.12, 1.6) : f.light, f.col || (f.cold ? [0.2, 0.95, 1.05] : [1.5, 0.62, 0.16]));
    for (const f of FX.steady) lit(f, f.k, f.c);
    if (abs(sum - this.glowSum) < 0.02) return;
    this.glowSum = sum;
    const F = this.glowF.fill(0),
      B = this.glowB;
    for (const l of L) splatGlow(F, W, H, l[0], l[1], l[2], l[3], l[4][0], l[4][1], l[4][2]);
    packGlow(F, B, n);
    gl.activeTexture(gl.TEXTURE15);
    gl.bindTexture(gl.TEXTURE_3D, this.glowT.t);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texSubImage3D(gl.TEXTURE_3D, 0, 0, 0, 0, W, H, W, gl.RGBA, gl.UNSIGNED_BYTE, B);
    this.glowLo = [x0, y0, z0];
  },
  // ───── where the bodies are, as balls: a few stand in the lantern's light, the lowest of each touch the ground
  ballA: new Float32Array(16 * 4), // the way from the flame to each, and the square of its length
  ballR: new Float32Array(16 * 4), // what else ballSh would have to work out for every pixel (two numbers each)
  ballN: 0,
  touch: new Float32Array(48 * 4),
  touchN: 0,
  bodies(focus) {
    const L = this.lights[0],
      cap = this.Q.balls,
      B = this.bones,
      T = this.touch,
      A = this.ballA,
      gy = typeof World !== 'undefined' && World.height,
      near = (this._near = this._near || Array.from({ length: 10 }, () => ({ d: 0, a: null, r: 0, m: null }))),
      low = (this._low = this._low || Array.from({ length: 6 }, () => new Float64Array(5)));
    let nt = 0,
      na = 0,
      num = 0;
    // the ten nearest, in order
    for (const a of this.actors) {
      const m = a.mesh.balls;
      if (!a.skin || a.hide || a.copies || !m || !m.length || (a.dis && a.dis[0] > 0.3)) continue;
      const r = a.row * MAXB * 12,
        x = B[r + 3] - focus[0],
        z = B[r + 11] - focus[2],
        d = x * x + z * z;
      if (d > 576 || (num === 10 && near[9].d <= d)) continue;
      let i = num < 10 ? num++ : 9;
      const e = near[i];
      while (i > 0 && near[i - 1].d > d) (near[i] = near[i - 1]), i--;
      near[i] = e;
      e.d = d;
      e.a = a;
      e.r = r;
      e.m = m;
    }
    const lit = cap && L,
      lx = lit ? L.p[0] : 0,
      ly = lit ? L.p[1] : 0,
      lz = lit ? L.p[2] : 0,
      reach = lit ? min(L.r, 7) ** 2 : 0;
    for (let i = 0; i < num; i++) {
      const { r, m } = near[i],
        n = m.length / 5;
      let took = 0,
        lows = 0,
        ground = 0;
      for (let k = 0; k < n; k++) {
        const j = k * 5,
          o = r + m[j] * 12,
          px = m[j + 1],
          py = m[j + 2],
          pz = m[j + 3],
          w = m[j + 4],
          X = B[o] * px + B[o + 1] * py + B[o + 2] * pz + B[o + 3],
          Y = B[o + 4] * px + B[o + 5] * py + B[o + 6] * pz + B[o + 7],
          Z = B[o + 8] * px + B[o + 9] * py + B[o + 10] * pz + B[o + 11];
        if (!k) ground = gy ? gy.call(World, X, Z) : 0;
        if (lit && na < cap && took < (i ? 5 : 7) && w > 0.05) {
          const x = X - lx,
            y = Y - ly,
            z = Z - lz,
            d = x * x + y * y + z * z;
          if (d < reach && d > (w * 1.05) ** 2) {
            A[na * 4] = x;
            A[na * 4 + 1] = y;
            A[na * 4 + 2] = z;
            A[na * 4 + 3] = d;
            this.ballR[na * 4] = w * 0.72 - 0.02;
            this.ballR[na * 4 + 1] = w * 0.28 + 0.04;
            na++;
            took++;
          }
        }
        const h = Y - ground;
        if (h >= w * 3.2 + 0.05) continue;
        // the six that press most on the ground, in order
        const s = (w * w) / max(h * h, w * w * 0.5) + w;
        if (lows === 6 && low[5][0] >= s) continue;
        let q = lows < 6 ? lows++ : 5;
        const e = low[q];
        while (q > 0 && low[q - 1][0] < s) (low[q] = low[q - 1]), q--;
        low[q] = e;
        e[0] = s;
        e[1] = X;
        e[2] = Y;
        e[3] = Z;
        e[4] = w;
      }
      for (let k = 0; k < lows && nt < 48; k++, nt++) for (let q = 0; q < 4; q++) T[nt * 4 + q] = low[k][q + 1];
    }
    this.ballN = na;
    this.touchN = nt;
  },
  drawContact(c) {
    this.occ.bind(1);
    gl.disable(gl.BLEND);
    if (this.P.ao) {
      this.P.ao
        .use()
        .set('uZ', this.main.d)
        .set('uIVP', c.I)
        .set('uEye', this.cam.pos)
        .set('uPrj', this.cam.P[0] * 0.5, this.cam.P[5] * 0.5)
        .set('uFrm', this.frm || 0);
      fsTri();
    } else {
      gl.clearColor(1, 1, 1, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
    if (this.touchN) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_COLOR);
      gl.enable(gl.CULL_FACE);
      gl.cullFace(gl.FRONT); // back faces, so standing inside a box is no trouble
      this.P.occ.use().set('uVP', c.VP).set('uB', this.touch).set('uZ', this.main.d).set('uIVP', c.I).set('uRes', this.occ.w, this.occ.h);
      gl.bindVertexArray(this.emptyVao);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, this.touchN);
      gl.cullFace(gl.BACK);
      gl.disable(gl.CULL_FACE);
      gl.disable(gl.BLEND);
    }
  },
  // every light uniform that the windows own
  // ───── drawing: everything visible is gathered by program first, so that changing programs (dear) happens a handful of times a picture
  drawGround(pre, pl, use, eye) {
    const G = (this._groups = this._groups || new Map()),
      E = this.cam.pos,
      refl = pre === 'r',
      lk = (this.lodK || 1) * this.thrift,
      px = this.cam.P[5] * (refl ? this.refl.h : this.main.h) * 0.5, // pixels to the metre, a metre away
      at = (this._at = (this._at || 0) + 1);
    // while land is still gathering out of the silt, or going back to it, it hides nothing
    let land = !refl && pre !== 'd';
    if (land) {
      const open = this._open || (this._open = []);
      open.length = 0;
      for (const t of this.tiles.values()) if (t.b && (t.b.out || t.b.cap > 1)) open.push(t);
      Ridge.on = false;
      if (!this.hgtK) Ridge.look(E, this.cam.V, Skyline.wide() + 0.12, this.ground, open);
      land = Ridge.on;
    }
    for (const l of G.values()) l.length = 0;
    const split = !Perf.off.split; // land behind the front of its becoming goes with the rest
    const put = (s, b) => {
      if (refl && (s.kind === 'terr' || s.noRefl)) return;
      if (!this.vis_(pl, s)) return;
      let d = 0;
      if (s.c) {
        d = max(0, hyp(s.c[0] - E[0], s.c[1] - E[1], s.c[2] - E[2]) - s.rad);
        if (d > (s.far || 1e9)) return;
        if (b && Front.silt(b, s.c[0], s.c[2], s.rad)) return; // still wholly silt
        if (b && split && Front.home(b, s.c[0], s.c[1] + s.rad, s.c[2], s.rad)) b = null;
        if (land && Ridge.hides(s.c[0], s.c[1], s.c[2], s.rad, s.rad, s.rad)) return;
      }
      s.d = d;
      s.b = b;
      const m = s.mesh;
      if (m._at !== at) {
        m._at = at;
        m._d = d;
      } else if (d < m._d) m._d = d;
      // a cluster, or ground in squares, that the front is passing: what is behind it goes in one list, the rest in the other
      if (b && split && !refl && b.cap > 1 && !b.out && !s.mesh.cut && !s.fringe && (s.mesh.patch ? s.kind === 'terr' : (s.kind === 'inst' || s.kind === 'sway') && Batches.parts(s))) {
        const n = pre + s.kind + (s.mesh.stone && s.kind !== 'sway' ? 'S' : '');
        let l = G.get(n);
        if (!l) G.set(n, (l = []));
        l.push(s);
      }
      const cut = !refl && (b || s.mesh.cut || s.fringe || (this.openWorks && d < 4 && s.name === 'works')),
        n = pre + s.kind + (cut ? 'C' : !refl && s.mesh.stone && (s.kind === 'inst' || s.kind === 'terr') ? 'S' : '');
      let l = G.get(n);
      if (!l) G.set(n, (l = []));
      l.push(s);
    };
    for (const s of this.statics) put(s, null);
    for (const t of this.tiles.values()) if (this.vis_(pl, t)) for (const s of t.statics) put(s, t.b);
    gl.enable(gl.CULL_FACE);
    // how far away anything can stand between the eye and those it must not lose
    const W = this.way, near = refl || !W[3] ? 0 : max(hyp(W[0] - E[0], W[1] - E[1], W[2] - E[2]), W[7] ? hyp(W[4] - E[0], W[5] - E[1], W[6] - E[2]) : 0);
    Batches.barred = 0;
    const O = GROUND_ORDER;
    let two = false; // are both sides of what is drawn now shown?
    for (let i = 0; i < O.length; i++) {
      const name = PASS[pre][O[i]],
        l = G.get(name);
      if (!l || !l.length) continue;
      const p = use(this.P[name]), side = refl || !split ? 0 : name.endsWith('C') ? 2 : 1; // 1: only what has settled, 2: only what has not
      if (p.u.uOwn) p.set('uOwn', 1);
      // The kind that comes nearest goes first, so that what it hides is never shaded: phones do not sort that out by themselves.
      // Within a kind the order stays, which keeps neighbours together for Batches.
      l.sort(NEAREST);
      let lm = null,
        le = -1,
        lb = null,
        lf = -1;
      for (let j = 0; j < l.length; j++) {
        const s = l[j], far = s.vao2 || s.n ? s.far || 0 : 0;
        if (far !== lf) p.set('uFar', (lf = far));
        if (s.mesh !== lm) this.mesh(p, (lm = s.mesh));
        if (s.m) p.set('uM', s.m);
        const em = s.em === undefined ? 1 : s.em;
        if (em !== le) p.set('uFx', (le = em), 1, 0, 0);
        const b = side === 1 ? null : s.b;
        if (b !== lb) this.born(p, (lb = b));
        if (p.u.uRock) p.set('uRock', s.rock === undefined ? 0 : (s.rl = s.rl === undefined ? max(0, LAYERS.indexOf(String(s.rock).toUpperCase())) : s.rl));
        if (p.u.uCoat) this.coat(p, s.coat);
        if (!s.two !== !two) (two = s.two) ? gl.disable(gl.CULL_FACE) : gl.enable(gl.CULL_FACE);
        if (s.n && (split || !b) && (s.kind === 'inst' || s.kind === 'sway')) j = Batches.draw(l, j, pl, refl, lk, eye, px, b ? 0 : near, side);
        else if (s.mesh.patch && !refl) {
          const n1 = Batches.reach(PATCH.off[0], px, Batches.STRAY) * min(1, lk), n2 = Batches.reach(PATCH.off[1], px, Batches.STRAY) * min(1, lk);
          // the front runs from vertex to vertex: near by over the finest ground
          s.mesh.squares(pl, eye, b ? max(n1, 24) : n1, min(b ? max(n2, 45) : n2, Batches.far), s.b, split ? side : 0);
        }
        else Batches.whole(s, refl, lk);
      }
    }
    if (two) gl.enable(gl.CULL_FACE);
    // what is in the eye's way, whole and close by, in the programs that can throw pixels away
    for (let i = 0; i < Batches.barred; i++) {
      const J = Batches.jobs[i], s = J.list[J.start], p = use(this.P[s.kind + 'C']);
      if (p.u.uOwn) p.set('uOwn', 1);
      p.set('uFar', s.far || 0).set('uFx', s.em === undefined ? 1 : s.em, 1, 0, 0);
      this.mesh(p, s.mesh);
      this.born(p, null);
      if (s.two) gl.disable(gl.CULL_FACE);
      Batches.send(J.list, J.start, J.end, J.first, 'way', J.ids, J.count, 0, false);
      if (s.two) gl.enable(gl.CULL_FACE);
      J.list = J.first = null;
    }
    if (pre === '') Undergrowth.airs(eye);
  },
  // what lies about on this ground: {m: layer, s: tiles to the metre, much: how much there is (0..1), drift: how unevenly, hues: four of [colour, roughness]}
  coat(p, c) {
    if (!c) return p.set('uCoat', 0, 0, 0, 0);
    if (!c.set) c.set = { l: max(0, LAYERS.indexOf(c.m.toUpperCase())), hues: Float32Array.from(c.hues.flatMap(h => [...hexRGB(h[0]), h[1]])) };
    p.set('uCoat', c.set.l, c.s, c.much, c.drift).set('uHues', c.set.hues);
  },
  born(p, b) {
    const k = b && b.out ? 1 - b.k : 0;
    if (b) p.set('uBorn', b.x, b.z, b.r, b.band).set('uBorn2', b.cap, b.gold, k, b.sd).set('uBorn3', b.lines, b.reach ? 1 / b.reach : 0);
    else p.set('uBorn', 0, 0, 0, 0).set('uBorn2', 0, 0, 0, 0);
  },
  // Silt that is in the air: soft grains over the finished picture, before the sprites
  drawLoose(c) {
    const G = this._groups;
    let any = this.nearBanks && this.nearBanks.length;
    for (let i = 0; G && i < O_GRAIN.length && !any; i += 2) for (const s of G.get(O_GRAIN[i]) || []) if (s.b) any = 1;
    if (!any) return;
    let last = null;
    const px = c.P[5] * this.comp.h * 0.5, fine = this.comp.h > 900 ? 2.2 : 1.6, big = this.q > 1 ? 9 : 7;
    // grain: how large one is at a distance of one metre, in metres
    const use = (p, grain) => {
      p.use();
      if (p !== last) {
        last = p;
        this.common(p, c.pos);
        p.set('uVP', c.VP)
          .set('uSilt', this.silt)
          .set('uZ', this.main.d)
          .set('uNF', c.near, c.far)
          .set('uRes', this.comp.w, this.comp.h)
          .set('uPt', px * grain, big, 0.3, fine);
        this.frontUniform(p);
      }
      return p;
    };
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (G) this.drawGrains(G, use);
    this.drawSilt(use);
    gl.disable(gl.BLEND);
  },
  // the silt that is on its way home, drawn from the vertices of the meshes themselves
  drawGrains(G, use) {
    for (let i = 0; i < O_GRAIN.length; i += 2) {
      const l = G.get(O_GRAIN[i]);
      if (!l) continue;
      let p = null,
        lb = null;
      for (const s of l) {
        const b = s.b;
        if (!b || s.d > 34) continue;
        if (!b.out && s.c && b.cap > 1 && b.r - (hyp(s.c[0] - b.x, s.c[2] - b.z) + s.rad) > b.band * 1.6 + 4) continue; // home already
        if (!p) p = use(this.P[O_GRAIN[i + 1]], 0.018);
        this.mesh(p, s.mesh);
        if (s.m) p.set('uM', s.m);
        if (b !== lb) this.born(p, (lb = b));
        const st = s.mesh.st,
          k = (s.gk = s.gk || clamp(round((s.mesh.n * (s.n || 1)) / (this.q ? 9000 : 4000)), 1, floor(240 / st)));
        if (!s.gv) s.gv = s.mesh.pointVao(this.instBuf(s), k);
        gl.bindVertexArray(s.gv);
        const n = floor(s.mesh.n / k);
        if (s.kind === 'inst' || s.kind === 'sway') gl.drawArraysInstanced(gl.POINTS, 0, n, s.n);
        else gl.drawArrays(gl.POINTS, 0, n);
      }
    }
  },
  instBuf(s) {
    if (s.kind !== 'inst' && s.kind !== 'sway') return null;
    for (const I of s.mesh.live) if (I.vao === s.vao) return I.buf;
    return null;
  },
  freeGrains(s) {
    if (s.gv) {
      gl.deleteVertexArray(s.gv);
      s.gv = null;
    }
  },
});
