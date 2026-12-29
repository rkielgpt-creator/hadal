// ───────────────────────── building one node: its record in, everything the game needs to show and walk on out ─────────────────────────
// A generator function, so it can run straight through in the worker or in small pieces on the main thread. Same record, same result.

// all sites that could touch this one, oldest first, itself last
function sitesFor(realm, id) {
  const C = (realm.sites = realm.sites || {}),
    get = i =>
      C[i] || (C[i] = realm.nodes[i].kind === 'base' ? realm.baseSite || new BaseSite(realm, realm.nodes[i]) : new Site(realm, realm.nodes[i])),
    b = realm.nodes[id].box,
    m = 2 * (LOCK + SOFT) + 1,
    out = [];
  for (let i = 0; i < id; i++) {
    const a = realm.nodes[i].box;
    if (a[0] < b[2] + m && a[2] > b[0] - m && a[1] < b[3] + m && a[3] > b[1] - m) out.push(get(i));
  }
  // the one being built starts afresh, or a second building would add to the first
  delete C[id];
  out.push(get(id));
  return out;
}
// hand-made ground at the start of a region: a height field from its pack, fixed wherever its outline holds it
class BaseSite {
  constructor(realm, n) {
    this.n = n;
    this.realm = realm;
    this.f = realm.def.base.field || null; // {h, w, d, x0, z0, sx, sz}, given by the host
  }
  base(x, z) {
    const f = this.f || (this.f = this.realm.baseField);
    const o = this.n.doors[0];
    gD = segD(x, z, o.x, o.z, o.ex, o.ez) - o.w; // its own floor is World.old's business; only the way out matters here
    gO = 0.5;
    let y = 0;
    if (f) {
      const u = ((x - f.x0) / f.sx) * f.w - 0.5,
        v = ((z - f.z0) / f.sz) * f.d - 0.5,
        i = clamp(Math.floor(u), 0, f.w - 2),
        j = clamp(Math.floor(v), 0, f.d - 2),
        a = clamp(u - i, 0, 1),
        b = clamp(v - j, 0, 1),
        o = j * f.w + i,
        h = f.h;
      y = (h[o] * (1 - a) + h[o + 1] * a) * (1 - b) + (h[o + f.w] * (1 - a) + h[o + f.w + 1] * a) * b;
    }
    gF = y;
    return y;
  }
}

// three rows of the matrix that stands a piece up: scale, then roll, lean, yaw, then place
function standRows(a, o, p, y) {
  const s = p.s,
    cr = cos(p.roll),
    sr = sin(p.roll),
    cl = cos(p.lean),
    sl = sin(p.lean),
    cy = cos(p.yaw),
    sy = sin(p.yaw);
  for (let c = 0; c < 3; c++) {
    // where each axis of the mesh goes
    let ax = c === 0 ? 1 : 0,
      z = c === 2 ? 1 : 0;
    if (p.spin) {
      ax = c === 0 ? cos(p.spin) : c === 2 ? sin(p.spin) : 0;
      z = c === 0 ? -sin(p.spin) : c === 2 ? cos(p.spin) : 0;
    }
    const ay = c === 1 ? 1 : 0,
      x = ax * cr - ay * sr,
      v = ax * sr + ay * cr;
    const v2 = v * cl - z * sl,
      z2 = v * sl + z * cl,
      x3 = cy * x + sy * z2,
      z3 = -sy * x + cy * z2;
    a[o + c] = x3 * s;
    a[o + 4 + c] = v2 * s;
    a[o + 8 + c] = z3 * s;
  }
  a[o + 3] = p.wx;
  a[o + 7] = y;
  a[o + 11] = p.wz;
}
const rowsAt = (a, o, q) => [
  a[o] * q[0] + a[o + 1] * q[1] + a[o + 2] * q[2] + a[o + 3],
  a[o + 4] * q[0] + a[o + 5] * q[1] + a[o + 6] * q[2] + a[o + 7],
  a[o + 8] * q[0] + a[o + 9] * q[1] + a[o + 10] * q[2] + a[o + 11],
];

