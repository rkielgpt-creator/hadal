#!/usr/bin/env python3
# tools/pick.py OUT PACK:mesh[=newname] …     makes a small pack out of single things from others, without baking anything again
# build/common.* (what every region needs) is made by:  python3 tools/pick.py common env:beacon=hearth
import json,os,sys
B=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/build/';out={};buf=b''
for a in sys.argv[2:]:
    pack,x=a.split(':');name,_,new=x.partition('=');m=json.load(open(B+pack+'.json'))[name]
    if isinstance(m,dict) and 'off' in m:
        with open(B+pack+'.bin','rb') as f:f.seek(m['off']);d=f.read(m['len'])
        m={**m,'off':len(buf)};buf+=d
    out[new or name]=m
open(B+sys.argv[1]+'.json','w').write('{'+',\n'.join(json.dumps(k)+':'+json.dumps(v,separators=(',',':')) for k,v in out.items())+'}\n');open(B+sys.argv[1]+'.bin','wb').write(buf);print(sys.argv[1],list(out),len(buf))
