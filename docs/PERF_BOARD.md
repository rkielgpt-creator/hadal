# The board: fights on his iPhone

The owner, 28 December: "the main issues remain the poor runtime performance mainly during combat", and "You just must optimize without sacrificing graphics". He runs no tests for us. So everything here is counted on our own machines, by one tool, the fight bench (`docs/PERF.md`, "The fight bench"), in Chrome and in WebKit, whose script engine is the phone's. Gauge keeps this page; every seat adds its line under Landings with the same two numbers that stand in its commit.

## The goal

- A fight (four to six foes, one of them great, wounds, pieces, blood, cloth, music) costs the phone no more than walking cost on the 28th; walking a third less than it did.
- No picture over 25 ms in a fight, ever (script or card).
- At phone size the picture looks the same or better (before and after at 852 by 393, by eye).

## Counted

`node tests/fight_bench.mjs --far --json shots/now_chrome.json` and the same with `--webkit --json shots/now_webkit.json`, then `node tests/fight_bench.mjs --board shots/start_chrome.json shots/now_chrome.json shots/start_webkit.json shots/now_webkit.json` prints these rows. A fight with everything on, a picture, lowest to highest of the five regions (shoal, open, kelp, parish, vents); the card is left out, so `script` is the game's own and the sending, not the driver. "Start" is main as it stood at 22:50 on the 28th, measured with the same bench.

| a picture of a fight | walking on the 28th (the goal for a fight) | start, Chrome | 23:45, Chrome | start, WebKit | 23:45, WebKit |
|---|---|---|---|---|---|
| GL calls | 560 to 690 | 1006 to 1227 | 715 to 905 | 1057 to 1206 | 771 to 890 |
| asks that wait for the card | 0 | 0.0 to 0.1 | 0.0 to 0.1 | 0.0 to 0.1 | 0.0 to 0.1 |
| KB sent | 97 to 225 | 445 to 505 | 321 to 333 | 396 to 506 | 315 to 363 |
| KB of buffers touched | 180 to 515 | 1109 to 1412 | 672 to 741 | 977 to 1323 | 648 to 807 |
| passes | 13 to 15 | 16.2 to 16.3 | 15.1 to 15.3 | 16.0 to 16.4 | 14.7 to 15.3 |
| MB moved for targets | 35 to 46 | 49 to 50 | 45 | 49 to 50 | 42 to 45 |
| draws | | 166 to 226 | 116 to 173 | 179 to 225 | 138 to 166 |
| changes of the page | 0.1 to 0.2 | 0.7 to 2.4 | 0.0 | 1.3 to 2.2 | 0.0 |
| script ms, without the longest twentieth | 2.7 to 4.5 | 3.5 to 7.1 | 3.3 to 5.0 | 5.0 to 7.0 | 4.2 to 5.4 |
| script ms, 99th of a hundred | 12 to 21 | 9.0 to 16.5 | 7.4 to 10.2 | 15.0 to 20.3 | 9.0 to 24.7 |
| script ms, the longest | 21 to 60 | 11 to 24 | 8 to 14 | 16 to 42 | 11 to 46 |
| garbage, KB (Chrome) | 450 to 815 | 644 to 842 | 619 to 786 | | |
| collections in a fight of 80 s (WebKit) | | | | 2 to 47 | 2 to 14 |
| the longest of them, ms | | | | 27 to 49 | 25 to 37 |
| pictures over 25 ms in the whole run | 0 | 1 to 7 | 0 to 3 | 10 to 21 | 2 to 12 |
| ways to draw first drawn in the fight | 0 | 0 | 0 | 0 | 0 |

The machines here are about as fast as each other and nothing like the phone: read the script's milliseconds as sizes against each other. Counts are the same on any machine.

Script by part, ms a picture, mean of the regions (WebKit, start → 23:45): draw 2.34 → 1.89 · foes and their poses, minds, collisions 1.60 → 1.26 · hero 0.48 → 0.35 · pieces 0.39 → 0.35 · cloth 0.23 → 0.28 · fx 0.26 → 0.23 · update 0.25 → 0.19 · sound 0.12 · blood 0.11 → 0.10 · wounds 0.10 → 0.06 · world 0.08 · fish 0.09 → 0.07 · page 0.09 → nothing.

## What each part still takes (23:45, Chrome, mean of the regions)

Left out for a bout, against everything on before and after it. This is the most a seat can still win there.

| left out | calls | KB sent | KB touched | passes | MB moved | draws |
|---|---|---|---|---|---|---|
| wounds, pieces and blood | -182 | -90 | -181 | -0.6 | -3.9 | -33 |
| blood | -110 | -58 | -114 | -1.7 | -9.6 | -9 |
| pieces | -123 | -46 | -99 | 0 | -0.3 | -26 |
| shadows of moving things | -120 | -11 | | -1.0 | -2.3 | -31 |
| mirror | -108 | -19 | -33 | -0.5 | -0.4 | -21 |
| history | -25 | -59 | | -0.1 | -0.5 | |
| two foes of five | -21 | -17 | | | | -7 |
| half the points | | | | | -5.4 | |
| cloth, sound, minds, the page | within what two equal bouts differ by | | | | | |

