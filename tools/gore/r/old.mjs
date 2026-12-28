// node old.mjs <id> <tag> [tier] : wounds as they age, and burns. Row 1: a cut after 1 s, 15 s, 50 s. Row 2: burnt by fire, after .4 s, 5 s, 40 s
import {boot} from './boot.mjs';import {LIB} from './lib.mjs';import fs from 'fs';import {execSync} from 'child_process';
const [,,id='hermit',tag='old',q='2']=process.argv;
const W=800,H=500;const g=await boot({w:W,h:H,q:+q});await g.page.evaluate(LIB);const names=[];
await g.page.exposeFunction('saveShot',(n,u)=>{const f=`/tmp/r/o/${tag}_${n}.jpg`;fs.writeFileSync(f,Buffer.from(u.split(',')[1],'base64'));names.push(f)});
await g.page.exposeFunction('say',(...a)=>console.log(...a.map(x=>typeof x==='string'?x:JSON.stringify(x))));
await g.page.evaluate(async id=>{R.noTaa=true;window.shot=async n=>saveShot(n,snap(1));
 const f=await stage(id,0,30,{seed:5});G.cine=null;stepFrame(20);f.hp=f.maxHp=4000;f.stanceMax=1e9;calmOf(f);G.player.press=()=>{};
 const c=f.core(),toward=vnorm(vsub(G.player.pos,f.pos)),sd=vnorm(vcross([0,1,0],toward));G.put({p:vadd(f.pos,[4,0,-5]),yaw:0});
 const at=(h,s,k)=>slash(f,vadd(vmad(vmad(c,toward,.9),sd,s-.45),[0,h+k,0]),vadd(vmad(vmad(c,toward,.9),sd,s+.45),[0,h-k,0]),{heavy:1,power:1.4});
 at(.05,0,.12);stepFrame(1);f.update=()=>{};
 const L=()=>wounds().sort((a,b)=>b.L*b.D-a.L*a.D);const age=s=>{for(let i=0;i<s*12;i++)G.update(1/12)};
 const see=async(w,n)=>{STUDIO=.5;let best=null;const d=Math.max(.5,w.L*4.2);for(const el of [10,30,50])for(const az of [90,270,60,120]){view(w,d,el,az,.5);const y=CAM.pos[1]-World.height(CAM.pos[0],CAM.pos[2]);const p=w.world([0,0,0]),dir=vnorm(vsub(CAM.pos,p));let r=(y<.1?5:0)+el*.01;for(const h of f.hides)for(let v=0;v<h.an.n;v+=9){const x=h.posed(v),t=vdot(vsub(x,p),dir);if(t>.06&&t<d&&vlen(vsub(x,vmad(p,dir,t)))<.04)r+=.2}if(!best||r<best[0])best=[r,el,az]}view(w,d,best[1],best[2],.5);await shot(n)};
 stepFrame(60);let w=L()[0];say(id,L().length,w&&w.matter);if(!w)return;await see(w,'a1');age(14);await see(w,'a2');age(35);await see(w,'a3');
 const p=w.world([0,0,0]);Wounds.burn(f,p,.35,1);stepFrame(24);await see(w,'b1');age(5);await see(w,'b2');age(35);await see(w,'b3');
},id);
execSync(`montage ${names.join(' ')} -tile 3x -geometry 600x375+3+3 /tmp/r/o/${tag}.jpg`);await g.close();
