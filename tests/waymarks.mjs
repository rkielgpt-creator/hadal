// node tests/waymarks.mjs [additional seeds...]
// Compare the very same committed terrain with and without the new scenery.
// Profile the extra placement pass and count instanced triangles before LOD.
import assert from 'node:assert/strict';
import { load, sizes, envField } from '../tools/genload.mjs';
const X = load(',Waymarks'), boxes = sizes(), field = envField();
X.setSizes(boxes);
const seeds = new Set([112, 0, 9, ...process.argv.slice(2).map(Number)]);
const copy = o => JSON.parse(JSON.stringify(o));
const tile = (M, i) => X.runAll(X.buildNode(M, i));
const tris = r => r.inst.reduce((k, g) => k + g.n * boxes[g.name].tris, 0);
const details = p => ['waymark', 'crossing', 'bend'].includes(p.src);
const stats = { tiles: 0, addedTris: 0, tris: 0, batches: 0, flames: 0, crossings: 0, bends: 0, reloads: 0 };
const original = X.Waymarks.dress;
let time = 0;
X.Waymarks.dress = function (d) {
  const start = performance.now();
  original.call(this, d);
  time += performance.now() - start;
};

for (const id of ['shoal', 'parish', 'kelp', 'vents']) {
  const visited = new Set(), marked = [0, 0], doors = [0, 0];
  for (const seed of seeds) {
    const M = new X.Realm(id, seed);
    M.baseField = field;
    while (M.front()) M.decide(...M.front());
    for (const n of M.nodes) for (const o of n.doors) if (o.to < 0) M.decide(n, o);
    const disk = copy(M.save());
    const again = new X.Realm(id, 0, copy(disk));
    for (const n of disk.nodes) delete n.detail;
    const legacy = new X.Realm(id, 0, copy(disk));
    legacy.baseField = again.baseField = field;
    assert.deepEqual(copy(legacy.save()), disk);
    for (const n of M.nodes) {
      if (n.kind === 'base') continue;
      const key = [id, seed, n.id, n.tpl].join(' ');
      assert.equal(n.detail, 1, key);
      const r = tile(M, n.id), base = tile(legacy, n.id);
      delete r.node.heard; // the new scenery can be heard as well (src/gen/heard.js)
      delete base.node.heard;
      for (const k of ['terr', 'grids', 'solids', 'posts', 'node', 'outline']) assert.deepEqual(r[k], base[k], key + ' ' + k);
      assert(!r.warn.some(w => /cannot be reached|no mesh|build failed/.test(w)), key + ' ' + r.warn);
      assert(!base.puts.some(details));
      // Original mesh transforms and all light sources used by gameplay stay identical.
      for (const [i, a] of base.puts.entries()) {
        const b = r.puts[i];
        for (const k of ['m', 'wx', 'wz', 'gy', 's', 'lean', 'yaw', 'roll', 'spin']) assert.equal(b[k], a[k], key + ' ' + k);
      }
      const extra = r.puts.slice(base.puts.length);
      assert(extra.every(p => details(p) && p.air && !p.block && p.solid === false && p.k.shadow === false));
      assert(r.inst.every(g => g.data.every(Number.isFinite)));
      assert(r.flames.every(f => f.p.every(Number.isFinite)));
      assert.deepEqual(r.flames.filter(f => f.bowl), base.flames.filter(f => f.bowl), key + ' lamps');
      const count = r.lat.site.c.flames.length - base.lat.site.c.flames.length;
      const wicks = r.flames.slice(r.flames.length - count);
      for (const o of n.doors) {
        const main = o.main ? 1 : 0;
        doors[main]++;
        const found = [];
        for (const f of wicks) {
          const x = f.p[0] - o.x, z = f.p[2] - o.z;
          const t = x * o.ux + z * o.uz, side = x * o.uz - z * o.ux;
          if (t < 1.48 || t > 5.12 || Math.abs(Math.abs(side) - o.w) > 0.8) continue;
          assert.equal(f.cold, 1 - main, key);
          assert(!f.bowl && f.p[1] > 0);
          found.push(side);
        }
        if (!found.length) continue; // No dry, unoccupied shoulder.
        marked[main]++;
        assert.equal(found.length, main + 1, key);
        if (main) assert(found[0] * found[1] < 0, key);
      }
      const sources = new Set(extra.map(p => p.src));
      if (sources.has('crossing')) {
        assert(n.join && extra.some(p => p.m === ({ shoal: 'link', parish: 'par_rose', kelp: 'kel_lamp', vents: 'ven_bells' })[id]));
        stats.crossings++;
      }
      if (sources.has('bend')) {
        assert(!n.join && !r.lat.site.road);
        stats.bends++;
      }
      if ([...sources].some(k => !visited.has(k))) {
        const b = tile(again, n.id);
        for (const k of ['inst', 'flames', 'terr']) assert.deepEqual(b[k], r[k], key + ' restored ' + k);
        stats.reloads++;
        for (const k of sources) visited.add(k);
      }
      stats.tiles++;
      stats.addedTris += tris(r) - tris(base);
      stats.tris += tris(base);
      stats.batches += r.inst.length - base.inst.length;
      stats.flames += r.flames.length - base.flames.length;
    }
  }
  console.log(id, { marked, doors });
  assert.equal(visited.size, 3, id + ' missing ' + [...visited]);
  assert(marked.every((m, k) => m > doors[k] * 0.9), id + ' coverage');
}
console.log(stats, {
  extraTrianglePercent: (100 * stats.addedTris / stats.tris).toFixed(2),
  placementMicrosPerTile: (1000 * time / (stats.tiles + stats.reloads)).toFixed(1),
});
assert(stats.addedTris > 0 && stats.addedTris < stats.tris * 0.02);
assert(stats.batches < stats.tiles * 2 && stats.flames < stats.tiles * 3);
