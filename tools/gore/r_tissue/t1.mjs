// node t1.mjs <tag> <id> [tier] [mode]: close-ups of tissue. mode: cut | crush | less
import {boot,HELP} from './boot.mjs';
import {execSync} from 'child_process';
const tag=process.argv[2]||'t',id=process.argv[3]||'hermit',q=+(process.argv[4]??2),mode=process.argv[5]||'cut';
const g=await boot({w:800,h:600,q});await g.page.evaluate(HELP);
const ev=(f,a)=>g.page.evaluate(f,a);const names=[];const shot=async n=>{n='o/'+tag+'_'+n;await g.shot(n);names.push(n)};
await ev(()=>{
 window.big=()=>{let b=null;for(const h of F.hides||[])for(const w of h.w)if(w.on&&(!b||w.L*w.D>b.L*b.D))b=w;return b};
 window.look=(b,d=.5,az=0,el=.15,f=.5)=>{G.cine={t:0,d:1e9,f:()=>{const p=b.world([0,0,0]),n=b.h.turnWorld(b.bone,b.nn);let m=vnorm([n[0],0,n[2]]);const c=Math.cos(az),s=Math.sin(az);m=vnorm([m[0]*c+m[2]*s,el,-m[0]*s+m[2]*c]);return{p:vmad(p,m,d),l:p.slice(),f,dof:0}}}};
 window.hitAt=(h,side,heavy,kind='cut',tilt=-.25)=>{const f=F,c=f.core(),p=[c[0],c[1]+h,c[2]-.1];const d=[side,tilt*side,.2];const a=vadd(c,[0,h,-1.4]);
  const e={who:G.player,a0:vmad(a,d,-.5),b0:vadd(vmad(a,d,-.5),[0,0,1.6]),a1:vmad(a,d,.5),b1:vadd(vmad(a,d,.5),[0,0,1.6]),kind,power:heavy?1.7:1,ed:[0,1,0],dt:.05,blade:u=>vlerp(a,vadd(a,[0,0,1.6]),u)};
  Wounds.swing(e);const r=f.hurt(1,1,{p,dir:[0,0,1],swing:vnorm(d),by:G.player,heavy});Wounds.still(1/60);Wounds.finish();G.stop=0;return r};
 window.tis=()=>{const k=[0,0,0];for(const x of Tissue.items)if(x.on)k[x.kind]++;return k.join('/')+' ch'+Tissue.chunks.filter(c=>c.on).length+' v'+TisBuf.nv+' sites'+Tissue.sites.filter(s=>s.on).length};
});
const r=await ev(async([id,mode])=>{const f=await stage(id);G.player.pos[2]-=3;stepFrame(100);f.hp=9999;f.stanceMax=1e9;if(mode==='less')Wounds.setLevel('less');
 hitAt(.15,1,true);if(mode==='crush'){stepFrame(3);const h=f.hides[0],w0=h.w.find(w=>w.on);const v=h.near(vadd(w0.c,[0.02,-.15,0]));for(const w of h.w)w.on&&w.kill&&0;const w=Wounds.open(f,h.an.dom?h.an.dom[v]:w0.bone,h.an.pos.subarray(v*3,v*3+3),{kind:'crush',size:1.5,mesh:0,dir:[0,0,1]});window.CR=w}
 stepFrame(3);const b=window.CR||big();window.WW=b;return [f.kindName,b&&[b.kind,b.matter,b.L,b.W,b.D,b.lean],tis()]},[id,mode]);
console.log(JSON.stringify(r));
const L=process.argv[6]!=='dark';
await ev(L=>{G.lights=(o=>function(d){o.call(this,d);if(L&&window.LP)R.lights.unshift({p:window.LP,r:2.5,c:[1.6,1.5,1.4]})})(G.lights);
 const lk=window.look;window.look=(b,d,az,el,f)=>{lk(b,d,az,el,f);const c=G.cine.f();window.LP=vadd(c.p,[0,.15,0]);}},L);
const D0=+(process.argv[7]||.38);
await ev(d=>{look(WW,d,0.3,.25,.45);stepFrame(1)},D0);await shot('a0');
await ev(()=>{stepFrame(60)});await shot('a1');
await ev(d=>{look(WW,d,1.25,.1,.45);stepFrame(2)},D0);await shot('b');
await ev(d=>{look(WW,d,-1.2,.45,.45);stepFrame(2)},D0);await shot('c');
console.log(await ev(()=>tis()));
execSync(`montage ${names.map(n=>n+'.jpg').join(' ')} -tile 2x -geometry 640x480+2+2 o/${tag}.jpg`);
await g.close();
