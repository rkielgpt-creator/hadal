# Gameplay thread: where things stand (27 December 2026, 23:15 UTC)

Nothing here belongs in main. This folder is only on the branch `claude/project-thread-imqiua`, so that a later session can pick the work up.

## What works, and is in main

Everything this thread has built is merged. The last of it is PR #111: he covers his lantern and plays in the dark (`docs/DARK.md`, `tests/dark.js`). Before that: #1, #4, #6, #17, #19, #34, #40, #51, #59, #80, #87, #100. There is no half-built feature.

## What is not done

- Nothing has been tried on a phone or played by a person, and nobody has listened to the eight sounds of #111 (`tools/sound/recipes/dark.mjs`) or the five of #100.
- `tests/words_layout.mjs`, `tests/update_layout.mjs` and `tests/frames.mjs` need a built `dist` and were not run for #111.
- The other threads have not been told: animations (stances `dark_*` in `motion.js`, the clip `catch`, the cape's `grips`), environments (`stirC` in `air.js`, `stir.js`, `medusa.js`), enemies (`eyes: { dark }`, `Dark.seek`, `ready()`), sound (`dark.mjs`).
- `tests/balance.js` can see blows coming only since #111. Numbers written down before it belong beside `SKILL=0`.

## What comes next, in this order

1. New ground revealed in the sea's own colour while the lantern is covered, and `Stir.burst` from heavy landings (`Impact.land`).
2. Limbs torn off by the chain (`Wounds.sever(foe, id, { tear: 1 })`).
3. Foes that slip on spilt oil; water that quenches slag bodies.
4. Big foes that swat a thrown thing; casks that roll when they are kicked.
5. Other heads for the anchor, won from keepers.
6. Blades that mow the undergrowth; allies called from beaten restless foes.

## The tools here

- `lab.mjs 9333` keeps a browser with the game open; `lab.sh SCRIPT args` runs a script in it, and `curl localhost:9333/reboot` loads changed code. The scripts expect their old places (`/tmp/dark`, `/tmp/brk`): change the paths.
- `run.mjs` films him in the dark, `wild.mjs` and `jelly.mjs` the jellyfish, `prompt.mjs` and `hud.mjs` what is on the screen, `cost.mjs` what drawing costs. `pose.sh` tries a crouching pose without a reload.
- `suite.sh OUT names…` runs tests four at a time. `bal.sh`, `balsum.py` and `why.sh` measure the scripted player, and why its sneaking fails.
- `dry/*.js` are run with `node tools/dry.mjs FILE --seed 112`; most need `dry/lib.js` in front (`dry/run.sh`).
