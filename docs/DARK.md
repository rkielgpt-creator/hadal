# The dark

He can cover his lantern with his cape. Foes then see him late, his first strike staggers whoever had not noticed him, and he can slip away from a fight. Things show in the dark that nobody sees by lantern light: the glow of the water he stirs, and wild lantern jellyfish. `src/game/dark.js` has the rules and all their numbers (`DARK`).

## The button

A tap of the flare button is what it always was. Held for 0.22 seconds with nobody near who knows of him, it covers the lantern instead, and there is no flash. In a fight the flash comes first, because it has to parry, and the cape after 0.42 seconds. Pressed again, the lantern is thrown open and reaches 1.35 times as far.

A strike, a throw, a drink and a blow bring it out as well, and so do a rest, a journey, a cut scene and drowning. A strike brings it out only just before the blade bites, so the light is no warning.

## What they notice

`Dark.vis` runs from 0 to 1: how well he can be seen. A foe has `DARK.sight` (0.48) of its range left for one who carries no light, and half of that again once he has stood still for 0.6 seconds. Running, rolling and striking give him away, and so does the light of a lamp that falls on him. Fish oil, lava and candles all count; the light of the sea does not.

A creature needs nothing for this. If one should see better or worse in the dark than others, say so in its mind: `eyes: { range: 14, wide: 1.9, dark: 0.6 }`, as the Haul Hound does, which goes by smell.

- One that lies in wait (`dormant`) comes out at 0.36 of its distance, and does not know where he is when it does.
- `Dark.noise([x, y, z], metres)` makes every foe within reach go and look. Whatever breaks calls it. `Dark.seek(foe, place)` sends one.
- In a fight a foe loses him after 1.7 seconds without seeing him, if he is more than 3.4 metres off. It goes to where it saw him last, looks about there for 7 to 11 seconds, and gives up. Keepers never lose him.
- Raised out of the dark, the lantern makes every ordinary foe reel that looks at it from less than 5.2 metres.

The eye over a foe (`src/ui/wary.js`) opens with `mind.alert`. It is only there while the lantern is covered.

On the bus: `dark` when he covers it and uncovers it, `ambush` when a strike out of the dark lands on one that did not know of him, `lost` and `dazzled`, each with the foe.

## Light in the water

`src/core/stir.js` keeps sparks in the water and marks on the ground, both in one small float texture of which only the new rows are sent. Nothing is kept or drawn while the lantern is lit (`Stir.k` is 0). `Stir.water` leaves a spark, `Stir.mark` a mark, `Stir.burst` many sparks at once. Its colour is the region's own: `stirC` in `LOOK` (`src/game/air.js`).

## Wild lantern jellyfish

`src/game/wild.js` is how they live and `src/core/medusa.js` what they look like. A room gets some when it is entered, from its own seed: the same ones in the same place each time, away from lamps and from the road. The Lantern Nursery always has nine.

They lie shut on the ground while there is light, and rise one after the other when it is dark. They come to him when he stands still. A grown one fills his flask by one drink, once until he rests. If he runs or strikes close by they flash, all of them, and foes within 12 metres come to look. After about nine seconds in the dark they are out again.

They are not sculpted. `medusa.js` makes one mesh for those that are near (4,076 triangles) and one for the rest (660), and the card works out the beat of the bell and the swing of the threads from thirty-two numbers for each of them.

## What it costs

With the lantern lit, nothing. In the dark, with nine jellyfish out and after a minute of running about, a picture took 678 ms on the software renderer and 645 ms without any of it; the rules take less than 0.05 ms a frame.

`node tools/dry.mjs tests/dark.js --seed 112` tries all of it. `MODE=rooms SNEAK=1 node tools/dry.mjs tests/balance.js --seed 1` lets the scripted player sneak: it surprises somebody in four fights of ten, and loses as much life in a fight as one who walks in with the lantern lit.
