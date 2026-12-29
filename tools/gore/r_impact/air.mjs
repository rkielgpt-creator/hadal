// node air.mjs <tag> [tier=2] [kinds=blood] : one stroke through nothing: only the liquid it throws, near (D1) and from where the player looks (D2)
import {boot} from './boot.mjs';import {LIB} from './lib.mjs';import fs from 'fs';import {execSync} from 'child_process';
const [,,tag='air',q='2',kinds='blood']=process.argv;const E=process.env;const W=+(E.W||800),H=+(E.H||500),FR=(E.FR||'1,3,5,8,12,18').split(',').map(Number);
const g=await boot({w:W,h:H,q:+q});await g.page.evaluate(LIB);const ev=(f,a)=>g.page.evaluate(f,a);
await g.page.exposeFunction('saveShot',(n,u)=>{fs.writeFileSync(`/tmp/r_impact/o/${n}.jpg`,Buffer.from(u.split(',')[1],'base64'))});
await g.page.exposeFunction('say',(...a)=>console.log(...a.map(x=>typeof x==='string'?x:JSON.stringify(x))));
await ev(()=>{R.noTaa=true;G.clearFoes();G.cine=null});const names=[];
for(const kd of kinds.split(',')){const base=`${tag}_${kd}`;
 await ev(async([kd,FR,base,lamp,seed,D1,D2,pw,sp,bg])=>{resetSeed(seed||3);G.put({p:[9,0,24],yaw:0});for(let i=0;i<40;i++)G.update(1/60);
  const O=[0,World.height(0,30)+1.35,30];Spill.n=0;Beads.t.fill(0);Spill.sheets.length=0;Spill.films.forEach(f=>f.on=false);Haze.n=0;
  const k=Spill.id(kd),dir=vnorm([.86,-.5,.12]),v=vmul(dir,sp),n=vnorm([-.75,.15,-.6]),back=vnorm([-.93,.1,-.35]),pl=vnorm(vcross(dir,back));let last=-1;const N=14;

  const step=2;let done=0;let at=0;
  const cut=j0=>{for(let i=j0;i<j0+N/2;i++)last=Spill.cast(last,k,vadd(O,vmul(dir,-.2+.4*i/(N-1))),v,n,back,pl,pw)};
  cut(0);Spill.sheet(vadd(O,vmul(dir,-.2)),vnorm(vadd(vmul(dir,.8),vadd(n,[0,.3,0]))),kd,pw);G.update(1/60);cut(N/2);at=1;
  for(let i=0;i<FR.length;i++){while(at<FR[i]){G.update(1/60);at++}
   STUDIO=lamp;camAt(vadd(O,[.12,.12,-D1]),vadd(O,[.12,-.02,0]),.75);await saveShot(base+'_n'+String(i).padStart(2,'0'),snap(1));
   if(D2){camAt(vadd(O,[.3,.9,-D2]),vadd(O,[0,-.1,0]),.75);await saveShot(base+'_f'+String(i).padStart(2,'0'),snap(1))}STUDIO=0}
  say(kd,'beads',Spill.n,'sheets',Spill.sheets.length,'haze',Haze.n)},[kd,FR,base,+(E.LAMP||0),+(E.SEED||0),+(E.D1||1.15),+(E.D2===undefined?4:E.D2),+(E.PW||1.1),+(E.SP||9),0]);names.push(base)}
for(const n of names){const files=[];for(const c of (+(E.D2===undefined?4:E.D2)?['n','f']:['n']))for(let i=0;i<FR.length;i++)files.push(`/tmp/r_impact/o/${n}_${c}${String(i).padStart(2,'0')}.jpg`);execSync(`montage ${files.join(' ')} -tile ${E.COLS||3}x -geometry ${E.CW||640}x+2+2 -quality 92 /tmp/r_impact/o/${n}.jpg`);if(!E.KEEP)for(const f of files)fs.unlinkSync(f)}
await g.close();
