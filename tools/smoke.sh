#!/bin/bash
# tools/smoke.sh [--full]   boots the game, starts it, walks into the first fight and draws. Prints "smoke ok" or what broke.
cd "$(dirname "$(readlink -f "$0")")/.."; for f in $(find src -name "*.js"); do node --check $f 2>&1 | head -4; done
# all scripts together: two files may not declare the same top-level name
python3 tools/manifest.py >/dev/null; A=/tmp/all_$$.js; python3 -c "import json;[print(open('src/'+s+'.js').read()) for s in json.load(open('src/manifest.json'))['scripts']]" > $A; if ! node --check $A 2>/tmp/all_$$.txt; then grep -E "Error" /tmp/all_$$.txt; rm -f $A /tmp/all_$$.txt; exit 1; fi; rm -f $A /tmp/all_$$.txt
J="step(30);UI.start(true);step(520);G.player.reset([1.1,0,14.5],.1);step(240);draw();const e=gl.getError();if(World.statics.length<100)return 'broken: the first level has no scenery';if(!G.foes.length)return 'broken: nobody is there to fight';return App.err||e?'broken: '+(App.err||'gl '+e):'smoke ok'"
try(){ echo "$1" | grep -E "smoke ok|broken|error|Error|ERR" | head -12; echo "$1" | grep -q "smoke ok" && ! echo "$1" | grep -qE "^\[(error|pageerror)\]"; }
# the game itself, in node: a few seconds, no queue
try "$(timeout 400 node tools/dry.mjs "await boot();const draw=()=>R.render(G.player.pos);$J" 2>&1)" || exit 1
# and with a real graphics card, if what changed here has anything to do with drawing (or with --full)
if [ "$1" != --full ] && ! git diff main -- src dev.html | grep -qE '^[+-].*(gl\.[a-z]|new Program|uniform |texture\(|gl_Position|#ifdef|FS_|VS_)'; then echo "(nothing that draws has changed: no browser needed)"; exit 0; fi
try "$(tools/g.sh - 640x360 "$J" 2>&1)"
