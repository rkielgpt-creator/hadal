#!/bin/bash
# tools/film.sh OUT.jpg "js"   films creatures as a sheet of frames in order. Helpers (tools/film.js): foe(id,{x,z}), player(x,z), move(name,n,every), strip(n,every), run(n), size(w,h),
# Film.a camera angle in degrees, Film.d distance, Film.up height, Film.cols, Film.each a function called every frame, await load(file)
# DRY=1 tools/film.sh …   the same script without a browser: limbs drawn as sticks, in a few seconds, no waiting. Best for judging movement
# WARM=1 tools/film.sh …  the same, drawn with the real meshes in the warm studio (no scenery, no particles). Quick too
cd "$(dirname "$(readlink -f "$0")")/.."; o=$1; j=$2; shift 2
if [ -n "$DRY$WARM" ]; then t=/tmp/dry_$$; { sed "s/WARMTH/${WARM:-0}/" tools/film_dry.js; echo "$j"; echo "return done();"; } > $t.js; node ${DRYTOOL:-tools/dry.mjs} $t.js > $t.json 2>$t.err; grep -v '^{"w"' $t.json | grep -vE "agent-proxy|accounts.google" | head -20; head -5 $t.err; grep '^{"w"' $t.json > $t.2; if [ -n "$WARM" ]; then python3 tools/film_warm.py $t.2 "$o"; else python3 tools/film_sticks.py $t.2 "$o"; fi; rm -f $t.*; exit; fi
tools/g.sh "$o" 640x640 "$(cat tools/film.js)
$j
return done();" "$@"
