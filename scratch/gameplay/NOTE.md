# Gameplay thread: where things stand (27 December 2026, 23:45 UTC)

Paused: Ryan chose "Wounds first, pause the rest". Go on only when Ryan says so.

This folder is only on the branch `claude/project-thread-imqiua`. It does not belong in main: take `scratch/` out of the branch before a pull request.

## In main

Everything up to PR #111 (he covers his lantern and plays in the dark: `docs/DARK.md`, `tests/dark.js`). It came after the 0.8 release, so players do not have it.

## On this branch, not in main: what lies on the ground matters more in a fight

It works, and its tests pass:

- **Spilt oil is slippery** (`src/game/slick.js`, `tests/slick.js`). A foe that runs over it falls on its back, slides, and gets up covered in oil. Great ones and whoever walks keep their feet. His own roll goes farther on it. The fall was looked at for the Chorister, the Hollow and the Mantle Fencer. Handbook line, hint and a line of Isaude's are in.
- **In the dark** a heavy landing or a breakage lights up the water, and foes hear whatever he breaks where it stands (`src/core/impact.js`, `src/game/dark.js`, `tests/dark.js`).
- **Water puts out the Slag Penitent's fire** for 11 seconds: its crust turns no blade, it cannot spit fire, its ball stops, its prayer only lights it again. **It sets a half-made man** at once (`src/foes/penitent.js`, `src/foes/casting.js`, `tests/penitent.js`). Looked at: it goes black and steams.

Begun, not finished: **a wooden tub of water in the Foundry**, because nothing there held water.

- Done: the sculpture and its 35 parts (`MADE.quench` in `env_vents.mjs`, `quench(W)` in `brk_vents.mjs`), the rules (`Break.add('quench'…)` and `Inside.flood` in `breaks_kinds.js`), water that cools molten ground (`Scald.douse` in `scald.js`, `Stains.quench` in `spill.js`), and the words for the handbook. It bakes, and one stands in `vents.moulds`.
- Two tests fail, only because they do not know the tub yet:
  - `tests/breaks.js` (REGION=vents): "seen[id] is not a function". Give `seen` an entry for `quench` that says what is to be seen when it breaks: water runs out, and a Penitent beside it is `wetted`.
  - `tests/wares.js`: "no room here shows how a quench is thrown". Add it to the rooms there (`vents.moulds`).
- Not looked at: the picture of the tub (`tub.mjs name=ven_quench`), how it breaks, and how `Stains.quench` cools a pool on the screen. The GL code in `spill.js` (`take`, `uAt`) has never been looked at in a browser.
- Not tested: `Scald.douse`. Add to `tests/breaks.js` or `tests/penitent.js`: pour, break a tub beside it, and the ground is cold.

Before the pull request: merge main (#112 and #113 came since), prepare and manifest, then slick, dark, penitent, tamsin, breaks (all four regions), wares, hurl, loads, walkers, stance, carry, words, moments, dialogue, sounds, matter, picture, render, shader_parity, seaways 24.

## Known, and not from this branch

`tests/penitent.js` fails on main too with seed 7 ("the ball should strike once: 0"); with 112 and 31 it passes.

## Not done for #111 and #100

Nothing was tried on a phone or played by a person, and nobody has listened to their new sounds. `words_layout`, `update_layout` and `frames` need a built `dist`. The other threads have not been told; `docs/DARK.md` and the project's memory say what they need.

## What comes next

1. The ore tub on its rails (`ven_tub`): a kick sends it rolling over whoever stands on them. Casks that roll when they are kicked.
2. Limbs torn off by the chain (`Wounds.sever(foe, id, { tear: 1 })`), after the wounds are in main.
3. Big foes that swat a thrown thing.
4. Other heads for the anchor, won from keepers.
5. Blades that mow the undergrowth; allies called from beaten restless foes.

## The tools here

- `lab.mjs 9333` keeps a browser with the game open; `lab.sh SCRIPT args` runs a script in it, and `curl localhost:9333/reboot` loads changed code. The scripts expect their old places (`/tmp/dark`, `/tmp/brk`): change the paths.
- `slip.mjs id=chorister` films a slip, `quench.mjs id=penitent` the water, `tub.mjs name=…` any one prop, `run.mjs` him in the dark (`warm` has to be 1 or more, or it never ends), `wild.mjs` and `jelly.mjs` the jellyfish, `prompt.mjs` and `hud.mjs` the screen, `cost.mjs` what drawing costs.
- `suite.sh OUT names…` runs tests four at a time. `bal.sh`, `balsum.py` and `why.sh` measure the scripted player.
- `dry/*.js` are run with `node tools/dry.mjs FILE --seed 112`; some need `dry/lib.js` in front (`dry/run.sh`).
