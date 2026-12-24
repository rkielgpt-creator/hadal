# cost of creatures in real WebKit, milliseconds a frame each.  tools/tests/webkit_foes.sh [id[,id]] [file to load]
import os
IDS=os.environ.get('FOES','chorister');LOAD=os.environ.get('LOAD','')
for i in range(400):
    if js("return typeof App!=='undefined'&&!!App.boot"):break
    time.sleep(.5)
print(ajs("window.MANUAL=1;window.FORCE_Q=0;await App.boot();App.loop=()=>{};return 'booted '+(App.err||'')"))
print(ajs("""for(const x of '"""+LOAD+"""'.split(',').filter(x=>x)){const s=document.createElement('script');s.textContent=await(await fetch(x)).text();document.body.append(s);}
G.mode='play';G.cut=false;G.cine=null;G.later.length=0;Snd.play=()=>{};Snd.music=()=>{};G.flow=()=>{};for(const f of G.foes){f.gone=f.dead=true;f.deadT=f.deadT||0;}
const out=[];const base=(n)=>{const t=performance.now();for(let i=0;i<n;i++)G.update(1/60);return (performance.now()-t)/n;};G.player.reset([0,0,50],0);base(200);const b0=base(400);out.push('nobody '+b0.toFixed(2));
for(const id of '"""+IDS+"""'.split(',')){const d=Bestiary.get(id);const cls=d?d.cls:eval(id);const F=[];for(let k=0;k<4;k++){const f=new cls(G.assets,k+1,{x:-3+k*2,z:55+k%2,yaw:Math.PI,seed:k*3.3});F.push(f);}G.foes=F;G.player.inv=1e9;const keep=()=>{for(const f of F){f.hp=f.maxHp;}};const T={u:0};for(const f of F){const o=f.update;f.update=function(dt){const t=performance.now();o.call(this,dt);T.u+=performance.now()-t;};}
 base(240);const L=[];let w=0;for(let b=0;b<30;b++){T.u=0;for(let i=0;i<30;i++){keep();const t=performance.now();G.update(1/60);w=Math.max(w,performance.now()-t);}L.push(T.u/30/4);}L.sort((a,b)=>a-b);const n=1;T.u=(L[3]+L[4]+L[5])/3*4;/*the machine is shared: the quieter batches tell the truth*/out.push(id+': '+(T.u/n/4).toFixed(3)+' ms each, median batch '+L[15].toFixed(3));}
return out.join('  |  ')"""))
