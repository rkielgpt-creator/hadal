# How fast, how cool

The owner plays on an iPhone. Safari does not say what its graphics card is doing, and nobody here has the phone, so there are two kinds of numbers: what the phone itself says when it runs the test below, and what can be counted on any machine (triangles, draws, texture reads, bytes, milliseconds of script).

## The phone's own test

Open the game with `?probe` at the end of the address, or tap Settings, Picture, **Test this phone**. It runs by itself for under a minute and ends with a text and a **Copy** button. It plays a descent of its own that is written nowhere. Code: `src/sys/probe.js`. To try it here: `far "python3 tools/manifest.py; node tools/probe.mjs --px 40000"`, and in WebKit `far -t 14 "python3 tools/manifest.py; . tools/webkit.sh; node tools/probe.mjs --webkit --px 20000 --short"` (a software card: the test is tested, its numbers mean nothing).

How it measures: it notes down every WebGL call that two pictures make, then plays that list many times on end and waits for the card to finish, so the screen's 60 a second do not hide the true cost. Then it plays the list again with one part left out: what is missing from the clock is what that part costs. All times are milliseconds a picture.

| Line | What it says |
|---|---|
| `start` | how long until the programs were built, the files unpacked, the title drawn |
| `programs warmed`, `first use` | a driver builds a program to order when it is first drawn with. How long that took behind the loading page (core/warm.js), and how much of it was left for later: that part is stutter |
| `script … + drawing …, then waited` | in play, one picture after another: the game's own script, the script that sends the picture, and the wait for the card afterwards; the worst single picture in brackets |
| `picture` | the whole picture at full speed, at first and at last (more at last: the phone is slowing itself down from heat); at half the pixels; with every pixel left out but all shapes drawn; with one triangle for every draw (what asking alone costs) |
| `without` | what each pass costs: mirror (the picture in the water), shadow (moving things), haze (light in the water), glow, history (adding up of pictures), sprites, grade (colour and sharpening), ripple |
| `in the main view` | what each kind of thing costs there. Below zero: it hides more than it costs |
| `of its shader` | what each part of the main shader costs: shade (shadow maps), caustic, relief (the surface pictures), lamps (local lights), fill (light from all round), flat (everything but the shapes) |
| `SWIM` | eight seconds at the screen's own pace while running through the Kelp: gaps between pictures, and for the worst of them what script did just before |
| `memory` | what was put on the card, and the large pieces script holds |

## The fight bench

The owner runs no tests for us, so fights are held against each other here. One staged fight, the same every time: the hero stands, five creatures of the region come at him (`Probe.FIGHTS`), the hands of `Probe.hands` strike by the game's clock (a blow every 34 sixtieths, every fourth heavy, now and then a roll), and in every bout one of the common ones is made to fall and another comes in his place, so that wounds, pieces, blood, a death and an arrival are in every bout. Fifteen bouts: everything on (three times: at first, in the middle, at last), and one part of the game left out in each of the others. Code: `src/sys/probe_bench.js` in the page, `tests/fight_bench.mjs` to open it.

```
node tests/fight_bench.mjs --far --json shots/before.json            all five regions, a remote machine each, about two and a half minutes (Chrome)
node tests/fight_bench.mjs --far --webkit --json shots/before.wk.json  the same in WebKit: the phone's script engine, and its collections
node tests/fight_bench.mjs --compare shots/before.json shots/after.json
far -t 8 "python3 tools/manifest.py; node tests/fight_bench.mjs kelp --parts blood,pieces --full"     one region, two parts, the whole page
node tests/fight_bench.mjs --show shots/before.json                   the short of a run again
```

The whole page of every run is kept in `shots/fight_bench/<region>-<browser>.txt`. Regions: `shoal open kelp parish vents` (open: the Shoal beyond its first level).

