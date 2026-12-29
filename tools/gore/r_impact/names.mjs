import {boot} from './boot.mjs';import {LIB} from './lib.mjs';
const g=await boot({w:320,h:200,q:2});await g.page.evaluate(LIB);
const r=await g.page.evaluate(async()=>{const out={};const add=s=>{const k=s.kind+':'+(s.name||'?');const t=(s.mesh.n||0)/3;const o=out[k]||(out[k]=[0,0,0]);o[0]++;o[1]+=s.n||1;o[2]=Math.max(o[2],t)};
 const spots=[[0,0,30]];for(const k in World){}for(const z of [-60,0,30,60,120,200,300])for(const x of [-40,0,40]){try{G.put({p:[x,World.height(x,z),z],yaw:0})}catch(e){}for(let i=0;i<3;i++)G.update(1/60);R.render(G.player.pos);for(const s of R.statics)add(s);if(R.tiles)for(const t of R.tiles.values())for(const s of t.statics)add(s)}
 return Object.entries(out).sort((a,b)=>b[1][1]-a[1][1])});
console.log(r.map(([k,v])=>k+' '+v[1]+'x'+Math.round(v[2])).join('; '));await g.close();
