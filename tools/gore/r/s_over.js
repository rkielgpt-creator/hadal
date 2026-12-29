// portraits of creatures under the clean lamp: front, three-quarter
for(const id of (window.IDS||['chorister','hermit','hollow','mourner','hound','widow'])){
 const f=await stage(id);stepFrame(40);G.put({p:[f.pos[0]+3.2,0,f.pos[2]-1.2],yaw:0});stepFrame(1);const c=f.core();const R_=Math.max(1.1,(f.tall||0)+1.4, f.r*3);
 STUDIO=1.2;camAt(vadd(c,[0,.2,-R_*1.9]),c,.6);await shot(id+'_front');
 say(id,'core',c.map(v=>+v.toFixed(2)),'r',f.r,'tall',f.tall,'hides',f.hides.length,f.hides.map(h=>h.an.n),'inside',JSON.stringify(f.hides[0].def.inside),'blood',f.hides[0].def.blood.is,'bones',f.hides.map(h=>Skeleton.of(h).length));
}
