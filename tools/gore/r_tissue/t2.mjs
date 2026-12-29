// node t2.mjs <tag> <id> [tier] [dist]: wounds seen from a fighting distance, from the side, over time
import {boot,HELP} from './boot.mjs';
import {execSync} from 'child_process';
const tag=process.argv[2]||'t',id=process.argv[3]||'chorister',q=+(process.argv[4]??2),dist=+(process.argv[5]||3.2),rare=+(process.argv[6]||1);
const g=await boot({w:852,h:480,q});await g.page.evaluate(HELP);
const ev=(f,a)=>g.page.evaluate(f,a);const names=[];const shot=async n=>{n='o/'+tag+'_'+n;await g.shot(n);names.push(n)};
await ev(()=>{
 window.hitAt=(h,side,heavy,kind='cut',tilt=-.25)=>{const f=F,c=f.core(),p=[c[0],c[1]+h,c[2]-.1];const d=[side,tilt*side,.2];const a=vadd(c,[0,h,-1.4]);
  const e={who:G.player,a0:vmad(a,d,-.5),b0:vadd(vmad(a,d,-.5),[0,0,1.6]),a1:vmad(a,d,.5),b1:vadd(vmad(a,d,.5),[0,0,1.6]),kind,power:heavy?1.7:1,ed:[0,1,0],dt:.05,blade:u=>vlerp(a,vadd(a,[0,0,1.6]),u)};
  Wounds.swing(e);const r=f.hurt(1,1,{p,dir:[0,0,1],swing:vnorm(d),by:G.player,heavy});Wounds.still(1/60);Wounds.finish();G.stop=0;return r};
 window.tis=()=>{const k=[0,0,0];for(const x of Tissue.items)if(x.on)k[x.kind]++;return k.join('/')+' ch'+Tissue.chunks.filter(c=>c.on).length+' v'+TisBuf.nv+' sites'+Tissue.sites.filter(s=>s.on).length+' gut'+Tissue.items.filter(x=>x.on&&x.kind==1&&x.n==14).length};
});
console.log(await ev(async([id,dist,rare])=>{Tissue.rare=rare;const f=await stage(id);G.player.pos[2]-=3;stepFrame(100);f.hp=9999;f.stanceMax=1e9;
 window.CA=.9;G.cine={t:0,d:1e9,f:()=>{const c=F.core();return{p:vadd(c,[Math.sin(CA)*dist,.5,-Math.cos(CA)*dist]),l:c,f:.6,dof:0}}};
 hitAt(.15,1,true);stepFrame(2);return tis()},[id,dist,rare]));
await shot('0');
for(let i=1;i<4;i++){await ev(()=>stepFrame(5));await shot(''+i)}
console.log(await ev(()=>{hitAt(-.05,-1,true,'cut',.5);stepFrame(3);return tis()}));await shot('4');
for(let i=5;i<8;i++){await ev(()=>stepFrame(6));await shot(''+i)}
console.log(await ev(()=>{hitAt(.3,1,true,'cut',.1);stepFrame(40);window.CA=-.8;stepFrame(2);return tis()}));await shot('8');
for(let i=9;i<12;i++){await ev(()=>stepFrame(12));await shot(''+i)}
execSync(`montage ${names.map(n=>n+'.jpg').join(' ')} -crop 400x400+226+40 +repage -tile 4x -geometry 320x320+2+2 o/${tag}.jpg`);
await g.close();
