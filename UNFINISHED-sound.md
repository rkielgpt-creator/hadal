# Sound: where it stands (27 Dec 2026, 23:45 UTC). Paused: Ryan wants the remaining tokens spent on the wounds, and says when to go on

In main, and finished: everything up to PR 115 (every body is heard as it moves; with the lantern covered he goes by his ears).

## On this branch and not in main
**The anchor is heard on its way to his shoulder and from it** (it goes with PR 114). `tools/sound/recipes/heft.mjs` (29 takes, baked into `assets/sound`), `HEFTED` and `Snd.hefts` in
`src/audio/wear.js`, one line each in `src/actors/heft.js` and `src/actors/player.js`, `heft` in CARRY (`src/audio/score.js`), a part of `tests/wear.js`, a sentence in `docs/SOUND.md`.
- **Works:** `tests/wear.js` (computer and `LEAN=1`), `tests/heft.js`, `tests/sounds.mjs` and `gen_names` pass on main as of PR 115.
- **Left to do:** measure it in a recorded scene (he runs, stops, sets off): `heftLand` should lie a little under his steps, because it is heard at every stop. Then take in main, run
  `tests/hero_moves.js`, `fencer`, `silence`, `breath`, `passing`, leave out `scratch/` and this file, and open the pull request.

`scratch/sound/` holds the tools of this thread; its README says what each does. Not for main.

## Next, in this order
1. **What stands behind a wall should sound so.** Nothing does yet: `Snd.hear` in `src/audio/audio.js` only knows distance and direction. Measured with `scratch/sound/occ.js`: everything
   solid is in `World.solids` as `[x, z, radius]` with `.top`, how high it is, and the ground outside a room is 2 to 7 m higher. So go along the line from the sound to his head, see what of
   that stands higher than it, and take off treble (17000 down to about 1200 Hz) and up to 4 dB. Leave out what is nearer than 4 m and what carries 30 m or more (the horizon).
2. **Words for sounds, as a setting**, for whoever plays without sound, as many do on a phone: "Hound, behind you". The engine knows who makes a sound (`kind`) and where from.
3. Takes that are nearly the same: `scratch/sound/alike.txt`, the first line is the worst. Under 4 dB is the same sound twice.
4. Rare things with one take: hermitDie, ebbFall, abbessDie, vaelDie, tamsinDie, dareWon, lampGiven, wickLit. Nothing plays `leap`, `ink` and `hermitNotice`.

## Known, and not from sound
`tests/carry.js` ("chorister:bass: arms 2.56 cm deep") and `tests/ebb.js` ("spin: the weight never comes round") failed on main at 0.8. Not looked at again since PR 114.

Nothing was checked by ear or on a real phone. Ryan has not said anything about `sound/four-regions.mp3` (project files) yet.
