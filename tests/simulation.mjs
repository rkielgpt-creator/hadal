// node tests/simulation.mjs [paired runs=3]
// Check identical gameplay against 0.5, on the same generated maps in the
// same JS engine. Timings compare these CPU kernels, not display frame rates.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { HOME, load, envField, sizes } from '../tools/genload.mjs';

const runs = Number(process.argv[2] ?? 3);
const gen = load(',segD,SILT'), shore = envField();
gen.setSizes(sizes());
function simulation(dir) {
  const scripts = ['core/math', 'game/game', 'game/camera', 'game/doors', 'world/world', 'world/stream'];
  const code = scripts.map(name => fs.readFileSync(dir + name + '.js', 'utf8')).join('\n');
  return vm.runInThisContext(`(function({hullD,lockAt,segD,SILT}){
    const Save={part(){}}, Bus={on(){}}, matchMedia=()=>({matches:false}), Snd={listen(){}}, FX={},
      Stage={w:393,h:852}, Input={touch:true}, R={setCamera(...args){this.cam=args}};
    ${code}
    return {G,World,n1,Stage,R};
  })`)(gen);
}
const old = simulation(HOME + '/v/9e6aa27d13/js/'), next = simulation(HOME + '/src/');
const both = [old,next], rand = new gen.Chance(413);
const sample = n => (rand.rnd() * 2 - 1) * n;
const pairs = (a,b) => assert.deepStrictEqual(a,b);
const timings = {};
function measure(name, fn) {
  if (!runs) return;
  const data = [[],[]];
  for (let k = -1; k < runs; k++) {
    const got = [];
    for (const j of k%2 ? [1,0] : [0,1]) {
      const start = process.cpuUsage();
      got[j] = fn(both[j]);
      const { user, system } = process.cpuUsage(start);
      if (k >= 0) data[j].push((user+system)/1000);
    }
    pairs(...got);
  }
  timings[name] = data.map(a=>+a.sort((x,y)=>x-y)[a.length>>1].toFixed(2));
}

// Includes negative cells, collisions in the direct-mapped cache, seed
// wraparound, consecutive values that coalesce and values one ULP apart.
const noise = Float64Array.from({length:131072}, (_,i) =>
  Math.sin(i * 1.3) * 2 + (i % 113) * 0.02 + Math.floor(i / 113) / 60);
for (const x of [0,256,-256,-1,-257,2**31-1,2**32-1,2**53,Number.MAX_VALUE]) {
  for (const offset of [0,1,-1,0.25,Number.EPSILON]) {
    for (const p of [x+offset, -(x+offset)]) pairs(old.n1(p), next.n1(p));
  }
}
for (const x of noise) pairs(old.n1(x),next.n1(x));
measure('wind', ({n1})=>{
  let y=0;
  for (let k=0;k<12;k++) for (let i=0;i<noise.length;i++) y+=n1(noise[i]);
  return y;
});

const xyz = () => [sample(2),sample(1),sample(2)];
const strikes = Array.from({length:5000}, (_,i) => {
  const a = xyz(), b = i%13 ? xyz() : a;
  const caps = Array.from({length:1 + i%12}, (_,j)=>{
    const p=xyz();
    return [p, (i+j)%7 ? xyz() : p, 0.15+sample(0.15),j%5?'arm':'bell'];
  });
  return [a,b,i%5 ? xyz() : a,i%5 ? xyz() : b,caps,0.16];
});
for (const args of strikes) {
  const was = old.G.sweep(...args), is = next.G.sweep(...args);
  // it now says as well which of the lines was struck
  if (is) {
    assert(args[4].includes(is.cap) && is.cap[3]===is.part);
    delete is.cap;
  }
  pairs(was,is);
}
measure('strikes', ({G})=>{
  let y=0;
  for (const args of strikes) y += G.sweep(...args)?.s || 0;
  return y;
});

