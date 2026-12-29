// helpers that live in the page: staging, blows along chosen lines, cameras on wounds, a clean light
export const LIB=()=>{
 window.stage=async(id,x=0,z=30,o={})=>{G.clearFoes();const sp=G.spawnFoe(id,{x,z:z+(o.gap||1.5),yaw:Math.PI,...o});await sp.ready;const f=sp.foe;G.put({p:[x,0,z],yaw:0});G.player.maxHp=G.player.hp=9999;window.F=f;
  for(let i=0;i<300&&!(f.hides&&f.hides.length);i++){stepFrame(2);G.player.hp=9999;await new Promise(r=>setTimeout(r,3))}
  f.dormant=false;f.hp=f.maxHp=9999;f.stanceMax=1e9;return f};
 // freeze the creature's mind so it stands for its portrait
 window.freeze=()=>{window.FROZEN=1};
 // it forgets the hero and stands as it does when nothing is wrong; `f.update=()=>{}` then holds it still for its portrait
 window.calmOf=f=>{try{if(f.mind&&f.mind.sense){f.mind.sense=()=>0;f.mind.reset&&f.mind.reset()}f.roused=false;f.clip=null;if(f.want)f.want.x=f.want.z=f.want.turn=0;if(f.set&&f.calm)f.set('calm');else if(f.ready)f.ready(8)}catch(e){console.error('calmOf',e.message)}};
 // an edge drawn from world point P0 to P1 (both just outside the skin), pointing into the body along `into`
 window.slash=(f,P0,P1,o={})=>{const into=vnorm(o.into||vsub(f.core(),vlerp(P0,P1,.5)));const reach=o.reach||.5,back=o.back||1.1;
  const N=o.n||1;let r=null;for(let i=0;i<N;i++){const A=vlerp(P0,P1,i/N),B=vlerp(P0,P1,(i+1)/N);
   const e={who:G.player,a0:vmad(A,into,-back),b0:vmad(A,into,reach),a1:vmad(B,into,-back),b1:vmad(B,into,reach),kind:o.kind||'cut',power:o.power||(o.heavy?1.7:1),ed:o.ed||[0,1,0],dt:.05/N,dent:o.heavy?.045:0,dentR:.13,blade:u=>vlerp(vmad(B,into,-back),vmad(B,into,reach),u)};
   Wounds.swing(e);if(i===0)r=f.hurt(o.dmg||1,1,{p:vlerp(P0,P1,.5),dir:into,swing:vnorm(vsub(P1,P0)),by:G.player,heavy:!!o.heavy});Wounds.still(1/60)}
  Wounds.finish();G.stop=0;return r};
 // a place on the hide that faces dir (world), near the core's height (+dy) and middle (+dx), made of one of the matters wanted
 window.spot=(f,o={})=>{const H=Wounds.ready(f),h=H[o.mesh||0],A=h.an,N=A.nrm,want=o.matter,dir=vnorm(o.dir||[0,0,-1]);let best=-1,bs=-1e9;const c=f.core();const ty=c[1]+(o.dy||0),tx=c[0]+(o.dx||0);const seen={};
  const CB=[0,0,0];if(o.bones){let k=0;for(let v=0;v<A.n;v++)if(o.bones.includes(A.dom[v])){k++;for(let j=0;j<3;j++)CB[j]+=A.pos[v*3+j]}for(let j=0;j<3;j++)CB[j]/=k||1}
  for(let v=0;v<A.n;v++){const m=h.matterAt(v);seen[m]=(seen[m]||0)+1;if(want&&!want.includes(m))continue;const b=A.dom[v];if(o.bones&&!o.bones.includes(b))continue;const n=h.turnWorld(b,[N[v*3],N[v*3+1],N[v*3+2]]);const fc=vdot(vnorm(n),dir);if(fc<(o.face||.75))continue;const q=h.posed(v);const P0=A.pos;const sc=o.bones?fc*.2-Math.hypot(P0[v*3]-CB[0],P0[v*3+1]-CB[1],P0[v*3+2]-CB[2])*4:fc*.3-Math.abs(q[1]-ty)*3-Math.abs(q[0]-tx)*3;if(sc>bs){bs=sc;best=v}}
  if(best<0)return {none:1,seen};const P=A.pos;return {v:best,bone:A.dom[best],p:[P[best*3],P[best*3+1],P[best*3+2]],matter:h.matterAt(best),mesh:o.mesh||0,world:h.posed(best),seen}};
 // open a wound by hand at a spot, its length along dir (world)
 window.cutAt=(f,sp,o={})=>Wounds.open(f,sp.bone,sp.p,{kind:o.kind||'cut',size:o.size||1,dir:o.dir||[1,.25,0],mesh:sp.mesh,matter:o.matter});
 window.wounds=(f=F)=>{const l=[];for(const h of f.hides||[])for(const w of h.w)if(w.on)l.push(w);return l};
 window.winfo=w=>({kind:w.kind,matter:w.matter,bone:w.bone,L:+w.L.toFixed(4),W:+w.W.toFixed(4),D:+w.D.toFixed(4),lean:+(w.lean||0).toFixed(3),gape:+w.gape.toFixed(2),wet:+w.wet.toFixed(2),off:[...w.off].map(v=>+v.toFixed(4)),deep:[...w.deep].map(v=>+v.toFixed(3)),bones:(w.bones||[]).length,reach:w.reach});
 // camera on a wound: dist metres from it, az round its normal (0 = from along -t side), el degrees off the normal
 window.view=(w,dist=.6,el=25,az=0,fov=.5)=>{const p=w.world([0,0,0]),n=vnorm(w.h.turnWorld(w.bone,w.nn)),t=vnorm(w.h.turnWorld(w.bone,w.t)),s=vcross(n,t);const e=el*Math.PI/180,a=az*Math.PI/180;
  const d=vadd(vmul(n,Math.cos(e)),vmul(vadd(vmul(t,Math.cos(a)),vmul(s,Math.sin(a))),Math.sin(e)));const pos=vmad(p,d,dist);let up=Math.abs(d[1])>.92?t:[0,1,0];
  window.CAM={pos,look:p,up,fov};return CAM};
 window.camAt=(pos,look,fov=.6,up=[0,1,0])=>{window.CAM={pos,look,up,fov}};
 // let the game look at how high the stones lie round here (it does so only when it draws)
 window.warm=async(x,z)=>{if(typeof Lying==='undefined')return;Lying.when=-9;Lying.ask=[x,z];for(let i=0;i<12&&!(Math.abs(Lying.x-x)<.01);i++){R.render([x,World.height(x,z),z]);await new Promise(r=>setTimeout(r,4))}return Lying.x};
 // a clean lamp by the camera so the picture can be judged; k = how bright, 0 = the game's own light only
 window.STUDIO=0;
 window.snap=(n=1)=>{const c=window.CAM;const asp=App.cv.width/App.cv.height;for(let i=0;i<n;i++){R.setCamera(c.pos,c.look,c.up,c.fov,asp);
   const keep=R.lights;if(STUDIO){const f=vnorm(vsub(c.look,c.pos)),r=vnorm(vcross(f,c.up)),u=vcross(r,f);const d=vdist(c.pos,c.look);
    R.lights=[{p:vadd(vadd(c.pos,vmul(r,-d*.55)),vmul(u,d*.75)),c:[3.2*STUDIO*d*d,3.0*STUDIO*d*d,2.8*STUDIO*d*d],r:d*6+3,v:1},...keep.slice(0,7)]}
   R.render(c.look);R.lights=keep}
  return App.cv.toDataURL('image/jpeg',.93)};
};
