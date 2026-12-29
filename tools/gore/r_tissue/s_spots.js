const id=window.ARG||'hermit';const f=await stage(id,0,30,{seed:5});stepFrame(60);G.put({p:[6,0,24],yaw:0});stepFrame(1);calmOf(f);stepFrame(+(window.OPT&&OPT.up||60));f.update=()=>{};stepFrame(1);f.dormant=true;
const h=Wounds.ready(f)[0],A=h.an,N=A.nrm;const R_=[];
for(let b=0;b<44;b++)for(let a=0;a<8;a++){const d=[Math.sin(a*PI/4),.12,-Math.cos(a*PI/4)];const sp=spot(f,{matter:(window.OPT&&OPT.matter)||['skin','flesh'],mesh:0,bones:[b],dir:d,face:.9});if(sp.none)continue;const v=sp.v,n=vnorm(h.turnWorld(sp.bone,[N[v*3],N[v*3+1],N[v*3+2]])),p=sp.world;
 if(p[1]<World.height(p[0],p[2])+.25)continue;
 // flat: how far the skin round it turns away; clear: what stands in front of it
 let turn=0,k=0,block=0;for(let q=0;q<A.n;q+=3){const x=h.posed(q),dx=vsub(x,p),l=vlen(dx);if(l<.1){const m=vnorm(h.turnWorld(A.dom[q],[N[q*3],N[q*3+1],N[q*3+2]]));turn+=1-vdot(m,n);k++}const t=vdot(dx,n);if(t>.05&&t<.7&&l*l-t*t<Math.pow(.05+.25*t,2))block++}
 R_.push([turn/(k||1)+block*.02+Math.abs(n[1])*.2,b,d.map(x=>+x.toFixed(2)).join(','),n[1].toFixed(2),(turn/(k||1)).toFixed(2),block,p[1].toFixed(2)])}
R_.sort((a,b)=>a[0]-b[0]);for(const r of R_.slice(0,12))say('bone',r[1],'dir',r[2],'Ny',r[3],'turn',r[4],'block',r[5],'y',r[6]);