With a great one among the five (`--great abbess`, Shoal, 00:10, Chrome): script 7.1 ms against 4 to 5 without her, 860 calls against 715 to 775, 474 KB sent against 323 to 363; her own step stands under `foes` (1.2 ms), for she has no marks of her own yet.

At the start blood alone was -291 calls, -155 KB, -2.7 passes, -14 MB; pieces -216 calls, -135 KB; all three -278 calls, -263 KB sent, -740 KB touched.

## Stalls: pictures over 25 ms, and whose they are

WebKit, 23:45, the five runs. Most fall in the first blows of a fight: the first time a piece of script runs it runs slowly there, and a creature arrives.

| what | where | whose |
|---|---|---|
| 36 to 56 ms: an upload of 1.2 to 1.3 MB in one picture, `draw` 30 to 46 of it, in every region, once a run as a creature arrives | the first blows | Frost: which buffer is in the page of the run ("an upload of … (call, KB, line)") |
| 78 to 109 ms, one in every region: `draw` 21 to 31 and `hero` 13 to 17 and everything else long at once | the first blows, or just after a part came back | a collection of everything or new code put in place: Frost for the renderer's garbage (620 to 790 KB a picture), Sinew for the hero's |
| `poses` 23 to 34 ms in one picture (kelp, vents) | the first blows, and once later | Sinew |
| `hero` 58 ms (kelp) | once | Sinew |
| `chase` 43 ms (kelp): the way round is worked out in one picture | once | Sinew (world/chase.js) |
| `fx` 20 to 42 ms (open, vents): what is in FX.step and under no mark of its own, most likely a body rehearsed for cutting | everything on | Rend |
| `work` 30 to 32 ms (open, kelp): one job of the queue took a whole picture | the first blows | named by the line that asked for it from the next run on |
| collections of 25 to 37 ms, 2 to 14 a fight | all through | everybody who makes garbage: `tests/soak.mjs --heap` and `--arrays` say who |

Asks that wait for the card, in 540 counted pictures of a fight: `fenceSync` 3 to 9, `clientWaitSync` 3 to 8, `getBufferSubData` 3 to 8 (spill.js:1053 and 1058, what lies in blood; wounds.js:3562). Each is a stop until the other process has caught up: Rend. `isEnabled` (pictures painted for cuts and cloth) is answered in script since many.js.

## Who

| seat | holds | rows |
|---|---|---|
| Gauge | this board, `Perf`, the fight bench, stalls named | all, by measuring |
| Prism | passes, targets, pixels | passes, MB moved, points |
| Helm | governor, pace, heat | pictures a second and late turns on a real card |
| Frost | calls, uploads, garbage of the renderer, first draws | calls, KB sent and touched, garbage, first draws |
| Rend | wounds, pieces, blood | what gore takes: calls, KB, passes, MB, script of wounds, pieces, blood, fx |
| Sinew | creatures and hero | script of foes, poses, minds, collide, hero, cloth, chase |
| Chime | sound | script of sound, decodes |
| Verdure | the land's cost | draws, triangles, script of world and growth |
| Glass | the page above the picture | changes of the page |

## Landings (28 December, by the clock)

