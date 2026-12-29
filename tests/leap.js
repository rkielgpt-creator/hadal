// node tools/dry.mjs tests/leap.js --seed 112
// By the chart to any light he has lit (src/ui/lanterns.js): from open ground, from the pause and from beside another beacon, in the same region and in another, by a tap on
// the sheet and by the list. He arrives beside it, whole, with the game going on and no screen left over. Not from a fight, not from the air. On foot is still offered.
const check = (ok, why) => { if (!ok) throw Error(why + ` (${G.region}, ${G.home}, ${G.mode}, ${Layer.stack.map(l => l.el.className).join(' / ') || 'no screen'})`); };
window.STRICT = true;
await boot();
Work.ms = 100;
UI.start(true, 0, 112);
step(510);
G.pause = async () => {};
const p = G.player, buttons = el => [...el.querySelectorAll('button')], say = b => b.textContent.trim(),
  settle = async () => { for (let i = 0; i < 600 && (G.moving || Work.q.length || Work.waiting || World.jobs.size); i++) { if (!App.paused) G.update(1 / 60); await wait(4); } step(20); },
  open = async () => { for (let i = 0; i < 900 && !(Layer.top && Layer.top.el.classList.contains('charted') && Layer.top.el.classList.contains('ready')); i++) await wait(4); check(Layer.top && Layer.top.el.classList.contains('ready'), 'no chart'); return Layer.top.el; },
  chart = async region => { UI.chart(region); return open(); },
  press = (el, t) => { const b = buttons(el).find(b => say(b).startsWith(t)); check(b, `nothing called ${t}: ` + buttons(el).map(say).join(', ')); b.click(); },
  go = el => { const b = el.querySelector('button.go'); check(b, 'it does not offer to go: ' + el.textContent); b.click(); },
  beside = id => { const b = G.lit[id]; check(G.region === b.region && dist2(p.pos, b.p) < 3 && abs(p.pos[1] - b.p[1]) < 1.6, `not beside ${id}: ${p.pos.map(v => v.toFixed(1))} and ${b.p}`); check(G.mode === 'play' && !G.cut && !G.moving && !App.paused && !Layer.top, 'he cannot go on'); check(p.hp === p.maxHp && p.flask === p.maxFlask, 'not whole'); };
// three lights in open country, and the first shore
G.kindle(G.beacons.find(b => b.id === 'shoal.first'));
check(await G.travel('kelp', { land: true, seed: 112 }), 'no way to the kelp');
await settle();
const r = World.realm, tried = [];
for (let i = 0; r.front() && i < 80 && r.nodes.filter(n => n.rest).length < 3; i++) check(r.decide(...r.front()), 'the country does not grow');
for (const n of r.nodes.filter(n => n.rest).slice(0, 3)) {
  const at = { p: [n.x - sin(n.yaw) * 5, n.y, n.z - cos(n.yaw) * 5], yaw: n.yaw };
  await World.settle(at.p, false);
  G.put(at);
  await settle();
  const b = G.beacons.find(b => b.node === n.id);
  tried.push(n.tpl + (b ? '' : ' without one'));
  if (b && !G.lit[b.id]) { G.put({ p: [b.p[0] + 1.6, b.p[1], b.p[2]], yaw: 0 }); step(3); G.kindle(b); step(30); }
}
const mine = Object.keys(G.lit).filter(id => G.lit[id].region === 'kelp');
check(mine.length > 1, 'only ' + mine.length + ' lights: ' + tried.join(', '));
G.clearFoes();
const [a, b] = mine;
await G.toBeacon(a);
await settle();
G.clearFoes();
// all of them burn on the chart, where they stand
let e = await chart(), S = Chart.last.S, lamps = UI.lamps(S, Chart.data());
check(lamps.L.length === mine.length, `${lamps.L.length} burn of ${mine.length}`);
for (const l of lamps.L) { const at = S.at(G.lit[l.id].p[0], G.lit[l.id].p[2]); check(lamps.near(at[0] + 3, at[1], 1, 30).id === l.id && at.every(Number.isFinite), 'not where it stands: ' + l.id); check(at[0] > 0 && at[1] > 0 && at[0] < S.canvas.width && at[1] < S.canvas.height, 'off the sheet: ' + l.id); }
check(e.querySelector('.waters') && buttons(e.querySelector('.waters')).length === 2, 'no way to the other chart');
e.querySelector('.back').click();
// a tap on one asks; "Back" leaves everything as it was
const ask = async (id, from) => { UI.leap(id, from || (() => {})); const c = Layer.top.el; check(c.classList.contains('veil'), 'it does not ask'); return c; };
const pos = p.pos.slice();
press(await ask(b), 'Back');
check(dist2(p.pos, pos) < 0.01, 'moved without being told to');
// by the list, as with keys and pad
p.hp = 5; p.flask = 0;
e = await chart();
e.querySelector('.places').click();
let list = Layer.top.el;
check(list.querySelectorAll('[data-leap]').length === Object.keys(G.lit).length, 'not every light is in the list');
buttons(list).find(q => q.dataset.leap === b).click();
go(Layer.top.el);
await settle();
beside(b);
// from the pause, into another region
G.clearFoes();
UI.pause();
e = await chart();
press(e.querySelector('.waters'), UI.regionName('shoal'));
await wait(8);
check((await open()).querySelector('.places').hidden, 'a list of places for a region he is not in');
lamps = UI.lamps(Chart.last.S, Chart.data('shoal'));
check(lamps.L.some(l => l.id === 'shoal.first'), 'the first light does not burn on its chart');
UI.leap('shoal.first', () => Layer.top.el.querySelector('.back').click());
go(Layer.top.el);
await settle();
beside('shoal.first');
// from beside a beacon, back again
UI.beacon(G.beacons.find(q => q.id === 'shoal.first'));
step(5);
e = await chart('kelp');
UI.leap(a, () => e.querySelector('.back').click());
go(Layer.top.el);
await settle();
beside(a);
check(!UI.by, 'he still sits by the other');
// on foot is still offered, and lays the course
G.clearFoes();
e = await chart();
{ const plan = Guide.plan(Chart.data()), q = plan.places.find(q => q.kind === 'beacon' && hypot(q.x - G.lit[b].p[0], q.z - G.lit[b].p[2]) < 3); check(q, 'the needle does not know it'); }
e.querySelector('.back').click();
// not from a fight, not from the air, not from the bell
const f = await G.spawnFoe('gleaner', { x: p.pos[0] + 4, z: p.pos[2], yaw: 0, guest: true, trait: false });
step(4);
f.dormant = false;
f.roused = true;
check(/after you/.test(G.bound()), 'he may leave a fight: ' + G.bound());
let c = await ask(b);
check(!c.querySelector('button.go'), 'offered in a fight');
press(c, 'Back');
G.clearFoes();
check(!G.bound(), 'bound without a reason: ' + G.bound());
p.aloft = true;
check(G.bound(), 'he may leave the air');
p.aloft = false;
// the kept game comes back beside it
G.home = b;
await Save.now('test');
check(!App.err, App.err);
return `${mine.length} lights in the kelp (${tried.join(', ')}); by list, from the pause and from beside a beacon, there and back: all well`;
