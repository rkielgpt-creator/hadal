# walk.py outdir tier w h room n every : he walks, every frame is drawn, and every so many are kept
import subprocess,sys,json
out,tier,w,h,rooms,n,ev=sys.argv[1:8]
js="""(async()=>{const r=%s;UI.start(true,0,112);step(30);await App.follow;const id=r.split('.')[0];
 if(!await G.travel(id,{seed:351,quiet:true,room:r}))throw Error('travel');await App.follow;await settle(3);for(const s of G.spots.slice())G.removeFoe(s);
 let n=World.nodes.find(n=>n.tpl===r);for(let i=0;i<60&&!World.live.get(n.id);i++){step(4);await wait(60);}
 const f=n.focus||{p:[n.x,0,n.z]},F=[f.p?f.p[0]:n.x,f.p?f.p[2]:n.z],yaw=n.yaw,I=[n.x-sin(yaw)*n.r,n.z-cos(yaw)*n.r],FD=hypot(I[0]-F[0],I[1]-F[1]),S=atan2(F[0]-I[0],F[1]-I[1])+3.6,b3=Math.min(FD-1,9)*.9;
 let x=F[0]-sin(S)*b3,z=F[1]-cos(S)*b3;const W=S+.5;G.put({p:[x,World.height(x,z),z],yaw:W});G.cam.yaw=W;await settle(1);for(let i=0;i<30;i++)for(let j=0;j<20;j++){R.stepTiles(1/60);R.stepSilt(1/60);}step(60);
 let turns=0;const p=G.player;
 for(let i=0;i<%s;i++){p.pos[0]+=sin(W)*.07;p.pos[2]+=cos(W)*.07;p.pos[1]=World.height(p.pos[0],p.pos[2]);G.update(1/60);R.render(G.focus||p.pos);
  if(i%%%s===0){gl.finish();await save(r+'_'+String(i).padStart(3,'0'),App.cv.toDataURL('image/jpeg',.92));let t=0;for(const s of Undergrowth.sites.values())for(const w of s.when)t+=Undergrowth.clock-w<.25;console.warn(i,'turning',t,'near',Undergrowth.near,'far',Undergrowth.far);}}
 const e=gl.getError();if(e)console.error('GL',e);
})()"""
P=[]
for r in rooms.split(','):
  f=f'/tmp/w/walk_{r}.js';open(f,'w').write(js%(json.dumps(r),n,ev));P.append(subprocess.Popen(['node','/tmp/w/shot.mjs',f,out,tier,w,h],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True))
for p in P:
  o=p.communicate()[0];print('\n'.join(l[:300] for l in o.splitlines() if 'ReadPixels' not in l and 'boot' not in l))
