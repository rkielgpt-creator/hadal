// node haze.mjs <tag> [tier] <kinds> : only the cloud that hangs after a blow, close by
import {boot} from './boot.mjs';import {LIB} from './lib.mjs';import fs from 'fs';import {execSync} from 'child_process';
const [,,tag='hz',q='2',kinds='blood']=process.argv;const E=process.env;const W=+(E.W||800),H=+(E.H||600),FR=(E.FR||'4,10,20,35,55,80').split(',').map(Number);
const g=await boot({w:W,h:H,q:+q});await g.page.evaluate(LIB);const ev=(f,a)=>g.page.evaluate(f,a);
await g.page.exposeFunction('saveShot',(n,u)=>{fs.writeFileSync(`/tmp/r_impact/o/${n}.jpg`,Buffer.from(u.split(',')[1],'base64'))});
await g.page.exposeFunction('say',(...a)=>console.log(...a.map(x=>typeof x==='string'?x:JSON.stringify(x))));
await ev(()=>{R.noTaa=true;G.clearFoes();G.cine=null});const files=[];
for(const kd of kinds.split(',')){await ev(async([kd,FR,base,seed,D,pw,taa])=>{resetSeed(seed);G.put({p:[9,0,24],yaw:0});for(let i=0;i<30;i++)G.update(1/60);Haze.n=0;const O=[0,World.height(0,30)+1.2,30],s=spillOf(kd);
  camAt(vadd(O,[.1,.25,-D]),vadd(O,[.12,0,0]),.7);if(taa){R.noTaa=false;snap(6)}
  Spill.mist(O,vnorm([.8,.25,.2]),s,pw,true);let at=0;for(let i=0;i<FR.length;i++){while(at<FR[i]){G.update(1/60);at++;if(taa)snap(1)}await saveShot(base+'_'+i,snap(1))}say(kd,'haze',Haze.n);R.noTaa=true},[kd,FR,`${tag}_${kd}`,+(E.SEED||3),+(E.D||1.5),+(E.PW||1.2),+(E.TAA||0)]);for(let i=0;i<FR.length;i++)files.push(`/tmp/r_impact/o/${tag}_${kd}_${i}.jpg`)}
execSync(`montage ${files.join(' ')} -tile ${E.COLS||3}x -geometry ${E.CW||640}x+2+2 -quality 93 /tmp/r_impact/o/${tag}.jpg`);await g.close();
