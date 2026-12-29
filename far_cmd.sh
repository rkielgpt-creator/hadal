for s in 112 7; do WHERE=parish SEED=$s timeout 520 node tests/live_fight.mjs . > /tmp/o_$s.txt 2>&1 & done; wait; cat /tmp/o_*.txt | grep -E 'parish|BROKE|error:'
