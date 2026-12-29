// node tools/dry.mjs tests/levels_foes.js --seed 112        ONLY=hound runs one of them, SHOW=1 prints what happens
// Every ordinary creature on a bridge twelve metres up: it fights along it and does not walk off, a hard blow at the edge takes it over,
// and what it falls costs it what it would cost the hero. Bodies come to rest on a floor.
const check = (ok, what) => {
  if (!ok) bad.push(what);
}, bad = [];
await boot();
Work.ms = 1000;
window.NO_WORKER = 1;
UI.start(true, 0, 112);
await World.regrowing;
step(30);
await World.jump('test.levels', 5);
step(5);
G.clearFoes();
const p = G.player, n = World.nodes[1], I = { mag: 0, yaw: 0, run: false, cx: 0, cy: 0, cxr: 0 };
Input.read = () => ({ ...I });
const W = (x, z, y) => {
    const q = n.world(x, z);
    q[1] = n.y + y;
    return q;
  },
  up = f => f.pos[1] - n.y,
  low = f => (f.fall && f.fall.on ? f.core()[1] - n.y : up(f));
const ids = Bestiary.ids().filter(k => !(Bestiary.get(k).tags || []).includes('keeper') && k !== 'hermit' && (!ENV.ONLY || ENV.ONLY.split(',').includes(k)));
for (const id of ids) {
  const say = (...a) => ENV.SHOW && console.log(id, ...a);
  G.mode = 'play';
  G.cut = false;
  G.later.length = 0;
  p.reset(W(-6, 15.4, 12), 0);
  const a = W(3, 15.4, 12);
  let f = await G.spawnFoe(id, { x: a[0], y: a[1], z: a[2], yaw: yawOf(a, p.pos), seed: 5 });
  if (f.deck) check(abs(up(f) - 11.6) < 0.4, id + ' does not hang under the bridge: ' + up(f)), f.surface();
  if (f.floats) { // it hangs over whatever there is, and no edge means anything to it
    f.rouse(true);
    for (let i = 0; i < 60 * 8; i++) (p.hp = p.maxHp), step(1);
    check((up(f) > 9 || p.pos[1] < n.y + 9) && f.hp > 0, id + ' did not stay up: ' + up(f).toFixed(2)); // (unless he has taken him down there with him)
    G.clearFoes();
    continue;
  }
  check(f && abs(up(f) - 12) < 0.3, id + ' does not stand on the bridge: ' + (f && up(f)));
  f.rouse(true);
  // it comes for him along the bridge, and he only stands there
  let near = 99, least = 99;
  for (let i = 0; i < 60 * 14 && !f.dead; i++) {
    p.hp = p.maxHp;
    p.dead = false;
    if (p.pos[1] < n.y + 11) p.reset(W(-6, 15.4, 12), 0);
    p.pos[0] = W(-6, 15.4, 12)[0];
    p.pos[2] = W(-6, 15.4, 12)[2];
    step(1);
    near = min(near, dist2(f.pos, p.pos) - f.r - p.r);
    least = min(least, up(f));
  }
  say('came as near as', near.toFixed(2), 'lowest', least.toFixed(2));
  check(least > 11.4 || f.pours, id + ' walked off: ' + least.toFixed(2)); // (some go over a ledge and up a wall like water)
  check(near < 3.2, id + ' never came along the bridge: ' + near.toFixed(2));
  G.clearFoes();
  // struck hard across the bridge
  p.reset(W(-7, 15.4, 12), 0);
  f = await G.spawnFoe(id, { x: a[0], y: a[1], z: a[2], yaw: yawOf(a, p.pos), seed: 5 });
  if (f.surface) f.surface(); // who lives under it is asked to come up
  f.rouse(true);
  f.mind.think = () => null;
  step(20);
  const off = yawOf(W(0, 15.4, 0), W(0, 8, 0)), full = f.hp;
  for (let k = 0; k < 6 && low(f) > 10 && !f.dead; k++) {
    f.hp = full;
    f.hurt(1, 90, { p: f.core(), dir: dirY(off), swing: dirY(off), heavy: true, shove: 1, lift: 0.5, by: p, move: 'H2' });
    f.push[0] += sin(off) * 5;
    f.push[1] += cos(off) * 5;
    for (let i = 0; i < 90 && low(f) > 10; i++) step(1);
  }
  const went = low(f) < 10.5;
  let t = 0;
  while (went && t++ < 300 && (f.airs || low(f) > 1.6)) step(1);
  step(30);
  say('struck over:', went, 'after', (t / 60).toFixed(2), 's at', low(f).toFixed(2), 'left', (f.hp / full).toFixed(2), 'wanted', max(0, 1 - fallHarm(12)).toFixed(2), f.state, f.dead);
  check(went, id + ' cannot be struck over the edge');
  if (went && !f.pours) check(low(f) < 2 && f.hp / full < 0.62, id + ' fell twelve metres and has ' + (f.hp / full).toFixed(2) + ' left, at ' + low(f).toFixed(2));
  check([f.pos, f.core()].every(q => q.every(Number.isFinite)), id + ' came apart');
  // killed on the bridge it stays there, or goes over as a body
  G.clearFoes();
  f = await G.spawnFoe(id, { x: a[0], y: a[1], z: a[2], yaw: yawOf(a, p.pos), seed: 6 });
  if (f.surface) f.surface(); // who lives under it is asked to come up
  f.rouse(true);
  step(5);
  f.hurt(9999, 40, { p: f.core(), dir: dirY(off), swing: dirY(off), heavy: true, by: p, move: 'H1' });
  step(45);
  say('dead at', low(f).toFixed(2));
  G.clearFoes();
}
const wound = Chase.winds().find(w => abs(n.local(w.x, w.z)[0] - 20) < 1).pts[9];
// one that hunts him finds its way: up the stair, along the bridge, and down after him over the edge if it has the stomach for it
for (const [him, it, what] of [
  [[0, 3, 6.4], [-3, -4, 0], 'up the stair and along the bridge'],
  [[0, -4, 0], [0, 3, 6.4], 'down after him'],
  [[6, 8, 0], [4, 15.4, 12], 'down two storeys'],
  [[20, 0.4, 6], [17, -7, 0], 'up the winding stair'],
  [[...n.local(wound[0], wound[2]), wound[1] - n.y], [17, -7, 0], 'up to the middle of it'],
]) {
  p.reset(W(...him), 0);
  const a = W(...it),
    f = await G.spawnFoe('fencer', { x: a[0], y: a[1], z: a[2], yaw: yawOf(a, p.pos), seed: 5 });
  f.rouse(true);
  let t = 0;
  for (; t < 60 * 20 && off3(f.pos, p.pos) > 2.4; t++) {
    p.hp = p.maxHp;
    const q = W(...him);
    p.pos[0] = q[0];
    p.pos[2] = q[2];
    step(1);
  }
  if (ENV.SHOW) console.log(what, (t / 60).toFixed(1), 's');
  check(t < 60 * 20, 'no way ' + what);
  G.clearFoes();
}
if (bad.length) throw Error(bad.length + ' faults:\n' + bad.join('\n'));
return 'levels_foes ok: ' + ids.join(' ');
