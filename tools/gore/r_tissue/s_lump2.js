// where do lumps lie against the floor that is drawn? A lump at rest from 1 m, 0.5 m and 0.3 m, and once lifted by 4 cm
const id=window.ARG||'hermit';const f=await stage(id,0,30,{seed:5});stepFrame(60);G.put({p:[6,0,24],yaw:0});stepFrame(1);f.dormant=true;Tissue.what='lump';STUDIO=1;
for(let k=0;k<3;k++){const sp=spot(f,{matter:['skin','flesh'],mesh:0,dy:k*.1,dx:k*.05,dir:[0,.2,-1]});if(sp.none)break;cutAt(f,sp,{kind:'cut',size:1.2,heavy:true});stepFrame(14)}
for(let i=0;i<160;i++)stepFrame(1);
const L=Tissue.chunks.filter(c=>c.on);const c=L[0];say('groups',Tissue.groups.length/5,'live',Tissue.live,'dirty',Tissue.dirty,'ni',Tissue.ni);
const at=(d,e,u=0)=>{window.CAM={pos:vadd(c.x,vmul(vnorm(e),d)),look:c.x.slice(),up:[0,1,0],fov:.5}};
at(1.2,[.5,.9,-1]);await shot('a');at(.5,[.5,.9,-1]);await shot('b');c.x[1]+=.06;at(.5,[.5,.9,-1]);await shot('c');
