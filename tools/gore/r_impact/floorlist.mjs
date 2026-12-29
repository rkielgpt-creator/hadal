import {boot} from './boot.mjs';import {LIB} from './lib.mjs';
const g=await boot({w:320,h:200,q:+(process.argv[2]||1)});await g.page.evaluate(LIB);
const r=await g.page.evaluate(async()=>{const f=await stage('hermit',0,30,{seed:5});G.cine=null;stepFrame(20);const out=[];
 for(const [x,z] of [[0,30],[2,34],[-3,26],[6,30]])for(const who of ['pool','lying']){const l={};let cur='';const w=gl.drawElementsInstanced,w2=gl.drawElements;
  const cnt=(n)=>{l[cur]=(l[cur]||0)+Math.round(n)};gl.drawElementsInstanced=function(...a){cnt(a[1]*a[4]/3);return w.apply(this,a)};gl.drawElements=function(...a){cnt(a[1]/3);return w2.apply(this,a)};
  const all=[...R.statics];if(R.tiles)for(const t of R.tiles.values())all.push(...t.statics);const un=[];for(const s of all){if(!s.mesh||!s.mesh.draw)continue;const d=s.mesh.draw;const own=Object.prototype.hasOwnProperty.call(s.mesh,'draw');if(!own){s.mesh.draw=function(...a){cur=s.mesh._nm||(s.mesh._nm=s.name||s.kind);return d.apply(this,a)};un.push(s.mesh)}}
  const q=who==='lying'?Lying.q:{...Stains.slots[0]};q.x=x;q.z=z;q.y=World.height(x,z);Stains.floor(q);for(const m of un)delete m.draw;gl.drawElementsInstanced=w;gl.drawElements=w2;out.push([who,x,z,Object.values(l).reduce((a,b)=>a+b,0),l])}
 return out});
for(const x of r)console.log(JSON.stringify(x));await g.close();
