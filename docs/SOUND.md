# Sounds

Hadal's sounds are computed, never recorded. The program that made those up to 0.7 is not in this repository, only its results. New sounds are written as recipes in `tools/sound/recipes/` and baked into `assets/sound/`, which is checked in. `python3 tools/prepare.py` lays them over the sounds recovered from the release.

## Giving a new thing a sound

**A creature** built on `Creature`, `Walker` or `Beast` already makes noise. Without a `voice()` of its own it looks for sounds called after its kind: `eelNotice`, `eelAtk`, `eelHeavy`, `eelWind`, `eelHurt`, `eelStagger`, `eelDie`. Until those exist it borrows a voice that suits its `mass`. Set `throat` on the creature to choose whose. These complete voices belong to creatures not yet in the game and are free to borrow:

`deacon` (a priest full of worms), `ebb` (vast, chained), `fencer` (quick, thin, ink), `flenser` (big, hooks and knives), `gleaner` (picks and mends), `hound`, `penitent` (rolls and prays, shell), `unlit` (barely there), `widow` (lures and bites).

For more, call `Snd.voice(this, 'idle')`, or `'step'`, `'swing'`, `'wind'`, `'attack'`, `'heavy'`, `'hurt'`, `'open'`, `'die'`. Any other word is used as it is: `Snd.voice(this, 'Bite')` plays `widowBite`.

Its swings need nothing either: the plain `swing` of a move becomes `eelSwing` if there is one. A move with a swing of its own names it, and a name that starts with the creature's kind is played as it is: `swing: 'tamsinFireSwing'`.

**What each of them is for.** `Wind` is the breath, hum or creak with which it draws back: it comes at the start of a move, and is how the player hears one coming. `Atk` and `Heavy` go with the blow: they are ordered `lungs` seconds before it (0.6, more for a creature whose cries are slow to swell) and are at their loudest 0.05 s before it could land. The swing is loudest when the weapon is fastest, which the game measures while the move is played; `fast: 0.08` in the move says it instead, in seconds after the first of `hit`. With `swing: false` nothing of this happens: `voice('attack')` is asked for at once, and the creature's own `voice()` decides when. If you write one, pass on what comes in as `o`, or its cry loses its place: `Snd.play('eelAtk', { p: this.pos, ...o })`.

**A blow that never comes** is not heard either. As soon as a foe's `state` changes, or it thinks better of a feint, everything of its that was still to be at its loudest stops. So nothing that must go on, such as a falling body, may be played with `top` at the creature's own `pos`: give it a copy of the place.

**Cries hold only what comes out of a throat.** What strikes the ground is played when it strikes the ground. A clip says so: `lands: [[0.5, 1, 'eelFall', 0.8]]` is seconds into the clip, weight (`Impact.land`), a sound of its own and how loud that is. A walker that is thrown down, cut down or knocked over lands by itself and plays `eelFall` if there is one. What is neither a fall, a swing nor a cry is a cue: `cues: [{ at: 0.44, snd: 'houndSnap', v: 0.7 }]` in the clip plays it when the clip gets there.

**A blow** needs nothing. `src/audio/strikes.js` reads the wound and builds the sound from it: the surface that was struck (`MATTER`), what is inside (`INSIDE`), how squarely, how hard and how far along the blade, then how long and deep the cut was, whether it reached bone, and what runs out and lands on the floor. So say what a creature is made of with `Wounds.body` (docs/WOUNDS.md) and do not play `hitFlesh` yourself. A new surface gets a line in `MET`, a new fluid one in `FALLS`, a new inside a pack `in_NAME` with `inName` and `outName`, and `ARMED` says what a creature hits the hero with.

**A thing that stands in rooms:** give its mesh a line in `src/gen/heard.js` and every room that has one can be heard: `HEARD` for what it does by itself, `BRUSHED` for what sounds when he walks through it. A room has at most four such voices, first those of things placed by hand. `node tools/dry.mjs tests/heard.js --seed 112` lists them and names the rooms that have none.

