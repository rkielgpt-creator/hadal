import json,sys,re,glob
for pat in sys.argv[1:]:
    fs=sorted(glob.glob('/tmp/dark/bal_%s.txt'%pat))
    won=runs=stuck=0; secs=taken=0.0; n=0; amb=crept=0
    for f in fs:
        try: d=json.loads(open(f).read().strip().splitlines()[-1])
        except Exception as e: print('bad',f,open(f).read()[-300:]); continue
        for k,v in d['rooms'].items():
            m=re.search(r'won (\d+)/(\d+), stuck (\d+), (\d+)s, taken (\d+)',v)
            a=list(map(int,m.groups())); won+=a[0]; runs+=a[1]; stuck+=a[2]; secs+=a[3]; taken+=a[4]; n+=1
        if 'crept' in d: amb+=d['crept']['ambush']; crept+=d['crept']['crept']
    if n: print('%-14s won %d/%d (%.0f%%) stuck %d, %.0f s, taken %.0f a fight, crept %d ambush %d'%(pat,won,runs,100*won/runs,stuck,secs/n,taken/n,crept,amb))
