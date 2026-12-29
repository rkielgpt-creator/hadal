#!/bin/bash
# far -t 10 "bash tools/jscprof.sh script.js share"   a profile of a script of tools/dry.mjs in the phone's engine: which functions the frames spend their time in, once `share` of it is over
command -v bun > /dev/null || npm i -g bun > /dev/null 2>&1
sed 's#import vm from#import * as BJSC_ from "bun:jsc"; globalThis.BJSC = BJSC_; import vm from#' tools/dry.mjs > tools/_jsc.mjs; rm -rf /tmp/pp; bun --cpu-prof --cpu-prof-dir=/tmp/pp tools/_jsc.mjs "$1" --here --seed 7 2>&1 | tail -3; python3 tools/hot.py /tmp/pp/* "${2:-0.35}" "${3:-50}"; rm -f tools/_jsc.mjs
