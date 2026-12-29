
// worn things: a crest on its own mesh, a hood by its place, a helmet welded to the head
const one=async(id,q,name,D=1)=>{
 const f=await stage(id,0,30,{seed:5});stepFrame(60);G.put({p:[f.pos[0]+5,0,f.pos[2]-5],yaw:0});stepFrame(1);
 const def=Wounds.facts(f);def.parts=[...(def.parts||[]).filter(p=>p.id!==q.id),q];
 const H=Wounds.ready(f);say(id,'meshes',H.map(h=>h.an.n));
 let told=null;const off=Bus.on('sever',e=>told=e.part.id);
 let spills=0;const keep={};for(const k of ['burst','pour','tie']){keep[k]=Spill[k];Spill[k]=(...a)=>{spills++;return keep[k].apply(Spill,a)}}
 const r=Wounds.sever(f,q.id,{dir:[.5,.6,-.4],force:.8});for(const k in keep)Spill[k]=keep[k];off();
 if(!r){say(id,name,'NOTHING');return}
 say(id,name,'told',told,'lost',f.lost[q.id],'matter',r.matter,'sound',r.sound,'tree',!!r.tree,'wetT',r.wetT,'spills',spills,'r',r.r.toFixed(3),'tris',(r.mesh.n||r.mesh.count||0),'more',r.mesh.more.length);
 STUDIO=1;const c=r.x.slice();const q2=Math.max(.5,r.r*4)*D;camAt([c[0]-q2*.6,c[1]+q2*.35,c[2]-q2*.8],c,.6);await shot(name+'_a');
 stepFrame(24);const m=vlerp(f.core(),r.x,.5);camAt([m[0]-1.4,m[1]+.7,m[2]-2.2],m,.8);STUDIO=.5;await shot(name+'_b');
 stepFrame(120);STUDIO=1;camAt([r.x[0]-q2*.6,r.x[1]+q2*.6,r.x[2]-q2*.7],r.x,.55);await shot(name+'_c');
 say(name,'rest',r.rest.toFixed(2),'lain',r.lain,'err',App.err||'none');
 for(const q of Debris.pieces.splice(0))q.free();const acts=f.acts||[f.act];for(let i=R.actors.length-1;i>=0;i--)if(acts.includes(R.actors[i]))R.actors.splice(i,1);G.clearFoes();stepFrame(2)};
await one('chorister',{id:'crest',mesh:1,bone:5,dry:true},'crest');
await one('penitent',{id:'helm',bone:5,dry:true},'helm');
await one('hermit',{id:'claw',bone:6,dry:true},'claw');
