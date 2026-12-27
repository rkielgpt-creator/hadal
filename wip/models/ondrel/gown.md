# Gown, ward, tentacle and staff of Ondrel: how it hangs together, what is unfinished

All in `/home/user/hadal/tools/baker/models/abbess/`: `gown.mjs`, `sleepers.mjs` (both in mesh `abbess`), `tentacle.mjs`, `crozier.mjs`. Last bake of the pack with all four: 23:00 UTC.

## Gown (7,171 near, 1,130 far, 3,420 vertices on her arms)
- `TIERS` is the table to turn knobs in. Per tier: heights, folds round her (n), depth, distance from the outline (off), lean, where the first fold sits (turn), breadth of the rolled border (lip),
  how far the water combs it (flow), triangles, corners of the border (hem), rows of the inner side (lining).
- `frill()` makes a fine net (12 columns a fold, 24 rows). Above the roll `thin` chooses triangles out of it; the roll is laid column by column between the `hem` corners, which are
  picked where the border bends most. `ask()` looks the true normal up in the net, so the few triangles are lit like the fine net.
- Folds must not run into each other (back faces are culled, one sees holes): lean goes by the height of a fold alone, and by `comb(a)`, which changes slowly round her.
- The inner side of tiers 4 and 5 is an even grid from ridge to valley, up to 7 cm inside the outer one, because the cloth crumples over the bend of the arms when she spreads.
  An earlier lining chosen by `thin` had triangles that faced outward: pale slits in the living gown.
- Layers: VELVET outside (SKIN looked brushed near by, WAX streaked, MEMBRANE and GLASS looked like foil and patent leather), GLASS for the inner side (light comes through it).
- The tear is `TEAR` in the fourth tier's `y1`; `stitches()` looks for its two edges and lays two threads across. Closed eyes on tiers 3 and 4 are in `outside()`, very faint.
## Ward (1,828 / 544)
- `BEDS`: four purses on each arm, height, joint, degrees beside it; each whole on one bone, 13 to 15 cm inside the outline, or they show through the cloth when she strides.
- `EMPTY` three torn ones, `TAGGED` the one with a number. `vault()` is the outer leaf of the rose: it closes the hole between the roots of the arms and the fourth tier, `R` keeps it inside the gown.
## Tentacle (1,300 / 249)
- The game itself draws two rows of 24 lights on it (`uFx.w` in shaders.js, x = ±.66 of its radius). `SMALL()` paints their sockets. If that code changes, change `SMALL()`.
- 13 lenses of its own, 43 suckers, the 17 greatest raised. Its layer must stay below 64: a grain flag would turn the game's lights off.
## Staff (2,994 / 545)
- `at(s, r)`, `rad(s)`, `half(s)`, `wall(s)`: the logarithmic spiral everything on the crook is set on. 25 chambers.
- From afar the string of lights is one bright ribbon from bead to bead; the thin edges of the chamber walls are left out, so the far version keeps 89 % of the skin.
  The mesh says `far: true`, but `parts.mjs` does not pass that on. Either let it do so, or set it in the pack: otherwise the game draws the near one at any distance.
- The tusk has grain along Z (layer + 128).

## Unfinished, or weak
- When an arm steps high the lowest tier folds back over it and its border looks cornered, like torn petals; the same when she lies limp. It needs more triangles in the lowest rows.
- The gills under the gown bend sharply at the ridges when she spreads; from some places they shimmer like a moire.
- Within two metres the velvet's pile shows as fine strokes. Now and then a horn of a purse or an arm's web comes through the lowest tier.
- 25 chambers, not 30. Faces on the knop are 5 cm high and can only be read near by. The band's claws are only painted.
- Lights of the tentacle: "of what glows 82 %" in the far version.
- Far version of the whole mesh `abbess` keeps 85 %, less than the 95 % the game asks for: gown and ward keep 94 % at the 1,674 far triangles they may have, the rest is lost in other parts.

## Scratch
`standing.mjs`, `ward.mjs`: gown and ward as she stands. `live.mjs` + `gown3.js`: my meshes with a picture of their own on the living creature, 13 s instead of a whole bake
(`ONLY=gown node tools/baker/bake.mjs --file /tmp/w/ab_gown/live.mjs _live`). `final.js`: the views of `live_final.jpg`. `area.mjs`: skin kept by the far version, by part.
