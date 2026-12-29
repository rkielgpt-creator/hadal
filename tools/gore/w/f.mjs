import {boot,HELP} from './boot.mjs';import {execSync} from 'child_process';
const [,,mode,tag,q='2']=process.argv;const g=await boot({w:800,h:450,q:+q});await g.page.evaluate(HELP);
const ev=(f,a)=>g.page.evaluate(f,a);const names=[];const shot=async n=>{n=tag+'_'+n;await g.shot(n);names.push(n)};
await ev(()=>{window.hitAt=(h,side,heavy,dmg=1,up=-.3)=>{const f=F,c=f.core(),cz=c;const d=[side,up*side,.15];const a=vadd(c,[0,h,-1.5]);
  const e={who:G.player,a0:vmad(a,d,-.5),b0:vadd(vmad(a,d,-.5),[0,0,1.7]),a1:vmad(a,d,.5),b1:vadd(vmad(a,d,.5),[0,0,1.7]),kind:'cut',power:heavy?1.7:1,ed:[0,1,0],dt:.05,blade:u=>vlerp(a,vadd(a,[0,0,1.7]),u)};
  Wounds.swing(e);const r=f.hurt(dmg,1,{p:vadd(c,[0,h,-.2]),dir:[0,0,1],swing:vnorm(d),by:G.player,heavy});Wounds.still(1/60);Wounds.finish();G.stop=0;G.slowT=0;return r};
 window.ready=async(id,o)=>{const f=await stage(id,0,30,{seed:5,...o});for(let i=0;i<200&&!(f.hides&&f.hides.length);i++){stepFrame(2);await new Promise(r=>setTimeout(r,3))}f.update=(u=>function(dt){this.want&&(this.want.x=this.want.z=0);return u.call(this,dt)})(f.update);return f};});
if(mode=='spray'){ for(const id of ['chorister','hermit']){
 await ev(async id=>{const f=await ready(id);f.hp=f.maxHp=9999;f.stanceMax=1e9;G.player.pos[2]-=5;stepFrame(30);G.player.hp=9999;const c=F.core();cam(vadd(c,[-1.5,.35,-1.2]),vadd(c,[.25,.15,-.25]),.75);stepFrame(1);hitAt(.1,1,true);},id);
 for(const n of [1,4,6,10,18]){await ev(n=>stepFrame(n),n);await shot(id+n)}
}}
if(mode=='death'){ await ev(async()=>{await ready('chorister');G.player.pos[2]-=2.2;stepFrame(20);const c=F.core();cam(vadd(c,[-2.6,.9,-2.2]),vadd(c,[0,-.4,.2]),.8);hitAt(.1,1,true);hitAt(-.15,-1,true);hitAt(.2,-1,true,9999);});
 for(const n of [3,20,40,50,40,200]){await ev(n=>stepFrame(n),n);await shot('k'+names.length)}}
if(mode=='hero'){ await ev(async()=>{G.clearFoes();G.put({p:[0,0,30],yaw:0});const p=G.player;p.maxHp=1000;p.hp=1000;stepFrame(30);G.cine={t:0,d:1e9,f:()=>({p:vadd(p.pos,[-.9,1.5,1.9]),l:vadd(p.pos,[0,1.15,0]),f:.72})};stepFrame(2)});await shot('h0');
 await ev(()=>{const p=G.player;for(let i=0;i<3;i++){p.inv=0;GoreHero.hit(p,{kind:'heavy',from:[rnd(-1,1),0,33]})}stepFrame(3)});await shot('h1');
 await ev(()=>{const p=G.player;for(let i=0;i<8;i++){GoreHero.hit(p,{kind:'heavy',from:[rnd(-2,2),0,33]})}GoreHero.spatter(SPILLS.blood,vadd(p.pos,[0,1.4,1]),2);p.hp=120;stepFrame(60)});await shot('h2');
 await ev(()=>{const p=G.player;G.cine.f=()=>({p:vadd(p.pos,[-.35,1.55,1.05]),l:vadd(p.pos,[0,1.35,0]),f:.7});stepFrame(30)});await shot('h3');}
execSync(`montage ${names.map(n=>n+'.jpg').join(' ')} -tile ${mode=='hero'?2:3}x -geometry 640x360+3+3 ${tag}.jpg`);await g.close();
