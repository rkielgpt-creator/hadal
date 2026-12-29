// For tests and pictures of scenes: brings the game to where a scene plays. const C = eval(await (await fetch('tests/kit/scene.js')).text())
//   await C.begin()                       a descent has begun, and nothing waits for the clock on the wall
//   await C.room('parish', 'parish.lair')  that room by itself, he at its door
//   const f = await C.foe('ebb')           the creature that lives there, or that one put before him
//   await C.fell(f)                        beaten: hands back once its scene has begun
({
  async begin(seed = 112) {
    UI.start(true, 0, seed);
    step(520);
    G.pause = async () => {};
    if (G.cine) G.cine = null;
    G.cut = false;
    UI.bars(false);
  },
  async room(region, room, seed = 3) {
    if (G.region !== region) await G.travel(region, { quiet: true });
    G.clearFoes();
    const at = await World.jump(room, seed);
    Bus.emit('region', { id: region });
    step(4);
    return at;
  },
  async foe(id, o) {
    for (let i = 0; i < 300; i++) {
      const s = G.spots.find(s => s.id === id && s.foe);
      if (s) return s.foe;
      if (i === 3 && !G.spots.some(s => s.id === id)) {
        const p = G.player.pos, y = G.player.yaw, q = [p[0] + sin(y) * 7, 0, p[2] + cos(y) * 7];
        G.spawnFoe(id, { x: q[0], z: q[2], yaw: y + PI, seed: 1, keeper: true, key: 'test', node: World.node && World.node.id, ...o });
      }
      step(1);
      await new Promise(r => setTimeout(r, 4));
    }
    throw Error('no ' + id);
  },
  async fell(f) {
    G.bossBegin(f);
    G.player.inv = 99;
    step(30);
    G.player.hp = G.player.maxHp;
    f.hp = 1;
    f.die({ p: f.core(), dir: [0, 0, 1], heavy: true });
    for (let i = 0; i < 200 && !Scenes.now; i++) step(1);
    if (!Scenes.now) throw Error('no scene began: ' + [G.mode, G.region, f.dead, f.st, G.player.dead, G.player.hp, JSON.stringify(f.spot && f.spot.o), JSON.stringify(World.nodes.map(n => [n.kind, n.flags]))].join(' '));
  },
})
