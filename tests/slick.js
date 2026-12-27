// node tools/dry.mjs tests/slick.js --seed 112
// Spilt oil is slippery. Whoever runs over it goes down, slides on, has the oil on it, and gets up again; and is wiser for a while. Whoever walks keeps its
// feet, and so do the great ones. Oil that burns is not slippery. A roll across it carries him farther. A fall makes no speed out of nothing.
const check = (ok, why) => {
  if (!ok) throw Error(why);
};
window.STRICT = true;
await boot();
Work.ms = 100;
UI.start(true, 0, 112);
step(510);
G.pause = async () => {};
const p = G.player,
  I = { mag: 0, yaw: 0, run: false, heavyHeld: false, castHeld: false, flareHeld: false, cx: 0, cy: 0, cxr: 0 },
  out = {},
  fell = [];
Input.read = () => ({ ...I });
Input.take = () => [];
Bus.on('slick', e => fell.push(e));
await World.jump('shoal.choir', 112);
await App.follow;
step(40);
const at = p.pos.slice(),
  dry = (x, z) => World.height(x, z) > 0.02;
// a lane along which there is nothing in the way, and dry ground
let lane = null;
for (let a = 0; a < 32 && !lane; a++)
  for (const [ox, oz] of [[0, 0], [2, 0], [-2, 0], [0, 3], [0, -3], [4, 4], [-4, -4]]) {
    const yaw = (a / 32) * TAU,
      d = dirY(yaw),
      q = u => [at[0] + ox + d[0] * u, 0, at[2] + oz + d[2] * u];
    let ok = true;
    for (let u = -5; u < 6 && ok; u += 0.5) {
      const [x, , z] = q(u),
        [cx, cz] = World.collide(x, z, 0.7, G.zMin, G.zMax);
      ok = dry(x, z) && hypot(cx - x, cz - z) < 0.02 && abs(World.height(x, z) - World.height(at[0] + ox, at[2] + oz)) < 0.35;
    }
    if (ok) {
      lane = { yaw, d, q };
      break;
    }
  }
check(lane, 'no lane free of things');
const spawn = async (id, u, o = {}) => {
  let f = null;
  const [x, , z] = lane.q(u);
  G.spawnFoe(id, { x, z, yaw: lane.yaw, seed: 5, trait: false, guest: true, ...o }).then(q => (f = q));
  for (let i = 0; i < 3000 && !f; i++) {
    G.serve && G.serve();
    await new Promise(r => setTimeout(r, 4));
  }
  if (f.dormant && f.wake) f.wake(true);
  f.hp = f.maxHp = 400;
  return f;
};
const fresh = () => {
  G.clearFoes();
  Break.oil.length = Scald.list.length = 0;
  step(4);
  fell.length = 0;
  const [x, , z] = lane.q(-5);
  p.reset([x - lane.d[2] * 3, World.height(x, z), z + lane.d[0] * 3], lane.yaw);
  Object.assign(p, { st: 100, hp: p.maxHp, lock: null, inv: 99, dead: false });
};
// it does nothing but go down the lane, at so many metres a second
const goes = (f, v) => {
  const run = function () {
    const w = this.want;
    w.x = lane.d[0] * v;
    w.z = lane.d[2] * v;
    w.yaw = lane.yaw;
    w.turn = 1;
  };
  f.calm = f.fight = f.wary = run;
};
const spill = (u = 0, r = 1.1) => {
  const [x, , z] = lane.q(u);
  Break.pour(x, z, r, 'oil');
  step(90);
};
const along = f => (f.pos[0] - lane.q(0)[0]) * lane.d[0] + (f.pos[2] - lane.q(0)[2]) * lane.d[2];

