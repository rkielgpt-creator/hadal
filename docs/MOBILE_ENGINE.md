# Mobile engine changes since 0.6

This is a source branch. The installed game continues to run the published package until a separate release. The baseline is commit `721b76e`, with the immutable game in `v/3483cb1d46`. No quality preset, automatic scaling rule, simulation step, animation clip, shadow filter, reflection cadence or frame target changed.

## What changed

The renderer plans the jittered eye, reflected eye and light together. Each view keeps its own visibility decisions. A creature outside the picture can still cast a shadow or appear in the water. Unseen bone rows retain pending edits, and a new occupant clears the previous GPU prefix. The renderer sends one rotating 1,072-byte lighting block to the scene shaders per frame. Effects and the reference renderer can still use individual uniforms.

The moving shadow map has a virtual resolution of 2048 × 2048 on Rich. The CPU projects posed bone boxes, rigid bounds and actual refined cloth vertices into a 32 × 32 bit mask. Bounds include the whole filtered footprint and a numerical margin. A fragment outside the mask gets the same visibility as a cleared depth texture. The renderer fits a physical target around the occupied cells, translates the full-size viewport by whole texels and transforms each sample coordinate after applying its original offset. Spreading the casters out can require the whole target. Cuts with replacement triangles and unknown bounds fall back to full coverage. Paint and surface damage retain the original depth geometry. Rich retains two extra depth targets totaling 2.5 MiB to avoid allocating during play.

Scenery keeps separate batches for the static light, reflection and camera. Static shadow jobs charge the original triangle budget before merging or rejecting geometry. This keeps the same schedule for the gradual transition between light maps. Bone influence reads skip empty weights. One flat material code replaces ten flat float values, with two lookups in the fragment shader. That exchange of vertex traffic for fragment work needs measurement on each GPU.

Two large skins use 16-bit indices in contiguous runs. Attribute offsets include both the skin and damage streams. The CPU retains the exact original indices for combat and cuts. A wide triangle or excessive fragmentation keeps the 32-bit path. Both levels of the hero and Abbess now take two draws each. The water solver stores just current and previous height when the driver supports the matching format. A cleared solver waits for the first splash. Once running, it keeps both steps per rendered frame.

Cloth constraints run in a small embedded WebAssembly module, with the same iteration order and a JavaScript fallback. The shared scratch page is 64 KiB. Larger grids use JavaScript. The normal build requires no compiler. To change the kernel, edit `src/core/cloth.wat`, use WABT 1.0.39 and run `python3 tools/cloth.py --write`.

The CPU uses the obstacle grid for blade collisions, bounded groups of vertices for local damage, and smaller dirty regions for skin, wound table and stain uploads. The hero's additional damage bounds take 133,632 bytes. Effects use a common particle layout and reuse interpolated trail data.

## Measurements

Nine scripted Rich frames, 512 × 288, Chromium WebGL 2 with SwiftShader. The captures cover the title, shore, movement, combat, Parish and Kelp. Counts include four static light builds or updates. These numbers describe submitted work. Phone frame rate, power consumption and thermal state require separate measurements.

| Work across all nine frames | 0.6 | This branch | Reduction |
| --- | ---: | ---: | ---: |
| Draw calls across all passes | 1,588 | 1,356 | 14.6% |
| Uniform function calls | 4,217 | 3,467 | 17.8% |
| Bone texture upload bytes | 245,472 | 95,904 | 60.9% |
| Moving shadow target texels per set of clears | 37,748,736 | 13,369,344 | 64.6% |
| Submitted mesh triangles | 11,096,282 | 10,857,317 | 2.2% |
| Index bytes counted per instance | 76,390,890 | 65,484,798 | 14.3% |

The five frames without static shadow work totaled 660 draw calls on each build. Most of the draw-call reduction comes when scenery or the light map changes. The new frame blocks add 9,648 bytes across the sample. The shadow figures count the areas of the physical attachments. The index figures count the number and width of indices per submitted instance. Caching, tile memory and compression can change actual memory traffic substantially.

The renderer used a 512-square shadow page for the first three views, a 2048-square target for both combat views and a 1024-square page for the remaining four. All used the same 2048-square projection. The static shadow test submits 109 original groups in 56 draws and independently checks their transforms, detail levels and transition timing.

The CPU checks compare both implementations on the same inputs. Timing rows come from five paired runs on the development host. The stress cases below run much more work than a typical frame. Timings vary with host load and exclude the GPU.

| Operation | 0.6 | This branch |
| --- | ---: | ---: |
| Animation and cloth, CPU time per step | 1.55 ms | 1.30 ms |
| Mixed particle bursts and trails, 360 frames | 263.65 ms | 89.10 ms |
| 160 local damage edits | 295.50 ms | 130.26 ms |
| 200 blade sweeps | 890.38 ms | 111.95 ms |
| Skin bytes transferred during washing | 78,167,000 | 22,743,952 |
| Wound table bytes transferred | 897,024 | 303,008 |
| Obstacle candidates for 360 strokes | 216,000 | 25,529 |

