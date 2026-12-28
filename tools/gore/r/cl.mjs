// node cl.mjs <id> <tag> [tier] [moves] [n] : the largest wounds after some blows, each from 1.6 m, from close by, and from close by without what hangs from it
import {boot} from './boot.mjs';import {LIB} from './lib.mjs';import fs from 'fs';import {execSync} from 'child_process';
const [,,id='hermit',tag='cl',q='2',moves='atk,atk,heavy',n='3',lamp='0']=process.argv;
const W=960,H=600;const g=await boot({w:W,h:H,q:+q});await g.page.evaluate(LIB);const names=[];const ev=(f,a)=>g.page.evaluate(f,a);
await g.page.exposeFunction('saveShot',(n,u)=>{const f=`/tmp/r/o/${tag}_${n}.jpg`;fs.writeFileSync(f,Buffer.from(u.split(',')[1],'base64'));names.push(f)});
await g.page.exposeFunction('say',(...a)=>console.log(...a.map(x=>typeof x==='string'?x:JSON.stringify(x))));
await ev(()=>{window.shot=async(n,k=1)=>{await saveShot(n,snap(k))};R.noTaa=true});
await ev(async([id,moves,n,lamp])=>{
 const f=await stage(id,0,30,{seed:5});G.cine=null;if(id==='abbess'&&f.intro){f.intro();for(let i=0;i<900&&f.state==='intro';i++)stepFrame(1)}
 stepFrame(20);f.hp=f.maxHp=4000;f.stanceMax=1e9;
 let k=0;for(const m of moves.split(',')){let a=f.hp,hit=0;for(let t=0;t<5&&!hit;t++){G.player.hp=9999;const d=dist2(f.pos,G.player.pos),want=(f.r||.5)+1.15;if(d>want+.4||d<want-.5)G.put({p:vadd(f.pos,vmul(dirY(yawOf(f.pos,G.player.pos)),want)),yaw:yawOf(G.player.pos,f.pos)});G.player.yaw=yawOf(G.player.pos,f.pos);G.player.st=G.player.stam=999;G.player.press(m);for(let i=0;i<70;i++){stepFrame(1);if(f.hp<a-.01){hit=1;break}}}stepFrame(k<3?26:14);k++}
 calmOf(f);G.player.press=()=>{};const P0=G.player.pos.slice(),fw=vnorm([P0[0]-f.pos[0],0,P0[2]-f.pos[2]]);G.put({p:[f.pos[0]-fw[0]*7+fw[2]*2.5,0,f.pos[2]-fw[2]*7-fw[0]*2.5],yaw:0});
 stepFrame(70);f.update=()=>{};stepFrame(2);const L=wounds().sort((a,b)=>b.L*b.D-a.L*a.D);say(id,'wounds',L.length);
 const clear=(w,d,el,az)=>{view(w,d,el,az,.5);const p=w.world([0,0,0]),q=CAM.pos;let r=0;for(let i=1;i<=6;i++){const m=vlerp(p,q,i/6);if(m[1]<World.height(m[0],m[2])+.05)r+=3}
  for(const h of f.hides)for(let v=0;v<h.an.n;v+=7){const x=h.posed(v),t=vdot(vsub(x,p),vsub(q,p))/(d*d);if(t>.12&&t<1&&vdist(x,vlerp(p,q,t))<.05*(1-t)+.012)r++}return r};
 STUDIO=lamp;const draw=Tissue.draw;
 for(let i=0;i<Math.min(n,L.length);i++){const w=L[i],d=Math.max(.34,w.L*3.2);let best=null;for(const el of [12,35,55])for(const az of [90,270,45,135,0]){const r=clear(w,1.5,el,az)+el*.05;if(!best||r<best[0])best=[r,el,az]}
  say(winfo(w));clear(w,1.7,best[1],best[2]);await shot('a'+i);clear(w,d,best[1],best[2]);await shot('b'+i);Tissue.draw=()=>{};await shot('c'+i);Tissue.draw=draw}
},[id,moves,+n,+lamp]);
execSync(`montage ${names.join(' ')} -tile 3x -geometry 640x400+3+3 /tmp/r/o/${tag}.jpg`);await g.close();