**What a thing is made of:** a blade, a flung anchor and a falling body sound like what they hit. `MADE` in `src/gen/heard.js` lists the meshes that are not stone, by matter: wood, iron, bronze, leather (the stems of the forest), bone, shell, slag, rope. `SOLID` in `src/audio/strikes.js` gives every matter three sounds: struck, scraped, and what it adds when something comes down on it. So a new mesh that stands in the way and is not stone needs its name in `MADE`: `node tools/dry.mjs tests/matter.js --seed 112` holds that list against the skins of the meshes and says which are wrong. In your own code, `Snd.stands(p)` says what stands at a point, `Clash.under(x, z, World.height(x, z))` what the floor is, and `Snd.strikes`, `scrapes` and `touches` play it.

**Anything else:** `Snd.play('name', { p: [x, y, z], v: 0.8, r: 1.1 })`. `v` is level, `r` is pitch, `reach` is how far it carries: the metres to half its strength. Leave `reach` out and the kind of sound decides (`CARRY` in `src/audio/score.js`): 4.5 for a step, 15 for a cry, 20 for a bell. At five times that it is silence. Leave `p` out for menus. A name with numbered takes (`hitFlesh1`, `hitFlesh2` …) is asked for without the number.

**Something that has to be on time.** Hardly any sound is loudest where it begins. `top: 0.4` says that its loudest moment, not its beginning, is to come in 0.4 seconds of the game: `Snd` knows where that is in every take, waits or leaves out the beginning, picks a take that is short enough, and allows for a hit-stop or slow motion that is running and for how late the device is. Order it early enough: a swish needs about 0.2 s, a cry 0.3 to 0.6. `of: this.pos` names the one whose blow it is where that is not `p`. `from: 1.2` begins so many seconds into the take, and `on: thing` follows `thing.o`.

**Something that goes on:** `const h = Snd.at('coldFlame', p, { reach: 4 })`, then `h.move(p)`, `h.vol(v)`, `h.rate(r)`, `h.stop()`. In a room's `build(c)`, use `c.sound('wind', x, y, z)`.

**Something that lasts as long as somebody does it**, a chain running out, an anchor dragged over stone: `Snd.run(this, 'chainRun', p, v, r)` in every frame in which it happens. `v` and `r` may follow the speed. When nobody says so any more it stops, whatever has become of him. Such a sound is a loop, and a loop is never given to `Snd.play`: it would go on for a while after its cause and then break off. `tests/sounds.mjs` looks for that.

**A long one that has to be on time:** `Snd.warm('chainPour')` a second before it is wanted. Long sounds that belong to a place stay packed until they are first asked for, and unpacking one takes a moment.

**One throat each:** give a creature's sounds its own `pos` as `p`, not a copy. Then a long one goes where it goes, a new cry ends the last one, and when it dies nothing is left but its `Die`. What counts as a cry is `CRY` in `score.js`.

**One creature among many that share a voice:** give it a `story` name. The pack `foe_` with that name is loaded with it, as `foe_sisters` is for Vael and Vesper.

**What a body wears** is heard as it moves (`src/audio/wear.js`). Everybody near has one loop, `wearHero`, `wearHollow`, `wearHound`…, in the pack of the creature (`recipes/wear.mjs`), and it is open only as far as the limbs gain or lose speed: a turn, a stumble, an arm drawn back, getting up. Nobody has to ask for it, so a new move is never silent. It says what the body is dressed in, not how hard a blow is: keep it even, full of small things, with nothing in it that could be recognised. A new creature called `eel` needs `wearEel` and a line in `WEAR`: how much speed its limbs gain or lose when it moves as hard as it can (a man 3, a keeper up to 9). Until then it wears what the one wears whose voice it borrows. A phone hears him and the nearest of them, a computer four. The dead are left alone once they lie still. `tests/wear.js`.

**In the dark he goes by his ears** (`src/audio/suspects.js`). With the lantern covered (`src/game/dark.js`) a creature says what it makes of him: `KINDWary` once, when something has caught its ear, `KINDSeek` every few seconds while it looks for him, `KINDQuit` when it lets it be (`recipes/suspects.mjs`). The player steers by these alone, so the three have shapes that cannot be mistaken: the first goes up and stops, the second comes in small pieces with silence between them, the third goes down. None of them is ever a word. A new creature needs the three in its pack; until it has them it borrows them with its voice. They follow its states `calm` and `wary` and `mind.hunt`, so nothing has to be called. The rest follows from how sure of him the nearest one is (`Snd.peril`): the blood in his ears (`blood`), and his breath, which he holds while one of them listens close by. He puts his feet down as `creep…`, one for each ground beside `step…` and `scuff…`. Everything carries further (`Snd.ears`), small things stir more often, and wild jellyfish hum once they have opened. `tests/suspects.js`.

