// a lump knocked out: in the air, and where it lay down (from two sides, and from the play camera)
const id=window.ARG||'hermit';const o=window.OPT||{};const f=await stage(id,0,30,{seed:o.seed||5});stepFrame(60);G.put({p:[6,0,24],yaw:0});stepFrame(1);f.dormant=true;Tissue.what=o.what||'lump';STUDIO=1;
for(let k=0;k<(o.n||3);k++){const sp=spot(f,{matter:['skin','flesh'],mesh:0,dy:k*.1,dx:k*.05,dir:[0,.2,-1],bones:o.bones});if(sp.none){say('none');break}cutAt(f,sp,{kind:o.kind||'cut',size:1.2,heavy:true});stepFrame(k===(o.n||3)-1?6:14)}
const live=()=>Tissue.chunks.filter(c=>c.on);say('lumps',live().length);
const at=(c,dd,dir)=>{window.CAM={pos:vadd(c.x,vmul(vnorm(dir),dd)),look:c.x.slice(),up:[0,1,0],fov:.3}};
let c=live()[live().length-1];if(c){at(c,.42,[.4,.5,-1]);await shot('a')}
for(let i=0;i<160;i++)stepFrame(1);
let n=0;for(const c of live()){say('lies',c.x.map(x=>x.toFixed(2)).join(' '),'r',c.r.toFixed(3),'still',!!c.still,'a',World.height(c.x[0],c.x[2]).toFixed(2));if(n++<2){at(c,.42,[.5,.9,-1]);await shot('l'+n);at(c,.42,[-.9,.5,.5]);await shot('m'+n)}}
if(c){window.CAM={pos:vadd(c.x,[1.6,1.7,-2.6]),look:c.x.slice(),up:[0,1,0],fov:.75};STUDIO=0;await shot('p')}
