# Sculpting and baking

Models are written as code in `tools/baker/models/`, one file for each pack. `python3 tools/prepare.py` bakes the ones that have changed. To work on a single model:

```sh
node tools/baker/bake.mjs foe_gleaner
node tools/stage.mjs /tmp/sheet.jpg --mesh gleaner
node tools/stage.mjs /tmp/sheet.jpg --foe gleaner
```

The first command writes `build/foe_gleaner.json` and `.bin`. The second photographs the sculpture from eight sides in the game's own renderer. The third photographs the living creature through its moves. `tools/stage.mjs` also runs a script of your own and needs Playwright.

- `sdf.mjs` holds the shapes. Each one is a distance field with paint and bones. Join them in a `Group`. `k` sets how far a shape melts into the ones before it.
- `mesh.mjs` turns a group into triangles, spends them where the surface bends, bakes occlusion, spreads the bone weights and builds the distant version. `sheet` makes thin surfaces such as cloth, fins and leaves.
- `pack.mjs` writes the format that `src/core/gl.js` reads. Run `node tools/baker/test.mjs` after changing it. It re-encodes every shipped mesh and compares the bytes.

Leave out `bone` for scenery. Mesh and value names must be unique across the whole game. A creature reads its pack through `packs: ['foe_name']` in its `Bestiary.add`, which is also what puts the pack into a release.

Phones draw every triangle several times a frame, for the picture, the shadow and the reflection. The shadow and reflection use the distant version. Aim for 15,000 to 25,000 triangles for a creature that comes in groups and 45,000 for a keeper that fights alone.
