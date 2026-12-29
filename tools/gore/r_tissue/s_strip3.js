// a real blow and the second after it, seen by a camera that rides with the body. ARG: creature; OPT: m stuff, heavy, kind, n frames list, dist, el, az, awake (the body reacts), dy
const id=window.ARG||'hermit';const o=window.OPT||{};const f=await stage(id,0,30,{seed:o.seed||5});stepFrame(60);G.put({p:[6,0,24],yaw:0});stepFrame(1);calmOf(f);stepFrame(o.up||60);STUDIO=1;
if(!o.awake){f.update=()=>{};stepFrame(1)}if(o.what)Tissue.what=o.what;
const H=Wounds.ready(f);let sp;
if(o.bones){sp=spot(f,{matter:(o.m||'skin').split(','),mesh:0,bones:o.bones,dir:o.dir||[-.71,.12,-.71],face:.85})}else sp=spot(f,{matter:(o.m||'skin').split(','),mesh:0,dy:o.dy||0,dir:o.dir||[0,0,-1],face:.75});
if(sp.none){say('no spot');return}
const h=H[0],A=h.an,v=sp.v,n=vnorm(h.turnWorld(sp.bone,[A.nrm[v*3],A.nrm[v*3+1],A.nrm[v*3+2]])),P=sp.world;const hz=vnorm(vcross([0,1,0],n)),up=vcross(n,hz);const t=vnorm(vadd(hz,vmul(up,o.slope===undefined?.25:o.slope)));const len=o.len||.16,dp=o.dep||.05;
// the camera: straight in front, a little above
const cam=()=>{const p=vadd(h.posed(v),vadd(vmul(hz,(o.off||[0,0])[0]),vmul(up,(o.off||[0,0])[1])));const d=o.dist||.42;const e=(o.el||12)*PI/180,a=(o.az||0)*PI/180;const dir=vadd(vmul(n,Math.cos(e)*Math.cos(a)),vadd(vmul(up,Math.sin(e)),vmul(hz,Math.cos(e)*Math.sin(a))));camAt(vmad(p,dir,d),p,o.fov||.5)};
cam();await shot('t00a');
const p0=vadd(vmad(P,t,-len),vmul(n,-dp)),p1=vadd(vmad(P,t,len),vmul(n,-dp));
const into=vmul(n,-1);const N=o.n||4;
for(let i=0;i<N;i++){const a=vlerp(p0,p1,i/N),b=vlerp(p0,p1,(i+1)/N);const bk=.9;const e={who:G.player,a0:vmad(a,into,-bk),b0:vmad(a,into,.02),a1:vmad(b,into,-bk),b1:vmad(b,into,.02),kind:o.kind||'cut',power:o.heavy?1.8:1.2,ed:[t[0],t[1],t[2]],dt:.016,dent:o.heavy?.03:0,dentR:.13,blade:u=>vlerp(vmad(b,into,-bk),b,u)};Wounds.swing(e);if(i===0)f.hurt(1,1,{p:P,dir:into,swing:t,by:G.player,heavy:!!o.heavy});Wounds.still(1/60);G.stop=0;stepFrame(1);if(o.during){cam();await shot('t00c'+i)}}
Wounds.finish();G.stop=0;
let k=0;for(const q of (o.f||[1,2,3,5,7,10,14,20,28,40,60])){while(k<q){Tissue.eye=f.core().slice();stepFrame(1);G.stop=0;k++}cam();await shot('t'+String(q).padStart(2,'0'))}
const w=wounds().sort((a,b)=>b.L*b.D-a.L*a.D)[0];const s=Tissue.sites.find(s=>s.on&&!s.gone&&s.w===w);for(const u of [-.75,-.6,-.45,-.3,0,.3]){const a=s.mid(u)-s.half(u),b=s.mid(u)+s.half(u),R=[],Q=[];const hh=x=>{if(!s.drop(x,u*s.L,s.h0))return NaN;const p=s.raised(),d=vsub(p,s.c);return vdot(d,s.nn)};const ha=hh(a),hb=hh(b);for(let i=0;i<=12;i++){const x=lerp(a,b,i/12);R.push(((hh(x)-lerp(ha,hb,i/12))*1e3).toFixed(1));Q.push(((s.rim(u,x)-lerp(s.rim(u,a),s.rim(u,b),i/12))*1e3).toFixed(1))}say("u",u,"half",(s.half(u)*1e3).toFixed(1),"ha",(ha*1e3).toFixed(1),"hb",(hb*1e3).toFixed(1),"true",R.join(" "));say("      rim ha",(s.rim(u,a)*1e3).toFixed(1),(s.rim(u,b)*1e3).toFixed(1),"mine",Q.join(" "))}
