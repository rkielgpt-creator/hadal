# python3 wm.py out.jpg "name:t,t,t name2:t,t" yaw pitch metres [lookY]
# names: any move, or see / ease / own-trim / own-look / own-smooths / own-rock / go@speed / side@speed / back@speed / calm@speed ; env P=distance of the player, SIZE, COLS, STUDIO=1, FW follow, HERO=1 show him, LAND=1 blows land
import sys,os,json,subprocess
out,spec,yaw,pitch,d=sys.argv[1:6]
look=float(sys.argv[6]) if len(sys.argv)>6 else 1.0
moves=[(a.split(':')[0],[float(x) for x in a.split(':')[1].split(',')]) for a in spec.split()]
P=float(os.environ.get('P','2.2')); fw=float(os.environ.get('FW','0.6')); solo=os.environ.get('HERO','0')=='0'
js=f"""
const home=[HERE[0]+{os.environ.get('OX','0')},0,HERE[2]+{os.environ.get('OZ','0')}]; home[1]=World.height(home[0],home[2]);
const f = await stand('widow', {{ x: home[0], z: home[2], yaw: 0, seed: {os.environ.get('SEED','5')} }});
{ 'alone();' if solo else 'G.player.takeHit=()=>"none";' if os.environ.get('LAND','0')=='0' else '' }
f.mind.think = () => null; f.mind.sense = () => 0; f.maxHp=f.hp=1e5;
UI.note = () => {{}}; Story.bark = () => {{}};
const PA={os.environ.get('PA','0')};
const put=(z={P})=>{{ if (G.player.held) return; const x=home[0]+Math.sin(PA)*z, w=home[2]+Math.cos(PA)*z; G.player.pos=[x,World.height(x,w),w]; G.player.yaw=Math.PI+PA; G.player.inv=0; }};
const still=function(){{this.want.x=this.want.z=0;this.want.yaw=0;this.want.turn=1;}};
put(); f.rouse(true); f.fight=still; step(40);
{os.environ.get('CODE','')}
for (const [name, ts] of {json.dumps(moves)}) {{
  f.pos=home.slice(); f.yaw=0; f.v[0]=f.v[1]=0; f.push[0]=f.push[1]=0; f.dead=false; f.deadT=0; f.disv=0; f.hp=1e5; f.roused=true; f.mood=1; f.fight=still; f.dark=0; f.lampK=1; f.lost={{}}; f.own=''; f.himT=0; f.hop=null; if (G.player.held) G.player.release(); f.stand(); put(); f.ready&&f.ready(); step(40);
  const m=f.moves[name], cam=()=>view([lerp(home[0],f.pos[0],{fw}), f.pos[1]+{look}, lerp(home[2],f.pos[2],{fw})+{os.environ.get('AHEAD','.1')}], {yaw}, {pitch}, {d});
  if (/^(see|ease|own-)/.test(name)) {{
    if (name!=='see') {{ f.roused=false; f.mood=0; f.set('calm'); f.own=''; f.ownT=99; f.stand(); step(120); if (name!=='ease') {{ const n=name.slice(4); f.own=n; f.ownT=f.ownD={{trim:5.4,look:7,smooths:4.6,rock:8}}[n]; }} }}
    let c=0; for (const t of ts) {{ while (c<t) {{ step(1); c+=1/60; }} cam(); await snap(name+' '+t); }} continue; }}
  if (/^(go|side|back|calm|turn)@/.test(name)) {{ const [w,q]=name.split('@'), sp=+q; let c=0; if (w==='calm') {{ f.roused=false; f.mood=0; f.set('calm'); f.own=''; f.ownT=99; step(120); f.calm=function(){{this.want.yaw=0;this.want.turn=1;this.want.x=0;this.want.z=sp;}}; }} else f.fight=function(){{ if (w==='turn') {{ this.want.yaw=this.yaw+sp; this.want.turn=1; this.want.x=this.want.z=0; return; }} this.want.yaw=0;this.want.turn=1; this.want.x=w==='side'?sp:0; this.want.z=w==='side'?0:w==='back'?-sp:sp;}};
    for (const t of ts) {{ while(c<t) {{ step(1); c+=1/60; }} view([f.pos[0], f.pos[1]+{look}, f.pos[2]+{os.environ.get('AHEAD','.1')}], {yaw}, {pitch}, {d}); await snap(name+' '+t.toFixed(2)); }} f.fight=still; delete f.calm; continue; }}
  if (name==='die') {{ f.die({{p:f.core(),dir:{os.environ.get('DIR','[0.8,0,-0.6]')}}}); f.lies=99; }}
  else if (name==='open') f.breakOpen(3.4); else if (name==='spit') {{ f.set('spit'); f.play(m,14); }}
  else if (name==='notice') {{ f.set('notice',99); f.play(m,10); }}
  else if (name==='hit') {{ const h={{p:{os.environ.get('HP','f.core()')},dir:{os.environ.get('DIR','[0.8,0,-0.6]')}}}; f.shove(h,1.4); f.reel(h,1.4); }}
  else if (name==='waft') f.wafts([{os.environ.get('HOP','1')},0,-0.35]);
  else f.perform(name, {{ sure: true, hold: 0, wind: 1, rec: 1 }});
  {os.environ.get('AFTER','')}
  let c=0; for (const t of ts) {{ while (c < t - 0.004) {{ {'' if os.environ.get('FREE') else 'put('+os.environ.get('PUT','')+');'} step(1); c+=1/60; }} cam(); await snap(name + ' ' + t); }}
}}
"""
name='/tmp/_wm%s.js'%os.environ.get('JOB','')
open(name,'w').write(js)
env=dict(os.environ,KEEP='1',REGION=os.environ.get('REGION','parish'),SIZE=os.environ.get('SIZE','420x360'),COLS=os.environ.get('COLS','6'))
if env.get('STUDIO')=='0': del env['STUDIO']
else: env['STUDIO']='1'
r=subprocess.run(['node','tools/stage.mjs',out,name],env=env,cwd='/home/user/hadal',capture_output=True,text=True)
print((r.stdout+r.stderr)[-1800:])
