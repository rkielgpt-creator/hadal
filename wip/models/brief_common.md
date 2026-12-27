# Sculpting Ondrel, the Hadal Abbess: read this first

Hadal is a third-person soulslike under the sea. It runs in WebGL2 on phones and PCs, and everything in it is written as code: sculptures are distance fields that a baker turns into meshes with a picture of their surface. Checkout: `/home/user/hadal`. Its owner finds the characters not polished enough and wants them to look like a top studio's work: extremely realistic, rich in detail, unsettling, beautiful. Quality comes first. Cost comes second, but it must still run on a phone.

The main character and four creatures were sculpted afresh today. **That is the bar, and yours should pass it**: look at `/mnt/project-files/models/tolling-hermit-before-and-now.jpg`, `stilt-mourner-before-and-now.jpg`, `brine-chorister-before-and-now.jpg` in the same folder, and `/tmp/w/brief3/bar_hero.jpg`. Now it is Ondrel's turn, the greatest boss of this part of the game, and the most beautiful. Three sculptors work on her at the same time, in the same checkout: one has everything above the collarbones, one the body, the arms and what she wears, one the gown, her tentacles and her staff. Nobody will answer questions while you work: decide for yourself, and look at your own work with the eye of a hard art director. Think of the best creatures of Bloodborne, Elden Ring, Lords of the Fallen and Dead Space, and of anatomy atlases, drowned things in museum jars, reliquaries, mother-of-pearl carving, Haeckel's plates of sea life.

**Keep every idea of the old creature, none of its shapes.** The ideas are strong and players know them; the execution is thin: limbs like tubes, melted detail, wide triangles, holes, everything the same clay. Sculpt from nothing with the libraries. The old mesh (`old()`, `whole()` in `tools/baker/old.mjs`) is for measuring only.

## Read
- `docs/BAKER.md`: the tools, the pictures of surfaces, what a body needs.
- the heads (the long comments) of `tools/baker/sdf.mjs`, `mesh.mjs`, `atlas.mjs`, `parts.mjs`, `tools/stage.mjs`
- the libraries. Read the whole head of each you use; they save you hours:
  `tools/baker/matter.mjs` (what things are made of, and what lies on them: rust, stains, salt, slime, growth, stitches, engraving),
  `tools/baker/anatomy.mjs` (hands, arms, legs, feet, torsos, necks, heads over any skeleton, and skin),
  `tools/baker/drape.mjs` (cloth that has really hung, with torn hems, sewn signs, chains of bones),
  `tools/baker/armour.mjs` (plates bent round a limb, straps, buckles, hinges, `forge`),
  `tools/baker/strips.mjs` (kelp, feathers, fringes, thin things in numbers).
- `tools/baker/models/abbess/frame.mjs`: her bones, how her gown is carried, her skin, nacre, linen and mantle flesh, shared by all three of you. It is mine: do not change it. If you need another shade, wrap its paint (`over(HER(3), { look(t) { … } })`).
- for how parts are written, today's best: `tools/baker/models/foe_hermit/` (arms and hands: `arm.mjs`; living flesh; small things), `tools/baker/models/foe_mourner/` (cloth, lace, wood, silver), `tools/baker/models/foe_chorister/` (faces, membranes), `tools/baker/models/hero/` (`gauntlets.mjs`, `mantle.mjs`).
- `/tmp/w/brief/layers.jpg`: the engine's fine surface layers, nine to a row, in this order: STONE SAND BONE IRON BRASS CLOTH LEATHER SKIN SLIME / REEF WOOD NACRE MAIL KELP ROPE FLESH GLASS FISHSKIN / WAX TAR GILT BARNACLE NET SLAG SOOT VELVET WOOL / IVORY MARROW MOSS LEAF OILSKIN SILVER MEMBRANE PLASTER SCALE, and two that are not on the sheet: LIME 36 (carved limestone) and STEEL 37. `lay` is the index (+64 grain along X, +128 along Z), `scl` repeats a metre.

