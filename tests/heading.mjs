// node tests/heading.mjs [seed count]
// Check what players can see at a fork and read in the rooms beyond it.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { HOME, load, sizes, envField } from '../tools/genload.mjs';

const count = Number(process.argv[2] || 128);
assert(Number.isSafeInteger(count) && count > 0, 'expected a positive seed count');
const X = load(',Registry'), field = envField(), dice = new X.Chance(17);
X.setSizes(sizes());
const copy = o => JSON.parse(JSON.stringify(o));
const scripts = JSON.parse(fs.readFileSync(HOME + '/src/manifest.json')).scripts;
const src = scripts.filter(s => s.startsWith('story/')).map(s => fs.readFileSync(HOME + '/src/' + s + '.js', 'utf8')).join('\n');
const G = {};
let save;
const story = vm.runInNewContext(src + '\nStory', {
  G, console, Registry: X.Registry, Chance: X.Chance, min: Math.min, max: Math.max, floor: Math.floor, random: () => dice.rnd(),
  Bus: { on() {}, emit() {} },
  Save: { part(id, part) { if (id === 'story') save = part; } },
});

let forks = 0, options = 0, slots = 0, wildcards = 0;
const labels = new Set(), placed = new Set(), built = new Set();
function checkLabel(label) {
  assert(label && label === label.trim() && label.length <= 20 && !label.includes('\n'), label);
}
for (const [tpl, hints] of Object.entries(story.glimpses)) {
  assert(X.Rooms.defs[tpl], tpl);
  hints.forEach(checkLabel);
}
for (const group of Object.values(story.half)) for (const list of Object.values(group)) list.forEach(checkLabel);
checkLabel(story.heading({ id: 0, tpl: 'new.room', region: 'new', kind: 'unknown' }));

function checkReading(id, region) {
  const l = story.L[id];
  assert.equal(l?.on, 'read', id);
  assert(l.where === region || l.where === 'any', region + ' / ' + id);
  assert(story.test(l.needs), id);
  const body = story.reading(l);
  assert(l.title?.trim() && body.trim() && !/<\w+>/.test(body), id);
}
// These clues change after the cut or the reveal at the collar. The player
// can first find them at any stage or reread them later in the book.
for (const [id, flag] of [['shoal.notches', 'collar'], ['parish.pegs', 'collar'], ['kelp.washing', 'cut']]) {
  const l = story.L[id];
  G.region = l.where;
  for (const flags of [{}, { cut: 1 }, { cut: 1, collar: 1 }]) {
    story.fresh();
    Object.assign(story.F, flags);
    checkReading(id, l.where);
    assert.equal(story.reading(l), flags[flag] ? l.then.text : l.text, id);
  }
}
story.fresh();
for (const [region, entries] of Object.entries(story.fixed)) {
  G.region = region;
  for (const [id, x, z, r] of entries) {
    assert([x, z, r].every(Number.isFinite) && r > 0, id);
    checkReading(id, region);
  }
}

// Sample one built tile per sign-bearing template. The 1.9 m interaction
// radius must contain clear ground where this sign is the nearest one.
function checkTile(realm, n, signs, key) {
  const { node, lat, solids } = X.runAll(X.buildNode(realm, n.id));
  assert.deepEqual(node.signs.map(q => q.text), signs.map(q => q.text), key);
  for (const { text, p, yaw } of node.signs) {
    assert([...p, yaw].every(Number.isFinite), key);
    const reachable = lat.h.some((height, i) => {
      if (!Number.isFinite(height) || lat.D[i] > -0.36 || Math.abs(height - p[1]) > 2.6) return false;
      const x = lat.x0 + (i % lat.w) * X.CELL, z = lat.z0 + Math.floor(i / lat.w) * X.CELL;
      const distance = q => Math.hypot(x - q[0], z - q[2]), d = distance(p);
      return d <= 1.9 && node.signs.every(q => q.p === p || distance(q.p) > d) &&
        solids.every(([u, v, r]) => Math.hypot(x - u, z - v) > r + 0.36);
    });
    assert(reachable, key + ' / ' + text);
  }
}

for (const region of ['shoal', 'parish', 'kelp', 'vents']) {
  G.region = region;
  story.fresh();
  const heading = c => {
    const name = story.heading({ id: c.seed, tpl: c.tpl, kind: c.kind, region });
    if (story.glimpses[c.tpl]) assert(story.glimpses[c.tpl].includes(name), c.tpl);
    return name;
  };
  const pool = story.M.read.filter(l => !l.fixed && (l.where === region || l.where === 'any') && story.test(l.needs));
  assert(pool.length, region);
  // Exercise the whole pool even in regions with only one random sign per run.
  const draws = new Set(pool.map((_, i) => story.signAt('draw' + i, '*', region)));
  assert.deepEqual(draws, new Set(pool.map(l => l.id)), region);
  for (const kind of new Set(pool.map(l => l.kind))) {
    const id = story.signAt('kind' + kind, '*' + kind, region);
    assert(draws.has(id) && story.L[id].kind === kind, id);
  }

  for (let seed = 0; seed < count; seed++) {
    story.fresh();
    const realm = new X.Realm(region, seed), reads = [];
    realm.baseField = field;
    while (realm.front()) {
      const [n, door] = realm.front(), heads = realm.offer(n, door, seed % 3);
      if (heads.length > 1) {
        const names = heads.map(heading), key = region + '/' + seed + '/' + n.id;
        const restored = new X.Realm(region, seed, copy(realm.save()));
        assert.deepEqual(names, restored.offer(...restored.front()).map(heading), key);
        assert.equal(names.length, new Set(names).size, key + ' / ' + names);
        for (const name of names) {
          checkLabel(name);
          labels.add(name);
        }
        forks++;
        options += names.length;
      }
      realm.decide(n, door, seed % heads.length, seed % 3);
    }
    // Branch ends may contain clues even if the player never reaches a fork.
    for (const n of realm.nodes) for (const o of n.doors) if (o.to < 0) realm.decide(n, o);
    for (const n of realm.nodes) {
      if (!n.tpl) continue;
      const site = new X.Site(realm, n), { signs, warn } = site.c, key = n.tpl + '/' + seed;
      assert(!warn.some(w => /build failed/.test(w)), key);
      if (signs.length && !built.has(n.tpl)) {
        checkTile(realm, n, signs, key);
        built.add(n.tpl);
      }
      signs.forEach(({ text, x, z, yaw }, i) => {
        assert([x, z, yaw].every(Number.isFinite), key);
        const wx = site.wx(x, z), wz = site.wz(x, z), [x0, z0, x1, z1] = n.box;
        assert(wx >= x0 && wx <= x1 && wz >= z0 && wz <= z1, key + ' / ' + text);
        const slot = region + ':' + n.id + ':' + i;
        const id = story.signAt(slot, text, region);
        checkReading(id, region);
        if (text.startsWith('*')) {
          assert(draws.has(id), key + ' / ' + id);
          wildcards++;
        } else {
          assert.equal(id, text, key);
          placed.add(id);
        }
        story.H[id] = 1;
        reads.push({ slot, text, id });
        slots++;
      });
    }
    save.load(copy(save.save()));
    for (const { slot, text, id } of reads) assert.equal(story.signAt(slot, text, region), id, slot);
  }
}
if (count >= 128) for (const id of ['shoal.past', 'parish.pegs', 'parish.whistle', 'kelp.washing']) assert(placed.has(id), id);
console.log({ count, forks, options, labels: labels.size, slots, wildcards, placed: placed.size, tiles: built.size });
