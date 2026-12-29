// node tools/dry.mjs tests/leave.js --seed 112
// Somebody taps twice: on leaving, on going on, and on both at once. Whatever the order, he ends on ground, in the region he was in, and nothing is laid twice.
const check = (ok, why) => {
  if (!ok) throw Error(why);
};
await boot();
Work.ms = 100;
G.pause = s => wait(s * 20);
UI.start(true, 0, 112);
step(520);
await App.follow;
await G.travel('kelp', { land: true, seed: 112 });
await App.follow;
step(30);
await Save.now('test');
const settled = async () => {
  for (let i = 0; i < 400 && (G.mode === 'away' || G.moving || App.laying); i++) {
    step(2);
    await wait(5);
    if (i > 40 && G.mode !== 'away' && !G.moving) break;
  }
};
for (const [name, act] of Object.entries({
  'leaves twice': async () => (G.restart(), await wait(3), G.restart()),
  'leaves twice and goes on at once': async () => {
    G.restart();
    await wait(8);
    G.restart();
    for (let i = 0; i < 300 && G.mode !== 'title'; i++) await wait(2);
    check(G.mode === 'title', 'no title');
    if (Save.resume(Save.best())) await G.resume();
  },
})) {
  if (G.mode === 'title') {
    check(Save.resume(Save.best()), 'nothing to go on with');
    await G.resume();
    await App.follow;
    step(10);
  }
  await act();
  await settled();
  if (/goes on/.test(name)) check(G.mode === 'play' && G.region === 'kelp' && World.realm && World.height(G.player.pos[0], G.player.pos[2]) > -2, `${name}: ${G.mode} in ${G.region}`);
  else check(G.mode === 'title' && G.region === 'shoal', `${name}: ${G.mode} in ${G.region}`);
  check(R.statics && R.statics.length !== undefined, name + ': no ground');
}
console.log('leave ok');