## Seeing what you do
```sh
cd /home/user/hadal
KEEP=1 STUDIO=1 SIZE=640x800 COLS=4 VIEWS='[[15,5,1],[100,5,1],[190,5,1],[15,5,.3,[0,1.5,0]]]' node tools/stage.mjs /tmp/w/<you>/a.jpg --file path/to/part.mjs
timeout 400 node tools/baker/bake.mjs abbess        # the whole pack, with whatever the two others have by then; parts that did not change are taken as they were
KEEP=1 STUDIO=1 SIZE=640x800 COLS=4 VIEWS='…' node tools/stage.mjs /tmp/w/<you>/b.jpg --mesh abbess      # what was baked (also: tentacle, crozier)
KEEP=1 SIZE=640x800 COLS=6 timeout 300 node tools/stage.mjs /tmp/w/<you>/live.jpg /tmp/w/brief4/up.js    # the living creature in the game, 22 views of everything she does
node tools/baker/check.mjs abbess [mesh]            # what a body needs, measured: far version, open shells, mesh width, layers
```
Your own script for the living creature is shorter and quicker: `/tmp/w/brief4/head.js`, `body.js`, `gown.js` (copy yours into your folder and add views to it).
The stage photographs in the game's own renderer; then Read the jpg. Views are `[yaw°, pitch°, zoom, [x, y, z] looked at]`; a smaller zoom is closer. Yaw 0 looks at the front (the figure faces +Z), +X is its left, Y is up, metres. Always keep `KEEP=1`: one stage stays open and everybody shares it, one picture after the other. `DRAFT=1` paints a coarser picture. Without `STUDIO=1` you see the thing in the game's own light: do that often, because the game is dark, teal and foggy, and forms that look rich in the studio may drown in it. Export `bones` and `poses` from a file to see it bent, `mm = 4.5` for how fine its picture will be in the end (three meshes share one picture of 2048 points a side: about 4.5 mm a point). `export const fine = 1.6` in a part gives it a finer share (2.8 mm), `.6` a coarser one: faces, hands and ornaments finer, insides and undersides coarser.
Look at 640x800 for form, and at close-ups at zoom .08 to .2 for surface. Look at every picture you make.

## How the best results are had
- Three sizes of form: a strong silhouette first, then the middle forms (muscle groups, bones under skin, plates, folds), then small ones. Do not decorate a weak form. Leave quiet areas: detail everywhere reads as noise. Judge the silhouette as a black shape against fog.
- Real anatomy sells horror. Skin is stretched over something: ribs, collarbones, hip bones, tendons, elbows. Look up in your mind how it really is (where the ulna shows, how the sartorius runs) before you invent. Strange things must be built from true ones: joints, sockets, gums, cartilage, scars where one becomes the other.
- Flesh is not one colour: livid below, waxen where it is stretched, violet in the veins, raw at edges, yellow at callus. Roughness varies as much as colour: wet runs beside dull skin. `soft` (light under the skin) .4 to .7 for flesh.
- Hard things have hard edges, real thickness, gaps and overlaps (`k` near 0.001). Soft blends (`k` 0.01 to 0.04) are for flesh only. The usual failing of distance-field models is that everything looks like clay, or like balls and tubes.
- Everything is held on by something: straps, laces, rivets, stitches, roots, skin. Nothing is symmetrical for long.
- Read at 4 to 6 metres in dark water first, then close. That takes contrast between neighbours: pale against dark, dull against wet, warm against the teal of the sea. Give the eye one place to go to.
- Triangles make outlines and whatever stands out more than 3 mm. `fine` makes relief of 0.2 to 2 mm (wrinkles, pores, seams, scratches, stitches), `look` makes colour, dirt, wear and roughness. The detail layer adds what is smaller than a millimetre.
- Colours are as seen on screen, 0 to 1. Real materials lie between .12 and .88; metals between .5 and .95 with `metal: 1`; rust, dirt and verdigris are not metal.
- `make`: `h` is the size of the sampling cells: .003 for hands, teeth and faces, .005 for a torso. The cost grows with the square of it. Always `hue: 0` for a mesh that gets a picture. `join(...)` puts several meshes together, so fine and coarse things can be made apart with different `h` and `tris`.
- Leaves, straps, frills, strings and hems are better made as strips of triangles (`strips.mjs`, `sheet`) than carved from a field: crisp, thin, cheap.
- Keep each part under 20 seconds to bake, better 5 to 10, so that you can look forty times. Split a creature into parts that are files of their own: they bake side by side and are remembered.
- All noise comes from the libraries. No `Math.random`, no dates: the same source must give the same bytes everywhere.

