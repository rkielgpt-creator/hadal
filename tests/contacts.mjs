// node tools/dry.mjs tests/contacts.mjs --seed 112
// Compare real blade contacts and their ordered effects with 0.6. Poison
// the extra Chorister bones before posing to detect any read-before-write.
import assert from 'node:assert/strict';
import fs from 'node:fs';

export default async function ({js}) {
  const sample = dir => js(`
    const blockers = World.blockers;
    return (() => {
      const trace = [], event = name => (...args) => trace.push([name,...args]);
      const FX = {sparks:event('sparks'), dust:event('dust'), add:event('add'), flames:[]},
        Snd = {play:event('sound')}, G = {shake:event('shake')}, Input = {},
        WallMarks = {groove:event('groove')}, Spill = {burst:event('burst')},
        Debris = {throwChips:event('chips'), pieces:[], things:[]};
      const rng = new Chance(8510), rnd = (a,b) => a + rng.rnd()*(b-a);
      const solids = Array.from({length:600}, () => [rnd(-44,44),rnd(-44,44),rnd(.05,2),rnd(.2,3)]);
      const World = {solids, blockers, solidIndex:{all:solids,n:solids.length,cells:new Map()}};
      ${fs.readFileSync(new URL('../' + dir + 'core/clash.js',import.meta.url), 'utf8')}
      Clash.floor = () => {};
      let candidates = 0;
      for (let i=0; i<360; i++) {
        const x = i%5 ? rnd(-32,32) : (i%9-4)*8, z = rnd(-24,24), y = rnd(0,2);
        const tip = [x,y,z], hilt = i%13 ? [x-1.5,y+0.2,z+0.3] : tip;
        const p = {hits:{},pos:hilt,recoil:{v:0}};
        // Temporarily append a breakable after building the static bins.
        if (i%30===1) solids.push([x,z,.2,3,'wood']);
        FX.flames = [0,0.17,0.18,3].map(d=>({p:[x,y+d,z],s:.08}));
        Debris.pieces = [0,.02,.13,.25,4].map(d=>({t:1,x:[x-d,y+d,z],v:[0,0,0],w:[0,0,0],r:.11}));
        const args = [p,hilt,[x-.2,y,z-.1],hilt,tip,1/60,i%2];
        Clash.edge(...args);
        Clash.edge(...args); // same swing must not hit a wall or piece twice
        candidates += World.blockers(x,z,1.6).length;
        trace.push([p.recoil,FX.flames,Debris.pieces]);
        if (i%30===1) solids.pop();
      }
      return {trace,candidates,all:360*solids.length};
    })();`);
  const a = await sample('v/3483cb1d46/js/'), b = await sample('src/');
  assert.deepEqual(b.trace,a.trace);
  assert(b.candidates < b.all);
  const poses = await js(`
    let calls = 0;
    const original = Chorister.prototype.extras;
    Chorister.prototype.extras = function (...args) {
      const {P,R,n} = this.rig;
      if (n !== 60) throw Error('unexpected choir layout');
      for (let i=22;i<n;i++) P[i] = R[i] = undefined;
      original.apply(this,args);
      for (let i=22;i<n;i++) {
        if (!P[i]?.every(Number.isFinite) || !R[i]?.every(Number.isFinite))
          throw Error('missing attachment '+i);
      }
      calls++;
    };
    await boot();
    UI.start(true,0,112); step(525); await App.follow;
    G.put({p:[0,0,52],yaw:0}); step(60);
    return calls;
  `);
  assert(poses > 0);
  console.log({swings:360,candidates:b.candidates,all:b.all,poses});
}
