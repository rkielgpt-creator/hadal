// node tools/dry.mjs tests/country_walk.js --seed 112        REGION=parish SEEDS=3 limits it
// Walks every road of a country, the main one and the others, with a body's own collision against streamed ground, props and floors, both ways.
// A road is lost if he cannot follow it within a stride and a half, or falls off it.
const check = (ok, what) => {
  if (!ok) throw Error(what);
};
await boot();
Work.ms = 100;
G.pause = async () => {};
UI.start(true, 0, 112);
await World.regrowing;
step(500);
const out = {}, seeds = +(ENV.SEEDS || 2);
for (const id of (ENV.REGION || 'parish,kelp,vents').split(',')) {
  const r = (out[id] = { roads: 0, metres: 0, stuck: [], fell: [] });
  for (let s = 1; s <= seeds; s++) {
    World.leave();
    World.region = id;
    delete World.realms[id];
    await World.grow(Regions.get(id), { seed: 1000 + s * 7 });
    const M = World.realm;
    check(M.v === 2, id + ' is no country');
    for (let c = 0; c < M.lay.cells.length; c++) if (!M.lay.cells[c].deep) M.light(c);
    for (const F of M.forms) {
      F.mend();
      for (const l of F.links) {
        if (!l.pts) continue;
        for (const part of l.parts || [l.pts]) for (const back of [false, true]) {
          if (part.length < 2) continue;
          const P = back ? part.slice().reverse() : part;
          let [x, z, y] = P[0], lost = null, goal = P[0];
          for (let i = 0; i < P.length && !lost; i++) {
            const [tx, tz, ty] = (goal = P[i]);
            for (const n of World.wanted([tx, 0, tz], 14)) if (!World.live.has(n.id)) await World.build(n.id, false);
            World.gather([tx, 0, tz]);
            // straight on; where something stands in the way, round it as anybody would, on the one side and then on the other
            for (let k = 0, slow = 0, turn = 0; k < 150; k++) {
              const dx = tx - x, dz = tz - z, d = hypot(dx, dz);
              if (d < 0.5) break;
              World.ref = y;
              const a = atan2(dx, dz) + turn, u = x, v = z;
              [x, z] = World.collide(x + sin(a) * min(0.14, d), z + cos(a) * min(0.14, d), 0.42, -1e9, 1e9, y, false);
              if (turn) turn *= 0.97, (abs(turn) < 0.4 && (turn = 0));
              else if (hypot(x - u, z - v) < 0.05 && ++slow > 2) (turn = slow % 2 ? 1.5 : -1.5), slow++;
              const h = World.height(x, z, y);
              if (h < y - 1.2) lost = 'fell';
              y = h;
            }
            if (!lost && hypot(tx - x, tz - z) > 1.9) lost = 'stuck';
          }
          r.roads++;
          r.metres += l.len / (l.parts || [0]).length;
          if (lost && ENV.WHY) {
            // what holds him: the solids beside him, the edge, and the lie of the land ahead
            const q = goal, a = atan2(q[0] - x, q[1] - z), n = World.at(x, z);
            console.log(lost, l.main ? 'MAIN' : l.mend ? 'mend' : 'side', F.rec.k, F.cell, 'in', n && n.tpl, 'at', x.toFixed(1), z.toFixed(1), y.toFixed(1), 'road', q.map(v => v.toFixed(1)).join(), 'edge', World.walk(x, z, y).toFixed(2), 'ahead', [-1, 1, 2, 3, 4].map(k => World.land(x + sin(a) * k * 0.4, z + cos(a) * k * 0.4).toFixed(1)).join('/'), 'beside', [-2, -1, 1, 2].map(k => World.land(x + cos(a) * k * 0.4, z - sin(a) * k * 0.4).toFixed(1)).join('/'),
              'by', [...World.blockers(x, z, 1.2)].map(b => (hypot(b[0] - x, b[1] - z) - b[2]).toFixed(2) + ':r' + b[2].toFixed(2) + ':top' + (+b[3]).toFixed(1)).slice(0, 4).join(' '));
          }
          if (lost) r[lost].push(`${1000 + s * 7}:${F.cell} ${F.rec.k} ${l.main ? 'MAIN ' : l.mend ? 'mend ' : ''}${l.kind} ${l.a.tpl || (l.a.port ? 'port' : '-')}>${l.b.tpl || (l.b.port ? 'port' : '-')}${back ? ' back' : ''} at ${x.toFixed(1)},${z.toFixed(1)},${y.toFixed(1)}`);
        }
      }
      for (const id of [...World.live.keys()]) if (!World.nodes[id] || World.nodes[id].form !== F.id) World.unbuild(id, true);
    }
  }
  r.metres = Math.round(r.metres);
}
for (const id in out) for (const k of ['stuck', 'fell']) out[id][k] = [out[id][k].length, ...out[id][k].slice(0, 8)];
const bad = Object.entries(out).filter(([, r]) => [...r.stuck, ...r.fell].some(s => /MAIN/.test(s)));
if (ENV.STRICT) check(!bad.length, 'the main road is broken: ' + JSON.stringify(out));
return out;
