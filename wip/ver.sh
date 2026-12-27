#!/bin/bash
# ver.sh : builds dist and compares every batched picture with one drawn prop by prop, on Balanced and on the highest quality at once
cd ${ROOT:-/home/user/hadal}; export CHROME=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
python3 tools/build.py > /tmp/w/build.log 2>&1 || { tail -5 /tmp/w/build.log; exit 1; }
for t in 1 2; do (VERIFY=1 TIER=$t timeout 280 node tests/frames.mjs dist > /tmp/w/ver$t.log 2>&1; echo "exit $?" >> /tmp/w/ver$t.log) & done; wait
for t in 1 2; do python3 - $t <<'P'
import sys,re,json
t=open(f'/tmp/w/ver{sys.argv[1]}.log').read()
for l in t.splitlines():
    m=re.match(r'(\w+) (\{.*\})$',l)
    if m:
        try: j=json.loads(m[2])
        except Exception: continue
        if 'checks' in j: print(sys.argv[1],m[1],{k:(round(v['peak'],4),v['changed'],round(v['rms'],6)) if isinstance(v,dict) else v for k,v in j['checks'].items()})
print(t.strip().splitlines()[-1]); 
e=[l for l in t.splitlines() if 'Assertion' in l or 'Error' in l][:2]; print('\n'.join(e))
P
done
