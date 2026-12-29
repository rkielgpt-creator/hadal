const id=window.ARG||'hermit';const o=window.OPT||{};const f=await stage(id,0,30,{seed:o.seed||5});stepFrame(60);G.put({p:[6,0,24],yaw:0});stepFrame(1);calmOf(f);stepFrame(60);f.update=()=>{};stepFrame(1);f.dormant=true;STUDIO=1;
const sp=spot(f,{matter:(o.m||'skin').split(','),mesh:o.mesh||0,bones:o.bones,dy:o.dy||0,dir:o.dir||[-.71,.12,-.71],face:.8});const w=cutAt(f,sp,{kind:o.kind||'cut',size:o.size||1.4,dir:o.along||[.7,.12,-.7],matter:o.mat});
const out=[];const dr=TisSite.prototype.drop;const mk=TisSheet.prototype.make;let inn=false;
TisSheet.prototype.make=function(s,oo,r){inn=true;const k=mk.call(this,s,oo,r);inn=false;return k};
TisSite.prototype.drop=function(x,y,at,tol){const k=dr.call(this,x,y,at,tol);if(inn&&!k&&tol===undefined&&out.length<6){const g=[];for(let a=-4;a<=4;a++){let r='';for(let b=-6;b<=6;b++){const h=dr.call(this,x*0+a*w.W*.5,b*w.L*.166,at,9)?TisSkin.hit.h.toFixed(3):'  -  ';r+=' '+h}g.push(r)}out.push(`x ${x.toFixed(3)} y ${y.toFixed(3)} at ${at.toFixed(3)} h0 ${this.h0.toFixed(3)} R ${this.R.toFixed(3)} ntri ${TisSkin.n} isl ${TisSkin.isl} matter ${this.matter} free ${dr.call(this,x,y,at,9)?TisSkin.hit.h:'none'}\n`+g.join('\n'))}return k};
for(const ws of (o.seeds||[.1])){w.seed=ws;w.tis=-1;for(let i=0;i<4;i++){Tissue.eye=f.core().slice();stepFrame(1)}}
await say(`L ${w.L} W ${w.W} D ${w.D} bone ${w.bone} mesh ${w.h.an.d.name||''}`);await say(out.slice(0,2).join('\n\n'));
view(w,o.dist||.8,20,90,.6);await shot('a');view(w,2.4,10,90,.6);await shot('b');