**His breath** follows the one that is drawn. `HeroMotion` calls `Snd.breath` at the beginning of every breath he takes, with how spent and how hurt he is, and `src/audio/breath.js` decides whether it is heard. He has one throat: what he does with it otherwise (`MOUTH` there: a shout, a drink) cuts the breath short. When he means to strike, roll or throw and has no strength left for it, he is heard to fail (`strain`, `Player.falters`), at most once a second. `tests/breath.js`.

**What he answers.** He does not speak, so an answer in a conversation is something he does, and the words on its button say what: `ANSWERS` in `src/audio/people.js` goes from the words to the sound ("Knock" knocks, "Ring twice for no" rings twice). An answer that fits none of them only ticks. So if a new answer is a gesture, or the words of an old one change, look there; `tests/people.js` presses every button of every conversation and prints what is heard. Somebody who works while he talks has a sound `NAMEDoes` with many takes, as `wickDoes` has: now and then one of them is heard as he begins a line. What can be read is touched first and sounds like what it is written on (`READS`, by the kind that is given to `UI.read`).

**Menus** make their small sounds through `UI.tick(what)`: nothing for choosing, `1` for merely passing over something, and `back`, `on`, `off`, `open`, `shut`, `fold`, `no`, `held`, `free`. Two come by themselves while he plays: `note` when a notice comes up (`UI.note`) and `saved` with the word that says so. A slider says `UI.tick('notch', x)` with x from 0 to 1, and its notch rises with it. A new screen in `Layer` gets most of them by itself. The sounds are in `recipes/menus.mjs`.

**A death worth hearing:** `src/foes/passing.js` plays each keeper's, next to what is seen. Pass `keep: true` so that a crowded moment cannot cut it short.

**A floor:** `Rooms.add(id, { mat: 'wood', … })`. The names are in `TREAD` in `src/audio/score.js`. It decides how steps sound, and what a weapon's tip and a heavy fall find there (`FLOOR_IS` in `strikes.js`): only a hard floor gives sparks, rubble and cracks.

**The air of a room:** `Rooms.add(id, { air: 'cabin', … })`, or a word in the list `AIR_OF` in `score.js`. It decides three things, which `HALLS` there spells out for each kind of air: how the room answers a blow or a step, how much of the sea outside is let in, and what hangs in it, a quiet loop that is heard left and right of him. A room that says nothing is like most of its place (`air` in `PLACES`). The road to a room is not in it: a way may have an air of its own, or it has that of the place. The hand-made shore has no rooms, so its airs and sounds are laid along it by hand in `SHORE`.

**What happens in a room:** besides its loop a kind of air has small things of its own, now and then and never twice in the same place: a plank overhead, claws, a pipe that speaks by itself. `HAPPENS` in `score.js` lists them for each kind of air, with the seconds between, the height, and whether they move (`go`) or are startled by somebody who runs (`shy`). They keep still during a fight and for some seconds after it.

**What happens far off:** a line in the `events` of the place (`PLACES` in `score.js`): the sound, how seldom, how far away and how high above his feet. With `go: 3` it passes him at three metres a second, nearest halfway, so it crosses from one ear to the other; write such a sound so that it swells and sinks a little by itself. With `back: [2, 5]` another take of it answers from the other side after so many seconds. Behind walls it is fainter and duller.

**What stands on the horizon** (docs/SKYLINE.md) is heard from where it stands, so the road can be followed by ear (`src/audio/horizon.js`). Its line in `events` has `at` instead of a distance: so many degrees to the right of the landmark, the same number as in `tools/baker/models/sky_*.mjs`, or several to choose from. `end: true` is for the landmark itself: it is louder the further along his road he is, and silent before the real one. `first: 10` lets it speak ten seconds after he has come. With `round: [56, 84, …]` one after another is heard, on five notes that belong together: these are the bells that hold up the sea. The lamp of the two lights sings on its line whenever it crosses and nobody fights, about every fourth time. Recipes: `tools/sound/recipes/horizon.mjs`, where `vast` puts a sound a mile away. A place whose road leads somewhere should have a sound with `first` and `end`. If something is moved in a sky, its number here moves with it; `tests/horizon.js` looks after the bells.

