Tools of the sound thread that were never meant for main. They expect to lie in `/tmp/w` and the game in `/home/user/hadal`.

- `rec3.mjs ROOT scene.js OUT SECS [lean]` records the game's real sound in Chromium, off the clock, with a track of its own for music, ambience, echo, hero, cries, creatures, blows and
  what bodies wear. Scenes are in `rec/` (`fight.js` takes WHERE, WHO, FOR). `run.sh NAME SCENE SECS ENV…` calls it.
- `mix.py OUT [t0 t1]` says how loud every track is, `clicks.py OUT` finds sharp edges that no blow explains.
- `rel/packs.mjs DIR|FILE [phone]` checks that every sound pack of a packaged game loads and has the right length.
- `menus.mjs [phone]` steps through the menus and says what is heard.
- `suite.sh NAME…` runs `tests/NAME.js`, four at a time, logs in `/tmp/w/t`.
- `motion.js`, `joints.js`, `wear.js`, `dead.js`, `hz.js`: for `node tools/dry.mjs FILE --seed 112`: how much limbs jerk, where the joints are, how loud what they wear is, what is
  heard after a death, what is heard from the horizon.
- `rec/dark.js` with `DARK=1`: covers the lantern, creeps, and has WHO look for him (the track `wear` is then the blood in his ears).
- `sheet.py OUT.png NAME…` draws a sheet of spectrograms of the wavs in `build/listen`; `tails.py` finds the ones that are cut off at the end.
- `occ.js` (dry): what stands round a room and how high, for a sound that comes from behind a wall. `alike.txt`: takes that are nearly the same (`node tools/sound/alike.mjs`).
