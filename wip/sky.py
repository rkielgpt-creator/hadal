# sky.py outdir tier w h rooms install.js turns k : pictures of rooms with a skyline put up by install.js (gets `S`, the way the room looks; or "-" for what the game puts up), and without one if NONE=1
import subprocess,sys,json,os
out,tier,w,h,rooms,inst,turns,k=sys.argv[1:9]
I='' if inst=='-' else open(inst).read()
js="""(async()=>{const r=%s;UI.start(true,0,112);step(30);await App.follow;const id=r.split('.')[0];
 if(!await G.travel(id,{seed:351,quiet:true,room:r}))throw Error('travel');await App.follow;await settle(3);for(const s of G.spots.slice())G.removeFoe(s);
 let n=World.nodes.find(n=>n.tpl===r);for(let i=0;i<60&&!World.live.get(n.id);i++){step(4);await wait(60);}
 const f=n.focus||{p:[n.x,0,n.z]},F=[f.p?f.p[0]:n.x,f.p?f.p[2]:n.z],yaw=n.yaw,I=[n.x-sin(yaw)*n.r,n.z-cos(yaw)*n.r],FD=hypot(I[0]-F[0],I[1]-F[1]),S=atan2(F[0]-I[0],F[1]-I[1]),b3=Math.min(FD-1,9)*.9;
 let x=F[0]-sin(S)*b3,z=F[1]-cos(S)*b3;
 for(let i=0;i<30;i++)for(let j=0;j<20;j++){R.stepTiles(1/60);R.stepSilt(1/60);}
 %s
 let j=0;
 for(const t of [%s]){const W=S+t;G.put({p:[x,World.height(x,z),z],yaw:W});G.cam.yaw=W;await settle(1);step(40);
  for(const off of %s){Skyline.keep=Skyline.keep||Skyline.mesh;Skyline.mesh=off?null:Skyline.keep;for(let i=0;i<%s;i++){G.update(1/60);R.render(G.focus||G.player.pos);}gl.finish();await save(r+'_'+j+(off?'_none':'_sky'),App.cv.toDataURL('image/jpeg',.92));}
  j++;}
 console.warn(r,JSON.stringify(R.cost));
 const e=gl.getError();if(e)console.error('GL',e);
})()"""
P=[]
for r in rooms.split(','):
  f=f'/tmp/w/sky_{r}.js';open(f,'w').write(js%(json.dumps(r),I,turns,'[true,false]' if os.environ.get('NONE') else '[false]',k));P.append(subprocess.Popen(['node','/tmp/w/shot.mjs',f,out,tier,w,h],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True))
for p in P:
  o=p.communicate()[0];print('\n'.join(dict.fromkeys(l[:400] for l in o.splitlines() if 'ReadPixels' not in l and 'boot' not in l)))
