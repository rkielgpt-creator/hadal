// node tools/dry.mjs tests/levels_save.js --seed 112        SHOW=1 prints numbers
// A place with floors above floors is left and found again: saved while he stands on the high bridge, taken up there, streamed away and back,
// and what has been changed on it (a broken rail, a ladder kicked down, the end a lift stands at, a rotten bay that fell) stays as it was
const check = (ok, what) => {
    if (!ok) throw Error(what);
  },
  say = (...a) => ENV.SHOW && console.log(...a);
await boot();
Work.ms = 1000;
window.NO_WORKER = 1;
UI.start(true, 0, 112);
await World.regrowing;
step(30);
await World.jump('test.levels', 5);
step(5);
G.clearFoes();
const p = G.player, I = { mag: 0, yaw: 0, run: false, cx: 0, cy: 0, cxr: 0 };
Input.read = () => ({ ...I });
let n = World.nodes[1];
const W = (x, z, y) => {
    const q = n.world(x, z);
    q[1] = n.y + y;
    return q;
  },
  put = (x, z, y, yaw = 0) => {
    G.mode = 'play';
    G.cut = false;
    G.later.length = 0;
    I.mag = 0;
    p.reset(W(x, z, y), yaw);
    step(30);
  },
  rise = () => p.pos[1] - n.y,
  live = () => World.live.get(n.id),
  // everything of the place that can be asked
  all = () => {
    const D = live().r.decks;
    return JSON.stringify([D.plates.length, D.walls.length, D.plates.map(q => [q.g, q.b, q.lo]), D.walls.map(w => [w.x0, w.z0, w.x1, w.z1, w.y0, w.h, !!w.gone]), Climbs.ladders.map(l => [l.x, l.z, l.y0, l.y1, !!l.open])]);
  },
  away = async () => {
    // to the first shore, until nothing of it is left
    const home = World.nodes[0], q = home.world ? home.world(0, 0) : [home.x, 0, home.z];
    p.reset([n.x, 0, n.z], 0);
    p.pos = [n.x + 400, 0, n.z + 400];
    World.update(1, p.pos);
    World.unbuild(n.id, true);
    step(2);
    check(!World.live.has(n.id) && !World.dk.size && !Climbs.ladders.length && !Climbs.lifts.length, 'something of it stays behind: ' + World.dk.size + ' ' + Climbs.ladders.length);
    check(World.height(n.x, n.z, n.y + 20) < n.y + 1, 'its floors are still walked on');
  },
  back = async (x, z, y) => {
    n = World.nodes[1];
    await World.settle(W(x, z, y), false);
    put(x, z, y);
  };
const fresh = all();
// what he does to it
{
  const D = live().r.decks, w = D.walls.find(w => !w.wall && !w.firm && w.part !== undefined && !w.gone);
  check(w, 'no rail to break');
  World.snap(w, [1, 0, 0]);
  check(w.gone, 'the rail holds');
  const l = Climbs.ladders.find(l => !l.open);
  check(l, 'no ladder is drawn up');
}
await (async () => {
  const l = Climbs.ladders.find(l => !l.open);
  Climbs.kick(l);
  step(120);
  check(l.open, 'the ladder does not come down');
})();
const T = Climbs.lifts[0];
put(-10, 19.2, 0);
{
  const b = G.offers.find(o => o.p && hypot(o.p[0] - T.x, o.p[2] - T.z) < 3);
  check(b, 'nobody offers the lift');
  b.run(p);
  step(900);
  check(abs(rise() - 12) < 0.1, 'the lift does not take him up: ' + rise());
}
const used = all();
check(used !== fresh, 'nothing has changed');
say('flags', JSON.stringify(n.flags));
// away and back
await away();
await back(0, 15.4, 12);
check(abs(rise() - 12) < 0.05 && !p.aloft, 'back on the high bridge: ' + rise());
{
  const A = JSON.parse(used), B = JSON.parse(all());
  A.forEach((a, i) => check(JSON.stringify(a) === JSON.stringify(B[i]), 'it came back otherwise: ' + i + ' ' + (Array.isArray(a) ? a.findIndex((q, k) => JSON.stringify(q) !== JSON.stringify(B[i][k])) + ' ' + JSON.stringify(a.find((q, k) => JSON.stringify(q) !== JSON.stringify(B[i][k]))) + ' ' + JSON.stringify(B[i].find((q, k) => JSON.stringify(q) !== JSON.stringify(a[k]))) : a + ' ' + B[i])));
}
check(abs(Climbs.lifts[0].y - n.y - 12) < 0.1, 'the lift is down again');
// saved up there, and taken up again
p.hp = 61;
// jump() keeps such a place out of the saves: here it is the region he is in
World.realms[World.region] = World.realm;
G.region = World.region;
check(G.still(), 'no saving on a bridge: ' + JSON.stringify([G.mode, G.cut, G.combat, p.state, p.aloft]));
const at = p.pos.slice();
await Save.now('levels');
await G.restart();
check(Save.resume(0), 'no save');
await G.resume();
await App.follow;
step(30);
await Promise.all(World.jobs.values());
n = World.nodes[1];
check(vdist(p.pos, at) < 0.3 && !p.aloft && !p.dead && abs(p.hp - 61) < 2, 'he was at ' + at + ', and is at ' + p.pos + ' ' + p.hp);
check(all() === used, 'the save forgot something: ' + JSON.stringify(n.flags));
step(120);
check(vdist(p.pos, at) < 0.3 && p.hp <= 63, 'he does not stay there: ' + p.pos);
// whoever saves in the air wakes on the floor he left
p.pos[1] += 3;
p.floor = null;
step(6);
check(p.aloft, 'he is not in the air');
await Save.now('levels');
await G.restart();
Save.resume(0);
await G.resume();
step(30);
check(vdist(p.pos, at) < 0.5 && !p.aloft && p.hp > 58, 'he wakes in the air: ' + p.pos + ' ' + p.hp);
return 'levels_save ok';
