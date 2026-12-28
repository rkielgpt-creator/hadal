// node tools/dry.mjs tests/course.js --seed 112
globalThis.Path2D ||= class { moveTo(){} lineTo(){} closePath(){} bezierCurveTo(){} rect(){} };
const check = (ok, message) => { if (!ok) throw Error(message); };
Regions.defs.shoal.land = false; // the old string of rooms with its forks, as in a descent begun before there was open country
await boot();
Work.ms = 100;
UI.start(true, 0, 314159);
step(515);
G.pause = async () => {};
G.kindle(G.beacons.find(b => b.id === 'shoal.first'));
check(await G.followCurrent(), 'current');
await App.follow;
step(16);
const realm = World.realm;
while (realm.front() && !realm.front()[1].fork) check(realm.decide(...realm.front()), 'reached fork');
const [n, o] = realm.front(), at = { p: [o.ax - o.ux*4, o.y, o.az - o.uz*4], yaw: o.yaw };
await World.settle(at.p, false);
G.put(at);
step(18);
await Promise.all(World.jobs.values());
const before = realm.nodes.length, choice = World.fork?.heads;
const D = Chart.data(), A = Guide.plan(D);
const available = A.places.filter(q => Number.isFinite(q.m));
check(A.places.filter(q => q.name === 'The first fathom').every(q => q.m === Infinity), 'shortcut leaked through the jaw');
check(available.some(q => q.fork), 'cannot point at a fork');
check(choice && choice.every(c => !A.places.some(q => q.x === c.x && q.z === c.z)), 'preview on chart');
const target = available.filter(q => q.kind === 'room').sort((a,b) => b.m - a.m)[0];
check(target?.m > 8, 'no room to return to');
await UI.chart();
const chart = Layer.top.el;
chart.querySelector('.places').click();
const list = Layer.top.el;
check(list.classList.contains('gazette'), 'cannot open places');
const find = (screen, word) => [...screen.querySelectorAll('.main button')].find(b => b.querySelector('span').firstChild.textContent === word && !b.disabled);
find(list, target.name).click();
check(Layer.top.el === chart && !chart.querySelector('.setcourse').hidden, 'course not set');
check(Guide.pin?.key === target.key, 'wrong destination');
check(World.fork?.heads === choice && realm.nodes.length === before, 'spent a choice');
Layer.back();
step(5);
check(Guide.tip?.m > 0, 'no direction');
const points = Guide.field.flood.path(Guide.field.map.cell(at.p[0],at.p[2]));
check(points.length > 15 && points.every(a => a.every(Number.isFinite)), 'missing route geometry');
const pin = JSON.stringify(Guide.pin);
await Save.now('guide');
await G.restart();
check(Save.resume(0), 'no course save');
await G.resume();
await App.follow;
step(21);
await Guide.pending;
step(12);
check(JSON.stringify(Guide.pin) === pin && Guide.tip?.m > 0, 'lost the course on reload');
await UI.chart();
Layer.top.el.querySelector('.setcourse').click();
check(!Guide.pin && !Guide.field, 'could not clear');
Layer.back();
const resumed = Guide.plan(Chart.data());
check(Guide.set(resumed, resumed.places.find(q => q.key === target.key)), 'cannot set a second course');
const [u,v] = Guide.field.map.point(Guide.field.q.cell);
Guide.refresh(Guide.state());
const superseded = Guide.pending;
Guide.clear();
await superseded;
check(!Guide.pin && !Guide.field, 'a stale job restored a cancelled course');
check(Guide.set(resumed, resumed.places.find(q => q.key === target.key)), 'could not resume steering');
await World.settle([u, 0, v], false);
G.put({p:[u, World.height(u,v), v]});
step(24);
await Guide.pending;
step(12);
check(!Guide.pin && !Guide.tip, 'still asking the player to travel after arrival');
// A direct road and a much longer path around it. A locked curtain forces
// the return, then a second curtain leaves two disconnected islands.
const ways = [
  { line: [[0,0], [30,0]], w: 2 },
  { line: [[0,0], [0,25], [30,25], [30,0]], w: 2 },
], testData = { bounds: [-2,-2,32,27], ways, rooms: [], seals: [] };
const route = () => {
  const map = Guide.floor(testData, Chart.field(testData, true));
  const f = Guide.flood(map,0,0), k = map.cell(30,0);
  return { m: f.distance(k), points: f.path(k) };
};
check(route().m < 32, 'missed shortcut');
testData.seals.push({ex:15,ez:0,ux:1,uz:0,w:2});
const detour = route();
check(detour.m > 70 && detour.points.some(p => p[1] > 24), 'ignored gate');
testData.seals.push({ex:15,ez:25,ux:1,uz:0,w:2});
check(!route().points.length, 'crossed water');
const basin = { bounds: [0,0,32,32], ways: [], rooms: [{x:16,z:16,r:15,
  distance: (x,z) => abs(hypot(x-16,z-16)-10)-4 }] };
const map = Guide.floor(basin,Chart.field(basin,true)), around = Guide.flood(map,6,16).path(map.cell(26,16));
check(around.length > 30 && around.every(([x,z]) => hypot(x-16,z-16)>6.3), 'crossed a hole');
return {course:'ok', target:target.name, m:round(target.m), detour:round(detour.m)};
