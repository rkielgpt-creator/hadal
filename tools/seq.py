#!/usr/bin/env python3
# tools/seq.py OUT.jpg scenes.txt [--ang 180,90] [--size 300x320] [--cols 12] [--dist 4.2] [--up .55] [--look .95] [--fov .6] [--only 0,2] [--pack hero] [--day] [--fx 0]
# Films the real hero, in the real renderer, on the warm studio's stage: a few seconds, no queue. Scenes as in tools/sticks.py:
#   ## t0:t1 [n=12] [ang=90,200] [at=.1,.3] [dist=4] [look=.95] [aim=lamp|head|hand|feet] [fix] [fight] name
#   JS: at(t,'atk'|fn), stick(t0,t1,{mag,yaw,run,heavy}), foe(x,z,{hp,r,big,open}), ground(fn), say(...)
# Angles: 180 from behind (what the player sees), 90 his left, 0 the face. sticks.py is cheaper for judging motion; this is for judging the look of it.
import argparse,json,os,re,sys,base64,subprocess
a=argparse.ArgumentParser();a.add_argument('out');a.add_argument('js')
for k,t,d in (('ang',str,'180,90'),('size',str,'300x320'),('n',int,12),('cols',int,0),('dist',float,4.2),('up',float,.55),('fov',float,.6),('pre',float,.5),('look',float,.95),('only',str,''),('t',str,'0:1.2'),('at',str,''),('pack',str,'hero'),('q',int,85),('fx',int,1)):a.add_argument('--'+k,type=t,default=d)
a.add_argument('--fix',action='store_true');a.add_argument('--day',action='store_true');o=vars(a.parse_args());R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
fl=lambda s,c=',':[float(x) for x in str(s).split(c) if x]
js=o.pop('js');js=open(js).read() if os.path.exists(js) else '## %s\n%s'%(o['t'],js);S=[]
for b in re.split(r'^## *',js,flags=re.M)[1:]:
    h,_,c=b.partition('\n');h=h.split();k=dict(x.split('=',1) for x in h[1:] if '=' in x);S.append({'t':fl(h[0],':'),'n':int(k.get('n',o['n'])),'ang':fl(k.get('ang',o['ang'])),'fix':'fix' in h or o['fix'],'fight':'fight' in h,'at':fl(k.get('at',o['at'])),'dist':float(k.get('dist',o['dist'])),'look':float(k.get('look',o['look'])),'up':float(k.get('up',o['up'])),'aim':k.get('aim',''),'js':c})
if o['only']:S=[S[int(i)] for i in o['only'].split(',')]
o['size']=[int(x) for x in o['size'].split('x')];o['cols']=o['cols'] or max(max(s['n'] if not s['at'] else 0,len(s['at'])) for s in S)
fn='[%s]'%','.join('async()=>{%s\n}'%s.pop('js') for s in S);o['S']=S
src='\n'.join(open(f'{R}/src/actors/{f}.js').read() for f in json.load(open(R+'/src/order.json'))['first']['actors'])
g=open(R+'/src/game/game.js').read();i=g.index('  sweep(a0');j=g.index('{',i);d=0
while True:
    d+={'{':1,'}':-1}.get(g[j],0);j+=1
    if d==0:break
s=open(R+'/tools/seq_tpl.js').read().replace('OPTS',json.dumps(o).replace('\\','\\\\')).replace('/*SWEEP*/','function '+g[i+2:j]).replace('/*ACTORS*/',lambda m:src) if False else open(R+'/tools/seq_tpl.js').read().replace('OPTS',json.dumps(o)).replace('/*SWEEP*/','function '+g[i+2:j]).replace('/*ACTORS*/',src).replace('/*SCENES*/',fn)
sys.argv=['look.py'];import importlib.util as U,urllib.request,time,fcntl
op=urllib.request.build_opener(urllib.request.ProxyHandler({}));u='http://127.0.0.1:4790/'
def up():
    try:op.open(u,timeout=3).read();return True
    except Exception:return False
if not up():
    with open('/tmp/lookd.lock','w') as l:
        fcntl.flock(l,fcntl.LOCK_EX)
        if not up():
            subprocess.Popen(['setsid','nohup','node','/home/claude/game/tools/lookd.mjs'],stdout=open('/tmp/lookd.log','a'),stderr=subprocess.STDOUT,stdin=subprocess.DEVNULL,start_new_session=True)
            for _ in range(60):
                time.sleep(.25)
                if up():break
j=json.loads(op.open(urllib.request.Request(u,json.dumps({'root':R,'code':s}).encode()),timeout=900).read())
for l in j['log'][:12]:print(l[:300])
if not j['ok']:print('ERR',j['err'][:900]);sys.exit(1)
r=j['r']
if r.get('say'):print(r['say'][:4000])
if r.get('pic'):open(os.path.join(R,o['out']),'wb').write(base64.b64decode(r['pic'].split(',')[1]))
print('time %.1fs'%j['time'])
