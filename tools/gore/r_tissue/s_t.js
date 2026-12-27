// node w.mjs <tag> s_t.js [w] [h] [tier]   ARG=<creature>  OPT={...}
// One creature, a few wounds made in chosen ways, each looked at from the front, the side and behind, then from the play camera, then across a movement.
// OPT: w: [{how:'open'|'slash', kind, size, heavy, power, matter:[..], bones:[..], face:[x,y,z], dy, dx, dir:[..], p0, p1, as}], shots: 'fsbpm', dist, wait, pick, tis: false (tissue off),
//      lvl: 'less', inside, blood, age, heat, lamp
const id=window.ARG||'hermit';const o=window.OPT||{};const f=await stage(id,0,30,{seed:o.seed||5});stepFrame(60);G.put({p:[6,0,24],yaw:0});stepFrame(1);
if(o.up){calmOf(f);stepFrame(o.up);f.update=()=>{};stepFrame(1)}
if(o.tis===false)Tissue.ready=false;if(o.lvl)Wounds.setLevel(o.lvl);if(o.rare)Tissue.rare=o.rare;if(o.what)Tissue.what=o.what;
if(o.inside){for(const h of Wounds.ready(f)){h.def.blood={...SPILLS[o.blood||'blood']};h.inner=GoreTable.inner(o.inside,h.def.blood);h.def.inside=o.inside}}
f.dormant=o.awake?false:true;const c=f.core();const L=[];
for(const q of (o.w||[{how:'open',kind:'cut',size:1.2}])){
 if(q.how==='slash'){const r=slash(f,vadd(c,q.p0||[-.3,.2,-.6]),vadd(c,q.p1||[.3,-.05,-.6]),{heavy:q.heavy===undefined?true:q.heavy,n:q.n||3,kind:q.kind,power:q.power,into:q.into});stepFrame(4);continue}
 const sp=spot(f,{matter:q.matter||['skin','flesh'],mesh:q.mesh||0,dy:q.dy||0,dx:q.dx||0,dir:q.face||[0,0,-1],bones:q.bones,face:q.fc});
 if(sp.none){say('no spot',JSON.stringify(q).slice(0,80),JSON.stringify(sp.seen));continue}
 const w=cutAt(f,sp,{kind:q.kind,size:q.size,dir:q.dir,matter:q.as});if(w){if(q.lean!==undefined){w.lean=q.lean;w.write();w.tis=-1}L.push(w)}stepFrame(3)}
for(let i=0;i<(o.wait||50);i++){Tissue.eye=f.core().slice();stepFrame(1)}
if(o.heat)for(const w of wounds()){w.heat=o.heat;w.char=o.char||0;w.write()}
if(o.age)for(const w of wounds()){w.age+=o.age;w.dry=Math.min(1,o.age/40);w.spread=1-Math.exp(-w.age/14);w.write()}
const ws=wounds().sort((a,b)=>b.L*b.D-a.L*a.D);say(id,'wounds',ws.length,'inside',JSON.stringify(f.hides[0].def.inside).slice(0,40),'blood',f.hides[0].def.blood.is);
for(const w of ws.slice(0,6)){const i=winfo(w);say(i.kind,i.matter,'bone',i.bone,'L',i.L,'W',i.W,'D',i.D,'lean',i.lean,'bones',i.bones,JSON.stringify(i.reach).slice(0,120))}
if(typeof Tissue!=='undefined'&&Tissue.items){const k={};for(const x of Tissue.items)if(x.on){const n=x.constructor.name;k[n]=(k[n]||0)+1}let nv=0;for(const x of Tissue.all)if(x.on)nv+=x.vn;say('tissue',JSON.stringify(k),'chunks',Tissue.chunks.filter(c=>c.on).length,'verts',nv,'tris',(Tissue.ni||0)/3,'groups',Tissue.groups.length/4)}
if(o.only){for(const x of Tissue.items)if(x.on&&!o.only.includes(x.kind)){x.on=false}Tissue.dirty=true}
// the clearest view of a wound from about the wanted direction: never from under the floor, never through the body
const clear=(w,d,el,az)=>{view(w,d,el,az,.5);const p=w.world([0,0,0]),q=CAM.pos;let r=0;for(let i=1;i<=6;i++){const m=vlerp(p,q,i/6);if(m[1]<World.height(m[0],m[2])+.05)r+=3}
 for(const h of f.hides)for(let v=0;v<h.an.n;v+=5){const x=h.posed(v),t=vdot(vsub(x,p),vsub(q,p))/(d*d);if(t>.12&&t<1&&vdist(x,vlerp(p,q,t))<.05*(1-t)+.012)r++}return r};
