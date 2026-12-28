// node tests/country_old.mjs
// Descents that were begun with an earlier version (tests/saves_*.json: what World saves, and every place as it was then) go on in the country they began in:
// the same rooms on the same spots at the same height, and what was seen stays seen.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { load, sizes, HOME } from '../tools/genload.mjs';
const G = load(',Country');
G.setSizes(sizes());
let n = 0;
for (const f of fs.readdirSync(HOME + '/tests').filter(f => /^saves_.*\.json$/.test(f)))
  for (const { id, save, places } of JSON.parse(fs.readFileSync(HOME + '/tests/' + f, 'utf8'))) {
    const M = new G.Country(id, 0, JSON.parse(JSON.stringify(save))), now = M.nodes.map(n => [n.tpl, Math.round(n.x * 10) / 10, Math.round(n.z * 10) / 10, n.y, n.kind]), what = `${f} ${id} ${save.seed}`;
    assert.equal(now.length, places.length, what + ': other places');
    places.forEach((p, i) => assert.deepEqual(now[i], p, `${what}: place ${i}`));
    assert.deepEqual(M.nodes.filter(n => n.been).map(n => n.id), save.been.filter(b => b[1] > 1).map(b => b[0]), what + ': where he has been');
    assert.equal(JSON.stringify(M.save()), JSON.stringify(save), what + ': saved again it is another');
    G.runAll(G.buildNode(M, Math.min(9, M.nodes.length - 1)));
    n++;
  }
console.log(n + ' old descents go on');
