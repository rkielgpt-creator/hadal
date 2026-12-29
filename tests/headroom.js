// node tools/dry.mjs tests/headroom.js --seed 112        SEEDS=12 REGION=kelp limits it, LOOK=1 names every piece that had to be mended
// The main road of whole countries, by the survey: every place of it can be reached on foot from the way in, with air enough above every floor, once each piece is
// mended. (Two stairs of a broken viaduct once ran through each other, and nobody could go on.)
await boot(); Work.ms = 100; UI.start(true, 0, 112); step(500); await World.regrowing;
const seeds = +(ENV.SEEDS || 8), out = {}, bad = [];
for (const id of (ENV.REGION || 'shoal,parish,kelp,vents').split(',')) {
  const n = (out[id] = { pieces: 0, had: 0, cuts: {} });
  for (let s = 0; s < seeds; s++) {
    World.leave(); World.region = id; delete World.realms[id];
    await World.grow(Regions.get(id), { seed: 5000 + s * 31 });
    const M = World.realm, road = M.lay.cells.map((c, i) => [c.road, i]).filter(q => q[0] >= 0).sort((a, b) => a[0] - b[0]).map(q => q[1]);
    for (const c of road) M.light(c);
    for (const c of road) {
      const F = M.form(c), cut = () => new Survey(F).judge().cut.map(e => (e.port ? 'a gate' : e.tpl) + ' ' + [e.x, e.y, e.z].map(v => v.toFixed(0)));
      n.pieces++;
      const was = cut();
      F.mend();
      if (was.length) (n.had++, (n.cuts[F.rec.k] = (n.cuts[F.rec.k] || 0) + 1));
      const is = was.length ? cut() : [];
      if (ENV.LOOK && was.length) console.log(id, 5000 + s * 31, F.rec.k, F.rec.n, 'cut off:', was.join('; '), '| after mending:', is.join('; ') || 'nothing');
      if (is.length) bad.push(`${id} ${5000 + s * 31} ${F.rec.k} “${F.rec.n}”: ${is.join('; ')}`);
    }
  }
}
if (bad.length) throw Error(bad.length + ' pieces cannot be walked through: ' + bad.slice(0, 6).join(' | '));
console.log(JSON.stringify({ headroom: 'ok', out }));
