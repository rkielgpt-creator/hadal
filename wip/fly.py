# fly.py outdir tier w h room 'name:ex,ey,ez,tx,ty,tz,fov;…' : pictures from anywhere; positions relative to where one comes in (right, up, ahead) of roomsf7's first view
import json,sys,subprocess
out,tier,w,h,room,views=sys.argv[1:7];pre=sys.argv[7] if len(sys.argv)>7 else ''
views=[(v.split(':')[0],[float(x) for x in v.split(':')[1].split(',')]) for v in views.split(';')]
js="""(async()=>{%s;UI.start(true,0,112);step(30);await App.follow;const sf=G.stepFoes;const p=G.player;
let cam=null;const oc=G.camera;G.camera=function(...a){if(!cam)return oc.apply(this,a);const {e,t,fov}=cam;R.setCamera(e,t,[0,1,0],fov,App.cv.width/App.cv.height);R.dof=[8,8,0,1];R.rad=[.5,.5,0];R.ab=0;this.lastCam={pos:e,look:t};};
const r=%s;const id=r.split('.')[0];if(!await G.travel(id,{seed:351,quiet:true,room:r}))throw Error('travel '+r);await App.follow;await settle(3);
for(const s of G.spots.slice())G.removeFoe(s);
let n=World.nodes.find(n=>n.tpl===r);for(let i=0;i<60&&!World.live.get(n.id);i++){step(4);await wait(60);}
const f=n.focus||{p:[n.x,0,n.z]};const F=[f.p?f.p[0]:n.x,f.p?f.p[2]:n.z];const yaw=n.yaw;const I=[n.x-sin(yaw)*n.r,n.z-cos(yaw)*n.r];const FD=hypot(I[0]-F[0],I[1]-F[1]);const back=Math.min(FD-1,9);const X=F[0]+(I[0]-F[0])/FD*back,Z=F[1]+(I[1]-F[1])/FD*back,W=atan2(F[0]-X,F[1]-Z);
G.put({p:[X,World.height(X,Z),Z],yaw:W});G.cam.yaw=W;await settle(1);for(let i=0;i<30;i++)for(let j=0;j<20;j++){R.stepTiles(1/60);R.stepSilt(1/60);}step(20);
const y=World.height(X,Z),fx=sin(W),fz=cos(W),at=(a,b,c)=>[X-fz*a+fx*c,y+b,Z+fx*a+fz*c];
for(const [nm,v] of %s){cam={e:at(v[0],v[1],v[2]),t:at(v[3],v[4],v[5]),fov:v[6]||.9};step(6);await shot(r+'_'+nm,6);console.warn(nm,'near',Undergrowth.near,'far',Undergrowth.far,'thin',Undergrowth.thin.toFixed(2));}
})()"""%(pre,json.dumps(room),json.dumps(views))
n=f'/tmp/w/fly_{room}_{tier}.js';open(n,'w').write(js)
o=subprocess.run(['node','/tmp/w/shot.mjs',n,out,tier,w,h],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True).stdout
print('\n'.join(l[:400] for l in o.splitlines() if 'ReadPixels' not in l))
