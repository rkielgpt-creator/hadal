# share of the frame by function (self and inclusive), only what runs inside G.update and R.render; after a share of the time has passed
import json,sys,collections
f=sys.argv[1]; frm=float(sys.argv[2]) if len(sys.argv)>2 else 0; top=int(sys.argv[3]) if len(sys.argv)>3 else 45
d=json.load(open(f)); n={x['id']:x for x in d['nodes']}; par={}
for x in d['nodes']:
    for c in x.get('children',[]): par[c]=x['id']
def nm(i): c=n[i]['callFrame']; return (c['functionName'] or '(anon)')+' '+c['url'].split('/')[-1]+':'+str(c['lineNumber']+1)
name={i:nm(i) for i in n}; st={}
def stack(i):
    if i in st: return st[i]
    s=[]; j=i
    while j in par: s.append(j); j=par[j]
    st[i]=s; return s
S=d['samples']; D=d['timeDeltas']; T=sum(D); t=0; self_=collections.Counter(); inc=collections.Counter(); F=collections.Counter(); tot=0; top2=collections.Counter()
for s,dt in zip(S,D):
    t+=dt
    if t<T*frm: continue
    k=stack(s); names=[name[j] for j in k]
    root=next((x for x in reversed(names) if x.startswith('update game.js') or x.startswith('render render.js')),None)
    if not root: continue
    tot+=dt; self_[names[0]]+=dt; F[names[0].split(' ')[-1].split(':')[0]]+=dt
    for x in set(names): inc[x]+=dt
print('inside frames',round(tot/1000),'ms; files',', '.join(f'{k} {100*v/tot:.0f}%' for k,v in F.most_common(22)))
print('INCLUSIVE'); print('\n'.join(f'  {100*v/tot:5.1f}%  {k}' for k,v in inc.most_common(top)))
print('SELF'); print('\n'.join(f'  {100*v/tot:5.1f}%  {k}' for k,v in self_.most_common(top)))
