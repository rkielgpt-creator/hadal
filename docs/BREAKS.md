# Things that break

Casks, pews, jars, candles, baskets, boats, crucibles and moulds can be broken where they stand. A room puts such a prop down whole, as it puts down everything, and it is drawn with the rest. At the first blow the whole one is hidden (`Batches.hide`) and a twin made of its parts takes its place and comes apart.

- `src/game/breaks.js` knows the props of a room, what strikes them, and what is left of them. It also holds the oil on the ground.
- `src/game/breaks_kinds.js` has the twelve kinds and what comes out of each.
- `src/core/wreck.js` is the falling: bonds, footing, loose pieces and the heap they make.
- `tools/baker/models/brk_*.mjs` are the parts, one pack for each region.

## What happens to one

- **Everything that strikes counts.** His blade, the anchor thrown or whirled, a foe's weapon, a body thrown into it, a load from overhead, the end of a leap. A roll goes through whatever is `light`. A sprint, his or a foe's, goes through whatever is `frail`, so that nobody is stopped dead by a jar.
- **He turns to it.** With no foe near, a strike aims at the nearest thing before him (`Break.before`) and he stoops to what is low (`Motion.stoop`). The anchor does the same.
- **It breaks where it was struck.** A blow wears down the bonds round it. What still hangs together and has its weight over its feet stays. The rest falls as separate bodies, and a piece that lands hard breaks again.
- **It lies there until he rests.** `n.flags` keeps that it is broken, and `Break.past` how it lies. That lasts as long as the game runs. After a reload its place is empty until the next rest.
- **There is room for 600 parts at once.** When that runs out, the thing farthest away is cleared and laid down again as it was when he comes back.

## A new kind

1. Cut the finished prop into parts. `Cleaver` in `tools/baker/cleave.mjs` parts a mesh along torn faces, so its pieces look like the whole one until the first blow. `Wreck` in `models/_crack.mjs` gives each part a bone and finds out which of them touch.

```js
const C = new Cleaver(whole('env', 'candles'));
C.cut({ n: [1, 0, 0], d: 0.1, tear: crumble(3) });
for (const p of C.pieces()) W.part({ kind: 'candle', mat: 'wax', hold: 0.5 }, M => M.piece(p, { fresh: WAX }));
```

2. Name it in `breaks_kinds.js` with `Break.add`. The top of `breaks.js` explains every word. `caps` are what a blade can meet, `solid` is where the room keeps people out because of it, and `holds` says what comes out.
3. If no room has the prop yet, `beside` sets it down next to one that is there. Never change a room's `build` for it: that reshapes saved worlds.
4. Add a room that shows it to `ROOMS` in `tests/breaks.js`. The test fails without one. It strikes the new kind, waits until everything lies still, and checks that it comes back after a rest.
5. If it does something a player can use, give it `tells`, a line for the handbook.

What is alive in a thing (crabs, eels, herring) is a part with `in: 1` that others turn on. `Inside.free` lets it out and `Alive` moves it.

## What it costs

A thing that nobody has struck costs nothing. A broken one is one draw. While its pieces fly, a cask takes about 0.2 ms of each picture on the machine this was written on, for three seconds. Pieces that lie still take none.
