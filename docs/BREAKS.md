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

## Thrown

A tap of the anchor breaks a thing. Pressed again and held while the anchor is on its way, the anchor bites it, and he hauls it in, swings it round and throws it, as he does with a light foe (`src/actors/flail.js`). `src/game/wares.js` is that: a `Ware` is a body of the wreck that looks like a foe to the chain, and to nobody else. A kind can be thrown if it has `haul`, with a few words for each of its things:

| Word | |
| --- | --- |
| `m` | how heavy, where 1 is a grown man. Heavy things are slower to swing, and strike harder |
| `tough` | how many bodies it goes through before it bursts. Being thrown at one counts for two |
| `soaks` | what goes over whoever is near when it bursts: `oil`, `water`, `melt` or `coals` |
| `r` | how far past its own size that reaches (1.15 m) |
| `drips`, `embers` | what runs out of it while it goes round, and whether it trails sparks |
| `fine`, `shards` | it is of clay and goes to splinters, and how many of them stay in whoever it bursts on |
| `loose` | parts of that kind lie in it, and fly out singly |

Give the kind `called` as well, the plain name that the notice on the screen uses.

What comes of it when it bursts:

- **`src/game/soak.js`**: oil stays on a body for up to 26 seconds, and any fire sets it alight: his raised lantern, his burning anchor, a candle, coals, burning ground, another who burns. Then it burns for three to eight seconds, loses 8.5 life in each, forgets him sooner or later, and runs for water or rolls on the ground. Keepers burn for less and keep their heads. Water washes oil off and puts out fires and lamps. How it looks is in `src/core/soak_glsl.js`.
- **`src/game/stuck.js`**: a few of the pieces that broke off are cut down to slivers and stay in the body, each in a wound of its own. They ride on the bone they are in until a heavy strike shakes one out. They only go into what is soft (`MATTER[…].hard`).
- **`src/game/cling.js`**: the crabs and eels of a basket take hold of whoever it bursts on, nip and bite, and let go after a few seconds. As long as that is new to it, the creature thinks of nothing else.
- **Who sees it coming** may be gone before it is there, or take it on what it holds (`evade` and `wards` in [FOES.md](FOES.md)).

`node tools/dry.mjs tests/wares.js --seed 112` throws every kind of thing at somebody, and checks what it does to them. A new kind needs a room in its `ROOMS` list too.

## Thrown at him

Foes do it too ([FOES.md](FOES.md)). `src/game/hurled.js` is his side of it. He has about a third of a second for each of his answers. The numbers are in `HURLED`:

- **A light strike**, the anchor or the whirling chain breaks it in the air before him, and what is in it does not reach him.
- **A heavy strike** sends it back whole, to whoever threw it.
- **The raised lantern** bursts it a metre and a half away. If there is oil in it, the oil burns in the air and on the ground between them.
- **The anchor, pressed again and held**, catches it, and from then on it is his to throw.
- **A roll** goes under it.

Otherwise it bursts on him: 5 to 16 life, and what is heavy makes him stagger. What was in it stays on him, with the same three files as on a foe. Oil waits for a flame, his own lantern if he raises it, and burns for two to four seconds. Crabs and eels pinch. Water puts out his burning anchor. A roll takes off half of the oil and the fire and all that has claws. None of that takes the last of his life, only the blow does.

## A new kind

1. Cut the finished prop into parts. `Cleaver` in `tools/baker/cleave.mjs` parts a mesh along torn faces, so its pieces look like the whole one until the first blow. `Wreck` in `models/_crack.mjs` gives each part a bone and finds out which of them touch.

```js
const C = new Cleaver(whole('env', 'candles'));
C.cut({ n: [1, 0, 0], d: 0.1, tear: crumble(3) });
for (const p of C.pieces()) W.part({ kind: 'candle', mat: 'wax', hold: 0.5 }, M => M.piece(p, { fresh: WAX }));
```

2. Name it in `breaks_kinds.js` with `Break.add`. The top of `breaks.js` explains every word. `caps` are what a blade can meet, `solid` is where the room keeps people out because of it, and `holds` says what comes out.
3. If no room has the prop yet, `beside` sets it down next to one that is there. `about` sets a few more down in every room of a region where one fights, so that there is something to throw. Both go by the room's own seed, so they stand where they stood when he comes back. Never change a room's `build` for it: that reshapes saved worlds.
4. Add a room that shows it to `ROOMS` in `tests/breaks.js`. The test fails without one. It strikes the new kind, waits until everything lies still, and checks that it comes back after a rest.
5. If it does something a player can use, give it `tells`, a line for the handbook.

What is alive in a thing (crabs, eels, herring) is a part with `in: 1` that others turn on. `Inside.free` lets it out and `Alive` moves it.

## What it costs

A thing that nobody has struck costs nothing. A broken one is one draw. While its pieces fly, a cask takes about 0.2 ms of each picture on the machine this was written on, for three seconds. Pieces that lie still take none. A thing on the chain is one of those bodies and no draw of its own, and so are the slivers and the crabs. Oil, water and fire on a body are a few lines in the shader that draws wounds. A body nothing has been poured over never sees them.
