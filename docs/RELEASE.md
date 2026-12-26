# Building and publishing Hadal

Use Node 20 or newer and Python 3.10 or newer. The versioned game contains the baked meshes, animations, sound and voice. Recover the editable build inputs from the checked-in release after a fresh clone. The preparation step verifies digests and preserves locally changed assets.

```sh
python3 tools/prepare.py
python3 tools/manifest.py
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the development game](http://127.0.0.1:8000/dev.html). After adding scripts, regenerate the manifest. Script order comes from `src/order.json`. Change the game in `src/`. The versioned copies in `v/` are immutable.

## Testing a descent

The route planner stores its seed, mandatory stops, actual choices and unfinished previews. Each room and road rebuilds from its recorded geometry and independent streams of random numbers. The approach to an unopened fork is already solid. A road can only enter the part of an older room left free for it. The chart uses those records even after the renderer unloads distant terrain.

- Run `node tests/seaways.mjs 40` to replay pending choices from 0.3 and check the six new rooms. Use `node tests/seaways.mjs --compare` to compare routes against the published generator.
- Run `node tests/planner.mjs 100 3` to compare decisions, restored forks and collision tests with 0.4. Use `node tests/terrain_parity.mjs` to compare terrain buffers on the same saved rooms. Use `node tests/waymarks.mjs` to measure the extra scenery and check that it leaves gameplay intact.
- Run `node tests/atlas.mjs 150 --compare` to trace return routes in complete charts and compare the distance fields and each contour point with 0.4. Use `node tools/dry.mjs tests/course.js --seed 112` to check locked gates, holes, chart controls and save restoration.
- Run `node tests/routes.mjs 1000` for three exploration orders in each region. Run `node tests/seams.mjs` to check road ownership.
- Run `node tools/tests/gen_rules.mjs shoal,parish,kelp 500 20` to check clearance, fixed destinations, slopes, shared heights, choice replay and rebuilding from a save. The final number controls how many seeds per region build every mesh twice.
- Run `node tools/tests/gen_worker.mjs 1` to compare worker and main-thread terrain and placements. Run `node tools/tests/gen_names.mjs` for script conflicts and `node tools/tests/glsl.mjs` with Mesa EGL and GLES to compile the shaders.
- Run `node tools/dry.mjs tests/navigation.js --seed 112` and repeat with 99. Use the same command with `seeds.js`, `ferry.js`, `logbook.js`, `streaming.js`, `crossings.js`, `journey_shoal.js`, `journey.js` and `render.js` in the tests directory. These tests use the actual game scripts and a simulated display. The journey tests skip long walks and script finishing blows. The crossing test checks movement-sized paths through the streamed collision field.
- Run `node tools/tests/save_unit.mjs`, `node tools/tests/update_unit.mjs` and `python3 platform/tests/xcode.py`. See [iPhone builds and device testing](../platform/README.md) for the browser tests and signing steps.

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

Serve `site/` on localhost to test the packaged web game and the plain standalone `site/Hadal.html`. Use an isolated staging directory. The packager keeps the latest three numbered releases there.

Run `node tests/update_layout.mjs dist site/version.json` with Playwright and Chromium installed. Set `CHROME` to select a browser executable or `BROWSER=webkit` to use Playwright WebKit. The test taps the visible controls on shipped and current dialogs, including small screens and enlarged text. Run `node tools/tests/update.mjs` for the full download and restart tests.

Versions 0.2 through 0.4 put every line of the public `memo` above the buttons. Even one line can hide a choice on a small screen with large text. The packager sends an empty array there, includes full notes in `details` for 0.5 and later, and embeds the full history in the installed game. Keep these fields separate.

Run `node tools/tests/update.mjs --live ../old-site --candidate site` with a copy of a previous numbered website in `../old-site`. This starts the actual game, saves a descent, offers the exact release, taps Install now and checks the save again after an offline restart. Repeat with older builds to cover players who skipped a version.

After testing, run `python3 tools/publish.py`. This validates the version, every game file and the standalone download, then copies the new version and web entry points into the checkout. It leaves prior published versions available. Review and commit the new files, source, release notes and entry points together on main.

GitHub Pages renders the root `Hadal.html` from literal chunks in `_includes/offline/`. Keep Jekyll enabled for this layout. The chunks are excluded from the public output. Pages copies the game scripts, worker, index and versioned data as static files. For other static servers publish the contents of `site/` directly. Never distribute the root template as an offline file.

After Pages deploys, check the published `version.json` against the staged one. Verify the SHA-256 of the downloaded standalone file against `whole[1]` and the versioned manifest against `list`. A release needs a higher build number and its complete matching folder. A source-only push leaves existing installs unchanged. For a rollback, package the known-good source as a new build so already updated devices can adopt it.
