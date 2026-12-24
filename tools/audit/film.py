#!/usr/bin/env python3
# tools/audit/film.py OUT.jpg SCENE[,SCENE…] [--js "extra JS"] [--t 0:3] [--n 12] [--at 1,1.2,…] [--size 480x270] [--cols 4] [--log] [--q 1] [--cam "x,y,z,lx,ly,lz[,fov]"]
# Plays moments of the real game from the player's own camera and lays the frames out as a contact sheet; --log prints what was heard, seen and felt.
# Scenes are in tools/audit/scenes.js (SCENE = list to see them). Time 0 is the moment the scene names; each has its own length unless --t is given.
# Several scenes make several sheets, OUT_scene.jpg, from one browser. OUT = - writes no picture (quick: use it for logs).
import argparse,json,subprocess,os
a=argparse.ArgumentParser();a.add_argument('out');a.add_argument('scene');a.add_argument('--js',default='')
for k,t,d in (('t',str,''),('n',int,12),('size',str,'480x270'),('cols',int,4),('q',int,1),('cam',str,''),('at',str,'')):a.add_argument('--'+k,type=t,default=d)
for k in ('log','every','raw','ui'):a.add_argument('--'+k,action='store_true')
o=vars(a.parse_args());R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
o['t']=[float(x) for x in o['t'].split(':')] if o['t'] else None;o['size']=[int(x) for x in o['size'].split('x')];o['at']=[float(x) for x in o['at'].split(',') if x];o['cam']=[float(x) for x in o['cam'].split(',') if x]
js=o.pop('js');js=open(js).read() if js and os.path.exists(js) else js
s=open(R+'/tools/audit/film_tpl.js').read().replace('/*OPTS*/',json.dumps(o)).replace('/*SCENES*/',open(R+'/tools/audit/scenes.js').read()).replace('/*SCRIPT*/',js);f=f'/tmp/film_{os.getpid()}.js';open(f,'w').write(s)
out=o['out'];many=',' in o['scene'];r=subprocess.run(['node',R+'/tools/shot.mjs','dev.html?manual',out if out=='-' else os.path.join(R,out),'%dx%d'%tuple(o['size']),f],capture_output=True,text=True,cwd=R)
print('\n'.join(l if o['raw'] else l[:9000] for l in (r.stdout+r.stderr).replace('=> ','').split('\n') if l and not any(x in l for x in ('agent-proxy','404','llowed','Use the Read','accounts.google','If a host'))));os.remove(f)
if many and out!='-':
    b=os.path.join(R,out)[:-4]
    for i,n in enumerate(o['scene'].split(',')):
        p=f'{b}_{i:03d}.jpg'
        if os.path.exists(p):os.replace(p,f'{b}_{n}.jpg')
