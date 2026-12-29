const f=await stage('hermit',0,30,{seed:5});stepFrame(60);G.put({p:[6,0,24],yaw:0});stepFrame(1);calmOf(f);stepFrame(60);f.update=()=>{};stepFrame(1);f.dormant=true;
const sp=spot(f,{matter:['skin'],mesh:0,bones:[8],dir:[-.71,.12,-.71],face:.9});const w=cutAt(f,sp,{kind:'cut',size:1,dir:[.7,.12,-.7],matter:'iron'});w.seed=.4137;w.tis=-1;
const R0=tisRim;let n=0;
const at0=TisSite.prototype.raised;
TisSite.prototype.raised=function(o){const r=at0.call(this,o);if(n<40){n++;const H=TisSkin.hit;say('hit',H.p.map(x=>x.toFixed(4)).join(),'raised',r.map(x=>x.toFixed(4)).join(),'uv',H.u.toFixed(3),H.v.toFixed(3),'t',H.t)}return r};
for(let i=0;i<3;i++){Tissue.eye=f.core().slice();stepFrame(1)}
say('L',w.L,'W',w.W,'c',w.c.map(x=>x.toFixed(4)).join(),'set',w.set_);
