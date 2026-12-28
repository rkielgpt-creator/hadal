const f=await stage('hermit',0,30,{seed:5});stepFrame(60);G.put({p:[6,0,24],yaw:0});stepFrame(1);f.dormant=true;
const sp=spot(f,{matter:['skin','flesh'],mesh:0,dy:0,dx:0,dir:[0,0.4,-1],bones:[17]});const w=cutAt(f,sp,{kind:'cut',size:1.4,dir:[1,.5,0]});w.lean=.7;w.write();stepFrame(3);
for(let i=0;i<50;i++){Tissue.eye=f.core().slice();stepFrame(1)}
const s=Tissue.sites.find(s=>s.on);say('S',s.S.map(x=>x.toFixed(2)).join(' '),'T',s.T.map(x=>x.toFixed(2)).join(' '),'N',s.N.map(x=>x.toFixed(2)).join(' '),'dn',s.S[1]>0?-1:1);
for(const u of [-.4,0,.4])say('u',u,'mid',(s.mid(u)*1e3).toFixed(1),'half',(s.half(u)*1e3).toFixed(1),'floorX',(s.floorX(u)*1e3).toFixed(1),'deep',(s.deep(u)*1e3).toFixed(1));
for(const x of Tissue.items)if(x.on&&x.kind===0){const kd=TisBuf.b[x.v0*64+41];say('sheet kd',kd,'nu',x.nu,'nv',x.nv);for(let j=0;j<x.nv;j++){const r=[];for(let i=0;i<x.nu;i++){const n=(j*x.nu+i)*3,d=[0,1,2].map(c=>x.p[n+c]-s.X[c]);r.push([vdot(d,s.S),vdot(d,s.T),vdot(d,s.N)].map(v=>(v*1e3).toFixed(0)).join(',')+'/'+((x.p[n+1]-s.X[1])*1e3).toFixed(0))}say(r.join('  '))}}
