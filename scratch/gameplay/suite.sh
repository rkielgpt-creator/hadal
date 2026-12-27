#!/bin/bash
# all tests, a few at a time. usage: suite.sh out-dir [names...]
cd /home/user/hadal; O=$1; shift; mkdir -p $O; rm -f $O/*.txt
one(){ n=$1; O=$2; s=$(date +%s); case $n in
 flail.js:*) ONLY=${n#*:} timeout 300 node tools/dry.mjs tests/flail.js --seed 112 >$O/$n.txt 2>&1;;
 breaks.js:*) REGION=${n#*:} timeout 300 node tools/dry.mjs tests/breaks.js --seed 112 >$O/$n.txt 2>&1;;
 loads.js:*) REGION=${n#*:} timeout 300 node tools/dry.mjs tests/loads.js --seed 112 >$O/$n.txt 2>&1;;
 shader_parity.mjs) CHROME=/opt/pw-browsers/chromium timeout 300 node tests/shader_parity.mjs >$O/$n.txt 2>&1;;
 balance.js) timeout 200 env MODE=pair RUNS=2 node tools/dry.mjs tests/balance.js --seed 1 >$O/$n.txt 2>&1;;
 seaways.mjs) timeout 300 node tests/seaways.mjs 24 >$O/$n.txt 2>&1;;
 simulation.mjs) timeout 300 node tests/simulation.mjs 3 >$O/$n.txt 2>&1;;
 atlas.mjs) timeout 300 node tests/atlas.mjs 15 >$O/$n.txt 2>&1;;
 animation.mjs) timeout 300 node tests/animation.mjs 120 2 >$O/$n.txt 2>&1;;
 *.mjs) timeout 300 node tests/$n >$O/$n.txt 2>&1;;
 *.js) timeout 300 node tools/dry.mjs tests/$n --seed 112 >$O/$n.txt 2>&1;; esac
 c=$?; echo "$c $(( $(date +%s)-s ))s $n $(grep -v '^ *at ' $O/$n.txt | tail -1 | cut -c1-150)"; }
export -f one
[ $# -gt 0 ] || set -- $(ls tests | grep -E '\.m?js$' | grep -v -E '^(flail.js|loads.js|breaks.js|frames.mjs|words_layout.mjs|update_layout.mjs)$') flail.js:parish flail.js:kelp flail.js:vents breaks.js:shoal breaks.js:parish breaks.js:kelp breaks.js:vents loads.js:shoal loads.js:parish loads.js:kelp loads.js:vents
printf '%s\n' "$@" | xargs -P 4 -I{} bash -c 'one {} '$O | tee $O/summary
