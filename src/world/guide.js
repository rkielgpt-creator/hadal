// Wick's dividers. Lay a course over inked floor, never over the silhouettes
// of unchosen rooms. A reverse shortest-path field also works on the far side
// of a loop. Following it after a wrong turn costs no more than walking straight.
const Guide = {
  pin: null, field: null,
  places(D) {
    const all = [], names = new Map(), title = {
      beacon: 'Beacon', page: 'One of Wick’s lost pages', npc: 'Someone to talk to', item: 'Something to pick up', sign: 'Something to read', restless: 'One of the restless',
    };
    for (const r of D.rooms) {
      if (r.kind === 'way') continue;
      const name = r.name || (r.kind === 'fight' ? 'Guarded ground' : 'A clearing');
      names.set(r.id, name);
      all.push({ key: 'room.' + r.id, x: r.x, z: r.z, name, kind: 'room', detail: r.side ? 'Side passage' : 'Landmark' });
    }
    for (const q of D.marks) {
      const key = q.kind + '.' + q.x.toFixed(2) + '.' + q.z.toFixed(2);
      all.push({ key, ...q, name: q.name || title[q.kind], detail: q.kind === 'beacon' ? title.beacon : names.get(q.room) || title[q.kind] });
    }
    // the beacons he has lit himself, where the chart has no mark for them
    for (const [id, b] of UI.lights(D.region))
      if (b.p && !b.unseen && !D.marks.some(q => q.kind === 'beacon' && hypot(q.x - b.p[0], q.z - b.p[2]) < 3)) all.push({ key: 'light.' + id, kind: 'beacon', x: b.p[0], z: b.p[2], name: b.name || title.beacon, detail: title.beacon });
    for (const q of D.open) {
      const detail = names.get(q.room) || 'The Shoal';
      const edge = q.room === 'base' && this.pin?.edge;
      const at = edge && edge <= q.z ? { x: World.pathX(edge), z: edge } : {};
      all.push({ ...q, ...at, key: q.room === 'base' ? 'shore' : 'end.' + q.room + '.' + q.door, kind: 'open', detail,
        name: q.fork ? 'A choice of paths' : q.side ? 'Side path, not explored' : 'The road on' });
    }
    return all;
  },
  // Mask closed doors without erasing them from the engraving.
  floor(D, F) {
    const { W, H, c, gx, gz, f } = F, cost = new Uint8Array(f.length);
    for (let i = 0; i < f.length; i++) {
      const d = -f[i];
      if (d > 0.38) cost[i] = d > 1.65 ? 10 : d > 0.95 ? 11 : 17;
    }
    const cut = (x, z, r, hit) => {
      const l = max(0, floor((x - r - gx) / c)), h = min(W - 1, Math.ceil((x + r - gx) / c));
      for (let j = max(0, floor((z - r - gz) / c)); j <= min(H - 1, (z + r - gz) / c); j++)
        for (let i = l; i <= h; i++)
          if (cost[j * W + i] && hit(gx + c * i - x, gz + c * j - z)) cost[j * W + i] = 0;
    };
    const wall = (x, z, nx, nz, w) => cut(x, z, w + 2, (u, v) =>
      abs(u * nx + v * nz) <= max(c, 0.55) && abs(u * nz - v * nx) < w + 0.5);
    if (D.walk && !G.slain.ondrel && !Shoal.parting)
      wall(0, Shoal.arena ? 76.8 : Shoal.silent ? Shoal.GATE + 0.8 : 65.2, 0, 1, 5);
    for (const o of D.seals || []) wall(o.ex, o.ez, o.ux, o.uz, o.w + 0.8);
    for (const b of G.curtains) if (b.closed) wall(b.p[0], b.p[2], b.nx, b.nz, b.w);
    const pillar = (x, z, r) => cut(x, z, r + 0.43, (u, v) => u * u + v * v < (r + 0.43) ** 2);
    if (D.walk) for (const s of World.baked || []) pillar(s[0], s[1], s[2]);
    for (const L of World.live.values()) for (const s of L.r.solids) pillar(s[0], s[1], s[2]);
    for (const b of G.beacons) if (b.act) pillar(b.p[0], b.p[2], 1.1);
    const point = k => [gx + (k % W) * c, gz + floor(k / W) * c];
    // A beacon itself is solid. Snap to its nearest bank even when that
    // bank is unreachable, so we can't jump a gap to an unrelated island.
    const cell = (x, z, r = 2.2) => {
      const u = (x - gx) / c, v = (z - gz) / c, k = round(u) + round(v) * W;
      if (u < 0 || v < 0 || u >= W || v >= H) return -1;
      if (cost[k]) return k;
      let best = -1, d = (r / c) ** 2;
      for (let j = max(0, floor(v - r / c)); j <= min(H - 1, v + r / c); j++)
        for (let i = max(0, floor(u - r / c)); i <= min(W - 1, u + r / c); i++) {
          const a = (i - u) ** 2 + (j - v) ** 2;
          if (a < d && cost[j * W + i]) { best = j * W + i; d = a; }
        }
      return best;
    };
    return { W, c, cost, cell, point };
  },
  // Eight neighbours. Keep clear of the lip of the abyss, and never cut a
  // diagonal through a corner. The field already has a wide, empty margin.
  flood(map, x, z, radius) {
    return runAll(this.search(map, x, z, radius));
  },
  *search(map, x, z, radius) {
    const { W, c, cost, cell } = map, start = cell(x, z, radius);
    if (start < 0) return null;
    const score = new Int32Array(cost.length).fill(2147483647), next = new Int8Array(cost.length),
      metres = new Float32Array(cost.length), dirs = [1, -1, W, -W, W+1, W-1, 1-W, -W-1],
      heap = [start], weights = [0];
    score[start] = 0;
    let count = 0;
    while (heap.length) {
      if (++count % 512 === 0) yield;
      const k = heap[0], t = weights[0], end = heap.pop(), last = weights.pop();
      if (heap.length) {
        let i = 0;
        while (2*i+1 < heap.length) {
          let j = 2*i+1;
          if (weights[j+1] < weights[j]) j++;
          if (weights[j] >= last) break;
          heap[i] = heap[j]; weights[i] = weights[j]; i = j;
        }
        heap[i] = end; weights[i] = last;
      }
      if (t !== score[k]) continue;
      for (let a = 0; a < 8; a++) {
        const m = k + dirs[a], d = a >= 4;
        if (!cost[m] || (d && (!cost[k + dirs[a % 2]] || !cost[k + dirs[a < 6 ? 2 : 3]]))) continue;
        const w = t + (d ? 14 : 10) * (cost[m] + cost[k]);
        if (w >= score[m]) continue;
        score[m] = w; next[m] = a + 1; metres[m] = metres[k] + (d ? 1.41421356 : 1) * c;
        let i = heap.length;
        while (i > 0) {
          const j = (i - 1) >> 1;
          if (weights[j] <= w) break;
          heap[i] = heap[j]; weights[i] = weights[j]; i = j;
        }
        heap[i] = m; weights[i] = w;
      }
    }
    const distance = k => k === start || next[k] ? metres[k] : Infinity;
    const path = (k, limit = Infinity) => {
      if (!Number.isFinite(distance(k))) return [];
      const p = [map.point(k)];
      while (k !== start && --limit > 0) {
        k -= dirs[next[k] - 1];
        p.push(map.point(k));
      }
      return p;
    };
    return { distance, path };
  },
  plan(D, F = Chart.field(D, true)) {
    const map = this.floor(D, F), p = G.player.pos, here = map.cell(p[0], p[2]),
      from = this.flood(map, p[0], p[2]), places = this.places(D);
    for (const q of places) {
      q.cell = map.cell(q.x, q.z, q.kind === 'room' ? 6 : 2.8);
      q.m = from ? from.distance(q.cell) : Infinity;
    }
    return { region: D.region, map, places, here };
  },
  clear() {
    this.pin = this.field = this.tip = this.pending = null;
    this.clock = 0;
  },
  set(plan, q) {
    if (!Number.isFinite(q.m)) return false;
    const flood = this.flood(plan.map, ...plan.map.point(q.cell));
    if (!flood) return false;
    this.clear();
    this.pin = { key: q.key, region: plan.region };
    if (q.key === 'shore') this.pin.edge = q.z;
    this.field = { map: plan.map, q, flood, realm: World.realm, state: this.state() };
    return true;
  },
  state() {
    const nodes = World.realm?.nodes || [];
    return [nodes.length, nodes.filter(n => n.seen || n.been).length, !!G.slain.ondrel, Shoal.arena, Shoal.parting,
      Shoal.silent, G.curtains.filter(b => b.closed).map(b => b.p.join()).join('/')].join('|');
  },
  restore(plan) {
    const q = plan.places.find(v => v.key === this.pin?.key);
    if (!q || !this.set(plan, q)) this.clear();
  },
  // Rebuild only the reverse field for a pinned destination. Stop work as
  // soon as the player cancels, travels, or supersedes the pending course.
  *reroute(pin, realm, state) {
    const D = Chart.data(pin.region), q = this.places(D).find(v => v.key === pin.key);
    if (!q) return null;
    const stale = () => this.pin !== pin || World.realm !== realm;
    const finish = function* (job) {
      while (!stale()) {
        const result = job.next();
        if (result.done) return result.value;
        yield;
      }
    };
    const F = yield* finish(Chart.raster(D, true));
    if (!F) return null;
    const map = this.floor(D, F);
    yield;
    const flood = yield* finish(this.search(map, q.x, q.z, q.kind === 'room' ? 6 : 2.8));
    if (!flood) return null;
    const p = G.player.pos;
    q.m = flood.distance(map.cell(p[0], p[2]));
    if (!Number.isFinite(q.m)) return null;
    return { map, q, flood, realm, state };
  },
  refresh(state) {
    if (this.pending) return;
    const realm = World.realm, pin = this.pin;
    this.field = this.tip = null;
    const pending = this.pending = Work.add(this.reroute(pin, realm, state));
    pending.then(field => {
      if (this.pending !== pending) return;
      this.pending = null;
      this.clock = 0;
      if (this.pin !== pin || World.realm !== realm || state !== this.state()) return;
      if (field) this.field = field;
      else this.clear();
    }, error => {
      if (this.pending === pending) this.clear();
      console.warn('[course]', error);
    });
  },
  step(dt) {
    if (!this.pin || G.mode !== 'play' || G.cut || !World.realm) return null;
    if (this.pin.region !== G.region) { this.clear(); return null; }
    this.clock -= dt;
    if (this.clock > 0) return this.tip;
    this.clock = 0.18;
    const state = this.state();
    if (this.field?.realm !== World.realm || this.field.state !== state) {
      this.refresh(state);
      return null;
    }
    const { map, q, flood } = this.field, p = G.player.pos, k = map.cell(p[0], p[2]), m = flood.distance(k);
    if (!Number.isFinite(m)) return this.tip = null;
    const near = hypot(q.x - p[0], q.z - p[2]);
    if (m <= (q.kind === 'room' ? 3 : q.fork ? 5 : 1.9) || (m < 7 && near < 2.4)) {
      this.clear();
      Save.soon('course');
      UI.note({ icon: 'chart', title: q.name, text: 'You have arrived.', secs: 2.4 });
      return null;
    }
    // Aim down the next visible stretch. Pointing four metres ahead around
    // a tight bend could put the needle on the wrong side of a well or pier.
    const leg = flood.path(k, Math.ceil(4.2 / map.c));
    const visible = ([x, z]) => {
      const dx = x - p[0], dz = z - p[2], steps = Math.ceil(hypot(dx, dz) / 0.32);
      for (let i = 1; i <= steps; i++)
        if (World.walk(p[0] + dx * i / steps, p[2] + dz * i / steps, p[1]) > -0.21) return false;
      for (const s of World.solids)
        if (segD(s[0], s[1], p[0], p[2], x, z) < s[2] + 0.32) return false;
      return true;
    };
    while (leg.length > 2 && !visible(leg[leg.length - 1])) leg.pop();
    const [x, z] = leg.pop();
    // how much higher or lower it is, where that is known
    const h = q.y !== undefined ? q.y : World.at(q.x, q.z) ? World.land(q.x, q.z) : NaN, rise = h > -1 ? h - p[1] : 0;
    return this.tip = { x, z, m: Math.ceil(m), name: q.name, up: rise > 3 ? 1 : rise < -3 ? -1 : 0 };
  },
};
Save.part('course', {
  save: () => Guide.pin || {},
  load(o) {
    Guide.clear();
    if (typeof o?.key === 'string' && typeof o.region === 'string') {
      Guide.pin = { key: o.key, region: o.region };
      if (o.key === 'shore' && Number.isFinite(o.edge) && o.edge > 0 && o.edge <= 108) Guide.pin.edge = o.edge;
    }
  },
  fresh: () => Guide.clear(),
});
