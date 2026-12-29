// node floor.mjs <tag> [tier=2] [kinds=blood] : what lies on the ground: the spatter of a stroke, a pool as it spreads and dries. From above and from where the player stands
import {boot} from './boot.mjs';import {LIB} from './lib.mjs';import fs from 'fs';import {execSync} from 'child_process';
const [,,tag='fl',q='2',kinds='blood']=process.argv;const E=process.env;const W=+(E.W||800),H=+(E.H||600),SEC=(E.SEC||'0.8,4,30').split(',').map(Number);
const g=await boot({w:W,h:H,q:+q});await g.page.evaluate(LIB);const ev=(f,a)=>g.page.evaluate(f,a);
await g.page.exposeFunction('saveShot',(n,u)=>{fs.writeFileSync(`/tmp/r_impact/o/${n}.jpg`,Buffer.from(u.split(',')[1],'base64'))});
await g.page.exposeFunction('say',(...a)=>console.log(...a.map(x=>typeof x==='string'?x:JSON.stringify(x))));
await ev(()=>{R.noTaa=true;G.clearFoes();G.cine=null});const names=[];let n=0;const list=kinds.split(',');
for(const kd of list){const base=`${tag}_${kd}`;
 await ev(async([kd,SEC,base,lamp,i,views,sp])=>{resetSeed(3+i);const X=(i%2)*2.6-1.3,Z=30+Math.floor(i/2)*2.6;if(i===0){G.put({p:[X,0,Z-3],yaw:0});for(let k=0;k<40;k++)G.update(1/60)}
  const y=World.height(X,Z),O=[X-.5,y+1.15,Z];const k=Spill.id(kd),dir=vnorm([.8,-.35,.35]),v=vmul(dir,sp),n=vnorm([-.75,.15,-.6]),back=vnorm([-.93,.1,-.35]),pl=vnorm(vcross(dir,back));const KN={},EL=[],RD=[];let last=-1;const N=14;const hits=[];const add0=Stains.add;Stains.add=function(x,z,r,o){hits.push([x,z]);const q=(o&&o.kind)||'drop';KN[q]=(KN[q]||0)+1;if(q==='drop'){EL.push(o.long||1);RD.push(r)}return add0.call(this,x,z,r,o)};
  const cut=(j0,q)=>{for(let j=j0;j<j0+N/2;j++)last=Spill.cast(last,k,vadd(q,vmul(dir,-.2+.4*j/(N-1))),v,n,back,pl,1.2)};
  cut(0,O);G.update(1/60);cut(N/2,O);const def=Spill.kinds[k];Stains.pool(X+.55,Z-.75,.42,def,5);let t=0;let cx=0,cz=0,cn=0;
  for(let j=0;j<SEC.length;j++){while(t<SEC[j]){G.update(1/60);t+=1/60}STUDIO=lamp;if(j===0){Stains.add=add0;for(const q of hits){if(Math.hypot(q[0]-X-.55,q[1]-Z+.75)<.6)continue;cx+=q[0];cz+=q[1];cn++}cx/=cn||1;cz/=cn||1;EL.sort((a,b)=>a-b);RD.sort((a,b)=>a-b);const pc=(l,p)=>+(l[Math.floor(l.length*p)]||0).toFixed(3);say(kd,'marks',cn,'at',cx-X,cz-Z,KN,'long',[.1,.5,.9].map(p=>pc(EL,p)),'radius',[.1,.5,.9,.99].map(p=>pc(RD,p)))}
   if(views.includes('s')){const yy=World.height(cx,cz);camAt([cx,yy+1.5,cz-.45],[cx,yy,cz],.85);await saveShot(base+'_s'+j,snap(1))}
   if(views.includes('p')){const yy=World.height(cx,cz);camAt([cx-1.6,yy+2.2,cz-2.6],[cx,yy,cz],.75);await saveShot(base+'_p'+j,snap(1))}
   if(views.includes('m')){const yy=World.height(cx,cz);camAt([cx+.1,yy+.5,cz-.35],[cx+.1,yy,cz],.7);await saveShot(base+'_m'+j,snap(1))}
   if(views.includes('t')){camAt([X+.25,y+1.75,Z-.35],[X+.25,y,Z-.1],.85);await saveShot(base+'_t'+j,snap(1))}
   if(views.includes('o')){camAt([X+.2,y+1.2,Z-2.0],[X+.2,y,Z-.1],.7);await saveShot(base+'_o'+j,snap(1))}
   if(views.includes('c')){camAt([X+.55,y+.42,Z-1.35],[X+.55,y,Z-.72],.6);await saveShot(base+'_c'+j,snap(1))}STUDIO=0}
  say(kd,'beads',Spill.n)},[kd,SEC,base,+(E.LAMP||0),n++,E.VIEWS||'to',+(E.SP||9)]);names.push(base)}
for(const nm of names){const files=[];for(const c of (E.VIEWS||'to'))for(let i=0;i<SEC.length;i++)files.push(`/tmp/r_impact/o/${nm}_${c}${i}.jpg`);execSync(`montage ${files.join(' ')} -tile ${SEC.length}x -geometry ${E.CW||640}x+2+2 -quality 92 /tmp/r_impact/o/${nm}.jpg`);if(!E.KEEP)for(const f of files)fs.unlinkSync(f)}
await g.close();
