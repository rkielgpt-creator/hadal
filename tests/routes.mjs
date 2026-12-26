// node tests/routes.mjs [seeds=50] [regions=shoal,parish,kelp]
// No renderer needed. Exercise the planner as play does: preview a fork,
// wander down a side street, save, resume, and pick an exit in either order.
import assert from 'node:assert/strict';
import { load, sizes, envField } from '../tools/genload.mjs';
const [seeds = '50', regions = 'shoal,parish,kelp'] = process.argv.slice(2);
const X = load(), { Realm, Chance, Rooms, gmix } = X;
X.setSizes(sizes());
const field = envField(), art = new Set(), returns = new Set(), counters = { regions: 0, decisions: 0, forks: 0, loops: 0, bypasses: 0, longest: 0 };
const copy = x => JSON.parse(JSON.stringify(x));

function replay(M) {
  const save = copy(M.save()), restored = new Realm(M.id, 0, save);
  assert.deepEqual(copy(restored.save()), save);
  assert.equal(M.seed, restored.seed);
  for (const n of M.nodes) {
    const twin = restored.nodes[n.id];
    assert.deepEqual([...twin.hull.quick], [...n.hull.quick]);
    assert.deepEqual(twin.doors.map(o => [o.ex, o.ez, o.to]), n.doors.map(o => [o.ex, o.ez, o.to]));
  }
  return restored;
}

// Verify real terrain and placements for every type of street and at least
// one two-ended return. The remaining maps use just the fast graph checks.
function checkArt(M, c) {
  const tpl = c.way && c.way.tpl;
  if (!tpl || (art.has(tpl) && (!c.join || returns.has(M.id)))) return;
  M.baseField = field;
  const r = X.runAll(X.buildNode(M, c.id)), site = r.lat.site;
  assert.equal(site.road.def.id, tpl);
  assert(!r.warn.some(w => /cannot be reached|build failed|no mesh/.test(w)), JSON.stringify(r.warn));
  for (const p of r.puts) assert(Number.isFinite(p.wx + p.wz + p.gy + p.yaw + p.s));
  if (!r.puts.some(p => p.src === tpl)) return; // a very short street may be entirely inside the two gates
  assert(!r.inst.some(group => !group.data.every(Number.isFinite)));
  if (['shoal.vigil', 'parish.causeway', 'kelp.plank'].includes(tpl)) assert(site.road.exposed);
  const twin = replay(M);
  twin.baseField = field;
  const b = X.runAll(X.buildNode(twin, c.id));
  assert.deepEqual(b.inst.map(g => g.data), r.inst.map(g => g.data));
  assert.deepEqual(b.terr.ix, r.terr.ix);
  assert.deepEqual(b.solids, r.solids);
  art.add(tpl);
  if (c.join) returns.add(M.id);
}

function explore(id, seed, how, deep) {
  const M = new Realm(id, seed), dice = new Chance(gmix(seed, 132)), log = [], seen = new Set();
  const label = id + ' ' + seed + ' ' + how;
  const cap = 5 * M.slots.length + 2; // two spurs of depth two per main room
  if (M.nodes[0].kind === 'base') assert.equal(M.nodes[0].doors[0].len, M.def.base.door.len);
  while (true) {
    const f = M.front(), open = [];
    for (const n of M.nodes) for (const o of n.doors) if (o.to < 0) open.push([n, o]);
    if (!open.length) break;
    assert(M.nodes.length < cap, 'unbounded side road in ' + label);
    const [n, o] = how === 'forward' ? f || dice.pick(open)
      : how === 'side' ? open.filter(p => !f || p[1] !== f[1]).pop() || open[0] : dice.pick(open);
    if (deep && f && o !== f[1]) M.offer(...f, 2);
    const k = n.doors.indexOf(o), hurt = dice.int(0, 2), offers = M.offer(n, o, hurt);
    assert(offers.length > 0 && offers.length <= 3, label);
    assert.equal(new Set(offers.map(c => c.tpl)).size, offers.length, label);
    if (offers.length > 1) {
      assert(o.fork, label);
      assert(new Set(offers.map(c => c.kind)).size > 1, label);
      counters.forks++;
    }
    const choice = how === 'forward' ? 0 : how === 'side' ? offers.length - 1 : dice.int(0, offers.length - 1);
    if (deep && (offers.length > 1 || !log.length)) {
      const twin = replay(M), q = twin.nodes[n.id];
      assert.deepEqual(copy(twin.offer(q, q.doors[k], 0).map(Realm.record)), copy(offers.map(Realm.record)), label);
      twin.decide(q, q.doors[k], choice, hurt);
      M.decide(n, o, choice, hurt);
      assert.deepEqual(copy(twin.save()), copy(M.save()), label);
    }
    const c = M.decide(n, o, choice, hurt);
    assert.equal(M.decide(n, o), c, 'double activation in ' + label);
    assert.equal(c, offers[choice], label);
    assert.equal(c.id, o.to);
    assert.equal(c.from, n.id);
    assert(c.box.every(Number.isFinite) && c.hull.quick.every(Number.isFinite), label);
    assert(c.doors.every(d => Number.isFinite(d.ex + d.ez + d.y + d.yaw)), label);
    if (f && f[1] === o) assert.equal(c.slot, n.slot + 1, label);
    if (c.join) {
      const other = M.nodes[c.join[0]];
      assert.equal(other.doors[c.join[1]].to, c.id);
      assert.notEqual(other.id, n.id);
      counters.loops++;
      if (other.from !== n.id && n.from !== other.id) counters.bypasses++;
    }
    if (c.r && c.slot < 0) assert(c.deep <= 2, label);
    if (c.tpl && c.kind !== 'end') assert.notEqual(c.tpl, n.tpl, label);
    if (c.tpl && Rooms.defs[c.tpl].once) assert(!seen.has(c.tpl), label);
    seen.add(c.tpl);
    checkArt(M, c);
    log.push([n.id, k, choice, hurt]);
    counters.decisions++;
  }
  const spine = M.nodes.filter(n => n.slot >= 0);
  assert.equal(spine.length, M.slots.length, label);
  spine.forEach((n, i) => {
    assert.equal(n.slot, i, label);
    if (M.slots[i]) assert.equal(n.tpl, M.slots[i], label);
    if (n.kind === 'lair' && i) assert(spine[i - 1].rest, label);
  });
  assert.equal(spine.at(-1).doors.length, 0, label);
  assert.equal(M.front(), null, label);
  if (deep) {
    replay(M);
    const twin = new Realm(id, seed);
    for (const [i, k, choice, hurt] of log) twin.decide(twin.nodes[i], twin.nodes[i].doors[k], choice, hurt);
    assert.deepEqual(copy(twin.save()), copy(M.save()), label);
  }
  counters.regions++;
  counters.longest = Math.max(counters.longest, M.nodes.length);
}
for (const id of regions.split(',')) {
  for (let s = 0; s < +seeds; s++) {
    const seed = [0, 0xffffffff, 168, 186, 208, 229, 303, 392, 416, 449][s] ?? gmix(s, 333);
    for (const order of ['forward', 'side', 'random']) explore(id, seed, order, s < 5);
  }
  if (+seeds >= 20) {
    for (const d of Rooms.where(d => d.region === id && d.kind === 'way')) assert(art.has(d.id), d.id);
    assert(returns.has(id), 'no two-ended road built in ' + id);
  }
}
if (+seeds >= 20) assert(counters.forks > 0 && counters.bypasses > 0);
console.log('Routes passed', counters, 'streets built and restored', [...art].sort());