**What lies on the ground:** a region's `coat` (docs/GROUND.md) crunches under a step, a roll and a fall wherever it is seen to lie: `Snd.lies` works out the same noise that the shader paints by. A new coat called `gravel` needs a sound called `underGravel` in the pack of its region.

**What grows on the ground** (docs/UNDERGROWTH.md) is heard by the names of its kinds. A kind called `reeds` may have up to four sounds, kept in the pack of its region: `thruReeds` when a leg or a falling body goes through it, `treadReeds` when a foot comes down in the midst of it, `shyReeds` when it closes before him, `wakeReeds` when it lights up. The region has two more: `REGIONGrows` for new ground on which everything comes up, and the loop `REGIONMeadow` for where it stands thick. Only what is drawn is heard, so a phone, which draws less, hears less. All of this is in `src/audio/meadow.js`, the sounds in `recipes/growth.mjs`; `tests/meadow.js` walks through every kind.

**New ground is heard as it sets** (docs/REVEAL.md, `src/audio/rising.js`). Nothing is played when a room is added; everything follows the ring of light, frame by frame, so it is heard when it is seen. The ring itself is `REGIONRing`. The greatest things in the room gather themselves out of the grains and close with `setsStone`, `setsWood` and so on, one for each matter of `MADE`, and the greatest of all also with `become` (`becomeBig` for a vista, a refuge or a lair). As the gold runs over them they give notes, `REGIONNote` at different speeds: always out of the same pentatonic scale, the greatest thing lowest, the last one resting on the ground note, so where things stand gives every room its own short tune. `wickCatch` is a flame that the light has reached, `groundBack` ground that is only fetched again. A phone hears fewer of each, and over a fight there is only the ring. A new region needs a `Ring` of about five seconds and a `Note` in its pack, the note written on the ground note of its music. `tests/rising.js` holds every sound against the ring.

**Fish** need nothing (docs/FISH.md): a school near him flutters and goes round him when it circles his lamp, slaps when it bolts, and what has `wings` is heard once for every beat that is drawn. The size of the kind decides the pitch. All of this is in `src/audio/wild.js`.

**A warning:** a creature's sound whose name says that a blow is coming (`WARN` in `score.js`: `Atk`, `Wind`, `Heavy`, `Swing`, `Bite` …) comes a little to the front when it is near, and the middle of the music and the echo of the last blow step back for as long as it lasts. Give a new attack a sound with such a name, or add its name there, or it will be buried in a fight.

**Weight:** `src/audio/layers.js` lists thin sounds laid over the great ones, a different few each time. Add a line there to make a new blow wetter, harder or heavier.

**Memory:** a decoded second is far larger than its file. Long sounds of places and of rare moments stay folded until they are first wanted and are let go of after half a minute (`LONG` and `SELDOM` in `src/audio/score.js`), so the first one comes a moment late. A phone also opens a creature's packs only when it is within 55 m, and frees them a minute after it was last near (`attend`). On a phone `ASIDE` is folded too: what only one region or another needs, what breaks, drips, burns and is carried, breath and scuffs. That halves what a phone holds all the time, to about 30 MB, and of what is folded a phone has every take. What answers a thumb, or warns of a blow, must never be folded.

**What a phone's own speaker plays:** next to nothing below 400 Hz, so a slam made of lows is no louder there than a footstep. A name in `SMALL` (`score.js`) gets overtones of its lows when a phone unfolds it, once, and is one sound as before. `node tools/sound/small.mjs` lists what loses more than 9 dB on such a speaker and how strong the overtones should be; `node tools/sound/small.mjs eelSlam` says it of one. Look there after making anything deep. Music is not helped that way: give every piece a voice between 300 and 2000 Hz.

**What it costs a phone:** the echo most of all, then every filter, and a filter or a side (panner) that is being turned far more than one that stands still. So a phone mixes 32,000 times a second (in Chromium), works the echo out for one ear and spreads it over both, and gives none to what is fainter than −40 or goes on and on. When you add to `src/audio/audio.js`: a filter for a whole group stands beside its way until it is wanted (`aside`, `pass`), and one that follows something gets `Snd.coarse(filter, side)`.

