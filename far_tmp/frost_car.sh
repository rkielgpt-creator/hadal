python3 tools/manifest.py >/dev/null
for m in raw door none; do cp /tmp/zz_$m.js tests/_zz_$m.js; (timeout 420 node tools/play.mjs tests/_zz_$m.js --size 852x393 --tier 1 --out shots/car_$m > /tmp/car_$m.txt 2>&1; echo "exit $?" >> /tmp/car_$m.txt) & done; wait
