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

## Machines and the wire between them (`src/game/machines.js`)

A source puts a number from 0 to 1 on a wire, a sink follows what is on its wire, and neither knows the other. `Signal.set(n, 'a', v)`, `Signal.get(n, 'a')`, `Signal.on(n, 'a', f)`; `n` is the node both stand in, and a wire whose name begins with `=` is kept in its flags for good.

```js
c.machine('winch', x, z, { yaw, out: 'a', back: 8 });       // in a room; +z of its yaw is where he stands to work it
c.machine('gate', x, z, { yaw, in: ['a', 'b'], w: 1.1, h: 2.5, frame: false, done: '=name' });
Machine.put(n, { id: 'scale', p, yaw, out: 'b' }, key, out);      // in play
```

| Source | Verb | Words |
| --- | --- | --- |
| `winch` | haul | `back`: seconds it takes to run back, 0 if it stays |
| `scale` | weigh | `need`: 1 is a grown man. He, a foe, a thrown cask, something fallen, or his anchor left lying (`src/actors/laid.js`) |
| `brazier` | light | `burn`: seconds, 0 for good |
| `eye` | cover | opens in the dark, shuts when his light comes within 7.5 m |
| `peal` | ring | `tune: [0, 2, 1]`, it plays that by itself |
| `pull` | pull the rope | `code`: 1 to 3, as many notches on its board |

Sinks so far: `gate` (up as far as the least of its wires says; one lamp for each; `done` is a wire that keeps it open), and `wire` (`a`, `b`, `w`), the chain on poles with light running along it. A new machine is a `Machine.add(id, { build, set, step, light })`: what stands still is built as in `Made`, what moves is a `T.part`.

`p.layDown(place, turn, on)` and `p.callBack()`: he walks without his anchor and calls it back with any button that strikes.

## Locks (`src/game/locks.js`)

A lock is a sentence of verbs: burn, wind, weigh, tune, dark, pulls. Each says how far from the gate it may stand, how long it holds and what it cannot stand beside, so whatever is drawn can be solved.

```js
c.lock(x, z, { yaw, w: 1.1, h: 2.5, at: [[x, z, yaw, floor], …], verbs: ['light', 'haul'], hard: 0.6, key: 'cellar' });
c.coffer(x, z, { yaw, rich: 1, loot: ['*', 'flask'] });
Bus: unlocked { lock, node, p }, opened { chest, node, p }
```

Give as many spots `at` as you can, on the side one comes from (that is where the gate's yaw looks): one sentence takes one to three of them, those that suit it best. `verbs` limits what may be asked, `hard` (0 to 1) how many at once. Walking through solves it for good. By rule, about one place in fifteen gets a vault: a small stone house with a chest and its lock round about, never two within 90 m.

`node tools/dry.mjs tests/locks.js --seed 112` works every sentence with his own hands; `REGION=kelp SD=3` solves every vault of a country.
