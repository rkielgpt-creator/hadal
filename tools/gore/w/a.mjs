import {boot} from './boot.mjs';
console.time('boot');const g=await boot();console.timeEnd('boot');
console.log(await g.page.evaluate(()=>{G.put({p:[0,0,52],yaw:0});stepFrame(55);return JSON.stringify(G.foes.map(f=>[f.kindName,f.pos.map(x=>+x.toFixed(1)),f.hp,f.state,!!f.hides,f.acts&&f.acts.length]))}));
console.time('r');await g.shot('fight');console.timeEnd('r');await g.close();
