# A world with height

The ground used to be one sheet: at every point of the map exactly one floor. This page is the agreement that lifts it: bridges over streets, galleries round a pit, roofs you can walk, and falls that hurt. Span owns the engine half, Tide the generator half. Where the code says something else than this page, change one of them the same day.

## Words

- **Land**: the ground itself, one height for every x, z. It now runs from the black water up to about 30 m, in shelves.
- **Deck**: any floor above the land: a bridge, a stair, a landing, a gallery, a roof, the storey of a tower. Decks may lie over each other and over the land, with at least 3.4 m of air wherever somebody can walk.
- **Storey**: 6 m. Heights like whole and half storeys, so that ways meet.
- **Brink**: an edge that can be gone over. **Rail**: one that cannot (some break). **Void**: a brink with nothing under it but the deep.

## Asking for the floor

`World.height(x, z, y)`, `World.walk(x, z, y)`, `World.collide(x, z, r, zMin, zMax, y)` answer for somebody whose feet are at `y`: the floor is the highest surface not more than 0.55 m above `y`. Without `y` they use `World.ref`, which whoever moves a body sets first (`World.ref = body.pos[1]`; the loops over hero, creatures, props, debris and drops do it), so old callers stay right. New: `World.ceil(x, z, y)` the underside of what is overhead (Infinity if open), `World.under(x, z, y)` → `{y, kind: 'land'|'deck'|'void', depth, mat}` the next floor below, `World.deck(x, z, y)` the deck stood on, or null.

Decks are part of what the generator hands over for a node, live in the same 16 m squares as the land, cost nothing where there are none, and are as deterministic as everything else.

## Going over the edge

One law for everybody, hero, creature, crate and corpse.

| Fall | What it does to the hero |
|---|---|
| up to 2 m | a step, a bend of the knees |
| to 4.5 m | a heavy landing, no harm |
| 4.5 to 16 m | harm = full life × ((h − 4.5) / 11.5)^1.25: 8 m costs about a quarter, 11 m half, 14 m four fifths |
| 16 m and more, or the void | death |

A roll pressed just before the ground takes a third of the harm away and keeps his speed. Water deeper than a metre halves it. Attack in the air is a plunge: it strikes with the height behind it, and landing on a body spares half of his own harm. Walking slowly he stops at a brink and looks down; running or rolling he goes over. Falling to his death leaves his nacre at the brink. Creatures obey the same law: they can be shoved, hauled, thrown and frightened over, some follow a player down by choice, and none walk off by accident.

A foe of ordinary weight that has him in sight from a ledge 1.1 to 6.5 m above him takes his measure for a second or two and jumps after him (`comesDown`, `src/foes/kit_creature.js`). Limp bodies ask for the floor under each of their points (`FLOOR`, `src/foes/kit_walker.js`): never for one the point would first have to be lifted to.

Whatever holds a body at a cliff must bring it back exactly to where the ground becomes too steep (`cliffs`, `src/world/levels.js`). Any more and it trembles; `tests/tremble.js` walks against rims and feet of cliffs. If he pushes for some seconds, gets nowhere and cannot get out (`src/actors/pit.js` tries it with his own feet), he finds himself where he last stood free.

## Ways up and down

Ramps and stairs (up to 40°), ladders (climb, slide, kick down from above to open a shortcut), lifts on chains, hooks to swing or haul from (`c.hook`), broken masts and ribs as beams, and drops, which only go one way. The main road can always be walked without harm. Whatever can be dropped into has a way out. The survey sees to it (`src/gen/survey.js`): bare ground counts as walkable up to a slope of 0.66, a floor with less than 2.1 m of air over it not at all, and a stair is entered by its foot. Where that leaves no way, steps are cut.

## Saying it (room API)

```js
c.deck([[x, z, y, w], …], { kind, rail, thick, posts, name })   // a strip along a line: bridges, galleries, stairs (the line may climb)
c.slab(x, z, r | [w, d], y, { kind, yaw, rail, hole })          // a landing, a storey, a roof
c.stairs(a, b, w, o)   c.ladder(x, z, yaw, y0, y1, { up: false })   c.lift(x, z, y0, y1, o)
c.swing(x, y, z, [x, z, y], [x, z, y])   // a ring over a gap: his anchor bites it, and he swings from one end to the other
c.spiral(x, z, r, y0, y1, { from, to, turn })   // a winding stair round a post: stepped onto at the heading `from`, left at `to`
c.wall([[x, z], …], y, h, { doors: [[along, half width]], windows, ruin })
c.tower(x, z, r | [w, d], y0, storeys, { doors: [[storey, heading], …], open: [storeys without walls], ruin, stair: heading, top: rail })
c.scaffold(x, z, w, d, y0, storeys, { yaw })   c.lantern(x, z, y, drop)
c.deck(…, { frail: 0.5 })   // that share of its bays is rotten: a leap, a slam or something heavy brings them down, and they stay down
```

