# sweep.sh root tag test seeds... : a test with many seeds, three at a time
R=$1; T=$2; N=$3; shift 3; cd /home/user/hadal
printf '%s\n' "$@" | xargs -P3 -I{} bash -c "timeout 280 node tools/dry.mjs tests/$N.js --seed {} --root $R > /tmp/t/${N}_${T}{} 2>&1; echo \"$T $N {} rc=\$? \$(grep -m1 -i 'err' /tmp/t/${N}_${T}{} | cut -c1-220)\""
