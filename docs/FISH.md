# Fish

Something swims in every region: `src/world/fish.js` is how they live, `src/world/fish_body.js` what they look like. Nothing in the game depends on them, and they throw dice of their own, so a seeded game plays the same with them and without.

A region lists them:

```js
fish: [{ kind: 'candle', n: 96, schools: 4, cruise: 0.55, ring: [1.2, 2.3], lure: 0.6 }],
```

`n` is how many there are at the Balanced quality (0.6 of that at the lightest, 1.35 at the best). Whatever else a line leaves out is taken from `SWIM` in `fish.js`, where each word is explained: how fast they go, how high, how far they keep from one another, from walls and from the lens, and how near they circle a light. One entry is one draw call in the shadow, one in the reflection and at most two in the picture, however many fish it has.

## What they do

- They swim in schools round a point that wanders where he is going. A school that falls behind the camera turns up again ahead, out of the dark.
- When he stands still they come and circle his lantern, the biggest school first. A lamp or a flame draws them now and then (`lure`).
- They part round him, bolt from a blow, a flare, a death or a slam, and carry each other along when they do. When a fight starts they bolt from it, and while it lasts they keep to the edge of it.
- They keep away from every foe, and furthest from one that lies in wait. The handbook tells the player so.

To make them bolt from something new, call `Fish.scare([x, y, z], metres, how much)`.

They can be heard: a school close by flutters, bolts with a slap of tails, and a ray is heard once for every beat of its wings. `src/audio/wild.js` reads all of it from the swarms, and a new kind gets its pitch from its size.

## A new kind

Add it to `FISHES`. For an ordinary fish give `top`, `low` and `wide`, its outline above, below and across at so much of its length, then `fins`, `tail` and the colours; `glow`, `lit`, `womb`, `lamps`, `gems` and `bars` are for what shines or is painted on it. With `wings: true` it is a ray: `front`, `rear` and `thick` along a wing, and `tail` for the whip. Each kind has a fine body for near by and a coarse one for the rest.

`node tools/dry.mjs tests/fish.js --seed 112` checks how they behave in every region that has some.
