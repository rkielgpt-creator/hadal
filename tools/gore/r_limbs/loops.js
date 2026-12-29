// dry: what does a cut through each part give? loops of each shell: closed or open, matter, size
await boot();
UI.start(true, 0, 112);
step(525);
const out = [];
const chain = pts => { // segments -> loops by position
  const K = p => Math.round(p[0]*5000)+','+Math.round(p[1]*5000)+','+Math.round(p[2]*5000);
  const near = new Map(); const nodes=[]; const id=p=>{const c=[Math.round(p[0]*5000),Math.round(p[1]*5000),Math.round(p[2]*5000)];for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(let dz=-1;dz<=1;dz++){const k=(c[0]+dx)+','+(c[1]+dy)+','+(c[2]+dz);if(near.has(k))return near.get(k)}const k=c.join(',');near.set(k,nodes.length);nodes.push({p,e:[]});return nodes.length-1};
  const seg=[];for(let i=0;i<pts.length;i+=2){const a=id(pts[i]),b=id(pts[i+1]);if(a!==b){seg.push([a,b]);nodes[a].e.push(seg.length-1);nodes[b].e.push(seg.length-1)}}
  const used=new Uint8Array(seg.length),loops=[];
  for(let s=0;s<seg.length;s++){if(used[s])continue;used[s]=1;const L=[seg[s][0],seg[s][1]];for(let dir=0;dir<2;dir++){for(;;){const end=dir?L[0]:L[L.length-1];const e=nodes[end].e.find(q=>!used[q]);if(e===undefined)break;used[e]=1;const o=seg[e][0]===end?seg[e][1]:seg[e][0];dir?L.unshift(o):L.push(o)}}
   loops.push({n:L.length,closed:L[0]===L[L.length-1],p:L.map(i=>nodes[i].p)})}
  return loops};
const S0 = Carve.split;
let rec=null;
Carve.split=function(h,side,o){const an=h.an,isl=an.islands();const face=this.face;const all=[];
  const seg0=this.seg;this.seg=function(loops,id,A,e,f){const P=v=>[A.lo[0]+A.u16[v*14]/A.k,A.lo[1]+A.u16[v*14+1]/A.k,A.lo[2]+A.u16[v*14+2]/A.k];all.push(P(e),P(f));(this._m=this._m||[]).push(LAYER_IS[LAYERS[A.b[e*28+7]&63]]);return seg0.call(this,loops,id,A,e,f)};this._m=[];
  const r=S0.call(this,h,side,o);this.seg=seg0;rec={all,m:this._m,o};return r};
const ids=process_ids();
function process_ids(){return [['chorister',['armL','armR','legL','head']],['hermit',['arm0','arm3']],['widow',['armL']],['gleaner',['armL']],['hound',['head']],['penitent',['armL','armR','head']],['sisters',['legL','head']]]}
for(const [id,parts] of ids){
  for(const part of [...parts,'WHOLE']){
    G.clearFoes();const s=G.spawnFoe(id,{x:0,z:31.5,yaw:PI,seed:5});await s.ready;const f=s.foe;G.put({p:[0,0,28],yaw:0});G.player.hp=1e6;
    for(let i=0;i<300&&!(f.hides&&f.hides.length);i++){step(1);await wait(2)}
    f.dormant=false;f.hp=f.maxHp=9000;rec=null;let r;const t=performance.now();
    if(part==='WHOLE'){f.hp=0;const c=f.core(),h=f.hides[0],an=h.an;let b=0,bd=1e9;for(let k=0;k<an.nb;k++){if(an.to[k+1]===an.to[k])continue;const g=k*4,q=h.toWorld(k,[an.ball[g],an.ball[g+1],an.ball[g+2]]);const d=vdist(q,c)-an.ball[g+3]*.5;if(d<bd){bd=d;b=k}}
      r=BodyParts.cleave(f,h,c,vnorm([.25,1,.1]),{bone:b,matter:'skin',v:[1,0,0]})}
    else r=Wounds.sever(f,part,{dir:[.4,.3,-.6]});
    const ms=performance.now()-t;
    if(!rec||!r){console.log(id,part,'nothing');continue}
    const L=chain(rec.all);const o=rec.o,n=o.n;const U=vnorm(Math.abs(n[1])<.9?vcross([0,1,0],n):vcross([1,0,0],n)),V=vcross(n,U);
    console.log('==',id,part,'ms',ms.toFixed(1),'bones',Skeleton.of(f.hides[0]).length,'segs',rec.all.length/2,'loops',L.length);
    // matter by nearest segment
    const desc=L.map(l=>{let per=0,ar=0,mx=0;const q=l.p.map(p=>[vdot(vsub(p,o.c),U),vdot(vsub(p,o.c),V),vdot(vsub(p,o.c),n)]);let zz=0;for(let i=1;i<q.length;i++){per+=Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]);ar+=q[i-1][0]*q[i][1]-q[i][0]*q[i-1][1]}
      let cx=0,cy=0;for(const a of q){cx+=a[0]/q.length;cy+=a[1]/q.length;zz=Math.max(zz,Math.abs(a[2]))}
      const cnt={};for(let i=0;i<rec.all.length;i+=2){if(vdist(rec.all[i],l.p[1])<.02&&l.p.some(p=>vdist(p,rec.all[i])<1e-4)){const m=rec.m[i/2];cnt[m]=(cnt[m]||0)+1}}
      return {n:l.n,c:l.closed?1:0,per:+(per*100).toFixed(1),area:+(Math.abs(ar)/2*1e4).toFixed(2),th:+(Math.abs(ar)/per*1000).toFixed(1),at:[+(cx*100).toFixed(1),+(cy*100).toFixed(1)],z:+(zz*1000).toFixed(0),m:Object.entries(cnt).map(e=>e.join('')).join(' ')}}).sort((a,b)=>b.area-a.area);
    for(const d of desc.slice(0,14))console.log('  ',JSON.stringify(d));
    if(desc.length>14)console.log('   …',desc.length-14,'more; open',desc.filter(d=>!d.c).length);
  }
}
return 'ok';
