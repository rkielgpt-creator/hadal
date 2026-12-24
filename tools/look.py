#!/usr/bin/env python3
# tools/look.py PACK MESH[,MESH2] OUT.jpg [--yaws 0,45,90,180] [--pitch 8] [--cols 4] [--size 420] [--ar 1.25] [--zoom 1] [--lamp 1] [--em 1] [--y 0] [--row 2.5] [--close "x,y,z,dist,yaw[,pitch];..."]
# a turntable of any baked mesh in the game's own lighting. --row lays several meshes side by side, that many metres apart.
import argparse,json,subprocess,os,sys
a=argparse.ArgumentParser();a.add_argument('pack');a.add_argument('mesh');a.add_argument('out');a.add_argument('--yaws',default='0,45,90,180')
for k,t,d in (('pitch',float,8),('cols',int,4),('size',int,420),('ar',float,1.25),('zoom',float,1),('lamp',float,1),('em',float,1),('y',float,0),('row',float,0)):a.add_argument('--'+k,type=t,default=d)
a.add_argument('--close',default='');o=vars(a.parse_args());o['yaws']=[float(x) for x in o['yaws'].split(',') if x];o['close']=[[float(v) for v in c.split(',')] for c in o['close'].split(';') if c]
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));s=open(R+'/tools/look_tpl.js').read().replace('OPTS',json.dumps(o));f=f'/tmp/look_{os.getpid()}.js';open(f,'w').write(s)

def warm():
    import urllib.request,base64,time,fcntl
    op=urllib.request.build_opener(urllib.request.ProxyHandler({}));u='http://127.0.0.1:4790/'
    def up():
        try:op.open(u,timeout=3).read();return True
        except Exception:return False
    if not up():
        with open('/tmp/lookd.lock','w') as l:
            fcntl.flock(l,fcntl.LOCK_EX)
            if not up():
                subprocess.Popen(['setsid','nohup','node','/home/claude/game/tools/lookd.mjs'],stdout=open('/tmp/lookd.log','a'),stderr=subprocess.STDOUT,stdin=subprocess.DEVNULL,start_new_session=True)
                for _ in range(40):
                    time.sleep(.25)
                    if up():break
    j=json.loads(op.open(urllib.request.Request(u,json.dumps({'root':R,'code':s}).encode()),timeout=560).read())
    for l in j['log']:print(l)
    if not j['ok']:print('ERR',j['err']);return True
    if isinstance(j['r'],str) and j['r'].startswith('data:'):open(os.path.join(R,o['out']),'wb').write(base64.b64decode(j['r'].split(',')[1]))
    elif j['r'] is not None:print('=>',j['r'])
    print('time %.1fs'%j['time']);return True
try:
    if not os.environ.get('COLD') and warm():os.remove(f);sys.exit(0)
except SystemExit:raise
except Exception as e:print('(warm studio not reachable, taking the long way:',e,')')
r=subprocess.run(['node',R+'/tools/shot.mjs','studio.html',os.path.join(R,o['out']),'600x600',f],capture_output=True,text=True,cwd=R)
print('\n'.join(l for l in (r.stdout+r.stderr).split('\n') if l and not any(x in l for x in ('agent-proxy','404','llowed','Use the Read','accounts.google'))));os.remove(f)
