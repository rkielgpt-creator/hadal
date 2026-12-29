const f=await stage('hermit',0,30,{seed:5});stepFrame(60);G.put({p:[6,0,24],yaw:0});stepFrame(1);f.dormant=true;
const sp=spot(f,{matter:['skin','flesh'],mesh:0,dy:0,dx:0,dir:[0,0.4,-1],bones:[17]});const w=cutAt(f,sp,{kind:'cut',size:1.4,dir:[1,.5,0]});w.lean=.7;w.write();stepFrame(3);
for(let i=0;i<50;i++){Tissue.eye=f.core().slice();stepFrame(1)}
const s=Tissue.sites.find(s=>s.on);const F=v=>[...v].map(x=>+x.toFixed(3)).join(' ');
say('site X',F(s.X),'S',F(s.S),'T',F(s.T),'N',F(s.N),'L',s.L,'shut',s.shut,'R',s.R);
say('lips',F(s.lips.slice(0,64)));say('floor',F(s.lips.slice(64,128)));say('slopes',s.fl,s.fr);
const loc=(P,o)=>{const d=[P[o]-s.X[0],P[o+1]-s.X[1],P[o+2]-s.X[2]];return [vdot(d,s.S),vdot(d,s.T),vdot(d,s.N)].map(x=>+(x*1000).toFixed(1)).join(',')};
for(const x of Tissue.items)if(x.on){const kd=TisBuf.b[x.v0*64+41];const N=x.nv?x.nu*x.nv:x.n;const r=[];for(let i=0;i<N;i++)r.push(loc(x.p,i*3));say(x.constructor.name,'kd',kd,'cut',x.cut,'|',r.join(' | '))}
