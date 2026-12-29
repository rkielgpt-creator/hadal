// node tools/dry.mjs tests/navigation.js --seed 112
// The dry page has no layout or canvas paths. Test the chart's data,
// projection, cache and controls without trying to inspect painted pixels.
globalThis.Path2D ||= class {
  moveTo() {}
  lineTo() {}
  closePath() {}
  bezierCurveTo() {}
  rect() {}
};
// Reserve a world seed before background asset work can consume random numbers.
const seed = World.dice();
World.dice = () => seed;
const check = (ok, msg) => {
  if (!ok) throw new Error(msg + ' at ' + World.node?.tpl + ' (world ' + seed + ')');
};
const key = (code, type) => {
  for (const t of type ? [type] : ['keydown', 'keyup']) dispatchEvent(new Event(t, { code }));
};
const settle = async at => {
  await World.settle(at.p, false);
  G.put(at);
  step(18);
  await Promise.all(World.jobs.values());
};
const reload = async () => {
  const id = World.node.id, home = G.home;
  check(G.still(), 'cannot save in place');
  await Save.now('navigation');
  await G.restart();
  check(Save.resume(0), 'no save');
  await G.resume();
  await App.follow;
  step(18);
  await Promise.all(World.jobs.values());
  check(G.home === home && World.realm.seed === seed && World.node.id === id, 'lost position');
};
const menu = f => {
  const card = Layer.top?.el.querySelector('.bearings');
  check(card && App.paused && Layer.stack.length === 1, 'no bearings dialog');
  const buttons = [...card.querySelectorAll('.acts button')];
  check(buttons.length === f.options.length + 1 && buttons.at(-1).textContent === 'Step back', 'wrong actions');
  const directions = f.options.length === 3 ? ['Left', 'Ahead', 'Right'] : ['Left', 'Right'];
  f.options.forEach((q, i) => {
    const b = buttons[i];
    check(q.id === f.heads[q.index].seed && b.textContent.includes(Story.heading(q)), 'wrong heading');
    check(b.querySelector('b').textContent === directions[i] && (!i || f.options[i - 1].angle > q.angle), 'reversed bearings');
    check(q.metres > 0 && Number.isFinite(q.rise) && b.querySelector('small').textContent.includes(q.metres + ' m'), 'no distance');
    check(b.querySelector('small').textContent.includes('Beacon') === !!q.rest, 'wrong beacon hint');
  });
  return buttons;
};
const dismissed = f => {
  check(!Layer.top && !App.paused && World.fork === f && f.o.to < 0, 'cancel consumed an offer');
  check(!Input.q.length && G.useO === f.action, 'cancel lost the prompt or queued an action');
};
const closed = f => {
  check(!World.fork && !UI.forks.length && !UI.el.forks.children.length, 'headings left behind');
  check(!f.options.some(q => R.tiles.has('mist' + q.index)), 'mist left behind');
  check(!G.offers.includes(f.action) && G.useO !== f.action, 'stale prompt');
};
const chart = () => Chart.data('shoal');
const open = (D, o) => D.open.some(q => q.x === o.ex && q.z === o.ez);
const hasRoom = (D, n) => D.rooms.some(r => r.id === n.id && r.x === n.x && r.z === n.z);

Regions.defs.shoal.land = false; // the old string of rooms with its forks, as in a descent begun before there was open country
await boot();
Work.ms = 100;
UI.start(true, 0);
step(510);
G.pause = async () => {};
G.kindle(G.beacons.find(b => b.id === 'shoal.first'));
check(await G.followCurrent(), 'current failed');
await App.follow;
step(16);

// Skip long corridors. Enter the first fork through the ordinary frame loop.
const M = World.realm;
while (M.front() && !M.front()[1].fork) check(M.decide(...M.front()), 'no onward route');
check(M.front(), 'no fork on this route');
const [n, o] = M.front();
await settle({ p: [o.ax - 5 * o.ux, o.y, o.az - 5 * o.uz], yaw: o.yaw });
const fork = World.fork, count = M.nodes.length;
check(fork?.o === o && fork.options.length >= 2, 'no choices');
const preview = JSON.stringify(fork.options);
check(UI.forks.length === fork.options.length && fork.options.every(q => R.tiles.has('mist' + q.index)), 'missing hints');
const before = chart();
check(hasRoom(before, n) && open(before, o), 'missing chart exit');
check(fork.heads.every(h => !before.rooms.some(r => r.x === h.x && r.z === h.z)), 'chart leaked a preview');

