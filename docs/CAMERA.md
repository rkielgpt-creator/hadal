# The camera

`src/game/camera.js` composes every picture anew. It starts from the two whom the picture is about, him and the foe he is watching, and from the part of the screen that no thumb, caption or life bar covers.

| | |
| --- | --- |
| `subject` | Whom it is about. A foe that has just fallen keeps the picture for a moment, unless another one is upon him. |
| `sides` | Past which of his shoulders to look, and how far round him to go, so that the foe stands beside him and not behind his back. It weighs the room behind him, who else is near, and what would hide the foe. |
| `span` | How low to look, and from how far off, for his feet and the crowns of both to fit between `low` and `top`. |
| `room` | How far back the eye can stand. A solid that ends below the line from his hips to the eye is no wall, and neither is a post far from the eye. |
| `aside` | He watches nobody and has his back to something: the eye goes round him to where there is room. Not while the player looks about, and not while the anchor is out, because he aims it by where the eye looks. |
| `beside` | He fights without a lock and leaves the view alone: whoever stands right behind him in the picture is let out at his side. Whoever has hold of him, wider and sooner. |
| `push` | A heavy blow has gone in: for a third of a second the eye goes 7% nearer and turns to the place. |
| `veils` | Whoever stands between the eye and him is seen through. Scenery opens round him and his foe. |

`VIEW` holds the numbers for three screens: a wide one, a phone on its side and a phone held upright. Everything else follows from them. It must look the same at 30 and at 120 pictures a second, so whatever moves goes through `damp`, `spring` or a rate times `raw`.

A scene is `G.cine`. The head of the file says what it consists of.

The first sight of a keeper is made of four pictures by `G.meet` (`src/game/meeting.js`), once in a descent. A new keeper says what is in them (`omen`, `high`, `face`, `name`) and calls it at the top of its own beginning; whoever is struck first begins at once. Ondrel has a scene of her own (`src/rooms/shoal_arrival.js`). Tests that stage a keeper by hand set `window.NOMEET`.

## What it needs to know

- **A creature**: `caps()`. The top of the highest one is how far up the picture has to reach, with a margin of 8%. `r` is how wide it is, and `tall` lets the eye go farther back. A creature must not use the name `sheer`: that is how far it is seen through (`a.sheer` on each of its actors).
- **A solid**: `solid.top`, the height at which it ends, in the world. `build.js` and `world.js` take it from the model. A solid that is put up by hand and has none counts as a wall, whatever its height. The fourth number of a solid can say the same (`[x, z, r, top]`), as long as it is below 99.

## High places

`c.fall`, `c.eave` and `c.dip` run from nought to one. At a brink (`player.eave`) the eye goes up a little and looks down over the edge, in the air it tips over and lags behind, and a landing presses it down. A floor between the eye and him counts as a wall (`World.through` in `room`), so the eye never looks at him from under the boards he stands on.

## Scenery opens

A wreck, a trunk or a net that comes between the eye and him is not drawn where it hides him, or the foe he watches. `R.way` holds two places, each with the width that opens round it, and `FS_MAIN` leaves out what lies in the two cones from the eye to them, with a soft, stippled edge. The ground never opens, nor does what stands beside or behind them. Undergrowth in the way keeps low instead.

Only what is really in the way pays for it. `Batches.bars` asks of each prop in view whether its box reaches into one of the cones. Those few, as a rule two to five in a picture and never more than eight so far, leave their batch and are drawn once more by themselves with the program that can leave out pixels (`instC`, `swayC`, `plainC`). All others keep the program without it, so a tiled graphics card can still hide what lies behind them.

## Pictures for the book

`Plates` (`src/ui/book.js`) takes a portrait of each new kind of creature in the middle of a frame, with an eye of its own. The game's own picture of that frame is still to come, so everything it sets has to be put back: `R.cam`, `R.noTaa`, `R.dof`, `R.rad`, `R.ab`.

## Checking it

`node tools/dry.mjs tests/camera.js --seed 112` plays fights in every region on all three screens and counts how often he is cut off, his foe is out of the picture or hidden behind his back, and how fast the eye moves. `LOOK=1` prints the numbers. The hand that plays them is `tests/kit/player.js`, and other tests can use it too.

To see it, run `node tools/film.mjs` with `game: 1` in a shot.

## Land

Things open where they are in the eye's way, land does not. So the eye never enters it: `bank` says how far it may go along its line before the land stands higher than it can be lifted (`seat`), and that is a limit without exception; `unearth` has the last word after everything else that moves the eye. A corner of a cliff would make it jump, so what the land leaves free to either side counts as well, less and less with the angle: it has drawn in before the corner comes round. Close to him it looks at his chest (`onHim`), whatever pitch it had.
