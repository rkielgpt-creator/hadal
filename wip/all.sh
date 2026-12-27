#!/bin/bash
# all.sh LOGDIR [only-regex] : run the local test list four at a time
cd ${ROOT:-/home/user/hadal}; mkdir -p $1
grep -E "^(${2:-.*}) " /tmp/w/jobs2 | xargs -P4 -d'\n' -I{} sh -c 'L='$1'; set -- {}; n=$1; shift; s=$(date +%s); if timeout 280 "$@" > $L/$n.log 2>&1; then echo "ok   $n $(($(date +%s)-s))s"; else echo "FAIL $n $(($(date +%s)-s))s"; fi' | sort | tee $1/summary; echo "$(grep -c ^ok $1/summary) ok, $(grep -c ^FAIL $1/summary) failed"; grep ^FAIL $1/summary
