# bal.sh out runs: the duel with Saint Ebb, before and after, two skills, side by side
cd /home/user/hadal
for v in "$@"; do export "$v"; done
for sk in 0.45 0.75; do
  (MODE=duel WHO=ebb SKILL=$sk RUNS=${N:-8} timeout 550 node tools/dry.mjs tests/balance.js --seed ${S:-1} > /tmp/t/bal_new_$sk 2>&1) &
  (cd /tmp/beftree; MODE=duel WHO=ebb SKILL=$sk RUNS=${N:-8} timeout 550 node /home/user/hadal/tools/dry.mjs /tmp/beftree/tests/balance.js --root /tmp/beftree --seed ${S:-1} > /tmp/t/bal_old_$sk 2>&1) &
done; wait
for sk in 0.45 0.75; do for o in old new; do echo "$o $sk $(tail -c 420 /tmp/t/bal_${o}_$sk | tr '\n' ' ')"; done; done
