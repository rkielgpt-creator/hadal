#!/bin/bash
# look.sh name out size cols views  : one model of env_carved in the studio, without baking the pack
cd /home/user/hadal && ONLY=$1 KEEP=1 STUDIO=1 SIZE=$3 COLS=$4 VIEWS="$5" node tools/stage.mjs $2 --file ${6:-tools/baker/models/env_carved.mjs} > /tmp/w/look_$1.log 2>&1; tail -7 /tmp/w/look_$1.log
