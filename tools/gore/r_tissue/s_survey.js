for(const id of (window.OPT.ids||['chorister','hollow','mourner','hermit','hound','widow','gleaner','penitent','sisters','tamsin','fencer','abbess','ebb'])){
 try{const f=await stage(id,0,30,{seed:5});stepFrame(10);const H=Wounds.ready(f);
 say(id,'hides',H.length,'inside',JSON.stringify(H[0].def.inside),'blood',H[0].def.blood&&H[0].def.blood.is,'tall',f.tall,'r',f.r);
 for(let m=0;m<H.length;m++){const h=H[m],seen={};for(let v=0;v<h.an.n;v++){const q=h.matterAt(v);seen[q]=(seen[q]||0)+1}say('   mesh',m,'n',h.an.n,JSON.stringify(seen),'nb',h.an.nb,'pic',!!h.mesh.pic,'bones',Skeleton.of(h).length)}}catch(e){say(id,'ERR',e.message)}
}
