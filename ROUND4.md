# Engine, fourth round: ready but for one test (paused 27 December 2026)

Paused at Ryan's word, until they say to resume. This branch is main up to #114 plus the fourth engine round. Not merged, not released. Delete this file before merging.

**In it**
- Cheaper shading: `texture()` in place of `textureGrad`, programs of their own for stone, wood and metal, what is nearest drawn first.
- Less script: cloth in WebAssembly (`tools/cloth`, `src/core/loom.js`), with the JavaScript loops as fallback and for a cape that a hand holds; scenery culling over flat arrays.
- A phone keeps one take of a sound open instead of all (`Snd.few`, `ahead`).

**Measured against 0.8's main (749e800), Balanced**
- Whole picture on a software GPU, one run each: 21 to 28% less time in the four regions. Triangles and draws are the same.
- Pictures differ by 0.1 to 0.35 of 255 on average. Side by side I saw no difference. Not looked at in motion.
- Decoded sounds held at the start of a descent: 36.7 MB instead of 70.2 MB (script test).
- No real phone.

**Tests on this state (seed 112)**: frames at all levels and phone size, shader parity, glsl, animation, sounds, save migration and all script tests pass, but for one:
- `timing.js`: "abbess hardly struck at all". Not looked into. It passed before main's #111 to #114 came in, so compare with plain main first: Ondrel (#113) or the anchor (#114) may have caused it.

**Next**
1. `timing.js`, as above.
2. Merge main (#115 and later), run `tools/prepare.py`, repeat the tests, delete this file, open a pull request.
3. Tell the sound thread about `Snd.few`.
