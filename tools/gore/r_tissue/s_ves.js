// where a stump's knots lie against the walls of its wound: knots in mm in the wound's frame, with how far off the wall and how deep
const id=window.ARG||'hermit';const o=window.OPT||{};const f=await stage(id,0,30,{seed:5});stepFrame(60);G.put({p:[6,0,24],yaw:0});stepFrame(1);f.dormant=true;Tissue.what=o.what||'sinew';
const sp=spot(f,{matter:['skin','flesh'],mesh:0,dy:0,dx:0,dir:[0,0,-1]});const w=cutAt(f,sp,{kind:'cut',size:1.2});stepFrame(3);
for(let i=0;i<50;i++){Tissue.eye=f.core().slice();stepFrame(1)}
const s=Tissue.sites.find(s=>s.on);say('L',s.L,'dn',w.lean,'S.y',s.S[1].toFixed(2),'T.y',s.T[1].toFixed(2),'N.y',s.N[1].toFixed(2));
for(const u of [-.4,0,.4])say('u',u,'mid',(s.mid(u)*1e3).toFixed(1),'half',(s.half(u)*1e3).toFixed(1),'floorX',(s.floorX(u)*1e3).toFixed(1),'deep',(s.deep(u)*1e3).toFixed(1));
for(const x of Tissue.items)if(x.on&&x.kind===1){const kd=TisBuf.b[x.v0*64+41];if(kd!==8&&!o.all)continue;const r=[];for(let i=0;i<x.n;i++){const d=[0,1,2].map(c=>x.p[i*3+c]-s.X[c]),X=vdot(d,s.S),Y=vdot(d,s.T),Z=vdot(d,s.N),u=Y/s.L,dp=s.skin?s.skin(X,Y)-Z:-Z,D=s.deep(u),q=dp/D,cx=lerp(s.mid(u),s.floorX(u),clamp(q,0,1)),h=s.half(u)*(1-Math.pow(clamp(q,0,1),.85));
 r.push([(X*1e3).toFixed(0),(Y*1e3).toFixed(0),'dp'+(dp*1e3).toFixed(0),'w'+((h-Math.abs(X-cx))*1e3).toFixed(1),'r'+(x.r[i]*1e3).toFixed(1)].join(','))}say('kd',kd,'len',(x.l.reduce((a,b)=>a+b,0)*1e3).toFixed(0),r.join(' | '))}