const stats = { strikes:strikes.length, noise:noise.length+90, moves:0, views:0, visits:0, layouts:[] };
const input = {cx:0.03,cy:0.0001};
function view({G,Stage,R}, p, i) {
  G.player.pos = G.player.rig.P[1] = p;
  G.player.lock = i%19 < 8 ? {pos:[p[0]+2,p[1],p[2]-3],tall:1} : null;
  Stage.w = i%2 ? 393 : 852;
  Stage.h = i%2 ? 852 : 393;
  G.camera(1/60,1/60,input);
  return R.cam;
}
for (const region of ['shoal','parish','kelp']) {
  const realm = new gen.Realm(region,112), baked = region==='shoal';
  if (baked) realm.baseField=shore;
  while (realm.front()) realm.decide(...realm.front());
  for (const n of realm.nodes) for (const o of n.doors) if (o.to<0) realm.decide(n,o);
  const site = baked ? realm.nodes[1] : realm.nodes.find(n=>n.kind==='fight');
  const focus = [site.x,site.y,site.z], base = baked && {...realm.nodes[0],def:{shut:()=>false}};
  for (const {G,World:W} of both) {
    W.live.clear();
    W.jobs.clear();
    W.sq.clear();
    Object.assign(W, {realm,nodes:realm.nodes,baseNode:base,baked:baked?shore.solids:null,
      h:baked?shore.h:null,hd:shore.meta.heightDim});
    G.cam = { yaw:0, pitch:0.12, dist:4.2, f:focus.slice(), d:4.2, idle:0, side:0.34 };
    G.player = {pos:focus, rig:{P:[]},sp:1,cast:{}};
    G.beacons = [{act:true,p:focus},{act:false,p:focus}];
    G.curtains = [{closed:true,nx:0,nz:1,p:focus,w:2}];
  }
  for (const n of old.World.wanted(focus,48)) {
    const {solids,grids,flames}=gen.runAll(gen.buildNode(realm,n.id));
    for (const {World:W} of both) {
      const tile = {n,r:{solids,grids,flames}};
      W.live.set(n.id,tile);
      W.plant(tile);
    }
  }
  for (const {World:W} of both) W.gather(focus);
  const A = old.World, B = next.World;
  pairs(A.solids,B.solids);
  stats.layouts.push([region,realm.nodes.length,A.live.size,A.solids.length]);
  const moves = Array.from({length:12288}, (_,i) => {
    const s = A.solids[i % A.solids.length], near = i % 6;
    const x = near ? site.x+sample(15) : s[0]+sample(s[2]);
    const z = near ? site.z+sample(15) : s[1]+sample(s[2]);
    return [x,z,i%257 ? 0.5+sample(0.4) : 12];
  });
  for (const [i,[x,z,r]] of moves.entries()) {
    const p = [x,A.height(x,z),z];
    pairs(p[1],B.height(x,z));
    pairs(A.walk(x,z),B.walk(x,z));
    pairs(A.collide(x,z,r),B.collide(x,z,r));
    stats.moves++;
    if (i%12===0) {
      pairs(view(old,p,i/12),view(next,p,i/12));
      stats.views++;
    }
  }
  for (const n of realm.nodes) for (let i=0;i<16;i++) {
    const p = [n.x+sample(30),0,n.z+sample(30)];
    pairs(A.at(p[0],p[2])?.id,B.at(p[0],p[2])?.id);
    const ids = W=>W.wanted(p).map(q=>q.id);
    pairs(ids(A),ids(B));
    pairs(ids(A).filter(i=>!A.live.has(i)), B.wanted(p,58,true).map(n=>n.id));
    stats.visits++;
  }
  // Appending then removing a breakable must bypass stale static bins.
  for (const W of [A,B]) W.solids.push([site.x+0.1,site.z,2]);
  pairs(A.collide(site.x,site.z,0.5),B.collide(site.x,site.z,0.5));
  for (const W of [A,B]) W.solids.pop();
  measure(region+' motion', ({World:W})=>{
    let v=0;
    for (const [x,z,r] of moves) {
      const q=W.collide(x,z,r);
      v+=q[0]+q[1]+W.height(q[0],q[1]);
    }
    return v;
  });
  measure(region+' camera', env=>{
    const G = env.G;
    G.cam = { yaw:0, pitch:0.12, dist:4.2, f:focus.slice(), d:4.2, idle:0, side:0.34 };
    let v=0;
    for (let i=0;i<3000;i++) {
      const [x,z]=moves[i];
      v+=view(env,[x,0,z],i)[0][0];
    }
    return v;
  });
  measure(region+' streaming', ({World:W})=>{
    let v=0;
    for (let i=0;i<3000;i++) {
      const n=realm.nodes[i%realm.nodes.length], p=[n.x,0,n.z];
      v+=(W.at(n.x,n.z)?.id || 0)+W.wanted(p).length;
    }
    return v;
  });
}
// Escape from an unusually large collider can push an actor through the
// boundary of a padded square. The second collider has to be checked too.
for (const {World:W,G} of both) {
  W.live.clear();
  W.walk = () => -100;
  W.baked = [[0,0,20],[21,0,1],...Array.from({length:100},()=>[32,10,0.1])];
  W.gather([1,0,0]);
  G.curtains = G.beacons = [];
}
const B = next.World;
assert.equal(B.blockers(1,0,0.5).length,1);
pairs(old.World.collide(1,0,0.5), B.collide(1,0,0.5));
assert.equal(B.blockers(1,0,10),B.solids);
B.solids.push([2,0,2]);
assert.equal(B.blockers(1,0,0.5),B.solids);
B.gather([100,0,100]);
assert.equal(B.blockers(1,0,0.5).length,0);
console.log(stats);
if (runs) console.log('Median CPU ms [0.5, current]',timings);
