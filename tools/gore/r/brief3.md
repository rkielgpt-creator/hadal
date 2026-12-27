# Common brief: Hadal wounds, third round

Hadal is a WebGL2 third-person action game (dark undersea-gothic, stylised fantasy creatures) for phones and PC. Plain JS scripts joined in order (no modules), shaders as template strings. The owner's words: "high priority is procedural generated high quality AAA gore graphics so every hit leaves a unique impact on the foe and looks extremely realistic … damage sims for every hit and quality impact and gore graphics that correspond appropriately to each enemy. focus first on generating the quality with some mind for the efficiency that will follow. But first comes the quality. Then the efficiency."

Rounds one and two are on the branch you start from (commit b6fc56a): ray-marched carved wounds (src/core/gore_glsl.js), real bones under the skin (skeleton.js), geometry standing out of wounds (tissue.js + tissue_glsl.js), a screen-space liquid (spill.js), cut-off limbs whose cross-section is painted once into a small texture (section.js + section_glsl.js: the best looking part; learn from it). docs/WOUNDS.md explains the system.

Montages of where it stands: /tmp/r/o/n1_hermit.jpg, /tmp/r/o/n2_chorister.jpg, /tmp/r/o/n2_hollow.jpg and the single frames beside them (<name>_h*: the blow from the side, _m*: the creature afterwards at 3 and 5 m, _w*: its largest wounds close up). Look at them first, with the Read tool, then take your own.

## What a real wound looks like, and what ours must read as
- A fresh gash reads as DARK WET RED with a thin pale line round it. The cut skin edge is thin (1 to 2 mm), pale, sharp, a little swollen and turned out. The fat under it is a narrow, uneven, glistening cream line of small soft lobes, half hidden by blood, missing altogether where the body is lean. Then deep red muscle in bundles that run along the limb, glossy, drawn back. Blood covers half of what you see, gathers in the low part, and shines.
- Edges made by a blade are smooth curves with small irregularities. They are never zigzags, sawteeth or straight segments.
- Things that hang are soft, curved, thick, wet, and few. One good flap beats ten scraps.
- Creatures here are drowned, hollow, wooden, molten and so on: the same honesty in their own stuff. Dry stuff breaks dry.
- The world is lit teal, and red under teal light goes black. The liquid in spill.js already takes part of every light as white so that red can live (`nt`), and the cut faces do the same (`scW`).

## Where you work
- Your own git worktree and rig folder (named in your task). Edit only there and only the files you own. Commit locally, after EVERY improvement that holds, because the work can be cut off at any moment (a shared usage limit; assume about two hours). Never push, never switch branch, never touch /home/user/hadal or the other worktrees.
- Commit messages: a plain sentence, then these trailer lines:
  Co-Authored-By: <your model name> <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_01DcjarAH5ta5Ae7ohGfGAAF
- No new outside code or downloads. Send nothing about the project to any outside service.
- After adding a script file: `python3 tools/manifest.py`. The baked assets are already in build/.
- Style: like the code around it: wide lines (~160), short names, plain-English comments that explain why. Do NOT run prettier. Never put `//` comments inside a GLSL template line that continues. New top-level names must not clash: `node tools/tests/gen_names.mjs`.

## Seeing your work (run from your rig folder)
- `node rev.mjs <creature> <tag> [tier] [moves] [lamp]`: a real fight, then the montage described above, in o/<tag>.jpg with its single frames. This is the judge. Takes 20 to 60 s.
- `node w.mjs <tag> <scenario.js> [w] [h] [tier]` runs a scenario in the page with the helpers of lib.mjs (stage, slash, spot, cutAt, view, camAt, snap, STUDIO lamp, wounds, winfo, calmOf); ARG and OPT in the environment. s_*.js are examples (s_a.js one slash, s_k.js one wound of each kind).
- Write your own scenarios. A close-up that shows nothing is a rig fault: fix the camera, do not accept it. For things that move, make film strips (6 to 12 frames in a montage).
- Judge hard and honestly, at full size, not only in the montage. Ask of every picture: would this pass in a AAA game's gore trailer? What is the first thing that gives it away as computer graphics? Fix that thing. Repeat. Judge from the play camera (3 to 5 m, the game's own light) as well as close up.
- Creatures: chorister hollow mourner hermit hound widow gleaner penitent sisters tamsin fencer, bosses abbess ebb. Skinned bodies may carry a painted picture of their surface (PIC in shaders.js; penitent has one).
- 4 cores, no GPU (software rendering), shared by three workers: one browser at a time each, each command under about two minutes, stop only processes you started.
- Fast check without a browser, from the worktree: `node tools/dry.mjs tests/wounds.js --seed 112`, also passing.js, render.js, limbs.js, silence.js. After a failure re-run only what failed. Never skip or weaken a test.

## Must hold
- `Wounds.level` full / less / none is respected. In `none`, no gore.
- Tiers R.q 0 Light, 1 Balanced, 2 Rich. Build the look for Rich first; Light must still look right with less. An unhurt body keeps the ordinary shader and costs nothing.
- Deterministic from the wound's seed: nothing flickers, swims or pops from frame to frame, and everything holds still on the moving body.
- It must compile on phones (GLSL ES 3.00: no huge uniform arrays, bounded loops, at most 16 texture units).
- Budget the engine thread gives damage on Balanced: up to 60,000 triangles and 10 draw calls in view, script about 1 ms a frame on this machine, a single blow up to 4 ms once, 16 MB of textures for wounds and stains together. No new lists per frame in loops over triangles or bones.
- Keep the calls other people rely on: Snd.struck, Snd.parted(blow, w, through) in Blow.close, Bus 'sever' and 'halve', w.L, w.W, w.D in metres, w.reach, hide.gone/k/line/bind().
- Animations, damage numbers and other people's files are not ours.

## When you finish
Work many rounds; expect to spend an hour or two. Then reply with: what changed, the commits, files touched, the pictures you consider best and worst (paths), what is still weak, cost before and after on tiers 0 to 2, and tests run with their true results. Say plainly what failed or was not done.
