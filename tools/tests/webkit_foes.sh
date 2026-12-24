#!/bin/bash
# tools/tests/webkit_foes.sh ID[,ID] [file,file]   what creatures cost in WebKit
cd "$(dirname "$(readlink -f "$0")")/../.."; python3 tools/manifest.py >/dev/null; P=$((20000+RANDOM%20000)); python3 -m http.server $P --bind 127.0.0.1 >/dev/null 2>&1 & S=$!; trap "kill $S" EXIT; sleep 1
FOES=${1:-chorister} LOAD=${2:-} LIBGL_ALWAYS_SOFTWARE=1 WEBKIT_DISABLE_DMABUF_RENDERER=1 tools/slot.sh gpu xvfb-run -a -s "-screen 0 1280x900x24" python3 tools/webkit.py "http://127.0.0.1:$P/dev.html?manual" 640x360 tools/tests/webkit_foes.py 2>&1 | grep -vE "agent-proxy|allowed|Allowed|Use the Read|accounts.google"
