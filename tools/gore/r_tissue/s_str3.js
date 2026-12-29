// strings: the same wound (fixed seed), each string alone in its own colour of place: picture and numbers
const o=window.OPT||{};const f=await stage('hermit',0,30,{seed:5});stepFrame(60);G.put({p:[6,0,24],yaw:0});stepFrame(1);calmOf(f);stepFrame(60);f.update=()=>{};stepFrame(1);f.dormant=true;STUDIO=1;
const sp=spot(f,{matter:['skin'],mesh:0,bones:[8],dir:[-.71,.12,-.71],face:.9});const w=cutAt(f,sp,{kind:'cut',size:1,dir:[.7,.12,-.7]});w.seed=o.ws||.4137;w.tis=-1;
for(let i=0;i<60;i++){Tissue.eye=f.core().slice();stepFrame(1)}
const s=Tissue.sites.find(s=>s.on&&!s.gone);
const D=()=>{for(const x of Tissue.items)if(x.on&&x.kind===1&&x.site===s){const kd=TisBuf.b[x.v0*64+41];if(kd!==2)continue;const r=[];for(let i=0;i<x.n;i++){const d=[0,1,2].map(c=>x.p[i*3+c]-s.X[c]),X=vdot(d,s.S),Y=vdot(d,s.T),Z=vdot(d,s.N),u=Y/s.L,dp=s.skin(X,Y)-Z,D=s.deep(u),q=dp/D,cx=lerp(s.mid(u),s.floorX(u),clamp(q,0,1)),h=s.half(u)*(1-Math.pow(clamp(q,0,1),.85));
 r.push([(X*1e3).toFixed(0),(Y*1e3).toFixed(0),'dp'+(dp*1e3).toFixed(0),'w'+((h-Math.abs(X-cx))*1e3).toFixed(1)].join(','))}say('cut',x.cut,'brk',x.brk.toFixed(2),r.join(' | '))}};
view(w,.33,18,90,.4);await shot('a');D();
for(const y of Tissue.items)if(y.on&&y.site===s&&!(y.kind===1&&TisBuf.b[y.v0*64+41]===2))y.on=false;Tissue.dirty=true;view(w,.33,18,90,.4);await shot('b');view(w,.2,18,60,.4);await shot('c');
