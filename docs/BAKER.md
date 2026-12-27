# Sculpting and baking

Models are written as code in `tools/baker/models/`, one file for each pack. `python3 tools/prepare.py` bakes the ones that have changed. To work on a single model:

```sh
node tools/baker/bake.mjs foe_gleaner
node tools/stage.mjs /tmp/sheet.jpg --mesh gleaner
node tools/stage.mjs /tmp/sheet.jpg --foe gleaner
```

The first command writes `build/foe_gleaner.json` and `.bin`. The second photographs the sculpture from eight sides in the game's own renderer. The third photographs the living creature through its moves. `tools/stage.mjs` also runs a script of your own and needs Playwright.

While you sculpt, keep the stage open and photograph the source itself. The first picture takes about twenty seconds, the next ones a few seconds each:

```sh
KEEP=1 STUDIO=1 node tools/stage.mjs /tmp/sheet.jpg --file my_sculpture.mjs
```

`--file` bakes any file that exports `default () => mesh` or `() => ({ name: mesh })`, for that picture only. `STUDIO=1` clears the room and lights it plainly, which shows form and surface best. Leave it out to see the thing as the game will. `VIEWS`, `SIZE` and `COLS` are explained at the top of `tools/stage.mjs`. With `bones` and `poses` exported, the sculpture is photographed bent as well.

- `sdf.mjs` holds the shapes. Each one is a distance field with paint and bones. Join them in a `Group`. `k` sets how far a shape melts into the ones before it.
- `mesh.mjs` turns a group into triangles, spends them where the surface bends, bakes occlusion, spreads the bone weights and builds the distant version. `sheet` makes thin surfaces such as cloth, fins and leaves.
- `atlas.mjs` gives a mesh a picture of its surface. See below.
- `parts.mjs` sculpts a large creature in parts, side by side, and makes only the changed ones again.
- `matter.mjs` holds what things are made of: steel, brass, leather, mail, cloth, rope, kelp, coral, shells, wax, wood. Paints for engraving, rivets, stitches, salt lines, stains and growth go on top of those. Look here before writing a paint of your own.
- `anatomy.mjs` lays hands, arms, legs, feet, torsos, necks and heads over any skeleton, with skin.
- `drape.mjs` cuts, sews and hangs cloth: robes, skirts, capes, stoles, sleeves, veils and rope belts, as closed meshes with bones.
- `armour.mjs` bends plates round a limb and adds straps, buckles and hinges. Its `forge` is a `make` that leaves out what nobody can see.
- `strips.mjs` makes many thin things as one mesh: kelp, feathers, straps, fringes.
- `models/_rope.mjs` lays rope strand by strand, seizes it with twine, and knots nets; `models/_grasp.mjs` closes a hand round something.
- `cleave.mjs` cuts a finished mesh into closed pieces along torn faces, and `models/_crack.mjs` makes them the parts of a thing that breaks. See [Things that break](BREAKS.md).
- `old.mjs` lends pieces of the first creatures and the first scenery. The tool that made those is lost, but their meshes are kept in `tools/baker/old/`.
- `far.mjs` makes the versions of scenery that are seen from a distance.
- `check.mjs` measures a baked pack against what a body must have, below: `node tools/baker/check.mjs foe_gleaner`. It marks what wants another look with a `!`.
- `pack.mjs` writes the format that `src/core/gl.js` reads. Run `node tools/baker/test.mjs` after changing it. It re-encodes every shipped mesh and compares the bytes.

Leave out `bone` for scenery. Mesh and value names must be unique across the whole game, with one exception: a sculpture may take the name of a model from before this tool. It then stands in its place everywhere, because `python3 tools/prepare.py` takes the old one out of its pack. Bake it into the box the old one had (`fit` in `models/_rock.mjs`). Rooms, paths and collisions were measured from that box.

A small fault in one of the models from before can be put right without making it anew: `tools/mend.py` changes which bones a vertex hangs from while the pack is unpacked.

Things that break rather than bend, such as stone, ice and planks, want `crisp: { deg: 32, flat: 0.65 }` in `make`. A vertex on a sharp edge then gets one normal for each side. `models/_rock.mjs` has living rock to build from: `crag` makes a stone with beds, joints and broken faces, and `weather` colours it.

Things somebody built, such as iron plate, cut stone and boards, are laid face by face instead: a field of distances rounds off every edge finer than its step. `models/_laid.mjs` has the pieces (`plated`, `block`, `stone`, `drawn`, `turned`, `hoop`, `lump`, `rivets`, and `net` for anything else), and `models/_growth.mjs` has stalks and leaves in the same way. Each piece brings its own versions for a middle distance and for far off, so `far.mjs` has nothing left to do. When a model moves to another file, take it out of the old one and bake both, or the old one may still be shown.

