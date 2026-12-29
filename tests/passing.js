// node tools/dry.mjs tests/passing.js --seed 112
// Every great one dies its own death: before it has struck a blow, and at each setting for blood.
await boot();
UI.start(true, 0, 112);
step(525);
const must = (x, m) => { if (!x) throw Error(m); };
const LAST = { abbess: 'all', hermit: 'split', ebb: 'fall', sisters: 'light' };
const report = {};
for (const level of ['full', 'none']) {
  Wounds.setLevel(level);
  for (const id in LAST) {
    G.clearFoes();
    const s = G.spawnFoe(id, { x: 0, z: 31.5, yaw: PI });
    await s.ready;
    const f = s.foe;
    G.put({ p: [0, 0, 26], yaw: 0 });
    G.player.hp = 1e6;
    for (let i = 0; i < 300 && !(f.hides && f.hides.length); i++) { step(1); await wait(2); }
    if (id === 'abbess') { f.intro(); for (let i = 0; i < 1500 && f.state === 'intro'; i++) step(1); } // nothing reaches her before she comes down
    must(Passing.name(f) === id, id + ' goes by another name');
    f.hp = 0;
    f.die({ p: f.core(), dir: [0, 0, 1], swing: [1, 0, 0] });
    step(210);
    must(!f.gone && G.foes.includes(f), id + ' left before it had died');
    must(f.passed && (f.passed[LAST[id]] || id === 'abbess'), `${id} did not finish (${Object.keys(f.passed || {})})`);
    for (let i = 0; i < 900 && !f.gone; i++) step(1);
    must(f.gone, id + ' never goes');
    must(f.passed[LAST[id]], id + ' did not finish');
    must(!Fire.l.some(a => a.f === f && f.disv > 0.9 && a.q.on > 0.6), id + ' burns with nothing to burn');
    report[`${id} ${level}`] = +f.passT.toFixed(1);
  }
}
// everything else goes by what is in it and what killed it
Wounds.setLevel('full');
const die = async (id, how, inside) => {
  G.clearFoes();
  const s = G.spawnFoe(id, { x: 0, z: 31.5, yaw: PI });
  await s.ready;
  const f = s.foe;
  G.put({ p: [0, 0, 26], yaw: 0 });
  G.player.hp = 1e6;
  for (let i = 0; i < 300 && !(f.hides && f.hides.length); i++) { step(1); await wait(2); }
  f.dormant = false;
  if (inside) f.wounds = { inside, blood: 'brine' };
  f.hp = 0;
  if (how === 'burnt') { f.burn = 1; Wounds.burn(f, f.core(), 0.3, 1); f.die(); }
  else f.die({ p: f.core(), dir: [0, 0, 1], swing: [1, 0, 0], heavy: how === 'hewn', by: G.player });
  const own = (Wounds.defs[id] || {}).inside, cold = ['stone', 'light', 'slag'].includes(inside || (own && own.is) || own);
  let edge = 0;
  for (let i = 0; i < 900 && !f.gone; i++) {
    step(1);
    const a = (f.acts || [f.act]).find(a => a && a.dis);
    if (a) edge = max(edge, a.dis[2]);
    for (const h of f.hides || []) must(h.ember === undefined || Number.isFinite(h.ember), id + ' ember');
  }
  must(f.gone, `${id} ${how} never goes`);
  must(f.end === how, `${id} was ${how}, and died ${f.end}`);
  must(Object.keys(f.passed).length, `${id} ${how} has nothing of its own`);
  if (how === 'burnt' && !cold) must(edge === 1, id + ' burns without embers');
  report[`${inside || id} ${how}`] = +f.passT.toFixed(1);
};
for (const id of ['chorister', 'gleaner', 'mourner', 'hollow', 'hound', 'widow', 'penitent', 'fencer', 'caulker', 'buoyman', 'topman', 'chapel', 'wether']) for (const how of ['burnt', 'hewn', 'spent']) await die(id, how);
for (const inside in INSIDE) must(Passing.stuff[inside] || ['blubber', 'jelly', 'marrow'].includes(inside), 'nobody said how ' + inside + ' dies');
for (const inside of ['wood', 'stone', 'light', 'wax', 'silt', 'rope']) for (const how of ['hewn', 'burnt']) await die('chorister', how, inside);
return report;
