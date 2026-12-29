# The skyline

What stands far beyond any ground that one can reach: the cathedral of the Drowned Parish on its hill, the great works of the Foundry, the Sounding Stair between its two giants, the lighthouses of the sisters. It shows where the road is going, and it makes a region look as large as its story says it is.

Two halves:

- `tools/baker/models/sky_*.mjs` are the shapes, one ring for each region. `_sky.mjs` has the tools for them and the shapes that more than one region uses.
- `src/core/skyline.js` draws the ring.

## How it is drawn

The ring is a mesh made round [0, 0, 0], in metres, between 105 and 240 metres off. It goes where the eye goes and lags 14% behind, so that it shifts a little as one walks. It lies in the last sliver of the depth buffer: behind everything else in the game, in front of the sky.

`World.enter` puts it up. Its landmark, which was made towards +z, is turned towards the lair of the region, so it always stands at the end of the road.

`FS_COMP` lays the light in the water over the picture. All of that light in front of the ring would drown it, so it gets only a part (`veil`).

The triangles lie in 24 slices of the horizon, and only the slices in view are drawn: one draw, or two where the view goes over the end of the list. That is 4,500 to 7,600 triangles. `tests/skyline.mjs` holds what is drawn against what is in view, triangle by triangle. The mirror on the water leaves out whatever is thinner than 75 centimetres and does not shine.

## In a region

```js
packs: ['env_kelp1', 'env_kelp2', 'sky_kelp'],
skyline: { m: 'sky_kelp', veil: 0.42, haze: [0.1, 0.0024, 0.3, 0.12], lamp: [[30.6, 32.7, 128.4], [-34.4, 27.7, 137.8], 5.4], dark: () => !!G.did.kelp },
```

- `haze`: how much of it the water hides at the least, how fast that grows with every metre, how strong the light from above is on it, and how soon it rises out of the haze at its foot. It must not be darker against the water than what stands nearer, or near and far change places. Look at both together.
- `end`: the room at the end of the road, if that is not the lair (`end: 'shoal.stair'`). The landmark stands for it, so it fades for whoever comes before the real one (`World.arrive`). What is made while `R.mark` is true is the landmark.
- `lamp`: the two ends of a line that a lamp goes to and fro on, and how far the line hangs through. The model prints them when it is baked. `dark` puts the lamp out.

## Making one

```js
const R = new Ring();
R.at(-13, 132, -3);          // 13 degrees to the left of the landmark, 132 metres off, 3 metres down
R.turned([[0, 4.6], [26, 2.7]], 11, look);
return R.pack('sky_kelp');
```

After `at`, x goes to the right as one sees it, y up and z away. The sea hangs at 44; what goes up through it is cut off softly there, so let a mast or a cliff go on to 48. Faces that turn away from the middle are left out by themselves.

`look(place, normal, i)` gives `{ c, ao, glow, code, sway }`: the colour as on the screen, how open it is, how much light it gives, what kind of thing it is, and how far the current moves it. The kinds:

| `code` | What it is |
| --- | --- |
| up to 0.2 | A window. Each number has a flame of its own, and now and then somebody puts it out for a while |
| 0.3 and 0.4 | What the lamp lights when it is at the first end of its line, or at the second |
| 0.5 | The lamp itself, made with `fly` round the middle |
| from 0.6 | Smoke: soft at its edges, and rising |

What works:

- An outline does it. Whatever is not seen against the water is not seen. A figure needs its arm held out, a wreck its masts, a skeleton to lie at an angle.
- Two metres is one step of the depth buffer out there. What lies on something else needs three metres of air, or it will show in stripes. Of two things at the same step the nearer one wins, because the triangles are kept in that order.
- A few lights in the right place tell more than many. They must be large: a window of one metre is a single pixel on a phone.
- What stands there is heard from there, too. Whoever moves a bell or a ship moves its number in `PLACES.events` (`src/audio/score.js`), and a new landmark wants a sound of its own (docs/SOUND.md).
