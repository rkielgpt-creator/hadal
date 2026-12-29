// ───────────────────────── the lay of a country: where its great forms will lie, how high each is, and what parts it from its neighbours ─────────────────────────
// Drawn once from the seed, before anything is lit, and kept in the save. A border and the road across it belong to both sides at once, so whoever
// decides the ground on either side of it never has to know what the other one did.
//   cell {x, z, y, n: its number, road: its place on the main road or -1, slots: [first, count], deep: black water}
//   tie  {a, b, kind, pass: [x, z, yaw] or none, y, w, far}: what lies along the border of two cells, and the road over it, which crosses at height y
//        meadow: nothing, the ground goes on · strait: black water, with a neck of land · ridge: rock, with a gap · scarp: one stands far above the other
const LAYS = {
  // [weight, height of a cell from: t 0..1 along the road, u ahead and v aside in cells, R0]
  steps: [1, (t, u, v, r) => 1.5 + 13 * t + r.rnd(-3, 3)],
  falls: [1, (t, u, v, r) => 15 - 13 * t + r.rnd(-3, 3)],
  scarp: [1.2, (t, u, v, r) => (v + 0.5 * sin(u * 1.7) > 0 ? 12.5 : 1.5) + r.rnd(-2.5, 2.5)],
  spine: [1, (t, u, v, r) => 14 - 11 * sat(abs(v)) + r.rnd(-3, 2)],
  basin: [1, (t, u, v, r, k) => 1 + 13 * sat(k * 1.15 - 0.2) + r.rnd(-2, 2)],
  crown: [0.8, (t, u, v, r, k) => 14 - 13 * sat(k * 1.1 - 0.15) + r.rnd(-2, 2)],
  broken: [1.2, (t, u, v, r) => r.pick([0.6, 3, 6, 9, 12, 15])],
  drowned: [0.9, (t, u, v, r) => r.pick([0.5, 0.5, 0.8, 3, 9])],
};
const Lay = {
  // the road: what lies on it in order (ids of fixed rooms, null for a free choice), taken together into one group a cell
  groups(slots, R0) {
    const out = [];
    let g = null, cap = 1;
    slots.forEach((s, i) => {
      const last = i === slots.length - 1;
      if (!g || last || i === 1 || g.length >= cap || (s && g.some(q => q))) {
        g = [];
        cap = R0.chance(0.55) ? 2 : 1;
        out.push(g);
      }
      g.push(s);
    });
    return out;
  },
  near: (i, j) => (i & 1 ? [[0, 1], [0, -1], [1, 0], [1, 1], [-1, 0], [-1, 1]] : [[0, 1], [0, -1], [1, -1], [1, 0], [-1, -1], [-1, 0]]).map(q => [i + q[0], j + q[1]]),
  make(seed, def, slots) {
    for (let k = 0; k < 40; k++) {
      const l = this.draw(new Chance(gmix(seed, 2100 + k)), def, slots);
      if (l) return l;
    }
    throw new Error('no lay for ' + def.id);
  },
  draw(R0, def, slots) {
    const groups = this.groups(slots, R0),
      N = groups.length,
      S = R0.rnd(118, 134),
      ax = def.base ? def.base.door.yaw : def.axis || 0,
      table = def.lays || LAYS,
      kind = R0.weigh(Object.keys(table), k => (typeof table[k] === 'number' ? table[k] : table[k][0])),
      key = p => p[0] + ':' + p[1],
      wind = R0.pick([-1, 1]),
      // how the road goes on: straight ahead, to and fro, or round in a hook
      gait = R0.pick(['ahead', 'to and fro', 'hook']),
      path = [[0, 0]],
      on = new Map([['0:0', 0]]);
    while (path.length < N) {
      const p = path[path.length - 1],
        k = path.length,
        last = k === N - 1,
        opts = this.near(...p).filter(q => {
          if (on.has(key(q)) || (def.base && q[0] < 1)) return false; // out of ground made by hand the road goes straight ahead first
          const touch = this.near(...q).filter(m => on.has(key(m)) && on.get(key(m)) !== k - 1).length;
          return last ? !touch : touch < (k > 3 ? 2 : 1);
        });
      if (!opts.length) return null;
      const turn = gait === 'ahead' ? 0 : gait === 'hook' ? wind * smooth(0.25, 0.8, k / N) * 2.2 : wind * (Math.floor((k + 1) / 2) & 1 ? 1 : -1),
        q = R0.weigh(opts, q => {
          const fwd = q[0] - p[0], side = q[1] + (q[0] & 1) / 2 - p[1] - (p[0] & 1) / 2,
            a = atan2(side, fwd * 0.866);
          return exp(-1.6 * abs(wrapA(a - turn * 0.75))) + 0.02;
        });
      on.set(key(q), k);
      path.push(q);
    }
    // country beside the road, best where it touches the road twice, never next to the last place
    const side = [],
      want = Math.round(N * R0.rnd(0.65, 1.05)),
      ends = new Set(this.near(...path[N - 1]).map(key));
    for (let k = 0; k < want; k++) {
      const seen = new Map();
      for (const p of path.slice(0, N - 1).concat(side))
        for (const q of this.near(...p)) if (!on.has(key(q)) && !ends.has(key(q)) && !(def.base && q[0] <= 0)) seen.set(key(q), [q, ((seen.get(key(q)) || [0, 0])[1] || 0) + 1]);
      const l = [...seen.values()];
      if (!l.length) break;
      const [q] = R0.weigh(l, q => q[1] ** 1.7);
      on.set(key(q), N + side.length);
      side.push(q);
    }
    // black water all round
    const land = path.concat(side), deep = new Map();
    for (const p of land) for (const q of this.near(...p)) if (!on.has(key(q))) deep.set(key(q), q);
    // where they lie: a grid pushed about, so that nothing about it can be seen from above
    const jit = S * 0.15, o = def.base ? def.base.door : { x: 0, z: 0 },
      fore = def.base ? S * 0.62 : 0, cells = [];
    const stand = (p, more) => {
      const r = new Chance(gmix(gmix(R0.s, p[0] + 77), p[1] + 7070)), first = !cells.length,
        u = p[0] * S * 0.866 + (first ? 0 : r.rnd(-jit, jit)) + fore - (def.base && more && more.deep && p[0] < 0 ? S * 0.5 : 0), // the water behind the first piece begins behind the way in
        v = (p[1] + (p[0] & 1) / 2) * S + (first ? 0 : r.rnd(-jit, jit));
      cells.push({ n: cells.length, x: cm(o.x + sin(ax) * u + cos(ax) * v), z: cm(o.z + cos(ax) * u - sin(ax) * v), y: 0, road: -1, u: p[0], v: p[1] + (p[0] & 1) / 2, ...more });
    };
    path.forEach((p, i) => stand(p, { road: i }));
    side.forEach(p => stand(p));
    let cu = 0, cv = 0, far = 0;
    for (const c of cells) (cu += c.u / cells.length), (cv += c.v / cells.length);
    for (const c of cells) far = max(far, (c.k = hypot(c.u - cu, c.v - cv)));
    // how high: by the plan of the country, in whole and half storeys, and never so steep that the road could not go up
    const up = (typeof table[kind] === 'number' ? LAYS : table)[kind][1];
    let at = 0;
    groups.forEach((g, i) => {
      cells[i].slots = [at, g.length];
      at += g.length;
    });
    for (const c of cells) {
      const t = c.road >= 0 ? c.road / (N - 1) : cells.filter(q => q.road >= 0).reduce((b, q) => (hypot(q.x - c.x, q.z - c.z) < hypot(b.x - c.x, b.z - c.z) ? q : b)).road / (N - 1);
      c.y = cm(clamp(Math.round(up(t, c.u - cu, c.v - cv, R0, c.k / (far || 1)) / 3) * 3, 0, 15));
      if (c.y < 1.5) c.y = cm(R0.rnd(0.35, 0.75));
      if (def.base && c.n === 0) c.y = 12; // out of the first level one climbs to where all of it can be seen
      const fix = c.road >= 0 && slots.slice(c.slots[0], c.slots[0] + c.slots[1]).map(s => s && Rooms.defs[s]).find(d => d && d.level && d.level[1] < 2);
      if (fix && (fix.kind === 'gate' || fix.kind === 'lair')) c.y = cm(R0.of(fix.level) + (fix.kind === 'lair' ? 0 : 0.1));
      c.k = c.u = undefined;
      c.v = undefined;
    }
    for (let k = 1; k < N; k++) if (abs(cells[k].y - cells[k - 1].y) > 12) cells[k].y = cm(cells[k - 1].y + 12 * sign(cells[k].y - cells[k - 1].y));
    for (const q of deep.values()) stand(q, { deep: 1, y: -7, u: undefined, v: undefined });
    const L = { kind, gait, S: cm(S), cells, ties: [], base: def.base ? 1 : undefined };
    this.fence(L, R0);
    return L;
  },
  // Where one gets into the holds of a country (realms of their own beneath it or inside something): { c: the cell of the mouth, b: the cell of the second door }.
  // A mouth lies off the main road if it can, the second door somewhere else altogether, sooner on the road. Drawn once with dice of its own and kept with the lay; in a country
  // begun before there were any, only what nobody has seen yet gets one
  holds(L, seed, decided = new Set()) {
    if (L.holds) return;
    const R0 = new Chance(gmix(seed, 1888)), last = max(...L.cells.map(c => c.road)), free = L.cells.filter(c => !c.deep && c.n && c.road !== last && !decided.has(c.n)), n = min(3, Math.round(free.length / 4)), used = new Set();
    L.holds = [];
    const far = (a, b) => hypot(a.x - b.x, a.z - b.z) / L.S;
    for (let k = 0; k < n; k++) {
      const l = free.filter(c => !used.has(c.n) && L.holds.every(h => far(L.cells[h.c], c) > 1.3));
      if (!l.length) break;
      const c = R0.weigh(l, c => (c.road < 0 ? 3 : c.road > 1 ? 1 : 0.2));
      used.add(c.n);
      const m = free.filter(b => !used.has(b.n) && far(b, c) > 1.3), t = b => (b.road >= 0 ? b.road : last), b = m.length ? R0.weigh(m, b => (t(b) < t(c) ? 2 : 1) * (b.y > c.y + 4 ? 1.6 : 1)) : null;
      if (b) used.add(b.n);
      L.holds.push(b ? { c: c.n, b: b.n } : { c: c.n });
    }
  },
  // what lies on every border between two pieces of land
  fence(L, R0) {
    const C = L.cells, road = C.filter(c => c.road >= 0).length;
    for (const a of C)
      for (const b of C) {
        if (b.n <= a.n || a.deep || b.deep) continue;
        const e = this.edge(L, a, b);
        if (!e) continue;
        const next = a.road >= 0 && b.road >= 0 && abs(a.road - b.road) === 1,
          last = a.road === road - 1 || b.road === road - 1,
          skip = a.road >= 0 && b.road >= 0 && !next, // two bends of the road, side by side
          dy = b.y - a.y,
          pass = next || (!last && !skip && e.len > 34 && R0.chance(0.86));
        let kind = abs(dy) > 4.4 ? 'scarp' : R0.weigh(['meadow', 'strait', 'ridge'], k => ({ meadow: next ? 1.1 : 1.6, strait: a.y + b.y < 4 ? 1.3 : 0.7, ridge: 0.8 })[k]);
        if (last) kind = 'strait';
        else if (!pass) kind = skip && dy > 5 ? 'scarp' : R0.chance(0.6) ? 'strait' : 'ridge'; // from the later bend one may drop down to the earlier
        const t = { a: a.n, b: b.n, kind };
        if (pass) this.open(L, t, R0);
        L.ties.push(t);
      }
    // no piece of land without a way to the road
    for (;;) {
      const seen = new Set([0]);
      for (let k = 0; k < C.length; k++) for (const t of L.ties) if (t.pass && seen.has(t.a) !== seen.has(t.b)) seen.add(t.a).add(t.b);
      const l = L.ties.filter(t => !t.pass && seen.has(t.a) !== seen.has(t.b) && ![t.a, t.b].includes(road - 1)), t = l.length && R0.pick(l);
      if (!t) break;
      this.open(L, t, R0);
    }
    for (const c of C) if (!c.deep && !L.ties.some(t => t.pass && (t.a === c.n || t.b === c.n))) c.deep = 1;
  },
  // a road over a border, at the height of one side, of the other, or between them: the climb is a matter for the forms
  open(L, t, R0) {
    const a = L.cells[t.a], b = L.cells[t.b], e = this.edge(L, a, b), dy = b.y - a.y, road = L.cells.filter(c => c.road >= 0).length, own = q => q.road === 0 || q.road === road - 1, last = a.road === road - 1 || b.road === road - 1,
      s = R0.rnd(-0.26, 0.26) * max(0, e.len - 30), sk = last ? 0 : R0.rnd(-0.32, 0.32), k = own(a) ? 0 : own(b) ? 1 : R0.pick([0, 0.5, 1]);
    t.pass = [cm(e.x + e.vx * s), cm(e.z + e.vz * s), mr(atan2(b.x - a.x, b.z - a.z) + sk)];
    t.w = cm(R0.rnd(2.3, 3.6));
    t.far = cm(R0.rnd(16, 19)); // from the middle of the border to where the forms on both sides take the road over
    if (L.base && a.road === 0 && b.road !== 1) return void (t.y = cm(min(0.6, b.y))); // beside the high road one goes on through the shallows
    t.y = cm(max(min(a.y, 0.6), a.y + dy * k + (dy || own(a) || own(b) || a.y < 2 ? 0 : R0.pick([-3, 0, 0, 3]))));
  },
  // the border of two cells: its middle, its direction and its length; null if they do not touch
  edge(L, a, b) {
    const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, l = hypot(b.x - a.x, b.z - a.z), vx = (b.z - a.z) / l, vz = -(b.x - a.x) / l;
    let t0 = -1e3, t1 = 1e3;
    for (const c of L.cells) {
      if (c === a || c === b) continue;
      // nearer to a than to c: (p - m') · (c - a) < 0
      const ux = c.x - a.x, uz = c.z - a.z, d = (c.x * c.x + c.z * c.z - a.x * a.x - a.z * a.z) / 2 - mx * ux - mz * uz, k = vx * ux + vz * uz;
      if (abs(k) < 1e-9) {
        if (d < 0) return null;
      } else if (k > 0) t1 = min(t1, d / k);
      else t0 = max(t0, d / k);
    }
    if (t1 - t0 < 16) return null;
    const m = (t0 + t1) / 2;
    return { x: mx + vx * m, z: mz + vz * m, vx, vz, len: t1 - t0 };
  },
  // the ground nearest to a cell, as a convex polygon
  poly(L, c) {
    let p = [[c.x - 400, c.z - 400], [c.x + 400, c.z - 400], [c.x + 400, c.z + 400], [c.x - 400, c.z + 400]];
    for (const q of L.cells) if (q !== c) p = this.clip(p, q.x - c.x, q.z - c.z, (q.x * q.x + q.z * q.z - c.x * c.x - c.z * c.z) / 2);
    return p;
  },
  // what is left of a convex polygon on this side of the line nx x + nz z = d
  clip(p, nx, nz, d) {
    const out = [];
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length], s = nx * a[0] + nz * a[1] - d, t = nx * b[0] + nz * b[1] - d;
      if (s <= 0) out.push(a);
      if ((s < 0 && t > 0) || (s > 0 && t < 0)) {
        const k = s / (s - t);
        out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]);
      }
    }
    return out;
  },
};
