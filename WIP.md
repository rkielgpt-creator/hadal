# Paused: a new forest for the Long Kelp

Work on this branch (`claude/project-thread-3rd4xt`) is paused since 27 Dec 2026, 23:42 UTC. The first part is finished and ready to merge, the second part is a draft. Delete this file and the folder `wip/` before anything goes into main.

## First part: finished, not merged
- `tools/baker/models/env_forest.mjs`, `_forest.mjs`: `kel_trunk`, `kel_trunkb`, `kel_stand`, `kel_standb`, `kel_gate`, `kel_hollow`, `kel_rootwall`, `kel_ladder`, `kel_curtain`, `kel_canopy`, `kel_spire`, sculpted anew. Each keeps the bounding box of the model that it replaces, so that nobody's saved ground changes. Their names are out of the old pack (`env_kelp1.mjs`).
- `src/core/textures.js`: a surface of its own for bark (layer 43, `BARK`), with its line in `src/core/wounds.js`.
- `src/core/shaders.js`: the grain of a surface (layer + 64 or + 128) is turned in the fragment shader now. Before, a strip of triangles where the grain changes direction was scrambled, on ropes, hoops and roots in every region.
- `tools/stage.mjs`: the skyline no longer shows as black shapes in the studio.

Main is merged in up to #114. What was checked:
- All 85 local tests, before main's last three merges came in: 83 passed. `carry` and `ebb` failed, and failed on main without this work too. With main's latest changes merged in, both pass, and so do atlas, baker, bounds, clearance, glsl, heard, loads, matter, names, parity, render, rules, stream, terrain, worker and wounds. The other tests were not run again after that merge.
- Pictures drawn in batches equal those drawn prop by prop, on Balanced and High.
- The start view of the Long Kelp on Balanced takes 319,113 triangles and 52 draws (before: 350,296 and 50), its mirror 100,350 and 28 (before: 140,420 and 28).
- Seen in the game: `kelp.lead`, `kelp.hand`, `kelp.twolight`, `kelp.curtains`, between them on all three quality levels. Not measured on a real phone.

To merge it: fetch main and merge it in, run `python3 tools/prepare.py` and `python3 tools/manifest.py`, run the tests, delete `WIP.md` and `wip/`, open the pull request (a text for it is in `wip/prbody.md`).

## Second part: a draft, never looked at
`wip/models/env_thicket.mjs` has `kel_bull`, `kel_bullb`, `kel_palm`, `kel_fern`, `kel_turf`, `kel_boulder`, `kel_stump`, `kel_log` and `kel_fist`. The first eight build without errors, with fewer triangles in the distance than the old ones; `kel_fist` was never built. `wip/models/_forest.mjs` and `wip/models/env_forest.mjs` are the same as those in `tools/baker/models`, but with the functions that both packs need moved into `_forest.mjs`.

To go on:
1. Copy the three files to `tools/baker/models`, add `env_thicket` to the packs in `src/regions/kelp.js`, take the nine names out of `tools/baker/models/env_kelp1.mjs`, bake.
2. Look at each in the studio and then in the game. The floats of `kel_bull` and `kel_bullb` have to be where the `flames` in `src/regions/kelp.js` say.

## After that
A new diving bell for the Shoal (`sho_bell` is a plain eight-sided drum), the Shoal's reef and the leviathan's bones, and the Ossuary as a second new region.

## `wip/`
Throwaway tools of this thread, written for `/tmp/w` (paths inside point there). `look.sh NAME out.jpg 660x660 3 'VIEWS' x_forest.mjs` photographs one model straight from its source, `five.sh` several at once, `nm.py room turn out.jpg [tier]` a room in the game with the names of its scenery, `all.sh` runs the tests in `jobs2` four at a time, `pf.sh` counts triangles and draws, `ver.sh` compares batched pictures with single ones.
