#!/usr/bin/env python3
# The postman for tools/far.py: one process does all traffic with the repository (pushes, one look a second at what is finished, fetches), for everybody at once.
import os,json,subprocess as sp,time,sys
F='/home/claude/far';RG=F+'/repo.git';URL='https://github.com/rkielgpt-creator/hadal';SLOTS=20
def git(*a,t=240):
    r=sp.run(['git','--git-dir',RG,*a],capture_output=True,text=True,timeout=t);return r.returncode,r.stdout,r.stderr
def finish(j,err=None):
    if err:open(f'{F}/done/{j["id"]}.tmp','w').write(json.dumps({'err':err}))
    else:open(f'{F}/done/{j["id"]}.tmp','w').write('{}')
    os.rename(f'{F}/done/{j["id"]}.tmp',f'{F}/done/{j["id"]}.json');git('update-ref','-d',f'refs/jobs/{j["id"]}')
def main():
    global ME
    import fcntl
    ME=open(F+'/daemon.run','a+')
    try:fcntl.flock(ME,fcntl.LOCK_EX|fcntl.LOCK_NB)
    except OSError:return
    open(F+'/daemon.pid','w').write(str(os.getpid()))
    run={};seen={};quiet=time.time();dirty=set();n=0;log=lambda *a:print(time.strftime('%H:%M:%S'),*a,flush=True)
    c,o,e=git('ls-remote',URL,'refs/heads/farout/*')
    for l in o.split('\n'):
        if l:h,r=l.split('\t');seen[r.split('/')[-1]]=h
    log('start')
    while True:
        try:
            q=sorted((f for f in os.listdir(F+'/q') if f.endswith('.json')),key=lambda f:os.path.getmtime(f'{F}/q/{f}'));free={'':[str(k) for k in range(SLOTS) if str(k) not in run],'mac':[f'mac{k}' for k in range(4) if f'mac{k}' not in run],'win':[f'win{k}' for k in range(2) if f'win{k}' not in run]};new=[]
            for f in q:
                if len(new)>5:break
                try:j=json.loads(open(f'{F}/q/{f}').read())
                except OSError:continue
                fr=free.get(j.get('m') or '')
                if fr is None:os.remove(f'{F}/q/{f}');finish(j,'no such machine');continue
                if not fr:continue
                try:os.remove(f'{F}/q/{f}')
                except OSError:continue
                j['slot']=fr.pop(0);new.append(j)
            if new:
                for k in range(3):
                    c,o,e=git('push','-qf',URL,*[f'{j["sha"]}:refs/heads/far/{j["slot"]}' for j in new])
                    if c==0:break
                    log('push again:',e[-300:].replace('\n',' '));time.sleep(3)
                for j in new:
                    if c:finish(j,'could not send it: '+e[-200:]);continue
                    j['t1']=time.time();run[j['slot']]=j;dirty.add(j['slot']);log('sent',j['slot'],j['id'],j['label'][:70])
            if run:
                c,o,e=git('ls-remote',URL,'refs/heads/farout/*');back=[]
                for l in o.split('\n'):
                    if not l:continue
                    h,r=l.split('\t');s=r.split('/')[-1]
                    if s in run and seen.get(s)!=h:back.append(s);seen[s]=h
                if back:
                    c,o,e=git('fetch','-q','--depth','1',URL,*[f'+refs/heads/farout/{s}:refs/back/{s}' for s in back])
                    if c:
                        for s in back:seen.pop(s,None)
                        log('fetch again:',e[-300:].replace('\n',' '))
                    else:
                        for s in back:
                            j=run[s];_,i,_=git('show',f'refs/back/{s}:id')
                            if i.strip()!=j['id']:log('old answer in',s,i.strip());continue
                            git('update-ref',f'refs/out/{j["id"]}',f'refs/back/{s}');log('back',s,j['id'],f'{time.time()-j["t1"]:.0f}s');del run[s];finish(j);n+=1
                for s,j in list(run.items()):
                    if time.time()-j['t1']>j['limit']*60+600:log('lost',s,j['id']);del run[s];finish(j,'the remote machine did not answer; run it here or try again')
                quiet=time.time();time.sleep(1.1)
            elif new:pass
            else:
                time.sleep(.4)
                # nobody needs it for a while: leave the public branches empty
                if dirty and time.time()-quiet>900:
                    t=sp.run(['git','--git-dir',RG,'mktree'],input='',capture_output=True,text=True).stdout.strip();h=git('commit-tree',t,'-m','empty')[1].strip();c,o,e=git('push','-qf',URL,*[f'{h}:refs/heads/{k}/{s}' for s in dirty for k in('far','farout')]);log('emptied',len(dirty),e[-200:] if c else '');seen.update({s:h for s in dirty});dirty.clear()
                    git('gc','-q','--prune=now',t=900)
            open(F+'/state.json','w').write(json.dumps({'run':{s:[j['seat'],j['label'][:70],round(time.time()-j['t1'])] for s,j in run.items()},'wait':len(q)-len(new),'done':n}))
        except Exception as x:log('trouble',repr(x)[:300]);time.sleep(2)
main()
