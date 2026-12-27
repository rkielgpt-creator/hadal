# reel.py outdir tier w h regions back frames [run] : he goes to the main door and through it, 30 pictures a second, every one kept
import subprocess,sys,json,os
out,tier,w,h,regs,back,fr=sys.argv[1:8]
js="""(async()=>{const id=%s;UI.start(true,0,112);step(30);await App.follow;
 await G.travel(id,{seed:351,quiet:true});await App.follow;await settle(2);
 for(const s of G.spots.slice())G.removeFoe(s);
 const n=World.node||World.nodes[0];const o=n.doors.find(d=>d.main),B=%s;
 let x=o.x-o.ux*B,z=o.z-o.uz*B;G.put({p:[x,World.height(x,z),z],yaw:o.yaw});G.cam.yaw=o.yaw;G.cam.pitch=.10;
 const born=()=>[...R.tiles.values()].some(t=>t.b&&t.b.gold&&t.b.age>0);
 for(let i=0;i<4;i++){G.update(1/60);R.render(G.focus||G.player.pos);}
 document.body.classList.add('film');let since=-1;
 for(let i=0;i<%s;i++){Input.keys.KeyW=1;for(let k=0;k<2;k++){G.update(1/60);if(k<1){R.stepTiles(1/60);R.stepSilt(1/60);}}R.render(G.focus||G.player.pos);gl.finish();if(since<0&&born()){since=i;console.warn(id,'front starts at picture',i);}
  await save(id+'_'+String(i).padStart(3,'0'),App.cv.toDataURL('image/jpeg',.93));await wait(4);}
 const e=gl.getError();if(e)console.error('GL',e);
})()"""
P=[]
for r in regs.split(','):
  f=f'/tmp/w/reel_{r}_{tier}.js';open(f,'w').write(js%(json.dumps(r),back,fr));P.append(subprocess.Popen(['node','/tmp/w/shot.mjs',f,out,tier,w,h],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True))
for p in P:
  o=p.communicate()[0];print('\n'.join(l[:300] for l in o.splitlines() if 'ReadPixels' not in l and 'boot' not in l))