The animation comparison includes 1,387,680 refined vertices, bone palettes and both solver paths. The effects test compares 363,076 emitted sprites and 1,980 contact samples. The two large skins reproduce every one of 1,037,178 index values at both levels, including damage attribute addressing. GPU tests cover 31 shader comparisons against 0.6, every nonempty four-weight mask, 49,152 material encodings and 42,792,960 stain texels across both atlas sizes.

## Visual comparison

Two independent launches of the unmodified game initially differed by as much as 103 levels in an 8-bit channel near the hero at the shore. The replay now seeds the idle animation before the player is constructed and steps the camera clock with the simulation. The final 0.6 and candidate captures had matching hero bone fingerprints in all nine views. The maximum per-channel difference was 3 out of 255. The highest root mean square difference in any view was 0.0113 levels. Both Kelp captures matched exactly.

The same-frame reference uses the same simulation and compares the two drawing paths before postprocessing. It checks pixel ownership and the two temporal outputs exactly and allows small HDR differences near triangle edges. Changes to draw boundaries can affect derivatives. These checks cannot cover every procedurally generated scene or every mobile GPU.

## Reproduction

Follow the [build instructions](RELEASE.md), then install Playwright and point `CHROME` at Chromium. Use Node 20 or newer. Run the browser tests sequentially. The tests send no gameplay or timing data to a service.

```sh
python3 tools/prepare.py
python3 tools/build.py
node tools/tests/glsl.mjs
node tests/animation.mjs 600 5
CLOTH_JS=1 node tests/animation.mjs 120 1
node tests/effects.mjs 5
node tests/phone_probe.mjs
for test in contacts.mjs render.js picture.js pose_bounds.js shadow_grid.js index_pages.js streaming.js journey.js journey_shoal.js
do
  node tools/dry.mjs "tests/$test" --seed 112
done
node tests/save_migration.mjs dist
node tests/skin_shaders.mjs
node tests/shader_parity.mjs
node tests/stains.mjs
frames=$(mktemp -d)
FRAMES="$frames/base" node tests/frames.mjs v/3483cb1d46
FRAMES="$frames/candidate" node tests/frames.mjs dist "$frames/base"
VERIFY=1 node tests/frames.mjs dist
CONTROL=1 node tests/frames.mjs dist "$frames/candidate"
TIER=0 SHORT=1 node tests/frames.mjs dist
TIER=1 SHORT=1 node tests/frames.mjs dist
SETTINGS=1 WIDTH=852 HEIGHT=393 DPR=2 SHORT=1 node tests/frames.mjs dist
```

`VERIFY` compares the current and reference scene in one animation frame. The reference uses the full moving shadow map, original wide skin indices and uncropped geometry submissions. It checks main and mirror coverage, bounds floating-point lighting differences, compares both outputs of the temporal resolve and replays water impulses against the four-channel solver. The temporal check compares the display and its history on this branch. Compare the recorded `pose` fingerprints before attributing a difference between launches to the renderer. Inspect frames as well as counters. `CONTROL` additionally uses the old uniform path, uploads all dirty rows and resolves history with a separate copy.

## iPhone measurement

For a local candidate, build `dist` and serve that directory on an isolated test origin. Use a separate browser data store for the reference game. For the native shell, stage an isolated test build in a clean checkout after building `dist`. These commands were tested without publishing or replacing any release.

```sh
stage=$(mktemp -d)
cp version.json "$stage/"
printf '## 0.6.engine\n\n- Local mobile engine comparison build.\n\n' > "$stage/notes.md"
cat docs/CHANGES.md >> "$stage/notes.md"
python3 tools/pwa.py "$stage" --no-pictures --changes "$stage/notes.md"
python3 platform/game.py "$stage"
```

For the 0.6 shell, stage from the checked-in release with `python3 platform/game.py` in a separate clean checkout. Use [the iOS project instructions](../platform/README.md) with updates disabled for both test builds. Confirm the expected build in each shell before collecting readings.

The desktop tests cannot establish sustained frame rate, energy or heat on Apple hardware. Test the same route and settings on the same physical phone with a fresh launch for each build. Compare Rich first, then Auto. Use identical power mode, brightness and charging state. Start from a similar temperature. Alternate build order on a second run. Include the opening view, water, close combat, long kelp and a streamed crossing. Record at least ten minutes of active play per run. Keep loading, menus and time spent in the background separate.

Use the built-in **Show frame rate** option for a quick check. For a trace, paste [phone_probe.js](../tools/phone_probe.js) into Web Inspector after boot. It runs locally on either build, leaves settings alone and stops automatically after 30 minutes of active sampling. Run `hadalProbe.report()` for an interim reading or `hadalProbe.stop()` to restore the original callback and return the table. The probe is excluded from the game build.

Compare the first and last full minutes, the p95 and p99 intervals, intervals longer than 1/30 second, pixel counts and frames per adaptive level. The interval histogram uses quarter-millisecond bins and caps its last bin at 500 ms. The worst interval is uncapped. CPU submission time includes JavaScript and driver calls. It does not measure GPU completion. Use [Power Profiler in Instruments](https://developer.apple.com/documentation/xcode/measuring-your-app-s-power-use-with-power-profiler) on a connected iPhone to track power, thermal state and screen brightness. Recheck with the inspector disconnected. Reject a speed gain accompanied by lower detail, poorer pacing, missing effects or different combat.
