// the fall of a piece as a strip: OPT={runs:[{id,part|whole,...}],steps:[...]}
const O=window.OPT||{};const runs=O.runs||[{id:'hermit',part:'arm0'}];const steps=O.steps||[1,3,5,8,12,18,26,40,70,160];
for(const q of runs){const o={...O,...q};const id=o.id;const f=await stage(id,0,30,{seed:5});stepFrame(60);G.put({p:[f.pos[0]+6,0,f.pos[2]-6],yaw:0});stepFrame(1);
 if(o.reseed)for(let i=0;i<o.reseed;i++)Math.random();
 let r;if(o.whole){f.hp=0;const h=Wounds.ready(f)[0],c=f.core(),nrm=vnorm(o.nrm||[.35,1,.1]),an=h.an;let b=0,bd=1e9;for(let k=0;k<an.nb;k++){if(an.to[k+1]===an.to[k])continue;const g=k*4,w=h.toWorld(k,[an.ball[g],an.ball[g+1],an.ball[g+2]]);const d=vdist(w,c)-an.ball[g+3]*.5;if(d<bd){bd=d;b=k}}
  if(o.kill){f.hp=1;f.hurt(500,50,{p:c,dir:[.8,0,.3],swing:[1,0,.2],heavy:true,by:G.player,move:'H1'});r=Debris.pieces[Debris.pieces.length-1]}else r=BodyParts.cleave(f,h,c,nrm,{bone:b,matter:'skin',v:o.v||[5,-1,2]})}
 else r=Wounds.sever(f,o.part,{dir:o.dir||[.5,.1,-.6],force:o.force||.8,where:o.where});
 if(!r){say(id,'nothing');continue}
 const x0=r.x.slice(),c=f.core();const y=o.y===undefined?.5:o.y,D=o.D||2.4+(f.r||.4)*1.2;const m=vlerp(c,x0,.6);m[1]=Math.min(m[1],c[1]+.2)*.75;STUDIO=o.studio===undefined?.35:o.studio;
 let n=0,at=0;const L=[];for(const s of steps){stepFrame(s-at);at=s;const w=[x0[0]*.5+r.x[0]*.5,0,x0[2]*.5+r.x[2]*.5];const lk=[lerp(m[0],r.x[0],.35),lerp(m[1],r.x[1],.35),lerp(m[2],r.x[2],.35)];camAt([m[0]-Math.sin(y)*D,m[1]+(o.up||.8),m[2]-Math.cos(y)*D],lk,.8);L.push([s,r.x.map(v=>+v.toFixed(2)),+vlen(r.v).toFixed(2),+vlen(r.w).toFixed(1),+(r.wetT||0).toFixed(2),r.lain?1:0]);await shot(id.slice(0,4)+(o.whole?'W':o.part)+'_'+String(n++).padStart(2,'0'))}
 say(id,o.part||'whole',L.map(q=>q.join('/')).join('  '),App.err||'');
 for(const q of Debris.pieces.splice(0))q.free();const acts=f.acts||[f.act];for(let i=R.actors.length-1;i>=0;i--)if(acts.includes(R.actors[i]))R.actors.splice(i,1);G.clearFoes();stepFrame(2)}
