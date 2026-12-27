import json,re,sys
root='/home/user/hadal/'
score=open(root+'src/audio/score.js').read()
SELDOM=set(re.findall(r"'(\w+)'",re.search(r"const SELDOM = new Set\(\[(.*?)\]\)",score,re.S).group(1)))
LONG=re.compile(re.search(r"const LONG = /(.*?)/;",score).group(1))
_a=re.search(r"const ASIDE = new RegExp\((.*?)\n\);",score,re.S).group(1)
ASIDE=re.compile(''.join(re.findall(r"'(.*)'",_a)).replace('\\\\','\\'))
ix=json.load(open(sys.argv[1] if len(sys.argv)>1 else root+'build/snd/ship/index.json'))['packs']
def size(lean, packs):
    out={}
    for p in packs:
        b=0; k=0; n0=0
        for n,a in ix[p]['at'].items():
            aside=lean and (ASIDE.match(n) or p.endswith('moments'))
            if lean and not aside and re.match(r'more_(core|foe)',p) and re.search(r'[369]$',n): continue
            n0+=1
            if n in SELDOM or aside or (a[4]>1.6*44100 and ('amb_' in p or LONG.search(n))): continue
            b+=a[4]/44100*a[5]*4; k+=1
        out[p]=(b/1e6,k,n0)
    return out
core=[p for p in ix if p in ('core','more_core','moments','more_moments','rare')]
for lean in (False,True):
    s=size(lean,core); print('phone' if lean else 'desktop', {p:(round(v[0],1),v[1],v[2]) for p,v in s.items()}, 'sum MB', round(sum(v[0] for v in s.values()),1))
# the biggest names in core/more_core on a phone
from collections import defaultdict
d=defaultdict(float); c=defaultdict(int)
for p in ('core','more_core','moments','more_moments','rare'):
    if p not in ix: continue
    for n,a in ix[p]['at'].items():
        if p=='more_core' and re.search(r'[369]$',n): continue
        if p.endswith('moments') or n in SELDOM or ASIDE.match(n) or (a[4]>1.6*44100 and LONG.search(n)): continue
        q=re.sub(r'(\D)\d+$',r'\1',n); d[q]+=a[4]/44100*a[5]*4/1e6; c[q]+=1
for q,v in sorted(d.items(),key=lambda x:-x[1])[:46]: print(f'{q:14s} {c[q]:3d} takes {v:5.2f} MB', end='   ')
print()
print('ALL', ' '.join(f'{q}:{c[q]}:{v:.2f}' for q,v in sorted(d.items(),key=lambda x:-x[1])))
