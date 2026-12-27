#!/bin/bash
# like par4.sh but in the copy at /tmp/wt; results in /tmp/wlog
cd /tmp/wt; mkdir -p /tmp/wlog; rm -f /tmp/wlog/*
nl -ba | xargs -P${P:-4} -d '\n' -I{} bash -c 'l="$1"; k=$(echo "$l" | awk "{print \$1}"); c=$(echo "$l" | sed "s/^ *[0-9]*\t//"); s=$SECONDS; timeout 290 bash -c "$c" >/tmp/wlog/$k 2>&1; r=$?; echo "$r $((SECONDS-s))s $c"; [ $r = 0 ] || tail -c 900 /tmp/wlog/$k' _ {}
