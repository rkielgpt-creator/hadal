// why does one sheet not lie still? it is found by its kind (xk) in the wound of a given seed, and one force after another is taken from it
const id=window.ARG||'hermit';const o=window.OPT||{};const f=await stage(id,0,30,{seed:5});stepFrame(60);G.put({p:[6,0,24],yaw:0});stepFrame(1);calmOf(f);stepFrame(60);f.update=()=>{};stepFrame(1);f.dormant=true;STUDIO=1;
const sp=spot(f,{matter:(o.m||'skin').split(','),mesh:0,bones:o.bones,dy:o.dy||0,dir:o.dir||[-.71,.12,-.71],face:.8});const w=cutAt(f,sp,{kind:o.kind||'cut',size:o.size||1.4,dir:o.along||[.7,.12,-.7],matter:o.mat});w.seed=o.ws;w.tis=-1;
for(let i=0;i<150;i++){Tissue.eye=f.core().slice();stepFrame(1)}
const x=Tissue.items.find(x=>x.on&&x.kind===0&&TisBuf.b[x.v0*64+41]===(o.xk||4)),N=x.nu*x.nv,s=x.site;
let wn=0;const run=n=>{let mm=0,sum=0;let q=x.p.slice(0,N*3);for(let i=0;i<n;i++){Tissue.eye=f.core().slice();stepFrame(1);let m=0;for(let k=0;k<N*3;k+=3){const d=Math.hypot(x.p[k]-q[k],x.p[k+1]-q[k+1],x.p[k+2]-q[k+2]);if(d>m){m=d;if(d>mm)wn=k/3}}mm=Math.max(mm,m);sum+=m;q=x.p.slice(0,N*3)}return (mm*1000).toFixed(3)+' mean '+(sum/n*1000).toFixed(3)+' knot '+wn%x.nu+' '+((wn/x.nu)|0)};
say('as it is',run(30),'nu',x.nu,'nv',x.nv,'damp',x.damp,'grav',x.grav,'hole',x.hole,'soft',x.soft);
const L=n=>{const d=[0,1,2].map(c=>x.p[n*3+c]-s.X[c]);return [vdot(d,s.S),vdot(d,s.T),vdot(d,s.N)].map(v=>+(v*1000).toFixed(1)).join(',')};for(let j=0;j<x.nv;j++)say('row',j,Array.from({length:x.nu},(_,i)=>L(j*x.nu+i)).join('  '));say('mid',s.mid(0),'half',s.half(0),'deep',s.deep(0),'dn',s.S[1]>0?-1:1);
say('te',Array.from(x.te.slice(0,N)).map(v=>+(v*1000).toFixed(1)).join(' '));say('lv',Array.from(x.lv.slice(0,N)).map(v=>+(v*1000).toFixed(1)).join(' '));say('lu',Array.from(x.lu.slice(0,N)).map(v=>+(v*1000).toFixed(1)).join(' '));say('ks',Array.from(x.ks.slice(0,N)).map(v=>+v.toFixed(2)).join(' '));
const kp=s.keep;s.keep=()=>0;run(60);say('no keep',run(30));s.keep=kp;run(40);const K=x.ks.slice();x.ks.fill(0);run(60);say('no bending',run(30));x.ks.set(K);run(60);
const la=x.la.slice(),lb=x.lb.slice();const te=x.te.slice();x.te.fill(9);run(60);say('no te',run(30));x.te.set(te);x.hole=false;run(60);say('as if no hole',run(30));x.hole=true;const lu=x.lu.slice();
for(let i=0;i<N;i++)x.ks[i]=K[i]*.5;run(60);say('half bending',run(30));x.ks.set(K);x.damp=12;run(60);say('damp 12',run(30));
