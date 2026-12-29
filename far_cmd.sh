python3 tools/manifest.py > /dev/null
one() { local t0=$SECONDS f=$(mktemp); if timeout 300 "$@" > $f 2>&1; then echo "ok $((SECONDS-t0))s $*"; else echo "FAILED $*"; tail -12 $f | cut -c1-300; return 1; fi; }
p=(); for t in "node tools/tests/gen_names.mjs" "node tools/dry.mjs tests/navigation.js --seed 112" "node tools/dry.mjs tests/streaming.js --seed 112" "node tools/dry.mjs tests/journey_shoal.js --seed 112" "node tools/dry.mjs tests/render.js --seed 112" "node tools/dry.mjs tests/journey.js --seed 112"; do one $t & p+=($!); done
f=0; for x in "${p[@]}"; do wait $x || f=1; done; exit $f
