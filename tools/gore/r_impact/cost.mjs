// node cost.mjs [tier=1] [ids] : what the liquid, the marks, the chips and the sparks cost. BASE=…: another tree. Script time only (there is no graphics card here), draw calls and triangles
import {boot} from './boot.mjs';import {LIB} from './lib.mjs';
const [,,q='1',ids='chorister,hermit']=process.argv;const g=await boot({w:320,h:200,q:+q});await g.page.evaluate(LIB);
const r=await g.page.evaluate(async ids=>{
 const T={},cur={k:null};const names=[];
 const wrap=(o,name,f)=>{if(!o||typeof o[f]!=='function')return;const k=name+'.'+f,w=o[f];T[k]={ms:0,max:0,fr:0,d:0,t:0,self:0};names.push(k);o[f]=function(...a){const s=performance.now(),up=cur.k,c0=cur.child;cur.child=0;cur.k=k;const v=w.apply(this,a);cur.k=up;const e=performance.now()-s;T[k].fr+=e-cur.child;cur.child=c0+e;return v}};cur.child=0;
 for(const [o,n,fs] of [[Spill,'Spill',['step','draw','cast','burst','bleed','sheet','mist','eggs']],[Stains,'Stains',['step','flush','add']],[WallMarks,'WallMarks',['step','draw','add']],[Haze,'Haze',['step','draw']],[FX,'FX',['step','draw','sparks','embers']],[Debris,'Debris',['step','draw','throwChips','gobs']],[Impact,'Impact',['step','met','answer','glow']],[typeof Lying==='undefined'?null:Lying,'Lying',['look']],[typeof LensDrops==='undefined'?null:LensDrops,'LensDrops',['step','draw']]])for(const f of fs)wrap(o,n,f);
 for(const f of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){const w=gl[f];gl[f]=function(...a){if(cur.k){const n=f==='drawArrays'?a[2]:f==='drawElements'?a[1]:f==='drawArraysInstanced'?a[2]*a[3]:a[1]*a[4];T[cur.k].d++;T[cur.k].ft=(T[cur.k].ft||0)+(a[0]===gl.TRIANGLES?n/3:n*.5);T[cur.k].t+=(a[0]===gl.TRIANGLES?n/3:n*.5)}return w.apply(this,a)}}
 const out={};R.noTaa=false;
 for(const id of ids){
  const f=await stage(id,0,30,{seed:5});G.cine=null;stepFrame(20);f.hp=f.maxHp=1e6;f.stanceMax=1e9;resetSeed();
  const near=()=>{G.player.hp=9999;const d=dist2(f.pos,G.player.pos),want=(f.r||.5)+1.15;if(d>want+.4||d<want-.5)G.put({p:vadd(f.pos,vmul(vnorm([G.player.pos[0]-f.pos[0],0,G.player.pos[2]-f.pos[2]]),want)),yaw:yawOf(G.player.pos,f.pos)});G.player.yaw=yawOf(G.player.pos,f.pos);if(!G.player.lock)G.lockOn(f)};
  const frame=()=>{for(const k of names){if(T[k].ft>0){T[k].nf=(T[k].nf||0)+1;T[k].mt=Math.max(T[k].mt||0,T[k].ft)}T[k].ft=0;T[k].fr=0}const s=performance.now();G.update(1/60);G.player.hp=9999;const m=performance.now();R.render(G.focus||G.player.pos);const e=performance.now();let all=0;for(const k of names){T[k].ms+=T[k].fr;all+=T[k].fr;if(T[k].fr>T[k].max)T[k].max=T[k].fr}return{up:m-s,re:e-m,all}};
  near();for(let i=0;i<12;i++)frame();
  for(const k of names)Object.assign(T[k],{ms:0,max:0,d:0,t:0,nf:0,mt:0});
  let n=0,all=0,mx=0,up=0,big=[];for(let b=0;b<3;b++){near();G.player.press(b&1?'heavy':'atk');for(let i=0;i<45;i++){const e=frame();n++;all+=e.all;up+=e.up;if(e.all>mx)mx=e.all;big.push(e.all);if(!(i%6))await new Promise(r=>setTimeout(r,0))}}
  big.sort((a,b)=>b-a);let d=0,t=0;const l=[];for(const k of names){d+=T[k].d;t+=T[k].t;l.push([k,+(T[k].ms/n).toFixed(3),+T[k].max.toFixed(2),+(T[k].d/n).toFixed(1),Math.round(T[k].t/n),T[k].nf||0,Math.round(T[k].mt||0)])}
  l.sort((a,b)=>b[1]-a[1]);out[id]={frames:n,msPerFrame:+(all/n).toFixed(2),worst:+mx.toFixed(2),top5:big.slice(0,5).map(x=>+x.toFixed(1)),update:+(up/n).toFixed(2),draws:+(d/n).toFixed(1),tris:Math.round(t/n),most:l.slice(0,9)};f.dormant=true;G.clearFoes()}
 return out},ids.split(','));
for(const id in r){const x=r[id];console.log('tier',q,id,`ours ${x.msPerFrame} ms a frame, worst ${x.worst} (${x.top5.join(' ')}), all of update ${x.update}, draws ${x.draws}, triangles ${x.tris}`);console.log('   ',x.most.map(a=>`${a[0]} ${a[1]}/${a[2]} d${a[3]} t${a[4]}${a[5]?' in '+a[5]+' frames, most '+a[6]:''}`).join('; '))}
await g.close();
