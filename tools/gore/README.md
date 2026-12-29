# Rigs that photograph and film wounds

Scripts used while the wounds were rebuilt. They are tools of the workshop, not part of the game, and they expect to lie in `/tmp`:

    cp -r tools/gore/r /tmp/r && mkdir -p /tmp/r/o

- `r/` is the common set. `node rev.mjs <creature> <tag> [tier] [moves] [lamp]` plays a real fight and makes a montage in `/tmp/r/o/<tag>.jpg`: the blows from the side, the creature afterwards at 3 and 5 m, its largest wounds close up. `node w.mjs <tag> <scenario.js> [w] [h] [tier]` runs a scenario in the page with the helpers of `lib.mjs`. `s_k.js` opens one wound of each kind.
- `r_tissue/` belongs to the hanging tissue, `r_impact/` to blood in the air, stains and the blade's trail, `r_limbs/` to cut-off limbs. `w/` is older; `w/ship.sh` tests, opens a pull request and merges it.
- `BASE=/path/to/worktree` in the environment points a rig at another copy of the game. Paths inside the scripts point at `/home/user/hadal` or `/home/user/wt/<name>`.
- `r/brief3.md` says what the pictures are judged by.
