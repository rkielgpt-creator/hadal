// node tools/dry.mjs tests/wits.js --seed 112        SHOW=1 prints what happens
// What minds make of him and of each other (src/foes/kit_wits.js): his habits, moves in turn, places round him, two who strike together, flight, quarrels,
// a ledge to jump from, and a blow that throws him over an edge.
const bad = [], check = (ok, what) => ok || bad.push(what), say = (...a) => ENV.SHOW && console.log(...a);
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
G.easy = 1;
const W = (x, z, y = 0) => { const q = n.world(x, z); q[1] = World.height(q[0], q[2], n.y + y + 0.3); return q; };
const foe = async (id, x, z, y = 0, o = {}) => { const q = W(x, z, y); return G.spawnFoe(id, { x: q[0], y: q[1], z: q[2], yaw: 0, seed: 5, ...o }); };
const whole = () => ((p.hp = p.maxHp), (p.st = 100), (p.dead = false));
const lay = (x, z, y = 0) => { G.clearFoes(); G.later.length = 0; G.cut = false; G.mode = 'play'; I.mag = 0; p.reset(W(x, z, y), 0); Habits.reset(); Shown.m.clear(); Pact.on = null; Pact.rest = 0; step(3); };
// a level piece of ground without decks over it, big enough to fight on
let flat = null;
for (let x = -30; x <= 30 && !flat; x += 3) for (let z = -30; z <= 30 && !flat; z += 3) {
  const q = W(x, z), g = World.land(q[0], q[2]);
  let ok = abs(q[1] - g) < 0.05;
  for (let i = 0; i < 16 && ok; i++) for (const r of [2, 4, 6]) { const u = q[0] + sin(i) * r, v = q[2] + cos(i) * r; if (abs(World.height(u, v, q[1]) - q[1]) > 0.3 || World.walk(u, v, q[1]) > -0.3 || World.ceil(u, v, q[1]) < 9) ok = false; }
  if (ok) flat = [x, z];
}
check(flat, 'no level ground to test on');
const [fx, fz] = flat || [0, 0];
say('level ground', flat);

