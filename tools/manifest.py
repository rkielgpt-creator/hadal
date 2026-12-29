#!/usr/bin/env python3
# writes src/manifest.json from what is in src/: folder order and exceptions come from src/order.json, the rest is alphabetical.
import json,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/src';o=json.load(open(R+'/order.json'));out=[]
for d in o['folders']:
    if not os.path.isdir(f'{R}/{d}'):continue
    f=sorted(x[:-3] for x in os.listdir(f'{R}/{d}') if x.endswith('.js'));a=[x for x in o['first'].get(d,[]) if x in f];z=[x for x in o['last'].get(d,[]) if x in f]
    out+=[f'{d}/{x}' for x in a+[x for x in f if x not in a and x not in z]+z]
out=[x for x in o.get('lead',[]) if x in out]+[x for x in out if x not in o.get('lead',[])]
s=json.dumps({'scripts':out},indent=1)
try:same=open(R+'/manifest.json').read()==s
except OSError:same=False
if not same:open(R+'/manifest.json','w').write(s)
if __name__=='__main__':print(len(out),'scripts')
