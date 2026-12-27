# nm.py room turn out.jpg [tier] : the picture with the names of what stands in it
import subprocess,sys,json
from PIL import Image,ImageDraw
room,turn,out=sys.argv[1:4];tier=sys.argv[4] if len(sys.argv)>4 else '1'
js="""(async()=>{const r=%s;UI.start(true,0,112);step(30);await App.follow;const id=r.split('.')[0];
 if(!await G.travel(id,{seed:351,quiet:true,room:r}))throw Error('travel');await App.follow;await settle(3);for(const s of G.spots.slice())G.removeFoe(s);
 let n=World.nodes.find(n=>n.tpl===r);for(let i=0;i<60&&!World.live.get(n.id);i++){step(4);await wait(60);}
 const f=n.focus||{p:[n.x,0,n.z]},F=[f.p?f.p[0]:n.x,f.p?f.p[2]:n.z],I=[n.x-sin(n.yaw)*n.r,n.z-cos(n.yaw)*n.r],FD=hypot(I[0]-F[0],I[1]-F[1]),S=atan2(F[0]-I[0],F[1]-I[1]),b3=Math.min(FD-1,9)*.9;
 let x=F[0]-sin(S)*b3,z=F[1]-cos(S)*b3;const W=S+%s;for(let i=0;i<30;i++)for(let j=0;j<20;j++){R.stepTiles(1/60);R.stepSilt(1/60);}
 G.put({p:[x,World.height(x,z),z],yaw:W});G.cam.yaw=W;await settle(1);step(40);
 for(let i=0;i<10;i++){G.update(1/60);R.render(G.focus||G.player.pos);}gl.finish();await save('nm_'+r,App.cv.toDataURL('image/jpeg',.92));
 const {V,P}=R.cam,E=R.cam.pos||R.cam.p||G.lastCam.pos,out=[];
 const all=[];for(const t of R.tiles.values())all.push(...t.statics);
 for(const s of all){const L=Batches.lists.get(s.vao);if(!L)continue;for(let i=0;i<L.n;i++){const o=i*16,q=L.source,b=L.boxes,p=[b[i*6],q[o+7]+1.6,b[i*6+2]];
  const v=[0,1,2].map(k=>V[k]*p[0]+V[k+4]*p[1]+V[k+8]*p[2]+V[k+12]);if(v[2]>-1)continue;const X=v[0]*P[0]/-v[2],Y=v[1]*P[5]/-v[2];if(Math.abs(X)>1.05||Math.abs(Y)>1.2)continue;out.push([s.name,X,Y,-v[2]]);}}
 console.error('LIST '+JSON.stringify(out));
})()"""
open('/tmp/w/nm.js','w').write(js%(json.dumps(room),turn))
o=subprocess.run(['node','/tmp/w/shotl.mjs','/tmp/w/nm.js','/tmp/w/lv/nm',tier,'1280','720'],capture_output=True,text=True,env={**__import__('os').environ}).stdout
# the console line is cut at 900 letters, so ask in parts
L=[l for l in o.splitlines() if 'LIST' in l]
print(o[-600:] if not L else '')
im=Image.open(f'/tmp/w/lv/nm/nm_{room}.jpg');d=ImageDraw.Draw(im)

import json as J
data=J.loads(L[0].split('LIST ',1)[1]) if L else []
data.sort(key=lambda q:-q[3])
for n,X,Y,D in data:
    if D>32: continue
    x=(X*.5+.5)*im.width;y=(-Y*.5+.5)*im.height
    d.text((x,y),f"{n[4:]} {D:.0f}",fill=(255,255,255),stroke_width=2,stroke_fill=(0,0,0))
im.save(out,quality=88)
