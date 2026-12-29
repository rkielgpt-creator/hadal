// the molten strings of a hot casting man: where their knots are
const f=await stage('casting',0,30,{seed:5});stepFrame(60);G.put({p:[6,0,24],yaw:0});stepFrame(1);calmOf(f);stepFrame(60);f.update=()=>{};stepFrame(1);f.dormant=true;STUDIO=1;const H=Wounds.ready(f);say('heat',f.heat,'hides',H.length);
const sp=spot(f,{matter:['dough'],dir:[-.3,.12,-.9],face:.8});const w=cutAt(f,sp,{kind:'cut',size:1,dir:[.7,.12,-.7]});say('wound',winfo(w));w.seed=OPT.ws||.4;w.tis=-1;
for(let i=0;i<8;i++){for(let j=0;j<10;j++){Tissue.eye=f.core().slice();stepFrame(1)}
 for(const x of Tissue.items)if(x.on&&x.kind===1&&TisBuf.b[x.v0*64+41]===5){const s=x.site,L=n=>{const d=[0,1,2].map(c=>x.p[n*3+c]-s.X[c]);return [vdot(d,s.S),vdot(d,s.T),vdot(d,s.N)].map(v=>+(v*1000).toFixed(0)).join(',')};if(i===0||i===7)say(i,'cut',x.cut,'brk',x.brk,'len',(x.len*1000).toFixed(0),Array.from({length:x.n},(_,n)=>L(n)).join('  '),'r',Array.from(x.r.slice(0,x.n)).map(v=>(v*1000).toFixed(1)).join(' '))}}
const up0=w.h.turnWorld(w.bone,w.side())[1]>0?90:270;view(w,.36,16,up0,.5);await shot('f');view(w,.24,22,up0,.5);await shot('c')
