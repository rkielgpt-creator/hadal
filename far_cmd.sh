python3 tools/manifest.py >/dev/null; node tests/budget.mjs open:walk shoal:walk shoal:fight kelp:fight --report --spikes > build/b.txt 2>&1; head -6 build/b.txt; grep -A6 'the longest' build/b.txt
