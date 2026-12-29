// how often a flap of hide fails to grow, and why. ARG creature; OPT as in s_seeds.js; n seeds
const id=window.ARG||'hermit';const o=window.OPT||{};const f=await stage(id,0,30,{seed:o.seed||5});stepFrame(60);G.put({p:[6,0,24],yaw:0});stepFrame(1);calmOf(f);stepFrame(60);f.update=()=>{};stepFrame(1);f.dormant=true;STUDIO=1;
const out=[];
for(const c of (o.cases||[{}])){const q={...o,...c};const sp=spot(f,{matter:(q.m||'skin').split(','),mesh:q.mesh||0,bones:q.bones,dy:q.dy||0,dir:q.dir||[-.71,.12,-.71],face:.8});if(!sp){out.push('no spot');continue}const w=cutAt(f,sp,{kind:q.kind||'cut',size:q.size||1.4,dir:q.along||[.7,.12,-.7],matter:q.mat});
let bad=[],n=0,tot=0;const mk=TisSheet.prototype.make;let call=0,fail=0;TisSheet.prototype.make=function(s,oo,r){call++;const k=mk.call(this,s,oo,r);if(k===false){fail++;bad.push(w.seed+':'+[oo.hx[0],oo.hy[0],oo.hx[oo.nu-1],oo.hy[oo.nu-1]].map(x=>x.toFixed(3)).join(' '))}return k};
for(let i=0;i<(q.n||24);i++){w.seed=(i+.5)/(q.n||24);w.tis=-1;for(let k=0;k<3;k++){Tissue.eye=f.core().slice();stepFrame(1)}const fl=Tissue.items.filter(x=>x.on&&x.kind===0&&x.site.w===w&&!x.site.gone).length;if(!fl)n++;tot+=fl}
TisSheet.prototype.make=mk;out.push(`${id} ${q.kind||'cut'} L ${w.L.toFixed(3)} W ${w.W.toFixed(3)} D ${w.D.toFixed(3)} calls ${call} fail ${fail}; no sheet at all ${n} of ${q.n||24}, sheets ${tot}; ${bad.slice(0,8).join(' | ')}`)}
await say(out.join('\n'));
