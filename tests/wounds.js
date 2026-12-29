// node tools/dry.mjs tests/wounds.js --seed 112
// Strike, burn and kill what can be killed, through the same calls a fight uses.
await boot();
UI.start(true, 0, 112);
step(525);
const must = (x, m) => { if (!x) throw Error(m); };
const swing = (f, h, side, heavy, dmg, dt = 0.05) => {
  const d = [side, -0.3 * side, 0.15], a = vadd(f.core(), [0, h, -1.5]), tip = p => vadd(p, [0, 0, 1.7]),
    a0 = vmad(a, d, -0.5), a1 = vmad(a, d, 0.5);
  Wounds.swing({ who: G.player, a0, b0: tip(a0), a1, b1: tip(a1), kind: 'cut', power: heavy ? 1.7 : 1, ed: [0, 1, 0], dt, blade: u => vlerp(a, tip(a), u) });
  f.hurt(dmg, 1, { p: vadd(f.core(), [0, h, -0.2]), dir: [0, 0, 1], swing: vnorm(d), by: G.player, heavy });
  Wounds.still(1 / 60);
  Wounds.finish();
};
const report = {};
for (const id of ['chorister', 'hermit', 'hollow', 'mourner', 'ebb', 'abbess']) {
  G.clearFoes();
  const s = G.spawnFoe(id, { x: 0, z: 31.5, yaw: PI });
  await s.ready;
  const f = s.foe;
  G.put({ p: [0, 0, 28], yaw: 0 });
  G.player.hp = 1e6;
  for (let i = 0; i < 300 && !(f.hides && f.hides.length); i++) { step(1); await wait(2); }
  must(f.hides && f.hides.length, id + ' cannot be hurt');
  if (id === 'abbess') { f.intro(); for (let i = 0; i < 1500 && f.state === 'intro'; i++) step(1); } // she has to come down first
  f.dormant = false;
  f.hp = f.maxHp = 9000;
  f.stanceMax = 1e9;
  for (const h of [0.2, 0, -0.2, 0.35]) swing(f, h, h > 0 ? 1 : -1, true, 1);
  // a hit all but stops time. What flies off must not take that for speed
  const bead = Spill.bead;
  let top = 0;
  Spill.bead = function (...a) { top = max(top, hypot(a[4], a[5], a[6])); return bead.apply(this, a); };
  swing(f, 0.1, 1, true, 1, 0.0003);
  Spill.bead = bead;
  must(top < 16, `${id} bleeds at ${top.toFixed(0)} metres a second`);
  const on = f.hides.flatMap(h => h.w.filter(w => w.on));
  must(on.length, `${id} took no wound (${f.state}, ${f.hp})`);
  // sheets, jolts and heat all come to an end
  Wounds.burn(f, f.core(), 0.6, 1);
  step(6);
  for (const h of f.hides) {
    for (let i = 0; i < h.dm.length; i += 97) must(h.dm[i] >= 0, id + ' paint');
    for (const w of h.w) if (w.on) must([w.L, w.W, w.D, w.heat, w.char, ...w.c, ...w.t, ...w.nn].every(Number.isFinite), id + ' wound is not a number');
  }
  f.hp = f.maxHp * 0.3;
  Wounds.batter(f);
  must(f.battered === 2, id + ' does not show what it has been through');
  step(420);
  must(!Spill.sheets.length, 'a sheet never fell');
  must(f.gone || f.hides.every(h => !(h.ember > 0.2)), id + ' never cools');
  if (f.hides) Wounds.mend(f, 1);
  report[id] = { cuts: on.length, blood: f.hides ? f.hides[0].def.blood.is : '', inside: f.hides ? f.hides[0].def.inside.is || f.hides[0].def.inside : '' };
}
must(report.ebb.blood === 'tar' && report.ebb.inside === 'wood', 'Saint Ebb was carved from old keels');
// a stranger is judged by its skin
G.clearFoes();
const s = G.spawnFoe('chorister', { x: 0, z: 31, yaw: PI });
await s.ready;
const g = Wounds.guess(s.foe);
must(INSIDE[g.inside] && SPILLS[g.blood], 'guess');
// nobody bleeds if the player does not want it
Wounds.setLevel('none');
Spill.sheet([0, 1, 30], [0, 0, 1], 'blood', 2);
must(!Spill.sheets.length, 'level none still sprays');
R.render(G.player.pos);
return report;
