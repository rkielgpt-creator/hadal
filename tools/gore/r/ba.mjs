// node rev.mjs <id> <tag> [tier] [moves] : what a real fight leaves on a creature. Hits are the hero's own moves. Row 1: the blow, seen from the side. Row 2: the
// creature after it, three-quarter, 3 m and 5 m. Row 3: the largest wounds from close by, in the game's own light with a soft lamp.
import {boot} from './boot.mjs';import {LIB} from './lib.mjs';import fs from 'fs';import {execSync} from 'child_process';
const [,,id='chorister',tag='rev',q='2',moves='atk,atk,heavy',lamp='.55']=process.argv;
const W=960,H=600;const g=await boot({w:W,h:H,q:+q});await g.page.evaluate(LIB);const names=[];const ev=(f,a)=>g.page.evaluate(f,a);
await g.page.exposeFunction('saveShot',(n,u)=>{const f=`/tmp/r/o/${tag}_${n}.jpg`;fs.writeFileSync(f,Buffer.from(u.split(',')[1],'base64'));names.push(f)});
await g.page.exposeFunction('say',(...a)=>console.log(...a.map(x=>typeof x==='string'?x:JSON.stringify(x))));
await ev(()=>{window.shot=async(n,k=1)=>{await saveShot(n,snap(k))};R.noTaa=true});
await ev(async([id,moves,lamp])=>{
 const f=await stage(id,0,30,{seed:5});G.cine=null;if(id==='abbess'&&f.intro){f.intro();for(let i=0;i<900&&f.state==='intro';i++)stepFrame(1)}
 stepFrame(20);f.hp=f.maxHp=4000;f.stanceMax=1e9;const tall=Math.max(1.5,(f.core()[1]-World.height(f.pos[0],f.pos[2]))*1.5);
 const side=(d,h,a=1.25)=>{const c=f.core(),y=yawOf(f.pos,G.player.pos)+a;camAt([c[0]+Math.sin(y)*d,World.height(f.pos[0],f.pos[2])+h,c[2]+Math.cos(y)*d],vadd(c,[0,.05,0]),.75)};
 let k=0;for(const m of moves.split(',')){let a=f.hp,hit=0;for(let t=0;t<5&&!hit;t++){G.player.hp=9999;const d=dist2(f.pos,G.player.pos),want=(f.r||.5)+1.15;if(d>want+.4||d<want-.5)G.put({p:vadd(f.pos,vmul(vnorm([G.player.pos[0]-f.pos[0],0,G.player.pos[2]-f.pos[2]]),want)),yaw:yawOf(G.player.pos,f.pos)});G.player.yaw=yawOf(G.player.pos,f.pos);G.player.press(m);for(let i=0;i<80;i++){G.update(1/60);if(f.hp<a){hit=1;break}}}
  if(k<3){stepFrame(5);STUDIO=lamp*.7;side(3.1,1.5);await shot('h'+k+'a');}else stepFrame(5);
  k++;stepFrame(k<3?26:14);if(k===3){side(3.1,1.5);await shot('h2b')}}
 calmOf(f);G.player.press=()=>{};stepFrame(30);f.update=()=>{};stepFrame(2);const c=f.core(),g0=World.height(f.pos[0],f.pos[2]),y=yawOf(f.pos,G.player.pos);STUDIO=lamp*.8;
 for(const [n,d,h,a] of [['a',2.6,1.35,.55],['b',2.1,1.2,-.6]]){camAt([c[0]+Math.sin(y+a)*d,g0+h,c[2]+Math.cos(y+a)*d],[c[0],g0+tall*.5,c[2]],.7);await shot('z'+n)}
},[id,moves,+lamp]);
execSync(`montage ${names.join(' ')} -tile 3x -geometry 640x400+3+3 /tmp/r/o/${tag}.jpg`);await g.close();