## What a body needs
Creatures are cut open and cut apart in this game: every blow leaves its own wound, laid into the body's vertices and pictures, and limbs come off along a real cut.
- **Bones stay as they are**: number, order, places at rest, grips, and every named value in the old pack. The animation is written against them. A joint goes through the middle of its limb. Elbows, knees, wrists, hips and shoulders must bend 120° without collapsing: weights spread over 6 to 10 cm, edge loops close together there.
- **Flesh is closed.** Torso, limbs, neck and head are closed solids that go on under the clothes, so that a cut shows a full cross-section. Cloth is a closed thin sheet of its own above them. Limbs do not touch the body or each other at rest (2 cm of water between them).
- **Mesh width** on torso, shoulders, upper arms, thighs, neck and head: vertices 2 to 3.5 cm apart (`edge: 0.03`). Forearms and shins 3 to 4 cm. What cannot be wounded (deep inside, cloth tails, weapons) may be as coarse as its shape allows.
- **The right detail layer on every face**: the wounds ask it what they are cutting (SKIN bleeds, CLOTH tears, IRON is scratched).
- **The far version** (`tris2`): the same body with fewer triangles, at least 95% of the surface area, nothing left out, glowing parts included. The shadow and the reflection are cast by it.
- Loose things (kelp, cloth ends) that hang on a hard bone get less than half of their weight from any one bone of the body where they stand away from it.
- At most 255 different shapes with paints of their own (`ats`) may go into one joined mesh.
- **What glows is a mesh of its own** (`join`), or the far version loses it. Glow (`glow` in a paint) is lit in her own colour by the game: pale blue at first, red in the second half of the fight.
- `m.mat[i * 4]` is how much of the sky's light a vertex sees, 0 to 1. Dark smooth things that face upward take on the whole green sky and look like tin: `dim(m, (p, n) => …)` in frame.mjs holds it back.

## Faults in the libraries that you must work round
- A paint goes into a shape as `{ paint: NACRE(2), bone: 3 }`, not spread into it, or you get grey clay.
- A wall thinner than 2 × `h` comes out in shards. Make thin plates solid behind, thicken them inward, or make them of `sheet`s and strips. `make()` also leaves open edges where thin fingers part: `check.mjs` counts them.
- `thin()` folds rings, cords and buckles flat, tears holes when `edge` is too small, and drops small glowing things. Use `coarse()` (strips; `sticks: true` for ribs, cords, chains) or `blocks()` (armour) for the far version, or lay it by hand (a `sheet` with fewer rows).
- `strips()` with `sparse` and `under: 2` keeps only the front face in the far version.
- `make` streaks the grain where materials with different `scl` meet: use `grain()` or `forge` from armour.mjs.
- `lathe` with `warp` and `reach` is slow unless you give its own `far`. `limb()` ends bulge by the larger radius of the profile. A painted `cut` needs a `bone`.
- `anatomy.head()` is doll-like and shoulders come out too smooth: use them as a base and sculpt over them. Hands, arms and feet are good; the shapes of `hand()` reach past the balls they name (leave 12 cm of air round them when you cut up space yourself).
- `V.mul` with a colour instead of a number gives black.
- `stage.mjs --file` shows no baked picture when a module returns several meshes: `join` them.
- Cloth laid over pleats wads up: lay it over a smooth outline instead.
- The silver layer blotches: tin and silver look better with the brass layer.
- Part paths in the pack file must be literal strings in quotes. The pack file `tools/baker/models/abbess.mjs` is mine: your part files keep their names, and each returns one mesh.
- Editing a part while a bake of yours is reading it poisons its remembered copy: wait for your bake to end.

## House rules
- Touch only the files your task gives you. Others are editing theirs. What they have made so far is in the pack each time you bake; where they have not come yet there are pieces of the old mesh as stand-ins. If a bake fails in a file that is not yours, wait two minutes and try again. If you find a fault in a library, work round it and write it in your report. Do not run git. Do not start other agents. Do not stop programs you did not start (never pkill node or chromium).
- Scratch files and pictures go in `/tmp/w/<your name>/`, never in the repository.
- The machine has 4 cores for everybody: one heavy command at a time, no loops that render dozens of pictures. Give every command a `timeout`.
- Code style of the repository: dense modern JavaScript, single quotes, two spaces, comments in plain English that say why, in the voice of the files around it. Do not run prettier. Name things for what they are.
- Do not send messages to anybody and do not use the project's chat, checklist or memory tools. Your final answer is your report.

## How to finish
Get a complete, plain version of everything standing in the first 25 minutes, then work in rounds: build, look, write down the five weakest things you see, fix them, look again. Do at least eight rounds after the first complete version, and look at the living creature (`--foe`) at least three times: what looks good at rest may tear when it moves. Save working states often: your files in the repository must bake at any moment. `date -u` tells the time; when your deadline comes, finish the round you are in, write `/tmp/w/<your name>/NOTES.md` (what is unfinished, how things hang together) and end with a report of at most 30 lines: what you made and where, numbers (triangles near and far, seconds, what check.mjs says), what is still weak, and the paths of your best pictures.
