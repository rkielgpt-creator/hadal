// node tools/dry.mjs tests/heard.js --seed 112
// What stands in a room can be heard: every room of the places with things of their own gets its sounds, on the thing that makes them,
// they are let go of with the room, and leaves sound when he walks through them. Every room has an air of its own kind, and so has the road to it.
const check = (ok, label) => {
  if (!ok) throw new Error(label + ' in ' + G.region);
};
// the whole realm is drawn, and he stands in the room asked for
const go = async (region, room) => {
  check(await G.travel(region, { seed: 5, room, quiet: true }), 'could not travel to ' + room);
  await App.follow;
  const r = World.realm;
  for (let i = 0; r.front() && i < 100; i++) check(r.decide(...r.front()), 'stuck');
  const n = World.nodes.find(n => n.tpl === room);
  if (!n) return null;
  const at = { p: [n.x, n.y, n.z], yaw: n.yaw };
  await World.settle(at.p, false);
  G.put(at);
  step(6);
  return n;
};
await boot();
Work.ms = 100;
UI.start(true, 0);
step(510);
G.pause = async () => {};
G.kindle(G.beacons.find(b => b.id === 'shoal.first'));
await G.followCurrent();
await App.follow;
step(16);
Snd.index(await (await fetch('build/snd/ship/index.json')).json());
Snd.ix = null; // only the names are wanted
const report = {},
  absent = [],
  heard = new Set();
for (const p in AIR_OF)
  for (const k in AIR_OF[p]) for (const room of AIR_OF[p][k].split(' ')) if (!Rooms.defs[p + '.' + room]) throw new Error(`AIR_OF.${p}.${k} names ${room}, and there is no such room`);
for (const region of ['shoal', 'parish', 'kelp', 'vents']) {
  const airs = {};
  const rooms = Object.values(Rooms.defs).filter(d => d.region === region && d.kind !== 'way').map(d => d.id);
  const mute = [];
  for (const room of rooms) {
    const n = await go(region, room);
    if (!n) {
      absent.push(room);
      continue;
    }
    check(n.heard && n.told, 'nothing is known of ' + room);
    for (const q of [...(n.sounds || []), ...n.heard.sounds, ...n.heard.brush]) check(Snd.has(q.name), `${room} asks for ${q.name}, which nobody made`);
    const kind = Snd.airOf(n),
      loop = Snd.hangs(kind),
      hung = Snd.spots.filter(q => q.o.air && q.name === loop && hypot(q.p[0] - n.x, q.p[2] - n.z) < n.r);
    check(HALLS[kind], `the air of ${room} is ${kind}`);
    check(!loop || hung.length === 2, `${loop} hangs ${hung.length} times in ${room}`);
    check(Snd.airOf(n, [n.x, n.y, n.z]) === kind, 'he stands in ' + room + ' and it has another air');
    (airs[kind] = airs[kind] || []).push(room.split('.')[1]);
    const l = n.heard.sounds;
    check(l.length <= 4 && new Set(l.map(q => q.name)).size === l.length, 'too much to hear at ' + room);
    for (const q of [...l, ...n.heard.brush]) {
      check(q.p.every(Number.isFinite), q.name + ' is nowhere at ' + room);
      heard.add(q.name);
    }
    for (const q of l) check(hypot(q.p[0] - n.x, q.p[2] - n.z) < 70, q.name + ' is far from ' + room);
    if (!l.length && !(n.sounds || []).length) mute.push(room);
    report[room] = l.map(q => q.name).join(' ');
  }
  report['no voice in ' + region] = mute.join(' ') || 'none';
  report['air of ' + region] = Object.entries(airs).map(([k, l]) => k + ': ' + l.join(' ')).join(', ');
}
for (const h of Object.values(HEARD)) if (!heard.has(h[0])) report.never = (report.never || '') + ' ' + h[0];
// through a curtain and out again: once each time
const n = await go('kelp', 'kelp.curtains'),
  c = n.heard.brush.find(q => q.name === 'kelpPart');
check(c && Snd.brush.has(n), 'no curtain');
const played = [],
  play = Snd.play;
Snd.play = (name, o) => (played.push(name), play.call(Snd, name, o));
Snd.brush = new Map([[n, [{ ...c, in: false }]]]);
for (let i = -20; i <= 20; i++) {
  G.player.pos = [c.p[0] + i * 0.2, c.p[1], c.p[2]];
  Snd.brushT = 0;
  Snd.brushed(0.1);
}
Snd.play = play;
check(played.join() === 'kelpPart', 'a curtain sounded ' + played.length + ' times');
report.absent = absent.join(' ');
return report;
