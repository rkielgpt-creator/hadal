// how a piece swings: the body is shoved and stopped, and the tip's distance from where it rested, in mm and in the wound's own frame, is told frame by frame
const id=window.ARG||'hermit';const o=window.OPT||{};const f=await stage(id,0,30,{seed:o.seed||5});stepFrame(60);G.put({p:[6,0,24],yaw:0});stepFrame(1);calmOf(f);stepFrame(60);f.update=()=>{};stepFrame(1);f.dormant=true;if(o.what)Tissue.what=o.what;
const sp=spot(f,{matter:(o.m||'skin').split(','),mesh:0,bones:o.bones,dy:o.dy||0,dir:o.dir||[-.71,.12,-.71],face:.8});const w=cutAt(f,sp,{kind:o.kind||'cut',size:o.size||1.4,dir:o.along||[.7,.12,-.7],matter:o.mat});if(o.ws){w.seed=o.ws;w.tis=-1}
for(let i=0;i<150;i++){Tissue.eye=f.core().slice();stepFrame(1)}
delete f.update;f.dormant=false;for(let i=0;i<20;i++){Tissue.eye=f.core().slice();stepFrame(1)}
const loc=(x,n)=>{const s=x.site,d=[0,1,2].map(c=>x.p[n*3+c]-s.X[c]);return[s.S,s.T,s.N].map(A=>d[0]*A[0]+d[1]*A[1]+d[2]*A[2])};
const its=Tissue.items.filter(x=>x.on&&x.p&&x.site);const tip=x=>x.nv?x.nu*(x.nv-1)+(x.nu>>1):x.n-1;const kn=x=>x.constructor.name.slice(3);
const r0=its.map(x=>loc(x,tip(x)));const log=its.map(()=>[]);let hit=its.map(()=>0);
const how=o.how||[[5,.06,0,0,0],[55,0,0,0,0]];for(const [n,dx,dy,dz,dw] of how)for(let i=0;i<n;i++){f.x+=dx;f.z+=dz;f.yaw+=dw||0;Tissue.eye=f.core().slice();stepFrame(1);its.forEach((x,q)=>{if(!x.on)return;const l=loc(x,tip(x));log[q].push(Math.hypot(l[0]-r0[q][0],l[1]-r0[q][1],l[2]-r0[q][2])*1000)})}
its.forEach((x,q)=>say(kn(x),'is',x.is===undefined?'-':x.is,'damp',x.damp===undefined?'-':(+x.damp).toFixed(1),log[q].filter((_,i)=>i%2==0).map(v=>v<9.95?v.toFixed(1):Math.round(v)).join(' ')));
