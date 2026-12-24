#!/bin/bash
# tools/matsheet.sh [out.jpg] [-b]   the picture in docs/MATERIALS.md: all painted materials in the game's light. -b bakes the sample objects first
cd "$(dirname "$(readlink -f "$0")")/.."; o=docs/img/materials.jpg; for a in "$@"; do if [ "$a" = -b ]; then baker/mk.sh mat_test > /tmp/matsheet.log 2>&1 || { tail -5 /tmp/matsheet.log; exit 1; }; else o=$a; fi; done
mkdir -p docs/img; node tools/shot.mjs studio.html $o 600x600 tools/matsheet_tpl.js 2>&1 | grep -vE "agent-proxy|404|llowed|Use the Read|accounts.google"
