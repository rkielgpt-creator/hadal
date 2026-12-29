const id=window.ARG||'hermit';const f=await stage(id);stepFrame(60);G.put({p:[6,0,24],yaw:0});stepFrame(1);
const H=Wounds.ready(f);say(H.length,'hides',H.map(h=>[h.def&&h.def.matter,h.an.pos.length/3]));
const B=Skeleton.rig(f);say('bones',B&&B.length);
// by hand: a cut on a chosen bone
const o=window.OPT||{};const h=H[o.mesh||0];const j=o.bone===undefined?1:o.bone;
const w=Wounds.open(f,j,o.p||[0,0,0],{kind:o.kind||'cut',size:o.size||1,dir:o.dir,mesh:o.mesh||0});
for(let i=0;i<50;i++)stepFrame(1);
say(winfo(w));
STUDIO=1;view(w,.3,12,90);await shot('a');view(w,.2,40,90);await shot('b');view(w,.2,45,270);await shot('c');view(w,.22,50,0);await shot('d');
STUDIO=0;view(w,.3,12,90);await shot('e');view(w,1.4,10,90,.6);await shot('f');
