python3 tools/manifest.py >/dev/null; for s in 112 7 40; do (timeout 420 node tools/dry.mjs tests/_t/shoal_$s.js --seed $s 2>&1 | grep -v '^    at' | tail -14) & done; wait
