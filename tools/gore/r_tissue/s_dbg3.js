const f=await stage('hermit',0,30,{seed:5});stepFrame(60);G.put({p:[6,0,24],yaw:0});stepFrame(1);calmOf(f);stepFrame(60);f.update=()=>{};stepFrame(1);f.dormant=true;
const H=Wounds.ready(f);const sp=spot(f,{matter:['skin'],mesh:0,bones:[8],dir:[-.71,.12,-.71],face:.85});
const h=H[0],A=h.an,v=sp.v,n=vnorm(h.turnWorld(sp.bone,[A.nrm[v*3],A.nrm[v*3+1],A.nrm[v*3+2]])),P=sp.world;const hz=vnorm(vcross([0,1,0],n));
const r=slash(f,vadd(vmad(P,hz,-.2),vmul(n,.05)),vadd(vmad(P,hz,.2),vmul(n,.05)),{into:vmul(n,-1),reach:.1,back:.9,n:4,power:1.2});
say('n',n,'P',P,'r',JSON.stringify(r||null).slice(0,200),'wounds',wounds().length,'dormant',f.dormant,'pending',!!Wounds.pending,'blows',Wounds.blows.filter(b=>b.on).length);
f.dormant=false;const r2=slash(f,vadd(vmad(P,hz,-.2),vmul(n,.05)),vadd(vmad(P,hz,.2),vmul(n,.05)),{into:vmul(n,-1),reach:.1,back:.9,n:4,power:1.2});say('awake',wounds().length);
