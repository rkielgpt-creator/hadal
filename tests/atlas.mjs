// node tests/atlas.mjs [seed count] [--compare]
// Trace every room of completed charts, including maps larger than the
// render window, using the actual floor and chart code without a GPU.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { HOME, load, sizes } from '../tools/genload.mjs';
const files = ['world/world', 'world/chart', 'world/guide', 'ui/chart'];
const source = files.map(p => fs.readFileSync(HOME + '/src/' + p + '.js', 'utf8')).join('\n');
const core = load(',atlas(G, Save, UI, Logbook, Restless) {' + source + '\nreturn {World, Chart, Guide};}');
core.setSizes(sizes());
const G = { player: {pos:[0,0,0]}, lit: {}, slain: {ondrel:1}, curtains: [], beacons: [] };
const {World, Chart, Guide} = core.atlas(G, { part() {} }, {}, { mark() {} }, { mark() {} });
Object.assign(World, { live:new Map(), realms:{}, old:{walk:World.walk}, shut:()=>false });
Chart.far = 112;
let places = 0, paths = 0, longest = 0, loops = 0;
const bad = [];
const compare = process.argv.includes('--compare');
const previous = compare && load(',chart(UI){' + fs.readFileSync(HOME+'/v/5c41b48487/js/ui/chart.js','utf8') + '\nreturn {field:Chart.field, lines:F=>[0,0.7,1.55,2.6,3.9,5.5,7.4,9.6,12.2].map(v=>chartContour(F,v))};}').chart({});
const times = [[],[]];
const lineTimes = [[],[]];
let samples = 0, points = 0;
function compareFloor(D, fast, i) {
  const results = [];
  for (const k of i % 2 ? [0,1] : [1,0]) {
    const start = performance.now();
    results[k] = (k ? Chart : previous).field(D, fast);
    times[k].push(performance.now()-start);
  }
  const [a,b] = results;
  for (const key of ['W','H','c','gx','gz']) assert.equal(a[key],b[key]);
  assert(Buffer.from(a.f.buffer).equals(Buffer.from(b.f.buffer)), 'chart field changed on '+D.region+' '+i);
  samples += a.f.length;
  if (!fast) {
    const paths = [];
    for (const k of i % 2 ? [0,1] : [1,0]) {
      const start = performance.now();
      paths[k] = k ? core.runAll(Chart.contours(b)) : previous.lines(a);
      lineTimes[k].push(performance.now()-start);
    }
    for (const level of paths[0]) for (const path of level) points += path.length;
    assert.deepEqual(paths[0], paths[1], 'contour changed on '+D.region+' '+i);
  }
}
for (const region of ['shoal', 'parish', 'kelp']) {
  World.region = G.region = region;
  for (let seed = 0; seed < +(process.argv[2] || 15); seed++) {
    const M = World.realms[region] = new core.Realm(region, seed), random = new core.Chance(seed + 1234);
    while (true) {
      const open = M.nodes.flatMap(n => n.doors.filter(o=>o.to<0).map(o=>[n,o]));
      if (!open.length) break;
      const [n, o] = random.pick(open), choices = M.offer(n, o);
      const c = M.decide(n, o, random.int(0, choices.length - 1));
      if (c.join) loops++;
    }
    for (const n of M.nodes) n.seen = n.been = 1;
    const initial = M.nodes[0];
    G.player.pos = region === 'shoal' ? [0,0,0] : [initial.x,0,initial.z];
    const D = World.chart(region), plan = Guide.plan(D);
    if (compare) {
      compareFloor(D,false,paths);
      compareFloor(D,true,paths);
    }
    const unreachable = plan.places.filter(q => q.kind === 'room' && !Number.isFinite(q.m));
    if (unreachable.length) bad.push([region,seed,...unreachable.map(q => q.name)]);
    const last = plan.places.filter(q=>Number.isFinite(q.m)).sort((a,b)=>b.m-a.m)[0];
    assert(last && Guide.set(plan, last));
    const path = Guide.field.flood.path(plan.here);
    assert(path.length && path.every(p=>plan.map.cost[plan.map.cell(...p)]));
    longest = Math.max(longest, last.m);
    places += plan.places.length;
    paths++;
  }
}
console.log({ places, paths, longest: Math.ceil(longest), loops, failures:bad.length });
assert.deepEqual(bad.slice(0,6), []);

if (compare) {
  const med = a => a.sort((x,y)=>x-y)[Math.floor(a.length/2)].toFixed(2);
  console.log({ samples, points, contoursMs:lineTimes.map(med), engravingMs:times.map(t=>med(t.filter((_,i)=>i%2===0))),
    routeFieldMs:times.map(t=>med(t.filter((_,i)=>i%2===1))) });
}
