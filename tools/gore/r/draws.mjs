// node draws.mjs <id> [tier] [moves] : how many drawings the damage takes in one picture, by who asks for them
import {boot} from './boot.mjs';import {LIB} from './lib.mjs';
const [,,ids='hermit',q='1',moves='atk,atk,heavy,atk,heavy']=process.argv;
const g=await boot({w:640,h:400,q:+q});await g.page.evaluate(LIB);
await g.page.exposeFunction('say',(...a)=>console.log(...a.map(x=>typeof x==='string'?x:JSON.stringify(x))));
await g.page.evaluate(async([ids,moves])=>{
 const cnt={};let who=null;const tri=(m,n,i=1)=>(m===gl.TRIANGLES?n/3:n-2)*i;
 for(const [n,f] of [['drawArrays',a=>tri(a[0],a[2])],['drawElements',a=>tri(a[0],a[1])],['drawArraysInstanced',a=>tri(a[0],a[2],a[3])],['drawElementsInstanced',a=>tri(a[0],a[1],a[4])]]){const o=gl[n].bind(gl);gl[n]=(...a)=>{const k=who||'rest';const c=cnt[k]||(cnt[k]=[0,0]);c[0]++;c[1]+=f(a);return o(...a)}}
 const spy=(O,n,k)=>{const f=O[n];if(!f)return say('no '+k);O[n]=function(...a){const w=who;who=(w?w+'>':'')+k;try{return f.apply(this,a)}finally{who=w}}};
 spy(Tissue,'draw','tissue');spy(Spill,'draw','spill');spy(WallMarks,'draw','walls');spy(Stains,'flush','stains');spy(LensDrops,'draw','lens');spy(Haze,'draw','haze');spy(BloodWater,'draw','bloodwater');if(Debris.draw)spy(Debris,'draw','debris');
 for(const id of ids.split(',')){const f=await stage(id,0,30,{seed:5});G.cine=null;stepFrame(20);f.hp=f.maxHp=4000;f.stanceMax=1e9;
  const count=n=>{for(const k in cnt)delete cnt[k];R.render(G.player.pos);say(id,n,'wounds',wounds().length,'hides',f.hides?f.hides.length:0,'acts',(f.acts||[f.act]).length,Object.entries(cnt).map(([k,v])=>k+' '+v[0]+'/'+Math.round(v[1])).join('  '))};
  R.render(G.player.pos);count('unhurt');
  for(const m of moves.split(',')){let a=f.hp,hit=0;for(let t=0;t<5&&!hit;t++){G.player.hp=9999;const d=dist2(f.pos,G.player.pos),want=(f.r||.5)+1.15;if(d>want+.4||d<want-.5)G.put({p:vadd(f.pos,vmul(vnorm([G.player.pos[0]-f.pos[0],0,G.player.pos[2]-f.pos[2]]),want)),yaw:yawOf(G.player.pos,f.pos)});G.player.yaw=yawOf(G.player.pos,f.pos);G.player.press(m);for(let i=0;i<80;i++){stepFrame(1);if(f.hp<a){hit=1;break}}}stepFrame(8);count(m)}
  stepFrame(90);count('later')}
},[ids,moves]);await g.close();
