// one wound of each kind on a row of limbs, each looked at from close by
const id=window.ARG||'hermit';const o=window.OPT||{};const f=await stage(id);stepFrame(60);G.put({p:[6,0,24],yaw:0});stepFrame(1);
if(o.inside){for(const h of Wounds.ready(f)){h.def.blood={...SPILLS[o.blood||'blood']};h.inner=GoreTable.inner(o.inside,h.def.blood)}}
const kinds=o.kinds||['stab','crush','tear','bite'],bones=o.bones||[17,14,11,8];const L=[];
for(let i=0;i<kinds.length;i++){const sp=spot(f,{matter:o.matter||['skin','flesh'],bones:[bones[i%bones.length]],dir:o.face||[0,.4,-1]});if(sp.none){say('no spot',bones[i]);continue}
 const w=cutAt(f,sp,{kind:kinds[i],size:o.size||.8,dir:o.dir||[1,.5,0],matter:o.as});L.push([kinds[i],w])}
for(let i=0;i<(o.wait||200);i++)stepFrame(1);
if(o.heat)for(const [k,w] of L){w.heat=o.heat;w.char=o.char||0;w.write()}
if(o.burn)for(const [k,w] of L){scorchSkin(w.h,w.bone,w.c,o.burn,1);}
if(o.age)for(const [k,w] of L){w.age+=o.age;w.dry=Math.min(1,o.age/40);w.spread=1-Math.exp(-w.age/14);w.write()}
STUDIO=o.studio===undefined?1:o.studio;const d=o.dist||.3;
for(const [k,w] of L){say(k,JSON.stringify(winfo(w)).slice(0,230));view(w,d,o.el||12,90);await shot(k)}
