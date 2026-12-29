#!/bin/bash
# all.sh <tag> <tier> <creature...>: one cut and one crush on each creature, front and play-camera
tag=$1; q=$2; shift 2
for c in "$@"; do
 ARG=$c OPT='{"w":[{"how":"open","kind":"cut","size":1.1,"lean":0.7},{"how":"open","kind":"crush","size":0.9,"dy":0.25}],"shots":"fcp","pick":[0,1],"byOrder":true}' timeout 115 node w.mjs ${tag}_$c s_t.js 640 480 $q 3 2>&1 | grep -v "^cut\|^crush" | tail -3 | cut -c1-200
done
