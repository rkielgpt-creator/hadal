// node play.mjs <id> <tag> [tier] [moves] : what a player sees. The game's own camera, four blows; after each a picture as it lands and one a second later
import {boot} from './boot.mjs';import {LIB} from './lib.mjs';import fs from 'fs';import {execSync} from 'child_process';
const [,,id='chorister',tag='pl',q='2',moves='atk,atk,heavy']=process.argv;
const W=960,H=540;const g=await boot({w:W,h:H,q:+q});await g.page.evaluate(LIB);const names=[];const ev=(f,a)=>g.page.evaluate(f,a);
await g.page.exposeFunction('saveShot',(n,u)=>{const f=`/tmp/r/o/${tag}_${n}.jpg`;fs.writeFileSync(f,Buffer.from(u.split(',')[1],'base64'));names.push(f)});
await g.page.exposeFunction('say',(...a)=>console.log(...a.map(x=>typeof x==='string'?x:JSON.stringify(x))));
await ev(async([id,moves,taa])=>{R.noTaa=!taa;
 const f=await stage(id,0,30,{seed:5});G.cine=null;if(id==='abbess'&&f.intro){f.intro();for(let i=0;i<900&&f.state==='intro';i++)stepFrame(1)}
 G.veils=G._veils;stepFrame(20);f.hp=f.maxHp=4000;f.stanceMax=1e9;G.lock=f;if(G.setLock)G.setLock(f);
 const pic=async n=>{if(taa)for(let i=0;i<5;i++){R.render(G.player.pos);stepFrame(1)}R.render(G.player.pos);await saveShot(n,App.cv.toDataURL('image/jpeg',.9))};
 let k=0;for(const m of moves.split(',')){let a=f.hp,hit=0;for(let t=0;t<5&&!hit;t++){G.player.hp=9999;const d=dist2(f.pos,G.player.pos),want=(f.r||.5)+1.15;if(d>want+.4||d<want-.5)G.put({p:vadd(f.pos,vmul(dirY(yawOf(f.pos,G.player.pos)),want)),yaw:yawOf(G.player.pos,f.pos)});G.player.yaw=yawOf(G.player.pos,f.pos);G.player.st=G.player.stam=999;G.player.press(m);for(let i=0;i<70;i++){stepFrame(1);if(f.hp<a-.01){hit=1;break}}}
  stepFrame(taa?1:6);await pic('p'+k+'a');stepFrame(34);await pic('p'+k+'b');k++}
},[id,moves,+(process.env.TAA||0)]);
execSync(`montage ${names.join(' ')} -tile 2x -geometry 800x450+3+3 /tmp/r/o/${tag}.jpg`);await g.close();
