// node tools/dry.mjs tests/falls.js --seed 112
// The hero and the edge (src/actors/aloft.js): he stops at brinks at a walk, goes over when he means it, and a fall costs what docs/LEVELS.md says.
const LOG = typeof ENV !== 'undefined' && !!ENV.SHOW, check = (ok, what) => {
  if (!ok) throw Error(what);
};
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
};
const face = (a, b) => yawOf(W(...a, 0), W(...b, 0));
const put = (x, z, y, yaw = 0) => {
  G.mode = 'play';
  G.cut = false;
  G.later.length = 0;
  UI.fade(0, 0);
  I.mag = 0;
  I.run = false;
  p.reset(W(x, z, y), yaw);
  p.st = 100;
  step(20);
};
const rise = () => p.pos[1] - n.y, local = () => n.local(p.pos[0], p.pos[2]);
const heard = [];
Bus.on('land', e => heard.push(e));

// at a walk he stops at the edge of the high bridge, however long the stick is pushed
const off = face([0, 15.4], [0, 5]);
put(0, 15.4, 12, off);
check(abs(rise() - 12) < 0.05, 'he stands on the high bridge: ' + rise());
I.mag = 0.4;
I.yaw = off;
step(200);
check(abs(rise() - 12) < 0.05 && !p.aloft, 'a walk took him over ' + local() + ' ' + rise());
check(p.eave && p.eave.k > 0.8 && p.eave.y > 10, 'he does not see how deep it is: ' + JSON.stringify(p.eave));
if (LOG) console.log("walk", p.sp, rise(), JSON.stringify(local()));
check(p.sp < 0.4, 'he runs on the spot: ' + p.sp);
// at a run he catches himself first
put(0, 15.4, 12, off);
I.mag = 1;
I.yaw = off;
if (LOG) console.log('run', p.aloft, rise(), JSON.stringify(local()), p.state, p.floor - n.y, World.height(p.pos[0], p.pos[2], p.pos[1]) - n.y);
let t = 0, held = 0;
while (!p.aloft && t < 200) {
  step(1);
  t++;
  if (p.eave && p.eave.on > 0) held++;
}
check(p.aloft && held > 30 && held < 80, 'caught himself for ' + held + ' frames of ' + t);
// 12 m: about three fifths of a full life
let lost = null;
for (let i = 0; i < 200 && p.aloft; i++) step(1);
check(!p.dead && abs(p.hp / p.maxHp - (1 - fallHarm(12))) < 0.06, 'twelve metres left him ' + (p.hp / p.maxHp).toFixed(2));
check(abs(rise()) < 0.3, 'he landed on the street');

// by height, dropped straight down
for (const h of [1, 1.9, 3, 4.4, 6, 8, 11, 14, 15.9, 16.5]) {
  put(-4, -4, 0);
  p.pos[1] = n.y + h;
  p.floor = null;
  heard.length = 0;
  step(1);
  let k = 0;
  while (p.aloft && k++ < 300) step(1);
  step(3);
  const left = p.hp / p.maxHp, want = max(0, 1 - fallHarm(h - 0.05));
  if (LOG) console.log(h, 'm', (k / 60).toFixed(2), 's, left', left.toFixed(2), 'wanted', want.toFixed(2), p.state);
  check(abs(left - want) < 0.05 && p.dead === (h >= 16), h + ' m left him ' + left.toFixed(2) + ', wanted ' + want.toFixed(2));
}
// a roll at the last moment takes a third of it, and he keeps his way
put(-4, -4, 0);
p.pos[1] = n.y + 9;
p.floor = null;
p.v = [3, 0];
step(1);
while (p.aloft) {
  if (p.pos[1] - n.y < 1.4 && !p.buf) p.press('roll');
  step(1);
}
check(p.state === 'roll' && abs(1 - p.hp / p.maxHp - fallHarm(9) * 0.67) < 0.05, 'rolled out of it: ' + p.state + ' ' + (p.hp / p.maxHp).toFixed(2));
// a roll goes over the edge, and is a fall from there on
put(0, 15.4, 12, off);
I.mag = 1;
I.yaw = off;
p.press('roll');
step(4);
I.mag = 0;
t = 0;
while (!p.aloft && t++ < 60) step(1);
check(p.aloft && rise() > 11, 'a roll over the edge: ' + rise());
// from a shelf that does no harm he runs straight on
put(13.5, -11, 3, face([13.5, -11], [13.5, -3]));
I.mag = 1;
I.yaw = p.yaw;
t = 0;
while (!p.aloft && t++ < 120) step(1);
check(p.aloft && t < 90, 'he stopped at a shelf of three metres');
while (p.aloft) step(1);
check(p.hp === p.maxHp, 'and it hurt');
// his light stays at the brink
put(0, 15.4, 12, off);
G.easy = 1;
Answer.fallen = null;
p.hp = 20;
I.mag = 1;
I.run = true;
I.yaw = off;
t = 0;
while (!p.dead && t++ < 300) step(1);
check(p.dead && Answer.fallen && abs(Answer.fallen.p[1] - n.y - 12) < 0.3, 'his light: ' + JSON.stringify(Answer.fallen));
return 'falls ok';
