// node chips.mjs <tag> [tier=2] <matter,matter…|gob> : what flies off each stuff, in the air close by and as it lies. SEC2: when it is looked at lying
import {boot} from './boot.mjs';import {LIB} from './lib.mjs';import fs from 'fs';import {execSync} from 'child_process';
const [,,tag='ch',q='2',ms='bone,shell']=process.argv;const E=process.env;const W=+(E.W||640),H=+(E.H||480);
const g=await boot({w:W,h:H,q:+q});await g.page.evaluate(LIB);const ev=(f,a)=>g.page.evaluate(f,a);
await g.page.exposeFunction('saveShot',(n,u)=>{fs.writeFileSync(`/tmp/r_impact/o/${n}.jpg`,Buffer.from(u.split(',')[1],'base64'))});
await g.page.exposeFunction('say',(...a)=>console.log(...a.map(x=>typeof x==='string'?x:JSON.stringify(x))));
await ev(()=>{R.noTaa=true;G.clearFoes();G.cine=null});const files=[];
for(const m of ms.split(',')){
 await ev(async([m,base,lamp,n])=>{resetSeed(4);const X=-1.0,Z=30.5;G.put({p:[X-3,0,Z-3],yaw:0});for(let k=0;k<20;k++)G.update(1/60);await warm(X,Z);Chip.t.fill(0);const y=World.height(X,Z);STUDIO=lamp;const O=[X,y+1.0,Z];
  if(m==='gob'){let H0=window.GH;if(!H0){const f=await stage('chorister',X+3,Z+3);H0=window.GH=f.hides[0];f.dormant=true;G.clearFoes()}Debris.gobs(H0,()=>[X+rnd(-.03,.03),y+1.0,Z+rnd(-.03,.03)],[.25,.3,.1],n,.05,[1,0,.4])}
  else for(let i=0;i<n;i++)Debris.throwChips([X+rnd(-.04,.04),y+1.0+rnd(-.04,.04),Z+rnd(-.04,.04)],[.25,.3,.1],m,1,null,[1.5,.2,.6]);
  const mid=(low)=>{const c=[0,0,0];let k=0;for(let i=0;i<CHIPS;i++)if(Chip.t[i]>0){const p=[Chip.p[i*3],Chip.p[i*3+1],Chip.p[i*3+2]];for(let q=0;q<3;q++)c[q]+=p[q];k++}return c.map(v=>v/(k||1))};
  for(let i=0;i<4;i++)G.update(1/60);let c=mid();camAt([c[0]+.05,c[1]+.12,c[2]-.5],c,.55);await saveShot(base+'_0',snap(1));
  for(let i=0;i<100;i++)G.update(1/60);
  // the place where most of them lie together, on a stone
  let best=[X,y,Z],bn=-1;for(let i=0;i<CHIPS;i++)if(Chip.t[i]>0){const p=[Chip.p[i*3],Chip.p[i*3+1],Chip.p[i*3+2]];let k=0;for(let j=0;j<CHIPS;j++)if(Chip.t[j]>0&&Math.hypot(p[0]-Chip.p[j*3],p[2]-Chip.p[j*3+2])<.16)k++;if(Lying.at(p[0],p[2])>World.height(p[0],p[2])+.02)k+=2;if(k>bn){bn=k;best=p}}
  c=best;camAt([c[0]+.05,c[1]+.33,c[2]-.38],c,.4);await saveShot(base+'_1',snap(1));camAt([c[0]+.3,c[1]+1.7,c[2]-2.6],c,.42);await saveShot(base+'_2',snap(1));STUDIO=0;
 },[m,`${tag}_${m}`,+(E.LAMP||.7),+(E.N||14)]);for(const i of [0,1,2])files.push(`/tmp/r_impact/o/${tag}_${m}_${i}.jpg`)}
execSync(`montage ${files.join(' ')} -tile 3x -geometry ${W}x${H}+3+3 -quality 92 /tmp/r_impact/o/${tag}.jpg`);
await g.close();
