#!/bin/bash
# bal.sh OUT ENV… : the scripted player in the rooms of one region
cd /home/user/hadal
o=$1; shift
env MODE=rooms SKILL=0.6 "$@" timeout 280 node tools/dry.mjs tests/balance.js --seed ${SEED:-1} > /tmp/dark/bal_$o.txt 2>&1
