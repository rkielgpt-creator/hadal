#!/bin/bash
# tools/genroom.sh ROOM OUT.jpg [SEED] [--tall] [--plain]   one generated room in the real renderer: from the way in, from the middle to every way out, and from above.
# --tall for an upright phone, --plain leaves the hero out. Run tools/genmap.mjs --room ROOM first: it is quicker and names mistakes.
cd "$(dirname "$(readlink -f "$0")")/.."; room=$1; out=$2; seed=${3:-1}; [[ "$seed" == --* ]] && seed=1; size=960x540; [[ " $* " == *" --tall "* ]] && size=470x960; plain=0; [[ " $* " == *" --plain "* ]] && plain=1
sed -e "s/ROOM_ID/$room/g;s/ROOM_SEED/$seed/g;s/ROOM_PLAIN/$plain/g" tools/genroom_tpl.js > /tmp/genroom_$$.js; tools/g.sh "${out%.jpg}_v.jpg" $size "$(cat /tmp/genroom_$$.js)" | grep -v "^frames"; rm -f /tmp/genroom_$$.js
[[ " $* " == *" --big "* ]] && { ls ${out%.jpg}_v_*.jpg; exit; }; c=2; [ $size = 470x960 ] && c=4; w=800; [ $size = 470x960 ] && w=400; python3 tools/sheet.py "${out%.jpg}_v" "$out" $c $w && rm -f "${out%.jpg}"_v_*.jpg && echo "$out"
