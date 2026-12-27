# Unfinished animation work, saved 27 December 2026

Paused on 27 December, 23:42 UTC: Ryan wants the week's last tokens spent on the wounds. Nothing here goes on until they say so. First thing then: take in main, finish point 1 of the Hermit below and merge it.

This folder is only on the branch `claude/project-thread-gtnrs5`. Take it out before anything here goes into main.

The weight of the hero's anchor between blows, which was here first, is finished and in main (#114).

## The Tolling Hermit (`src/foes/hermit.js`)

He is the only keeper whose moves have not been done anew. Every bone, its order and its rest place must stay (0 root, 1 bell, 2 to 19 six arms of three bones, 20 to 27 the tongue).

1. His arms went through the wall of the bell in nearly every frame, up to a metre above the rim. **Done on this branch, not yet in main.** `crook()` turns the elbow down and back until the arm comes out under the rim (`HER_RIM`). In the leap the arms trail stretched below him, are flung wide and come up before he lands.
   - Measured with `hbell.js`: in the leap and after landing no frame is more than 12 cm above the rim (the sculpture itself is at 9 cm when he rests). What is left: while he hunts up to 23 cm, and while he gathers for the leap up to 19 cm, more than 12 cm in a third to nearly half of the frames; in the other states only now and then.
   - Filmed in the studio, leap and walk: good. Not filmed: waking, flail, sweep, open, dying, and nothing yet with the game's own camera.
   - Passed, joined with main up to #115: hermit, wounds, limbs, coup, timing, effects, stance, toll, holds, restless, GEN, ANI.
   - Before it can be merged: the rest of the tests (`all.sh`), `MODE=hermit tests/balance.js`, a picture of before and after.
2. He should walk on six hands: groups of three, the body carried over the hands that are down, a hand that is down stays where it is.
3. The tongue should crack like a whip: a wave that runs out along it, the tip last and fastest.
4. New moves for his arms: slapping the ground with one hand after another towards the hero, tolling his own bell (a ring of sound), catching the hero under the bell, going sideways, hiding under the bell when he is struck often until the anchor rings it open.
5. As hard as now: in `MODE=hermit tests/balance.js` he takes 12 seconds and 44 health. Whether that is too hard is an open question to Ryan. Warnings have to be longer than it takes the hero to come out of a roll, and he is open for a moment after each new move.

## Ideas after that

The Mourner can fall over by itself near the slope in the Kelp (seed 41, during `rowR`). The Abbess costs 0.66 ms a frame and could be cheaper. Creatures' soles do not follow slopes as the hero's do. The hound's lead has `stir: 0.05` with ten joints and may go round like a lasso.

## tools

What this work was looked at with: `heft.sh OUT MODE=halt|set|turn|up|down|fstop|fgo|blow|heavy` films one change of carrying (uses `heft.mjs`, which it expects in `/tmp/film`), `jerk.js` and `shoulder.js` measure speeds with `tools/dry.mjs`, `tree.sh` makes a tree with older versions of single files to film old against new, `sweep.sh` runs a test with many seeds, `some.sh` and `all.sh` run tests four at a time.

For the Hermit: `hbell.js` (with `tools/dry.mjs`, seed 112) measures how high above the rim his arms cut the bell in every state. `herm.sh OUT S=slam|hunt|flail|sweep|open FROM= N= EVERY= COLS= W= HT= D= HC= L= Z= [R=older tree]` films him alone in the studio, it expects `herm.mjs` in `/tmp/film`.
