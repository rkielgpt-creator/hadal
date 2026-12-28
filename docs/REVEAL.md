# How new ground is revealed

New ground does not fade in. The light of the lantern runs out over it as a ring, and what the ring passes sets out of the silt. `R.addTile` starts it, `R.stepTiles` moves the ring on, and every part of the picture works out its own state from one number: how long ago the ring passed this point (`vQ` in the shaders, about one unit a second; the ring is at 0).

What a place goes through:

| `vQ` | What is seen | Where |
| --- | --- | --- |
| below 0 | Banks of thick silt with cold sparks in them (`bornD`) | `siltAt` in `FS_VOL`, `VS_SILT` |
| -1 to 0.9 | Grains come out of the haze in slow veils and fly home. Each belongs to a vertex of the very thing that is forming | `veil`, `VS_GRAIN`, `R.drawGrains` |
| 0 | The ring: a low wall of silt is thrown up and rolls outward, lit from below. Wicks catch, water rises in rings | `FS_VOL`, `R.wake` |
| 0 to 0.9 | The thing condenses along veins, then closes to a figure of sand | `#ifdef BORN` in `FS_MAIN` |
| 0.9 | A seam of the lantern's gold (`bornC`) runs over it and leaves the real thing behind. Embers come off the seam in clouds | `FS_MAIN`, `VS_EMBER`, `R.drawEmbers` |
| 0.9 to 1.9 | Gold stays in a few veins and cools. The ground shows a line for every depth, like a chart | `FS_MAIN` |

The lantern itself swells as the ring leaves it (`G.lights`).

What is heard follows the same ring: `src/audio/rising.js` plays a thing's closing in the picture in which it closes (docs/SOUND.md). If you change `BECOME`, or how `R.stepTiles` moves the ring, change `Snd.until` with it; `tests/rising.js` tells you.

How bright, thin and lasting the seam and the lines are is one number, `lines`, and how far from the lantern they are seen is `reach` (metres, 0 for everywhere). `BECOME` in `src/core/ground.js` has them for ground that comes as he walks: a third of the full light, soft, and only where the lantern falls, so that he sees the ground settle and not a net over the picture. A tile that is an event of its own brings its own: `R.addTile({ …, born: 'new', lines: 1, reach: 0 })`.

## Rules that keep it soft

- **What forms is not drawn half-transparent.** Every picture has other pixels of it, and the pictures are added up (TAA, TSR). That is why a thing in the making keeps its past like everything else. On Low, where pictures are not added up, it is a fine fixed pattern.
- **Grains and embers are laid over the finished picture** at its full size, each as a soft point, and are not part of the small picture that is enlarged. Each asks the depth once, for the whole of it.
- **What is smaller than a pixel keeps the size of a pixel and is fainter for it.** This goes for grains, embers and veins. Without it, whatever is far away turns into crumbs that flicker.
- **Few are bright and many are dim.** Brightness and size follow a steep curve, never an even spread.
- **Grains far from home are light, not matter.** They take the colour of the haze and hide almost nothing. Dark specks in front of bright water look like flies.

## Colours

A region sets `silt`, `bornC` and `bornD` in its `look` (`src/core/air.js` has the defaults). `bornC` is the seam, the veins and the embers: pick the colour of what light means there, such as candles in the Parish, amber sap in the Kelp, a fresh casting in the Foundry. `bornD` is for the cold sparks that wait in the silt.
