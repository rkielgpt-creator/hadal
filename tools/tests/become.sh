#!/bin/bash
# tools/tests/become.sh out.jpg [z] [frames,between,pictures] [WxH] [tier]   films ground becoming, on the first level
cd "$(dirname "$(readlink -f "$0")")/../.."; o=${1:-shots/become.jpg}; f=/tmp/become_$$.js; sed "s/PZ/${2:-14}/g;s/TIMES/[${3:-20,25,25,25,30,40}]/;s/window.FQ/${5:-2}/" ${BSCRIPT:-tools/tests/become_tpl.js} > $f
node tools/shot.mjs "dev.html?manual" $o ${4:-1280x720} $f 2>&1 | grep -vE "agent-proxy|404|llowed|Use the Read|accounts.google"; rm -f $f
