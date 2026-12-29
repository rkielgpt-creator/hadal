# The ground

The ground of a room is one mesh, and its shader is the `TERRAIN` part of `FS_MAIN` (src/core/shaders.js). It has three coats, from below:

1. **The base.** `terrain.mat` in the region's definition: a surface layer from `LAYERS` (src/core/textures.js), `matScale` tiles to the metre. Its colour comes from `terrain.tint` through the vertices.
2. **The rock.** `terrain.rock`, another surface layer. It shows on slopes and wherever its hollows are deeper than those of the base.
3. **What lies about on it.** `terrain.coat`: leaves, pebbles and shells, crockery and fish bones, clinker.

```js
coat: {
  m: 'litter',   // a layer from COATS up: litter, shingle, wrack or cinder
  s: 0.62,       // tiles to the metre
  much: 0.46,    // how much of it there is, 0 to 1
  drift: 1,      // how unevenly it lies, 0 for the same everywhere
  hues: [['#17110f', 0.9], ['#40261a', 0.78], ['#6b5a22', 0.66], ['#b9822c', 0.55]], // four colours, each with its roughness
},
```

It is heard as well: a step on `litter` plays `underLitter` wherever some of it lies, so a new coat needs a sound of that name (docs/SOUND.md). If the noise by which it is spread changes in the shader, change `Snd.lies` in `src/audio/wild.js` with it.

It gathers in hollows and at the foot of whatever stands there, because the mesh is darker in those places, and it stays off slopes and rock.

## How a coat is painted

`FS_DETAIL_H3` paints whole things and not a surface: a leaf, a shell, a sherd, each somewhere in a cell of a grid. `NEAR(n, seed)` goes through the nine cells round a pixel, and a thing may reach one cell far from its middle. Every thing has a rank in the heap. The highest covers the others, and its rank is what the texture stores in `b`:

- over 0.2 it is a thing, and the number is its rank. The shader draws the line somewhere between 0.2 and 1, so a thin scatter shows a few of them whole and a drift shows them all;
- under 0.2 there is only the shade that things throw between them, weaker for things of a lower rank, so that a thing which is left out takes its shade along.

`a` is a colour, a place between the first of the four `hues` and the last. That is why these layers keep it as it is when they are made smaller, where the others remember lost relief as roughness. Where a piece is smaller than a pixel the line means nothing any more, and the ground takes the average colour by how much lies there.

To look at them without the game, paint one layer on a flat square and light it: that takes seconds, where a room takes a minute.
