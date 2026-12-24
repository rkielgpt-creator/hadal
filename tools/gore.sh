#!/bin/bash
# tools/gore.sh OUT.jpg "js"   strikes creatures with a blade under control and lays close pictures side by side (tools/gore.js says what the js may call)
#   tools/gore.sh shots/a.jpg "const f=foe('chorister'); await calm(f); cut(f,{h:1.35,a:20}); run(40); near(f,{h:1.35,d:1.1}); shoot('cut')"
cd "$(dirname "$(readlink -f "$0")")/.."; o=$1; j=$2; shift 2
tools/g.sh "$o" ${SIZE:-520x520} "$(cat tools/film.js)
$(cat tools/gore.js)
$j
return done();" "$@"
