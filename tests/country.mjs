// node tests/country.mjs [seeds=20] [first=1] [region=shoal,parish,kelp,vents] [build=2]
// The land of whole countries, form by form: that the main road is walked without a fall, that whatever one can drop into can be left again, that floors
// keep their distance, that the same record gives the same country, and how different two countries are. build: of so many seeds every place is also built.
import assert from 'node:assert/strict';
import { load, sizes, envField } from '../tools/genload.mjs';
const [N = 20, from = 1, regions = 'shoal,parish,kelp,vents', build = 2] = process.argv.slice(2), G = load(',Country,Lay,Forms,Survey,polyD');
G.setSizes(sizes());
const { Country, Survey, Rooms, Lay, buildNode, runAll, polyD } = G, plain = v => JSON.parse(JSON.stringify(v));
const out = {}, bad = [];
const field = envField(), whole = (id, s) => { const M = new Country(id, s); if (M.def.base) M.baseField = field; for (const c of M.lay.cells) if (!c.deep) M.light(c.n); return M; };
for (const id of regions.split(',')) {
  const r = (out[id] = { countries: 0, forms: 0, places: 0, cut: 0, traps: 0, brave: 0, steep: 0, low: 0, near: 0, over: 0, land: 0, span: 0, kinds: {}, rooms: 0, spots: 0, repeats: 0, ways: 0, alike: 0, ms: 0, built: 0, things: 0, tris: 0, warn: {} });
  const seen = [];
  for (let s = +from; s < +from + +N; s++) {
    const t0 = performance.now(), M = whole(id, s);
    r.countries++;
    r.ms += (performance.now() - t0) / M.forms.length;
    const fail = (F, what) => bad.length < 40 && bad.push(`${id} ${s} cell ${F.cell} ${F.rec.k}: ${what}`);
    let lo = 1e9, hi = -1e9, last = null;
    for (const F of M.forms) {
      r.forms++;
      r.kinds[F.rec.k] = (r.kinds[F.rec.k] || 0) + 1;
      F.mend();
      const V = new Survey(F), J = V.judge();
      if (J.cut.length) (r.cut++, fail(F, 'cut off: ' + J.cut.map(e => e.tpl || 'port').join()));
      if (J.traps.length) (r.traps += J.traps.length, fail(F, 'traps ' + J.traps.map(t => t.length + '@' + V.spot(t[0]).map(v => v.toFixed(0)))));
      // a way into a hold can always be walked to (and left: by the way he came, or on into the next piece of country. What cannot be left at all is a trap, see above)
      for (const p of F.places) if (p.hold !== undefined) { r.doors = (r.doors || 0) + 1; const n = V.of(p); if (!J.foot[n]) fail(F, 'the way into a hold cannot be walked to: ' + p.tpl); }
      for (const p of J.lost) { const n = V.of(p); if (!J.any[n] || !J.home[n]) fail(F, 'cannot be reached at all: ' + p.tpl); else r.brave++; }
      for (const l of F.links) if (l.main) for (const p of l.parts || []) if (p.slope > 0.72) (r.steep++, fail(F, 'main road ' + p.slope.toFixed(2)));
      r.near += J.near * J.land;
      r.over += J.over;
      r.land += J.land;
      r.low += V.tight(J.any);
      for (const p of F.places) if (p.r) (lo = Math.min(lo, p.y)), (hi = Math.max(hi, p.y)), r.places++, (r.ways += p.doors.length);
      // nothing of the same kind next door on the main road
      const c = M.lay.cells[F.cell];
      if (c.road > 0 && c.road < 90) { if (last === F.rec.k) fail(F, 'twice in a row'); last = F.rec.k; }
    }
    r.span += hi - lo;
    const rooms = M.nodes.filter(n => n.tpl && Rooms.defs[n.tpl].kind !== 'spot').map(n => n.tpl);
    r.rooms += rooms.length;
    r.spots += M.nodes.filter(n => n.kind === 'spot').length;
    r.repeats += rooms.length - new Set(rooms).size;
    M.lay.holds.forEach((h, k) => { for (const back of h.b === undefined ? [0] : [0, 1]) { const l = M.nodes.filter(n => n.hold === k && (n.back || 0) === back); if (l.length !== 1) bad.push(`${id} ${s}: hold ${k} has ${l.length} ${back ? 'second doors' : 'mouths'}`); } });
    // every room the story counts on is there, in order
    const main = M.nodes.filter(n => n.slot >= 0).sort((a, b) => a.slot - b.slot);
    assert.deepEqual(main.map(n => n.slot), M.slots.map((_, i) => i), 'slots');
    M.slots.forEach((t, i) => t && assert.equal(main[i].tpl, t));
    // the same record, the same country: kept and read back, and decided in another order
    const kept = plain(M.save()), B = new Country(id, 0, kept); if (B.def.base) B.baseField = field; {}
    assert(JSON.stringify(B.save()) === JSON.stringify(kept), 'a save read back is another country');
    const face = M => JSON.stringify(M.nodes.map(n => [n.tpl, n.x, n.z, n.y, n.r, n.yaw, n.doors, n.box]));
    assert(face(B) === face(M), 'its places have moved');
    // how alike two countries are: the share of 12 m squares, laid over each other from the landing on, whose land has the same height within 1.5 m
    const c0 = M.lay.cells[0], f = new Map();
    for (let i = -20; i <= 20; i++) for (let j = -4; j <= 36; j++) { const x = c0.x + i * 12, z = c0.z + j * 12; let c = null, d = 1e18; for (const q of M.lay.cells) { const e = (q.x - x) ** 2 + (q.z - z) ** 2; if (e < d) (d = e), (c = q); } f.set(i + ':' + j, c.deep ? -9 : M.terra.patch(x - 1, z - 1, x + 1, z + 1, M.form(c.n)).land(x, z)); }
    for (const g of seen.slice(-3)) { let same = 0, n = 0; for (const [k, v] of f) { const w = g.get(k); if (v < -1 && w < -1) continue; n++; if (Math.abs(v - w) < 1.5) same++; } r.alike += same / n / Math.min(3, seen.length); }
    seen.push(f);
    if (s < +from + +build) for (const n of M.nodes) if (n.kind !== 'base') {
      const a = runAll(buildNode(M, n.id));
      r.built++;
      r.things += a.count;
      r.tris += a.terr.k / 3;
      for (const w of a.warn) r.warn[w.replace(/ \S*$/, '')] = (r.warn[w.replace(/ \S*$/, '')] || 0) + 1;
      if (n.id % 9 === 0) { const b = runAll(buildNode(B, n.id)); assert(Buffer.from(a.terr.ab).equals(Buffer.from(b.terr.ab)), 'ground of ' + n.id); assert(JSON.stringify([a.solids, a.node, a.decks && a.decks.plates]) === JSON.stringify([b.solids, b.node, b.decks && b.decks.plates]), 'things of ' + n.id); }
    }
  }
  const k = r.countries, f1 = v => Math.round(v * 100) / 100;
  Object.assign(r, { places: f1(r.places / k), span: f1(r.span / k), near: f1(r.near / r.land), over: f1(r.over / r.land), land: Math.round(r.land / k), rooms: f1(r.rooms / k), spots: f1(r.spots / k), ways: f1(r.ways / k / (r.places / k)), alike: f1(r.alike / Math.max(1, k - 1)), ms: f1(r.ms / k), things: Math.round(r.things / Math.max(1, r.built)), tris: Math.round(r.tris / Math.max(1, r.built)) });
  r.ways = f1(r.ways);
}
console.log(JSON.stringify(out));
if (bad.length) { console.log(bad.join('\n')); process.exitCode = 1; }
