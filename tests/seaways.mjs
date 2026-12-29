// node tests/seaways.mjs [number of seeds=24] [published version=v/d670486359]
// Add --compare to compare route variety with 0.3 on 900 matched walks.
// Use the published 0.3 generator itself to save undecided forks and their
// terrain. Then let the current generator explore the same partly known world.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { isDeepStrictEqual } from 'node:util';
import { load, HOME, sizes, envField } from '../tools/genload.mjs';
const [count = '24', source = 'v/d670486359'] = process.argv.slice(2).filter(arg => arg !== '--compare');
assert(Number.isInteger(+count) && +count > 0);
const copy = data => JSON.parse(JSON.stringify(data));
function published() {
  const read = p => fs.readFileSync(path.join(HOME, source, p), 'utf8');
  const index = read('index.html');
  assert.equal(JSON.parse(index.match(/id="hadal-version">([^<]+)/)[1]).version, '0.3');
  const scripts = [...index.matchAll(/<script defer src="js\/(.*?)\.js"/g)].map(m => m[1])
    .filter(s => /^(core\/(math|registry)|gen\/|regions\/|rooms\/)/.test(s) && s !== 'gen/host');
  const code = scripts.map(s => read('js/' + s + '.js')).join('\n');
  return vm.runInThisContext('(function(self,window){' + code +
    '\nreturn {Realm,buildNode,runAll,setSizes(x){MESH_BOX=x;KIT.cache={}}};})', { filename: 'published-0.3.js' })({}, {});
}

const old = published(), X = load(), boxes = sizes(), field = envField();
for (const G of [old, X]) G.setSizes(boxes);
const total = { migratedForks: 0, keptMeshes: 0, regions: 0, bypasses: 0, sideEntries: 0, repeated: 0, newSites: 0 };
const build = (G, M, n) => {
  M.baseField = field;
  const result = G.runAll(G.buildNode(M, n.id));
  assert(!result.warn.some(t => /cannot be reached|no mesh|build failed/.test(t)), M.id + ' ' + M.seed + ' ' + n.tpl + ' ' + result.warn);
  return result;
};
function compareTile(A, B, i) {
  const a = build(old, A, A.nodes[i]), b = build(X, B, B.nodes[i]);
  // A creature invented since 0.3 may live in an old room, but its ground, walls and everything found there may not move.
  // Nor does it matter what can be heard in it now (src/gen/heard.js). The arrays are huge: say what differs, never print them.
  const [{ foes: was, ...before }, { foes: now, heard, ...after }] = [a.node, b.node], at = [A.id, A.seed, A.nodes[i].tpl, i].join(' ');
  // How far away a thing is drawn in full (lod) belongs to its model. It moves nothing.
  const lie = list => list.map(({ lod, ...x }) => x);
  assert(isDeepStrictEqual(lie(b.inst), lie(a.inst)), 'inst changed in ' + at);
  for (const key of ['terr', 'grids', 'outline']) assert(isDeepStrictEqual(b[key], a[key]), key + ' changed in ' + at);
  // Nor what a blade is told that it hit (MADE in src/gen/heard.js), which stands after its place and its width.
  assert(isDeepStrictEqual(b.solids.map((q, i) => q.slice(0, a.solids[i]?.length)), a.solids), 'solids changed in ' + at);
  assert(isDeepStrictEqual(after, before), 'node changed in ' + at);
  assert.equal(now.length > 0, was.length > 0, 'emptied or filled: ' + at);
  // Whoever was placed by hand is still there.
  const placed = foes => foes.filter(f => !f.o.drawn);
  assert.deepEqual(placed(now), placed(was), 'a placed creature changed in ' + at);
  total.keptMeshes++;
}

function migrate(id, seed, checkMesh) {
  const M = new old.Realm(id, seed);
  while (M.front()) {
    const [n, o] = M.front(), heads = M.offer(n, o, 2);
    if (heads.length < 2) {
      M.decide(n, o);
      continue;
    }
    // Keep a simultaneous side-road preview live if possible.
    const side = n.doors.find(q => q !== o && q.to < 0);
    if (side) M.offer(n, side, 1);
    const disk = copy(M.save()), restored = new X.Realm(id, 0, copy(disk));
    assert.deepEqual(copy(restored.save()), disk);
    assert.deepEqual(copy(restored.offer(...restored.front(), 0).map(X.Realm.record)), copy(heads.map(old.Realm.record)));
    const k = seed % heads.length;
    M.decide(n, o, k, 0);
    restored.decide(...restored.front(), k, 0);
    assert.deepEqual(copy(restored.save()), copy(M.save()));
    const known = restored.nodes.length;
    while (restored.front()) assert(restored.decide(...restored.front(), k, 1));
    for (let i = 0; i < known; i++) {
      const a = M.nodes[i], b = restored.nodes[i];
      assert.deepEqual(a.hull.quick, b.hull.quick);
      assert.deepEqual(a.doors.map(d => [d.ex, d.ez]), b.doors.map(d => [d.ex, d.ez]));
    }
    if (checkMesh) {
      compareTile(M, restored, n.id);
      compareTile(M, restored, known - 1);
    }
    total.migratedForks++;
    return true;
  }
  return false;
}

