# Building and publishing Hadal

Use Node 20 or newer and Python 3.10 or newer. The versioned game contains the baked meshes, animations, sound and voice. Recover the editable build inputs from the checked-in release after a fresh clone. The preparation step verifies digests, preserves locally changed assets and bakes any new models. See [Sculpting and baking](BAKER.md).

```sh
python3 tools/prepare.py
python3 tools/manifest.py
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the development game](http://127.0.0.1:8000/dev.html). After adding scripts, regenerate the manifest. Script order comes from `src/order.json`. Change the game in `src/`. The versioned copies in `v/` are immutable.

## Testing a descent

The route planner stores its seed, mandatory stops, actual choices and unfinished previews. Each room and road rebuilds from its recorded geometry and independent streams of random numbers. The approach to an unopened fork is already solid. A road can only enter the part of an older room left free for it. The chart uses those records even after the renderer unloads distant terrain.

- Run `node tests/seaways.mjs 40` to replay pending choices from 0.3 and check the rooms added since. Use `node tests/seaways.mjs --compare` to compare routes against the published generator.
- Run `node tests/planner.mjs 100 3` to compare decisions, restored forks and collision tests with 0.4. Use `node tests/terrain_parity.mjs` to compare terrain buffers on the same saved rooms. Use `node tests/waymarks.mjs` to measure the extra scenery and check that it leaves gameplay intact.
- Run `node tests/atlas.mjs 150 --compare` to trace return routes in complete charts and compare the distance fields and each contour point with 0.4. Use `node tools/dry.mjs tests/course.js --seed 112` to check locked gates, holes, chart controls and save restoration.
- Run `node tests/routes.mjs 1000` for three exploration orders in each region. Run `node tests/seams.mjs` to check road ownership.
- Run `node tools/tests/gen_rules.mjs shoal,parish,kelp 500 20` to check clearance, fixed destinations, slopes, shared heights, choice replay and rebuilding from a save. The final number controls how many seeds per region build every mesh twice.
- Run `node tools/tests/gen_worker.mjs 1` to compare worker and main-thread terrain and placements. Run `node tools/tests/gen_names.mjs` for script conflicts and `node tools/tests/glsl.mjs` with Mesa EGL and GLES to compile the shaders.
- Run `node tools/dry.mjs tests/navigation.js --seed 112` and repeat with 99. Use the same command with `outset.js` (a descent begun straight in open country, as far as the big bell), `seeds.js`, `ferry.js`, `logbook.js`, `streaming.js`, `crossings.js`, `journey_shoal.js`, `journey.js` and `render.js` in the tests directory. These tests use the actual game scripts and a simulated display. The journey tests skip long walks and script finishing blows. The crossing test checks movement-sized paths through the streamed collision field.
- Run `node tools/dry.mjs tests/answer.js --seed 112` to check last-instant rolls, life won back by striking and the light left after drowning.
- Run `node tools/dry.mjs tests/toll.js --seed 112` to ring the bell in all three regions, choose gifts, stop, walk away and drown.
- Run `node tests/sounds.mjs` after changing anything that makes a noise. It fails if a script asks for a sound that does not exist. See [Sounds](SOUND.md).
- Run `node tools/dry.mjs tests/traits.js --seed 112` to check every trait on every ordinary creature.
- Run `node tools/dry.mjs tests/scenes.js --seed 112` after changing a scene, a keeper or the camera: every scene is watched on both kinds of screen and skipped at four moments. See `src/core/scenes.js`.
- Run `node tools/dry.mjs tests/sisters.js --seed 112` to play Vael and Vesper through the passing lamp, the hauled line, a flare and the last one alone.
- Run `node tools/dry.mjs tests/whirl.js --seed 112` to whirl the anchor, and `node tools/dry.mjs tests/dares.js --seed 112` to win and lose every dare.
- Run `node tools/dry.mjs tests/flail.js --seed 112` after changing the chain, a light creature or how bodies fall. It swings and throws every light creature of three regions, onto others, into walls and past the edge. `ONLY=kelp` runs one region.
- Run `node tools/dry.mjs tests/loads.js --seed 112` after changing what hangs overhead (`src/game/loads.js`), a creature's size or how rooms are laid out. It brings down one of each kind, on small foes, big ones and the hero. `REGION=vents` runs one region.
- Run `node tools/dry.mjs tests/camera.js --seed 112` after changing the camera (`src/game/camera.js`), how tall a creature is, what walls a prop has or how a foe is chosen. A scripted player fights in every region on three screens, and the two have to be in the picture, clear of the thumbs and not one behind the other. `LOOK=1` prints the numbers, `REGION=shoal` runs one region. See [The camera](CAMERA.md).
- Run `node tools/dry.mjs tests/fish.js --seed 112` after changing what swims in a region (`src/world/fish.js`), the camera or how solids are kept. It walks the road, stands still, raises the lantern and starts a fight in all four regions. See [Fish](FISH.md).
- Run `node tools/dry.mjs tests/breaks.js --seed 112` after changing a prop that can be broken, the walls of a room, or how his strikes find their aim. It breaks every kind in every way and takes a minute. `REGION=kelp` runs one region alone. See [Things that break](BREAKS.md).
- Run `node tools/dry.mjs tests/effects.js --seed 112` after changing sparks, silt, drops, flashes or the wake of a blade (`src/core/fx.js`). It checks that every fleck reaches the graphics card once and is drawn while it lives, that what bounces meets its floor, and that none of it touches the dice of a fight. See [Effects](EFFECTS.md).
- Run `node tools/dry.mjs tests/dark.js --seed 112` after changing the lantern, what foes see and hear, or the cape. It covers the lantern, sneaks, strikes, slips away, and catches the wild jellyfish of two rooms. See [The dark](DARK.md).
- Run `node tools/dry.mjs tests/levels.js --seed 112` after changing floors above floors ([Levels](LEVELS.md)), how the ground is asked for or how bodies move, and with it `falls.js` (falls of every height, brinks, the black water), `ladders.js` (ladders, also with somebody at the foot, the lift, the ring, a rotten bay), `levels_foes.js` (every creature on a bridge) and `levels_save.js` (saved, left and found again on a bridge). `SHOW=1` prints numbers. All five play in `World.jump('test.levels')`, a place nothing leads to. `heights.js` checks the places with floors above floors (`src/rooms/heights.js`, `built.js`): whatever lies up there can be got to. With `COUNTRY=1 SEEDS=3 MOST=2` it looks at them where they stand in whole countries.
- Two creatures have tests of their own because they are not only fought: `porch.js` (the Chapel of Ease: its floor walks, its ladders, three knocks set it down) and `wether.js` (the Wether: it leads to what lies unfound, forgives once, and goes round whoever stands still).
- Run `node tools/dry.mjs tests/restless.js --seed 112` after changing keepers, the chart or how rooms load. It lays nine restless foes to rest in three regions.
- Run `node tools/dry.mjs tests/limbs.js --seed 112` after changing a creature, its `parts` or how things are severed. Everything a creature says it can lose must come off.
- Run `node tools/dry.mjs tests/stance.js --seed 112` after changing a creature, its `stanceMax` or what the hero's strikes weigh. It counts how many heavy and how many light strikes knock each creature off balance.
- Run `REGION=kelp MIN=10 CLUMSY=0.5 node tools/dry.mjs tests/roam.js --seed 7` after changing anything that moves. Somebody plays with sticks and buttons (`tests/kit/hands.js`) and somebody else writes down what cannot be (`tests/kit/watch.js`): jumps, bodies in walls or under the floor, torn skins, states that never end, an eye that leaps, words that flicker. `AT=lair` or `AT=toll` puts him before a keeper or at the bell, and `TRACE='jumps . hero'` follows the first one it fits.
- Run `REGION=kelp MIN=14 node tools/dry.mjs tests/pilgrim.js --seed 5` after changing the generator, how bodies move or what foes do. Somebody walks a country from its landing to its keeper by the main road, over bridges, stairs and ladders, and beats the keeper; at the end stands how long each piece took and where he was held up. Eight minutes of play take about two. Its quick companions: `headroom.js` (the main road of whole countries, by the survey), `tremble.js` (he comes to rest against cliffs) and `leave.js` (double taps on leaving and going on).
- `SKILL=0.4 node tools/dry.mjs tests/first.js --seed 5` prints the diary of somebody's first fifteen minutes: what he is told and when, whom he meets, how he fares. `node tools/play.mjs script.js --size 393x852` plays a script on the real page at the size of a phone and photographs what he sees.
- Run `node tests/lost.mjs` with `CHROME` set after changing how the game starts or saves. The graphics card is taken away in the middle of a descent, and he has to come back to where he was.
- To compare how hard two sets of rules are, run `MODE=opening SKILL=0.35 node tools/dry.mjs tests/balance.js --seed 1`. `MODE` can also be `hermit`, `ondrel`, `duel`, `pair`, `trio`, `traits`, `restless`, `rooms` or `toll`. A scripted player fights; its numbers only mean something beside each other.
- Run `node tools/dry.mjs tests/cast.js --seed 112` after changing a creature. It plays every move of every ordinary creature and checks that each can hit somebody, that no joint flies off, and that it can be broken, hooked, killed and cleared away.
- Run `node tools/dry.mjs tests/wits.js --seed 112` after changing what a mind goes by (`src/foes/kit_wits.js`, `kit_mind.js`): habits, brinks and ledges, two who strike together, quarrels, flight, ambush, rounds.
- Run `node tools/dry.mjs tests/holds.js --seed 112` after changing the Lantern Widow or the Haul Hound. It checks that whatever takes hold of the hero lets go again.
- Run `node tools/tests/save_unit.mjs`, `node tools/tests/update_unit.mjs` and `python3 platform/tests/xcode.py`. See [iPhone builds and device testing](../platform/README.md) for the browser tests and signing steps.

## Checking mobile graphics

Build `dist` before testing. Use the same settings, viewport, seed and steps for both releases. Run timing tests on an idle machine. The CPU tests exclude the graphics driver and the frame test uses a software GPU, so none of these timings indicate iPhone frame rate.

- Run `node tools/dry.mjs tests/gait.js --seed 112` to measure how the hero carries himself at each speed, and `node tools/dry.mjs tests/hero_moves.js --seed 112` for which flinch, roll or idle he is given. `tests/walkers.js` does the same for foes on two legs, and fails if their hips sink, walking straight on or setting off from any footing in any direction, or if one that is knocked down goes farther than the blow could send it. `tests/ebb.js` fails if Saint Ebb loses a joint or goes through the floor. `tests/footwork.js` covers circling and backing away from a locked foe. `tests/hands.js` fails if a wrist breaks or a fist turns over in one frame, and `tests/clearance.js` if the anchor, the lantern or his own arms go into him, if the lantern swings too high as he walks, or if he cannot hold a pose without trembling. `tests/heft.js` fails if the anchor flies about between blows as if it weighed nothing, or goes through his head at the start of one. `tests/cape.js` fails if his cape or a Hollow's loses its folds, goes into him or stays crumpled after a fall. `tests/carry.js` does that for what creatures carry (`WHO=hollow:osmund SHOW=20` lists the worst of one of them), and `tests/mourner.js` for the Mourner, whose crutch must also hold still while it gets up on it. `tests/abbess.js` does it for Ondrel: her four arms, the crozier, the ring behind her head and the twelve arms she walks on. To judge a move by eye, `node tools/film.mjs shots.js` films it in the real game as a contact sheet, and `--studio 1` in an empty grey room. The top of the script describes a shot.
- Run `node tests/animation.mjs 420 4` to alternate the old and new rigs and compare bone palettes and cloth vertices. With Playwright installed, set `CHROME` to a Chromium executable for a second pass in the browser.
- Run `node tests/simulation.mjs 9` for paired collision, weapon and streaming checks on the same layouts. The final number sets the number of timing pairs.
- Run `node tests/phone.mjs` (ten seconds, no browser) after changing the governor, the pacing in `src/sys/main.js` or the Diary: the real pacing against a made-up phone (`tests/kit/phone.mjs`: a card in another process whose clock follows its work, two pictures under way, Low Power Mode, heat, fights that cost half as much again, a great foe). In fights the rate goes last, nothing is given up without cause, nothing is tried, and afterwards all of it is back at once. `node tests/kit/phone.mjs need=13 trace=1 text=1` shows one phone, ten seconds a line, and the report it would have written.
- Run `node tools/dry.mjs tests/pacing.js --seed 112` for frame pacing at 60 to 240 Hz, the frame rate setting, the states that draw little or nothing (pause, hidden page, a screen over the title) and the governor against a simulated card: spikes of script, garbage, screens of 120 and 144 Hz, a card that is full but keeps up, slow and weak ones, one that heats up and cools. The picture has to stay where it should in all of them.
- Run `far -t 14 "python3 tools/manifest.py; node tests/memory.mjs"` after changing what is loaded, unfolded or kept: it visits all four regions and fails when more is held than `tests/budget.json` allows.
- Run `far -t 14 "python3 tools/manifest.py; node tests/budget.mjs"` after changing anything that is drawn, uploaded or done every frame: it runs and fights in all four regions at an iPhone's size and fails when a picture asks for more than `tests/budget.json` allows. See [How fast, how cool](PERF.md). `--warm` adds new ways to draw to the list that is gone through behind the title.
- `node tests/fight_bench.mjs --far --json shots/after.json` before and after anything that touches a fight (five regions, a remote machine each, two and a half minutes; `--webkit` for the phone's script engine), then `--compare shots/before.json shots/after.json`. It fails only when a region gives no page; what it says is held against `docs/PERF_BOARD.md`, and both numbers go into the commit. `docs/PERF.md`, "The fight bench".
- `node tests/thin.mjs` checks that the light versions of the meshes unfold out of every pack, and out of the packs of a release as they went in. `tools/build.py` runs it by itself.
- Run `node tools/dry.mjs tests/pose_bounds.js --seed 112` and `node tools/dry.mjs tests/picture.js --seed 112` to exercise conservative bounds, buffer reuse and cleanup, the saved preset and the frame meter.
- Run `node tests/shader_parity.mjs` for float comparisons of the lighting, shadow, bloom and history shaders in Chromium WebGL 2. Set `CHROME` as above.

To capture whole frames in a temporary directory, run the following commands from the checkout with Playwright and Chromium available.

```sh
frames=$(mktemp -d)
FRAMES="$frames/old" node tests/frames.mjs v/9e6aa27d13
FRAMES="$frames/new" node tests/frames.mjs dist "$frames/old"
CONTROL=1 node tests/frames.mjs dist "$frames/new"
VERIFY=1 node tests/frames.mjs dist
SETTINGS=1 WIDTH=852 HEIGHT=393 DPR=2 SHORT=1 node tests/frames.mjs dist
```

The first three commands render nine views with Rich enabled. The control disables the new instance and pose culling and uses the separate history copy. Use `VERIFY=1` for the stricter check. It redraws each view twice in the same frame and compares HDR colour, ownership and both antialiasing outputs. Exclude these double draws from performance totals. The test keeps the audio scheduler and wall-clock camera shake out of the random sequence. The last command picks Rich with touch controls, restarts at the title and renders at phone dimensions. Use `TIER=0` and `TIER=1` without `SETTINGS` to exercise the other shader families.

On an actual phone, turn on **Show frame rate** under **Settings → Picture**. Record the device, display settings and power mode. Compare the same saved route, including combat, a turn across the water, a crossing into new ground and a return visit after the phone has warmed up. Check reflections and shadows as well as the meter. The meter counts submitted game frames and resets after menus. For GPU timings, capture a device trace.

### Measurements for 0.6

The following totals come from nine matched 512 × 288 Rich frames in Chromium with SwiftShader, including the title, the Shoal, a fight and the two other regions. The sample includes initial shadow builds at the landings. It is a count of commands and data sent to WebGL. The cost of individual calls varies.

| Work | 0.5 | 0.6 |
| --- | ---: | ---: |
| Draw calls across all passes | 2,849 | 1,588 |
| Main scene mesh draws | 1,123 | 507 |
| Reflection mesh draws | 875 | 254 |
| Mesh triangles submitted | 13,116,802 | 11,096,282 |
| Uniform updates | 10,519 | 4,217 |
| Texture bindings | 1,792 | 346 |
| Bone texture bytes | 345,600 | 245,472 |
| Full-frame antialiasing copies | 9 | 0 |

The renderer retains the 16-float transform and six-float bounds for each scenery instance. At the opening Shoal this costs 104,544 bytes for 1,188 instances, plus per-view IDs and GPU buffers as needed. Each view keeps its own cache so the reflected image can include objects outside the main camera. Unloading the cluster releases both caches. Unusual poses, including wounds and copied creatures, take the original drawing path. If the device cannot attach both antialiasing outputs, the renderer falls back to copying history.

## Making a web release

Add a new heading with a version, date and player-facing notes to `docs/CHANGES.md`. Use the existing icons unless artwork has changed.

```sh
python3 tools/build.py
node tests/save_migration.mjs dist
mkdir -p site
cp version.json site/
python3 tools/pwa.py site --no-pictures
cp -R icons/. site/icons/
python3 platform/game.py site
```

A pack travels as `data/<pack>.bin`: one line of text with its table of contents, then its bytes, deflated. A picture of a surface is a file of its own beside it, `data/<pack>.<picture>.bin`. Up to 0.7 a pack was a text, `data/<pack>.json`, with the bytes as base64 in it. `tools/prepare.py` reads both, and so must anything else that opens an older release. Only the one-file edition still writes everything as base64, because a page can hold nothing else.

Every picture is there twice, whole for the rich level and as a half (`<picture>.half.bin`) for the others. `files.json` names the whole ones on a list of its own, `rich`. A browser keeps the kind that its level shows, and comes for the other kind when somebody changes the level, so a phone downloads 69 MB of 98. The iPhone app keeps both, because nothing can be added to its folder later. An updater from 0.7 or older does not know the second list. It leaves the whole pictures out, and the game fetches them itself when it is set to Rich. Never put anything on that list that a level cannot do without.

Serve `site/` on localhost to test the packaged web game and the plain standalone `site/Hadal.html`. Use an isolated staging directory. The packager keeps the latest three numbered releases there.

Run `node tests/update_layout.mjs dist site/version.json` with Playwright and Chromium installed. Set `CHROME` to select a browser executable or `BROWSER=webkit` to use Playwright WebKit. The test taps the visible controls on shipped and current dialogs, including small screens and enlarged text. Run `node tools/tests/update.mjs` for the full download and restart tests.

Versions 0.2 through 0.4 put every line of the public `memo` above the buttons. Even one line can hide a choice on a small screen with large text. The packager sends an empty array there, includes full notes in `details` for 0.5 and later, and embeds the full history in the installed game. Keep these fields separate.

Run `node tools/tests/update.mjs --live ../old-site --candidate site` with a copy of a previous numbered website in `../old-site`. This starts the actual game, saves a descent, offers the exact release, taps Install now and checks the save again after an offline restart. Repeat with older builds to cover players who skipped a version.

After testing, run `python3 tools/publish.py`. This validates the version, every game file and the standalone download, then copies the new version and web entry points into the checkout. It leaves prior published versions available. Review and commit the new files, source, release notes and entry points together on main.

GitHub Pages renders the root `Hadal.html` from literal chunks in `_includes/offline/`. Keep Jekyll enabled for this layout. The chunks are excluded from the public output. Pages copies the game scripts, worker, index and versioned data as static files. For other static servers publish the contents of `site/` directly. Never distribute the root template as an offline file.

After Pages deploys, check the published `version.json` against the staged one. Verify the SHA-256 of the downloaded standalone file against `whole[1]` and the versioned manifest against `list`. A release needs a higher build number and its complete matching folder. A source-only push leaves existing installs unchanged. For a rollback, package the known-good source as a new build so already updated devices can adopt it.
