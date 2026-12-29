import {boot,HELP} from './boot.mjs';import {execSync} from 'child_process';const [,,id,tag,q='2']=process.argv;const g=await boot({w:640,h:480,q:+q});await g.page.evaluate(HELP);const ev=(f,a)=>g.page.evaluate(f,a);const names=[];
await ev(async id=>{const f=await stage(id,0,30,{seed:5});G.put({p:[0,0,26.5],yaw:0});for(let i=0;i<300&&!(f.hides&&f.hides.length);i++){stepFrame(2);G.player.hp=9999;await new Promise(r=>setTimeout(r,3))}
 if(id=='abbess'){f.intro();for(let i=0;i<1500&&f.state=='intro';i++)stepFrame(1)}
 for(let i=0;i<5;i++)Wounds.open(f,[2,3,1,4,2][i],[rnd(-.3,.3),1.2+i*.2,.2],{size:1.3});const big={ebb:5.5,abbess:9,hermit:4.6}[id]||3.4;
 G.cine={t:0,d:1e9,f:()=>({p:[f.pos[0]-big*(id=='abbess'?-.3:.55),f.pos[1]+big*.42,f.pos[2]-big*.8],l:[f.pos[0],f.pos[1]+big*.2,f.pos[2]],f:.85})};f.hp=0;f.die({p:f.core(),dir:[0,0,1],swing:[1,0,0]});G.slowT=0},id);
for(const n of (id=='abbess'?[60,100,60,25,60,70]:[20,60,40,40,15,15])){await ev(n=>stepFrame(n),n);await g.shot(tag+names.length);names.push(tag+names.length)}
execSync(`montage ${names.map(n=>n+'.jpg').join(' ')} -tile 6x -geometry 400x300+2+2 ${tag}.jpg`);await g.close();
