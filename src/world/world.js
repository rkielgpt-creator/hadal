// ───────────────────────── level: decode the baked scenery, chunk it, answer physics questions ─────────────────────────
const World = {
  region: null,
  meshes: {},
  statics: [],
  solids: [],
  flames: [],
  // ───── the one door into any region: lets go of the ground that is up, then puts up the new one. Resolves when there is floor to stand on
  async enter(id, o = {}) {
    this.leave();
    const r = Regions.get(id);
    this.region = id;
    this.meshes = Assets.all;
    if (r.ground) this.level(r);
    if (r.chain && (!r.ground || r.base))
      await this.grow(r, o); // ground that decides itself (stream.js), alone or beyond the hand-made part
    else if (!r.ground) throw new Error('there is no ground under ' + id + ' yet');
    this.horizon(r);
  },
  // what stands far beyond it (core/skyline.js), with its landmark in the direction that the road leads
  horizon(r) {
    const N = this.nodes || [],
      a = N[0],
      z = N.find(this.ends) || N[N.length - 1],
      on = N.length > 1;
    this.goal = null;
    Skyline.raise(r.skyline, on ? atan2(z.x - a.x, z.z - a.z) : r.axis || 0, on ? [(a.x + z.x) / 2, (a.z + z.z) / 2] : [0, 0]);
  },
  // the place at the end of the road: the lair, or whichever room the region names
  ends: n => n.kind === 'lair' || n.tpl === (Regions.defs[World.region].skyline || {}).end,
  // the landmark on the horizon stands for that place. Whoever comes before the real one sees that one alone
  arrive(p) {
    const n = (this.goal = this.goal || this.nodes.find(this.ends));
    if (n) Skyline.gone = 1 - smooth(n.r + 18, n.r + 62, hypot(p[0] - n.x, p[2] - n.z));
  },
  // a finished level out of one pack (stream.js has a `raise` of its own, for decided ground)
  level(r) {
    const k = Assets.packs[r.ground];
    R.statics = this.setup(k.meta, k.bin);
    if (r.base) this.trim(r, k); // where decided ground takes over (stream.js)
    R.water = r.water;
    R.buildStaticShadow(...r.box);
  },
  leave() {
    if (this.shrink) this.shrink();
    Undergrowth.leave();
    Skyline.leave();
    for (const s of this.painted || this.statics) if (s.free) s.free();
    this.painted = null;
    this.statics = R.statics = [];
    this.solids = [];
    this.solidIndex = null;
    this.flames = [];
    this.region = null;
  },
  // where a new arrival stands
  start: () => ({ p: [0, 0, 0], yaw: 0 }),
  // per-type render hints: lod distance, far cutoff, chunk depth
  hint: {
    slab0: [9, 60],
    slab1: [9, 60],
    slab2: [9, 60],
    gravel: [7, 34],
    bones: [9, 45],
    candles: [10, 60],
    rock0: [20],
    rock1: [20],
    rock2: [20],
    fan: [14, 60],
    branch: [13, 55],
    tubes: [14, 55],
    anemone: [15, 55],
    kelp: [15, 85],
    link: [14],
    spire: [52],
    ship: [24],
    ribA: [24],
    ribB: [24],
    ribC: [24],
    vertebra: [32],
    skull: [45],
    portal: [30],
    saint: [15],
    pillarA: [20],
    pillarB: [18],
    pillarC: [16],
    anchor: [16],
    beacon: [16],
  },
  setup(j, buf) {
    const u8 = new Uint8Array(buf.buffer || buf, buf.byteOffset || 0);
    this.solids = j.solids;
    {
      const [o, n] = j.vis,
        d = j.visDim,
        v = new Uint8Array(n);
      let p = 0;
      for (let i = 0; i < n; i++) {
        p = (p + u8[o + i]) & 255;
        v[i] = p;
      }
      R.vis.free();
      R.vis = texture({ w: d[0], h: d[1], d: d[2], target: gl.TEXTURE_3D, ifmt: gl.R8, fmt: gl.RED, type: gl.UNSIGNED_BYTE, data: v });
      R.vLo = d.slice(3, 6);
      R.vSz = d.slice(6, 9);
      R.skyBox = { data: v, w: d[0], h: d[1], d: d[2], lo: R.vLo, size: R.vSz };
    }
    {
      const [o, n] = j.height,
        d = j.heightDim,
        k = n / 2,
        h = (this.h = new Float32Array(k));
      let p = 0;
      for (let i = 0; i < k; i++) {
        const z = u8[o + i] | (u8[o + k + i] << 8);
        p += z & 1 ? -((z + 1) >> 1) : z >> 1;
        h[i] = p / 512 - 2;
      }
      this.hd = d;
      R.hgt.free();
      R.hgt = texture({ w: d[0], h: d[1], ifmt: gl.R16F, fmt: gl.RED, type: gl.FLOAT, data: h });
      R.hr = [d[2], d[3], d[4], d[5]];
    }
    const statics = [],
      S = j.inst;
    this.flames = [];
    for (const name in S) {
      const [n, sm, off] = S[name],
        mesh = this.meshes[name],
        g = {},
        hint = this.hint[name] || [24],
        span = name === 'kelp' ? 8 : 14;
      for (let i = 0; i < n; i++) {
        const b = off + i * 26,
          a = new Float32Array(16),
          rd = k => (u8[b + k * 2] | (u8[b + k * 2 + 1] << 8)) - 32768;
        for (let k = 0; k < 3; k++) {
          for (let c = 0; c < 3; c++) a[k * 4 + c] = (rd(k * 4 + c) / 32000) * sm;
          a[k * 4 + 3] = rd(k * 4 + 3) / 200;
        }
        a[12] = 1;
        a[13] = u8[b + 24] / 255;
        a[14] = u8[b + 25] / 255;
        if (this.unwanted(name, a[3], a[11])) continue; // decided ground takes over there
        const key = n <= 12 ? 'b' + i : floor(a[11] / span) + ':' + (n > 60 ? (a[3] > 0 ? 1 : 0) : 0);
        (g[key] = g[key] || []).push(a);
        const at = p => [
          a[0] * p[0] + a[1] * p[1] + a[2] * p[2] + a[3],
          a[4] * p[0] + a[5] * p[1] + a[6] * p[2] + a[7],
          a[8] * p[0] + a[9] * p[1] + a[10] * p[2] + a[11],
        ];
        if (name === 'candles')
          for (let q = 0; q < 9; q++) {
            const h1 = (x, y) => {
              let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
              h = Math.imul(h ^ (h >>> 13), 1274126177);
              return ((h ^ (h >>> 16)) & 0xffffff) / 0xffffff;
            };
            const an = q * 2.4,
              r = 0.09 + 0.21 * h1(q, 1),
              H = 0.1 + 0.32 * h1(q, 2);
            this.flames.push({ p: at([cos(an) * r, H + 0.05, sin(an) * r]), s: 0.055, cold: 1 });
          }
        if (name === 'saint') this.flames.push({ p: at([0, 2.42, 0.6]), s: 0.26, cold: 1, bowl: 1 });
      }
      for (const k in g) {
        const l = g[k],
          d = new Float32Array(l.length * 16);
        let lo = [1e9, 1e9, 1e9],
          hi = [-1e9, -1e9, -1e9];
        l.forEach((a, i) => {
          d.set(a, i * 16);
          const u = [1e9, 1e9, 1e9],
            v = [-1e9, -1e9, -1e9];
          for (let c = 0; c < 8; c++) {
            const p = [c & 1 ? mesh.hi[0] : mesh.lo[0], c & 2 ? mesh.hi[1] : mesh.lo[1], c & 4 ? mesh.hi[2] : mesh.lo[2]];
            for (let q = 0; q < 3; q++) {
              const w = a[q * 4] * p[0] + a[q * 4 + 1] * p[1] + a[q * 4 + 2] * p[2] + a[q * 4 + 3];
              u[q] = min(u[q], w);
              v[q] = max(v[q], w);
            }
          }
          // how high the solids are that stand for it: the eye passes over the low ones (G.room)
          for (const o of this.solids) if (o[0] > u[0] && o[0] < v[0] && o[1] > u[2] && o[1] < v[2]) o.top = max(o.top || -9, v[1]);
          for (let q = 0; q < 3; q++) {
            lo[q] = min(lo[q], u[q]);
            hi[q] = max(hi[q], v[q]);
          }
        });
        const I = mesh.instanced(d),
          c = vlerp(lo, hi, 0.5);
        statics.push({
          name,
          kind: name === 'kelp' ? 'sway' : 'inst',
          mesh,
          vao: I.vao,
          vao2: I.vao2,
          free: I.free,
          n: I.n,
          c,
          rad: vdist(lo, hi) / 2 + (name === 'kelp' ? 1.5 : 0),
          lod: hint[0],
          far: hint[1],
          two: name === 'kelp',
          shadow: !/gravel|kelp|spire/.test(name),
          noRefl: /gravel|slab|bones/.test(name),
          em: name === 'beacon' ? 0 : name === 'anemone' ? 1.6 : 1.2,
        });
      }
    }
    statics.push({ name: 'terrain', kind: 'terr', mesh: this.meshes.terrain, m: m4(), coat: (Regions.defs[this.region]?.terrain || {}).coat });
    for (const s of statics) if (s.kind === 'sway') Batches.enclose(s);
    this.statics = this.painted = statics;
    // nearest first helps early depth rejection
    return statics;
  },
  height(x, z) {
    const d = this.hd,
      u = ((x - d[2]) / d[4]) * d[0] - 0.5,
      v = ((z - d[3]) / d[5]) * d[1] - 0.5,
      i = clamp(floor(u), 0, d[0] - 2),
      k = clamp(floor(v), 0, d[1] - 2),
      f = clamp(u - i, 0, 1),
      g = clamp(v - k, 0, 1),
      h = this.h,
      o = k * d[0] + i;
    return lerp(lerp(h[o], h[o + 1], f), lerp(h[o + d[0]], h[o + d[0] + 1], f), g);
  },
  pathX: z => 1.5 * sin((z - 4) * 0.115) * smooth(3, 12, z) * (1 - smooth(36, 46, z)),
  gateShut: true,
  sealed: 0,
  // signed distance to the walkable region (negative inside)
  walk(x, z) {
    let d = hypot(x, z) - 5.2;
    const px = this.pathX(clamp(z, 4, 70));
    d = min(d, max(abs(x - px) - 3.25, max(2 - z, z - 70)));
    d = min(d, hypot(x, z - 54) - 10.2);
    const gate = max(abs(x) - 2.25, max(66 - z, z - 80));
    d = min(d, gate);
    let ar = hypot(x, z - 95) - 16.4;
    ar = min(ar, max(abs(x) - 4, abs(z - 80) - 3));
    return min(d, ar);
  },
  // back onto the ground that can be walked
  ashore(x, z, r) {
    for (let k = 0; k < 3; k++) {
      const d = this.shore(x, z) + r * 0.5;
      if (d > 0) {
        const e = 0.06,
          gx = this.shore(x + e, z) - this.shore(x - e, z),
          gz = this.shore(x, z + e) - this.shore(x, z - e),
          l = hypot(gx, gz) || 1,
          // Where two pieces of ground meet, the distance to the edge may grow many times as fast as he walks: taken at its word it would throw him back and
          // forth. And never more than a step, whatever the ground says: a wrong answer must not fling anybody
          m = min(d / max(1, l / (2 * e)), 0.6);
        x -= (gx / l) * m;
        z -= (gz / l) * m;
      } else break;
    }
    return [x, z];
  },
  // The body, camera and nearby creatures often share one 8 m square.
  // Build its candidate list once per gather, only for occupied squares.
  // Eight metres of padding covers the reach of the query from any
  // point in the square. Longer casts and appended breakables use all props.
  blockers(x, z, reach) {
    const index = this.solidIndex;
    if (!index || reach > 8 || index.all !== this.solids || index.n !== this.solids.length) return this.solids;
    const tx = floor(x / 8), tz = floor(z / 8), key = sqKey(tx, tz);
    let nearby = index.cells.get(key);
    if (!nearby) {
      const cx = tx * 8 + 4, cz = tz * 8 + 4;
      nearby = [];
      for (const s of this.solids) {
        const limit = s[2] + 12;
        if (abs(s[0] - cx) <= limit && abs(s[1] - cz) <= limit) nearby.push(s);
      }
      index.cells.set(key, nearby);
    }
    return nearby;
  },
  // push a body of radius r, whose feet are at y, out of walls and props; returns corrected [x,z].
  // over: it may go over a brink, which holds everybody else back (levels.js). H: how tall it is
  collide(x, z, r, zMin = -1e9, zMax = 1e9, y = this.ref, over = false, H = 1.7) {
    const x0 = x, z0 = z;
    let nearby = this.blockers(x, z, r);
    for (let i = 0; i < nearby.length; i++) {
      const s = nearby[i],
        dx = x - s[0],
        dz = z - s[1],
        m = s[2] + r,
        q = dx * dx + dz * dz;
      if (q < m * m && q > 1e-6 && !(s.lo !== undefined && (y >= s.top - (s.post || 0) || y + H <= s.lo))) {
        const l = sqrt(q),
          // what hangs at the height of his head, over ground that rises to it, he only ever meets when he is under it already: it eases him aside
          k = s.lo > y + 0.8 ? min(m, l + 0.07) : m;
        x = s[0] + (dx / l) * k;
        z = s[1] + (dz / l) * k;
        // A chain of pushes can leave the padded square. Continue in
        // original order from this point to avoid dropping a later contact.
        if (nearby !== this.solids && (abs(x - x0) > 8 - r || abs(z - z0) > 8 - r)) {
          nearby = this.solids;
          i = nearby.indexOf(s);
        }
      }
    }
    if (over === 2 || this.uneven(x, z)) {
      const u = x, v = z;
      [x, z] = this.hold(x, z, r, y, over, H);
      // a wall or a bank has moved it: not into one of the things it has only just been kept out of
      if (abs(x - u) + abs(z - v) > 1e-3)
        for (const s of nearby) {
          const dx = x - s[0],
            dz = z - s[1],
            m = s[2] + r,
            q = dx * dx + dz * dz;
          if (q < m * m && q > 1e-6 && !(s.lo !== undefined && (y >= s.top - (s.post || 0) || s.lo > y + 0.8))) {
            const k = m / sqrt(q);
            x = s[0] + dx * k;
            z = s[1] + dz * k;
          }
        }
    } else [x, z] = this.ashore(x, z, r);
    if (G.curtains.length || G.beacons.length) [x, z] = G.bar(x, z, r, y);
    return [x, clamp(z, zMin, zMax)];
  },
};