const best=(w,d,L_)=>{let b=null;for(const [el,az] of L_){const r=clear(w,d,el,az);if(!b||r<b[0])b=[r,el,az]}clear(w,d,b[1],b[2]);return b};
const sh=o.shots||'fsbp';const lamp=o.lamp===undefined?1:o.lamp;const picks=o.pick===undefined?[0]:[].concat(o.pick);
for(const pi of picks){const w=(o.byOrder?L:ws)[pi];if(!w)continue;const d=o.dist||Math.max(.2,w.L*3.4),n=picks.length>1?pi:'';
 STUDIO=lamp;
 if(sh.includes('f')){best(w,d,[[14,90],[14,270],[30,90],[30,270],[45,60]]);await shot('f'+n)}
 if(sh.includes('s')){best(w,d*.8,[[62,0],[62,180],[70,45],[70,135]]);await shot('s'+n)}
 if(sh.includes('b')){best(w,d*.9,[[38,270],[38,90],[50,300],[50,240]]);await shot('b'+n)}
 if(sh.includes('c')){best(w,d*.45,[[25,90],[25,270],[40,60]]);await shot('c'+n)}
 if(sh.includes('g')){STUDIO=0;best(w,d,[[14,90],[14,270],[30,90]]);await shot('g'+n);STUDIO=lamp}
 if(sh.includes('p')){STUDIO=o.plamp||0;const b=best(w,o.pdist||4.5,[[12,90],[12,270],[25,90],[25,270],[20,60],[20,120]]);CAM.fov=.75;await shot('p'+n);STUDIO=lamp}
 if(sh.includes('x')||sh.includes('y')||sh.includes('z')){ // close on the biggest sheet of this wound: its raw side, edge-on, and its outside
  const KK=o.xk||0;let bx=null;for(const x of Tissue.items)if(x.on&&x.kind===KK&&x.site.w===w&&(o.xis===undefined||TisBuf.b[x.v0*64+41]===o.xis)&&(!bx||x.vn>bx.vn))bx=x;
  if(bx){let c=[0,0,0];if(bx.p){const P=bx.p,N=bx.nv?bx.nu*bx.nv:bx.n,q0=KK===0?bx.nu:0;for(let i=q0;i<N;i++)for(let k=0;k<3;k++)c[k]+=P[i*3+k]/(N-q0);}else c=[bx.A.x[0],bx.A.x[1],bx.A.x[2]];const s=bx.site,dd=o.xdist||.34;
   const cam=(dir,nm)=>{STUDIO=lamp;const d=vnorm(dir);window.CAM={pos:vadd(c,vmul(d,dd)),look:c,up:[0,1,0],fov:o.xfov||.3};return shot(nm+n)};
   const out=vnorm(vsub(c,s.X));const go=async(L_,nm)=>{const b=best(w,d,L_);const dr=vnorm(vsub(CAM.pos,CAM.look));await cam(dr,nm)};
   if(o.free){
    if(sh.includes('x'))await cam(vadd(vadd(vmul(s.N,1),vmul(out,.5)),[0,.25,0]),'x');
    if(sh.includes('y'))await cam(vadd(vadd(vmul(s.N,.25),vmul(s.T,1)),[0,.15,0]),'y');
    if(sh.includes('z'))await cam(vadd(vadd(vmul(s.N,.6),vmul(out,-1)),[0,.3,0]),'z');
   }else{
    if(sh.includes('x'))await go([[14,90],[14,270],[30,90],[30,270],[45,60]],'x');
    if(sh.includes('y'))await go([[50,0],[50,180],[60,30],[60,150]],'y');
    if(sh.includes('z'))await go([[45,270],[45,90],[60,300],[60,240]],'z');}}}
 if(sh.includes('m')){ // across a movement: the body is shoved and the camera stays where it was, a metre off
  best(w,Math.max(.32,d*1.2),[[20,90],[20,270],[35,90]]);const cam={...CAM};f.dormant=false;
  for(let k=0;k<3;k++){for(let i=0;i<(o.mstep||7);i++){stepFrame(1)}const p=w.world([0,0,0]);window.CAM={...cam,pos:vadd(cam.pos,vsub(p,cam.look)),look:p};await shot('m'+n+k)}f.dormant=true}
}
if(o.err)say('glerr',gl.getError());
