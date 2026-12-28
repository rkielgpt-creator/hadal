// node tools/dry.mjs tests/country_walk.js --seed 112        REGION=parish SEEDS=3 FIRST=1 limits it, WHY=1 says what held him
// Walks whole countries with a body's own collision against streamed ground, props and floors: from the way in of every great form to each of its places and to a
// few spots anywhere, and back, along the paths the survey (src/gen/survey.js) believes in. So this tests the survey as much as the land. Ladders are taken as climbed.
const check = (ok, what) => {
  if (!ok) throw Error(what);
};
await boot();
Work.ms = 100;
G.pause = async () => {};
UI.start(true, 0, 112);
await World.regrowing;
step(500);
const out = {}, seeds = +(ENV.SEEDS || 2), first = +(ENV.FIRST || 1);
// the easiest way on foot from every floor to one of them: along the middle of level ground rather than under cliffs and beside brinks
const field = (V, from) => {
  const M = V.y.length, cost = new Float64Array(M).fill(1e9), next = new Int32Array(M).fill(-1), H = [], toll = new Float64Array(M); // doubles: a rounded cost can be undercut by itself, without end
  for (let n = 0; n < M; n++) {
    let k = 0;
    for (let e = n * 8; e < n * 8 + 8; e++) if (V.to[e] < 0 || V.fall[e]) k++;
    toll[n] = 1 + k * 0.7 + (n < V.N && V.rim[n] ? 1 : 0);
  }
  // moves that end in a floor, turned round
  const into = new Map(), add = (a, b, d) => into.set(b, (into.get(b) || []).concat([[a, d]]));
  for (let n = 0; n < M; n++) for (let e = 0; e < 8; e++) if (V.to[n * 8 + e] >= 0 && !V.fall[n * 8 + e]) add(n, V.to[n * 8 + e], e & 1 ? 1.414 : 1);
  for (const [a, b] of V.extra || []) add(a, b, 6);
  cost[from] = 0;
  Paths.push(H, [0, from]);
  while (H.length) {
    const [c, n] = Paths.pop(H);
    if (c > cost[n]) continue;
    for (const [m, d] of into.get(n) || []) {
      const k = c + d * toll[m];
      if (k >= cost[m]) continue;
      cost[m] = k;
      next[m] = n;
      Paths.push(H, [k, m]);
    }
  }
  return { cost, next };
};
for (const id of (ENV.REGION || 'parish,kelp,vents').split(',')) {
  const r = (out[id] = { walks: 0, metres: 0, lost: [], fell: [] });
  for (let s = first; s < first + seeds; s++) {
    World.leave();
    World.region = id;
    delete World.realms[id];
    await World.grow(Regions.get(id), { seed: 1000 + s * 7 });
    const M = World.realm;
    check(M.v === 2, id + ' is no country');
    for (let c = 0; c < M.lay.cells.length; c++) if (!M.lay.cells[c].deep) M.light(c);
    for (const F of M.forms) {
      for (const p of F.places) await World.build(p.id, false);
      F.mend();
      const V = new Survey(F), J = V.judge(), gate = V.near(F.gate.x, F.gate.z, F.gate.y), R0 = new Chance(F.rec.s), home = field(V, gate), any = [], ladder = new Set((V.extra || []).map(e => e.join()));
      for (let n = 0; n < V.y.length; n++) if (J.foot[n] && J.home[n] && home.cost[n] < 1e9 && !(n < V.N && (V.S[n] || V.rim[n]))) any.push(n);
      const goals = F.places.filter(p => p.r).map(p => [V.near(p.x, p.z, p.y), p.tpl + (p.main === undefined ? '' : ' MAIN')]).filter(g => g[0] >= 0 && J.foot[g[0]]);
      for (let i = 0; i < 10 && any.length; i++) goals.push([R0.pick(any), 'somewhere']);
      for (const [goal, name] of goals) for (const back of [false, true]) {
        const f = back ? home : field(V, goal), P = [];
        for (let n = back ? goal : gate; n >= 0 && P.length < 900; n = f.next[n]) P.push(n);
        let [x, z, y] = V.spot(P[0]), bad = null, at = 0;
        for (const n of World.wanted([x, y, z], 14)) if (!World.live.has(n.id)) await World.build(n.id, false);
        for (let i = 1; i < P.length && !bad; i++) {
          const [tx, tz, ty] = V.spot(P[i]);
          r.metres += hypot(tx - x, tz - z);
          if (ladder.has(P[i - 1] + ',' + P[i])) {
            [x, z, y] = [tx, tz, ty];
            continue;
          }
          if (i % 6 === 1) {
            for (const n of World.wanted([tx, ty, tz], 14)) if (!World.live.has(n.id)) await World.build(n.id, false);
            World.gather([tx, ty, tz]);
          }
          // straight on; where something stands in the way, round it as anybody would, on the one side and then on the other
          for (let k = 0, slow = 0, turn = 0; k < 90; k++) {
            const dx = tx - x, dz = tz - z, d = hypot(dx, dz);
            if (d < 0.45) break;
            World.ref = y;
            const a = atan2(dx, dz) + turn, u = x, v = z;
            [x, z] = World.collide(x + sin(a) * min(0.14, d), z + cos(a) * min(0.14, d), 0.42, -1e9, 1e9, y, false);
            if (turn) turn *= 0.97, (abs(turn) < 0.4 && (turn = 0));
            else if (hypot(x - u, z - v) < 0.05 && ++slow > 2) (turn = slow % 2 ? 1.5 : -1.5), slow++;
            const h = World.height(x, z, y);
            if (h < y - 1.2) bad = 'fell';
            y = h;
          }
          // a stride aside is no harm as long as he comes on
          at = hypot(tx - x, tz - z) > 1.7 ? at + 1 : 0;
          if (!bad && at > 3) bad = 'lost';
          if (bad && ENV.WHY) {
            const a = atan2(tx - x, tz - z), n = World.at(x, z);
            console.log(bad, F.rec.k, F.cell, name, back ? 'back' : '', 'in', n && n.tpl, 'at', x.toFixed(1), z.toFixed(1), y.toFixed(1), 'to', tx, tz, ty.toFixed(1), 'edge', World.walk(x, z, y).toFixed(2), 'ahead', [-1, 1, 2, 3, 4].map(k => World.height(x + sin(a) * k * 0.4, z + cos(a) * k * 0.4, y + 0.6).toFixed(1)).join('/'), 'beside', [-2, -1, 1, 2].map(k => World.height(x + cos(a) * k * 0.4, z - sin(a) * k * 0.4, y + 0.6).toFixed(1)).join('/'),
              'by', [...World.blockers(x, z, 1.2)].map(b => [hypot(b[0] - x, b[1] - z) - b[2], b[2], +b[3]]).sort((a, b) => a[0] - b[0]).map(b => b.map(v => v.toFixed(1)).join(':')).slice(0, 3).join(' '));
          }
        }
        r.walks++;
        if (bad) r[bad].push(`${1000 + s * 7}:${F.cell} ${F.rec.k} ${name}${back ? ' back' : ''} at ${x.toFixed(1)},${z.toFixed(1)},${y.toFixed(1)}`);
      }
      for (const i of [...World.live.keys()]) if (!World.nodes[i] || World.nodes[i].form !== F.id) World.unbuild(i, true);
    }
  }
  r.metres = Math.round(r.metres);
}
for (const id in out) for (const k of ['lost', 'fell']) out[id][k] = [out[id][k].length, ...out[id][k].slice(0, 8)];
const bad = Object.entries(out).filter(([, r]) => [...r.lost, ...r.fell].some(s => /MAIN/.test(s)));
if (ENV.STRICT) check(!bad.length, 'the main road is broken: ' + JSON.stringify(out));
return out;
