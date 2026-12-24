#!/usr/bin/env python3
"""tools/far.py [-t MIN] [-g "extra folders to bring back"] [-a "apt packages"] [-e NAME=VALUE] [-m mac|win] [-q] command args...
Runs any command of this folder on a remote machine (4 fast cores, 16 GB, Chrome, node, g++; about twenty at once) and brings back what it made:
new files in shots/, in build/, and files in /tmp named in the command. Your folder goes as it is, uncommitted work included. Files in /tmp that the command names go along.
  tools/far.py baker/mk.sh foe_ebb            tools/far.py tools/film.sh shots/a.jpg "$(cat /tmp/a.js)"            tools/far.py "for s in 1 2 3; do tools/genroom.sh parish.nave shots/n$s.jpg $s; done"
-m mac runs it on a Mac with Xcode and simulators, -m win on Windows (plain folder there: nothing of /home/claude exists; give what you need with -g, e.g. -g "platform dist").
Costs about 15 to 20 s on top of the work itself, so put several pictures or bakes in one command, or start several far.py side by side.
What is sent can be seen by the public for a while: never send keys, names or anything private. Do not use it to fetch things our own network refuses."""
import sys,os,json,subprocess as sp,shlex,re,time,fcntl,tempfile,shutil,signal
F='/home/claude/far';RG=F+'/repo.git';G='/home/claude/game/tools';R=os.environ.get('FAR_ROOT') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)));B='/home/claude/hadal-build';URL='https://github.com/rkielgpt-creator/hadal'
def git(*a,idx=None,tree=None,inp=None,cwd=None):
    e=dict(os.environ,GIT_DIR=RG)
    if idx:e['GIT_INDEX_FILE']=idx
    if tree:e['GIT_WORK_TREE']=tree
    r=sp.run(['git',*a],env=e,input=inp,capture_output=True,cwd=cwd or tree or F)
    if r.returncode:raise RuntimeError('git '+' '.join(a[:3])+': '+r.stderr.decode()[-600:])
    return r.stdout
def setup():
    if not os.path.exists(RG):
        sp.run(['git','init','-q','--bare',RG],check=True)
        for k,v in (('core.compression','1'),('pack.compression','1'),('core.bigFileThreshold','512k'),('gc.auto','0'),('pack.threads','1'),('user.name','rkielgpt-creator'),('user.email','370504851+rkielgpt-creator@users.noreply.github.com'),('push.negotiate','false'),('advice.detachedHead','false')):git('config',k,v)
def snap(root,name,paths):
    lock=open(f'{F}/idx/{name}.turn','w');fcntl.flock(lock,fcntl.LOCK_EX);idx=f'{F}/idx/{name}'
    paths=[p for p in paths if os.path.lexists(os.path.join(root,p))];have=set(git('ls-files','-z',idx=idx,tree=root).decode().split('\0')) if os.path.exists(idx) else set()
    git('add','-A','-f','--pathspec-from-file=-','--pathspec-file-nul',idx=idx,tree=root,inp='\0'.join(paths).encode())
    gone=[p for p in have if p and not os.path.lexists(os.path.join(root,p))]
    if gone:git('rm','-q','--cached','--ignore-unmatch','--pathspec-from-file=-','--pathspec-file-nul',idx=idx,tree=root,inp='\0'.join(gone).encode())
    return git('write-tree',idx=idx,tree=root).decode().strip()
def blob(s):return git('hash-object','-w','--stdin',inp=s.encode() if isinstance(s,str) else s).decode().strip()
def mktree(rows):return git('mktree',inp='\n'.join(rows).encode()).decode().strip()
def daemon():
    p=F+'/daemon.pid'
    with open(F+'/daemon.lock','w') as l:
        fcntl.flock(l,fcntl.LOCK_EX)
        try:os.kill(int(open(p).read()),0);return
        except Exception:pass
        sp.Popen(['python3','/home/claude/game/tools/fard.py'],stdin=sp.DEVNULL,stdout=open(F+'/daemon.log','a'),stderr=sp.STDOUT,start_new_session=True);time.sleep(.6)
