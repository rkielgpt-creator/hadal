#!/bin/bash
# tools/jsc.sh script.js [seed]     runs a script of tools/dry.mjs under JavaScriptCore, the engine of the phone's browser (Bun has it), for its timings. On the remote
# machine only, which fetches it first: far -t 10 "bash tools/jsc.sh tests/x.js". BJSC in the script is the engine's own module (heapSize, gcAndSweep …)
command -v bun > /dev/null || npm i -g bun > /dev/null 2>&1
sed 's#import vm from#import * as BJSC_ from "bun:jsc"; globalThis.BJSC = BJSC_; import vm from#' tools/dry.mjs > tools/_jsc.mjs; bun tools/_jsc.mjs "$1" --here --seed "${2:-7}"; r=$?; rm -f tools/_jsc.mjs; exit $r
