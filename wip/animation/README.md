# Unfinished animation work, saved 27 December 2026

This folder is only on the branch `claude/project-thread-gtnrs5`. Take it out before anything here goes into main.

The weight of the hero's anchor between blows, which was here first, is finished and in main (#114).

## The Tolling Hermit (`src/foes/hermit.js`)

He is the only keeper whose moves have not been done anew. Every bone, its order and its rest place must stay (0 root, 1 bell, 2 to 19 six arms of three bones, 20 to 27 the tongue).

1. In his leap the elbows go through the bell. The arms should trail below the rim and fan out before he lands.
2. He should walk on six hands: groups of three, the body carried over the hands that are down, a hand that is down stays where it is.
3. The tongue should crack like a whip: a wave that runs out along it, the tip last and fastest.
4. New moves for his arms: slapping the ground with one hand after another towards the hero, tolling his own bell (a ring of sound), catching the hero under the bell, going sideways, hiding under the bell when he is struck often until the anchor rings it open.
5. As hard as now: in `MODE=hermit tests/balance.js` he takes 12 seconds and 44 health. Whether that is too hard is an open question to Ryan. Warnings have to be longer than it takes the hero to come out of a roll, and he is open for a moment after each new move.

## Ideas after that

The Mourner can fall over by itself near the slope in the Kelp (seed 41, during `rowR`). The Abbess costs 0.66 ms a frame and could be cheaper. Creatures' soles do not follow slopes as the hero's do. The hound's lead has `stir: 0.05` with ten joints and may go round like a lasso.

## tools

What this work was looked at with: `heft.sh OUT MODE=halt|set|turn|up|down|fstop|fgo|blow|heavy` films one change of carrying (uses `heft.mjs`, which it expects in `/tmp/film`), `jerk.js` and `shoulder.js` measure speeds with `tools/dry.mjs`, `tree.sh` makes a tree with older versions of single files to film old against new, `sweep.sh` runs a test with many seeds, `some.sh` and `all.sh` run tests four at a time.
