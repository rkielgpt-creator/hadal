# Rebuilt wounds: where this branch stands (27 December 2026, 23:30 UTC)

This branch, `claude/project-thread-53i74h`, holds the whole rebuild of wounds, blood and cut-off limbs. It is **not on `main` yet**. Delete this file when it is merged.

## What works
- Wounds are carved as real holes into the body (`src/core/gore_glsl.js`), with real bones and ribs under the skin (`skeleton.js`). They keep the true line, depth and slant of the blade.
- Cut-off limbs and trunks show a painted cross-section: rind and marrow, muscle bundles, vessels, fat, organs (`section.js`, `section_glsl.js`, `carve.js`).
- What stands out of a wound is soft geometry: flaps, films, muscle strands, a cut artery or sinew, loops of gut, torn cloth, yarns, splinters, torn plate (`tissue.js`, `tissue_grow.js`, `tissue_pic.js`, `tissue_glsl.js`).
- The moment of impact is new: a ring of light instead of the glassy flash, a blade trail of parted water, a torn sheet of blood that breaks into strings and drops, real spatter and pools, and an answer of its own for each stuff (`spill.js`, `impact.js`, `fx.js`, `debris.js`).
- `main` up to b0c24d2 (pull request 71) is merged in.

## Tested
- Before the last two parts were joined: `tests/wounds, passing, render, limbs`. On the impact part alone: also `silence, hero_moves, walkers, cast, fencer, foundry, penitent, hermit, hide, pose_bounds`.
- **Not tested yet:** the join of the torn tissue with the impact work, and everything `main` has gained since pull request 72 (about 40 changes, among them new bodies for nearly every creature).

## What does not work, or is not finished
- `tests/severs.mjs` calls `limbSide`, which no longer exists here. It has to compare the new cut with the new cut asked everywhere.
- The gash in the skin is the weakest part: the fat reads as a wide honeycomb band and the blood on skin runs in straight parallel stripes.
- A blow that meets a net or a cloth first leaves a wound of "rope" or "cloth" even where flesh lies under it (Chorister).
- Stains on the floor go nearly black away from lamps: the ground part of `gore_glsl.js` should take part of the light as white, as walls do.
- Burns, heat, old wounds and the lower two picture settings were hardly looked at. Nothing was measured on a real phone.

## What comes next
1. Merge `main` in. Expect conflicts in `spill.js`, `fx.js`, `impact.js`, `wounds.js`, `shaders.js`. From main keep: `WallMarks.leave(o)`; the wall's direction taken from the depth's own neighbours (`at(ivec2)` in FS_WALL); the darker lamp oil; `Clash.under` and the matter of solids (fifth element).
2. Run every test in `tests/`, mend `severs.mjs`, then merge to `main`.
3. Captain Sepp: `Skeleton.body('fencer', …)` with a `chalk` plate on his chest, and `is: 'mantle'` for his inside. The Hermit's soft trunk hangs on bone 20 now.
4. Paint each gash once into a small picture, as the cut faces already are, with thin skin, uneven fat, muscle bundles and bone; let blood on skin wander, join and stop at a bead.
5. Then burns and old wounds, each creature close up, and the cost on phones.

The scripts that film and photograph all this are in `tools/gore/` (see its README).
