// node tools/dry.mjs tests/whirl.js --seed 112
// The anchor whirled on its chain: a tap still throws, a held button goes round and strikes everyone near once a turn, takes breath, throws
// harder when let go, ends by itself, is drawn in by a wall, stopped by iron, dropped by a blow and rolled out of. A sinker can make tearing it out hurt more.
const check = (ok, why) => {
  if (!ok) throw Error(why);
};
window.STRICT = true;
await boot();
UI.start(true, 0, 112);
step(525);
G.pause = async () => {};
const p = G.player,
  C = p.cast,
  home = [1.1, 0, 14.5];
const fresh = () => {
  C.drop();
  G.clearFoes();
  p.reset(home.slice(), 0);
  p.hp = p.maxHp;
  p.st = 100;
  p.lock = null;
  Input.held.cast = 0;
  step(20);
};
const foe = async (x, z, id = 'chorister') => {
  const f = await G.spawnFoe(id, { x: home[0] + x, z: home[2] + z, yaw: PI, guest: true, trait: false, ...(id === 'chorister' ? { part: 'tenor' } : {}) });
  f.dormant && f.wake && f.wake();
  f.maxHp = f.hp = 1000;
  f.log = [];
  const hurt = f.hurt;
  f.hurt = function (d, k, h) {
    this.log.push({ move: h.move, d, t: G.time });
    return f.iron ? 'metal' : hurt.call(this, d, k, h);
  };
  return f;
};
const pin = (f, x, z) => (f.pos[0] = home[0] + x) + (f.pos[2] = home[2] + z);
const cast = (held, each = () => 0, most = 300) => {
  Input.held.cast = held ? 1 : 0;
  p.press('cast');
  const seen = new Set();
  for (let i = 0; i < most; i++) {
    p.inv = 1;
    step(1);
    if (C.on) seen.add(C.phase);
    if (each(i) === false) break;
    if (i > 5 && !C.on) break;
  }
  Input.held.cast = 0;
  return seen;
};

// a tap throws as it always did
fresh();
let seen = cast(false);
check(seen.has('fly') && !seen.has('ring') && !C.on, 'a tap: ' + [...seen]);

// held: all three round him are struck, once a turn, and it lets go by itself
fresh();
let L = [await foe(1.9, 0.3), await foe(-1.8, -0.6), await foe(0.2, -2)];
const st = p.st;
let least = st, turns = 0;
seen = cast(true, () => {
  pin(L[0], 1.9, 0.3), pin(L[1], -1.8, -0.6), pin(L[2], 0.2, -2);
  least = min(least, p.st);
  turns = max(turns, C.turns);
  check(C.o === undefined || C.o.every(Number.isFinite), 'the anchor is nowhere');
});
check(seen.has('ring') && seen.has('fly') && turns === RING.max, 'held: ' + [...seen] + ' ' + turns);
for (const f of L) check(f.log.filter(h => h.move === 'castS').length === RING.max, 'struck ' + f.log.map(h => h.move));
check(least < st - 18 - RING.stam && p.st > -18, 'breath ' + least);
check(!C.on && !(p.body.swordFree && p.body.swordFree.k === 1), 'not back in the hand');

// let go after one turn: thrown harder than a tap
const bite = async held => {
  fresh();
  const f = await foe(0, 5);
  p.lock = f;
  cast(held, i => {
    pin(f, 0, 5);
    if (C.phase === 'ring') Input.held.cast = 0;
    return !f.log.some(h => h.move === 'cast');
  });
  return f.log.find(h => h.move === 'cast').d;
};
const soft = await bite(false), hard = await bite(true);
check(abs(hard / soft - 1 - RING.force) < 0.02, `force ${soft} ${hard}`);

// no breath, no second turn
fresh();
turns = 0;
cast(true, () => (C.phase === 'ring' && !turns ? ((p.st = 1), (turns = 1)) : (turns = max(turns, C.turns)), 0));
check(turns === 1, 'turned without breath: ' + turns);

// iron stops it
fresh();
const wall = await foe(-1.8, 0);
wall.iron = 1;
seen = cast(true, () => void pin(wall, -1.8, 0));
check(wall.log.length === 1 && !seen.has('fly'), 'iron: ' + wall.log.length + [...seen]);

// a wall draws it in
fresh();
const was = World.collide;
World.collide = (x, z, ...a) => (x > home[0] + 1.6 ? [home[0] + 1.6, z] : was.call(World, x, z, ...a));
let far = -9;
cast(true, () => void (C.phase === 'ring' && (far = max(far, C.o[0] + C.d[0] * 1.3 - home[0]))));
World.collide = was;
check(far < 1.75 && far > 0.8, 'through the wall ' + far);

// a blow drops it, a roll leaves it
for (const how of ['blow', 'roll']) {
  fresh();
  Input.held.cast = 1;
  p.press('cast');
  for (let i = 0; i < 90 && C.phase !== 'ring'; i++) step(1);
  check(C.phase === 'ring', 'no ring');
  step(6);
  p.inv = 0;
  if (how === 'blow') p.takeHit({ dmg: 1, kind: 'light', from: [1, 0, 18] });
  else p.press('roll');
  step(2);
  check(!C.on, how + ' did not end it');
  step(60);
  check(!p.body.swordFree, how + ': the anchor stayed away');
}
Input.held.cast = 0;

// hauled in, and the anchor torn out of it again
const torn = async k => {
  fresh();
  const f = await foe(0, 5),
    haul = p.mods.haul;
  p.lock = f;
  p.mods.haul = k;
  cast(false);
  for (let i = 0; i < 60 && !f.log.some(h => h.move === 'castR'); i++) step(1);
  p.mods.haul = haul;
  const h = f.log.find(h => h.move === 'castR');
  check(h, 'nothing is torn out: ' + f.log.map(h => h.move));
  return h.d;
};
const plain = await torn(1),
  cork = await torn(2.2);
check(abs(cork / plain - 2.2) < 0.02, `a haul that hurts: ${plain} ${cork}`);
if (App.err) throw Error(App.err);
return 'whirl ok';
