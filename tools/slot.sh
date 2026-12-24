#!/bin/bash
# tools/slot.sh POOL cmd args...   waits its turn, then runs. Pools: gpu (browser pictures), bake (compiles, C++ bakes, audio synthesis), long (WebKit, whole play-throughs)
# First come first served, short jobs first within reason. tools/queue.sh shows who runs and who waits. The rules are in tools/queued.mjs
pool=$1; shift; mkdir -p /tmp/slots; [ -n "$DIRECTOR" ] && exec "$@"; h=$(dirname "$(readlink -f "$0")"); d=/home/claude/game/tools/queued.mjs; [ -e $d ] || d=$h/queued.mjs; s=${h%/tools}; l="$*"; l=${l//[^a-zA-Z0-9_.\/ =-]/}; ok=; t=${EPOCHREALTIME/[.,]/}
for i in {1..60}; do
  if { exec 3<>/dev/tcp/127.0.0.1/4791; } 2>/dev/null; then echo "{\"pool\":\"$pool\",\"pid\":$$,\"seat\":\"${s##*/}\",\"label\":\"${l:0:300}\",\"est\":${EST:-0},\"t\":${t%???}}" >&3; read -r ok p w <&3; [ "$ok" = go ] && break; exec 3>&-
  elif [ $((i % 8)) = 1 ]; then setsid nohup node $d >> /tmp/queued.mjs.log 2>&1 < /dev/null & fi; sleep 0.$((RANDOM%4+3)); done
export OMP_NUM_THREADS=1; n=5; [ "$p" = long ] && n=10; [ "${w:-0}" -gt 45 ] && echo "(waited ${w}s for a turn)"; nice -n $n "$@" 3>&-; r=$?; exec 3>&-; exit $r