// can a body get from the way in to every way out? returns the pieces in the way, smallest first removed
function openWays(site, lat, puts) {
  if (site.n.lift) return { gone: [], lost: 0 }; // nothing of it stands on the land
  const n = site.n,
    { w, d, D, x0, z0 } = lat,
    N = w * d,
    block = new Int32Array(N).fill(-1),
    body = 0.42;
  puts.forEach((p, i) => {
    if (!p.block) return;
    for (const c of p.block) {
      const r = c[2] + body;
      for (let j = max(0, Math.ceil((c[1] - r - z0) / CELL)); j <= min(d - 1, Math.floor((c[1] + r - z0) / CELL)); j++)
        for (let k = max(0, Math.ceil((c[0] - r - x0) / CELL)); k <= min(w - 1, Math.floor((c[0] + r - x0) / CELL)); k++) {
          const dx = x0 + k * CELL - c[0],
            dz = z0 + j * CELL - c[1];
          if (dx * dx + dz * dz < r * r) {
            const o = j * w + k;
            if (block[o] < 0 || puts[block[o]].k.r * puts[block[o]].s < p.k.r * p.s) block[o] = i;
          }
        }
    }
  });
  const cell = (x, z) => clamp(Math.round((z - z0) / CELL), 0, d - 1) * w + clamp(Math.round((x - x0) / CELL), 0, w - 1),
    // Follow the curve. Extrapolating the tangent for seven metres can
    // put the starting point behind the bank of a narrow hairpin.
    line = n.way && n.form === undefined && Realm.line(n),
    inset = line && min(3, floor(line.length / 2)),
    start = line ? cell(...line[inset]) : n.way ? cell(n.way.b[0], n.way.b[1]) : cell(n.x - sin(n.yaw) * n.r * 0.72, n.z - cos(n.yaw) * n.r * 0.72),
    goals = n.doors.map(o => cell(o.x + o.ux * (line ? 3 : 0.5), o.z + o.uz * (line ? 3 : 0.5)));
  if (n.join) goals.push(cell(...line[line.length - 1 - inset]));
  // A gate can have no outgoing roads and several usable thresholds.
  // Track each one separately. The middle of the Stair is a solid anchor.
  const targets = [...site.c.triggers.filter(t => String(t.fn).startsWith('to_')), ...site.c.beacons, ...site.c.items];
  if (!goals.length && !targets.length && n.r) targets.push({ x: 0, z: 0, r: 3 });
  const near = new Map();
  for (const t of targets) {
    const g = cell(site.wx(t.x, t.z), site.wz(t.x, t.z));
    if (!goals.includes(g)) {
      goals.push(g);
      near.set(g, min(t.r || 1.4, 3) - 0.4);
    }
  }
  // cheapest road, where passing through a piece costs more the bigger it is
  const cost = new Float32Array(N).fill(1e9),
    from = new Int32Array(N).fill(-1),
    Bk = [[start]];
  cost[start] = 0;
  for (let c = 0; c < Bk.length && c < 6000; c++) {
    const l = Bk[c];
    if (!l) continue;
    for (const o of l) {
      if (cost[o] !== c) continue;
      for (const q of [o - 1, o + 1, o - w, o + w]) {
        if (q < 0 || q >= N || (abs(q - o) === 1 && abs(q % w - o % w) > 1) || D[q] > -0.15) continue;
        const b = block[q],
          e = c + 1 + (b >= 0 && b !== block[o] ? 60 + Math.round(puts[b].k.r * puts[b].s * 60) + (puts[b].keep ? 200 : 0) : 0);
        if (e < cost[q]) {
          cost[q] = e;
          from[q] = o;
          (Bk[e] = Bk[e] || []).push(q);
        }
      }
    }
    Bk[c] = null;
  }
  const out = new Set();
  let lost = 0;
  for (const g of goals) {
    let o = g;
    // A pickup on a plinth is reachable from beside it. Prefer an open
    // approach within use distance over removing the whole set piece.
    if (near.has(g)) {
      const radius = near.get(g) / CELL;
      for (let j = -floor(radius); j <= radius; j++) for (let i = -floor(radius); i <= radius; i++) {
        if (i * i + j * j > radius * radius || g % w + i < 0 || g % w + i >= w) continue;
        const q = g + j * w + i;
        if (q >= 0 && q < N && cost[q] < cost[o]) o = q;
      }
    }
    if (cost[o] > 1e8) {
      // the goal itself may sit inside something: look at its neighbours
      for (let r = 1; r < 5 && cost[o] > 1e8; r++)
        for (const q of [g - r, g + r, g - r * w, g + r * w]) if (q >= 0 && q < N && cost[q] < cost[o]) o = q;
      if (cost[o] > 1e8) {
        lost++;
        continue;
      }
    }
    while (o >= 0) {
      if (block[o] >= 0) out.add(block[o]);
      o = from[o];
    }
  }
  return { gone: [...out], lost };
}

