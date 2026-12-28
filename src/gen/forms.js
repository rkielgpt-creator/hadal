// ───────────────────────── great forms: what a whole piece of country is, 80 to 200 m across, and the places and roads in it ─────────────────────────
// A form is a grammar: it shapes the land (land.js), chooses where places lie and at what height, and says how they hang together. It is drawn from
// its record {c: cell, k: kind, s: seed, p: places} and gives the same country every time, in the page and in the worker.
//
// Its own space is a room's: 0, 0 is the middle of the cell, +z runs from where the road comes in to where it goes on. Heights are in the world's metres.
//   F.ports        the roads over the borders, {lx, lz, y, yaw into the form}; F.in and F.out are those of the main road; F.lo and F.hi the lowest and highest
//   F.level(shape, y, {m, run})  F.op(…)                          land: raise (m 1), cut (m -1) or both; run 1.4 is a cliff, 8 a slope
//   F.place(x, z, y, r, {main, want, set, spot})                  somewhere to be. r: the most room there is for it
//   F.road(a, b, {main, via, w})  F.bridge  F.stair  F.ladder  F.lift   between places, ports and points [x, z, y]
//   F.deck(pts, o)  F.slab(x, z, r | [w, d], y, o)                floors above the land (docs/LEVELS.md)
const Forms = Registry('form');
const RIMS = { court: 6, open: 4, perch: 1.2 }; // level ground beyond the edge of a place, by its setting: closed in by houses, open, or on a height
const DOOR_GAP = 0.78; // ways out of one place lie at least so far apart (radians, at a radius of 12 m)

