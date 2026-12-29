import {boot,HELP} from './boot.mjs';const g=await boot({w:320,h:180,q:0});await g.page.evaluate(HELP);
for(const id of ['chorister','hound','widow','gleaner','mourner','hollow','hermit','ebb','abbess','sisters']){
console.log(id,await g.page.evaluate(async id=>{const f=await stage(id,0,30,{seed:5});if(id=='abbess'&&f.intro){f.intro();for(let i=0;i<900&&f.state=='intro';i++)stepFrame(1)}for(let i=0;i<300&&!(f.hides&&f.hides.length);i++){stepFrame(2);await new Promise(r=>setTimeout(r,3))}
const r=f.rig||f.sk||{};const desc=o=>o?Object.keys(o).slice(0,24).join(','):'none';
const B=(r.b||f.b||[]);
return JSON.stringify({cls:f.constructor.name,rig:desc(f.rig),sk:desc(f.sk),bN:B.length,b:Array.from(B).slice(0,30).map(q=>Array.from(q).map(x=>+(+x).toFixed(2)).join(' ')),hides:f.hides.map(h=>({n:h.an.n,nb:h.an.nb,ext:[0,1,2].map(c=>+(Math.max(...Array.from({length:h.an.nb},(_,b)=>h.an.ball[b*4+3]?h.an.ball[b*4+c]+h.an.ball[b*4+3]:-9))).toFixed(2)),bones:Array.from({length:h.an.nb},(_,b)=>h.an.to[b+1]-h.an.to[b]).join(' '),layers:(()=>{const c={};const u=h.an.u8,st=h.an.d.st;for(let i=0;i<h.an.n;i+=5){const l=LAYERS[u[i*st+7]&63];c[l]=(c[l]||0)+1}return Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,7).map(([k,v])=>k+':'+Math.round(v*500/h.an.n)+'%').join(' ')})()}))})},id))}
await g.close();