// ───── he rolls to the left hand of whoever strikes at him: it is noticed, and blows to that side are liked better
{
  lay(fx, fz);
  const f = await foe('hound', fx, fz + 4);
  f.rouse(true);
  f.mind.think = () => null;
  step(20);
  for (let i = 0; i < 4; i++) {
    whole();
    f.pos = W(fx, fz + 3); p.pos = W(fx, fz); p.v = [0, 0];
    f.v = [0, 0];
    step(40);
    G.token = f;
    const a = yawOf(f.pos, p.pos);
    I.mag = 1;
    I.yaw = atan2(cos(a), -sin(a)); // its left
    p.press('roll');
    step(10);
    I.mag = 0;
    step(60);
  }
  say('side', Habits.side.toFixed(2), 'L', Habits.L.toFixed(1), 'R', Habits.R.toFixed(1), 'B', Habits.B.toFixed(1), 'F', Habits.F.toFixed(1));
  check(Habits.side > 0.6, 'four rolls to its left are not seen: ' + Habits.side.toFixed(2));
  const m = f.mind, u = { near: 0, far: 9, w: 1, arc: 3 }, was = f.moves;
  m.te.cunning = 0.9;
  m.since = G.time - 60;
  m.d = 2;
  f.moves = { a: { use: { ...u, tags: ['left'] } }, b: { use: { ...u, tags: ['right'] } } };
  let k = 0;
  for (let i = 0; i < 300; i++) k += m.choose() === 'a';
  say('to the left', k, 'of 300');
  check(k > 210, 'it does not lead him: ' + k);
  f.moves = { a: { use: { ...u } }, b: { use: { ...u } } };
  for (let i = 0; i < 4; i++) Shown.note(f, 'a');
  for (k = 0, i = 0; i < 300; i++) k += m.choose() === 'b';
  say('the one not shown', k, 'of 300');
  check(k > 185, 'it shows him the same again: ' + k);
  f.moves = was;
  var i;
}
// ───── three round him do not stand in a row
{
  lay(fx, fz);
  const L = [];
  for (let k = 0; k < 3; k++) L.push(await foe('chorister', fx - 1.5 + 1.5 * k, fz + 5, 0, { seed: 5 + k, part: 'tenor' }));
  for (const f of L) f.rouse(true), (f.mind.choose = () => null);
  let sum = 0, t = 0;
  for (let i = 0; i < 60 * 9; i++) {
    whole();
    step(1);
    if (i < 300) continue;
    const a = L.map(f => yawOf(p.pos, f.pos)).sort((x, y) => x - y);
    sum += TAU - max(a[1] - a[0], a[2] - a[1], a[0] + TAU - a[2]);
    t++;
  }
  say('three of them cover', ((sum / t) * 57).toFixed(0), 'degrees round him');
  check(sum / t > 2, 'three stand in a row: ' + ((sum / t) * 57).toFixed(0) + ' degrees');
}
// ───── one that is badly hurt and afraid runs, once, and comes back
{
  lay(fx, fz);
  const f = await foe('chorister', fx, fz + 2.5, 0, { part: 'treble' });
  f.rouse(true);
  f.mind.te.fear = 0.9;
  f.mind.te.bold = 0.1;
  step(30);
  f.hp = f.maxHp * 0.3;
  f.mind.fright = 1;
  f.mind.pd = 0;
  f.ready();
  f.mind.choose = () => null;
  f.mind.next = null;
  let far = 0, ran = 0, back = 0;
  for (let i = 0; i < 60 * 12; i++) {
    whole();
    step(1);
    if (f.mind.plan === 'flee') ran++;
    far = max(far, dist2(f.pos, p.pos));
    if (ran && f.mind.plan !== 'flee' && dist2(f.pos, p.pos) < 5) back = 1;
  }
  say('ran for', (ran / 60).toFixed(1), 's, to', far.toFixed(1), 'm, back', back);
  check(ran > 40 && ran < 60 * 6 && far > 5.5, 'it does not run: ' + ran + ' ' + far.toFixed(1));
  check(back, 'it does not come back');
}
// ───── two kinds that hate each other: they go for one another, nobody dies of it, and he is still found
{
  lay(fx, fz);
  p.pos = W(fx - 18, fz);
  const a = await foe('chorister', fx - 2, fz, 0, { part: 'tenor' }), b = await foe('hound', fx + 2.5, fz);
  step(5);
  for (const f of [a, b]) f.far = false, (f.mind.sense = () => 0);
  Feud.begin(a, b);
  let blows = 0;
  const hp = [a.hp, b.hp];
  for (let i = 0; i < 60 * 18 && Feud.on; i++) {
    whole();
    p.pos = W(fx - 18, fz);
    const h = a.hp + b.hp;
    if (ENV.SHOW && i % 60 === 0) say('  ', i / 60, a.state, a.move, b.state, b.move, dist2(a.pos, b.pos).toFixed(1), a.far, b.far, a.spat && a.spat.cool.toFixed(1), Feud.blows(a) + '', Feud.blows(b) + '');
    step(1);
    if (a.hp + b.hp < h) blows++;
  }
  say('a quarrel: blows', blows, 'life', a.hp, b.hp, 'of', hp, a.state, b.state);
  check(blows > 0, 'they quarrel without a blow');
  check(!a.dead && !b.dead && !a.roused && !b.roused && !a.prey && !b.prey, 'a quarrel does not end well');
  check(p.hp === p.maxHp, 'he was struck in a quarrel of others');
  delete a.mind.sense;
  Feud.begin(a, b);
  step(200);
  a.rouse();
  step(5);
  check(!a.prey && !Feud.on, 'whoever has seen him goes on quarrelling');
}
// ───── from above: it crouches, jumps, and strikes whoever stands there. Who has gone on is not struck
for (const moves of [0, 1]) {
  lay(3, 15.4 - 3.2);
  const f = await foe('chorister', 3, 15.4, 12, { part: 'treble' });
  const y = f.pos[1] - p.pos[1];
  // the bridge is too high: a ledge of four metres is made of it
  f.rouse(true);
  f.mind.choose = () => null;
  f.beside = () => false; // no jars now
  const h0 = World.height, c0 = World.collide, g0 = World.gulf, q = f.pos.slice(), base = p.pos[1];
  World.height = (x, z, at) => (hypot(x - q[0], z - q[2]) < 1.1 && (at === undefined || at > base + 3.4) ? base + 4 : base);
  World.collide = (x, z, r, a, b, y, over) => {
    World.brim = null;
    const d = hypot(x - q[0], z - q[2]);
    return !over && y > base + 3 && d > 0.9 ? [q[0] + ((x - q[0]) / d) * 0.9, q[2] + ((z - q[2]) / d) * 0.9] : [x, z];
  };
  World.gulf = () => false;
  f.pos[1] = base + 4;
  let hits = 0, crouched = 0, flew = 0;
  const take = p.takeHit;
  p.takeHit = function (o) { hits++; return 'hit'; };
  for (let i = 0; i < 60 * 6 && !(flew && !f.airs); i++) {
    whole();
    if (ENV.SHOW && i % 45 === 0) say('  ', i, f.state, f.move, 'dy', (f.pos[1] - p.pos[1]).toFixed(1), 'd', dist2(f.pos, p.pos).toFixed(1), 'above', (f.above || 0).toFixed(2), 'aloft', p.aloft, f.mind.plan, f.airs);
    if (f.crouch) crouched++;
    if (f.airs) {
      flew++;
      if (moves) p.pos[0] += 0.09;
    }
    step(1);
  }
  say("landed", dist2(f.pos, p.pos).toFixed(2), "r", f.r, p.r, "dy", (f.pos[1] - p.pos[1]).toFixed(2), f.state, "p", p.state, p.inv);
  say(moves ? 'he walks on' : 'he stands', ': crouched', crouched, 'frames, in the air', flew, 'hits', hits);
  check(crouched > 25 && flew > 25, 'no crouch, or no leap: ' + crouched + ' ' + flew);
  check(moves ? !hits : hits === 1, moves ? 'struck although he has gone on' : 'stands under it and is not struck: ' + hits);
  p.takeHit = take;
  World.height = h0;
  World.collide = c0;
  World.gulf = g0;
}
// ───── what it has in mind does not work from there: after a while it does something that does
{
  lay(fx, fz);
  const f = await foe('penitent', fx, fz + 2);
  f.rouse(true);
  step(30);
  const m = f.mind, use = { cost: 1, w: 1, arc: 9 };
  f.ready();
  f.moves = { ...f.moves, far: { ...f.moves.palm, name: 'far', use: { ...use, near: 6, far: 9 } }, here: { ...f.moves.palm, name: 'here', use: { ...use, near: 0, far: 9 } } };
  for (const k in f.moves) if (k !== 'far' && k !== 'here') f.moves[k] = { ...f.moves[k], use: undefined };
  Object.setPrototypeOf(f.moves.here, Clip.prototype), Object.setPrototypeOf(f.moves.far, Clip.prototype);
  m.next = 'far'; m.cool = 0; m.drive = 1; m.breath = 100; m.nt = -9;
  f.speed = { ...f.speed, back: 0, run: 0, walk: 0, side: 0 };
  let t = 0;
  while (f.state !== 'attack' && t++ < 60 * 5) { whole(); m.cool = 0; m.nt = min(m.nt, 0); step(1); }
  say('with the wrong thing in mind it waited', (t / 60).toFixed(1), 's');
  check(t < 60 * 2.4, 'it waits for a blow that does not come: ' + (t / 60).toFixed(1) + ' s');
}
// ───── three of a choir and whoever walks in front of them go round in file, and come home
{
  lay(fx - 14, fz);
  const L = [];
  for (let k = 0; k < 3; k++) L.push(await foe('chorister', fx - 1 + k, fz + 1, 0, { seed: 5 + k }));
  step(5);
  for (const f of L) (f.mind.sense = () => 0), (f.mind.alert = 0);
  let r = null;
  for (let i = 0; i < 40 && !r; i++) r = Rounds.start(L.slice(), { far: 8, pace: 0.8, gap: 1.15 });
  check(r, 'there is no way to go round this place');
  let far = 0, t = 0;
  while (r && Rounds.of(L[0]) && t++ < 60 * 190) { whole(); p.pos = W(fx - 14, fz); for (const f of L) f.mind.at = null, (f.mind.alert = 0); step(1); far = max(far, dist2(L[0].pos, [L[0].home.x, 0, L[0].home.z])); if (t > 600 && t < 900) for (const [i, f] of L.entries()) if (i) check(dist2(f.pos, L[i - 1].pos) < 5, 'the file comes apart: ' + dist2(f.pos, L[i - 1].pos).toFixed(1)); }
  for (let i = 0; i < 60 * 40 && dist2(L[0].pos, [L[0].home.x, 0, L[0].home.z]) > 2.5; i++) { whole(); p.pos = W(fx - 14, fz); for (const f of L) (f.mind.at = null), (f.mind.alert = 0); step(1); }
  say('they went', far.toFixed(1), 'm from home, and were', (t / 60).toFixed(0), 's on the way');
  check(far > 2 && t < 60 * 190 && dist2(L[0].pos, [L[0].home.x, 0, L[0].home.z]) < 5, 'they did not come home');
}
// ───── the cunning do not go and look what made a noise. They wait behind something, and strike whoever comes by
{
  lay(fx - 16, fz);
  const f = await foe('chorister', fx, fz, 0, { part: 'treble' });
  step(5);
  f.mind.te.cunning = 1;
  f.mind.sense = () => (f.mind.alert = 0.4);
  // a pillar beside it
  const thr = World.through, at = W(fx, fz);
  World.through = (a, b) => (hyp(b[0] - at[0], b[2] - at[2]) > 1.2 ? 0 : 1);
  let ok = false;
  for (let i = 0; i < 12 && !ok; i++) { f.mind.lurked = false; f.mind.hunt = { p: W(fx - 6, fz), t: 9, look: 0 }; ok = Lurk.begins(f); }
  check(ok, 'it does not think of lying in wait');
  f.set('wary');
  for (let i = 0; i < 240; i++) (p.pos = W(fx - 16, fz)), step(1);
  const there = f.mind.lurk && f.mind.lurk.there;
  check(there && !f.roused, 'it does not stay hidden: ' + f.state);
  p.pos = [f.pos[0] - 2.4, f.pos[1], f.pos[2]];
  let t = 0;
  while (f.state !== 'attack' && t++ < 180) whole(), step(1);
  say('it struck', (t / 60).toFixed(2), 's after he came by');
  check(f.roused && t < 120, 'he goes by and nothing happens: ' + f.state + ' ' + t);
  World.through = thr;
}
// ───── by an unguarded edge a blow that throws takes him over it. If it is the end of him, only the second one does
{
  lay(fx, fz);
  const f = await foe('chorister', fx, fz + 1, 0, { part: 'bass' });
  f.rouse(true);
  f.mind.think = () => null;
  step(20);
  const b0 = Place.brink;
  const a = yawOf(f.pos, p.pos);
  Place.brink = () => Object.assign(Place, { n: [sin(a), cos(a)], d: 1, y: 6 });
  p.goT = 0;
  Place.over(f, { over: 1 });
  check(p.goT > 0, 'a blow at an edge does not take him over');
  Place.brink = () => Object.assign(Place, { n: [sin(a), cos(a)], d: 1, y: 99 });
  p.goT = 0;
  Place.over(f, { over: 1 });
  check(!(p.goT > 0) && p.tee, 'before the end he does not catch himself');
  Place.over(f, { over: 1 });
  check(p.goT > 0, 'struck again, he still stands');
  Place.brink = b0;
}
if (bad.length) throw new Error(bad.join('\n'));
return 'wits: ok';
