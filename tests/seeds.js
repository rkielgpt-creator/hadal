// node tools/dry.mjs tests/seeds.js --seed 112
await boot();
G.pause = async () => {};
const select = (i, value) => {
  UI.descents();
  Layer.top.el.querySelectorAll('button.slot')[i].click();
  const field = Layer.top?.el.querySelector('.seedbox input');
  if (!field) return; // a descent that goes on is not asked
  field.value = value;
  Layer.top.el.querySelector('.way').click();
};
const check = (v, t) => { if (!v) throw new Error(t); };
for (const [i,seed] of [0, 4294967295, 314159].entries()) {
  select(i, String(seed));
  step(515);
  check(World.realm.seed === seed && G.mode === 'play', 'wrong seed');
  check(World.nextSeed === undefined, 'new seed leaked to the next slot');
  await Save.now('seed');
  await G.restart();
}
select(0, '1234');
await World.regrowing;
check(World.realm.seed === 0, 'the field changed an existing descent');
return 'Seeded descents and Continue passed';
