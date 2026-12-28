const id=window.ARG||'hermit';const o=window.OPT||{};const f=await stage(id,0,30,{seed:5});stepFrame(60);G.put({p:[6,0,24],yaw:0});stepFrame(1);calmOf(f);stepFrame(60);f.update=()=>{};stepFrame(1);f.dormant=true;STUDIO=1;
const sp=spot(f,{matter:['skin'],mesh:0,bones:o.bones,dir:o.dir||[-.71,.12,-.71],face:.8});const w=cutAt(f,sp,{kind:'cut',size:1.4,dir:[.7,.12,-.7]});
for(let i=0;i<110;i++){Tissue.eye=f.core().slice();stepFrame(1)}
const x=Tissue.items.find(x=>x.on&&x.kind===0),N=x.nu*x.nv,s=x.site;
const run=n=>{let mm=0,sum=0;let q=x.p.slice(0,N*3);for(let i=0;i<n;i++){Tissue.eye=f.core().slice();stepFrame(1);let m=0;for(let k=0;k<N*3;k+=3)m=Math.max(m,Math.hypot(x.p[k]-q[k],x.p[k+1]-q[k+1],x.p[k+2]-q[k+2]));mm=Math.max(mm,m);sum+=m;q=x.p.slice(0,N*3)}return (mm*1000).toFixed(2)+' mean '+(sum/n*1000).toFixed(2)};
say('as it is',run(30));for(const d of [5,8,12,16,24]){x.damp=d;run(60);say('damp',d,run(30))}
x.damp=2.25;run(60);const K=x.ks.slice();for(const q of [.75,.5,.25]){for(let i=0;i<N;i++)x.ks[i]=K[i]*q;run(60);say('stiff x',q,run(30))}x.ks.set(K);
x.damp=12;for(const q of [.75,.5,.25]){for(let i=0;i<N;i++)x.ks[i]=K[i]*q;run(60);say('damp 12 stiff x',q,run(30))}x.ks.set(K);
const bx=x.bx.slice(),by=x.by.slice();x.damp=2.25;x.bx.fill(0);run(60);say('no bx',run(30));x.bx.set(bx);const ca=x.ca.slice(),sa=x.sa.slice();x.ca.fill(1);x.sa.fill(0);run(60);say('flat',run(30));x.ca.set(ca);x.sa.set(sa);
for(let i=0;i<N;i++)x.by[i]=x.lv[i];run(60);say('by=lv',run(30));x.by.set(by);
