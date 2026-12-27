# pano.py region out.jpg [tier] [bare 1|0] [w h] [n views] [first deg] [step deg] : the skyline of a region all round, from the middle of its first room. bare: nothing else is drawn
import subprocess,sys,json,glob,os
from PIL import Image,ImageDraw
A=sys.argv[1:]+['']*9
reg,out=A[0],A[1];tier=A[2] or '1';bare=A[3] or '1';w=int(A[4] or 960);h=int(A[5] or 420);n=int(A[6] or 8);a0=float(A[7] or 0);st=float(A[8] or 45)
js="""(async()=>{UI.start(true,0,112);step(30);await App.follow;const id=%s;
 if(!await G.travel(id,{seed:351,quiet:true}))throw Error('travel');await App.follow;await settle(3);
 const P=G.player.pos.slice(),y=%s?0:World.height(P[0],P[2]);if(%s){R.drawScene=()=>{};R.drawLoose&&(R.drawLoose=()=>{});G.draw&&0;}else{for(let i=0;i<30;i++)for(let j=0;j<20;j++){R.stepTiles(1/60);R.stepSilt(1/60);}}
 %s
 const F=G.cam;const set=R.setCamera.bind(R);
 for(let k=0;k<%d;k++){const a=Skyline.yaw-(%f+k*%f)*Math.PI/180;
  R.setCamera=(p,l,u,f,q)=>set([P[0],y+2.7,P[2]],[P[0]+sin(a)*20,y+2.7+1.9,P[2]+cos(a)*20],[0,1,0],f,q);
  for(let i=0;i<8;i++){G.update(1/60);R.render(G.player.pos);}
  gl.finish();await save('p'+k,App.cv.toDataURL('image/jpeg',.93));}
 console.warn(JSON.stringify(R.cost),'fov',R.cam.fov);
 const e=gl.getError();if(e)console.error('GL',e);
})()"""%(json.dumps(reg),bare,bare,(open(os.environ['JSF']).read() if os.environ.get('JSF') else os.environ.get('JS','')),n,a0,st)
d='/tmp/w/pano_'+reg+os.environ.get('TAG','');os.makedirs(d,exist_ok=True);f=d+'/s.js';open(f,'w').write(js)
o=subprocess.run(['node','/tmp/w/shot.mjs',f,d,tier,str(w),str(h)],capture_output=True,text=True).stdout
print('\n'.join(dict.fromkeys(l[:400] for l in o.splitlines() if 'ReadPixels' not in l and 'boot' not in l)))
I=[Image.open(f'{d}/p{k}.jpg') for k in range(n)];c=2 if w>700 else 4
S=Image.new('RGB',(w*c,h*((n+c-1)//c)));D=ImageDraw.Draw(S)
for i,m in enumerate(I):
  S.paste(m,(i%c*w,i//c*h));D.text((i%c*w+6,i//c*h+4),f'{a0+i*st:.0f}°',fill=(255,255,255))
S.save(out,quality=90)