// Where two things stand so close that nobody fits between them, a body would be squeezed into the gap and held there: the gap is closed
function mortar(S, lat) {
  const most = 0.86, n = S.length, l = S.map((s, i) => [s[0] - s[2], i]).sort((a, b) => a[0] - b[0]);
  for (let i = 0; i < n; i++) {
    const a = S[l[i][1]], end = a[0] + a[2] + most;
    for (let j = i + 1; j < n && l[j][0] < end; j++) {
      const b = S[l[j][1]], d = hypot(b[0] - a[0], b[1] - a[1]), g = d - a[2] - b[2];
      if (g < 0.12 || g > most) continue;
      const lo = max(a.lo, b.lo), top = min(a.top, b.top);
      if (top < lo + 0.7) continue;
      const k = (a[2] + g / 2) / d, x = lerp(a[0], b[0], k), z = lerp(a[1], b[1], k);
      if (lat.sample(lat.path, x, z, 99) < g / 2) continue; // never across a road
      const s = [cm(x), cm(z), cm(g / 2 + 0.02)];
      s.lo = lo;
      s.top = top;
      S.push(s);
    }
  }
}
function* buildNode(realm, id) {
  const n = realm.nodes[id],
    open = n.form !== undefined, // a place in a country (plot.js)
    sites = open ? [new Plot(realm, n)] : sitesFor(realm, id),
    site = sites[sites.length - 1],
    c = site.c,
    T = site.T,
    out = { id, warn: c.warn.slice() };
  yield;
  const lat = open ? new PlotLat(site) : new Lattice(site, sites);
  yield* lat.fill();
  const dr = open ? new Wilds(site, lat) : new Dresser(site, lat);
  yield* dr.run();
  let puts = dr.puts;
  yield;

  // circles that block
  for (const p of puts) {
    const S = p.solid === false ? null : p.solid || p.k.solid;
    if (!S || p.air || p.role === 'spire') continue;
    const cy = cos(p.yaw),
      sy = sin(p.yaw);
    p.block = S.map(q => [p.wx + (cy * q[0] + sy * q[1]) * p.s, p.wz + (-sy * q[0] + cy * q[1]) * p.s, q[2] * p.s]);
  }
  {
    if (open) lat.use('foot');
    let ways = openWays(site, lat, puts);
    if (ways.gone.length) {
      const g = new Set(ways.gone);
      for (const i of g) if (puts[i].keep) out.warn.push('in the way, removed: ' + puts[i].m);
      puts = puts.filter((p, i) => !g.has(i));
      ways = openWays(site, lat, puts);
      if (ways.gone.length) puts = puts.filter((p, i) => !ways.gone.includes(i));
    }
    if (ways.lost) out.warn.push(ways.lost + ' way(s) cannot be reached');
  }
  yield;

  // the floors above the land come first: things can stand on them
  let decks = null;
  if (c.works.length) {
    decks = new Works(site, lat);
    yield* decks.run();
  }
  // the ground for something that asked for the floor `at` so far above the room's level, else the land
  const floorAt = (x, z, at) => {
    let g = lat.at(x, z);
    if (g !== g) g = lat.land.at(x, z);
    return at === undefined || !decks ? g : decks.floorBelow(x, z, n.y + at, g);
  };
  // stand everything on the land
  const groups = new Map(),
    flames = [],
    smoke = [],
    steady = [], // what glows without a flame: lit windows, molten metal, the seams of a chimney
    solids = [],
    posts = [], // tall things, for the sea light
    foot = p => {
      if (p.abs) return p.y;
      if (p.at !== undefined && decks) return floorAt(p.wx, p.wz, p.at) + p.y - (p.sink || 0) * p.s;
      let g = lat.at(p.wx, p.wz);
      if (g !== g) g = lat.land.at(p.wx, p.wz);
      if (p.air) return n.y + p.y - (p.sink || 0) * p.s;
      if (p.role === 'path') return g + p.y;
      // big things rest on the lowest ground under them, so nothing floats at one edge
      const r = p.k.r * p.s * 0.6;
      if (r > 0.45)
        for (let i = 0; i < 4; i++) {
          const v = lat.at(p.wx + DX8[i * 2] * r, p.wz + DZ8[i * 2] * r);
          if (v < g) g = lerp(g, v, 0.7);
        }
      return g + p.y - p.sink * p.s;
    };
  for (const p of puts) {
    p.gy = foot(p);
    // nothing stands in a stair, on a bridge, or where one gets on and off a ladder
    if (open && p.role !== 'giant' && ((p.block && site.F.barred(p)) || site.F.roofed(p))) continue;
    // one group a mesh, cut into 13 m pieces when there are many so that far ones can be drawn simply
    const key = p.m + (p.role === 'spire' ? '~' : p.role === 'giant' ? '^' : '');
    if (!groups.has(key)) groups.set(key, []);
    // the giants of open country are drawn by themselves, whether their land stands or not (world/distance.js)
    if (!open || p.role !== 'giant') groups.get(key).push(p);
    if (p.block)
      for (const b of p.block) {
        const s = [cm(b[0]), cm(b[1]), cm(b[2])];
        if (MADE[p.m]) s.push(99, MADE[p.m]); // higher than any blade reaches, and what it rings on. The rest is stone
        s.top = cm(p.gy + p.k.h * p.s); // how high it really is: the eye passes over it (G.room), and so does whoever stands on a floor above
        s.lo = cm(p.gy - 0.6);
        solids.push(s);
        if (p.k.h * p.s > 1.4) posts.push([cm(b[0]), cm(b[1]), cm(b[2]), cm(p.gy + p.k.h * p.s * 0.92)]);
      }
  }
  if (open) mortar(solids, lat);
  const inst = [];
  for (const [key, l] of groups) {
    const part = new Map();
    for (const p of l) {
      const k = l.length > 10 ? Math.floor(p.wx / 13) + ':' + Math.floor(p.wz / 13) : '';
      if (!part.has(k)) part.set(k, []);
      part.get(k).push(p);
    }
    for (const g of part.values()) {
      const e = g[0].k,
        z = MESH_BOX[e.m] || { lo: [-0.5, 0, -0.5], hi: [0.5, 1, 0.5] },
        d = new Float32Array(g.length * 16),
        lo = [1e9, 1e9, 1e9],
        hi = [-1e9, -1e9, -1e9],
        sway = e.sway ? (typeof e.sway === 'object' ? e.sway : { loose: 1, spin: 0 }) : null;
      g.forEach((p, i) => {
        const o = i * 16;
        standRows(d, o, p, p.gy);
        d[o + 12] = sway && typeof e.sway === 'object' ? (sway.stiff ? -1e3 - (sway.hub || 0) * 10 : p.gy - n.y) : 1; // what is stiff does not bend, but its light breathes and wakes
        d[o + 13] = Math.floor(gmix(Math.round(p.wx * 100), Math.round(p.wz * 100)) / 16777216) / 255;
        d[o + 14] = sway ? sway.loose : 0;
        d[o + 15] = sway ? (sway.spin || 0) + (sway.wakes ? 2 : 0) : 0;
        for (let q = 0; q < 8; q++) {
          const v = rowsAt(d, o, [q & 1 ? z.hi[0] : z.lo[0], q & 2 ? z.hi[1] : z.lo[1], q & 4 ? z.hi[2] : z.lo[2]]);
          for (let a = 0; a < 3; a++) {
            lo[a] = min(lo[a], v[a]);
            hi[a] = max(hi[a], v[a]);
          }
        }
        if (e.flames && p.flames !== false)
          for (const f of e.flames)
            flames.push({
              p: rowsAt(d, o, f),
              s: (f[3] || 0.2) * p.s,
              cold: e.cold ? 1 : 0,
              bowl: e.bowl || (f[3] || 0.2) > 0.15 ? 1 : 0,
              col: e.col,
              still: e.still,
            });
        if (e.smoke && !(p.flames === false)) for (const f of e.smoke) smoke.push({ p: rowsAt(d, o, f), s: f[3] * p.s });
        if (e.glow && p.flames !== false) for (const f of e.glow) steady.push({ p: rowsAt(d, o, f), c: [f[3], f[4], f[5]], k: (f[6] / 10) ** 2 * p.s });
      });
      const cc = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2],
        role = g[0].role;
      inst.push({
        name: e.m,
        kind: sway ? 'sway' : 'inst',
        data: d,
        n: g.length,
        c: cc,
        rad: hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2 + (sway ? 1.5 : 0),
        lod: e.lod,
        far: e.far,
        two: sway || e.two ? true : undefined,
        shadow: e.shadow === undefined ? !(role === 'spire' || role === 'path' || role === 'grow' || (role === 'floor' && e.h < 0.3)) : e.shadow,
        noRefl: role === 'path' || (role === 'floor' && e.h < 0.5),
        em: e.em === undefined ? 1.2 : e.em,
        role,
      });
    }
  }
  yield;
  if (open) lat.use('foot');
  const ao = shadeGround(lat, n.lift ? puts.filter(p => p.at === undefined) : puts),
    terr = yield* terrainMesh(lat, ao, T);
  yield;
  if (open) lat.use('yard');
  // what grows here, and over the border of the next landscape a little of what grows there
  let grows = c.def.undergrowth;
  const march = open && lat.march && !lat.march.same ? lat.march : null;
  if (march) grows = [...new Set(march.C.map(q => q.clime))].flatMap(k => (Climes.over(realm.id, k).undergrowth || []).map(o => ({ ...o, clime: k })));
  if (grows) {
    // on a great table it grows on top, not in the dark beneath
    let U = { h: lat.h, D: lat.D, ao, mine: o => lat.by[o] === lat.k };
    if (n.table) {
      const h = lat.h.slice(), D = lat.D.slice(), a = ao.slice(), on = new Uint8Array(h.length); // 1: on top, 2: at its edge, where nothing would find a hold
      for (let j = 0, o = 0; j < lat.d; j++) for (let i = 0; i < lat.w; i++, o++) {
        const d = hypot(lat.x0 + i * CELL - n.x, lat.z0 + j * CELL - n.z);
        if (d < n.table + 0.2) (h[o] = n.y), (D[o] = d - n.table + 0.6), (a[o] = 1), (on[o] = 1);
        if (abs(d - n.table - 0.2) < 0.76) on[o] = 2;
      }
      U = { h, D, ao: a, mine: o => on[o] === 1 || (!on[o] && lat.by[o] === lat.k) };
    }
    const g = yield* undergrow({ march, all: Climes.grows(realm.id), tall: open, x0: lat.x0, z0: lat.z0, w: lat.w, d: lat.d, ...U }, grows, ...growRoom(puts));
    if (g) out.growth = g;
  }

  // what the room asked for, in world terms
  const W = (x, z) => [cm(site.wx(x, z)), cm(site.wz(x, z))],
    G3 = (x, z, y = 0, at) => {
      const [a, b] = W(x, z);
      if (at === undefined && n.lift && hypot(a - n.x, b - n.z) < n.r + 0.6) at = 0.6;
      let g = at === undefined || !decks ? lat.at(a, b) : floorAt(a, b, at);
      if (g !== g) g = n.y;
      return [a, cm(g + y), b];
    };
  for (const f of c.flames) {
    const p = G3(f.x, f.z, f.y, f.at);
    flames.push({ p, s: f.s, cold: f.cold, bowl: f.s > 0.15 ? 1 : 0 });
  }
  if (c.rest && !c.beacons.length && n.r) {
    // no one said where to rest: beside the way in, a little to the left
    const a = c.in.yaw + 0.5;
    c.beacons.push({ x: sin(a) * n.r * 0.6, z: cos(a) * n.r * 0.6, yaw: 0 });
  }
  out.node = {
    foes: c.foes_.map(f => ({ id: f.id, p: G3(f.x, f.z, 0, f.o && f.o.at), yaw: mr(f.yaw + n.yaw), o: f.o })),
    items: c.items.map(f => ({ ...f, p: G3(f.x, f.z, f.y || 0, f.at) })),
    signs: c.signs.map(f => ({ text: f.text, p: G3(f.x, f.z, 0, f.at), yaw: mr(f.yaw + n.yaw) })),
    lights: c.lights.map(f => ({ p: G3(f.p[0], f.p[2], f.p[1], f.at), c: f.c, r: f.r })),
    sounds: c.sounds.map(f => ({ name: f.name, p: G3(f.x, f.z, f.y) })),
    heard: overheard(puts, cm, c.sounds.map(f => f.name)),
    triggers: c.triggers.map(f => ({ p: G3(f.x, f.z, 0, f.at), r: f.r, fn: f.fn })),
    beacons: c.beacons.map(f => ({ p: G3(f.x, f.z, 0, f.at), yaw: mr(f.yaw + n.yaw) })),
    npcs: c.npcs.map(f => ({ id: f.id, p: G3(f.x, f.z, 0, f.at), yaw: mr(f.yaw + n.yaw) })),
    hooks: c.hooks.map(f => ({ p: G3(f.x, f.z, f.y, f.at), r: f.r, kind: f.kind, on: f.on })),
    curtains: c.curtains.map(f => ({ p: G3(f.x, f.z), yaw: mr(f.yaw + n.yaw), w: f.w, in: f.in })),
    focus: c.focused ? { p: G3(c.focused.x, c.focused.z), h: c.focused.h } : null,
  };
  // what can be worked, opened and unlocked (src/game/machines.js, coffer.js, locks.js), likewise
  const put3 = f => { const { x, z, at, ...o } = f; return { ...o, p: G3(x, z, 0, at), yaw: mr(f.yaw + n.yaw) }; };
  if (c.machs) out.node.machines = c.machs.map(put3);
  if (c.cofs) out.node.coffers = c.cofs.map(put3);
  if (c.lcks) out.node.locks = c.lcks.map(f => ({ key: f.key, verbs: f.verbs, hard: f.hard, L: f.L, spots: (f.at || []).map(q => [...G3(q[0], q[1], 0, q[3]), mr((q[2] || 0) + n.yaw)]), gate: { p: G3(f.x, f.z, 0, f.y), yaw: mr(f.yaw + n.yaw), w: f.w, h: f.h, frame: f.frame } }));
  // undecided places (src/game/undecided.js), only where there are any, so that records of other places stay as they were
  if (c.maybes) out.node.maybe = c.maybes.map(f => ({ L: f.L, key: f.key, p: G3(f.x, f.z, 0, f.at), yaw: mr((f.yaw === undefined ? atan2(c.in.x - f.x, c.in.z - f.z) : f.yaw) + n.yaw) }));
  // the outline for the chart
  if (open) lat.use('room');
  out.outline = contour(lat, -0.1).map(l => l.filter((p, i) => i % 3 === 0 || i === l.length - 1).map(p => [cm(p[0]), cm(p[1])]));
  out.terr = terr;
  out.inst = inst;
  out.flames = flames;
  if (smoke.length) out.smoke = smoke; // only where something burns, so that records of other places stay as they were
  if (steady.length) out.steady = steady;
  if (decks) {
    solids.push(...decks.solids);
    flames.push(...decks.flames);
    out.decks = decks.finish();
  }
  out.solids = solids;
  out.posts = posts;
  if (open) lat.use('shore');
  out.grids = walkGrids(lat);
  out.count = puts.length;
  out.lat = lat; // for the tests and pictures; the host does not send it on
  out.puts = puts;
  return out;
}
// straight through, for the worker and the tools
function runAll(g) {
  let r;
  do r = g.next();
  while (!r.done);
  return r.value;
}
