// node tools/dry.mjs tests/relics.js --seed 112
// The sinkers he wears: each of them, one, two and three at a time, taken off and put on again, saved and brought back. They hang at his hip, his lists of joints stay whole, what he
// wears can be heard, and nothing breaks. (An owner's iPhone stood still from the first sinker on, and at every load after it: 0.10.3 to 0.13.1. No test had ever worn one.)
const check = (ok, why) => { if (!ok) throw Error(why); };
window.STRICT = true;
await boot(); Work.ms = 100; UI.start(true, 0, 112); step(510); G.pause = async () => {};
const p = G.player, g = p.rig, ids = Object.keys(Assets.all).filter(k => k.startsWith('rel_')).map(k => k.slice(4));
check(ids.length > 15, 'only ' + ids.length + ' sinkers have a body');
const whole = w => {
  for (const [n, L] of [['P', g.P], ['R', g.R], ['own P', g.mine.P], ['own R', g.mine.R]]) for (let i = 0; i < L.length; i++) check(L[i] && L[i].every(Number.isFinite), `${w}: joint ${i} of ${n} (${L.length}) is ${L[i]}`);
  for (const r of p.body.worn) { const m = r.a.m, hip = g.P[1]; check(hypot(m[12] - hip[0], m[13] - hip[1], m[14] - hip[2]) < 0.6, `${w}: a sinker hangs ${hypot(m[12] - hip[0], m[13] - hip[1], m[14] - hip[2]).toFixed(2)} m from his hip`); }
  const n = 3 * min(12, g.P.length), q = { P: g.P, at: new Float32Array(n), u: new Float32Array(n), fresh: true, k: 3 }; for (let i = 0; i < 3; i++) check(Number.isFinite(Snd.jerks(q, 1 / 60)), w + ': what he wears cannot be heard');
};
Growth.own = ids.slice();
const wear = L => { Growth.worn = L; step(12); check(p.body.worn.length === L.filter(id => id && Assets.all['rel_' + id]).length, 'he wears ' + p.body.worn.length + ' of ' + L); whole(L.join() || 'none'); };
for (let i = 0; i < ids.length; i += 3) wear(ids.slice(i, i + 3));
wear([]); wear([ids[0]]); wear([ids[1], ids[2]]); wear([ids[3], 'no such thing', ids[4]]); wear([ids[5], ids[6], ids[7]]);
p.press('roll'); step(60); whole('rolling'); R.render(p.pos);
check(await Save.now('x'), 'not saved'); await Save.leave(); await G.restart(); check(Save.resume(0), 'no save'); await G.resume(); step(60); R.render(G.player.pos);
check(Growth.worn.join() === [ids[5], ids[6], ids[7]].join() && G.player.body.worn.length === 3, 'after the load he wears ' + Growth.worn); whole('after the load');
return ids.length + ' sinkers, worn, taken off, saved and brought back';
