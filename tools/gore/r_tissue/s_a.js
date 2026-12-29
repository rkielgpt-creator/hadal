const id=window.ARG||'hermit';const o=window.OPT||{};const f=await stage(id);stepFrame(60);G.put({p:[6,0,24],yaw:0});stepFrame(1);
const c=f.core();
slash(f,vadd(c,o.p0||[-.3,.2,-.6]),vadd(c,o.p1||[.3,-.05,-.6]),{heavy:o.heavy===undefined?true:o.heavy,n:3,kind:o.kind,power:o.power});stepFrame(o.wait||40);
for(const w of wounds())say(JSON.stringify(winfo(w)).slice(0,330));
const ws=wounds().sort((a,b)=>b.L*b.D-a.L*a.D);const w=ws[o.pick||0];const d=o.dist||.45;const sh=o.shots||'abf';
STUDIO=1;if(sh.includes('a')){view(w,d,15,90);await shot('a')}if(sh.includes('b')){view(w,d*.55,40,90);await shot('b')}if(sh.includes('c')){view(w,d*.55,50,270);await shot('c')}if(sh.includes('d')){view(w,d*.6,55,0);await shot('d')}
STUDIO=0;if(sh.includes('e')){view(w,d,15,90);await shot('e')}if(sh.includes('f')){view(w,1.6,10,90,.6);await shot('f')}
