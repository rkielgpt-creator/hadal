#!/bin/bash
# t.sh <tag> <preset> [shots] [w h q tile]
cd /tmp/r_tissue
case $2 in
 herm) A=hermit; O='{"w":[{"how":"open","kind":"cut","size":1.4,"lean":0.7,"bones":[17],"face":[0,0.4,-1],"dir":[1,0.5,0]}]';;
 herm2) A=hermit; O='{"w":[{"how":"open","kind":"cut","size":1.2}]';;
 chor) A=chorister; O='{"up":240,"w":[{"how":"open","kind":"cut","size":0.95,"lean":0.4,"matter":["skin"],"bones":[3],"dir":[1,0.35,0]}]';;
 choru) A=chorister; O='{"up":240,"w":[{"how":"open","kind":"cut","size":0.8,"lean":0.3,"matter":["skin"],"bones":[14,18],"face":[0,0,-1],"dir":[0.3,1,0]}]';;
 chor2) A=chorister; O='{"w":[{"how":"slash","p0":[-0.35,0.15,-0.7],"p1":[0.35,-0.1,-0.7]}]';;
 widow) A=widow; O='{"up":120,"w":[{"how":"open","kind":"cut","size":1.2,"lean":0.4,"matter":["skin"],"bones":[3],"face":[0.6,0.5,-0.4],"dir":[1,0.2,0]}]';;
 hound) A=hound; O='{"up":60,"w":[{"how":"open","kind":"cut","size":1,"lean":0.4,"matter":["rope"],"dir":[1,0.3,0]}]';;
 mournc) A=mourner; O='{"up":60,"w":[{"how":"open","kind":"cut","size":1,"lean":0.4,"matter":["cloth"],"dir":[1,0.3,0]}]';;
 mournr) A=mourner; O='{"up":60,"w":[{"how":"open","kind":"cut","size":0.8,"lean":0.4,"matter":["rope"],"dir":[1,0.3,0]}]';;
 mournw) A=mourner; O='{"up":60,"w":[{"how":"open","kind":"cut","size":0.8,"lean":0.4,"matter":["wood"],"dir":[1,0.3,0]}]';;
 bell) A=hermit; O='{"up":30,"w":[{"how":"open","kind":"cut","size":0.9,"lean":0.3,"matter":["bronze"],"dir":[1,0.3,0]}]';;
 ebbw) A=ebb; O='{"up":30,"w":[{"how":"open","kind":"cut","size":1,"lean":0.3,"matter":["wood"],"dir":[1,0.3,0]}]';;
 ebbx) A=ebb; O='{"up":30,"w":[{"how":"open","kind":"cut","size":0.8,"lean":0.3,"matter":["wax"],"dir":[1,0.3,0]}]';;
 gleam) A=gleaner; O='{"up":60,"w":[{"how":"open","kind":"cut","size":0.9,"lean":0.3,"matter":["rope","cloth"],"dir":[1,0.3,0]}]';;
 fens) A=fencer; O='{"up":60,"w":[{"how":"open","kind":"cut","size":0.9,"lean":0.4,"matter":["skin"],"dir":[1,0.3,0]}]';;
 fensh) A=fencer; O='{"up":60,"w":[{"how":"open","kind":"cut","size":0.8,"lean":0.4,"matter":["shell","chalk"],"dir":[1,0.3,0]}]';;
 abs) A=abbess; O='{"up":60,"w":[{"how":"open","kind":"cut","size":1.2,"lean":0.4,"matter":["skin"],"dir":[1,0.3,0]}]';;
 absh) A=abbess; O='{"up":60,"w":[{"how":"open","kind":"cut","size":1,"lean":0.4,"matter":["shell"],"dir":[1,0.3,0]}]';;
 pen) A=penitent; O='{"up":60,"w":[{"how":"open","kind":"cut","size":0.9,"lean":0.4,"matter":["skin"],"dir":[1,0.3,0]}]';;
 pens) A=penitent; O='{"up":60,"w":[{"how":"open","kind":"cut","size":0.9,"lean":0.4,"matter":["slag"],"dir":[1,0.3,0]}]';;
 sis) A=sisters; O='{"up":60,"w":[{"how":"open","kind":"cut","size":0.9,"lean":0.4,"matter":["cloth","skin"],"dir":[1,0.3,0]}]';;
 tams) A=tamsin; O='{"up":60,"w":[{"how":"open","kind":"cut","size":0.8,"lean":0.4,"matter":["bellskin"],"dir":[1,0.3,0]}]';;
 holl) A=hollow; O='{"up":60,"w":[{"how":"open","kind":"cut","size":0.9,"lean":0.4,"matter":["iron"],"dir":[1,0.3,0]}]';;
 *) A=$2; O='{"w":[{"how":"open","kind":"cut","size":1.2}]';;
esac
X="${EXTRA:-}"
S=${3:-fscp}
ARG=$A OPT="$O,\"shots\":\"$S\"$X}" timeout 115 node w.mjs $1 s_t.js ${4:-800} ${5:-600} ${6:-2} ${7:-2} 2>&1 | tail -20
