cd /home/claude/game; t(){ local a=$(date +%s.%N); "$@" 2>&1 | tail -3; echo "$(echo "$(date +%s.%N)-$a" | bc) s: $*" | cut -c1-90; }
t python3 tools/manifest.py; t node tools/shot.mjs "dev.html?manual" - 640x360 /tmp/director/prof.js; t node tools/shot.mjs "dev.html?manual" - 640x360 /tmp/director/prof.js
