// one creature as it really is: for each stuff in OPT.m the most open, flattest place of that stuff on it is found by itself and cut there. ARG: creature, or creature:mesh
const [id,ms]=(window.ARG||'abbess').split(':');const o=window.OPT||{};const f=await stage(id,0,30,{seed:o.seed||5});stepFrame(60);G.put({p:[6,0,24],yaw:0});stepFrame(1);calmOf(f);stepFrame(o.up||60);f.update=()=>{};stepFrame(1);f.dormant=true;STUDIO=o.lamp===undefined?1:o.lamp;
if(o.lvl)Wounds.setLevel(o.lvl);if(o.what)Tissue.what=o.what;if(o.rare)Tissue.rare=o.rare;
const H=Wounds.ready(f),out=[];
for(const it of (o.m||'skin').split(',')){const [m,kind,size,ms2,nth2]=it.split(':');const list=[];
 for(let mi=0;mi<H.length;mi++){const mw=ms2||ms;if(mw!==undefined&&mw!==''&&+mw!==mi)continue;const h=H[mi],A=h.an,n=A.n;if(!h.PW){h.PW=new Float32Array(n*3);h.NW=new Float32Array(n*3);h.MW=[];for(let v=0;v<n;v++){const p=h.posed(v),q=vnorm(h.turnWorld(A.dom[v],[A.nrm[v*3],A.nrm[v*3+1],A.nrm[v*3+2]]));for(let c=0;c<3;c++){h.PW[v*3+c]=p[c];h.NW[v*3+c]=q[c]}h.MW.push(h.matterAt(v))}}
  const P=h.PW,N=h.NW,c=[];for(let v=0;v<n;v++)if(h.MW[v]===m&&Math.abs(N[v*3+1])<.75&&P[v*3+1]>World.height(P[v*3],P[v*3+2])+.25)c.push(v);
  const st=Math.max(1,c.length/140);for(let i=0;i<c.length;i+=st){const v=c[i|0],px=P[v*3],py=P[v*3+1],pz=P[v*3+2],nx=N[v*3],ny=N[v*3+1],nz=N[v*3+2];let turn=0,k=0,same=0,block=0,ext=0;
   for(let q=0;q<n;q+=2){const dx=P[q*3]-px,dy=P[q*3+1]-py,dz=P[q*3+2]-pz,l2=dx*dx+dy*dy+dz*dz;const t=dx*nx+dy*ny+dz*nz;if(l2<.0121){const d=nx*N[q*3]+ny*N[q*3+1]+nz*N[q*3+2];if(d>0||Math.abs(t)<.02){turn+=1-d;k++;if(h.MW[q]===m)same++}}if(t>.03&&t<.8&&l2-t*t<(.04+.3*t)**2)block++}
   list.push([(turn/(k||1))*2+(1-same/(k||1))*1.5+Math.min(3,block*.01)+(k<6?1:0),mi,v,(turn/(k||1)).toFixed(2),(same/(k||1)).toFixed(2),block,k])}}
 list.sort((a,b)=>a[0]-b[0]);if(!list.length){say('no',m,'on',id);continue}
 const b=list[Math.min(list.length-1,+(nth2||o.nth||0))],h=H[b[1]],A=h.an,v=b[2],nn=[0,1,2].map(c=>h.NW[v*3+c]);const hz=vnorm(vcross([0,1,0],nn));const ca=Math.cos((o.turn===undefined?15:o.turn)*PI/180),sa=Math.sin((o.turn===undefined?15:o.turn)*PI/180);const up=vcross(nn,hz);
 const dir=vadd(vmul(hz,ca),vmul(up,sa));const w=Wounds.open(f,A.dom[v],[A.pos[v*3],A.pos[v*3+1],A.pos[v*3+2]],{kind:kind||'cut',size:+(size||1),dir,mesh:b[1]});if(!w){say('no wound',m);continue}
 if(o.lean!==undefined){w.lean=o.lean;w.write()}if(o.ws){w.seed=o.ws;w.tis=-1}if(o.regrow)w.tis=-1;
 for(let i=0;i<(o.wait||80);i++){Tissue.eye=f.core().slice();stepFrame(1)}if(o.heat){w.heat=o.heat;w.char=o.char||0;w.write();stepFrame(1);w.heat=o.heat;w.write()}
 const k={};for(const x of Tissue.items)if(x.on&&x.site.w===w){const q=x.constructor.name+(TisBuf.b[x.v0*64+41]);k[q]=(k[q]||0)+1}say(id,m,'score',b[0].toFixed(2),'turn',b[3],'same',b[4],'block',b[5],'L',w.L.toFixed(3),'W',w.W.toFixed(3),JSON.stringify(k));
 const up0=w.h.turnWorld(w.bone,w.side())[1]>0?90:270;const d=o.dist||Math.max(.2,w.L*3.1);const V={f:[d,16,up0],c:[d*.55,20,up0],s:[d*.8,62,0],t:[d*.65,42,up0-50],u:[d*.6,30,up0+180],b:[d*.6,52,up0+45],p:[4,14,up0]};
 const KK=o.xk||0;let bx=null,bn=0;const cand=[];for(const x of Tissue.items)if(x.on&&x.kind===KK&&x.site.w===w&&(o.xis===undefined||TisBuf.b[x.v0*64+41]===o.xis))cand.push(x);cand.sort((a,b)=>b.vn-a.vn);bx=cand[o.xn||0];
 for(const c of (o.shots||'fc')){if('xyzq'.includes(c)){if(!bx){say('no such piece');continue}let p=[0,0,0];if(bx.p){const P=bx.p,N=bx.nv?bx.nu*bx.nv:bx.n,q0=KK===0?bx.nu:0;for(let i=q0;i<N;i++)for(let k=0;k<3;k++)p[k]+=P[i*3+k]/(N-q0)}else p=[bx.A.x[0],bx.A.x[1],bx.A.x[2]];
   const s=bx.site,dd=o.xdist||.16,q={x:[1,0,.35],y:[.8,.7,.1],z:[.75,-.7,.1],q:[.7,.1,-.75]}[c],dv=vnorm([0,1,2].map(k=>s.N[k]*q[0]+s.T[k]*q[1]-s.S[k]*q[2]*Math.sign(s.S[1]||1)*-1));camAt(vmad(p,dv,dd),p,o.xfov||.5);await shot(m+(kind||'')+'_'+c);continue}
  const z=V[c];view(w,z[0],z[1],z[2],c==='p'?.6:.5);await shot(m+(kind||'')+(nth2||'')+'_'+c)}}
