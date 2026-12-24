#!/bin/bash
# baker/mk.sh NAME [args]   compiles baker/NAME.cpp and runs it, taking turns with other bakes. -d means draft (coarse and quick)
cd "$(dirname "$(readlink -f "$0")")/.."; [ -z "$IN_SLOT" ] && IN_SLOT=1 exec tools/slot.sh bake "$0" "$@"
if [ ! -f build/obj/simplifier.o ]; then mkdir -p build/obj; for f in ext/meshoptimizer/src/*.cpp; do g++ -O3 -march=native -c $f -o build/obj/$(basename $f .cpp).o; done; fi
n=$1; shift; g++ -O3 -march=native -ffast-math -fopenmp -std=c++17 -w -Iext/meshoptimizer/src baker/$n.cpp build/obj/*.o -o build/$n || exit 1
./build/$n "$@"