**What it may take from a picture:** nothing that can be heard. Opening a take, finding its loudest moment, the overtones and the echoes of a place are worked out in the threads of `src/audio/opus.js`; what comes back is copied a little in every picture (`Snd.pours`). The echoes of all rooms of a region are made while it is dark (`Snd.echoes`), for a browser needs up to 22 ms to take one in. The nodes a sound goes through are used again (`Snd.chain`), so never keep `q.g` of a sound that has ended. `node tests/sound_cost.mjs` measures a fight: ms of a picture, nodes made, and (`--heard`, `--against`) whether two hundred sounds still mix as they did, sample by sample.

A name that does not exist is silent for the player and a warning in the console of `dev.html`.

## Listening without ears

`tools/ear.js` runs the real sound engine in node on a device that only counts, and writes down what a player would hear and how loud. It is there in every script for `tools/dry.mjs`:

```js
const E = await ear();          // ear({ lean: true }) is a phone
await E.go(30);                 // half a minute of the game, with its sound, in about three seconds
E.log.filter(r => r.name === 'stepStone' && r.far > 20)   // { n, name, t, end, lv, p, d, far, mode, music, drum }
E.lost                          // names that were asked for and do not exist
```

What it plays is empty, so the listener takes a swish to be loudest after a third of it, and everything else at its beginning. To see when something is really at its loudest, work that out from the takes and hand it over as `E.tops = { houndAtk1: 0.12, … }`; then it is heard at `r.t + (E.tops[r.n] - r.off) / r.rate`.

`tests/timing.js` uses it: every creature performs every blow, and swing and cry have to be loudest when it lands; blows that are broken off, and feints, fall silent; bodies thud when they meet the floor. Run it after touching `kit_creature.js`, a creature's `voice()` or how something falls.

`tests/silence.js` uses it: nothing sounds on for the dead, no drum is struck for nobody, what was cut off lies still, and one room answers at a time. Run it after touching the engine, a creature's `voice()`, or how things fall.

`tests/wild.js` uses it too: what goes by crosses over, nothing small stirs in a fight, every kind of air has something that happens in it, and the ground and the fish sound as they are drawn.

`tests/wear.js` uses it: every creature is heard as it moves, by what it wears, loudest when it moves most, and never once it is dead and still.

`tests/suspects.js` uses it: every creature that can be sneaked past wonders, searches and gives up, in that order and one after the other, and with the lantern covered he creeps, holds his breath and hears his blood, but never by lantern light.

`tests/horizon.js` uses it: what stands on the horizon is heard from its side, whichever way he looks, the landmark is plainer at the end of the road than at its beginning, and the lamp goes from one side to the other.

## Making a new sound

Add a recipe under the pack it belongs to: `core` is always loaded, `moments` too, `foe_NAME` comes with the creature, `in_NAME` with creatures that have that inside, `amb_REGION` with the place.

```js
eelBite: { n: 3, lufs: -13, make: r => mix(0.5, [thump(0.3, 180, 80, 0.12), 0, 1], [burst(0.1, r, 3000, 0.7, 0.04), 0, 0.8]) },
```

`n` is the number of takes, `from` the first number if older takes exist, `anew: true` if they replace the ones that 0.7 had of that name, `lufs` how loud it is beside the others (a footstep is −27, a blow −12, a parry −8), and `loop` the seconds after which it closes on itself. A loop has one take: of several, `Snd.at` would play one now and then. A phone leaves out every third take that is laid over an older pack (`3`, `6`, `9` in `more_core` and `more_foe_…`), so what matters most belongs in the others. `r` is random but the same every time. The building blocks are in `tools/sound/dsp.mjs`: struck bodies, water, air, friction, fire and throats. For somebody who has vocal cords use `cords(seconds, r, { f0, env, form, size, sharp, growl, wild, breath, vib })`: beats of the cords through a mouth, where `growl` makes every other beat late and weak and `sharp` how hard they close. Give `f0` and `form` as curves, because a voice that stands still is a horn. `foundry.mjs` has a woman's and that of somebody made of dough.