| It says | What it is |
|---|---|
| `script` | ms of script a picture without its longest twentieth (what bouts are held against each other by: one stall would outweigh any part), then with it, the 99th of a hundred and the longest. Here the card is left out (`&dumb=1`: nothing reaches it but what makes things or answers), so this is the game's own script and the script that sends the picture, not the driver |
| `SCRIPT BY PART` | the same split by `Perf.mark`: average / 99th / most. A part is charged with its own time only; all parts add up to the picture |
| `calls`, `asks` | WebGL calls that reach the card (counted behind the guards of `core/many.js`), and those of them that wait for an answer. `ASKS` names them |
| `KB sent`, `KB touched` | bytes handed over with the calls, and the whole size of every buffer a part of which was written: what Metal may copy |
| `passes`, `MB moved`, `M points` | targets drawn into, what a tile renderer loads before and stores after them, and the points of those targets (a stand-in for points shaded: nothing here says how often each is) |
| `page` | changes of the DOM a picture |
| `garbage`, collections | Chrome: KB made a picture, and how often the heap fell. WebKit: every collection with its length, from the browser itself, by bout |
| `FIRST DRAWS` | ways to draw (program, targets, layout, blending: a row of `core/warm_list.js`) that were drawn for the first time in the fight: each is a stall on a phone. Those that only a part left out brings about are named apart |
| `PICTURES OVER 25 ms` | each with what it was: a first draw, a call that held it up by name (asks, room made on the card, a program built: every such call over 3 ms is noted), an upload over a megabyte, a decode, a collection (Chrome: the heap fell), and its dearest parts |
| `WHAT EACH PART COSTS` | every bout with a part left out against everything on as that stood before and after it. The counts are firm; the script's difference is only worth what the last line says two equal bouts differ by |

Left out in turn: wounds, pieces and blood together (`Wounds.setLevel('none')`), blood, pieces, shadows, mirror, cloth, sound, the page above the picture, minds, history, two foes of five, half the points. `&parts=` takes these keys and any name of `Perf.off`; a seat that makes a new switch gives it a bout by adding a line to `Probe.BOUTS`.

