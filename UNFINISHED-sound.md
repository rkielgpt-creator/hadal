# Sound: where it stands (27 Dec 2026, evening)

Everything finished is in main, the last of it PR 115 (with the lantern covered he goes by his ears). This branch only holds, beyond main, the scratch tools in `scratch/sound/`
(a recorder of the game's real sound, a mixer's meter and so on; its README says what each does) and this note. Take both out before anything here is merged.

**Known and not from sound:** `tests/carry.js` ("chorister:bass: arms 2.56 cm deep") and `tests/ebb.js` ("spin: the weight never comes round") fail on main itself since 0.8.

**Next:** go through each fight once more for thin places. `node tools/sound/alike.mjs` lists takes that are nearly the same: hurtBig 1/2, leap 2/3, ventsBurst 1-3, bell 3/4,
stepMoss 5/11, houndHeave 1/3, slam 1/2, vaelHurt, gleanerHurt, hollowHurt and others under 5 dB. Nothing plays `leap`, `ink` and `hermitNotice` yet. Many rare things have one
take: hermitDie, ebbFall, abbessDie, vaelDie, tamsinDie, dareWon, lampGiven, wickLit.
Nothing was checked by ear or on a real phone. Ryan has not said anything about `sound/four-regions.mp3` (project files) yet.
