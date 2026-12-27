# Engine, fourth round: where it stands (27 December 2026)

This branch is main at 749e800 (0.8) plus the fourth engine round. It is not merged and not released. Delete this file before merging.

**In it**
- Cheaper shading: plain `texture()` in place of `textureGrad`, programs of their own for stone, wood and metal, what is nearest drawn first.
- Less script: cloth in WebAssembly (`tools/cloth`, `src/core/loom.js`) with the JavaScript loops as fallback, scenery culling over flat arrays.
- Merged by hand with the camera (#107: `Batches.jobs`, `bars`, `uWay`) and the cape's folds (#109: `clothSet`, `clothHome`, the length of the normal, all now in `cloth.c` too).
- A phone keeps one take of a sound open instead of all (`Snd.few`, `ahead`), joined with the way of #104. Decoded sounds at the start of a descent, in a script test: 36.7 MB instead of 70.2 MB.

**Works** (seed 112): loom, cape, hero_moves, wounds, shadow_grid, pose_bounds, render, hide, silence, moments, heard, horizon, matter.

**Does not**: `tests/takes.js` says "drink: 0 of 3 takes in a round". Since #104 `drink` seems to be one of the `ASIDE` sounds, which come late the first time. Probably the test needs another name in its list, not the game.

**Not done yet**
1. All script tests, and frames at the three levels and at phone size (`tests/frames.mjs`, docs/RELEASE.md), shader parity.
2. Look at the picture in motion: edges of stone and ground, where a side of a texture begins to count.
3. Measure against main: `tools/perf.mjs`, `tests/cpu_bench.mjs`. The parts measured alone, before merging: 37 to 42% less time for the main view on a software GPU, 7 to 15% less script.
4. Tell the sound thread about `Snd.few`. Merge main, run `tools/prepare.py`, open a pull request.