// ───── who runs, falls
for (const [id, sort] of [['chorister', 'back'], ['hollow', 'back'], ['fencer', 'back'], ['hound', 'reel']]) {
  fresh();
  spill();
  const f = await spawn(id, -3.6);
  goes(f, 4.6);
  let v0 = 0,
    top = 0,
    n = 0;
  for (; n < 260 && !fell.length; n++) {
    const a = f.pos.slice();
    step(1);
    v0 = hypot(f.pos[0] - a[0], f.pos[2] - a[2]) * 60;
  }
  check(fell.length === 1 && fell[0].foe === f, id + ' ran over oil and stayed on its feet: ' + along(f).toFixed(2));
  const from = along(f);
  if (sort === 'back') {
    check(f.state === 'down' && f.fall.on, id + ' did not go down: ' + f.state);
    const d0 = f.fall.drift();
    check(hypot(d0[0], d0[2]) < v0 * 1.15 + 0.3, `${id}: the fall made speed: ${v0.toFixed(1)} before, ${hypot(d0[0], d0[2]).toFixed(1)} after`);
    // its feet run ahead of its head
    let ahead = 0;
    for (n = 0; n < 45; n++) {
      step(1);
      for (const b of [16, 20]) ahead = max(ahead, vdot(vsub(f.fall.pt(b), f.fall.pt(5)), lane.d));
    }
    check(ahead > 0.6, `${id}: its feet are only ${ahead.toFixed(2)} m ahead of its head`);
    top = f.fall.pt(5)[1] - World.height(f.pos[0], f.pos[2]);
    check(top < 0.6, id + ': its head is still ' + top.toFixed(2) + ' m up');
  } else {
    check(f.state === 'hit', id + ' did not lose its feet: ' + f.state);
    step(45);
  }
  const c = sort === 'back' ? f.fall.pt(1) : f.pos,
    slid = (c[0] - lane.q(0)[0]) * lane.d[0] + (c[2] - lane.q(0)[2]) * lane.d[2] - from;
  check(slid > 0.5 && slid < 5.5, `${id} slid ${slid.toFixed(2)} m`);
  check(f.soak && f.soak.oil > 0.3, id + ' has no oil on it');
  // and gets up again, and is wiser
  f.calm = f.fight = f.wary = function () {
    this.want.x = this.want.z = 0;
  };
  for (n = 0; n < 420 && f.state !== 'calm' && f.state !== 'fight' && f.state !== 'wary'; n++) step(1);
  check(n < 420, id + ' never got up: ' + f.state);
  out[id] = [+v0.toFixed(1), +slid.toFixed(2), n];
  const [x, , z] = lane.q(-3);
  f.pos[0] = x;
  f.pos[2] = z;
  if (f.stand) f.stand();
  goes(f, 4.6);
  step(100);
  check(fell.length === 1, id + ' slipped again at once');
}

// ───── who walks, does not
{
  fresh();
  spill();
  const f = await spawn('chorister', -2.4);
  goes(f, 1.3);
  step(260);
  check(along(f) > 0.4 && !fell.length, 'one that walks slipped: ' + along(f).toFixed(2));
}
// ───── nor the great ones
{
  fresh();
  spill();
  const f = await spawn('penitent', -3.4);
  goes(f, 4);
  step(200);
  check(along(f) > 0.4 && !fell.length, 'a Penitent slipped: ' + along(f).toFixed(2));
}
// ───── his own roll goes farther, and he never falls
{
  const roll = oil => {
    fresh();
    if (oil) spill(-1.6, 1.4);
    const [x, , z] = lane.q(-2);
    p.reset([x, World.height(x, z), z], lane.yaw);
    p.st = 100;
    step(20);
    Object.assign(I, { mag: 1, yaw: lane.yaw });
    p.press('roll');
    const a = p.pos.slice();
    step(3);
    I.mag = 0;
    check(p.state === 'roll', 'he does not roll: ' + p.state);
    step(70);
    return dist2(a, p.pos);
  };
  const plain = roll(false),
    far = roll(true);
  check(far > plain * 1.12 && far < plain * 1.5, `a roll goes ${plain.toFixed(2)} m, on oil ${far.toFixed(2)}`);
  check(!p.dead && p.state === 'move', 'he is ' + p.state);
  out.roll = [+plain.toFixed(2), +far.toFixed(2)];
}
// ───── and a raised lantern sets alight who has been lying in it
{
  fresh();
  spill();
  const f = await spawn('chorister', -3.6);
  goes(f, 4.6);
  for (let n = 0; n < 260 && !fell.length; n++) step(1);
  step(50);
  Soak.flame(f.core(), 1.2, p);
  step(20);
  check(f.soak.fire > 0, 'it does not burn');
}
// ───── oil that burns is not slippery
{
  fresh();
  spill();
  const q = lane.q(0);
  Break.kindle([q[0], World.height(q[0], q[2]), q[2]], 0.5);
  check(!Slick.at(q[0], q[2]), 'oil that burns is still slippery');
}
console.log(JSON.stringify(out));
