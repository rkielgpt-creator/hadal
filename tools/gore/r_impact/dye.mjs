// node dye.mjs <tag> [tier] <kinds> : what each liquid does on shallow water, from where the player looks. SEC, D, LAMP
import {boot} from './boot.mjs';import {LIB} from './lib.mjs';import fs from 'fs';import {execSync} from 'child_process';
const [,,tag='dy',q='2',kinds='blood']=process.argv;const E=process.env;const W=+(E.W||800),H=+(E.H||560),SEC=(E.SEC||'0.5,2,6').split(',').map(Number);
const g=await boot({w:W,h:H,q:+q});await g.page.evaluate(LIB);const ev=(f,a)=>g.page.evaluate(f,a);
await g.page.exposeFunction('saveShot',(n,u)=>{fs.writeFileSync(`/tmp/r_impact/o/${n}.jpg`,Buffer.from(u.split(',')[1],'base64'))});
await g.page.exposeFunction('say',(...a)=>console.log(...a.map(x=>typeof x==='string'?x:JSON.stringify(x))));
await ev(()=>{R.noTaa=true;G.clearFoes();G.cine=null});const files=[];
for(const kd of kinds.split(',')){await ev(async([kd,SEC,base,D,lamp,amt])=>{resetSeed(4);
  if(!window.WET){let b=null;for(let z=14;z<52;z+=.5)for(let x=-12;x<=12;x+=.5){let m=-1e9,s=0;for(let a=0;a<12;a++)for(const r of [.5,1.1,1.6]){const h=World.height(x+Math.sin(a*.5236)*r,z+Math.cos(a*.5236)*r);m=Math.max(m,h)}if(m<-.05){const d=Math.hypot(x,z-32);const k=-d+Math.min(0,(m+.4)*2);if(!b||k>b[2])b=[x,z,k,m]}}WET=b;say('water at',b)}
  const [X,Z]=WET;G.put({p:[X-2.5,0,Z-2.5],yaw:0});for(let i=0;i<30;i++)G.update(1/60);BloodWater.wipe();const s=spillOf(kd);
  // a stroke's worth: a line of drops of all sizes, and one place where much came down
  for(let i=0;i<9;i++)BloodWater.cloud(X-.6+i*.15+rnd(-.05,.05),Z+rnd(-.25,.25),rnd(.02,.09)*amt,s);BloodWater.cloud(X+.15,Z,.16*amt,s);
  let t=0;for(let j=0;j<SEC.length;j++){while(t<SEC[j]){G.update(1/60);t+=1/60}STUDIO=lamp;camAt([X+.2,1.25*D/1.8,Z-D],[X+.05,-.05,Z+.05],.62);await saveShot(base+'_'+j,snap(1));STUDIO=0}say(kd,'plumes',BloodWater.by.length)},[kd,SEC,`${tag}_${kd}`,+(E.D||1.8),+(E.LAMP||0),+(E.AMT||1)]);for(let i=0;i<SEC.length;i++)files.push(`/tmp/r_impact/o/${tag}_${kd}_${i}.jpg`)}
execSync(`montage ${files.join(' ')} -tile ${SEC.length}x -geometry ${E.CW||640}x+2+2 -quality 92 /tmp/r_impact/o/${tag}.jpg`);await g.close();
