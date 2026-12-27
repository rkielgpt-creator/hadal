# Unfinished: a new forest for the Long Kelp

This branch (`claude/project-thread-3rd4xt`) is work in progress. Do not merge it as it stands. Delete this file before it goes into main.

## What works
- `src/core/textures.js`: a surface of its own for bark (layer 43, `BARK`), with its line in `src/core/wounds.js`.
- `src/core/shaders.js`: the grain of a surface (layer + 64 or + 128) is turned in the fragment shader now. Before, a strip of triangles where the grain changes direction was scrambled, on every rope, hoop and root in the game.
- `tools/stage.mjs`: the skyline no longer shows as black shapes in the studio.
- `tools/baker/models/_forest.mjs`: stems, blades, floats, roots, moss, red weed, coils of rope.
- `tools/baker/models/env_forest.mjs`: `kel_trunk`, `kel_trunkb`, `kel_stand`, `kel_standb`, `kel_gate`, `kel_hollow`, `kel_rootwall`, `kel_ladder`, `kel_curtain`, `kel_canopy`, `kel_spire`. Each keeps the bounding box of the model that it replaces, so that nobody's saved ground changes. All were looked at in the studio only, except the trunks and stands, which were seen in the game too.

## What does not work yet
- Only the trunks and stands are out of the old pack (`tools/baker/models/env_kelp1.mjs`). The names of the other new models are still in its list, so the game may show the old ones. Take each name out there and bake both packs again.
- No test has been run since these changes. The baked packs are not in the repository: run `python3 tools/prepare.py`, then `python3 tools/manifest.py`.
- `kel_curtain`: from the side its blades arch out like an umbrella; they should hang.
- Main has moved on (four merges) and is not merged in yet.

## What comes next
1. New `kel_fist` (a trunk that holds a boulder in the air), `kel_palm`, `kel_fern`, `kel_bull`, `kel_bullb`, `kel_boulder`, `kel_stump`, `kel_log`, `kel_turf`.
2. Look at the rooms `kelp.lead`, `kelp.hand`, `kelp.twolight` on all three quality levels, then the tests (baker, atlas, matter, render, glsl, parity, stream, clearance, bounds, heard and the rest).
3. Then a new diving bell for the Shoal (`sho_bell` is a plain eight-sided drum), the Shoal's reef and the leviathan's bones, and the Ossuary as a second new region.

## `wip/`
Throwaway tools of this thread, written for `/tmp/w` (paths inside point there). `look.sh NAME out.jpg 660x660 3 'VIEWS' x_forest.mjs` photographs one model straight from its source, `five.sh` several at once, `nm.py room turn out.jpg [tier]` a room in the game with the names of its scenery, `all.sh` runs the tests in `jobs2` four at a time, `pf.sh` counts triangles and draws. Delete the folder before the merge.
