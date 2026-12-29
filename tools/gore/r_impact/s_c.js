const id=window.ARG||'chorister';const o=window.OPT||{};const f=await stage(id);stepFrame(60);G.put({p:[6,0,24],yaw:0});stepFrame(1);
const sp=spot(f,{matter:o.matter||['skin','flesh'],mesh:o.mesh||0,dy:o.dy||0,dx:o.dx||0,dir:o.face||[0,0,-1],bones:o.bones});say(JSON.stringify(sp).slice(0,400));
if(sp.none){for(let m=0;m<Wounds.ready(f).length;m++)say(m,spot(f,{mesh:m,matter:['zz']}).seen);return}
if(o.inside){for(const h of Wounds.ready(f)){h.def.blood={...SPILLS[o.blood||'blood']};h.inner=GoreTable.inner(o.inside,h.def.blood)}}
const w=cutAt(f,sp,{kind:o.kind,size:o.size,dir:o.dir,matter:o.as});for(let i=0;i<(o.wait||50);i++)stepFrame(1);say(winfo(w));
const d=o.dist||.3;
const sh=o.shots||'abcdef';STUDIO=1;if(sh.includes('a')){view(w,d,10,90);await shot('a')}if(sh.includes('b')){view(w,d*.7,40,90);await shot('b')}if(sh.includes('c')){view(w,d*.7,45,270);await shot('c')}if(sh.includes('d')){view(w,d*.75,50,0);await shot('d')}
STUDIO=0;if(sh.includes('e')){view(w,d,10,90);await shot('e')}if(sh.includes('f')){view(w,1.4,10,90,.6);await shot('f')}
