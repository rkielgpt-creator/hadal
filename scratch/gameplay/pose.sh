#!/bin/bash
# pose.sh OUT 'js that changes HST.dark_h' [frames] [cam]
/tmp/ware/lab.sh /tmp/dark/run.mjs "set=Object.entries($2).forEach(([k,v])=>(q=>HST.dark_h.set(mkPose({[k]:v}).subarray(q.o,q.o+q.k),q.o))(GROUPS[k])),G.player.mo.low=0,G.player.body.cover=0" mag=0 late=5 wait=30 frames=${3:-60,130} warm=4 lamp=2.4 fog=0.5 cols=2 w=430 h=470 cam=${4:-0.2:2.8:1.2:0.7:0.75,0.9:2.8:1.2:0.7:0.75,1.7:2.8:1.2:0.7:0.75,2.8:2.8:1.2:0.7:0.75} out=/tmp/dark/out/low_$1.jpg
