import {boot} from './boot.mjs';import {LIB} from './lib.mjs';
const [,,q='1']=process.argv;const g=await boot({w:320,h:200,q:+q});await g.page.evaluate(LIB);
const r=await g.page.evaluate(async()=>{const f=await stage('chorister',0,30,{seed:5});G.cine=null;for(let i=0;i<4;i++){stepFrame(1);R.render(G.player.pos)}
 const M=6.4,out={};const add=s=>{const whole=s.kind==='terr'||s.kind==='plain';if((!whole&&s.kind!=='inst')||/gravel|kelp|bones|chain/.test(s.name||'')||(s.c&&Math.hypot(s.c[0]-f.pos[0],s.c[2]-f.pos[2])-s.rad>M*.75))return;const t=(s.mesh.n||s.mesh.count||0)/3*(s.n||1);const k=s.kind+':'+(s.name||'?');const o=out[k]||(out[k]=[0,0,0]);o[0]++;o[1]+=s.n||1;o[2]+=t};
 for(const s of R.statics)add(s);if(R.tiles)for(const t of R.tiles.values())for(const s of t.statics)add(s);
 return {keys:Object.keys(R.statics[0].mesh).slice(0,20),l:Object.entries(out).sort((a,b)=>b[1][2]-a[1][2]).slice(0,24)}});
console.log(r.keys.join(' '));for(const [k,v] of r.l)console.log(k,'sets',v[0],'pieces',v[1],'tris',Math.round(v[2]));await g.close();
