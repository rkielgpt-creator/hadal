// several cuts in one session: OPT={runs:[{id,part,...}], ...common}
const cutRun=async(id,o,PRE)=>{
const f=await stage(id,0,30,{seed:5,...(o.stage||{})});if(id==='abbess'&&f.intro){f.intro();for(let i=0;i<900&&f.state==='intro';i++)stepFrame(1)}
stepFrame(o.pre||60);G.put({p:[f.pos[0]+5,0,f.pos[2]-5],yaw:0});stepFrame(1);
if(o.reseed!==undefined){for(let i=0;i<o.reseed;i++)Math.random()}
if(o.inside||o.matterAll){for(const h of Wounds.ready(f)){if(o.inside)h.def.inside=o.inside;if(o.blood)h.def.blood={...SPILLS[o.blood]};h.inner=GoreTable.inner(h.def.inside,h.def.blood)}}
const H=Wounds.ready(f);let cuts=[];if(o.nocut){STUDIO=1;for(let i=0;i<window.CAMS.length;i++){camAt(...window.CAMS[i]);await shot(PRE+'n'+i)}return}const sp0=Carve.split;Carve.split=function(h,side,q){cuts.push({h,c:q.c&&q.c.slice(),n:q.n&&q.n.slice(),bone:q.bone});const t=performance.now(),r=sp0.call(this,h,side,q);if(q.plan){const S=q.plan;cuts[cuts.length-1].c=S.c.map((v,k)=>v+S.U[k]*S.mx+S.V[k]*S.my+S.n[k]*S.zm);cuts[cuts.length-1].plan=1}cuts[cuts.length-1].ms=performance.now()-t;cuts[cuts.length-1].tris=r.ni/3;return r};
let r=null;const parts=(Wounds.facts(f).parts||[]).map(p=>p.id);const part=o.part||parts[0];
const keep={};if(o.clean)for(const k of ['burst','pour','tie']){keep[k]=Spill[k];Spill[k]=()=>null}
const t0=performance.now();
if(o.whole){f.hp=0;const c=f.core();const p=vadd(c,[0,o.h||0,0]);const nrm=vnorm(o.nrm||[.25,1,.1]);const h=H[0];const an=h.an;let b=0,bd=1e9;for(let k=0;k<an.nb;k++){if(an.to[k+1]===an.to[k])continue;const g=k*4,q=h.toWorld(k,[an.ball[g],an.ball[g+1],an.ball[g+2]]);const d=vdist(q,p)-an.ball[g+3]*.5;if(d<bd){bd=d;b=k}}
 b=o.bone===undefined?b:o.bone;r=BodyParts.cleave(f,h,p,nrm,{bone:b,matter:o.matter||'skin',v:o.v||[1.5,0,.5]});say('cleave bone',b)}
else r=Wounds.sever(f,part,{dir:o.dir||[.4,.3,-.6],where:o.where,force:o.force||.5,matter:o.matter,tear:o.tear});
const t1=performance.now();for(const k in keep)Spill[k]=keep[k];
if(!r){say('NOTHING CAME OFF',id,part,parts);Carve.split=sp0;return}
const C=cuts.find(q=>q.plan)||cuts[0];say(id,o.whole?'whole':part,'ms total',(t1-t0).toFixed(1),'split',C.ms.toFixed(1),'piece r',r.r.toFixed(3),'extra tris',(f.hides[0].extra||[]).map(x=>x.ix.length/3),'piece tris',C.tris);
const stump=()=>{const h=C.h;return{p:h.toWorld(C.bone,C.c),n:vnorm(h.turnWorld(C.bone,C.n))}};
const piece=()=>{const k=r.map.indexOf(C.bone);const B=R.bones,q=(r.bones.row*MAXB+r.bones.from+Math.max(0,k))*12;const T=(v,w)=>[0,1,2].map(i=>B[q+i*4]*v[0]+B[q+i*4+1]*v[1]+B[q+i*4+2]*v[2]+(w?B[q+i*4+3]:0));return{p:T(C.c,1),n:vnorm(T(vmul(C.n,-1),0))}};
const look=(q,d,el,az,fov=.45)=>{const n=q.n;let t=vcross(Math.abs(n[1])<.9?[0,1,0]:[1,0,0],n);t=vnorm(t);const s=vcross(n,t);const e=el*Math.PI/180,a=az*Math.PI/180;const dd=vadd(vmul(n,Math.cos(e)),vmul(vadd(vmul(t,Math.cos(a)),vmul(s,Math.sin(a))),Math.sin(e)));let pos=vmad(q.p,dd,d);const g=World.height(pos[0],pos[2])+.03;if(pos[1]<g)pos[1]=g;window.CAMS=window.CAMS||[];window.CAMS.push([pos,q.p,fov,Math.abs(dd[1])>.93?t:[0,1,0]]);camAt(pos,q.p,fov,Math.abs(dd[1])>.93?t:[0,1,0])};
const D=o.dist||.32;
const S=o.studio===undefined?1:o.studio;STUDIO=S;const sh=o.shots||'abcdefgh';const az=o.az===undefined?30:o.az;
if(sh.includes('a')){look(stump(),D,8,az);await shot(PRE+'a_front')}
if(sh.includes('b')){look(stump(),D,45,az);await shot(PRE+'b_slant')}
if(sh.includes('c')){look(stump(),D*1.1,78,az);await shot(PRE+'c_side')}
if(sh.includes('d')){look(piece(),D,25,az+90);await shot(PRE+'d_piece')}
stepFrame(o.t1||20);
if(sh.includes('e')){const c=f.core();const y=o.y===undefined?.5:o.y;const q=(o.back||2.6)+(f.r||.5);STUDIO=S*.4;const m=vlerp(c,r.x,.4);camAt([m[0]-Math.sin(y)*q,c[1]+.35,m[2]-Math.cos(y)*q],m,.75);await shot(PRE+'e_mid')}
stepFrame(o.t2||90);STUDIO=S;
if(sh.includes('f')){look(piece(),D*1.25,30,az+90);await shot(PRE+'f_pface')}
if(sh.includes('g')){const q=Math.max(.6,r.r*4.2);STUDIO=S*.6;const y=o.gy===undefined?.7:o.gy;camAt([r.x[0]-Math.sin(y)*q,r.x[1]+q*.75,r.x[2]-Math.cos(y)*q],r.x,.55);await shot(PRE+'g_floor')}
if(sh.includes('h')){look(stump(),D*1.05,30,az+20);STUDIO=S;await shot(PRE+'h_stump2')}
if(sh.includes('i')){STUDIO=0;const c=f.core();const m=vlerp(c,r.x,.5);camAt([m[0]-1.6,m[1]+1.1,m[2]-2.8],m,.8);await shot(PRE+'i_play')}
if(sh.includes('z')){STUDIO=0;look(stump(),D,20,az);await shot(PRE+'z_game')}
Carve.split=sp0;/*CLEANUP*/if(!o.keep){for(const q of Debris.pieces.splice(0))q.free();const acts=f.acts||[f.act];for(let i=R.actors.length-1;i>=0;i--)if(acts.includes(R.actors[i]))R.actors.splice(i,1);G.clearFoes();stepFrame(2)}
};
const O=window.OPT||{};const runs=O.runs||[{id:window.ARG||'chorister'}];
for(let i=0;i<runs.length;i++){const q={...O,...runs[i]};delete q.runs;try{await cutRun(q.id,q,(q.name||(q.id.slice(0,4)+(q.whole?'W':q.part||'')))+'_')}catch(e){say('RUN ERR',q.id,String(e&&e.stack||e).slice(0,900))}}
