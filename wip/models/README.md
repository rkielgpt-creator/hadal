# Unfinished: Ondrel and Saint Ebb sculpted afresh

State of 27 December 2026, 23:20 UTC. This folder holds working notes and belongs on this branch only: take it out before merging into main.

## What works
- **Ondrel, the Hadal Abbess**, is new from head to foot: `tools/baker/models/abbess.mjs` and `tools/baker/models/abbess/` (mask, face behind it, coif and neck, ruff, shoulder shells, ring of fishbones; trunk, four arms, rosary, stole, belt; gown, sleepers under it, tentacle, staff). `node tools/baker/bake.mjs abbess` bakes her in about half a minute.
- Her veil is new too (`FS_VEIL` in `src/core/shaders.js`, `drawExtra` and the crown's radius in `src/foes/abbess.js`).
- Hands that hang down keep further from the wider gown (`front()` in `src/foes/abbess.js`). `tests/abbess.js --seed 112` passes, better than before.
- Triangles near / far: herself 38,986 / 7,015, a tentacle 1,300 / 249 (drawn twelve times), staff 2,994 / 545. Before: about 221,000 in all.
- The far versions have been looked at side by side with the near ones, at 7 and 14 metres: hardly to be told apart.

## What is left to do on Ondrel before she can be merged
1. In `tools/baker/models/abbess.mjs` give the meshes `abbess` and `crozier` the mark `far: true` (as `foe_hollow.mjs` does for its chain), or the game draws the near version at every distance.
2. Take the mend for her beads out: `tools/mend.py` and its call in `tools/prepare.py`. The new model has the beads on the right bones already (17 the sun, 14 to 16 the string, 18 and 19 the loops).
3. Run: abbess, pose_bounds, wrung, wounds, limbs, passing, stance, clearance, carry, coup, render, streaming, whirl, restless, hero_moves, gait, foundry, ebb and `node tools/baker/test.mjs`. `wip/models/tests.sh name…` runs them four at a time.
4. Merge main into the branch first: it has moved on (Saint Ebb's new moves, capes with folds, sounds).
5. Before and now pictures; pull request; tell the damage, engine and animation threads.

Weak, for later: hem of the lowest tier looks cornered when an arm steps high; the gills under the gown shimmer when she spreads; the ring's name tags and the sleepers in the mask can only be read near by.

## Saint Ebb: nothing sculpted yet
His old pack stays in use. What a new one has to keep and what it should become: `saint_ebb.md`.

## In this folder
- `brief_common.md`: how sculpting is done here, faults of the libraries, house rules. `ondrel/brief_*.md`: what each part of her should be. `ondrel/head.md`, `body.md`, `gown.md`: how the finished parts hang together.
- `photo/`: scripts that photograph the living creature, for `KEEP=1 SIZE=640x800 COLS=6 node tools/stage.mjs out.jpg wip/models/photo/ondrel_up.js`. `cards.py` lays out before and now pictures.