- 22:48 Gauge: `Perf`: switches by name and timers by part.
- 22:56 to 23:01 Glass: bars, eyes, needle and sticks are drawn into the picture: changes of the page in a fight 0.7 to 2.4 → 0.
- 23:07 Rend: carving at most 1 ms a picture and none in the picture of the hit: hit picture of the Fencer 6.7 → 3.0 ms worst, Mourner 7.0 → 3.6, Hollow 10.4 → 6.2.
- 23:22 Frost: many draws in one call (core/many.js): calls in a fight 1084 → 836 (Shoal), 1235 → 864 (Kelp), walking 973 → 725, the same picture to the bit.
- 23:23 Verdure: land that becomes is drawn by the plain programs and hides what lies behind it: walk, main view, thousand triangles: open 152 → 97, kelp 137 → 82, parish 105 → 62, vents 113 → 78; land calls -10 to -35%.
- 23:24 Rend: all faces of cuts in one picture, stumps and open cuts of a body one mesh: calls of wounds and pieces in a Shoal fight 134 → about 80, buffers touched 765 → 644 KB.
- 23:27 Frost: budget held at 960 calls in a fight and 760 walking.
- 23:29 Sinew: a foe out of sight lives at half rate, no lists made in stepFoes (384 arrays a picture), a gate's body made between pictures (was 15 to 17 ms in one); marks for minds, collide, poses, cloth.
- 00:40 Sinew, putting 23:29 right: measured against the true old sources (three runs each, turn about, one machine) that landing did NOT make the script of a fight quicker on average: stepFoes 0.99 to 1.37 ms before, 1.01 to 1.41 after. It ended the stall of a gate's body and the rope's arrays, and for an hour it broke fights off (mended 6c2ad5e). The half rate for foes behind him is taken out again: it gained nothing that can be measured, and with it tests/timing.js failed 5 times in 18 (the fencer's passata), without it 0 in 18. The way round (`chase`) now stops after 1.5 ms. In WebKit (soak, two minutes each of kelp and vents) the longest pictures were none of minds or poses: collections (54, 47 ms), forms of the land (65, 47, 35 ms), answering voices in audio.js:1621 (34, 25, 21 ms).
- 23:31 Rend: blood on the floor worked out in six pictures instead of four: passes of blood 2.8 → 1.7 a picture, a fight 16/22 → 15/19; at most 7 pieces on a phone.
- 23:37 Gauge: the fight bench (`?bench=fight`, `tests/fight_bench.mjs`), gates for blood, pieces, shadows, mirror, minds, cloth; the build mended (it stopped since perf.js leads the scripts).
- 23:38 Rend: a cut is rehearsed as a creature comes near, not at the first blow; passes of a fight held at 16.5 / 22.
- 23:44 Gauge: a chorister asked for its light before its first step broke the picture off in kelp and vents (a foe out of sight begins at half rate): guarded.
- 00:55 Chime: sound in a fight (`tests/sound_cost.mjs`, clock of a millionth, mean / 99th of a hundred): shoal 0.28 / 2.2 → 0.17 / 0.9, kelp 0.44 / 4.2 → 0.17 / 0.9, parish 0.41 / 3.6 → 0.19 / 1.0, vents 0.42 / 3.6 → 0.18 / 0.8 ms; nodes made a second 170 to 190 → 63 to 78. A change of room no longer takes 10 ms (22 in WebKit) for its echo: they are made in the dark. Two hundred sounds mix as before to −55 dB.
- 00:26 Frost: where bones stood is kept as a turn and a shift in 16 bits, cloaks at 20 bytes a corner instead of 44, the same picture: KB sent, same seed, main and this: fight Shoal 334 → 256, Kelp 348 → 245, Parish 407 → 283, Vents 338 → 213; walk Shoal 199 → 132, open 154 → 112.
- 23:55 Sinew: mends 39dbfbd: a creature that comes behind him has its first step at once and a colour of light from birth.
- 23:55 Helm: in a fight the points give way first and far (in one step to 0.72 by `R.scale`, where nobody can tell: the same fight, the same moments filmed at 852 by 393 at each size keep 98.7% of their fine detail at 0.82, 98.0% at 0.72, 97.0% at 0.62, 96.3% at 0.55 (`tools/keen.py`); below 0.72 only while the card is still behind), the rate last, nothing tried, all back at once afterwards. On the made-up phone (`node tests/phone.mjs`: no real card here), five minutes with three fights and a great foe: card of 11 ms: fights 49.5 → 59.4 pictures a second, 44 → 1 of 130 s at half the rate, targets made anew in the middle of fights 6 → 0; card of 13 ms: 33.9 → 59.4, 111 → 0 s at half the rate, at rest 70 → 0 s at half and 91 → 100% of the points. Why it fell to 30: in Safari a fence says how long a picture waited behind the ones before it, and that was read as what a picture costs.
- 00:10 Helm: the card is weighed (a page that is open; a second in which he stands), and by that a third of each turn stays free, as far as nobody can tell: the card's power on the model 0.67 → 0.60 (11 ms), 0.78 → 0.68 (13 ms), no step in the middle of the first fight; ten minutes of long fights on a card of 9.5 ms: never slowed by the system (not weighed: 24 s, and 81 of 440 s of fights at half the rate, where the system gives no warning).
- 00:20 to 00:35 Helm: a tablet or a computer holds its level (the far steps and the room rule are for phones, where they were filmed); a slower screen (Low Power Mode) is asked about before anything is given up: on a walk no step and no card woken any more.
- 00:07 Chime: voices go through chains of nodes that are used again (160 made a second → 65); a region's echoes made in the dark (10 ms spikes in Chrome, 22 in WebKit, gone); peaks and overtones in the decoder's threads.
- 00:15 Gauge: fight rows of `tests/budget.json` drawn in to 15 parts in a hundred above the highest of three runs: KB sent 520 → 430 (the most of one picture stays at 3100: it came to 1.2, 1.2 and 2.9 MB in three runs, and that picture is a stall to be found), MB moved 58 → 52.5 (most 90 → 85), asks 1.2 → 0.3 (most 8 → 5), changes of the page 0.12 → 0.1, script's median 8.6 → 7.7 ms; a new row for KB of buffers touched, 815 (most 3200). The 99th of script stays at 40: it came to 19, 19 and 35 in three runs.
- 01:05 Verdure: eyes on the foe (`R.foeEye`, `Perf.off.eyes`): in a fight land beyond 35 m goes one step coarser, swarms and plants keep near: the land in a fight, thousand triangles, open 112 → 104, vents 63 → 41, parish 62 → 45. Solid things are drawn before those with holes, most plants by a program without `discard`. Plants are worked out one kind a picture (was 1.2 MB and 20 to 46 ms in one). A step of no time can no longer turn the picture black (camera 0 / 0).
- 01:40 Verdure: the plan of the next country comes in smaller pieces: the longest 93 → about 20 ms on a busy machine, 36 → under 10 in the open Shoal, the same land to the digit.
