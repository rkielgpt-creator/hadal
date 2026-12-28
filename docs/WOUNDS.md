# Wounds

Every blow is swept through the posed body. Where the edge truly met the skin a wound is opened, and everything else follows from what it met: the look, the spray, the sound, the weight of the stop. 

| File in `src/core/` | What it does |
| --- | --- |
| `wounds.js` | Meets the edge with the body, keeps every wound (its line, depth, slant, how far it gapes), the tables of matters, insides and fluids |
| `gore_glsl.js` | The wound in the skin, carved by the pixel shader: rim, fat, muscle, bone, blood that fills it and runs from it |
| `skeleton.js` | The bones and ribs under the skin, worked out from the rig |
| `tissue.js`, `tissue_grow.js`, `tissue_pic.js`, `tissue_glsl.js` | What stands out of a wound: flaps, strands, vessels, gut, torn cloth, yarns, splinters, torn plate |
| `carve.js`, `section.js`, `section_glsl.js` | Limbs cut off, and the painted face of a cut |
| `spill.js` | Fluid in the air, on the ground, on walls and on the lens, and the haze |
| `impact.js`, `debris.js` | The moment of the blow, and what flies off it |

## A new creature

It needs nothing to take part. Give its class `acts` (or `act`) with skinned meshes and a `hurt()` that lowers `hp`. The first time it stands near the hero its layers are looked at and `Wounds.guess` decides what it is made of. To say so yourself, in its own file:

```js
Wounds.body('gleaner', {
  blood: 'ink',                        // a name in SPILLS, or { is: 'ink', glow: 1 }
  inside: 'blubber',                   // a name in INSIDE, or { is: 'meat', fibre: 0.5 }
  tough: 1,                            // under 1 cuts go less deep
  where: { layer: { SKIN: 'wood' }, bone: { 3: 'bronze' }, at: p => null }, // what the surface is, if its layers mislead
  parts: [{ id: 'armL', bone: 7, hp: 40 }, { id: 'head', bone: 4, only: 'dead' }, { id: 'hat', at: [0, 1.7, 0.1], hp: 15, dry: true }], // what can come off
  cleave: true,                        // a heavy killing blow may halve it
});
```

- **Surfaces** (`MATTER`): skin flesh cloth leather rope wood wax tar shell bone stone glass iron bronze slag silt chalk. A creature may add its own in its file (`bellskin`, `hem` and `dough` in `tamsin_moves.js`): `T` thickness, `rag` how torn the edge, `lip` how high it stands up, `metal`, `wide` how far it gapes for its depth, `hot`, `sound`. `where` is asked first by place (`at`), then by bone, then by layer.
- **Insides** (`INSIDE`): meat drowned blubber jelly hollow wood rope wax marrow stone slag silt light mantle. `fibre` is how stringy it is, `bone: [r, g, b, depth]` shows bone at the bottom of a cut deeper than `depth` metres. `rings: 'ringBronze'` is what it sounds like down there if those are not bones.
- **Fluids** (`SPILLS`): brine blood water tar oil wax silt light ink slag bell dust. `slag` cools black, `bell` (bell metal) cools to bronze.
- An act with `numb: 1` is never cut: things a creature owns that are not its body.
- A creature may carry facts of its own in `this.wounds`, when they change from one moment to the next (`casting.js`: `where.at` says dough while he is hot and bronze when he is not).

- **Bones** come by themselves for a rig like ours. `Skeleton.body('fencer', { limbs: [], trunk: [], more: [{ bone: 3, a, b, ra, rb, is: 'chalk' }] })` says how a creature differs; the words are at the head of `skeleton.js`. `none: true` leaves it empty.
- `like: 'blubber'` in an inside of your own borrows the sounds of another.

### Parts

A part is what goes when enough blows have landed on it (`hp`), or, with `only: 'dead'`, when the killing blow lands there. It is told in one of three ways:

- `bone: 7` (and `bones: [7, 8]` to leave some of what hangs from it): a limb. It is cut across, and both sides show what the creature is made of. Whatever other meshes of the creature ride on it (a weapon grown into the hand, a crown) go with it.
- `at: [x, y, z]`, or a list of such points: the closed skins nearest to those places in the pose the body was made in. They come away whole.
- `mesh: 1`: the number of the mesh the part belongs to, if not the first. With `dry` and neither `bone` nor `at`, all of that mesh.

