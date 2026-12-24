#!/bin/bash
# tools/clip.sh NAME N COLS '[angles]' [from] [to]
cd "$(dirname "$(readlink -f "$0")")/.."; sed "s#CLIP#$1#; s#NFR#$2#; s#COLS#$3#; s#SIDE#$4#; s#FROM#${5:-0}#; s#TO<0#${6:--1}<0#; s#:TO;#:${6:--1};#" /tmp/clip.js > /tmp/clip_$1.js; node tools/shot.mjs studio.html shots/c_$1.jpg 300x300 /tmp/clip_$1.js 2>&1 | grep -vE "agent-proxy|404|allowed|Allowed|Use the Read|accounts.google"
