// node tools/dry.mjs tests/journey_shoal.js
// Check the authored route, including the old end-of-level save at the bell.
const check = (condition, what) => {
  if (!condition) throw Error(what);
};
// the scene of a keeper's end is skipped as soon as it can be (tests/scenes.js plays them)
const over = async () => {
  for (let i = 0; i < 3000 && Scenes.now; i++) {
    step(1);
    if (Scenes.now && Scenes.now.held) G.skipCine();
  }
  await wait(5);
};
await boot();
Work.ms = 100;
UI.start(true, 0);
step(525);
await App.follow;
G.pause = async () => {};
check(!G.cut && Shoal.stage === 0 && Shoal.hermit.foe && Shoal.ondrel.foe, 'prologue not ready');
check(World.shut(World.nodes[0]) && (World.realm.v === 2 || !World.nodes[1]), 'jaw opened early');
G.put({ p: [0, 0, 52], yaw: 0 });
step(230);
Shoal.hermit.foe.die();
step(60);
await over();
check(Shoal.silent && G.slain.hermit, 'hermit did not open the gate');
G.kindle(Shoal.last);
G.put({ p: [0, 0, 70], yaw: 0 });
step(18);
check(G.useA === 'Part the water', 'no gateway');
G.use();
for (let i = 0; i < 140 && !G.bossF; i++) step(10);
check(G.bossF === Shoal.ondrel.foe, 'no Ondrel');
G.bossF.die();
await over();
step(300);
check(G.mode === 'play' && !G.cut && G.slain.ondrel, 'old ending interrupted play');
G.put({ p: [4, 0, 103], yaw: 0.5 });
step(25);
check(World.nodes[1]?.tpl === 'shoal.past', 'no new road');
check(!World.shut(World.nodes[0]) && !Shoal.jaw.closed, 'jaw still shut');
await Save.now('test');
await G.restart();
check(Save.resume(0), 'no save');
await G.resume();
step(20);
check(G.slain.ondrel && G.home === 'shoal.bell' && G.mode === 'play', 'lost bell');
check(!G.bossF && !Shoal.ondrel.foe && !World.shut(World.nodes[0]), 'Ondrel came back');
const door = World.nodes[0].doors[0];
await World.settle([door.x, 0, door.z], false);
for (let d = 0; d <= door.len; d += 0.25) {
  const x = door.x + d * door.ux, z = door.z + d * door.uz;
  check(World.walk(x, z) < -G.player.r, 'no floor at ' + d);
}
return { prologue: 'ok', home: G.home, road: World.nodes[1].tpl };