**More of an old sound.** Those from before these tools (the first creatures, his armour and breath, the lantern) were made by another kit, and what is made with `dsp.mjs` does not sound like their kin. `tools/sound/kit.mjs` is that kit in JavaScript, function by function and checked against it. `recipes/voices.mjs` gives ten creatures more to say with it, and `recipes/again.mjs` the hero and small things. The throat of each creature is a short function at the top of `voices.mjs`. For another cry change its length, its vowels, how it bends and how it is strained; one that differs in pitch alone is heard as the same take again.

**A take is another way of doing it**, not the same with other numbers. A foot comes down heel first, or flat, or drags, or turns on something loose; a blade comes free at once, or is caught halfway. `make: (r, i)` is told which take it is, so a recipe can go through a list of such ways, as `recipes/feet.mjs` does. How far the takes are apart says

```sh
node tools/sound/alike.mjs eelBite    # each take, and the one most like it. Under 4 dB it is the same sound twice, from 7 on something else happened
```

**Footsteps** are all in `recipes/feet.mjs`: ten kinds of ground for him, and what a hound, a widow or an oar puts down for them. A new ground or foot says what a blow of it sounds like (`hit`), how it drags, what lies loose under it, what it does when it is turned on, and how it comes to rest; the six ways of stepping are the same for all. For him it needs `scuff…` as well as `step…`: a foot that is only set beside the other, when he stops, turns on the spot or goes round a foe at arm's length, shifts and does not stamp (`SHIFTS`, `Snd.step(p, { soft: true })`). `blend(seconds, [sound, when, dB]…)` in `dsp.mjs` puts parts together that are first made equally loud, so the numbers can be read as a mix.

**A weapon in the air** is in `recipes/swings.mjs`. A line for each (`HERO`, `PAW`, `OAR` …) says how low and how sharp it tears the air, what sings in it and what hangs from it and rattles; `WAYS` are ten ways of swinging it: round, over the head, from the wrist, stopped short, close by an ear, dragged into it, broad side on, with the rim, there and back, let run out behind. A new weapon is a line there and three or more of the ways.

```sh
node tools/sound/bake.mjs eelBite     # to build/listen/*.wav, to hear it
node tools/sound/bake.mjs             # all of them, into assets/sound (needs ffmpeg). Only what has changed is made anew
python3 tools/prepare.py
node tests/sounds.mjs                 # nothing the game asks for is missing
```

**How a kind of room answers** is worked out from its walls. `halls` in `tools/sound/recipes/airs.mjs` says how wide, long and high it is, what the walls, floor and roof are made of, and how slowly the lows and highs die; `tools/sound/halls.mjs` follows the first echoes one by one and blurs the rest. How loud it is beside what is said in it stands in `HALLS`: about −12 dB for a closed room, −14 for open water, −22 among leaves, which give almost nothing back. More than that and a fight turns to mud.

**What hangs in it** is a loop of ten seconds in the same file, called `REGIONAirKIND`. Nothing in it may stand out, or it will be recognised every ten seconds: a drop or a knock belongs to a thing in the room (`src/gen/heard.js`). Every part of it is first made equally loud, so the numbers are dB beside each other. What sings in it sings in the key of the music there: d in the Shoal and the Long Kelp, e in the Parish and the Vents.

When two branches both add sounds, merge the recipes, then bake again rather than merging `assets/sound`.

## Writing music

Which music plays where is in `src/audio/score.js`. A region has a `bed`, a `lean` for unease, phrases (`says`) and a fight; a keeper has one or more forms. Each piece is a stereo file called a cell, and its last notes ring on over the start of the next.

A recipe file that exports `cells` makes them. `tools/sound/recipes/kelp_music.mjs` is the example: parts are written as notes and lengths in beats (`d4:2`, chords `d3+a3+f4:1`, rests `-:3`, bars marked with `|`), each played by an instrument from `tools/sound/music.mjs`: `pluck`, `bow`, `reed`, `sing`, `glass`, `bell`, `horn`, `anvil` or `drum`. The baker stops if a part does not add up to the `beats` of its cell. Fight cells must have the same tempo and bar as their entry in `score.js`, because the drums are struck live from the kit named there.

`lufs` is the loudest three seconds with both channels added: about −34 for a bed, −24.5 for a phrase, −18.5 for a fight and −16 for a keeper at their worst.

The Long Kelp, the Vents and their keepers have music written this way. The Ossuary, the Unsounded and their keepers are named in the score but have none, and are silent if reached.
