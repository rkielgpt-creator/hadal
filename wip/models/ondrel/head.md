# Ondrel's head: notes of the sculptor

All in `/home/user/hadal/tools/baker/models/abbess/`: `mask.mjs within.mjs neck.mjs ruff.mjs shells.mjs ring.mjs`. Copies of the last state: `/tmp/w/ab_head/save2/`.

## How it hangs together
- **One face, used three times.** `features(x, y, o)` in mask.mjs is a woman's face as heights over a plane, in centimetres of a life-size face (1 cm = `S` = .0303 m of hers; x sideways, y 0 at the eyes, z 0 at the root of the nose). The mask is it, its inside is it in negative, the sleepers in the shell are small copies of it, and the face within is it again: narrower, lower, older (`old`, `nose`, `shut`, `breath`, `eye` are the switches). Change a feature there and all follow; within, neck and ring then bake again (they import from it).
- `Map2` keeps such heights in a table and answers `d(x, y, z)`; it is read through nine points, or a polished face shows the grid.
- **Mask.** `shellMaps()`: outside (growth lines, flakes, graver strokes, cracks, collars round pearls), inside (thickness .262 cm units = 8 mm, scar, sleepers from the table `SLEEPERS`: how far out, height, size, turned, depth, face or body). The horn on the rim is a second skin .7 mm proud (`HORNY`), so that it does not shine like nacre. `thread()` is laid along the finished edge of the left half. `scl: 1.6` on the nacre layer gives the slow pale colour; 7 to 11 gives a mottled one, gaudy in red light.
- **Within.** `DEEP` is how far the flesh lies behind the shell. `lids()` is a strip of its own that lays the wet edge of the lids: from the field alone the slit was ragged. The iris is kept round by `bend` in `eyeball()`. Frill: `MANTLES`, three folds as [root, edge] measured in from the rim of the mask.
- **Neck.** The coif is hollow in front (`cut` with `rimAt`), or it would hide the face within when the mask opens. Weights: 3 at the chest, 4, 5 in the coif.
- **Ruff.** `T.way` lists every corner of a tier; pleats at the back have four corners instead of six.
- **Ring.** Laid triangle by triangle (`Heap`); `fish(H, f, L, kind, seed)`.

## Measured
- near / far triangles: mask 2507/511, within 2794/570, neck and coif 1331/231, ruff 2192/510, shells 1624/348, ring 2992/803 = 13440 / 2973.
- The far total is 470 over the 2500 of the brief: the game shows the far version from about 7 m, and with fewer the ring lost its fish bones there.
- Veil: nearest 3.4 cm (a strand of hair), 7 cm for the coif, 12 cm for the mask. Ruff to the finger ends 27 cm; its lowest edge over the stole y 3.65.
- Flesh to the closed shell (nearest distance, not straight back): see the end of this file.

## Weak
- Straight back from the shell the face is 16 mm (chin) or more behind it, 2 cm at the outer corner of the eyes, 6 cm at the nose. Sideways it is nearer: the underside of her nose is 5 mm from the inner wall under the mask's nose. The folds of the frill lie only 6 to 10 mm behind the rim, less than the 1.5 cm asked: they are what lines the shell. Nothing goes through.
- In the red light of the second half the inside of the halves goes orange; the sleepers read at 2 to 4 m, not at 7.
- The neck is plain between ruff and band; cords and hollows are there but low.
- The two ears of the scallops exist only on the top one and lie under the ruff. Barnacles on her left middle shell sit half under the strap.
- The hinge has teeth on the shell's side only.
mm to the shell, x, y, z, layer, shell z there
4.25  5.71  2.68  -2.36  18.00  -2.14
4.69  0.34  -4.25  -0.67  18.00  1.49
4.80  2.94  6.90  -1.61  18.00  -1.40
5.54  -0.67  7.33  -1.51  18.00  -1.27
6.18  -5.33  -1.64  -2.06  18.00  -1.74
6.20  5.54  -1.77  -2.31  18.00  -2.02
6.68  -5.08  -3.92  -2.60  18.00  -2.25
7.24  -4.47  6.21  -2.24  18.00  -1.85
7.61  -4.70  -5.94  -3.09  18.00  -2.68
8.43  5.49  4.47  -2.54  18.00  -2.01
8.47  4.68  -0.51  -2.09  18.00  -1.35
8.58  -1.54  -9.94  -1.03  18.00  -0.50
9.27  -4.44  -0.55  -2.03  18.00  -1.67
9.84  -0.59  -4.10  -0.56  18.00  1.53
under 15 mm 245 under 8 mm 29 pierced 0 of 2043