const newRooms = ['shoal.sounding', 'shoal.scales', 'parish.tideclock', 'parish.customs', 'kelp.nursery', 'kelp.salt',
  'shoal.shell', 'shoal.orrery', 'shoal.bell', 'parish.organ', 'parish.yard', 'parish.font', 'kelp.bloom', 'kelp.loom', 'kelp.upstairs'];
const visited = new Set();
function walk(id, seed, sideFirst) {
  const M = new X.Realm(id, seed), used = new Set();
  for (;;) {
    const f = M.front();
    let next = f;
    if (sideFirst || !f) {
      for (const n of M.nodes) for (const o of n.doors) if (o.to < 0 && (!f || o !== f[1])) next = [n, o];
    }
    if (!next) break;
    const [n, o] = next;
    const c = M.decide(n, o, seed % 3, seed % 2);
    assert(c && M.nodes.length <= M.slots.length * 5 + 2);
    if (c.join) {
      const other = M.nodes[c.join[0]];
      if (other.from !== n.id && other.id !== n.from) total.bypasses++;
      if (other.slot < 0 || n.slot < 0) total.sideEntries++;
    }
    if (c.r && c.tpl && c.kind !== 'end') {
      if (used.has(c.tpl)) total.repeated++;
      used.add(c.tpl);
    }
    if (!newRooms.includes(c.tpl)) continue;
    const key = c.tpl + (c.slot < 0 ? '-side' : '-main');
    if (visited.has(key)) continue;
    const r = build(X, M, c);
    assert(r.node.signs.some(q => q.text === c.tpl));
    for (const q of [...r.node.signs, ...r.node.items, ...r.node.beacons]) {
      const [x, y, z] = q.p;
      assert(Number.isFinite(x + y + z));
      assert(r.solids.every(([a, b, radius]) => Math.hypot(a - x, b - z) > radius + 0.32),
        'blocked interaction in ' + c.tpl + ' seed ' + seed);
    }
    assert(r.lat.site.c.floors.length);
    assert(r.inst.every(g => g.data.every(Number.isFinite)));
    if (c.kind === 'treasure') assert(r.node.items.some(q => q.id === '*'));
    if (c.rest) assert.equal(r.node.beacons.length, 1);
    const again = new X.Realm(id, 0, copy(M.save())), b = build(X, again, again.nodes[c.id]);
    for (const k of ['terr', 'inst', 'solids', 'node']) assert.deepEqual(b[k], r[k]);
    visited.add(key);
    total.newSites++;
  }
  assert.equal(M.nodes.filter(n => n.slot >= 0).length, M.slots.length);
  total.regions++;
}
for (const id of ['shoal', 'parish', 'kelp']) {
  let checked = false;
  for (let i = 0; i < +count; i++) {
    if (migrate(id, i, true)) checked = true;
    walk(id, i, false);
    walk(id, i, true);
  }
  if (+count >= 24) assert(checked, 'no 0.3 forks restored in ' + id);
}
if (+count >= 24) {
  for (const id of newRooms) assert([...visited].some(k => k.startsWith(id + '-')), id + ' absent from generated worlds');
  assert(total.bypasses > total.regions * 0.55 && total.sideEntries > total.regions * 0.3, 'missing returns through distinct rooms');
  assert(total.repeated < total.regions, 'too many repeated room templates');
}
console.log('Seaways passed', total);

// Compare matching seeds and exploration policies. Count a loop only if its
// two mouths belong to distinct rooms without a direct parent-child link.
function variety(G) {
  const results = { regions: 0, bypasses: 0, repeated: 0 };
  for (const id of ['shoal', 'parish', 'kelp']) for (let seed = 1; seed <= 100; seed++) {
    for (const order of ['forward', 'side', 'random']) {
      const M = new G.Realm(id, seed), dice = new X.Chance(X.gmix(seed, 132)), used = new Set();
      for (;;) {
        const f = M.front(), open = [];
        for (const n of M.nodes) for (const o of n.doors) if (o.to < 0) open.push([n, o]);
        if (!open.length) break;
        const [n, o] = order === 'forward' ? f || dice.pick(open)
          : order === 'side' ? open.filter(p => !f || p[1] !== f[1]).pop() || open[0] : dice.pick(open);
        const hurt = dice.int(0, 2), options = M.offer(n, o, hurt);
        const k = order === 'forward' ? 0 : order === 'side' ? options.length - 1 : dice.int(0, options.length - 1);
        const c = M.decide(n, o, k, hurt);
        assert(c && M.nodes.length <= 5 * M.slots.length + 2);
        if (c.join) {
          const m = M.nodes[c.join[0]];
          if (m.id !== n.from && m.from !== n.id) results.bypasses++;
        }
        if (c.tpl && c.kind !== 'end') {
          if (used.has(c.tpl)) results.repeated++;
          used.add(c.tpl);
        }
      }
      results.regions++;
    }
  }
  return results;
}
if (process.argv.includes('--compare')) {
  const before = variety(old), after = variety(X);
  console.log('Matched route comparison', { before, after });
  assert(after.bypasses > before.bypasses * 2);
  assert(after.repeated < before.repeated * 0.5);
}
