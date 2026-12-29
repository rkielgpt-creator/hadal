// lumps on flat ground: dropped, and seen from near and from the play camera
const id=window.ARG||'hermit';const o=window.OPT||{};const f=await stage(id,0,30,{seed:5});stepFrame(60);G.put({p:[6,0,24],yaw:0});stepFrame(1);f.dormant=true;Tissue.what='lump';STUDIO=1;
const H=(x,z)=>World.height(x,z);let B=null;for(let x=-8;x<=8;x+=.5)for(let z=20;z<=40;z+=.5){let lo=9,hi=-9;for(let a=-1;a<=1;a+=.25)for(let b=-1;b<=1;b+=.25){const h=H(x+a,z+b);lo=min(lo,h);hi=max(hi,h)}const d=hypot(x-f.pos[0],z-f.pos[2]);if(d<2.5||lo<.03)continue;const r=hi-lo+.0*d;if(!B||r<B[0])B=[r,x,z,lo,hi]}
say('flat',B.map(x=>+x.toFixed(3)).join(' '));
for(let k=0;k<3;k++){const sp=spot(f,{matter:['skin','flesh'],mesh:0,dy:k*.1,dx:k*.05,dir:[0,.2,-1]});if(sp.none)break;cutAt(f,sp,{kind:'cut',size:1.2,heavy:true});stepFrame(2)}
const L=Tissue.chunks.filter(c=>c.on);L.forEach((c,i)=>{c.x=[B[1]+(i-1)*.12,B[3]+.5,B[2]+(i&1)*.1];c.v=[rnd(-.5,.5),0,rnd(-.5,.5)]});
if(L[0]){window.CAM={pos:vadd(L[0].x,[.1,.2,-.45]),look:L[0].x.slice(),up:[0,1,0],fov:.35};await shot('a')}
for(let i=0;i<100;i++)stepFrame(1);
const C=[B[1],B[3]+.02,B[2]+.03];say('n',L.length,L.map(c=>c.x.map(x=>x.toFixed(2))+' '+H(c.x[0],c.x[2]).toFixed(2)+' '+c.still).join(' | '));
const at=(d,e,c=C,fov=.45)=>{window.CAM={pos:vadd(c,vmul(vnorm(e),d)),look:c.slice(),up:[0,1,0],fov}};
at(.8,[.2,.7,-1]);await shot('b');at(.5,[.5,.5,-1],L[0].x);await shot('c');if(L[1]){at(.5,[-.5,.6,-1],L[1].x);await shot('d')}at(.5,[-.9,.4,.6],L[2]?L[2].x:C);await shot('e');at(2.6,[.3,.45,-1],C,.6);await shot('p');