As everywhere in the room API, `w`, `d` and `r` are half widths, `y` is metres above the room's own level, and a floor drawn on another may overlap it (rails open by themselves where ways meet, and where the land comes up to the edge). `rail`: `true`, `false`, `'left'`, `'right'` (seen along the line), or the share of it that still stands (0.6). `posts: false` leaves out the legs. `hole: [x, z, r | [w, d]]`, or a list of them, in room coordinates. A ladder finds the edge it leans on: give the place where one stands to climb it, and the way one looks (`yaw`, towards the wall). A lift goes when he stands on it and can be called from both ends; leave its shaft free. Things stand on a deck when they say so: `c.foe(id, x, z, { at: 6 })`, and `at` likewise in `item`, `place`, `sign`, `beacon`, `npc`, `trigger`, `hook`: the floor nearest below that height. Ways have `r.deck(line, o)` in the coordinates of the world.

`buildNode(...).decks` holds the plates for tests: `floorsAt(built, x, z)` in `src/gen/works.js` lists every floor over a point, lowest first, with its underside. `World.jump('test.levels')` is a place to try all this in.

`kind` is what it is made of: `plank`, `hull`, `stone`, `rope`, `root`, `iron`, `bone`. With `'auto'` the builder chooses what the people of the region build with (`FOLK` in `works.js`): one craft for a neighbourhood, now and then another, ropes only where the way is long. `works.js` lays the plates and decides where legs, rails and lengths go, `crafts.js` has one builder for each kind (`CRAFT.plank` …: `way`, `slab`, `rail`, `legs`, `wall`), `mason.js` writes the corners. They make the geometry from it: beams, posts down to the land, planks with gaps, rails, ropes that sag, all different every time, in the region's materials. No model files.

Places made of these pieces: `src/rooms/built.js` (towers, halls, stagings, lofts) and `src/rooms/heights.js` (a hoist, a winding stair, rings, a rotten gallery, two ways that cross). Every one has two ways down, and one of them is usually a ladder to kick.

Whoever hunts him finds the way over all of this (`src/world/chase.js`): a field of metre squares over every floor, and winding stairs (`decks.winds`) as ways of their own. A ladder is only for him.

## Budgets

For a phone, with everything of a place in sight: 150,000 triangles in the main pass and 120 draw calls, decks included. Decks of one node are at most a few draw calls. Far decks are simple boxes.

## What the generator hands over (Tide to Span)

- New regions are a `Country` (`src/gen/country.js`), old saves keep their `Realm`. Both have the same face: `nodes`, `doors`, `offer`, `decide`, `front`, `records`, `save`. `World` asks for either with `Realm.open(id, seed, saved)`. A node of a country is a *place* inside a great form and owns a cell of 30 to 50 m of continuous land; cells touch, without gaps.
- The land has one height a point, from -2.3 to about +32 m: cliffs steeper than 63 degrees or slopes gentler than 35, nothing between. `grid.w` is the distance to the shore alone, negative on all land, cliffs included. `grid.k` is 1 on every square that has a step of more than 0.45 m between neighbouring samples; squares without it are plain ground.
- Forms say their floors through the node's `RoomCtx` in room space, `y` above `c.level`. A piece may reach 40 m beyond the node's own cell, so its squares and its bounds for drawing come from the piece, not from the node's hull.
- Houses, towers and ruins have a grammar of their own (`src/gen/houses.js`) on top of plain pieces: `c.works.beam(a, b, w, h, mat, tint, o)`, `.box(p, half, yaw, …)`, `.tube(points, r, sides, …)`, `.plate(corners, y, thick, mat, tint, { walk, y2 })`, `.wall(a, b, y, h, r)`, `.solid(…)`. They are described at `RAW` in `src/gen/works.js`, go into the node's own meshes, and `far: true` keeps a piece in the distant version (put a few big ones there, not all). Whole walls with doors, windows and ruin come from `c.wall`.
- There: `c.ladder(…, { up: false })` is kicked down from above, `c.lift` for any height, `frail` for bridges that give way.
