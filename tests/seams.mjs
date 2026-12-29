// node tests/seams.mjs [seeds=100] [regions=shoal,parish,kelp]
// A later side exit can carve into the road that feeds its own room.
// Check ownership before any future neighbour can hide a hole in that road.
import assert from 'node:assert/strict';
import { load } from '../tools/genload.mjs';

const { Realm, hullD, lockAt } = load();
const [seeds = '100', regions = 'shoal,parish,kelp'] = process.argv.slice(2);
const totals = { realms: 0, forks: 0, roads: 0, points: 0 };
assert(Number.isInteger(+seeds) && +seeds > 0, 'expected a positive number of seeds');

function checkGround(M, c, x, z) {
  // Land.at consumes the unfixed fraction in node order. The renderer
  // cannot give a square a mesh if any of its samples is still unclaimed.
  let remaining = 1;
  for (let i = 0; i <= c.id && remaining > 1e-9; i++) {
    const n = M.nodes[i];
    remaining *= 1 - lockAt(n, hullD(n.hull, x, z), x, z);
  }
  if (remaining > 1e-9) assert.fail(
    M.id + ' seed ' + M.seed + ' room ' + c.id + ' (' + c.tpl + ') has no floor owner at ' + [x, z],
  );
  totals.points++;
}

for (let seed = 0; seed < +seeds; seed++) for (const id of regions.split(',')) {
  const M = new Realm(id, seed);
  totals.realms++;
  while (M.front()) {
    const [n, o] = M.front();
    if (o.fork) {
      // The approach must exist even with no choice made yet.
      for (const d of [0, 1, 2, 3, 4, 5]) checkGround(M, n, o.ax - d * o.ux, o.az - d * o.uz);
      if (M.offer(n, o).length > 1) totals.forks++;
    }
    assert(M.decide(n, o, seed % 3));
  }
  // Include return loops and dead ends, following any newly opened spur.
  for (const n of M.nodes) for (const o of n.doors) if (o.to < 0) assert(M.decide(n, o));
  for (const c of M.nodes) if (c.way) {
    totals.roads++;
    for (const [x, z] of Realm.line(c)) checkGround(M, c, x, z);
  }
}
assert(totals.roads > 0 && totals.forks > 0, 'no roads or choices tested');
console.log(JSON.stringify(totals));