def main():
    a=sys.argv[1:];o={'t':10,'g':'','a':'','m':'','e':[],'q':False}
    while a and a[0].startswith('-'):
        k=a.pop(0)[1:]
        if k=='q':o['q']=True
        elif k=='e':o['e'].append(a.pop(0))
        elif k in('t','g','a','m'):o[k]=a.pop(0)
        elif k=='-':break
        else:sys.exit(__doc__)
    if not a:sys.exit(__doc__)
    cmd=a[0] if len(a)==1 else shlex.join(a);os.makedirs(F+'/q',exist_ok=True);os.makedirs(F+'/done',exist_ok=True);setup();daemon();t0=time.time();seat=os.path.basename(R);jid=f'{seat}-{int(t0*1000)%10**9}-{os.getpid()}'
    tmps=sorted(set(re.findall(r'/tmp/[\w./+-]+',cmd)));send=[p for p in tmps if os.path.isfile(p) and os.path.getsize(p)<3e7]
    for p in list(send):  # files that those files name
        if os.path.getsize(p)<1e6:send+=[q for q in set(re.findall(r'/tmp/[\w./+-]+',open(p,errors='replace').read())) if q not in send and os.path.isfile(q) and os.path.getsize(q)<3e7]
    top=['src','baker','tools','ext']+[f for f in os.listdir(R) if f.endswith('.html') or f=='package.json']+[p for p in o['g'].split() if os.path.exists(os.path.join(R,p))]
    T=snap(R,seat,top)
    packs=[f for f in os.listdir(B) if re.search(r'\.(bin|json|png)$',f)]+[f'snd/{f}' for f in os.listdir(B+'/snd') if re.search(r'\.(mp3|json)$',f) or f=='ship']+[f'{d}/{f}' for d in('voice',) if os.path.isdir(f'{B}/{d}') for f in os.listdir(f'{B}/{d}') if re.search(r'\.(mp3|m4a|ogg|json|bin)$',f) or f=='ship']
    P=snap(B,'_build',packs);V=snap('/opt/npm-tools','_vendor',['node_modules/playwright','node_modules/playwright-core'])
    env=''.join('export '+k+'='+shlex.quote(v)+'\n' for k,_,v in (e.partition('=') for e in o['e']));py='1' if sp.run(['grep','-lE','cv2|numpy']+[os.path.join(R,w) for w in shlex.split(cmd.replace('\n',' ').replace("'",' ').replace('"',' ')) if re.fullmatch(r'tools/[\w./-]+',w) and os.path.isfile(os.path.join(R,w))]+['/dev/null'],capture_output=True).returncode==0 or 'cv2' in cmd or re.search(r'film|seq|sheet|genroom|genmap|look|grid|audit',cmd) else ''
    meta=f'SEAT={seat}\nID={jid}\nLIMIT={o["t"]}\nAPT={shlex.quote(o["a"])}\nGET={shlex.quote(o["g"])}\nTMPS={shlex.quote(" ".join(tmps))}\nPY={py}\n'
    rows=[l for l in git('ls-tree',T).decode().split('\n') if l]+[f'040000 tree {P}\thadal-build',f'040000 tree {V}\tfar_vendor',f'100644 blob {blob(env+cmd+chr(10))}\tfar_cmd.sh',f'100644 blob {blob(meta)}\tfar_meta.sh',f'100755 blob {blob(open(G+"/far_run.sh").read())}\tfar_run.sh']
    if send:
        d=tempfile.mkdtemp();
        for p in send:q=d+p[4:];os.makedirs(os.path.dirname(q),exist_ok=True);shutil.copy(p,q)
        ix=f'{F}/idx/t{os.getpid()}';git('add','-A','-f','.',idx=ix,tree=d);rows.append(f'040000 tree {git("write-tree",idx=ix,tree=d).decode().strip()}\tfar_tmp');shutil.rmtree(d);os.remove(ix)
    wf=mktree([f'100644 blob {blob(open(G+"/far.yml").read())}\tfar.yml']);rows.append(f'040000 tree {mktree([f"040000 tree {wf}"+chr(9)+"workflows"])}\t.github');rows.sort(key=lambda l:l.split('\t')[1]+('/' if ' tree ' in l else ''))
    sha=git('commit-tree',mktree(rows),'-m','job').decode().strip();git('update-ref',f'refs/jobs/{jid}',sha);j={'id':jid,'sha':sha,'seat':seat,'label':cmd[:120],'limit':float(o['t']),'m':o['m'],'t':time.time()};open(f'{F}/q/{jid}.tmp','w').write(json.dumps(j));os.rename(f'{F}/q/{jid}.tmp',f'{F}/q/{jid}.json');packed=time.time()-t0
    done=f'{F}/done/{jid}.json'
    def quit(*_):
        try:os.remove(f'{F}/q/{jid}.json')
        except OSError:pass
        sys.exit(130)
    signal.signal(signal.SIGTERM,quit);n=0
    while not os.path.exists(done):
        time.sleep(.25);n+=1
        if n%80==0:daemon()
        if time.time()-t0>float(o['t'])*60+900:(print('far: no answer after a long wait'),sys.exit(75))
    r=json.loads(open(done).read());os.remove(done)
    if r.get('err'):print('far: '+r['err']);sys.exit(75)
    ref=f'refs/out/{jid}';d=tempfile.mkdtemp(prefix='far_');tar=sp.Popen(['git','--git-dir',RG,'archive',ref],stdout=sp.PIPE);sp.run(['tar','-x','-C',d],stdin=tar.stdout,check=True);tar.wait();sp.run(['git','--git-dir',RG,'update-ref','-d',ref])
    log=open(d+'/log',errors='replace').read();code=int(open(d+'/code').read());got=[]
    for b,_,fs in os.walk(d+'/files'):
        for f in fs:
            s=os.path.join(b,f);rel=os.path.relpath(s,d+'/files');to=B+rel[11:] if rel.startswith('hadal-build/') else '/'+rel if rel.startswith('tmp/') else os.path.join(R,rel)
            os.makedirs(os.path.dirname(to),exist_ok=True);shutil.copy(s,to+'.far~');os.replace(to+'.far~',to);got.append(rel.replace('hadal-build/','build/'))
    lines=[l for l in log.split('\n') if l.strip()]
    if len(lines)>60:lf=f'/tmp/{jid}.log';open(lf,'w').write(log);lines=lines[:12]+[f'… {len(lines)-52} lines more in {lf}']+lines[-40:]
    if not(o['q'] and code==0):print('\n'.join(l[:600] for l in lines))
    print(f'far: {time.time()-t0:.0f} s in all, {open(d+"/time").read().strip()}'+(f', exit {code}' if code else '')+(f'; back: {" ".join(sorted(got)[:14])}{" …" if len(got)>14 else ""}' if got else ''));shutil.rmtree(d);sys.exit(code)
if __name__=='__main__':
    try:main()
    except RuntimeError as e:print('far:',str(e)[-400:]);sys.exit(75)

