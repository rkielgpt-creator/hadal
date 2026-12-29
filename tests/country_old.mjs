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
    // what was decided keeps the region's own landscape; the rest may be given one when it is read (climes.js). Nothing else of it changes, and from then on it stays
    const plain = v => JSON.parse(JSON.stringify(v)), again = plain(M.save()), bare = s => ({ ...s, lay: { ...s.lay, climed: undefined, holds: undefined, cells: s.lay.cells.map(c => ({ ...c, clime: undefined, sight: undefined })) } });
    if (!save.lay.climed) for (const f of save.forms) assert(!again.lay.cells[f.c].clime, `${what}: cell ${f.c} has another landscape now`);
    if (!save.lay.holds) for (const h of again.lay.holds) for (const c of [h.c, h.b]) assert(!save.forms.some(f => f.c === c), `${what}: a way into a hold where he has been already`);
    assert.deepEqual(plain(bare(again)), plain(bare(save)), what + ': saved again it is another');
    assert.deepEqual(plain(new G.Country(id, 0, plain(again)).save()), again, what + ': and once more it is another again');
    G.runAll(G.buildNode(M, Math.min(9, M.nodes.length - 1)));
    // whatever of it was still dark is laid out by the rules of today, and nothing that was there moves
    for (const c of M.lay.cells) if (!c.deep) M.light(c.n);
    places.forEach((p, i) => assert.deepEqual([M.nodes[i].tpl, Math.round(M.nodes[i].x * 10) / 10, Math.round(M.nodes[i].z * 10) / 10, M.nodes[i].y, M.nodes[i].kind], p, `${what}: place ${i} once all of it is lit`));
    n++;
  }
console.log(n + ' old descents go on');