**`dry: true`** is for what is worn: hats, helmets, masks, crowns, shields. It comes off without blood, without flesh and without a fleshy face, whatever the player's setting for wounds, and it is stiff: no joint in it goes limp. With `bone`, every closed skin that rides on that bone for the greater part comes away as it was put on, so give a helmet a bone of its own, or tell it by `at`; otherwise the head goes with it. If it is one skin with what wears it, the edge parts them, and both sides get a plain end in their own colour, the thing itself dark within. What was under it must be there to be seen: the baker leaves out skin that lies hidden inside another part, so bake the wearer whole, or give the hat a mesh of its own. `sever` is told on the `Bus` and `f.lost[id]` is set as for any other part.

### What is seen in a cut

Nothing has to be said about it. `Section` lays the edges of the cut end to end and sorts them: the body itself, cloth and rope that hang over it, hard things it wears. The body gets a face with its bones where `Skeleton` has them, muscles in bundles, vessels, and in a trunk ribs, spine and organs, all placed by the seed of the cut. What it shows is chosen by `inside`; the colours are those of `INSIDE`. Cloth and rope end in threads. Hard things end in a clean new surface. The picture of a face is painted once and shared by both sides. If the creature's `Skeleton` is wrong, the bones in its cuts are wrong too.

| Inside | The face |
| --- | --- |
| meat, drowned, blubber | Skin, fat, sheaths, muscle in bundles, vessels, bone with marrow. Drowned flesh is paler and holds roe |
| mantle | A thick pale wall in rings round a cavity |
| jelly, light | Clear, with what it holds glowing through |
| hollow, rope | The thickness of the wall and the dark within. Rope is laid strands of broken fibre |
| wood | Rings and rays, broken across the grain into splinters |
| wax, silt | A blunt break with the marks of the blade; crumbs |
| stone | Planes, with chips out of the edge |
| marrow | A hard rim round a sponge |
| slag | A dark crust, cracks, and melt in the middle that lights what is near it and cools |

- **Bones** are drawn in flesh only. A body of wood or slag shows them if its inside says so: `{ is: 'slag', bone: [r, g, b, depth] }`.
- **Which skin is the limb.** Rags of hide, nets, veils and cloaks are told from the limb they hang over by how thin they are, so the face keeps to the limb. A hand is thin too, but small and closed. Give cloth a layer that is cloth or rope (`LAYER_IS`, or `where` on the body) and there is no doubt.
- **A head** comes off through its neck, wherever on it the blow fell. If the neck ends inside a collar the cut goes to where the neck still is, so bake necks a little way into the collar and into the head.
- **Cut or torn.** An edge leaves a nearly flat face with the ripple of the blade. What bites, slams or crushes tears: shredded meat, a ragged skin, and a bone that broke aslant with a long splinter. `Wounds.sever(foe, id, { tear: 1 })` says so (0 to 1).
- **Blood comes over it.** A face is bare in the first moment. Then the vessels fill it from the lowest place up, it runs over the lower lip, and the arteries pump for a few seconds.

A body with a painted surface (`PIC` in `shaders.js`) keeps it on its pieces and round its stumps. New faces are kept free of it by attribute 13.

### How a piece falls

A piece keeps the bones that lay in it and falls as one weighed body with limp joints (`BodyPiece` in `debris.js`). Its weight is where its bulk is, all its points feel for the ground, and its joints give where they touch, so an arm folds under and a hand opens. Nets, rags and cloaks weigh nothing and carry nothing. It wipes the floor where it slides, soaks it where it lies with its open end, and after 24 seconds, or `life` seconds if the part says so, it goes. A `dry` part is stiff.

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

## Light

Most light down here is blue-green, and in it red is black. So flesh, blood in the air, stains and wounds take part of every light as white: `GORE_WHITE` and `LT()` in `gore_glsl.js`, `wW` is how much. Anything new that is red needs the same, and any new light in `shaders.js` that falls on a body goes through `LT()`.

## Looking at it

`tools/gore/` has the scripts that stage a fight and photograph it (`r/rev.mjs`: three blows from the side, the creature after them, its largest wounds close by; `r/play.mjs`: the game's own camera, with `TAA=1` through the whole picture pipeline as a player has it). Look at a change on the Balanced level that way too: there the drawn picture is smaller than the shown one, and what reads the picture behind it must ask `Spill.behind()`.

## Keeping it cheap

An unhurt body is drawn by the ordinary shader. The wound shader runs only for a body that has been hurt. Nothing is allocated for beads in a fight, and the counts follow the Detail setting (`Gore.init`). Light detail draws threads straight and leaves out the sheet of a light blow. The player's own setting (`Wounds.level`: `full`, `less`, `none`) must be respected by anything new.

`node tools/dry.mjs tests/wounds.js --seed 112` strikes, burns, kills and heals each kind of body and checks the rules above.
