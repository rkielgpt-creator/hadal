// node tests/planner.mjs [seeds=36] [timed rounds=3] [release=v/5c41b48487]
// No assets, renderer, or simulated clock. Compare every fork and final graph
// with the published generator. Time fresh region growth separately from checks.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { load, HOME } from '../tools/genload.mjs';

const [N = '36', rounds = '3', release = 'v/5c41b48487'] = process.argv.slice(2);
assert(Number.isInteger(+N) && +N > 0 && Number.isInteger(+rounds) && +rounds >= 0);
const read = file => fs.readFileSync(path.join(HOME, release, file), 'utf8');
const index = read('index.html');
assert.equal(JSON.parse(index.match(/id="hadal-version">([^<]+)/)[1]).version, '0.4');
const files = [...index.matchAll(/<script defer src="js\/(.*?)\.js"/g)].map(m => m[1])
  .filter(s => /^(core\/(math|registry)|gen\/|regions\/|rooms\/)/.test(s) && s !== 'gen/host');
const code = files.map(s => read('js/' + s + '.js')).join('\n');
const { Realm: old, Rooms: then } = vm.runInThisContext('(function(self,window){' + code + '\nreturn {Realm,Rooms};})', { filename: 'published-0.4.js' })({}, {});
const { Realm, Rooms, Chance, gmix } = load();
// The planner is compared, not what it plans with: rooms and ways added since 0.4 sit this one out
for (const id in Rooms.defs) if (!then.defs[id]) delete Rooms.defs[id];
const maps = [];
for (let i = 0; i < +N; i++) for (const id of ['shoal', 'parish', 'kelp']) for (const order of ['forward', 'side', 'random']) {
  maps.push({ id, seed: [0, 0xffffffff, 168, 186, 303, 416][i] ?? gmix(i, 87), order });
}
const copy = data => JSON.parse(JSON.stringify(data));
// 0.5 marks new records for extra scenery. This is the sole allowed format change.
const layout = data => JSON.parse(JSON.stringify(data, (key, value) => key === 'detail' ? undefined : value));
function next(M, order, dice) {
  const f = M.front();
  if (order === 'forward' && f) return f;
  const open = [];
  for (const n of M.nodes) for (const o of n.doors) if (o.to < 0) open.push([n, o]);
  if (order === 'side') return open.filter(p => !f || p[1] !== f[1]).pop() || open[0];
  return open.length && dice.pick(open);
}
function pick(order, heads, dice) {
  return order === 'forward' ? 0 : order === 'side' ? heads.length - 1 : dice.int(0, heads.length - 1);
}

// Probe both sides of the lock, the fully open throat and the spires that
// sit beyond the hull's bounds. Use individual queries so a blocked point
// elsewhere in a sample group cannot mask a dropped collision.
function checkMargins(A, B, label) {
  let queries = 0;
  const same = (x, z, ...kin) => {
    const p = [[x, z]];
    assert.equal(B.free(p, ...kin), A.free(p, ...kin), label + ' at ' + [x, z]);
    queries++;
  };
  for (const n of A.nodes) {
    for (const o of n.doors) {
      for (const d of [-4, 0, 2.5, 5, 12, 16, 18]) for (const h of [-15, -11, 0, 11, 18, 26]) {
        const x = o.ex + d * o.ux + h * o.uz, z = o.ez + d * o.uz - h * o.ux;
        same(x, z);
        same(x, z, n.id);
      }
    }
    for (const [x, z, scale] of n.far || []) {
      for (const eps of [-1e-8, 0, 1e-8]) {
        const r = 7 + 4 * scale + eps;
        same(x - r, z);
        same(x, z + r);
      }
    }
  }
  return queries;
}

