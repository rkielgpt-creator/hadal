# Undergrowth

What is small and alive on the ground: sea-grass and feather stars in the Shoal, wrack, plumose anemones and dead man's fingers in the Parish, ferns and glowing bladders in the Kelp, tube worms and sulphur in the Foundry. It comes up as the lantern reveals the ground, sways with the current, gives way to whoever walks through it, and lies down under a blow.

Three files:

- `src/gen/undergrowth.js` decides where it grows. It runs with the generator, in the worker.
- `src/core/plants.js` says how each kind is made, how it looks and how it behaves.
- `src/core/undergrowth.js` draws it.

## Where it grows

A region lists its kinds, eight at the most:

```js
undergrowth: [
  { kind: 'fern', n: 9, patch: [0.12, -0.18, 0.35], zone: [0.4, 1, 1], foot: 0.9, y: [0.02, 9], s: [1, 1.9], low: 0.62 },
],
```

`n` is how many there are to the square metre in the thickest part of a patch. Whatever else a line leaves out is taken from `GROWS` in `src/gen/undergrowth.js`, where each word is explained: how large its patches are, how much of it stands in the middle of a floor and how much along its edge, how much it likes the foot of a wall, how high and how steep it goes.

A place is chosen by a number made from where it is and from nothing else. The dice of the rooms are not touched and nothing is saved, so a kind can be added or changed without disturbing anybody's descent. Nothing grows inside of what is solid or on paving. In the middle of a floor it stays low (`low`), because that is where people fight.

The hand-made first level does not come out of the generator, so `Undergrowth.home` works out its places after it has loaded, a slice at a time.

## How it is drawn

Every plant, shell and crystal is a bundle of twelve ribbons of four pieces, 96 triangles, or six ribbons of two pieces, 24 triangles, when it is far off. A ribbon is a bow: it stands in one spot, leaves it at an angle and bends by so much over its length. The vertex shader works out the bow, so a blade bends and does not shear, a fern can lie rolled up and unroll, and a worm can go back into its tube.

All bundles have the same corners in the same order. What makes one a fern and another a mussel is read from a texture, one row for each form of each kind. So one call draws everything near by and one more the rest, however many kinds there are. It has no part in the shadow map or in the reflection.

Light is worked out at the corners, all of it: the sea's with its shadows and bright nets, the lantern's, that of every flame, and what shines through a leaf from behind. A pixel only adds the pattern and the wet highlights.

`Undergrowth.reach` says how far it is drawn at each level of quality, and `Undergrowth.most` how many triangles it may use: 16,000, 40,000 and 110,000. From each place it takes the share that keeps to that. The plants of a patch have an order, and those at its end shrink away first.

## A new kind

Add it to `PLANTS`: colours at the root, in the middle and at the tip, how much light comes through, how it sprouts, and `make(b, c)`, which lays the ribbons:

- `b.ribbon({ p, a, len, lean, bend, w })` is a flat one: where it stands, which way, how long, how far from upright, how much it bends, and half its width at `t` along it.
- `b.turned({ …, r }, m)` closes `m` ribbons to a stalk, a shell or a crystal with the radius `r`.
- `b.bow(o, t)` is where the bow `o` is at `t`, for a twig to grow from. Give the twig `hold`, so that it rides along when the stalk moves.

`b.fine` is false for the coarse bundle, which wants fewer and wider ribbons.

`shy` closes it before whoever comes near, `wakes` keeps back a part of its glow until then, and a `push` below nothing makes it reach for him.

`Undergrowth.clear(x, z, r)` leaves nothing standing within `r` metres, for what is set down after its room was made. With a fourth number it burns away in so many seconds. `Scald` does that wherever oil, coals or metal lie on the ground.

A new kind also needs a sound, or it is the only thing on the ground that makes none: `thruFern` is played when somebody goes through ferns, `treadMussels` when a foot comes down on mussels, `shyPlumose` when it draws itself in, `wakeLampweed` when it lights up (docs/SOUND.md). `node tests/sounds.mjs` names the kinds that have none.

`node tools/dry.mjs tests/undergrowth.js --seed 112` checks where it grows and what it costs.
