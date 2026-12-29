python3 tools/manifest.py >/dev/null; grep -c inEye src/game/foes.js; for i in 1 2 3 4 5 6; do node tools/dry.mjs tests/timing.js --seed 112 2>&1 | grep -c ERR; done > shots/r_3.txt
