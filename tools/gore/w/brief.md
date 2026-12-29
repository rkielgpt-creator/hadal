# Common brief: Hadal wound rebuild

Hadal is a WebGL2 third-person action game (dark undersea-gothic, stylised fantasy creatures) for phones and PC. Plain JS scripts joined in order (no modules), shaders as template strings. The owner's words for this job: "high priority is procedural generated high quality AAA gore graphics so every hit leaves a unique impact on the foe and looks extremely realistic … damage sims for every hit and quality impact and gore graphics that correspond appropriately to each enemy. focus first on generating the quality with some mind for the efficiency that will follow. But first comes the quality. Then the efficiency."

What we have now is judged NOT good enough: small jagged noise bowls sharing one ellipse shape, no readable anatomy, lips with no thickness, no geometry at the silhouette, blood like flat red paint with hard edges, burns like neon lava.

## Read first
docs/WOUNDS.md, src/core/wounds.js, src/core/gore_glsl.js, src/core/skeleton.js, src/core/spill.js, src/core/debris.js, src/core/carve.js, src/core/shaders.js, src/core/render.js.

The wound contract (documented above `class Wound`): frame c (middle), t (along), nn (out), side() = nn x t (across), all in the bind pose, metres. L, W half length and half width, D depth, `deep[8]` depth share at 8 places along it, `off[8]` sideways offset, `lean` slant of the blade, `bones` = nearby pieces of real skeleton {bone,a,b,ra,rb,is,rib,spine} from Skeleton.near, `matter`, `kind` (cut, stab, crush, ...), `gape` 0..1+ (springs open), `heat`, `wet`, `dry`, `char`, `seed`. `w.h` is the Hide: toWorld(bone,p,out), turnWorld, turnBind, `an` = Anatomy (pos, nrm, dom, thick, isl). Blow.close() calls `Tissue.wound(w, blow)` when a global Tissue exists.

## Where you work
- Your own git worktree and rig folder (named in your task). Edit only in that worktree, only the files you own. Commit locally in small steps on its branch. Never push, never switch branch, never touch /home/user/hadal or the other worktrees.
- Commit messages: a plain sentence, then these trailer lines:
  Co-Authored-By: <your model name> <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_01DcjarAH5ta5Ae7ohGfGAAF
- No new outside code or downloads. Send nothing about the project to any outside service.
- After adding a script file: `python3 tools/manifest.py` (src/manifest.json is generated and ignored).
- Style: like the code around it: wide lines (~160), short names, plain-English comments that explain why. Do NOT run prettier (it reflows everything). Never put `//` comments inside a GLSL template line that continues. New top-level names must not clash: `node tools/tests/gen_names.mjs`.

## Seeing your work
Rig scripts in your rig folder (run from there): `node c.mjs <tag> <ids,comma>` wound close-ups → <tag>.jpg; `node v.mjs <id> <tag> [tier]` a real fight from the play camera; `vs.mjs` from the side; `q.mjs <id> burnt|hewn|spent <tag>`; `cost3.mjs [tier]` frame cost; `sk.mjs <ids>` draws Skeleton over the body. Write more of your own: cleaner lighting, chosen body places, many wounds, sequences. The close-ups' camera sometimes picks a bad view; fix the rig when it does. Look at the pictures with the Read tool and judge them hard, against photographs of real wounds and the best gore systems in AAA games, not against the previous version.
Creatures: chorister hollow mourner hermit hound widow gleaner sisters, bosses abbess ebb. The hero is hurt too (GoreHero).
There are 4 cores, no GPU (software rendering), shared by three agents and me: one browser at a time each, keep each command under about two minutes, stop only processes you started.
Fast check without a browser: `node tools/dry.mjs tests/wounds.js --seed 112` from the worktree, also tests/passing.js and tests/render.js. After a failure re-run only what failed. Never skip or weaken a test.

## Must hold
- Wounds.level: full / less / none (the player's own setting) is respected. In `none`, no gore.
- Three quality tiers R.q 0 Light, 1 Balanced, 2 Rich. Build the look for Rich first; Light must still look right with fewer steps. An unhurt body keeps the ordinary shader and costs nothing.
- Deterministic from the wound's seed: a wound must not flicker or change from frame to frame, and must hold still on the moving body.
- It must compile on phones (mobile GLSL ES 3.00: no huge uniform arrays, no unbounded loops, watch highp and texture unit counts (16 max)).
- Two sound hooks stay at the same moments: `Wounds.noise(h, dmg)` and `Blow.end()`.
- Animations, damage numbers, and other people's files are not ours.

## When you finish
Work until it is really good; many rounds of look, judge, improve are expected. Then reply with: what was built, the commits, the files touched, pictures (paths) you consider best and worst, what is still weak, cost before and after on tiers 0 to 2, and tests run with their true results. Say plainly what failed or was not done.
