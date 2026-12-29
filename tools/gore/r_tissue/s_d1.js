const f=await stage('hermit',0,30,{seed:5});stepFrame(60);G.put({p:[6,0,24],yaw:0});stepFrame(1);f.dormant=true;
const sp=spot(f,{matter:['skin','flesh'],mesh:0,dir:[0,0.4,-1],bones:[17]});const w=cutAt(f,sp,{kind:'cut',size:1.3,dir:[1,0.5,0]});w.lean=0.8;w.write();
for(let k=0;k<4;k++){Tissue.eye=f.core().slice();for(let i=0;i<(k?15:1);i++)stepFrame(1);
for(const x of Tissue.items)if(x.on&&x.kind===0){const nu=x.nu,nv=x.nv,P=x.p;const d=(a,b)=>Math.hypot(P[a*3]-P[b*3],P[a*3+1]-P[b*3+1],P[a*3+2]-P[b*3+2]);
 const c=nu>>1;const col=[];for(let j=1;j<nv;j++)col.push(+d(j*nu+c,(j-1)*nu+c).toFixed(4));
 say('sheet nu',nu,'nv',nv,'colseg',col,'lv',Array.from({length:nv},(_,j)=>+x.lv[j*nu+c].toFixed(4)),'te',Array.from({length:nv},(_,j)=>+x.te[j*nu+c].toFixed(4)),'tipdist',+d((nv-1)*nu+c,nu+c).toFixed(4),'rowW',Array.from({length:nv},(_,j)=>+d(j*nu,j*nu+nu-1).toFixed(3)),'vn',x.vn,'ni',x.ni)}}
