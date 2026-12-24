#!/bin/bash
# tools/seat.sh NAME   (director) makes a working copy for a seat at /home/claude/w/NAME, sharing build/
G=/home/claude/game; W=/home/claude/w/$1; mkdir -p /home/claude/w; cd $G; git worktree add -q -b $1 $W main 2>/dev/null || git worktree add -q $W $1; ln -sfn /home/claude/hadal-build $W/build; mkdir -p $W/shots; echo $W
