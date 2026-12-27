#!/bin/bash
cd /home/user/hadal; f=$1; shift
cat /tmp/dark/t/lib.js /tmp/dark/t/$f.js > /tmp/dark/t/_$f$$.js
env "$@" timeout 170 node tools/dry.mjs /tmp/dark/t/_$f$$.js ${SEED:---seed 112} 2>&1; rm -f /tmp/dark/t/_$f$$.js
