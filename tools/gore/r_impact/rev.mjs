// node rev.mjs <id> <tag> [tier] [moves] : what a real fight leaves on a creature. Hits are the hero's own moves. Row 1: the blow, seen from the side. Row 2: the
// creature after it, three-quarter, 3 m and 5 m. Row 3: the largest wounds from close by, in the game's own light with a soft lamp.
import {boot} from './boot.mjs';import {LIB} from './lib.mjs';import fs from 'fs';import {execSync} from 'child_process';
const [,,id='chorister',tag='rev',q='2',moves='atk,atk,heavy',lamp='.55']=process.argv;
const W=960,H=600;const g=await boot({w:W,h:H,q:+q});await g.page.evaluate(LIB);const names=[];const ev=(f,a)=>g.page.evaluate(f,a);
await g.page.exposeFunction('saveShot',(n,u)=>{const f=`/tmp/r_impact/o/${tag}_${n}.jpg`;fs.writeFileSync(f,Buffer.from(u.split(',')[1],'base64'));names.push(f)});
await g.page.exposeFunction('say',(...a)=>console.log(...a.map(x=>typeof x==='string'?x:JSON.stringify(x))));
await ev(()=>{window.shot=async(n,k=1)=>{await saveShot(n,snap(k))};R.noTaa=true});
await ev(async([id,moves,lamp])=>{
 const f=await stage(id,0,30,{seed:5});G.cine=null;if(id==='abbess'&&f.intro){f.intro();for(let i=0;i<900&&f.state==='intro';i++)stepFrame(1)}
 stepFrame(20);f.hp=f.maxHp=4000;f.stanceMax=1e9;const tall=Math.max(1.5,(f.core()[1]-World.height(f.pos[0],f.pos[2]))*1.5);
 const side=(d,h,a=1.25)=>{const c=f.core(),y=yawOf(f.pos,G.player.pos)+a;camAt([c[0]+Math.sin(y)*d,World.height(f.pos[0],f.pos[2])+h,c[2]+Math.cos(y)*d],vadd(c,[0,.05,0]),.75)};
 let k=0;for(const m of moves.split(',')){let a=f.hp,hit=0;for(let t=0;t<5&&!hit;t++){G.player.hp=9999;const d=dist2(f.pos,G.player.pos),want=(f.r||.5)+1.15;if(d>want+.4||d<want-.5)G.put({p:vadd(f.pos,vmul(vnorm([G.player.pos[0]-f.pos[0],0,G.player.pos[2]-f.pos[2]]),want)),yaw:yawOf(G.player.pos,f.pos)});G.player.yaw=yawOf(G.player.pos,f.pos);G.player.press(m);for(let i=0;i<80;i++){G.update(1/60);if(f.hp<a){hit=1;break}}}
  if(k<3){stepFrame(5);STUDIO=lamp*.7;side(3.1,1.5);await shot('h'+k+'a');}else stepFrame(5);
  k++;stepFrame(k<3?26:14);if(k===3){side(3.1,1.5);await shot('h2b')}}
 // it is left standing, and the hero steps out of the picture
 calmOf(f);G.player.press=()=>{};const P0=G.player.pos.slice(),fw=vnorm([P0[0]-f.pos[0],0,P0[2]-f.pos[2]]),y=Math.atan2(fw[0],fw[2]);G.put({p:[f.pos[0]-fw[0]*7+fw[2]*2.5,0,f.pos[2]-fw[2]*7-fw[0]*2.5],yaw:y+Math.PI});
 stepFrame(70);f.update=()=>{};stepFrame(2);const L=wounds().sort((a,b)=>b.L*b.D-a.L*a.D);say(id,'wounds',L.length,'inside',f.hides[0].def.inside&&(f.hides[0].def.inside.is||f.hides[0].def.inside),'blood',f.hides[0].def.blood.is);
 for(const w of L.slice(0,4)){const i=winfo(w);say(i.kind,i.matter,'bone',i.bone,'L',i.L,'W',i.W,'D',i.D,'lean',i.lean,'bones',i.bones,JSON.stringify(i.reach))}
 const c=f.core(),g0=World.height(f.pos[0],f.pos[2]);STUDIO=lamp*.6;
 const at=(d,h,a)=>camAt([c[0]+Math.sin(y+a)*d,g0+h,c[2]+Math.cos(y+a)*d],[c[0],g0+tall*.6,c[2]],.7);
 at(1.7+tall*.6,1.5,.4);await shot('m0');at(1.7+tall*.6,1.4,-.5);await shot('m1');at(3.4+tall*.6,1.9,.1);STUDIO=0;await shot('m2');
 // the best view of each: the way it faces, but never from under the floor, and from wherever nothing stands in between
 const clear=(w,d,el,az)=>{view(w,d,el,az,.5);const p=w.world([0,0,0]),q=CAM.pos;let r=0;for(let i=1;i<=6;i++){const m=vlerp(p,q,i/6);if(m[1]<World.height(m[0],m[2])+.05)r+=3}
  for(const h of f.hides)for(let v=0;v<h.an.n;v+=7){const x=h.posed(v),t=vdot(vsub(x,p),vsub(q,p))/(d*d);if(t>.12&&t<1&&vdist(x,vlerp(p,q,t))<.05*(1-t)+.012)r++}return r};
 STUDIO=lamp;for(let i=0;i<Math.min(3,L.length);i++){const w=L[i],d=Math.max(.34,w.L*3.2);let best=null;for(const el of [12,35,55])for(const az of [90,270,45,135,0]){const r=clear(w,d,el,az)+el*.05;if(!best||r<best[0])best=[r,el,az]}clear(w,d,best[1],best[2]);await shot('w'+i)}
},[id,moves,+lamp]);
execSync(`montage ${names.join(' ')} -tile 3x -geometry 640x400+3+3 /tmp/r_impact/o/${tag}.jpg`);await g.close();
