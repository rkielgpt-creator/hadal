const o=window.OPT||{};const f=await stage('hermit',0,30,{seed:5});stepFrame(60);G.put({p:[6,0,24],yaw:0});stepFrame(1);calmOf(f);stepFrame(60);f.update=()=>{};stepFrame(1);f.dormant=true;STUDIO=1;
const sp=spot(f,{matter:['skin'],mesh:0,bones:[8],dir:[-.71,.12,-.71],face:.9});const w=cutAt(f,sp,{kind:'cut',size:1,dir:[.7,.12,-.7],matter:'iron'});w.seed=.4137;w.tis=-1;
TisSite.prototype.paintAt=function(){const M=MATTER.iron;return tisPaint(vmul(M.c,.8),{rough:M.rough,metal:M.metal||0,tex:M.tex,s:M.s})};
for(let i=0;i<110;i++){Tissue.eye=f.core().slice();stepFrame(1)}
const h=w.h,s=Tissue.sites.find(s=>s.on&&!s.gone&&s.w===w);const W3=(x,y,z)=>[0,1,2].map(k=>s.X[k]+s.S[k]*x+s.T[k]*y+s.N[k]*z);
say('S',s.S.map(x=>x.toFixed(2)).join(),'N',s.N.map(x=>x.toFixed(2)).join(),'T',s.T.map(x=>x.toFixed(2)).join());
const pts=[];const o3=[0,0,0];
for(let k=0;k<=24;k++){const u=-.96+1.92*k/24;for(const sd of [-1,1]){w.edge(u,sd,o3);const x=(o3[0]-w.c[0])*s.s[0]+(o3[1]-w.c[1])*s.s[1]+(o3[2]-w.c[2])*s.s[2];const y=u*w.L;pts.push([W3(x,y,s.rim(u,x)),sd>0?'#f00':'#0f0']);
 if(s.drop(x,y,s.h0)){const H=TisSkin.hit;pts.push([W3(x,y,H.h),sd>0?'#f80':'#8f0'])}}}
for(const x of Tissue.items)if(x.kind===2&&x.site===s&&x.vn>200){const M=x.M,A=x.A.x,f32=new Float32Array(TisBuf.b.buffer||TisBuf.b);const rows=9;for(let j=0;;j+=3){const v0=x.v0+j*rows;if(v0+rows>x.v0+x.vn/2-60)break;for(const i of [0,2]){const v=v0+i,q=[f32[v*16],f32[v*16+1],f32[v*16+2]];pts.push([[0,1,2].map(k=>A[k]+M[k*4]*q[0]+M[k*4+1]*q[1]+M[k*4+2]*q[2]),i?'#0ff':'#22f'])}}}
const mark=async(n)=>{const url=snap(1);const c=R.cam,im=new Image();im.src=url;await im.decode();const cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;const g=cv.getContext('2d');g.drawImage(im,0,0);
 for(const [p,col] of pts){const P=c.VP,X=P[0]*p[0]+P[4]*p[1]+P[8]*p[2]+P[12],Y=P[1]*p[0]+P[5]*p[1]+P[9]*p[2]+P[13],Wq=P[3]*p[0]+P[7]*p[1]+P[11]*p[2]+P[15];g.fillStyle=col;g.fillRect((X/Wq*.5+.5)*im.width-2,(.5-Y/Wq*.5)*im.height-2,4,4)}
 await saveShot(n,cv.toDataURL('image/jpeg',.93))};
view(w,.17,22,90,.5);await mark('a');view(w,.3,2,90,.5);await mark('b');for(const x of Tissue.items)x.on=false;Tissue.dirty=true;view(w,.17,22,90,.5);await mark('c');