class Form {
  constructor(M, rec) {
    const L = M.lay, c = L.cells[rec.c];
    Object.assign(this, { M, L, rec, def: Forms.get(rec.k), cell: rec.c, X: c.x, Z: c.z, y: c.y, S: L.S, R: new Chance(rec.s), road_: c.road, id: M.id });
    for (const k of ['ops', 'pads', 'places', 'links', 'decks', 'mends', 'warn']) this[k] = [];
    this.ports = L.ties.filter(t => t.pass && (t.a === c.n || t.b === c.n)).map(t => {
      const here = t.a === c.n ? -1 : 1, [x, z, a] = t.pass, o = L.cells[here < 0 ? t.b : t.a];
      return { port: true, x: x + sin(a) * t.far * here, z: z + cos(a) * t.far * here, y: t.y, yaw: here < 0 ? wrapA(a + PI) : a, w: t.w, tie: t, to: o.n, road: o.road, doors: [] };
    });
    if (L.start && c.road === 0) this.ports.push({ port: true, x: L.start.x, z: L.start.z, y: L.start.y, yaw: L.start.yaw, w: L.start.w, to: -1, road: -1, doors: [] });
    const on = c.road >= 0, by = this.ports.slice().sort((a, b) => (a.road < 0 ? 99 : a.road) - (b.road < 0 ? 99 : b.road));
    this.in = on ? this.ports.find(p => p.road === c.road - 1 && (c.road > 0 || p.to < 0)) || null : by[0] || null;
    this.out = on ? this.ports.find(p => p.road === c.road + 1) || null : by.length > 1 ? by[by.length - 1] : null;
    const from = this.in || { x: 2 * c.x - this.out.x, z: 2 * c.z - this.out.z }, to = this.out || { x: 2 * c.x - from.x, z: 2 * c.z - from.z };
    this.yaw = mr(atan2(to.x - from.x, to.z - from.z));
    this.co = cos(this.yaw);
    this.si = sin(this.yaw);
    for (const p of this.ports) [p.lx, p.lz] = this.local(p.x, p.z);
    this.gate = this.in || this.out; // where one comes in, or at least out
    this.lo = min(...this.ports.map(p => p.y));
    this.hi = max(...this.ports.map(p => p.y));
    this.mains = c.road >= 0 ? M.slots.slice(c.slots[0], c.slots[0] + c.slots[1]).map((tpl, i) => ({ tpl, slot: c.slots[0] + i, def: tpl && Rooms.defs[tpl] })) : [];
    this.fresh = !rec.p;
    this.def.plan(this);
    this.settle();
    this.route();
  }
  // ───── its own space and the world
  world(x, z) {
    return [this.X + x * this.co + z * this.si, this.Z - x * this.si + z * this.co];
  }
  local(x, z) {
    const dx = x - this.X, dz = z - this.Z;
    return [dx * this.co - dz * this.si, dx * this.si + dz * this.co];
  }
  s() {
    return this.R.rnd(200);
  }
  // ───── shapes, in the form's own space
  blob(x, z, r, o = {}) {
    return new Round(...this.world(x, z), r, { s: this.s(), ...o, yaw: (o.yaw || 0) + this.yaw });
  }
  band(pts, o = {}) {
    return new Band(pts.map(p => [...this.world(p[0], p[1]), p[2]]), { s: this.s(), ...o });
  }
  block(x, z, w, d, yaw = 0, o = {}) {
    return new Block(...this.world(x, z), w, d, yaw + this.yaw, { s: this.s(), ...o });
  }
  op(o) {
    this.ops.push(o);
    return o;
  }
  level(shape, y, o) {
    return this.op(new Level(shape, y, o));
  }
  // points on a circle, from one bearing to another
  arc(x, z, r, a0, a1, n = Math.max(2, Math.round((abs(a1 - a0) * r) / 7))) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = lerp(a0, a1, i / n);
      out.push([x + sin(a) * r, z + cos(a) * r]);
    }
    return out;
  }
  // ───── places
  place(x, z, y, r, o = {}) {
    const [wx, wz] = this.world(x, z), p = { lx: x, lz: z, x: cm(wx), z: cm(wz), y: cm(max(0.12, y)), r, n: this.places.length, doors: [], set: 'open', ...o };
    if (o.main !== undefined) {
      p.fixed = this.mains[o.main];
      const d = p.fixed.def;
      // a fixed room keeps its size and its two ways; whoever else comes by joins somewhere else
      if (d) (p.r = Array.isArray(d.r) ? d.r[1] : d.r), (p.shy = !!d.ways), (p.set = d.set || (o.set === undefined || o.set === 'open' ? 'court' : o.set));
    }
    this.places.push(p);
    return p;
  }
  // the places of the main road, one after the other
  main(i, x, z, y, r, o = {}) {
    return i < this.mains.length ? this.place(x, z, y, r, { ...o, main: i }) : null;
  }
  // ───── what joins them
  link(kind, a, b, o = {}) {
    const l = { kind, a, b, w: this.R.rnd(1.7, 2.5), ...o };
    if (l.main) l.w = max(l.w, 2);
    for (const e of [a, b]) if (e.doors) e.doors.push(l);
    l.n = this.links.length;
    this.links.push(l);
    return l;
  }
  road(a, b, o) {
    return this.link('road', a, b, o);
  }
  bridge(a, b, o) {
    return this.link('bridge', a, b, o);
  }
  // the main road through these places in order, from port to port
  through(list, o = {}) {
    const l = [this.in, ...list, this.out].filter(p => p);
    for (let i = 1; i < l.length; i++) this.road(l[i - 1], l[i], { main: true, ...o, ...(o.each ? o.each(i, l[i - 1], l[i]) : null) });
  }
  // every port that nobody has thought of joins whichever place costs least to reach, and near places find each other
  knit(more = 1) {
    const joined = (a, b) => this.links.some(l => (l.a === a && l.b === b) || (l.a === b && l.b === a)),
      cost = (a, b) => {
        const d = hypot(a.x - b.x, a.z - b.z) - (a.r || 0) - (b.r || 0), h = abs(a.y - b.y);
        if (h > d * 0.52 || d < 3) return 1e3 + d;
        for (const c of this.places) if (c !== a && c !== b && segD(c.x, c.z, a.x, a.z, b.x, b.z) < c.r + 2.5) return 1e3 + d;
        return d + 2.6 * h;
      };
    for (const p of this.ports) {
      if (p.doors.length) continue;
      const l = this.places.filter(q => !q.shy).map(q => [cost(p, q), q]).sort((a, b) => a[0] - b[0]);
      if (l.length) this.road(p, l[0][1]);
    }
    for (const p of this.places) {
      if (p.doors.length) continue;
      const l = this.places.filter(q => q !== p).concat(this.ports).map(q => [cost(p, q), q]).sort((a, b) => a[0] - b[0]);
      if (l.length) this.road(l[0][1], p);
    }
    const pairs = [];
    for (const a of this.places) for (const b of this.places) if (a.n < b.n && !a.shy && !b.shy && !joined(a, b)) pairs.push([cost(a, b), a, b]);
    pairs.sort((a, b) => a[0] - b[0]);
    for (const [k, a, b] of pairs) {
      if (more <= 0 || k > 60) break;
      if (a.doors.length > 2 || b.doors.length > 2) continue;
      this.road(a, b);
      more--;
    }
  }
  // ───── who lives where: rooms for the places, chosen by the country, or as they were recorded
  settle() {
    const P = this.places, old = this.rec.p;
    P.forEach((p, i) => {
      if (old) Object.assign(p, this.M.recall(old[i], p));
      else this.M.fill(this, p);
      p.r = min(p.r, p.R || p.r);
    });
    if (!old) this.rec.p = P.map(p => ({ tpl: p.tpl, seed: p.seed, R: p.r, rest: p.rest, cost: p.cost, hurt: p.hurt }));
    // level ground under each of them, wider than it needs, for what stands round it
    for (const p of P) this.pads.push(new Level(new Round(p.x, p.z, p.r + (p.rim || RIMS[p.set] || 3), { wob: 0.05, f: 0.12, s: p.n * 9 }), p.y, { run: p.set === 'perch' ? 1.5 : 2.2 }));
  }
  // ───── the ways: where each leaves its place, how it winds, how it climbs
  route() {
    const at = (e, q) => atan2(q[0] - e.x, q[1] - e.z),
      point = q => (Array.isArray(q) ? this.world(q[0], q[1]) : [q.x, q.z]);
    for (const l of this.links) {
      l.via = (l.via || []).map(q => [...this.world(q[0], q[1]), q[2]]);
      l.ha = l.a.port ? l.a.yaw : at(l.a, l.via[0] || point(l.b));
      l.hb = l.b.port ? wrapA(l.b.yaw + PI) : wrapA(at(l.b, l.via[l.via.length - 1] || point(l.a)) + PI); // heading on arrival
    }
    for (const p of this.places) {
      const side = l => (l.a === p ? l.ha : wrapA(l.hb + PI)),
        put = (l, a) => (l.a === p ? (l.ha = wrapA(a)) : (l.hb = wrapA(a + PI)));
      p.inn = p.doors.find(l => l.main && l.b === p) || p.doors.find(l => l.b === p) || p.doors[0] || null;
      p.outt = p.doors.find(l => l.main && l !== p.inn) || p.doors.find(l => l !== p.inn) || null;
      const ways = p.tpl && Rooms.defs[p.tpl].ways;
      if (ways && p.inn) {
        // a fixed room turns so that its two ways fit the road as well as they can
        const turn = ((ways[1] - ways[0]) * PI) / 180, a = side(p.inn), b = p.outt ? wrapA(side(p.outt) - turn) : a, m = a + wrapA(b - a) / 2;
        put(p.inn, m);
        if (p.outt) put(p.outt, m + turn);
      }
      // the rest stand clear of them
      const gap = DOOR_GAP * clamp(12 / p.r, 0.85, 1.5);
      for (let k = 0; k < 24; k++) {
        let moved = false;
        for (const l of p.doors) {
          if (ways && (l === p.inn || l === p.outt)) continue;
          for (const m of p.doors) {
            if (m === l) continue;
            const d = wrapA(side(l) - side(m)), g = gap - abs(d);
            if (g > 0.01) {
              put(l, side(l) + (d < 0 ? -1 : 1) * min(g, 0.2) * (l.main ? 0.3 : 1));
              moved = true;
            }
          }
        }
        if (!moved) break;
      }
    }
    // land is shaped first, then ground is made level for the places, then the roads go through: small ones, larger ones, the main road
    this.ops = this.ops.concat(this.pads);
    const order = l => (l.main ? 2 : l.w > 2 ? 1 : 0), roads = this.links.filter(l => l.kind === 'road').sort((a, b) => order(b) - order(a)), W = (this.walkers = new Paths(this));
    for (const l of roads) this.trace(l, W);
    if (this.fresh && roads.some(l => l.main && l.slope > 0.62)) throw new Error('form: the main road is too steep');
    // a side road that would be a ladder is left out. Who has no other gets steps cut into the rock later (Form.mend)
    for (const l of roads.slice()) {
      if (l.main || l.slope < 0.9) continue;
      if ([l.a, l.b].some(e => e.doors && e.doors.length < 2)) {
        W.laid.splice(W.laid.indexOf(l), 1);
        l.parts = [];
        continue;
      }
      for (const e of [l.a, l.b]) if (e.doors) e.doors.splice(e.doors.indexOf(l), 1);
      roads.splice(roads.indexOf(l), 1);
      this.links.splice(this.links.indexOf(l), 1);
      W.laid.splice(W.laid.indexOf(l), 1);
    }
    this.ways = roads.reverse().flatMap(l => this.pave(l));
    this.ops = this.ops.concat(this.ways);
    for (const l of this.links) if (l.kind !== 'road') this.span(l);
  }
  // its stretches as something that shapes the land
  pave(l) {
    return l.parts.filter(p => p.length > 1).map((p, i) => new Track(p, l.w, { main: !!l.main, mend: l.mend, seed: gmix(this.rec.s, 60 + l.n * 2 + i) }));
  }
  // where a way begins or ends: at the edge of a place, at a port, at a point
  end(e, h, out, at) {
    return e.port ? [e.x, e.z, e.y] : Array.isArray(e) ? (at ? e : [...this.world(e[0], e[1]), e[2]]) : [e.x + sin(h) * out * e.r, e.z + cos(h) * out * e.r, e.y];
  }
  // a road finds its own way over the land, along the level where it can, and is cut or raised where it has to climb. Where it meets a road that is there
  // already it ends in it; what is left of it on the other side sets out from there
  trace(l, W) {
    const A = this.end(l.a, l.ha, 1, l.mend), B = this.end(l.b, l.hb, -1, l.mend), T = l.main ? 0.4 : l.mend ? 0.72 : 0.5;
    let best = null;
    for (const shy of [0, 1]) {
      const P = this.course(l, W, A, B, T, shy), on = P.map((p, i) => (P.at[i] > 3 && P.at[i] < P.len - 3 ? W.road(p[0], p[1]) : NaN)), i = on.findIndex(y => y === y), parts = [];
      if (i < 0) parts.push(Form.profile(P, A[2], B[2], T, W));
      else {
        let j = P.length - 1;
        while (!(on[j] === on[j])) j--;
        parts.push(Form.profile(P.slice(0, i + 1), A[2], on[i], T, W), Form.profile(P.slice(j), on[j], B[2], T, W));
      }
      const m = max(...parts.map(q => (Form.knot(q, l.w) ? max(1.1, q.slope) : q.slope)));
      if (!best || m < best.m - 0.03) best = { m, parts, len: P.len };
      if (m <= T * 1.1) break;
    }
    l.parts = best.parts;
    l.slope = best.m;
    l.len = best.len;
    l.pts = l.parts.length > 1 ? l.parts[0].concat(l.parts[1]) : l.parts[0];
    W.tread(l);
    if (best.m > 0.66) this.warn.push(`steep ${l.main ? 'main ' : ''}road ${best.m < 0.85 ? 'a bit' : best.m < 1.3 ? 'much' : 'far too'}: ${best.m.toFixed(2)} over ${best.len.toFixed(0)} m`);
  }
  // does it run beside itself at another height, too near for both to have room?
  static knot(P, w) {
    for (let i = 0; i < P.length; i++) for (let j = i + 3; j < P.length; j++) if (abs(P[i][2] - P[j][2]) > 0.9 && hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]) < 2 * w + 0.4 && (j - i) * 1.7 > 3.4 * w) return true;
    return false;
  }
  // the line of a road over the land. shy: it keeps off other roads
  course(l, W, A, B, T, shy) {
    const far = hypot(A[0] - B[0], A[1] - B[1]), lead = l.mend ? 0.4 : clamp(far * 0.25, 1, 5), a = [A[0] + sin(l.ha) * lead, A[1] + cos(l.ha) * lead], b = [B[0] - sin(l.hb) * lead, B[1] - cos(l.hb) * lead],
      rise = abs(A[2] - B[2]), go = via => {
        const stops = [a, ...via, b];
        let P = [A.slice(0, 2)];
        for (let i = 1; i < stops.length; i++) {
          const q = W.find(stops[i - 1], stops[i], l, shy);
          P.push(...(i > 1 ? q.slice(1) : q));
          if (i + 1 < stops.length) W.keepOff(q, l.w + 2.6, stops[i]); // the way back does not run beside the way there
        }
        W.keepOff();
        P.push(B.slice(0, 2));
        P = Form.curve(Form.ease(P), 1.7);
        P.at = [0];
        for (let i = 1; i < P.length; i++) P.at.push(P.at[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
        P.len = P.at[P.length - 1];
        return P;
      };
    let P = go(l.via.map(q => q.slice(0, 2)));
    // too short for the climb: round by way of somewhere that makes it long enough, on ground that costs little to cut
    for (const k of [0.5, 0.72]) {
      const want = rise / T + 6;
      if (l.via.length || P.len >= want * 0.96) break;
      const h = atan2(b[0] - a[0], b[1] - a[1]), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, d = sqrt(max(4, (want * k) ** 2 - (hypot(a[0] - b[0], a[1] - b[1]) / 2) ** 2));
      let best = null;
      for (const t of [1.57, -1.57, 1, -1, 2.1, -2.1, 0.4, -0.4, 2.8, -2.8]) {
        const q = [mx + sin(h + t) * d, mz + cos(h + t) * d], c = W.toll(q, l, A[2], B[2]) + 3 * abs(abs(t) - 1.57);
        if (!best || c < best.c) best = { c, q };
      }
      const Q = go([best.q]);
      if (Q.len > P.len) P = Q;
    }
    return P;
  }
  // how high a road lies along its line: as near to the lie of the land as one of this slope can be, midway between the highest and the lowest it could run
  static profile(P, y0, y1, T, W) {
    const n = P.length, s = [0];
    for (let i = 1; i < n; i++) s.push(s[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const L = s[n - 1], flat = min(2, L * 0.12), m = max(T, (1.02 * abs(y1 - y0)) / max(0.5, L - 2 * flat)),
      g = P.map((p, i) => {
        const lo = max(0.12, y0 - m * max(0, s[i] - flat), y1 - m * max(0, L - flat - s[i])), hi = min(y0 + m * max(0, s[i] - flat), y1 + m * max(0, L - flat - s[i]));
        return clamp(W.land(p[0], p[1]), lo, max(lo, hi));
      }),
      out = P.map((p, i) => {
        let u = 1e9, v = -1e9;
        for (let k = 0; k < n; k++) {
          const d = m * abs(s[i] - s[k]);
          u = min(u, g[k] + d);
          v = max(v, g[k] - d);
        }
        return [cm(p[0]), cm(p[1]), cm(i === 0 ? y0 : i === n - 1 ? y1 : (u + v) / 2)];
      });
    out.slope = n > 1 ? m : 0;
    return out;
  }
  // the points of a found path, drawn gently straight between its ends
  static ease(P) {
    for (let k = 0; k < 3; k++) {
      const q = P.map(p => p.slice());
      for (let i = 2; i + 2 < P.length; i++) for (const c of [0, 1]) P[i][c] = q[i][c] * 0.5 + (q[i - 1][c] + q[i + 1][c]) * 0.25;
    }
    return P.filter((p, i) => i < 2 || i > P.length - 3 || i % 2 === 0);
  }
  // a floor above the land from one end to the other
  span(l) {
    const A = this.end(l.a, l.ha, 1), B = this.end(l.b, l.hb, -1);
    l.pts = Form.curve([A.slice(0, 2), ...l.via.map(q => q.slice(0, 2)), B.slice(0, 2)], 3).map((p, i, P) => [cm(p[0]), cm(p[1]), cm(lerp(A[2], B[2], i / (P.length - 1)))]);
    l.len = hypot(A[0] - B[0], A[1] - B[1]);
    l.slope = abs(A[2] - B[2]) / l.len;
  }
  // the floors that are built with a place
  worksOf(p) {
    return this.decks.filter(d => d.by === p).map(d => d.o);
  }
  // a smooth line through points, a step a point
  static curve(P, step) {
    const out = [P[0]];
    for (let i = 1; i < P.length; i++) {
      const p0 = P[max(0, i - 2)], p1 = P[i - 1], p2 = P[i], p3 = P[min(P.length - 1, i + 1)], l = hypot(p2[0] - p1[0], p2[1] - p1[1]), n = max(1, Math.round(l / step)),
        m1 = [(p2[0] - p0[0]) * 0.5, (p2[1] - p0[1]) * 0.5],
        m2 = [(p3[0] - p1[0]) * 0.5, (p3[1] - p1[1]) * 0.5],
        k1 = min(1, l / (hypot(...m1) || 1)), k2 = min(1, l / (hypot(...m2) || 1));
      for (let j = 1; j <= n; j++) {
        const u = j / n, a = 2 * u ** 3 - 3 * u * u + 1, b = u ** 3 - 2 * u * u + u, c = -2 * u ** 3 + 3 * u * u, d = u ** 3 - u * u;
        out.push([a * p1[0] + b * m1[0] * k1 + c * p2[0] + d * m2[0] * k2, a * p1[1] + b * m1[1] * k1 + c * p2[1] + d * m2[1] * k2]);
      }
    }
    return out;
  }
}

// ───── how roads find their way: over a coarse grid of the form's land, along the level if they can, round what lies in the way
class Paths {
  constructor(F) {
    const g = (this.g = 3), h = F.S * 0.62, n = (this.n = Math.ceil((2 * h) / g) + 1), x0 = (this.x0 = F.X - h), z0 = (this.z0 = F.Z - h), P = (this.P = F.M.terra.patch(x0, z0, x0 + 2 * h, z0 + 2 * h, F));
    const H = (this.H = new Float32Array(n * n)), C = (this.C = new Float32Array(n * n).fill(1)), cell = Lay.poly(F.L, F.L.cells[F.cell]);
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const x = x0 + i * g, z = z0 + j * g, o = j * n + i;
        let rim = 1e9;
        cell.forEach((a, k) => {
          const b = cell[(k + 1) % cell.length], l = hypot(b[0] - a[0], b[1] - a[1]) || 1;
          rim = min(rim, ((b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0])) / l);
        });
        H[o] = rim > -6 ? P.land(x, z) : DEEP2;
        C[o] = rim < 3 ? 9 : H[o] < -0.35 ? 7 : 1; // not along the border, and not through water if it can be helped
      }
    this.F = F;
    this.off = new Uint8Array(n * n);
    this.laid = [];
    this.best = new Float32Array(n * n);
    this.from = new Int32Array(n * n);
    this.zone = new Int16Array(n * n).fill(-1);
    for (const p of F.places) if (p.r) this.each(p.x, p.z, p.r + 1, o => (this.zone[o] = p.n));
    // the roads over the borders lie already
    for (const p of P.passes) this.tread({ parts: [p.pts], w: p.w });
  }
  // ground a road shall keep away from while it is being found, but for the neighbourhood of one point. Nothing: all of it free again
  keepOff(P, r, but) {
    if (!P) this.off.fill(0);
    else for (const p of P) if (hypot(p[0] - but[0], p[1] - but[1]) > r + 1.5) this.each(p[0], p[1], r, o => (this.off[o] = 1));
  }
  each(x, z, r, f) {
    const { g, n } = this;
    for (let j = max(0, Math.ceil((z - r - this.z0) / g)); j <= min(n - 1, floor((z + r - this.z0) / g)); j++)
      for (let i = max(0, Math.ceil((x - r - this.x0) / g)); i <= min(n - 1, floor((x + r - this.x0) / g)); i++) if (hypot(this.x0 + i * g - x, this.z0 + j * g - z) <= r) f(j * n + i);
  }
  land(x, z) {
    return this.P.land(x, z);
  }
  at(p) {
    return clamp(round((p[1] - this.z0) / this.g), 0, this.n - 1) * this.n + clamp(round((p[0] - this.x0) / this.g), 0, this.n - 1);
  }
  // what a road would have to pay to come by here
  toll(q, l, y0, y1) {
    const o = this.at(q), h = this.H[o], z = this.zone[o];
    return (this.C[o] > 1 ? 60 : 0) + (z >= 0 && z !== l.a.n && z !== l.b.n ? 40 : 0) + 4 * max(0, min(y0, y1) - 1 - h, h - max(y0, y1) - 1);
  }
  // other roads are good to join, and a road once made is level ground
  tread(l) {
    for (const P of l.parts) for (const p of P) {
      this.each(p[0], p[1], l.w + 2.2, o => (this.H[o] = p[2]));
      this.each(p[0], p[1], 1.6, o => (this.C[o] = min(this.C[o], 0.55)));
    }
    this.laid.push(l);
  }
  // how high another road lies here, NaN if there is none
  road(x, z) {
    let best = NaN, near = -0.5;
    for (const l of this.laid) for (const P of l.parts) {
      for (let i = 1; i < P.length; i++) {
        const a = P[i - 1], b = P[i], bx = b[0] - a[0], bz = b[1] - a[1], t = sat(((x - a[0]) * bx + (z - a[1]) * bz) / (bx * bx + bz * bz || 1)), d = hypot(x - a[0] - bx * t, z - a[1] - bz * t) - l.w;
        if (d < near) (near = d), (best = cm(a[2] + (b[2] - a[2]) * t));
      }
    }
    return best;
  }
  find(p, q, l, shy) {
    const { g, n, H, C, best, from, zone } = this, a = this.at(p), b = this.at(q), own = [l.a.n, l.b.n], bi = b % n, bj = (b - bi) / n, heap = [[0, a]],
      N = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
    best.fill(1e9);
    best[a] = 0;
    from[a] = -1;
    while (heap.length) {
      const [f, o] = Paths.pop(heap), i = o % n, j = (o - i) / n, c = best[o];
      if (o === b) break;
      if (f > c + 0.55 * g * hypot(i - bi, j - bj) + 1e-3) continue;
      for (const [u, v, d] of N) {
        const x = i + u, z = j + v;
        if (x < 0 || z < 0 || x >= n || z >= n) continue;
        const t = z * n + x, h = abs(H[t] - H[o]), k = c + d * g * (shy && C[t] < 1 ? 12 : C[t]) * (zone[t] >= 0 && !own.includes(zone[t]) ? 5 : 1) * (this.off[t] ? 9 : 1) + 1.5 * h + 9 * max(0, h - 0.4 * d * g);
        if (k >= best[t]) continue;
        best[t] = k;
        from[t] = o;
        Paths.push(heap, [k + 0.55 * g * hypot(x - bi, z - bj), t]);
      }
    }
    const out = [];
    for (let o = b; o >= 0; o = from[o]) out.push([this.x0 + (o % n) * g, this.z0 + floor(o / n) * g]);
    out.reverse();
    if (out.length < 2) return [p.slice(), q.slice()];
    out[0] = p.slice();
    out[out.length - 1] = q.slice();
    return out;
  }
  static push(h, v) {
    let i = h.length;
    h.push(v);
    while (i) {
      const p = (i - 1) >> 1;
      if (h[p][0] <= v[0]) break;
      h[i] = h[p];
      i = p;
    }
    h[i] = v;
  }
  static pop(h) {
    const top = h[0], v = h.pop(), n = h.length;
    if (!n) return top;
    let i = 0;
    for (;;) {
      let c = 2 * i + 1;
      if (c >= n) break;
      if (c + 1 < n && h[c + 1][0] < h[c][0]) c++;
      if (h[c][0] >= v[0]) break;
      h[i] = h[c];
      i = c;
    }
    h[i] = v;
    return top;
  }
}
