#!/bin/bash
# tools/snd.sh PROGRAM [names or 'patterns*']   compiles baker/audio_PROGRAM.cpp, bakes those sounds (all if none given), packs everything for the game
cd "$(dirname "$(readlink -f "$0")")/.."; [ -z "$IN_SLOT" ] && IN_SLOT=1 exec tools/slot.sh bake "$0" "$@"
n=$1; shift; mkdir -p build/obj
if [ "$n" != pack ]; then
  b=build/obj/audio_$n; if [ ! -x $b ] || [ baker/audio_$n.cpp -nt $b ] || [ baker/audio.h -nt $b ] || [ baker/audio_play.h -nt $b ]; then g++ -O3 -march=native -ffast-math -std=c++17 -w baker/audio_$n.cpp -o $b.new 2> $b.err || { grep -E 'error' $b.err | cut -c1-180 | head -12; exit 1; }; mv $b.new $b; $b --names > $b.names; fi
  $b "$@" || exit 1; fi
[ -n "$NOPACK" ] || python3 tools/snd.py