A creature reads its pack through `packs: ['foe_name']` in its `Bestiary.add`, which is also what puts the pack into a release.

Phones draw every triangle several times a frame, for the picture, the shadow and the reflection. The shadow and reflection use the distant version (`tris2`). It must keep at least 95% of the surface: the eye is only ever shown a creature's distant version when it does. Scenery that is seen large at a middle distance, such as rocks, statues and trunks, wants a third version between the two (`tris3`, or `idx3` for a mesh you lay by hand). A prop goes over to it at `MIDDLE` times the `lod` distance of its kit entry and to the distant one at `lod`, both multiplied by its own size (`src/core/batches.js`).

For scenery, let `far.mjs` make those versions: `distant(make(…), { lod: 16 })`, with the `lod` of its kit entry. `tris2` only looks after the shape. `distant` also looks after what is painted on it, its lamps, and ropes, nets and leaves, and it takes as many triangles as it needs to be off by no more than a phone's pixel at the distance where each version comes in. It prints what each version kept, with a `!` where it could not keep enough. `again` does the same for a whole pack from before this tool. After a bake, look at that list: a model that cannot get smaller has usually come out full of holes, because its walls are thinner than `h`.

Aim for 15,000 to 25,000 triangles for a creature that comes in groups and 45,000 for a keeper that fights alone.

## Pictures of surfaces

A creature needs triangles for its outline, not for its scratches. `wrap` unwraps a mesh and paints three images from the sculpture: fine relief, colour, and roughness beside metal. The vertices keep what changes slowly: occlusion, glow, softness, the detail layer and the bones.

```js
const { eel, eelMap } = wrap({ eel: make(body, { h: 0.004, tris: 14000, edge: 0.03, hue: 0 }) }, { name: 'eelMap', size: 1024 });
export default () => ({ eel, eelMap });
```

- Paints then have two more functions, `fine` for relief too small for triangles and `look` for the last word on each point: worn edges, dirt in creases, stains. The top of `sdf.mjs` lists what they are told.
- Pass `hue: 0` to `make`, so that it spends no triangles on borders between colours. Let `h` be about half the size of the smallest shape that matters.
- Use 1024 for a creature and 2048 for the hero or a keeper. `wrap` prints how many millimetres a point of the picture covers. Below 3 is sharp from the play camera. Only the rich quality level keeps that size. The others show it half as wide, so a phone holds 11 MB for the hero and 3 MB for a creature. `bake.mjs` writes that half beside the whole one (`eelMap.half`), from the same numbers, and it is all that a phone fetches: 12 MB for ten pictures instead of 26. A model has nothing to do for it.
- The far version, the shadow, the reflection and pieces cut off a body are drawn from the vertex colours. `wrap` sets those to the mean of the picture around them.
- Nothing in the game changes for a mesh without a picture.

A large creature is written as parts, each a file of its own that exports `default () => mesh`:

```js
export default async () => ({ ...(await parts(import.meta.url, { eel: ['./eel/head.mjs', './eel/body.mjs'] }, { name: 'eelMap', size: 2048 })) });
```

## What a body must have

Wounds are cut into the real triangles while the game runs, so a creature that bleeds has to follow these rules:

- Its torso and limbs are closed solids, also under cloth. A cut opens onto what is inside, not onto air.
- On the torso, shoulders, thighs and head, vertices lie 2 to 3 cm apart. Pass `edge: 0.03` to `make`.
- Every joint runs through the middle of its limb, and limbs stand clear of the body in the pose it is sculpted in.
- Every surface has the detail layer of what it really is. `LAYER_IS` in `src/core/wounds.js` turns layers into matter, and matter decides how it bleeds, burns and breaks.
- The numbers, places and order of the bones belong to the animation. Changing them breaks every move the creature has.
- Bones that are turned half round against each other wring the flesh between them to a thread. No picture of the resting sculpture shows that, so run `node tools/dry.mjs tests/wrung.js --seed 112`.

Thinning a body for the distance eats its thin parts first. `coarse` in `strips.mjs` makes one corner of all those in a cell and keeps the outermost, so that small hardware does not shrink. Pass `sticks: true` for poles, cords and chains. Where the distance really wants less than 95% of the surface, as with a net whose cords show only their outer side, give the mesh `far: true`. That says that you have looked at it from afar and answer for it.

Cloth that moves by itself, such as a cape, has no baked picture. `HeroArt` in `src/actors/heroart.js` sews one when it is needed: wool, oilskin or sailcloth in a cut of your own, with yarn, laid thread, satin stitch, patches, darns, holes and tears. `src/foes/hollow_art.js` has nine of them, one for each diver who wears a cape.