**From a link alone** (Safari on a Mac, a simulator, any phone on its own machine): `…/index.html?bench=fight&region=kelp&seed=351&report=http://127.0.0.1:8080/report/kelp`. It runs by itself at the screen's own pace and with the card, shows its page with a Copy button and posts it as `{ text, data }`, only ever to its own origin or to 127.0.0.1. `node tests/fight_bench.mjs --serve 8080` serves the folder, prints the links and prints what comes back. With a real card it adds: pictures a second, late turns and uneven gaps; how long the page was held after the picture's script was done (Safari waits there until the picture two before is through the card, so on a phone this is the card's own word); the same fight with every picture waited for (script and card on end, against one turn of the screen); the card alone (one picture of the fight as a list of calls, played flat out, whole and with each pass, each kind of thing and the programs of wounds, pieces and blood left out); and heat (the same sum and the same drawing at first, in the middle and at last: slower means the device is holding itself back). `&step=1&dumb=1` turns all that off for a machine without a card. `--real` does the same from the test, which is only good for trying the test.

**A long fight** (`--long 180`, or `&long=180` in the link): one fight of three minutes with everything on instead of the bouts, a row for every five seconds, printed by twenties, and what lies about counted beside it (pieces, tissue, drops, pours, marks on the floor, pools, marks on walls, fires, the dead, wounds). Before it the hero swings at nothing for twenty seconds; after it the creatures are taken away and he swings amid what they left; then the ground is wiped and he swings once more. So it says three things: whether a fight grows dearer as its carnage gathers (the first minute against the last), what the carnage that lies there costs by itself (alone with it against alone on wiped ground), and whether anything else has gathered meanwhile (wiped against before).

**One of the five a great one**: `--great abbess` puts a keeper in the place of the strong one of the region.

**What the card refuses fails the run**: any WebGL error on the console, and (with a card) `gl.getError` asked after every bout.

**On a Mac**: `far -m mac -t 75 "python3 tools/manifest.py; node tests/fight_bench.mjs --mac"` hands the link of every region to Safari itself (through its driver if it will not read it), then to an iPhone in the simulator, waits for each page and prints it; `--macchrome` does the same with Chrome on that machine, which is what Safari's numbers are to be held against. With a card the page ends with what things cost there one by one: a call (all calls of a picture with one triangle each into one point), a KB sent (the same without what carries bytes), an ask with nothing before it, a pass over a target of the drawn size (loaded and stored, or cleared first and thrown away after), a first draw.

### Parts (`src/sys/perf.js`)

`Perf` is the first script of all. `if (Perf.off.blood) return;` leaves a part out (only tests set these; `?off=blood,cloth` in the address does it for a whole session). `Perf.mark('minds'); … Perf.end();` times a part: marks may lie inside one another, and nothing is measured while nobody listens (`?perf` listens always; then `Perf.take()` gives `[[part, ms a picture, longest], …]`). Every listener of the Bus's `frame` is timed under the name of its object without a mark. The names of all switches, with what is then missing, are the table at the head of the file.

## What a picture costs

Counted by `tests/budget.mjs` at an iPhone's size (852 by 393 points at three pixels each): drawn at 1068 by 493, added up to 1356 by 627. Ten seconds of running, then ten of fighting five creatures. Triangles are of all passes, bytes are what a tile renderer stores and loads for the targets of one picture. None of this was measured on a phone.

**What the work on 0.9.1 did.** Both columns are the old land, before open country, counted the same way. The place of a fight shifts a little from run to run: the Foundry's main view came to between 151,000 and 281,000 triangles, so read these as sizes and not as digits.

| | Shoal | Kelp | Parish | Foundry |
|---|---|---|---|---|
| Walk, triangles (thousands) | 630 → 166 | 233 → 146 | 528 → 213 | 266 → 121 |
| Walk, passes | 33 → 15 | 23 → 14 | 26 → 14 | 23 → 14 |
| Walk, WebGL calls | 1337 → 621 | 924 → 484 | 1321 → 657 | 997 → 484 |
| Fight, triangles (thousands) | 751 → 224 | 517 → 361 | 524 → 160 | 740 → 182 |
| Fight, passes | 68 → 16 | 45 → 16 | 41 → 16 | 38 → 16 |
| Fight, MB moved | 326 → 53 | 305 → 53 | 208 → 52 | 193 → 53 |

**Now, in open country.** Another world, so nothing here can be held against the table above. From lowest to highest of five runs.

| | Shoal | Kelp | Parish | Foundry |
|---|---|---|---|---|
| Walk, main view, triangles (thousands) | 133 to 151 | 133 | 139 | 103 to 107 |
| Fight, main view | 165 to 188 | 119 to 146 | 121 to 159 | 129 to 153 |
| Walk, longest picture of script (ms on the usual machine, three runs) | 23 to 29 | 14 to 20 | 9 to 17 | 13 to 16 |

Script on the remote machine: median 2 to 5 ms walking, 3.6 to 7 fighting, 99 of 100 under 25. The machines differ by a factor of two, which is most of that spread.

**Not reached.** The aim was 150,000 triangles in the main view: walks are at it, fights in the Shoal are a quarter over. The aim for script was 3 ms in the middle and 8 at worst in a fight: neither holds. New ground was to cost no picture more than 25 ms: eleven of twelve walks kept to it, one in the Shoal came to 29. (The Foundry had one of 33 to 62 in every run while the next piece of open country was decided all at once; it is now planned a little at a time.)

Where one picture of a fight in the Shoal goes:

| Pass | Pixels (thousands) | MB moved | What it is |
|---|---|---|---|
| main view | 527 | 6.3 | 190,000 triangles in 70 draws; 10 to 17 texture reads on a wall, up to 26 on the ground, counted in the source |
| shade of moving things | up to 1049 | 2.1 | 24,000 triangles: on a phone the bodies made for far away throw it |
| mirror, every second picture | 27 | 0.2 | 20,000 triangles in 20 draws |
| contact shade | 131 | 0.1 | |
| light in the water, and its blur | 106 | 1.0 | fourteen steps along every ray |
| shade and light laid on | 527 | 4.2 | |
| adding up into the larger picture | 850 | 13.6 | fifteen reads a pixel, two pictures written; sprites, liquid and haze follow in the same pass |
| glow | 106 | 0.4 | three steps |
| colour | 850 | 3.4 | |
| sharpening, onto the screen | 850 | 3.4 | |
| liquid in the air | 200 | 3.2 | all kinds in one pass |
| marks on the floor | 780 | 12 | a round of four pictures: run and stamp, dry, look, make small (the last, 1.4 MB, is worked out and not counted) |

### What keeps it so

- `far -t 14 "python3 tools/manifest.py; node tests/budget.mjs"` fails when a mean or a worst picture goes over `tests/budget.json`. `--report` only prints, `--who` names the models, source lines and passes behind every number, `--spikes` takes the longest pictures of script apart. The limits stand above what five runs in open country came to, by some 15 parts in a hundred, for two runs of the same land differ by nearly as much. They hold what there is; they are not the aim. The longest picture of a walk is held too: one that is long once is the machine, one that is long every time is the game, so a walk that had one is gone again, twice at most, and the best counts. Reckoned over machines that differ by a factor of two this will miss a spike of 30 ms now and then; one of 60 ms, planted to try it, was found in both walks. Raise one only with a reason, and write it here. It was tried on a copy broken on purpose (whole bodies throwing the shadow, a question to the card in every picture, a lost line, a program built late) and named all four.
- **Programs are finished behind the title.** Three things are held, and only the last hangs on what a run happens to meet: every program in the source has a line in `src/core/warm_list.js`; every program in that list is there when the title is, for one that is built in its own first `draw` is passed over by the warm-up (the first use of such a one asks the card some seventy questions in one picture); and no way to draw turns up that the list does not know. After a change to programs, targets or vertex layouts run the test once with `--warm`: it lets every creature of the Bestiary come on, sets off what is rare, and writes the list. It writes nothing when a picture broke off half way, for such a run leaves states behind that the game never draws in.
- **Models.** Every model has versions for the distance (`tools/baker/thin.mjs`, kept in `assets/thin.*`); `tools/prepare.py` names those that have none. A version comes in where it strays less than two thirds of a pixel, or as far out as its `lod` says. The main view holds itself near 145,000 triangles by letting versions come in up to twice as early (`R.spare`); a thicket goes a little further.
- **Land that becomes** (`Front`, `src/core/ridge.js`): only what the front is passing just now goes through the programs that can throw pixels away (the names with C); what lies behind it is drawn like all other land, prop by prop, square by square, and hides what is behind. Before, a walk in open country drew nearly all of its land by the dear ones. `Perf.off.split`.
- **Eyes on the foe** (`Batches.watch`, `R.foeEye` 0 to 1): with a foe awake near him or locked, land beyond 35 m goes one step coarser and its specks are left out, plants keep to two thirds of their triangles, swarms to what is near. `Perf.off.eyes`.
- **Plants** go out in two lots, solid ones first (`under`) and feathers and grain after all of the land (`underC`).
- **Ground** is drawn in squares of ten metres with three levels each (`src/gen/patches.js`), and what stands behind land is left out (`src/core/ridge.js`).
- **Passes.** A phone's card loads and stores the whole of a target for each pass, however small the thing drawn. Draw everything for one target together, clear or invalidate before the first draw, and invalidate what nobody reads afterwards.
- **Nothing that throws pixels away in the plain programs.** `discard` stops the card from skipping what is hidden. Whatever needs it (a tile that becomes, what stands in the eye's way, wounds) has a program of its own.
- **Calls cross to another process.** Shared values live in one block (`src/core/shared.js`), small uniforms go out as one array per draw (`Program.flush`), layouts are made when they are first drawn with. A call that asks for an answer (`get…`, `readPixels` into memory) stands still until the card has caught up: none in a steady picture.
- **The picture stays, and the governor is the last resort (`src/sys/governor.js`).** Nothing is given up without cause, and what nobody can tell goes first: the mirror for every third picture and far things a little coarser, then a tenth and a fifth of the drawn points (0.9, 0.82: at 0.82 a walk filmed on a phone's screen on its side keeps 97% of its fine detail). The rate goes last, an even 40 or 30 with all the points back, and only when more than one picture in sixteen still comes late for three seconds; before that, and only then, a card is woken (it may only be asleep). *Settings, Hold* turns that order round. **In a fight** (`fight`, `mood`: from the moment a foe is awake within 13 m until four seconds after the last) the points give way further: in one step to 0.72 (`KEEN`: the same fight filmed at each size, `tests/kit/keen.js` and `tools/keen.py`, keeps 98% of its fine detail there as `R.scale` draws it, and nobody can tell), below that to 0.62 and 0.55 only while the card is still behind (97% and 96%; with targets made smaller, as it was before `R.scale`, 0.55 kept 90% and showed steps along a bright blade). `far -t 13 "node tools/play.mjs tests/kit/keen.js --where fight:0.72 --size 852x393 --tier 1 --px 850000 --dpr 2 --single --out shots/keen/fight_0.72"` for each size (and `1`, `1:b`), then `python3 tools/keen.py shots/keen/fight 1 1:b 0.82 0.72 0.62 0.55`: fine detail 1.003, 0.987, 0.980, 0.970, 0.963 of the whole picture. Nothing is tried in a fight: no card woken, no screen listened to (`App.doubt`), nothing given back. What the last fights had to give is given up beforehand, when foes notice him (`ahead`, kept in `hadal.fight`), and when it is over all he had before is back at once. Steps use `R.scale`, so none of them makes anything anew. What is known: by the card's own clock where the browser has one; in Safari a fence after the last call, which says how long a picture waited behind the ones before it and not what it cost (WebKit holds the page until the picture two before is through the card), so there the size of a step comes from how many pictures came through, and a card counts as behind when a picture was not through although two more had been begun. Late because of script, garbage, loading, menus or a hidden page changes nothing. What was given up at rest comes back after eight quiet seconds; a try that fails is over within a second and the next waits three times as long. A strong card (it draws the title in under 7 ms, or a fight on Rich in under 9) keeps Rich as it is. **What the card could do is weighed** (`known`, `weighed`): play does not show it, for a phone's card runs as fast as it must and fills the time it is given. Two moments do: a page that is open over the sea (`resting`: four pictures on end and a wait for the last point, turn after turn until they come no faster, as behind the loading page), and a moment in which he stands, the eye stands and nothing is about (`weighs`: two pictures for every turn for about a second; the card falls behind, its clock comes up, and how many pictures come through says what one costs). What is known decides without trying: no more than two thirds of a turn in the steady state (`ROOM`, `fit`), at rest down to 0.82 and in a fight down to 0.72, beforehand (a fight counts as one and a half walks, a great foe a fifth more, `F`); what fits comes back at once and what does not is not tried. That third is what keeps a phone cool and a picture from waiting behind another. A weighing that proves wrong twice is not believed again (`blind`); one that script alone held up says nothing. Where all turns come alike and long at rest it may be the screen that has become slower (Low Power Mode, warmth): that is asked first (`App.unsure`, `doubt`: a blink of nine turns, rather while he stands, never in a fight), and until it has been nothing is given up for it. `Perf.off.weigh`, `Perf.off.governor`. All of it is proven on a made-up phone (`tests/kit/phone.mjs`, `node tests/phone.mjs`): a family of cards and pipelines, fights, a great foe, Low Power Mode, heat with and without a warning.
- **The size of the drawn picture changes at no cost (`R.scale(k)`, `Part` in `src/core/render.js`).** What the scene is drawn into (`main`, its depth, `lit_`, `occ`) is made once, for `R.scaleMul`. `R.scale(k)`, k the share of those points from 0.25 to 1 (`R.scaleK`), only moves the edge of the part that is drawn into, from the next picture on: a viewport, and one block of 64 bytes that tells every reader the factor and where the part ends. Nothing is made, freed or asked, the canvas and what is shown stay. Reads of `uZ` (the scene's depth) and of `uSc`, `uScn` (the scene behind something clear) are rewritten when a shader is built (`Part.glsl`), so a shader still asks with a place in the picture; a new sampler of `main.d` must be called `uZ` (`node tools/twins.mjs shoal:6 --with tools/tests/part.js` names one that is not). The history weighs every drawn point by how near it lies (`FS_TSR`), so a smaller picture after a larger one is softer and nothing jumps (`tools/tests/part_jump.js`). A tile renderer still clears and stores the unused rest of those targets, so `tests/budget.mjs` counts them whole; `R.scaleMul` (which makes them again) is for outside a fight. `Perf.off.scale` keeps the whole picture.
- **Which level a device begins with (`App.detect`, `Governor.short`, `roomy`).** Computers with six cores or more begin on High, phones and tablets on Medium, a handful of small cards by name on Low. An Apple phone or tablet (iOS 17 and later) is never sent below Medium. A slow title or start says nothing about a card and decides nothing. Any other phone begins with Low only after its card was too slow in play with everything already given up, by its own time, in three different minutes; that counts from the next start on, for one start, and is then asked again (for two, four, eight starts if the answer is the same). A card on Low with room to spare gets Medium at the next start; a tablet that needs under 2.6 ms for the title begins again with High. Notes hold for a week and for one version. A screen never turns fewer than thirty times a second: pictures that all come later than that are a slow card, not a slow screen.
- **Low is the same picture, smaller:** the same light, colours, glow and history as Medium, from 0.3 of a million points drawn and 0.62 shown, with coarser ground, shorter haze and smaller shadow maps.
- *Show frame rate* also says the level and why it is that one, script and card in ms, what last changed and why, and what the next start will begin with. The title runs at 30, menus at 14, a hidden page not at all.

## What it holds in memory

`far -t 14 "python3 tools/manifest.py; node tests/memory.mjs"` counts it in Chrome at an iPhone's size with the phone's settings: the regions are visited one after the other as in a descent, with half a minute of play in each. "At rest" is after that, as if he had stood about for forty seconds; "at its peak" is the most that was held at once on the way there. It fails above the limits in `tests/budget.json`.

| MB, before → now | Shoal | Kelp | Parish | Foundry |
|---|---|---|---|---|
| Pictures on the card | 185 → 111 | 204 → 117 | 170 → 108 | 170 → 108 |
| Shapes on the card | 14 | 15 | 13 | 12 |
| Sound, unfolded | 88 → 51 | 65 → 44 | 76 → 43 | 92 → 44 |
| Script, with all its raw bytes (17 of them sounds still folded) | 83 | 86 | 88 | 87 |
| **All, at rest** | 370 → 259 | 371 → 262 | 342 → 252 | 358 → 251 |
| **All, at its peak** | 392 → 307 | 436 → 323 | 390 → 305 | 415 → 317 |

What was done, on the levels of phones:
- **Pictures as the card holds them (ASTC, 4 × 4).** `tools/astc.py` presses the painted skins (`assets/skins/`), a quarter of the memory, and a creature that arrives has nothing left to unfold. The card's promise is tried once, behind the loading page (`askASTC`); where it does not hold, or a file is missing or stale, the JPEGs are used as before. After painting a creature anew run the tool again: `tools/build.py` names what is stale and leaves it out.
- **The materials** come pressed as well (`tools/astc.py materials`, eight megabytes). Who has the file already begins with it; on a first visit the card paints them as before and they are changed over once the region stands. After any change to `src/core/textures.js` press them again.
- **The hero's cloth** lets go of its largest level, which only an eye nearer than a metre and a half would read (`HeroArt.thinner`).
- **One take of a sound lies open**, the next by the time it is wanted; the rest stay folded (`Snd.prompt`, `ahead`). Music for a fight is fetched when there is danger, a keeper's when he is near, and a fight holds the phrase that comes next and not all of them.

What is left, by size: the seven targets the picture is drawn into (37), the marks on the floor (17), the sea's shadow, two maps of 8 MB of which one waits, music (10 to 16), the core sounds (10).

To compare a cheaper picture with the one before: `tools/twins.mjs` draws the same moment twice and says how far apart they are.

## The page

In Safari every change of the page over the canvas is style, layout, paint and compositing in the same turn as the picture. So nothing that moves in play is an element. `src/ui/marks.js` draws the bars of life and breath, the foes' bars, the eyes of those that listen, the needle, both sticks and the glow of a pressed button in one draw at the end of the last pass. The elements `#hp`, `#st`, `.gauge`, `.stk` stay as empty boxes that say where these lie. They are asked once, after `Marks.stale = 1`; set it when something moves them.

- Whatever moves or changes every picture goes into `Marks`. Words and buttons stay in the page and are written only when they are other words.
- All of the page lies on one sheet (`#sheet`), one layer for the compositor. No `will-change`, no endless animation and no `backdrop-filter` on anything shown in play: each makes a layer of its own. The inscriptions at a fork are the exception.
- What is `.off` is `visibility:hidden` once it has faded. A new fade names both: `transition:opacity .6s,visibility .6s`.
- A finger's events write numbers down (`Input.bindTouch`) and neither ask the page nor change it.

`node tests/page.mjs` stages a fight with two thumbs and reads Chrome's trace. It fails when the page changes in a steady fight. Shoal, before and after: 3.63 → 0.02 changes a picture, style to commit 1.64 → 0.38 ms, 20 → 4 layers, 5.2 → 3.0 screens of them.
