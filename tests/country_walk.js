// node tools/dry.mjs tests/country_walk.js --seed 112        REGION=parish SEEDS=3 FIRST=1 limits it, WHY=1 says what held him
// Walks whole countries with a body's own collision against streamed ground, props, walls and floors: from the way in of every great form to each of its places and
// to a few spots anywhere, and back. He looks where the ways are as anybody would (round things and walls, away from edges), and finds his way again from wherever he
// is pushed. No more than one walk in two hundred may end somewhere else, none on the main road, and nobody may fall. Ladders are taken as climbed.
const check = (ok, what) => {
  if (!ok) throw Error(what);
};
await boot();
Work.ms = 100;
G.pause = async () => {};
G.bar = (x, z) => [x, z]; // the curtains of lairs are not what is asked about here
UI.start(true, 0, 112);
await World.regrowing;
step(500);
const out = {}, seeds = +(ENV.SEEDS || 2), first = +(ENV.FIRST || 1), key = (a, b) => a * 4194304 + b;
// where a body cannot stand (1), or only pressed against something (2): whoever is put there and is pushed away has no room. And whether it gets from one square to the next
const map = V => {
  const M = V.y.length, shut = new Uint8Array(M), at = new Int32Array(M), way = new Int8Array(M * 8), B = 20;
  const push = (x, z, y, over) => {
    if (!World.solidsAt || hypot(x - World.solidsAt[0], z - World.solidsAt[1]) > 30) World.gather([Math.round(x / B) * B, y, Math.round(z / B) * B]);
    World.ref = y;
    const [a, b] = World.collide(x, z, 0.42, -1e9, 1e9, y, over);
    return hypot(a - x, b - z);
  };
  // square after square in blocks, or the things near by would be gathered anew all the time
  for (let n = 0; n < M; n++) at[n] = n;
  const block = n => {
    const c = V.where(n), i = c % V.w;
    return floor((i * V.q) / B) * 100 + floor((((c - i) / V.w) * V.q) / B);
  };
  const order = Array.from(at).map(n => [block(n), n]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  for (const [, n] of order) {
    const [x, z, y] = V.spot(n);
    if (!(y > -0.6)) shut[n] = 1;
    else {
      const d = push(x, z, y, false);
      shut[n] = d > 0.16 || World.ceil(x, z, y) < y + 1.8 ? 1 : d > 0.02 ? 2 : 0;
    }
  }
  return {
    shut,
    wall(a, e, b) {
      if (!way[a * 8 + e]) {
        const [ax, az, ay] = V.spot(a), [bx, bz, by] = V.spot(b);
        // the edge of a keeper's floor holds everybody, thin as it is
        if (Rooms.defs[World.at(ax, az)?.tpl]?.kind === 'lair' && [0.1, 0.25, 0.4, 0.55, 0.7, 0.85, 1].some(k => World.walk(lerp(ax, bx, k), lerp(az, bz, k), ay) > -0.17)) way[a * 8 + e] = -1;
        else
        way[a * 8 + e] = push((ax + bx) / 2, (az + bz) / 2, (ay + by) / 2, by < ay - 0.3 ? 1 : false) <= 0.18 ? 1 : -1;
      }
      return way[a * 8 + e] < 0;
    },
  };
};
// what lies before him and beside him, on what, and what stands there
const told = (x, z, y, a) => {
  const row = (s, c) => [-2, -1, 1, 2, 3].map(k => World.height(x + s * k * 0.4, z + c * k * 0.4, y + 0.6).toFixed(1)).join('/'), P = World.realm.terra.patch(x - 2, z - 2, x + 2, z + 2, World.realm.formAt ? World.realm.formAt(x, z) : undefined);
  World.ref = y;
  const step = World.collide(x + sin(a) * 0.13, z + cos(a) * 0.13, 0.42, -1e9, 1e9, y, false), held = World.hold(x + sin(a) * 0.13, z + cos(a) * 0.13, 0.42, y, false, 1.7);
  return row(sin(a), cos(a)) + ' step ' + [step[0] - x, step[1] - z, held[0] - x, held[1] - z].map(v => v.toFixed(2)).join() + ' of ' + [sin(a) * 0.13, cos(a) * 0.13].map(v => v.toFixed(2)).join() + ' beside ' + row(cos(a), -sin(a)) + ' plan ' + [0, 1, 2].map(k => P.land(x + sin(a) * k * 0.4, z + cos(a) * k * 0.4).toFixed(1)).join('/') + ' land ' + [0, 1, 2].map(k => World.land(x + sin(a) * k * 0.4, z + cos(a) * k * 0.4).toFixed(1)).join('/') + ' by ' + [...World.blockers(x, z, 1.2)].map(b => [hypot(b[0] - x, b[1] - z) - b[2], b[2], b.lo === undefined ? 0 : b.lo, b.top || 99, 1]).filter(b => b[2] < y + 1.8 && b[3] > y + 0.4).sort((a, b) => a[0] - b[0]).map(b => b.map(v => v.toFixed(1)).join(':')).slice(0, 4).join(' ');
};
// the square a body can stand on that is nearest to somewhere
const nearest = (V, S, p) => {
  let b = -1, d = 6;
  for (let i = -5; i <= 5; i += V.q) for (let j = -5; j <= 5; j += V.q) {
    const c = V.cell(p.x + i, p.z + j);
    for (let n = c; n >= 0; n = V.next[n]) if (S.shut[n] !== 1 && abs(V.y[n] - p.y) < 1.5 && !(n < V.N && V.rim[n]) && hypot(i, j) + abs(V.y[n] - p.y) < d) (d = hypot(i, j) + abs(V.y[n] - p.y)), (b = n);
  }
  return b;
};
// the easiest way on foot from every floor to one of them
const field = (V, from, S, easy = 9) => {
  const M = V.y.length, cost = new Float64Array(M).fill(1e9), next = new Int32Array(M).fill(-1), H = [], toll = new Float32Array(M);
  if (!S.near) {
    // how close it goes past walls, brinks and steep ground: he keeps a step away from them where he can
    let a = new Float32Array(M);
    for (let n = 0; n < M; n++) for (let e = n * 8; e < n * 8 + 8; e++) if (V.to[e] < 0 || V.fall[e] || S.shut[V.to[e]] === 1) a[n]++;
    for (let k = 0; k < 2; k++) {
      const b = a.slice();
      for (let n = 0; n < M; n++) for (let e = n * 8; e < n * 8 + 8; e++) if (V.to[e] >= 0) b[n] = max(b[n], a[V.to[e]] * 0.6);
      a = b;
    }
    S.near = a;
  }
  for (let n = 0; n < M; n++) toll[n] = S.shut[n] === 1 && n !== from ? 1e9 : 1 + S.near[n] * 0.7 + (n < V.N && V.rim[n] ? 1 : 0) + (S.shut[n] ? 1.5 : 0);
  if (!V.head) V.flood([from], 0, true);
  cost[from] = 0;
  Paths.push(H, [0, from]);
  while (H.length) {
    const [c, n] = Paths.pop(H);
    if (c > cost[n]) continue;
    const come = (m, d) => {
      const k = c + d * toll[m];
      if (k >= cost[m] || k > 1e8) return;
      cost[m] = k;
      next[m] = n;
      Paths.push(H, [k, m]);
    };
    for (let i = V.head[n]; i < V.head[n + 1]; i++) {
      const e = V.tail[i], m = e >> 3, l = (e & 1 ? 1.414 : 1) * V.q;
      // he looks for the easy way up
      const steep = abs(V.y[n] - V.y[m]) / l;
      if (!V.fall[e] && steep < easy && !S.wall(m, e & 7, n)) come(m, l * (1 + 14 * max(0, steep - 0.7)));
    }
    for (const a of V.lead.get(n) || []) come(a, 6);
  }
  return { cost, next };
};
// everywhere one gets to on foot from here
const reach = (V, S, from) => {
  const on = new Uint8Array(V.y.length), Q = [from];
  on[from] = 1;
  for (const n of Q) {
    for (let e = 0; e < 8; e++) {
      const m = V.to[n * 8 + e];
      if (m >= 0 && !V.fall[n * 8 + e] && !on[m] && S.shut[m] !== 1 && !S.wall(n, e, m)) (on[m] = 1), Q.push(m);
    }
    for (const b of V.leads.get(n) || []) if (!on[b]) (on[b] = 1), Q.push(b);
  }
  return { on, Q };
};
// where the ground one can get to and the ground that leads there come nearest to each other, and what lies between
const between = (V, S, gate, goal, name) => {
  const to = field(V, goal, S), { Q } = reach(V, S, gate);
  const B = [];
  for (let n = 0; n < to.cost.length; n++) if (to.cost[n] < 1e8) B.push(V.spot(n));
  let best = null;
  for (const n of Q) {
    const p = V.spot(n);
    for (const q of B) {
      const d = hypot(p[0] - q[0], p[1] - q[1]) + abs(p[2] - q[2]) * 0.7;
      if (!best || d < best.d) best = { d, p, q };
    }
  }
  if (!best) return console.log('shut', name, 'nothing leads there: ' + B.length + ' of ' + Q.length);
  if (ENV.WHY > 2) {
    // the whole piece of country from above: # he gets there, + from there it would lead on, x no room; the highest floor counts
    const on = new Set(Q);
    for (let j = 0; j < V.d; j += 5) {
      let t = '';
      for (let i = 0; i < V.w; i += 3) {
        let n = j * V.w + i, l = [];
        if (V.rim[n]) t += ' ';
        else {
          for (; n >= 0; n = V.next[n]) l.push(n);
          t += l.some(n => on.has(n) && to.cost[n] < 1e8) ? '8' : l.some(n => on.has(n)) ? '#' : l.some(n => to.cost[n] < 1e8) ? '+' : V.y[l[0]] < -0.5 ? '~' : S.shut[l[0]] === 1 ? 'x' : V.S[l[0]] ? '/' : '.';
        }
      }
      console.log('shut|' + t.trimEnd());
    }
    console.log('shut places', V.F.places.map(p => [p.tpl, ((p.x - V.x0) / V.q / 3).toFixed(0), ((p.z - V.z0) / V.q / 5).toFixed(0), p.y.toFixed(1)].join(':')).join(' '), 'gate', ((V.spot(gate)[0] - V.x0) / V.q / 3).toFixed(0), ((V.spot(gate)[1] - V.z0) / V.q / 5).toFixed(0));
  }
  const { p, q } = best, line = [];
  for (let k = 0; k <= 6; k++) {
    const x = lerp(p[0], q[0], k / 6), z = lerp(p[1], q[1], k / 6), y = World.height(x, z, lerp(p[2], q[2], k / 6) + 0.3);
    World.gather([x, y, z]);
    World.ref = y;
    const [a, b] = World.collide(x, z, 0.42, -1e9, 1e9, y, false);
    line.push(y.toFixed(1) + '(' + hypot(a - x, b - z).toFixed(2) + ')');
  }
  if (ENV.WHY > 1) for (const [a, b] of V.extra || []) if (V.y[a] < V.y[b]) console.log('shut   ladder', V.spot(a).map(v => v.toFixed(1)).join(), Q.includes(a) ? '#' : S.shut[a] === 1 ? 'x' : '-', '>', V.spot(b).map(v => v.toFixed(1)).join(), Q.includes(b) ? '#' : S.shut[b] === 1 ? 'x' : '-');
  if (ENV.WHY > 1) for (const { o } of World.realm.forms.find(F => F.cell === V.F.cell).decks) {
    // how far along each floor he gets: # there, - not, x no room to stand, ? no floor
    const at = (x, z, y) => {
      const n = V.under(max(0, V.cell(x, z)), y + 0.5);
      if (n < 0 || abs(V.y[n] - y) > 0.9) return '?';
      return Q.includes(n) ? '#' : S.shut[n] === 1 ? 'x' : '-';
    };
    if (o.t === 'strip') {
      let t = '';
      for (let i = 1; i < o.p.length; i++) {
        const a = o.p[i - 1], b = o.p[i], l = hypot(b[0] - a[0], b[1] - a[1]);
        for (let k = 0; k < l; k += 0.7) t += at(lerp(a[0], b[0], k / l), lerp(a[1], b[1], k / l), lerp(a[2], b[2], k / l));
        t += '|';
      }
      console.log('shut   floor', o.name || o.kind, o.steps ? 'steps' : '', o.p[0].map(v => v.toFixed(1)).join(), '>', o.p[o.p.length - 1].map(v => v.toFixed(1)).join(), t);
    }
  }
  console.log('shut', name, 'from', p.map(v => v.toFixed(1)).join(), 'to', q.map(v => v.toFixed(1)).join(), 'squares there', B.length, 'height(push)', line.join(' '), 'in', World.at(q[0], q[1])?.tpl);
};
for (const id of (ENV.REGION || 'shoal,parish,kelp,vents').split(',')) {
  const r = (out[id] = { walks: 0, metres: 0, held: 0, slips: 0, late: 0, shut: [], lost: [], fell: [] });
  for (let s = first; s < first + seeds; s++) {
    World.leave();
    World.region = id;
    delete World.realms[id];
    await World.grow(Regions.get(id), { seed: 1000 + s * 7 });
    const M = World.realm;
    check(M.v === 2, id + ' is no country');
    for (let c = 0; c < M.lay.cells.length; c++) if (!M.lay.cells[c].deep) M.light(c);
    for (const F of M.forms) {
      if (ENV.ONLY && !ENV.ONLY.split(',').includes('' + F.cell)) continue;
      for (const p of F.places) await World.build(p.id, false);
      F.mend();
      // and whatever of its neighbours reaches in: nothing may be built while he is on his way
      const near = new Map(), poly = Lay.poly(M.lay, M.lay.cells[F.cell]);
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i], b = poly[(i + 1) % poly.length], l = hypot(b[0] - a[0], b[1] - a[1]);
        for (let k = 0; k < l; k += 6) for (const q of World.wanted([lerp(a[0], b[0], k / l), 0, lerp(a[1], b[1], k / l)], 20)) near.set(q.id, q);
      }
      for (const q of near.values()) if (!World.live.has(q.id)) await World.build(q.id, false);
      World.solidsAt = null;
      const V0 = new Survey(F), J0 = V0.judge(), asked = p => p.r && J0.foot[V0.near(p.x, p.z, p.y)]; // what the plan promises can be walked to
      // the survey knows the plan; what counts here is the ground that was really built, with whatever the rooms have made of it
      const V = new Survey(F, 0.5);
      for (let n = 0; n < V.N; n++) if (V.y[n] === V.y[n]) {
        const [x, z] = V.spot(n);
        if (World.sq.has(sqKey(floor(x / 16), floor(z / 16)))) V.y[n] = World.land(x, z);
      }
      // what hangs sags and bends, and here and there the rock of its bank stands a hand higher than the first planks: then that carries him
      for (let n = V.N; n < V.y.length; n++) {
        const [x, z, y] = V.spot(n), h = World.height(x, z, y + 0.8);
        if (abs(h - y) > 0.05) V.y[n] = abs(h - y) < 0.45 || (h > y - 2.4 && h > World.land(x, z) + 0.015) ? h : NaN;
      }
      V.P = { land: (x, z) => World.land(x, z) };
      V.G = null;
      V.links();
      const J = V.judge(), S = map(V), open_ = n => (S.shut[n] === 1 ? nearest(V, S, (([x, z, y]) => ({ x, z, y }))(V.spot(n))) : n), extra = (V.extra = Climbs.ladders.flatMap(L => {
        // the ladders that were really built, taken from wherever the game offers them
        const by = (x, z, y, r) => {
          const l = [], k = Math.ceil(r / V.q), c = V.cell(x, z);
          if (c >= 0) for (let i = -k; i <= k; i++) for (let j = -k; j <= k; j++) for (let m = V.cell(x + i * V.q, z + j * V.q); m >= 0; m = V.next[m]) {
            const [X, Z, Y] = V.spot(m), d = hypot(X - x, Z - z);
            if (d < r && abs(Y - y) < 1.05 && S.shut[m] !== 1) l.push([d, m]);
          }
          return l.sort((p, q) => p[0] - q[0]).map(q => q[1]);
        }, F0 = by(...Climbs.line(L, L.y0, 0.4), L.y0, 1.15), T0 = by(L.x + sin(L.yaw) * (L.in + 0.15), L.z + cos(L.yaw) * (L.in + 0.15), L.y1, 1.25);
        if (!F0.length || !T0.length) return ENV.WHY > 1 && polyD(V.poly, L.x, L.z) < 0 && console.log('shut ladder end', F.rec.k, F.cell, [L.x, L.z, L.y0, L.y1].map(v => v.toFixed(1)).join(), F0.length, T0.length), [];
        return F0.map(n => [n, T0[0]]).concat(T0.flatMap(n => F0.map(m => [n, m])));
      })), _ = [['leads', 0, 1], ['lead', 1, 0]].forEach(([k, i, j]) => extra.reduce((M, e) => M.set(e[i], (M.get(e[i]) || []).concat(e[j])), (V[k] = new Map()))), gate = nearest(V, S, F.gate), R0 = new Chance(F.rec.s), any = [], ladder = new Set(extra.map(e => key(...e)));
      let home = gate < 0 ? null : field(V, gate, S), stroll = gate < 0 ? null : field(V, gate, S, 0.85);
      if (gate < 0) {
        r.shut.push(`${1000 + s * 7}:${F.cell} ${F.rec.k} the way in MAIN`);
        continue;
      }
      for (let n = 0; n < V.y.length; n++) if (J.foot[n] && J.home[n] && stroll.cost[n] < 1e8 && !S.shut[n] && !(n < V.N && (V.S[n] || V.rim[n])) && S.near[n] < 2) any.push(n); // not on the face of a bank
      // a place is reached if one gets into it: to its middle, or as near to it as whatever stands there allows
      const { on, Q } = reach(V, S, gate), into = p => {
        let b = -1, d = p.r * 0.8 + 1;
        for (const n of Q) {
          if (S.shut[n]) continue;
          const [x, z, y] = V.spot(n), e = hypot(x - p.x, z - p.z);
          if (e < d && abs(y - p.y) < 1.6) (d = e), (b = n);
        }
        return b;
      };
      const goals = F.places.filter(asked).map(p => [into(p), p.tpl + (p.main === undefined ? '' : ' MAIN')]);
      for (let i = 0; i < 10 && any.length; i++) goals.push([R0.pick(any), 'somewhere']);
      if (ENV.WHY) console.log('at', id, 1000 + s * 7, 'cell', F.cell, F.rec.k); // where he is, should he stay there
      for (const [goal, name] of goals) for (const back of [false, true]) {
        if (goal < 0) {
          if (!back) r.shut.push(`${1000 + s * 7}:${F.cell} ${F.rec.k} ${name}`), ENV.WHY && between(V, S, gate, V.near(...(p => [p.x, p.z, p.y])(F.places.find(p => p.r && name.startsWith(p.tpl)))), name + ' in ' + F.rec.k + ' ' + F.cell);
          continue;
        }
        let f = back ? home : field(V, goal, S), end = back ? gate : goal, held = 0;
        if (f.cost[back ? goal : gate] > 1e8) {
          // the way there is a drop, or something is in the way
          if (name !== 'somewhere' && !back) r.shut.push(`${1000 + s * 7}:${F.cell} ${F.rec.k} ${name}`), ENV.WHY && between(V, S, gate, goal, name + ' in ' + F.rec.k + ' ' + F.cell);
          continue;
        }
        let n = back ? goal : gate, [x, z, y] = V.spot(n), bad = null, down = false, at = back ? goal : gate, best = 1e9, since = 0, gx = 1e9, gz = 0, tx = x, tz = z;
        for (let k = 0; k < 9000; k++) {
          if (hypot(x - gx, z - gz) > 7) {
            for (const q of World.wanted([x, y, z], 14)) if (!World.live.has(q.id)) await World.build(q.id, false), r.late++;
            World.gather([x, y, z]);
            (gx = x), (gz = z);
          }
          // from square to square along the way he has seen; if he gets no nearer he looks round and begins again from where he is
          if (at < 0 || since % 70 === 69) {
            let u = 9;
            at = -1;
            for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) {
              const c = V.cell(x + i * V.q, z + j * V.q), q = c < 0 ? -1 : V.under(c, y + 0.8);
              if (q < 0 || f.cost[q] > 1e8 || abs(V.y[q] - y) > 1.3) continue;
              const [qx, qz] = V.spot(q), e = hypot(qx - x, qz - z) + f.cost[q] * 0.02 + (since > 69 ? R0.rnd(0, 1.2) : 0);
              if (e < u) (u = e), (at = q);
            }
            if (at < 0) {
              bad = 'lost';
              break;
            }
          }
          [tx, tz] = V.spot(at);
          if (hypot(tx - x, tz - z) < (ladder.has(key(at, f.next[at])) ? 0.9 : 0.24)) {
            if (f.cost[at] < best - 0.4) (best = f.cost[at]), (since = 0);
            if (at === end) break;
            const t = f.next[at];
            if (ladder.has(key(at, t))) [x, z, y] = V.spot(t);
            at = t;
            [tx, tz] = V.spot(at);
          }
          down = V.y[at] < y - 0.3;
          if (++since > 150) {
            // too narrow for him after all: he takes it for a wall and looks for another way
            if (at === end && hypot(tx - x, tz - z) < 1) break;
            if (++held > 5) {
              bad = 'lost';
              break;
            }
            if (ENV.WHY) console.log('held', F.rec.k, F.cell, name, 'at', x.toFixed(1), z.toFixed(1), y.toFixed(1), 'to', tx, tz, V.y[at].toFixed(1), 'in', World.at(x, z)?.tpl, 'ahead', told(x, z, y, atan2(tx - x, tz - z)));
            S.shut[at] = 1;
            S.near = null;
            f = field(V, end, S);
            home = back ? f : field(V, gate, S);
            at = -1;
            since = 0;
            best = 1e9;
            continue;
          }
          // now and then a step to the side, as anybody does who is held up
          const a = atan2(tx - x, tz - z) + (since > 40 ? sin(since * 0.09) * 1.5 : 0), x0 = x, z0 = z;
          World.ref = y;
          [x, z] = World.collide(x + sin(a) * 0.13, z + cos(a) * 0.13, 0.42, -1e9, 1e9, y, down); // where it goes down steeply he runs, and no brink holds him
          r.metres += hypot(x - x0, z - z0);
          const h = World.height(x, z, y);
          if (h < y - 2.6) {
            bad = 'fell';
            break;
          }
          if (h < y - 1.2) (at = -1), r.slips++; // off a small step he looks round and goes on
          y = h;
        }
        r.walks++;
        r.held += held;
        if (!bad) continue;
        r[bad].push(`${1000 + s * 7}:${F.cell} ${F.rec.k} ${name}${back ? ' back' : ''} at ${x.toFixed(1)},${z.toFixed(1)},${y.toFixed(1)}`);
        if (ENV.WHY) {
          console.log(bad, F.rec.k, F.cell, name, back ? 'back' : '', 'in', World.at(x, z)?.tpl, 'at', x.toFixed(1), z.toFixed(1), y.toFixed(1), 'to', tx, tz, V.y[at]?.toFixed(1), 'ahead', told(x, z, y, atan2(tx - x, tz - z)));
        }
      }
      for (const i of [...World.live.keys()]) if (!World.nodes[i] || World.nodes[i].form !== F.id) World.unbuild(i, true);
    }
  }
  r.metres = Math.round(r.metres);
}
let walks = 0, bad = 0;
for (const id in out) {
  const r = out[id];
  walks += r.walks;
  bad += r.lost.length + r.fell.length + r.shut.length;
  r.main = [...r.shut, ...r.lost, ...r.fell].filter(s => /MAIN/.test(s)).length;
  for (const k of ['shut', 'lost', 'fell']) r[k] = [r[k].length, ...r[k].slice(0, 8)];
}
const sum = JSON.stringify(out);
if (!ENV.WHY) check(!Object.values(out).some(r => r.main || r.fell[0]), 'on the main road, or somebody fell: ' + sum), check(bad * 200 <= walks, `${bad} of ${walks} walks end somewhere else: ${sum}`);
return out;
