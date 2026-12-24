#!/bin/bash
# baker/mk.sh NAME [args]   compiles baker/NAME.cpp and runs it, taking turns with other bakes. -d means draft (coarse and quick)
cd "$(dirname "$(readlink -f "$0")")/.."
# bakes go to a remote machine by themselves (tools/far.py) and come back into build/. HERE=1 keeps them on this one
if [ -z "$FAR$HERE$IN_SLOT" ]; then tools/far.py -t 30 baker/mk.sh "$@"; r=$?; [ $r != 75 ] && exit $r; fi
[ -z "$IN_SLOT" ] && IN_SLOT=1 exec tools/slot.sh bake "$0" "$@"
if [ ! -f build/obj/simplifier.o ]; then mkdir -p build/obj; printf '%s\n' ext/meshoptimizer/src/*.cpp | xargs -P "$(nproc)" -I{} sh -c 'g++ -O3 -march=native -c {} -o build/obj/$(basename {} .cpp).o'; fi
n=$1; shift; g++ -O3 -march=native -ffast-math -fopenmp -std=c++17 -w -Iext/meshoptimizer/src baker/$n.cpp build/obj/*.o -o build/$n || exit 1
./build/$n "$@"
