# Wounds

Every blow is swept through the posed body. Where the edge truly met the skin a wound is opened, and everything else follows from what it met: the look, the spray, the sound, the weight of the stop. The code is `src/core/wounds.js`, `gore_glsl.js`, `carve.js`, `spill.js` and `debris.js`.

## A new creature

It needs nothing to take part. Give its class `acts` (or `act`) with skinned meshes and a `hurt()` that lowers `hp`. The first time it stands near the hero its layers are looked at and `Wounds.guess` decides what it is made of. To say so yourself, in its own file:

```js
Wounds.body('gleaner', {
  blood: 'ink',                        // a name in SPILLS, or { is: 'ink', glow: 1 }
  inside: 'blubber',                   // a name in INSIDE, or { is: 'meat', fibre: 0.5 }
  tough: 1,                            // under 1 cuts go less deep
  where: { layer: { SKIN: 'wood' }, bone: { 3: 'bronze' }, at: p => null }, // what the surface is, if its layers mislead
  parts: [{ id: 'armL', bone: 7, hp: 40 }, { id: 'head', bone: 4, only: 'dead' }], // what can come off
  cleave: true,                        // a heavy killing blow may halve it
});
```

- **Surfaces** (`MATTER`): skin flesh cloth leather rope wood wax tar shell bone stone glass iron bronze slag silt. A creature may add its own in its file (`bellskin`, `hem` and `dough` in `tamsin_moves.js`): `T` thickness, `rag` how torn the edge, `lip` how high it stands up, `metal`, `wide` how far it gapes for its depth, `hot`, `sound`. `where` is asked first by place (`at`), then by bone, then by layer.
- **Insides** (`INSIDE`): meat drowned blubber jelly hollow wood rope wax marrow stone slag silt light. `fibre` is how stringy it is, `bone: [r, g, b, depth]` shows bone at the bottom of a cut deeper than `depth` metres. `rings: 'ringBronze'` is what it sounds like down there if those are not bones.
- **Fluids** (`SPILLS`): brine blood water tar oil wax silt light ink slag bell dust. `slag` cools black, `bell` (bell metal) cools to bronze.
- An act with `numb: 1` is never cut: things a creature owns that are not its body.
- A creature may carry facts of its own in `this.wounds`, when they change from one moment to the next (`casting.js`: `where.at` says dough while he is hot and bronze when he is not).

## What happens by itself

| When | What |
| --- | --- |
| Struck by an edge | A cut along its path, with a wave through soft flesh, a sheet of fluid and a haze |
| Struck by something blunt | A dent and a crushed place |
| Two thirds, then one third of its life left | Sores and stains over the whole body (`Wounds.batter`) |
| Burnt | Scorched skin with embers that cool. Hot wounds crack like coal and stay charred |
| Oil or water over it | It runs down from where it was met, darkens the skin and makes it shine, and drips. Oil burns when fire comes to it, and the skin chars under the flames (`src/game/soak.js`) |
| A jar or a cask burst on it | Slivers of clay or wood stand out of the soft places, each in a stab of its own (`src/game/stuck.js`) |
| Killed | A pool spreads, or a cloud in water. It dissolves from its wounds outward |
| The hero under about two thirds of his health | The lantern light in him shows through the gouges in his armour |

A creature that overrides `hurt()` needs no extra call. Set `h.by`, `h.p`, `h.dir` and `h.heavy` when you strike something yourself. `h.swing` is the way the weapon was moving.

## How things end

An ordinary creature needs nothing extra: `src/foes/passing.js` goes by what is inside it and by what killed it. Burnt by the lantern, it glows, turns to coal and leaves as embers and ash. A heavy blow lets everything in it out at once. Anything else runs out slowly. `Passing.stuff` has an entry for each kind of inside (roe and last breath from the drowned, water from the hollow, splinters from wood), and flesh is the default. Call `Passing.motes` instead of `FX.dissolve` for what rises off a body as it goes. Set `this.lies` to the seconds it lies there first.

Killed by something that comes down on it, a body stays pressed: `Pressed.under(f, lid)` while it is on its way (`lid(x, z)`: how high its underside is there), `Pressed.flat(f, x, z, r)` when it has met the ground, and `Pressed.burst(f, x, z, r)` for what is driven out all round.

## How a boss ends

`src/foes/passing.js` adds what each boss is made of to the way it dies: Ondrel's light gets out through her cracks, the Hermit's bell splits, Ebb burns from inside, and the sisters' lamp breaks and its oil burns. To give a new one its own, add a function under its story's name to `Passing.of`, and a `tone` for the edge of its body as it goes (0 water, 1 embers, 2 pale gold). `this.at(f, seconds, key, go)` runs a beat once. The fall itself stays in the creature's own file. `tests/passing.js` kills each of them.

## Calls

`Wounds.open(foe, bone, p, { kind: 'cut' | 'stab' | 'crush', size })`, `Wounds.burn(foe, p, r, k)`, `Wounds.sever(foe, id)`, `Wounds.mend(foe, k)`, `Spill.burst(p, dir, { blood, amount, speed, wide })`, `Spill.sheet(p, dir, blood, k)`, `Spill.pour(p, …)`, `Stains.pool(x, z, r, blood, seconds)`.

## Keeping it cheap

An unhurt body is drawn by the ordinary shader. The wound shader runs only for a body that has been hurt. Nothing is allocated for beads in a fight, and the counts follow the Detail setting (`Gore.init`). Light detail draws threads straight and leaves out the sheet of a light blow. The player's own setting (`Wounds.level`: `full`, `less`, `none`) must be respected by anything new.

`node tools/dry.mjs tests/wounds.js --seed 112` strikes, burns, kills and heals each kind of body and checks the rules above.
