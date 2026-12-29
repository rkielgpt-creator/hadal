const f=await stage('hermit',0,30,{seed:5});stepFrame(60);G.put({p:[6,0,24],yaw:0});stepFrame(1);calmOf(f);stepFrame(60);f.update=()=>{};stepFrame(1);f.dormant=true;STUDIO=1;
const sp=spot(f,{matter:['skin'],mesh:0,bones:[8],dir:[-.71,.12,-.71],face:.9});const w=cutAt(f,sp,{kind:'cut',size:1,dir:[.7,.12,-.7]});
const go=n=>{for(let i=0;i<n;i++){Tissue.eye=f.core().slice();stepFrame(1)}};
go(25);view(w,.33,18,90,.4);await shot('a');go(25);view(w,.33,18,90,.4);await shot('b');go(60);view(w,.33,18,90,.4);await shot('c');
const x=Tissue.items.filter(x=>x.on&&x.kind===1);say(x.map(x=>[TisBuf.b[x.v0*64+41],x.age.toFixed(2),x.fade.toFixed(2),x.cut,x.thin,x.ps].join('/')).join(' '));
for(const y of Tissue.items)if(y.on&&y.kind===3){y.on=false}Tissue.dirty=true;view(w,.33,18,90,.4);await shot('d');
