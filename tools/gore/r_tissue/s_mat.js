// the same cut in one stuff after another, on one of the hermit's legs, where it is flat and faces sideways and nothing stands in the way. ARG: list "cloth,rope,…" (each may be stuff:inside:kind)
Tissue.what=(window.OPT||{}).what||null;if((window.OPT||{}).rare!==undefined)Tissue.rare=OPT.rare;const list=(window.ARG||'cloth,rope,wood').split(',');const o=window.OPT||{};STUDIO=o.studio===undefined?1:o.studio;const sh=o.shots||'fc';
const IN={cloth:'drowned',leather:'drowned',rope:'rope',wood:'wood',iron:'hollow',bronze:'hollow',bellskin:'slag',shell:'mantle',bone:'marrow',chalk:'mantle',wax:'wax',slag:'slag',glass:'light',stone:'stone',tar:'drowned',silt:'silt',hem:'slag',dough:'slag',skin:'drowned'};
for(const it of list){const [m,inn,kind,size]=it.split(':');const f=await stage('hermit',0,30,{seed:o.seed||5});stepFrame(60);G.put({p:[6,0,24],yaw:0});stepFrame(1);calmOf(f);stepFrame(60);f.update=()=>{};stepFrame(1);f.dormant=true;
 TisSite.prototype.paintAt0=TisSite.prototype.paintAt0||TisSite.prototype.paintAt;TisSite.prototype.paintAt=/skin|flesh/.test(m)?TisSite.prototype.paintAt0:function(){const M=MATTER[m];return tisPaint(vmul(M.c,.8),{rough:M.rough,metal:M.metal||0,tex:M.tex,s:M.s,fuzz:m==='cloth'?1:0})};
 const I=inn||IN[m]||'drowned';for(const h of Wounds.ready(f)){const b=I==='slag'?'fire':I==='wood'||I==='rope'||I==='hollow'?'brine':'blood';if(SPILLS[b])h.def.blood={...SPILLS[b]};h.inner=GoreTable.inner(I,h.def.blood);h.def.inside=I;h.tisIn=null}
 const sp=spot(f,{matter:['skin'],mesh:0,bones:[8],dir:[-.71,.12,-.71],face:.9});if(sp.none){say('no spot');continue}
 const w=cutAt(f,sp,{kind:kind||'cut',size:+(size||1),dir:o.dir||[.7,.12,-.7],matter:m});if(!w){say('no wound',m);continue}
 w.seed=o.ws||.4137;w.tis=-1;
 for(let i=0;i<(o.wait||110);i++){Tissue.eye=f.core().slice();stepFrame(1)}
 if(o.heat){w.heat=o.heat;w.char=o.char||0;w.write();stepFrame(1);w.heat=o.heat;w.write()}
 const k={};for(const x of Tissue.items)if(x.on){const n=x.constructor.name+(TisBuf.b[x.v0*64+41]);k[n]=(k[n]||0)+1}const i=winfo(w);say(it,i.kind,i.matter,'L',i.L,'W',i.W,'D',i.D,JSON.stringify(k));
 const d=o.dist||Math.max(.2,w.L*3);const V={f:[d,18,90],c:[d*.5,22,90],s:[d*.8,62,0],t:[d*.6,40,40],u:[d*.55,30,270],b:[d*.5,55,140]};
 const KK=o.xk||0;let bx=null;for(const x of Tissue.items)if(x.on&&x.kind===KK&&x.site.w===w&&(o.xis===undefined||TisBuf.b[x.v0*64+41]===o.xis)&&(!bx||x.vn>bx.vn))bx=x;
 for(const c of sh){const v=V[c];
  if('xyzq'.includes(c)){if(!bx)continue;let p=[0,0,0];if(bx.p){const P=bx.p,N=bx.nv?bx.nu*bx.nv:bx.n,q0=KK===0?bx.nu:0;for(let i=q0;i<N;i++)for(let k=0;k<3;k++)p[k]+=P[i*3+k]/(N-q0)}else p=[bx.A.x[0],bx.A.x[1],bx.A.x[2]];
   const s=bx.site,dd=o.xdist||.16,q={x:[1,0,.35],y:[.8,.7,.1],z:[.75,-.7,.1],q:[.7,.1,-.75]}[c],dv=vnorm([0,1,2].map(k=>s.N[k]*q[0]+s.T[k]*q[1]-s.S[k]*q[2]*Math.sign(s.S[1]||1)*-1));camAt(vmad(p,dv,dd),p,o.xfov||.5);await shot(m+(kind||'')+'_'+c);continue}
  view(w,v[0],v[1],v[2],.5);await shot(m+(kind||'')+'_'+c)}}
