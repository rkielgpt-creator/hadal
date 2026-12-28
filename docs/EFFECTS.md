# What flies, flashes and follows a blade

Sparks, silt, drops, embers, flashes, shocks and the wake of a weapon. The recipes are in `src/core/fx.js`, what they look like is in `src/core/fx_glsl.js`. Blood and splinters have bodies of their own and live elsewhere: see [Wounds](WOUNDS.md).

## Use a recipe

| Call | What it is for |
| --- | --- |
| `FX.sparks(p, n, dir, c, speed, star)` | Metal or stone was struck. Sparks cool from white to red, bounce, and go out in water. From 12 on they light what is near and leave a breath of smoke. `star` is the size of the flash at the point of contact, 0 for none |
| `FX.stagger(p, c)` | A guard gave way |
| `FX.flash(p, size, c, life)` | Light through murky water. Above a size of 1 it also lights the surroundings for as long as it lasts. With `0` as a fifth argument it is a plain soft glow, with `5` a ring lying on the ground |
| `FX.dome(p, r, c, life)` | The shock of a great blow. It runs out to `r` metres and bends the picture as it passes. `c` only tints its edge |
| `FX.dust(p, n, r, c)` | Silt, and grit thrown out of it. Leave `c` out: it is then what this region's floor is made of |
| `FX.splash(p, r, n)` | Something falls into water. From 10 drops and 0.4 m on it throws up a crown |
| `FX.embers`, `FX.lick`, `FX.dissolve`, `FX.column` | Embers, fire, a body going back to the sea, a shaft of light |
| `FX.tongue(foot, v, way, s, life)` | A sheet of flame that stands on something that burns and moves. `way` says where it points and how far it reaches |
| `FX.wave(x, z, strength, end)`, `FX.ring` | A shock running along the ground and over water. `ring` is for the ones that hurt: whoever asks for it moves it |
| `Impact.land(p, weight)` | Something heavy comes down. It chooses among all of these, and the sound |
| `new Trail({ life, c, c2 })` | The wake of a weapon. Call `add(hilt, point, strength)` once a frame, after the body has been posed, or it lags a frame behind. Push it to `FX.trails` |

## Make something new

`FX.add({ p, v, t, s, c, l, … })` sends off a single fleck. The comment above `put` says what every number means. `t` is its shape:

| t | Shape | t | Shape |
| ---: | --- | ---: | --- |
| 0 | soft glow | 8 | bubble |
| 1 | puff of silt or smoke, lit | 9 | lick of fire |
| 2 | streak | 10 | spark that cools |
| 3 | glowing bead | 11 | ember that flickers |
| 5 | ring on the ground | 13 | drop of water, a lens |
| 6 | light in murky water | 14 | flash of metal on metal |
| 7 | dark fleck, lit | 16 | grain of stone, lit |
| 12 | sheet of flame, standing on its foot | 17 | loose threads, lit (`s1`: how thick, 0 to 1) |

15 is the shock and only comes from `FX.dome`. Shapes 1, 7, 13, 16 and 17 are lit where they are, by the sea, the lantern and the lamps near by. Give silt and stone the colour they have in the common light of the place.

- A fleck cannot be changed once it is off. It is written down once, and the vertex shader works out from its age where it is. If something has to follow a creature, put it into `FX.glows` anew every frame instead.
- `fl` is the height of the floor it bounces on. `up` is the moment from which it falls upward, as water does here.
- Use `fx01()` and `fxr(a, b)` for chance, never `random()` or `rnd()`. How many flecks there are depends on the quality, and a fight must not go another way because of that.
- Scale numbers by `FX.q`. There is room for 2,048 flecks. One more takes the place of the oldest.
- Their clock goes on at a third of its pace while a blow holds everything else still.

## Light in the water

Sparks in stirred water and glowing marks on the ground, which are only seen while his lantern is covered, are not flecks: `src/core/stir.js` keeps those. See [The dark](DARK.md).

## What it costs

Measured on the cloud machine's software card at 844 × 390 on Balanced, beside the version before. The numbers only mean something beside each other.

| | Before | Now |
| --- | ---: | ---: |
| Script time a frame, a burst every 12 frames | 0.25 to 0.36 ms | 0.10 to 0.16 ms |
| Drawing sparks, 2, 8 and 18 frames in | 2, 2, 2 ms | 3, 2, 2 ms |
| Drawing silt | 4, 6, 8 ms | 3, 3, 4 ms |
| Drawing a splash | 3, 3, 3 ms | 4, 5, 7 ms |
| Drawing a guard that breaks | 3, 3, 3 ms | 5, 6, 7 ms |
| Drawing a finishing blow | 6, 11, 16 ms | 10, 13, 13 ms |
| Drawing something heavy that falls into water | 10, 18, 23 ms | 6, 19, 29 ms |
| A whole frame, for comparison | 780 ms | 780 ms |

What looks through itself (drops, shocks, wakes, crowns) needs the picture before anything was laid over it. The history buffer has it, so nothing is copied: `FX.scene()` picks it, and has to be told if the order in which `R` draws its passes ever changes. On the lightest quality there is none, and they are drawn as light alone.

Run `node tools/dry.mjs tests/effects.js --seed 112` after changing any of this.
