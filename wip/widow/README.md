# Lantern Widow, second pass: paused, nearly finished (27 Dec 2026, 23:45 UTC)

Ryan chose to spend the week's remaining tokens on the wounds and to pause everything else. This stops here until Ryan says to resume.
Everything for her is on this branch, `claude/project-thread-tzrdku`. **It is not in main.** Delete the folder `wip/` before merging, and keep `creatures_to_build.md` somewhere (docs/).
The other three of the same job (Two at the Lights, Haul Hound, Gleaner) are finished and in main.

## What works
- Her body (`tools/baker/models/foe_widow.mjs` and `tools/baker/models/widow/`), 46,988 triangles near and about 10,300 far, 133 bones.
- Her code: `src/foes/widow.js` (class), `widow_body.js` (hands, lamp, cloth, bone table `WDB`), `widow_moves.js` (18 clips and the plan `stalk`). All of it filmed in the studio light and judged: moves, rest, idles, walking, death.
- Seven sounds of her own in `tools/sound/recipes/voices.mjs`. Nobody has listened to them; only their spectra and levels were looked at.
- `tests/widow.js` (her own rules), her section in `docs/FOES.md`.
- `src/foes/kit_hang.js`: a limb can have a fourth number, 1, for "the cloth is always over this one".

## The full list of tests (90), run before the last merge of main
85 passed, 5 failed.
- Mended, and passed when run again by themselves: `wear`, `silence` (a method had the name of a kit field), `wrung` (his legs curled up), `cast` (the gulp fell short).
- **Still fails: `node tests/sounds.mjs`.** `wafts()` in `src/foes/widow.js` (line 370) plays `widowHem`, a loop with no end, with `Snd.play`. Give it a sound that ends, or let `Snd.run` in `scoops` carry it.

## Since then, and tested by nothing
Main was merged in up to PR 115. Conflicts in `src/audio/score.js` and `tools/sound/recipes/voices.mjs` were settled by keeping both sides, the sounds were baked again and `tools/prepare.py` was run. No test has been run on the result.

## What comes next
1. Mend `widowHem` (above). Take in main, `node tools/sound/bake.mjs`, `python3 tools/prepare.py`, and run the full list (`wip/widow/tests.txt`).
2. Measure how hard she is: `MODE=duel WHO=widow node tools/dry.mjs tests/balance.js --seed 112`. Not done at all yet. Compare with `WHO=gleaner` on the same day.
3. Film her once from the play camera (`STUDIO=0`). Nobody has fought her, and she has not been measured on a phone.
4. Delete `wip/`, pull request, merge.
5. For all four new creatures: wounds that suit what each is made of, once the rebuilt wounds are in main. Sisters: grave wax over drowned flesh, lamp oil for blood. Fencer: inside `mantle`, matter `chalk`. Gleaner: drowned flesh in rope. Widow: not chosen.
6. When their regions exist: Flenser, Ossuary Deacon, the Unlit (`wip/creatures_to_build.md`).

What her hints promise and must stay true: the lamp drags in anybody who faces it, so turn your back on it or roll. When it goes out she is on her way round behind you. She always lights it again before she strikes.

## Tools in this folder
Written for my own machine: paths in them point at `/home/user/hadal` and `/tmp`.
- `film.py out.jpg "bite:0.6,0.8 gulp:0.75,1.2" yaw pitch metres [height]` photographs moves at those seconds. `HERO=1 LAND=1` shows the hero and lets blows land, `STUDIO=0` uses the game's own light.
- `copy.sh` then `P=4 bash run_tests.sh < tests.txt` runs the tests in a copy. The number at the start of each line is the exit code.
- `spectrograms.py` draws sounds, `triangles.cjs` counts every model.
