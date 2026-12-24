#!/bin/bash
# tools/audit/listen.sh SCENE[,SCENE…|all] [seconds]     what is heard, seen and felt, moment by moment, without a browser (seconds, no queue)
cd "$(dirname "$(readlink -f "$0")")/../.."; f=/tmp/listen_$$.js
{ echo "await boot();"; cat tools/audit/scenes.js; cat <<JS
Audit.wrap();const dt=1/60,fast=s=>step(Math.round(s*60));const want='$1'==='all'?Object.keys(Scenes):'$1'.split(',');
for(const name of want){const S=Scenes[name];if(!S){console.log('no scene '+name);continue;}for(const k in Input.keys)Input.keys[k]=0;Input.hv=false;Input.q.length=0;S.tick=S.tick0||S.tick;S.tick0=S.tick;await S.go({step,fast,dt});Audit.real=0;Audit.log.length=0;Audit.mem.clear();if(S.fire)S.fire();const end=${2:-0}||S.len||4;let T=0;for(;T<=end;){if(S.tick)S.tick(T);G.update(dt);T+=dt;Audit.real=T;Audit.watch(dt);}console.log('\n=== '+name+': '+S.is+Audit.text());}
JS
} > $f; node tools/dry.mjs $f; r=$?; rm -f $f; exit $r
