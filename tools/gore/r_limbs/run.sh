#!/bin/bash
# run.sh <tag> <opt json> [w h tier tile]
cd /tmp/r_limbs; T0=$(date +%s); OPT="$2" timeout 115 node w.mjs "$1" s_many.js ${3:-800} ${4:-600} ${5:-2} ${6:-3} > t.log 2>&1; head -c 3500 t.log; echo "took $(( $(date +%s)-T0 )) s"