const checked = { regions: 0, decisions: 0, proposals: 0, restoredForks: 0, returns: 0, margins: 0 };
for (const { id, seed, order } of maps) {
  const A = new old(id, seed), B = new Realm(id, seed), dice = new Chance(gmix(seed, 132));
  const label = [id, seed, order].join(' ');
  let saved = false;
  assert.deepEqual(layout(B.save()), copy(A.save()), label);
  assert.equal(B.nodes[0].detail, B.nodes[0].kind === 'base' ? undefined : 1);
  assert.deepEqual(copy(Realm.record(B.route())), copy(old.record(A.route())), 'fallback ' + label);
  for (;;) {
    const road = next(A, order, dice);
    if (!road) break;
    const [n, o] = road, fd = n.doors.indexOf(o), m = B.nodes[n.id], door = m.doors[fd];
    const hurt = dice.int(0, 2), a = A.offer(n, o, hurt), b = B.offer(m, door, hurt);
    assert.deepEqual(layout(b.map(Realm.record)), copy(a.map(old.record)), label);
    assert(b.every(q => q.detail === 1));
    const k = pick(order, a, dice);
    const resume = !saved && a.length > 1;
    let restored;
    if (resume) {
      const disk = copy(A.save());
      restored = new Realm(id, 0, copy(disk));
      assert.deepEqual(copy(restored.save()), disk, label);
      const same = new Realm(id, 0, copy(B.save()));
      assert.deepEqual(copy(same.save()), copy(B.save()), label);
    }
    const c = A.decide(n, o, k, hurt), twin = B.decide(m, door, k, hurt);
    assert.equal(c.id, twin.id);
    assert.deepEqual(c.hull.quick, twin.hull.quick);
    assert.deepEqual(c.box, twin.box);
    if (c.way) assert.deepEqual(old.line(c), Realm.line(twin));
    if (resume) {
      const r = restored.nodes[n.id], chosen = restored.decide(r, r.doors[fd], k, 0);
      assert.equal(chosen.detail, undefined, 'restored proposal must keep its original scenery');
      assert.deepEqual(copy(restored.save()), copy(A.save()), label);
      if (restored.front()) assert.equal(restored.decide(...restored.front()).detail, 1);
      saved = true;
      checked.restoredForks++;
    }
    if (c.join) checked.returns++;
    checked.decisions++;
    checked.proposals += a.length;
  }
  assert.deepEqual(layout(B.save()), copy(A.save()), label);
  if (checked.regions < 27) checked.margins += checkMargins(A, B, label);
  checked.regions++;
}
console.log('Identical seeded layouts and previews', checked);

function time(G) {
  let elapsed = 0;
  const dt = [];
  for (const { id, seed, order } of maps) {
    const M = new G(id, seed), dice = new Chance(gmix(seed, 132));
    for (;;) {
      const road = next(M, order, dice);
      if (!road) break;
      const [n, o] = road, hurt = dice.int(0, 2);
      const t = performance.now();
      const heads = M.offer(n, o, hurt);
      M.decide(n, o, pick(order, heads, dice), hurt);
      const delta = performance.now() - t;
      dt.push(delta);
      elapsed += delta;
    }
  }
  assert.equal(dt.length, checked.decisions);
  return { elapsed, dt };
}
if (+rounds) {
  // Alternate ordering to reduce load and JIT bias. Report timings, never
  // fail tests on a wall-clock threshold in a shared environment.
  const samples = new Map([[old, []], [Realm, []]]);
  for (let r = 0; r < +rounds; r++) for (const G of r % 2 ? [Realm, old] : [old, Realm]) samples.get(G).push(time(G));
  for (const [G, runs] of samples) {
    const dt = runs.flatMap(v => v.dt).sort((a, b) => a - b);
    const us = p => +(1000 * dt[Math.floor(p * (dt.length - 1))]).toFixed(1);
    const mean = runs.reduce((s, v) => s + v.elapsed, 0) / runs.length;
    console.log(G === old ? 'Published' : 'Current', {
      trialsMs: runs.map(v => Math.round(v.elapsed)), meanMs: +mean.toFixed(1), medianUs: us(0.5), p95Us: us(0.95), p99Us: us(0.99),
    });
  }
}
