// node tests/phone_probe.mjs
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
let now = 0, reset;
const R = {frame:0, main:{w:800,h:400}, shD:{w:256,h:256}, Q:{name:'high'}};
const frame = () => { R.frame++; now+=4; };
const App = {frame, LV:[0,1], lv:0}, G = {mode:'play'}, Layer = {top:null};
const env = {window:{}, R, App, G, Layer, performance:{now:()=>now}, document:{
  addEventListener:(k,f)=>{reset=f;}, removeEventListener:(k,f)=>{assert.equal(reset,f);reset=null;}
}};
vm.runInNewContext(fs.readFileSync(new URL('../tools/phone_probe.js',import.meta.url),'utf8'),env);
const p = env.window.hadalProbe;
const tick = (d=16) => { now+=d-4; App.frame(d/1000); };
tick();
for (let i=0; i<3750; i++) tick();
reset(); tick(10000);
Layer.top={}; tick(10000); Layer.top=null; tick(10000);
App.lv=1; R.main.w=400;
tick(80);
const [a,b]=p.stop();
assert.equal(a.p95,16);
assert.equal(a.fps,62.5);
assert.equal(a.cpuSubmitP95,4);
assert.equal(a.frames,3750);
assert.equal(a.meanShadowTexels,65536);
assert.equal(b.worst,80);
assert.equal(b.framesByLevel[1],1);
assert.equal(b.meanPixels,160000);
assert.equal(App.frame,frame);
assert.equal(reset,null);
console.log('timing windows, active play, resolution and cleanup passed');
