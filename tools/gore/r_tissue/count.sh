#!/bin/bash
# count.sh <tree>: how many draws from the shared random stream come from the tissue code
rm -rf /tmp/r_tissue/cnt; mkdir -p /tmp/r_tissue/cnt; cd $1
for d in *; do [ $d = src ] || ln -s $PWD/$d /tmp/r_tissue/cnt/$d; done
cp -r src /tmp/r_tissue/cnt/src
rm /tmp/r_tissue/cnt/tools; cp -r tools /tmp/r_tissue/cnt/tools
cd /tmp/r_tissue/cnt
sed -n 1,8p src/core/math.js | cut -c1-200
python3 - <<'P'
p='/tmp/r_tissue/cnt/src/core/math.js'
s=open(p).read()
s=s.replace("acos, random, sign","acos, sign",1)
s=s.replace("const rnd = ","const RSEEN = {}, random = () => {\n  const l = new Error().stack.split('\\n').slice(2, 7).filter(l => /core\\/tissue/.test(l))[0];\n  if (l) { const k = l.trim().replace(/^at /, ''); RSEEN[k] = (RSEEN[k] || 0) + 1; }\n  RSEEN.all = (RSEEN.all || 0) + 1;\n  return Math.random();\n};\nconst rnd = ",1)
open(p,'w').write(s)
P
sed 's/return { seen.*/return RSEEN;/' /tmp/r_tissue/rand.js > /tmp/r_tissue/rand2.js
timeout 110 node tools/dry.mjs /tmp/r_tissue/rand2.js --seed 112 2>&1 | tail -3 | cut -c1-1800
