import {boot,HELP} from './boot.mjs';import {execSync} from 'child_process';const [,,id,how,tag,q='2']=process.argv;const g=await boot({w:560,h:400,q:+q});await g.page.evaluate(HELP);const ev=(f,a)=>g.page.evaluate(f,a);const names=[];
await ev(async([id,how])=>{const f=await stage(id,0,30,{seed:5});G.put({p:[1.6,0,28],yaw:0});for(let i=0;i<300&&!(f.hides&&f.hides.length);i++){stepFrame(2);G.player.hp=9999;await new Promise(r=>setTimeout(r,3))}
 f.dormant=false;const big={chorister:2.6,mourner:3.6,gleaner:4,hollow:3.2,hound:2.8}[id]||3;const c0=f.pos.slice();
 G.cine={t:0,d:1e9,f:()=>({p:[f.pos[0]-big*.75,f.pos[1]+big*.5,f.pos[2]-big*.8],l:[f.pos[0],f.pos[1]+big*.17,f.pos[2]],f:.75})};
 for(let i=0;i<3;i++)Wounds.open(f,[2,3,4][i],[rnd(-.2,.2),1.1+i*.15,.15],{size:1});
 f.hp=1;const h={p:f.core(),dir:[0,0,1],swing:[1,-.2,0],heavy:how=='hewn',by:G.player};
 if(how=='burnt'){f.burn=1;Wounds.burn(f,f.core(),.3,1);f.hp=0;f.die()}else{f.hp=0;f.die(h)}G.slowT=0},[id,how]);
for(const n of [15,40,40,45,40,50]){await ev(n=>stepFrame(n),n);await g.shot(tag+names.length);names.push(tag+names.length)}
console.log(id,how,await ev(()=>JSON.stringify([F.end,Object.keys(F.passed||{}),F.gone])));
execSync(`montage ${names.map(n=>n+'.jpg').join(' ')} -tile 6x -geometry 400x286+2+2 ${tag}.jpg`);await g.close();
