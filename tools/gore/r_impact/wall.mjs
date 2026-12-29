// node wall.mjs <tag> [tier=2] [kinds=blood] : what strikes a stone standing upright. SEC: seconds; WHICH: which solid (by distance); LAMP
import {boot} from './boot.mjs';import {LIB} from './lib.mjs';import fs from 'fs';import {execSync} from 'child_process';
const [,,tag='wl',q='2',kinds='blood']=process.argv;const E=process.env;const W=+(E.W||800),H=+(E.H||700),SEC=(E.SEC||'0.6,5').split(',').map(Number);
const g=await boot({w:W,h:H,q:+q});await g.page.evaluate(LIB);const ev=(f,a)=>g.page.evaluate(f,a);
await g.page.exposeFunction('saveShot',(n,u)=>{fs.writeFileSync(`/tmp/r_impact/o/${n}.jpg`,Buffer.from(u.split(',')[1],'base64'))});
await g.page.exposeFunction('say',(...a)=>console.log(...a.map(x=>typeof x==='string'?x:JSON.stringify(x))));
await ev(()=>{R.noTaa=true;G.clearFoes();G.cine=null});const names=[];let n=0;const list=kinds.split(',');
for(const kd of list){const base=`${tag}_${kd}`;
 await ev(async([kd,SEC,base,lamp,i,views,sp,which])=>{resetSeed(3+i);const S=World.solids.filter(s=>s[2]>.3&&s[2]<2.6&&(s[3]===undefined||s[3]>2.2)).map(s=>({s,d:Math.hypot(s[0],s[1]-32)})).sort((a,b)=>a.d-b.d);if(i===0)say('solids',S.slice(0,9).map(o=>o.s.slice(0,4).map(v=>+(+v).toFixed(2))));
  const s=S[which%S.length].s;const to=vnorm([s[0]*1,0,s[1]-32]);const an=Math.atan2(-to[0],-to[2]);const N=[Math.sin(an),0,Math.cos(an)],T=[N[2],0,-N[0]];const P=[s[0]+N[0]*(s[2]+1.0),0,s[1]+N[2]*(s[2]+1.0)];const y=World.height(P[0],P[2]);
  G.put({p:[P[0]-T[0]*1.6,0,P[2]-T[2]*1.6],yaw:an+Math.PI});for(let k=0;k<50;k++)G.update(1/60);WallMarks.wipe();Stains.wipe();
  const k=Spill.id(kd),dir=vnorm(vadd(vmul(N,-1),vadd(vmul(T,.18),[0,.10,0]))),v=vmul(dir,sp),pl=vnorm(vcross(dir,[0,1,0])),back=vnorm(vadd(vmul(N,.3),T));let last=-1;const O=[P[0],y+1.35,P[2]],M=14;
  Spill.walls(O);
  for(let j=0;j<M;j++)last=Spill.cast(last,k,vadd(vadd(O,vmul(T,-.2+.4*j/(M-1))),[0,.25-.5*j/(M-1),0]),v,vnorm(vadd(vmul(N,-1),[0,.1,0])),back,vnorm([T[0]*.5,.8,T[2]*.5]),1.5);
  let t=0;for(let j=0;j<SEC.length;j++){while(t<SEC[j]){G.update(1/60);t+=1/60}STUDIO=lamp;
   // where most of it struck
   let cx=0,cy=0,cz=0,cn=0;const d=WallMarks.d;for(let q=0;q<WallMarks.n;q++){cx+=d[q*WALL_W];cy+=d[q*WALL_W+1];cz+=d[q*WALL_W+2];cn++}cx/=cn||1;cy/=cn||1;cz/=cn||1;if(!cn){cx=s[0]+N[0]*s[2];cz=s[1]+N[2]*s[2];cy=y+1.2}if(j===0)say(kd,'marks',cn,'at',[cx,cy,cz].map(v=>+v.toFixed(2)),'solid',s.slice(0,4));
   if(views.includes('w')){camAt([cx+N[0]*2.0-T[0]*.9,cy+.35,cz+N[2]*2.0-T[2]*.9],[cx-N[0]*.2,cy-.12,cz-N[2]*.2],.75);await saveShot(base+'_w'+j,snap(1))}
   if(views.includes('n')){camAt([cx+N[0]*.95-T[0]*.3,cy+.12,cz+N[2]*.95-T[2]*.3],[cx-N[0]*.2,cy-.05,cz-N[2]*.2],.7);await saveShot(base+'_n'+j,snap(1))}STUDIO=0}
 },[kd,SEC,base,+(E.LAMP||0),n++,E.VIEWS||'wn',+(E.SP||7),+(E.WHICH||0)]);names.push(base)}
for(const nm of names){const files=[];for(const c of (E.VIEWS||'wn'))for(let i=0;i<SEC.length;i++)files.push(`/tmp/r_impact/o/${nm}_${c}${i}.jpg`);execSync(`montage ${files.join(' ')} -tile ${SEC.length}x -geometry ${E.CW||640}x+2+2 -quality 92 /tmp/r_impact/o/${nm}.jpg`);if(!E.KEEP)for(const f of files)fs.unlinkSync(f)}
await g.close();
