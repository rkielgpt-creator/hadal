const id=window.ARG||'chorister';const o=window.OPT||{};const f=await stage(id);stepFrame(60);
const H=Wounds.ready(f),h=H[0];const L=Skeleton.of(h);say('pieces',L.length);
const cnt={};for(const s of L){cnt[s.bone]=(cnt[s.bone]||0)+1}say('by bone',cnt);
const sp=spot(f,{matter:['skin','flesh'],dy:o.dy||0,dx:o.dx||0});say('spot bone',sp.bone,sp.p);
const N=h.an.nrm,v=sp.v,n=vnorm([N[v*3],N[v*3+1],N[v*3+2]]);
const near=L.map(s=>({b:s.bone,rib:s.rib,d:+Skeleton.gap(s,sp.p).toFixed(3),below:+Skeleton.gap(s,vmad(sp.p,n,-.04)).toFixed(3),ra:+s.ra.toFixed(3)})).sort((a,b)=>a.d-b.d).slice(0,6);say(near);
const w=cutAt(f,sp,{size:1.2,dir:[1,.2,0]});say('bones',w.bones.length,'along',Skeleton.along(h,w,8).length,'D',w.D,'nn',w.nn,'c',w.c);
const P=[];for(let i=-2;i<=2;i++)for(const e of [0,.5,1])P.push(w.floor(i*.45,[0,0,0],e).map(x=>+x.toFixed(3)));say(P.slice(6,9));
say('gaps',P.map(p=>+Math.min(...L.map(s=>Skeleton.gap(s,p))).toFixed(3)));say('up',[...w.up].map(x=>+x.toFixed(3)),'deep',[...w.deep].map(x=>+x.toFixed(2)));
