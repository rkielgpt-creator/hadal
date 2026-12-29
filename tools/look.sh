#!/bin/bash
# tools/look.sh now|ref [shoal kelp parish vents …]   one fixed phone picture of each region, into shots/now_*.png or shots/ref_*.png. ref: from another copy of the game in ref/
k=$1; shift; r=.; [ $k = ref ] && r=ref; python3 $r/tools/manifest.py > /dev/null
p=(); for g in ${@:-shoal kelp parish vents}; do node tools/perf.mjs $g --root $r --tier 1 --frames 1 --size 852x393 --dpr 3 --shot shots/${k}_$g.png > /tmp/look_$g.txt 2>&1 & p+=($!); [ ${#p[@]} = 2 ] && { wait ${p[0]} ${p[1]}; p=(); }; done; wait
for g in ${@:-shoal kelp parish vents}; do echo "$g $(grep -vE 404 /tmp/look_$g.txt | tr -d ' \n' | grep -oE '"(tris|draws|gl|js|soft|err)":(\{[^}]*\}|[0-9]+)' | tr '\n' ' ') $(grep -E 'rror|INVALID' /tmp/look_$g.txt | grep -v 404 | head -3 | cut -c1-300)"; done
