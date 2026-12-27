#!/bin/bash
# pf.sh tag regions… : perf numbers, meshes and a picture of each start view, side by side
cd /home/user/hadal; tag=$1; shift
for r in "$@"; do (timeout 150 node tools/perf.mjs $r --frames 1 --meshes --shot /tmp/w/pf_${tag}_$r.png > /tmp/w/pf_${tag}_$r.txt 2>&1) & done; wait
for r in "$@"; do python3 - $tag $r <<'P'
import json,sys
t=open(f'/tmp/w/pf_{sys.argv[1]}_{sys.argv[2]}.txt').read()
try:
    i=t.index('{\n');j=json.loads(t[i:t.rindex('}')+1]);print(sys.argv[2],j['tris'],j['draws'],'errors',j['err'])
except Exception as e: print(sys.argv[2],'FAILED',t[-600:])
P
done
