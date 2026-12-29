python3 tools/manifest.py >/dev/null; node tests/carnage.mjs --kills 70 --report > build/c.txt 2>&1; grep -A14 -i 'over 8 ms' build/c.txt; tail -3 build/c.txt
