import {boot,HELP} from './boot.mjs';
import {execSync} from 'child_process';
const tag=process.argv[2]||'c',ids=(process.argv[3]||'chorister,hermit,hollow,mourner').split(',');
const g=await boot({w:800,h:600});await g.page.evaluate(HELP);
const ev=(f,a)=>g.page.evaluate(f,a);const names=[];const shot=async n=>{n=tag+'_'+n;await g.shot(n);names.push(n)};
await ev(()=>{window.look=(d=.9,f=.55)=>{ // stare at the biggest wound
 let b=null;for(const h of F.hides||[])for(const w of h.w)if(w.on&&(!b||w.L*w.D>b.L*b.D))b=w;if(!b)return null;
 G.cine={t:0,d:1e9,f:()=>{const p=b.world([0,0,0]),n=b.h.turnWorld(b.bone,b.nn);const m=vnorm([n[0],Math.max(-.1,n[1])*.6+.12,n[2]]);return{p:vmad(p,m,d),l:p.slice(),f,dof:0}}};return [b.kind,b.matter,b.L,b.W,b.D,b.wet]};
 window.hitAt=(h,side,heavy)=>{const f=F,c=f.core(),p=[c[0],c[1]+h,c[2]-.1];const d=[side,-.25*side,.2];const a=vadd(c,[0,h,-1.4]);
  const e={who:G.player,a0:vmad(a,d,-.5),b0:vadd(vmad(a,d,-.5),[0,0,1.6]),a1:vmad(a,d,.5),b1:vadd(vmad(a,d,.5),[0,0,1.6]),kind:'cut',power:heavy?1.7:1,ed:[0,1,0],dt:.05,blade:u=>vlerp(a,vadd(a,[0,0,1.6]),u)};
  Wounds.swing(e);const r=f.hurt(1,1,{p,dir:[0,0,1],swing:vnorm(d),by:G.player,heavy});Wounds.still(1/60);Wounds.finish();G.stop=0;return r};});
for(const id of ids){
 let r=await ev(async id=>{const f=await stage(id);G.player.pos[2]-=3;stepFrame(100);f.hp=9999;f.stanceMax=1e9;
  G.lights=(o=>function(d){o.call(this,d);R.lights&&0})(G.lights);
  const r=[hitAt(.15,1,true)];stepFrame(6);window.__l=look(1.1,.6);return [r,f.kindName,!!f.hides,f.hides&&f.hides.length,window.__l]},id);
 console.log(id,JSON.stringify(r));await shot(id+'a');
 r=await ev(()=>{hitAt(-.1,-1,true);stepFrame(10);hitAt(.3,-1,false);stepFrame(60);return look(1.0,.6)});console.log(JSON.stringify(r));await shot(id+'b');
 await ev(()=>{Wounds.burn(F,vadd(F.core(),[0,.1,-.25]),.45,1);stepFrame(4);G.cine.f=()=>{const c=F.core();return{p:vadd(c,[.8,.35,-2.3]),l:c,f:.75}}});await shot(id+'c');
}
execSync(`montage ${names.map(n=>n+'.jpg').join(' ')} -tile 3x -geometry 640x480+3+3 ${tag}.jpg`);
await g.close();
