# Next in line: Saint Ebb sculpted afresh

**Paused by Ryan on 27 December 2026, 23:41 UTC ("Wounds first, pause the rest"). Go on only when Ryan says to resume. Next step: `saint_ebb.md`, "Next step when work goes on".**

State of 27 December 2026, 23:40 UTC. This folder holds working notes and belongs on this branch only: take it out before merging into main.

- Done and merged: the hero (PR 63), the Hollow Fathomers (77), Choristers, Hermit and Mourner (99), Ondrel (113).
- **Saint Ebb: nothing sculpted yet.** His old pack is in use and works. What a new one has to keep and what it should become: `saint_ebb.md`.
- Left on Ondrel, small: the hem of the lowest tier looks cornered when an arm steps high (`tools/baker/models/abbess/gown.mjs`, last line of `TIERS`), the gills under the gown shimmer when she spreads (`lining`, `gills`), the ring's name tags and the sleepers in the mask can only be read near by, upper arms want more triangles for finer cuts (`arms.mjs`, `edge`).
- Left on the Choristers: the upper arm comes through the mantle above the elbow. On the Mourner: the sleeper's face in the jar (`src/foes/mourner_jar.js`) looks like a doll's.

In this folder: `brief_common.md` says how sculpting is done here, the faults of the libraries and the house rules. `photo/` has the scripts that photograph a living creature: `KEEP=1 SIZE=640x800 COLS=6 node tools/stage.mjs out.jpg wip/models/photo/ondrel_up.js`; `cards.py` lays out before and now pictures; `tests.sh name…` runs test programs four at a time.