// Walk the final metres. The unfinished apron must have a real floor even
// before we have chosen what lies beyond it.
const distance = () => hypot(G.player.pos[0] - o.ax, G.player.pos[2] - o.az);
key('KeyW', 'keydown');
for (let i = 0; i < 130 && distance() > 0.7; i++) {
  step();
  check(abs(G.player.pos[1] - o.y) < 1, 'player left the apron floor');
}
key('KeyW', 'keyup');
step(15);
check(distance() < 1 && World.fork === fork && M.nodes.length === count, 'walking spent the offer or missed the fork');
check(G.useO === fork.action && G.useA === 'Choose a path' && !UI.el.use.classList.contains('off'), 'no use prompt');

// Use via keyboard, tap and gamepad. Neither cancel path may spend the choice.
key('KeyE');
step();
const first = menu(fork);
check(document.activeElement === first[0], 'no default keyboard focus');
key('Escape');
dismissed(fork);
Input.device('touch');
UI.el.use.click();
menu(fork).at(-1).click();
dismissed(fork);
const buttons = Array.from({ length: 16 }, (_, i) => ({ pressed: i === 0 }));
navigator.getGamepads = () => [{ connected: true, mapping: 'standard', buttons, axes: [0, 0, 0, 0] }];
step();
menu(fork);
buttons[0].pressed = false;
await wait(25);
buttons[1].pressed = true;
for (let i = 0; i < 30 && Layer.top; i++) await wait(5);
delete navigator.getGamepads;
dismissed(fork);

// Quit with no commitment, then use the saved choices. The menu is sorted by
// angle. Selecting the second proposal must use its identity, not its screen row.
await reload();
check(!G.offers.includes(fork.action), 'old action survived restart');
check(World.fork && JSON.stringify(World.fork.options) === preview, 'preview changed on reload');
check(chart().stamp === before.stamp, 'chart changed on reload');
const f = World.fork, wanted = f.heads[1];
G.use();
const actions = menu(f);
actions[f.options.findIndex(q => q.index === 1)].click();
check(!Layer.top && !App.paused, 'menu stayed open');
closed(f);
const c = World.nodes[f.o.to];
check(c === wanted && c.from === n.id && World.nodes.length === count + 1, 'wrong branch built');
actions[f.options.findIndex(q => q.index === 0)].click();
check(World.nodes.length === count + 1 && f.o.to === c.id, 'double click built another room');
await Promise.all(World.jobs.values());
check(World.live.has(c.id) && Life.on.has(c.id), 'chosen room did not stream');
const at = World.start(c.id);
await settle(at);
check(World.node === c && c.been && World.walk(at.p[0], at.p[2]) < 0, 'cannot enter the choice');

const after = chart(), line = Realm.line(c), field = Chart.field(after);
check(hasRoom(after, c) && !open(after, f.o) && after.stamp !== before.stamp, 'old exit remains on chart');
for (const [x, z] of line) {
  const i = round((x - field.gx) / field.c), j = round((z - field.gz) / field.c);
  check(field.f[j * field.W + i] < 0, 'gap on chart');
  check(World.walk(x, z) < 0, 'gap on the chosen road at ' + [x, z]);
}
await UI.chart('shoal');
const sheet = Chart.last?.S, screen = Layer.top?.el;
check(App.paused && screen?.classList.contains('ready') && sheet?.D.stamp === after.stamp, 'chart not ready');
const [x, y] = sheet.at(c.x, c.z);
check(x > 0 && y > 0 && x < sheet.canvas.width && y < sheet.canvas.height, 'destination off chart');
screen.querySelector('.all').click();
screen.querySelector('.near').click();
key('Escape');
check(!Layer.top && !App.paused && UI.Bk.drawn.shoal === after.rooms.length, 'cannot leave chart');

// Go far enough to evict both tiles. The chart and the saved graph must
// survive without any live room objects. Then stream the same path back in.
const heights = () => line.map(([x, z]) => World.height(x, z));
const floor = heights();
check(await G.toBeacon('shoal.first'), 'return to first light');
step(18);
check(!World.live.has(n.id) && !World.live.has(c.id) && !Life.on.has(c.id), 'rooms not evicted');
check(chart().stamp === after.stamp && hasRoom(chart(), c), 'evicted room vanished from chart');
await reload();
check(!Chart.last && UI.Bk.drawn.shoal === after.rooms.length, 'chart session did not restore');
check(chart().stamp === after.stamp && World.nodes[n.id].doors[c.fd].to === c.id, 'saved route changed');
const restored = World.nodes[c.id];
check(restored.seed === c.seed && restored.tpl === c.tpl && restored.been, 'lost chosen destination');
await settle(at);
check(World.node === restored && World.live.has(c.id) && Life.on.has(c.id), 'revisit failed');
check(heights().every((h, i) => abs(h - floor[i]) < 0.001), 'path elevation changed');
return { navigation: 'ok', seed, fork: n.tpl, choices: f.options.length, selected: c.tpl, chartRooms: after.rooms.length };
