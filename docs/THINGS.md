# Things to find, choose and work

What lies about, what has not made up its mind, and what can be worked with the hands he has. All of it is spread by rule over land that is generated, and all of it is saved in the flags of its node.

## What lies on the ground (`src/game/finds.js`)

A find is read by its light from thirty metres, never through a wall, and comes to his hand from two. `Finds.kinds` has the five looks; `Finds.is(id)` says which one a thing gets.

| Kind | Ids | Light | Sound |
| --- | --- | --- | --- |
| nacre | `nacre` | a low shimmer of mother of pearl, with glints | `findNacre`, `callNacre` |
| gear | a sinker's id, `*`, `sinker`, `fluke.…` | a tall thin flame of gold | `findGear`, `callGear` |
| story | `page.…`, `letter.…`, `lead.…`, `tinwhistle`, `key…`, `kettle…`, `word…` | blue, two lights that wander round it | `findStory`, `callStory` |
| flask | `flask` | red, beating like a heart. A full lantern leaves it there | `findFlask`, `callFlask` |
| matter | `temper.…` | three sparks going round, in the colour of the stuff | `findMatter` |

A room says `c.item(id, x, z)` and `c.nacre(n, x, z)` as ever. In play: `Finds.drop(id, p, { amount, v, run })` lets something fall out of a chest or a body, `Finds.pearls(p, n)` shows nacre that is already his flying to him. The shapes are in `tools/baker/models/env_finds.mjs`, the sprites 9 to 11 in `FS_SPR`. Gear and story wait for the end of a fight; a page waits for the button. Test: `tests/finds.js`.

`FX.stand` is a list of `f(push, camera)` for whoever wants to write sprites of his own for every picture.

## Made while he plays (`src/game/made.js`)

`new Made({ n, key, p, yaw, seed, flags }, b => { … })` builds with everything a room can say about decks, stairs, ladders and plain pieces (`b.deck`, `b.stairs`, `b.works.beam` …, docs/LEVELS.md) and with pieces of the kit (`b.set(mesh, x, y, z, { yaw, s, solid })`), in its own space: +z is its yaw, y is metres above `p`; `world: true` takes points of the world. Then `T.show()`, `T.stand()` (one can walk on it), `T.fall()`, `T.part(f, at)` for a piece that moves, `T.free()`. `T.show({ born: 'new', hold: 0.6 })` is a figure of sand, `T.become(secs, then)` lets it set. Boxes are `[across, up, along]`.

## Undecided places (`src/game/undecided.js`, shapes in `undecided_shapes.js`)

What it looks like hangs on where he stands: every 46 degrees round its axis another of its shapes. When his light reaches it (6.1 m; the raised lantern from 11) it becomes what he was seeing. Under the cape, within 7 m, it loosens again after a second and a half, unless it was used.

```js
c.undecided(['chest', 'teeth'], x, z, { yaw });                  // in a room: here, for certain
Undecided.put(n, { L: ['stair', 'chest'], p, yaw, poles }, key, out);   // for whoever makes places in play; poles: the ends one can come from
Undecided.add('boat', { name: 'a boat', voice: ['creakWood', 0.4], build(b, U) {…}, set(U, T) {…}, step(U, dt) {…} });
Undecided.use('ferry', { weight: 1, at: 'gulf', in: { wild: 2 }, of: (R, n, s) => ['boat', 'bridge'] });       // a theme the rule may choose
Bus: decided { place, id, node, p }, loosened { place, node }
```

`U.used()` says that something came of it: from then on it stays. Everything a shape puts into the world goes into `U.out`. Shapes so far: chest, teeth, drink, purse, gear, door (two doors that are one, somewhere else in the region), stair, bridge, friend, foe, lamp, bell, spring. The outline is all one sees while it shivers, so make outlines that cannot be mistaken, except where that is the point.

The rule sets one down in about every sixth place, never two within 46 m, never the same theme soon again. `src/game/spots.js` finds where: `Spots.free`, `Spots.cliff` (for stairs), `Spots.gulf` (for bridges), all by the ground that stands there. Tests: `tests/undecided.js`, and `REGION=kelp SD=3` for a whole country.
