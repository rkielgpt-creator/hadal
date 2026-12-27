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





for (const id of ['chorister', 'hollow', 'fencer', 'twolight']) { fresh(); const f = await spawn(id, -3.6).catch(() => null); if (f) console.log(id, f.rig.hipH, f.mass); }
for (const [tone, b] of [[0.45, 2.7], [0.45, 3.1], [0.7, 3.1]]) for (const id of ['chorister']) {
  const old = Fall.prototype.sweep; Fall.prototype.sweep = function (d, s) { this.tone = tone; return old.call(this, d, b + 0.2 * V); }; let V = 0, over = 0, back = 0, N = 0, low = 0, ah = 0;
  for (const v of [2.6, 3.4, 4.2, 5]) { V = v; for (let j = 0; j < 2; j++) {
    fresh(); spill(); step(j * 7); const f = await spawn(id, -3.6); goes(f, v);
    for (let n = 0; n < 300 && !fell.length; n++) step(1); if (!fell.length) continue;
    let hi = -9, a = 0; for (let n = 0; n < 90 && f.state === 'down'; n++) { step(1); const F = f.fall; hi = max(hi, F.pt(16)[1] - F.pt(5)[1], F.pt(20)[1] - F.pt(5)[1]); if (n < 30) for (const b of [16, 20]) a = max(a, vdot(vsub(F.pt(b), F.pt(5)), lane.d)); if (n === 40) { back += F.back > 0.3; low += F.pt(3)[1] - f.pos[1] < 0.4; } }
    N++; ah += a; over += hi > 0.75; } }
  console.log('tone', tone, 'b', b, id, 'n', N, 'turned over', over, 'on back at 40:', back, 'chest down at 40:', low, 'feet ahead', (ah / N).toFixed(2));
  Fall.prototype.sweep = old;
}
