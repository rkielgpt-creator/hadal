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
  for (const id in Passing.of) {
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
return report;
