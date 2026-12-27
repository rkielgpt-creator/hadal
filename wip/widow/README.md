# Lantern Widow, second pass: unfinished (27 Dec 2026, 23:20 UTC)

Everything for her is on this branch, `claude/project-thread-tzrdku`. **Do not merge it into main yet.** Delete the folder `wip/` before merging.
The other three of the same job (Two at the Lights, Haul Hound, Gleaner) are finished and in main.

## What works
- Her body: eleven parts in `tools/baker/models/widow/`, put together by `tools/baker/models/foe_widow.mjs`. `python3 tools/prepare.py` bakes it (46,988 triangles near, 133 bones).
- Her code: `src/foes/widow.js` (class), `widow_body.js` (hands, lamp, cloth, bone table `WDB`), `widow_moves.js` (18 clips and the plan `stalk`).
- `node tools/dry.mjs wip/widow/load.js --seed 112` loads her, wakes her and performs every attack without an error. Its last lines, the death, are wrong in the script itself (`takeHit` is not a foe's method) and have not been tried.
- Filmed and good: at rest, on guard, `notice`, `bite`, `gulp`.
- `src/foes/kit_hang.js`: a limb can have a fourth number, 1, for "the cloth is always over this one".

## What does not work, or has not been looked at
- The front skirts used to swing into the open mouth. The mend (jaw edges as limbs that lie under the cloth) is in, and its film has not been judged.
- Not filmed: `keep`, `rush`, `rake`, `rakeR`, `flail`, `sweep`, `beckon`, `douse`, `cuffL`, `cuffR`, `waft`, `open`, `spit`, `hit`, `die`, walking, her four idles.
- Not checked in play: whether blows land where they look as if they do (`weapon`), the holding of the hero in `gulp` and `keep`, the pull of `gulp`, what happens when she loses hands.
- No test of the full list has been run on her. These will need changing: `tests/wrung.js` (take her out of OWED), `tests/limbs.js` (she has four parts now, not two), and perhaps holds, wares, coup, passing, pose_bounds, silence.
- Sounds asked for by the code and not made: `widowShut`, `widowRush`, `widowCuff`, `widowGulp`, `widowHum`, `widowCreak`, `widowHim`.

## What comes next
1. Film every move (`wip/widow/film.py`, see below) and mend what looks wrong.
2. Make the seven sounds, bake them (`node tools/sound/bake.mjs widow`).
3. Write `tests/widow.js`, in the manner of `tests/gleaner.js`; measure her with `MODE=duel WHO=widow node tools/dry.mjs tests/balance.js`.
4. Describe her in `docs/FOES.md` and `docs/BAKER.md`, run the full list (`wip/widow/tests.txt`), pull request, merge.
5. For all four new creatures: wounds that suit what each is made of, once the rebuilt wounds are in main. Sisters: grave wax over drowned flesh, lamp oil for blood. Fencer: inside `mantle`, matter `chalk`. Gleaner: drowned flesh in rope. Widow: not chosen.
6. When their regions exist: Flenser, Ossuary Deacon, the Unlit.

What her hints promise and must stay true: the lamp drags in anybody who faces it, so turn your back on it or roll. When it goes out she is on her way round behind you. She always lights it again before she strikes.

## Tools in this folder
Written for my own machine: paths in them point at `/home/user/hadal` and `/tmp`.
- `film.py out.jpg "bite:0.6,0.8 gulp:0.75,1.2" yaw pitch metres [height]` photographs moves at those seconds. `HERO=1 LAND=1` shows the hero and lets blows land, `STUDIO=0` uses the game's own light.
- `copy.sh` then `P=4 bash run_tests.sh < tests.txt` runs the tests in a copy. The number at the start of each line is the exit code. On 27 Dec `terrain_parity`, `contacts` and `shadow_grid` failed on main too.
- `spectrograms.py` draws sounds, `triangles.cjs` counts every model.
