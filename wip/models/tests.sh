#!/bin/bash
# runs the named dry tests four at a time, prints one line each
cd /home/user/hadal; mkdir -p /tmp/w/logs
printf '%s\n' "$@" | xargs -P4 -I{} bash -c 't=$(date +%s); if timeout 280 node tools/dry.mjs tests/{}.js --seed 112 > /tmp/w/logs/{}.txt 2>&1; then r=ok; else r="FAILED $?"; fi; echo "{} $r $(( $(date +%s)-t ))s: $(tail -1 /tmp/w/logs/{}.txt | cut -c1-140)"'
