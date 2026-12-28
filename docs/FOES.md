# Building a creature

A creature is three things: a sculpture (`tools/baker/models/foe_NAME.mjs`, see `BAKER.md`), a class (`src/foes/NAME.js`) and a line in a region. Copy the nearest one that exists:

| Body | Copy | Kit |
| --- | --- | --- |
| Four legs, quick, hunts in a pack | `hound.js` | `Beast` |
| Something that hangs together rather than stands: ropes, a net, what swings in it | `gleaner.js` | `Beast` |
| Arms, a mouth, something on a rod, cloth | `widow.js` | `Beast` |
| A person's hands with something long to hold, falls and gets up | `mourner.js` | `Beast` |
| A person with a weapon | `sisters.js`, `hollow.js` | `Walker` |
| A person in living cloth, with light that runs over it | `fencer.js` | `Walker` |

`Creature` (`kit_creature.js`) is the whole life of a foe: it notices, fights through its `Mind`, plays moves, is hurt, broken open and killed. `Beast` (`kit_beast.js`) adds a skeleton and dials of your own. `Walker` (`kit_walker.js`) adds the human rig.

## A Beast, from the top

1. `const D = new Dials({ y: 1, neck: [2, 'deg'] })` names every number a pose has. A dial is worth having if a key will move it.
2. `D.clip(name, seconds, base, keys, facts)` makes a move. A key holds only the dials that change. Put the first and last keys on the stance.
3. The constructor hands `super` the stats, `mesh`, `bones`, `dials`, `stance` (the pose it stands in), `ease`, `moves`, `loose` (springs: `[stiffness, damping]`) and `feet` (`homes`, `phase`, `stride`, …).
4. `shape(P, dt)` turns the finished pose into bones: `K.root`, `K.T[i]` for a shift, `K.bend(i, nod, turn, tilt)`, `K.fk(a, b)`, then `K.limb(a, b, c, W, pole)` for each leg and arm, then the `Tail`s.
5. `weapon(m)` gives `[a, b, radius]` in the world, or a list of them. `caps()` is what a sword can find, and the top of it is how high the picture has to reach ([Camera](CAMERA.md)). `core()` is its middle and `lockP()` where the mark of the lock sits.
6. `standing(B, dt)` is breath and fidgets. `over(P, dt)` is for what happens during a move: `this.at(t, 'key', fn)` runs once.
7. `glow(dt)` and `lights(L)`. One light at most, and only if it means something.

## Where a Walker's hands and weapon may not go

Give a `Walker` `bulk` and it knows how thick it is: its fists, forearms and weapon go round its own body whatever the pose says, and nothing it holds goes into the floor. `bulk: {}` is the hero's build. `{ size, trunk, head, thigh, shin, arm, fore, fist, blade }` are radii in metres, and `size` multiplies them all. Then tell its `rig` about the weapon:

- `held: true` in the constructor when the weapon is a mesh of its own. Draw it at `rig.swordP`, `rig.swordQ`. Left out, hand and weapon are one sculpture, and the wrist does all the turning.
- `rig.long` and `rig.butt`: how far it reaches from the fist, to its point and to its other end. `rig.wide`: how thick that point is, or, with `rig.belly`, how thick it is that far along. `rig.guard = [u, r, w]`: `u` along it something stands out, `r` on the edge and `w` to the flat side, and it lies flat when it is on the ground. `rig.dig`: how deep it may bite, so make it larger while a slam plays.
- `rig.slide`: how far it has let the shaft run through its hand, more in front (above 0) or more behind. A staff that is swung wide has to be held by its foot, or the other end goes through its owner, and the fists have to go before it. `rig.two` and `rig.grip2` close the left hand on the same shaft. The sweeps in `abbess.js` do all of that.
- `fall: { ends: [{ b: 13, p, r, firm: 1, heavy: 2 }] }` for a blade that is part of the hand: `p` is its point in the rest pose. What is only held needs nothing.
- `getUp: { low, free }`: which way a long shaft points while it gets up, and what it lets go of until it stands.

Its feet stand where `ease` and `stance` have them (`lf`, `rf`, `lfR`, `rfR`), so noticing you is a step. In a move that covers more than 6 metres a second they leave the ground and go with the body.

`WHO=NAME SHOW=12 node tools/dry.mjs tests/carry.js --seed 112` plays every move, every blow against it, its falls and its getting up, and lists what is inside what, and for how long.

## Arms for a Beast

`K.limb` is enough for a leg or a claw. For a person's two arms with hands that hold things, use `Arms` (`kit_body.js`), as `mourner.js` does. It is the solver people have, on a `Skel` whose first bones come in a person's order.

1. `new Arms(sk, [[grip, along], [grip, along]], room)`: for each hand as it was modelled, the middle of the fist and which way a shaft runs through it. `room` is how near the spine an elbow may come.
2. Each frame set `yaw` and `floor`, and fill `bulk` with what the arms go round: `B.clear()`, then `B.put(a, b, radius)` for the trunk, the head and whatever hangs in the way.
3. `reach(i, G, dir, pole, dt, hold)` puts a fist at `G` round a shaft that runs along `dir`, and returns where it got to. If the arm was too short, take the shaft there. `hold` 0 is an empty hand. Let `pole`, the way the elbow points, turn partly with the chest, or it goes into the ribs when the creature bows.
4. `lay(i, q, { at, p, way, r })` then turns an open hand to `q`, as far as a wrist bends, and moves the arm until point `p` of the hand is at `at`. A hand that rests on something for longer than a moment should be pinned to it like this, not given a place in the pose.

Elbows stay off the floor by themselves. `sk.raise(a, b, c, y)` does the same for a knee.

A weapon longer than its owner needs a plan for the end nobody is looking at. `B.press(tip, end, radius, out)` says how far a shaft has to stand aside to clear the body.

`SHOW=20 node tools/dry.mjs tests/mourner.js --seed 112` is the Mourner's version of `tests/carry.js`. Both are built on `tests/kit/tubes.js`, which turns a mesh into something that can be asked how deep a point is inside it.

## Four legs

A dog goes on its toes. What looks like a knee bent the wrong way is its heel, and its real shoulder is a blade that only muscle holds to the neck. `Paws` (`src/foes/kit_paws.js`) walks, trots and gallops a body like that. `hound.js` is the example, and its first lines say what everything means.

1. Model each fore leg with a blade, two long bones, a paw and toes, and each hind leg without the blade. In the constructor: `new Paws(this.sk, this.steps, { legs, spine: [hips, loin, back, chest] })`, with the feet in the order left fore, right fore, left hind, right hind.
2. `gait(dt, speed)` in `over`, `back(dt, { front, rear, arch, side, … })` and then `legs(dt, { hang, set, fold, lie })` in `shape`. Ask for the heights of withers and hips, not for a pitch: the spine then bends as it likes and the legs still reach.
3. `pace()` says how fast it goes over the ground. If a lunge carries it further than its own speed does, say so there, or its feet are left behind and catch up in a shuffle.
4. In a move the feet belong to the ground unless the move says `paws: true` (a flag of the hound's own, read in `footing`). Then each key says where every paw is, `[out, up, forward]` from where it rests. A whirl, a leap and a brace need it.
5. `hang: [1, 1]` gives the legs to the body, for lying down and for being carried. `lie` keeps knees from standing up like tent poles while it is down.

Film a gallop from the side, frame by frame. Both hind feet, both fore feet, and twice in the air: if it never gathers and never stretches it is a table on wheels.

**What is thrown on a line.** The hound's head is a bone that stops following its neck: `offNeck` gives it a place, a speed and a turn of its own, `whereabouts` says what it is doing out there, and `payOut` lays the line between them into a row of bones that is only taken (`R.takeRow`) while it is out. Give the row back in `dispose` and wherever the creature may be cut short, and ask `R.rowsFree()` before the move is chosen. `tests/hound.js` counts them. On the way home the line may only get shorter, or whoever is on it is let go of and caught again.

**What it does when it is alone.** Poses for rest cost nothing and are what people remember: a sit, a sleep, a stretch. Lay them over the others in `standing`, each with one number that eases from 0 to 1 (`sits`, `curl`), and let `rouse` get it up out of them.

## What hangs from it

Skirts, coat tails, hair, a plait, a bunch of keys: `Hangings` (`src/foes/kit_hang.js`, its first lines say what everything means). `sisters.js` is the example. A skirt is chains of four bones round the hips, tied to their neighbours. Eight of them fold like wool; four look like boards.

- In the baker, `strands(chains)` (`drape.mjs`) gives a cloth its weights from the two nearest chains. A coat that is open in front or slit behind must be told where, by the panel's own `u` and not by `x`, or triangles stretch across the slit. `hangs(…, { open })` in `tools/baker/models/sisters/_rig.mjs` does that.
- Give it `limbs`: thighs and shins, 3 to 5 cm thicker than they are. With `over: true` the cloth lies on a knee that comes up, otherwise it slides off to the side.
- When she falls, turn `loose` up to 1. Nothing is remembered then and it lies as it fell.
- What was under the cloth must be there when it flies open. Model the seat and the breeches.

A cape is a `HeroCloth` (`src/actors/cape.js`), threads and no bones. `gathered` cuts it wider than the shoulders and lays what is too much in folds, and the cloth remembers them: thrown about it opens, crumpled by a fall it is back in its folds within a second. `pleats` gives every wearer folds of their own. Twelve threads or more across, or there is no room for them.

- Whatever hangs or is carried under it belongs in `colliders`, as thick as half the way from one thread to the next. A thin rope finds its way between two threads.
- `stiffY` over about 0.05 makes cloth stand like a board when its wearer lies on his back.
- `Tail` has `stir`, how much the water moves it. For a rope of five joints 0.004 is a breath; 0.02 sends it round like a lasso.

## A shaft that runs through the hand

Give the shaft a bone of its own, a child of the hand, at the grip. Each frame set `rig.long` and `rig.butt` to what sticks out in front and behind, and put the bone at the grip, `slide` metres along (`held()` and the fact `feed` in `sisters.js`). A pole then stands on the ground at the height where the hand is, a hand slides down it as strength goes, and the last reach of a thrust is the pole alone. `rig.prop = 1` keeps the end that points down on the floor. `rig.butt` is 0.35 unless you say otherwise, and a longer pole goes into the ground.

## Something swung on a chain

`ClockWeight` (`src/foes/sisters_weight.js`) is two heavy points on a chain of changing length. A blow leads it, it is not posed: `lead` 0 lets it swing, 1 takes it where `aim` says. Let `lead` fall to 0 before it lands, or the hand goes on pulling and it jumps. For a wind-up over the head, count the angle back from the moment when it has to come down (`orbit`), so that it is behind her then, however long the blow is held.

## A puppet, and a body that is new to itself

Saint Ebb has two bodies on one skeleton, and `f.now` is the one that has him. `EbbHung` (`src/foes/ebb_hung.js`) is hauled about in chains: a move there says where the chains have his wrists, his crown and his boat, and everything that nobody holds hangs from that. `EbbStand` (`ebb_stand.js`) has `Feet` and `Arms`. Going over from one to the other is a snapshot of the old joints that fades (`meld`).

- `EbbHeft` (`ebb_body.js`) is what gives a heavy thing its weight. The pose is only what is asked of it, and every dial follows on a spring of its own, slow for the trunk and quick for a hand. It also gets the speed that is asked for, so it is there on time. `will` 0 is dragged into everything; near 1 it makes the effort beforehand, as anybody does who moves himself.
- A strap, a stop or a floor belongs after the springs and not in the pose: see `bottom()`.
- `EbbLimb` is an arm or a leg that hangs, with a joint that gives one way only. `EbbChain` hangs, is cut, falls and heaps up. `EbbWeight` is the lead on its chain.
- Somebody who has never stood sets his feet wide apart, lifts them too high, falls from one to the other and keeps his head level. `sure` goes from 0 to 1 in 45 seconds, and all of that goes with it.

`breakOpen(seconds)` is what bells, loads and a parry call to bring a creature to its knees; a keeper that is no `Walker` has to have one. `tall`, from 0 (your size) to 1 (five metres) and beyond, lets the camera stand farther back and lower. How far is worked out from `caps()` in every picture, so a creature that goes up into the roof stays in it. `node tools/dry.mjs tests/ebb.js --seed 112` follows him through every move of both halves.

## Arms like an octopus, strings and beads

A `Strand` (`core/anim.js`) is a row of joints that keep their distance. Give it a direction for its root and it stands off like a hair, give it none and it hangs. `target` and `k` are where its muscles want each joint and how hard, and `k` may be a list with one number for each. A `Tail` takes `target` and `pull` for the same: the hound's loose line stands out while it whirls. That is how the arms under Ondrel's gown walk (`abbess_body.js`): an arm that stands keeps its last joints where they are, 60 against 6 at the shoulder, and the rest of it follows her. `Gown` there chooses which arm steps next and holds the shapes they take (`rest`, `trail`, `spread`, …), `Orison` moves a second pair of hands by where their fingertips are, and `Rosary` hangs beads between them.

Bones that only follow others can be laid on a strand too: set `rig.P[i]` and `rig.R[i]` after `rig.solve`. `SHOW=20 node tools/dry.mjs tests/abbess.js --seed 112` measures all of her.

## What has no joints

A net, a rope, a bundle: nothing in them turns about anything, so there is nothing to pose. `gleaner_body.js` works out where such a thing goes from a handful of places that are given, and weight does the rest. Its dials say where the crown is and what its two front bunches of hands do. Then, in this order:

1. The crown, less what the ropes cannot reach (`sink`). A rope that stands is only so long, so with its hands far apart it is the crown that comes down.
2. The bundle, a pendulum driven by how the crown speeds up and stops. Nobody keyed how it swings.
3. Each rope: two halves of fixed length, as for a leg, with a spring on every point between (`pullTo`), so that a quick arm bows. What stands keeps its hands where they are, and a free end goes first and drags the rest after it.
4. The sheets of net between two ropes: halfway between them, deeper in the water the closer they come together.
5. Whatever is tied on: a `Tail` with `rest: true` hangs from its root the way each of its links was sculpted, and `round: true` turns it no more than it must be.

`knock(p, dir, k)` gives all of it a push where it was struck. Dead, the same points go on as `Strand`s and nothing holds them up. `tests/gleaner.js` checks that no rope is ever longer than it is and that no hand slides.

A net that is thrown is a mesh of its own (`gleaner_net.js`): points with ties that only ever pull, laid over `G.player.caps()` and the floor. In the air it follows a path, so that it is open when it reaches him.

**Holding the hero.** `G.player.hold({ at, yaw, dur, need, onFree })` lifts him: `at()` is where his chest is, `need` how many presses set him free. `G.player.mired = { by: this, k: 0.66 }` puts something round his legs: he goes that much slower and cannot run. Take it off again yourself, when he rolls, when it has lasted long enough, and in `reset` and `dispose`. Go from the blow that caught him to what comes of it with `this.perform(…)` in `onLanded`.

A field of your class must not have a name that `Creature` or `Beast` already uses. `gone`, for one, means that it has left the room.

## The facts of a move

`root` (ground covered, `[[t, metres], …]`), `reach`, `hit` (`[[from, to], …]`), `dmg`, `kind` (`'heavy'`), `peak` (top of the wind-up), `release` (no more aiming after this), `hold`, `least` and `most` (how far the lunge may be shortened or stretched), `stop`, `uses: 'armL'`, `next: { other: weight }`, `link`, `feint`. `edge: false` when the harm is done some other way.

`spin: [[t, degrees], …]` turns the whole body. It eases in and out at every key, so a whirl with four keys stops four times: use two. Then find out when the weapon comes by in front, and give each pass a `hit` of its own. `swing` names the sound it makes in the air (`false` for none), `met` what the hero is struck with if it is not what `ARMED` in `src/audio/strikes.js` says.

`lands: [[t, weight, 'eelFall', level], …]` is when its body meets the floor. `cues: [{ at: 0.43, snd: 'eelSnap', v: 0.7, r: 1 }, …]` is whatever else is heard on the way: teeth, a chain, paws. Both work in every clip, those for falling and dying too.

`use: { near, far, arc, w, cost, cool, tags, when, score }` tells the mind when. Tags: `opener`, `punish`, `answer`, `chase`, `escape`, `patient`, `group`, `behind`, `finish`. And from its wits (below): `left` and `right` (it goes over to that hand of its own), `catch` (for somebody who rolls), `stop` (for somebody who strings blows together), `deny` (for somebody who drinks), `edge` (near a brink), `quake` (on rotten boards), `only` (never chosen unless `score` says so), `follows` (only out of another move).

More of what a move may be: `side: [[t, metres], …]` goes over to its left while it strikes, and `wide: metres` aims past him; on a one-sided move the kit mirrors both with `this.goesTo`. `over: true` throws him over a brink that nothing guards: a deadly one makes him totter first, so that he has a chance. `pact: seconds` is an opening for somebody else, `pactOnly` a move that waits for one. `holds: true` keeps a grip that an earlier move took.

`this.grips({ at, yaw, dur, need, onFree })` in `onLanded` takes hold of him, `this.holding` says whether it still has him, `this.shaken(k)` is what happens to it when he fights his way out. Play the move that holds him with `perform(name, { sure: true, wind: 1, hold: 0, rec: 1 })`, hurt him with `parry: false`, and let go of him yourself at the end. `Gobs.throw` (`kit_gobs.js`) throws anything that flies in an arc, shines and bursts.

## Its wits

`kit_wits.js` is what a mind goes by besides the moment. All of it can be seen from where it stands: nobody here knows which button was pressed.

| | |
| --- | --- |
| `Habits` | what he does again and again: the side he rolls to, how far off he drinks, how many blows he strings together. Half forgotten within a minute and a half |
| `Shown` | what a kind has shown him lately. It would rather show him something else now |
| `Place` | a brink behind him that nothing guards, a rotten bay under him, a ledge over him to drop from, the way up to it |
| `Pact` | two who strike together: one holds him or drives him, and the other uses it |
| `FEUDS` | kinds that cannot bear each other, as long as he is not there to hate. A row is `[kind, kind, how soon]` |
| `Lurk`, `Rounds` | the cunning lie in wait behind something; those with nothing to do go their rounds, in file, with a leader |
| `Picks` | the same for the great ones, who have no `Mind`: a table of `{ near, far, arc, w, cool, from, on }`, and `Picks.of(this, TABLE, distance, angle)` |

`flee` and `perch` are plans like the others: somebody whose friends are dead runs to the next ones and brings them, and whoever can climb goes up to have him below. A creature comes down off a ledge by itself (`leapsDown`), with whatever of its moves `alights`.

`this.mien` is how it feels, `{ hurt, rage, fear }`, 0 to 1 each. A `Walker` shows it in its whole bearing (`bearing`). A `Beast` can ask for it in `shape`. `freeHand = false` if its left hand has something in it that must not be moved.

What each of them has learnt is in a file of its own next to it: `chorister_moves.js`, `hound_pack.js`, `hollow_tricks.js`, `widow_ways.js`, `penitent_works.js`, `gleaner_ways.js`, `mourner_rites.js`, `fencer_school.js`, `hermit_ways.js`, `abbess_rites.js`, `ebb_ways.js`, `sisters_yoke.js`, `tamsin_palm.js`, `casting_hands.js`. The first lines of each say what the moves are and how one gets out of them.

A creature whose moves say nothing of all this can be given the words in `wits_of_all.js`.

A dial that goes round and round (somebody rolls over on the floor) is named in `turns`, or he unrolls again when the move is over. A limb that is turned about its own length is shared out between shoulder and elbow with `K.unwring(chest, arm, forearm)` after `K.limb`, or the shoulder shrinks to a thread. Who makes his `r` small to pass over somebody keeps his `girth` for the walls.

`node tools/dry.mjs tests/wits.js --seed 112` tries all of this.

## What makes one good

- One idea that can be told in a sentence, and one thing to learn about fighting it. Read its page in `src/story/text_book.js` and Isaude's line in `text_isaude.js` first.
- A silhouette that reads at 10 metres in fog. Look at it from behind and at rest, not only from the front.
- Every blow has a wind-up that can be seen, at least 0.3 s for a light one and 0.6 s for a heavy one, and its danger lasts no longer than it looks.
- Weight goes somewhere before it comes back. Move the hips first, the weapon last, and let `loose` do the follow-through.
- Nothing is one flat colour. Use `stain`, `touch` and small shapes. Things that glow light what is near them.
- Its wounds follow from what it is made of (`Wounds.body`, see `WOUNDS.md`).
- Its death is a small story. Set `this.lies` to the seconds it needs, or it dissolves halfway through.

## On the hero's chain

The anchor hauls a creature with `heft` 0 in to him, and hauls him to one with `heft` 1. Left out, `heft` follows from the radius: over 0.6 m is heavy. `onHook(o)` may answer `'slip'` to shed it, and `onHaul(dt, o)` is called while it comes.

A light one can also be swung round and thrown (`src/actors/flail.js`). A `Walker` needs nothing for that, because its `fall` carries the weight. A `Beast` needs `onSling(o)`: put its chest at `o.p`, let the rest trail away from the hand along `o.out`, and expect `null` when it is down. `hound.js` shows how. `flail: false` keeps a creature on its feet. `node tools/dry.mjs tests/flail.js --seed 112` swings every light creature.

## When a jar comes flying at it

He can also swing and throw what stands about: jars, casks, baskets ([BREAKS.md](BREAKS.md)). Every creature gets wet, burns and is bitten without a word of its own. These are for one that has something to add:

- `evade(side, t)`: it has seen something coming and has `t` seconds. `side` points to where there is room. Do something about it and answer `true`, or answer `false` and be hit. Everybody has one: the more cunning (`mind.te.cunning`), the more often it slips to the side (`slip(side)`). A `Hollow` rolls or gets his lantern up instead, whichever is his habit. It is only asked while it stands in the fight and looks that way.
- `wards(dir)`: does it hold something in the way of what comes along `dir`? Then the thing bursts on that, and does three tenths of its harm.
- `onSoak(what, k)`: `'oil'`, `'water'` or `'fire'` has got to it, `k` (0 to 1) of it. If it carries a lamp, water should put it out, as it does for the `Hollow` and the `Widow`.
- `f.alight`: it burns. A `Walker` beats at the flames by itself (`ablaze`). A `Beast` only runs.
- What a creature does when it can think of nothing else goes through `beside(dt)`. Answer `true` and it does not think about the fight that frame. Call the one that was there before.

`burnsWell` in `src/game/soak.js` goes by what is inside it: wood, rope and wax burn better, stone hardly.

## When he comes in the dark

The hero can cover his lantern and come up to it unseen ([DARK.md](DARK.md)). Every creature with a mind is ready for that. Its `eyes` say how far it sees by lantern light and how wide; `dark` in them is the share of that it keeps when he has none (0.48 if you leave it out), and `heft` on its class or its Bestiary entry `keeper` say whether his first strike staggers it at once. If it needs time to get up, look round or come out of hiding, let it end in `ready()`: a foe that is only looking for him goes on looking from there.

## When it throws one back at him

`f.hurls` names the way a creature throws what stands about, a word of `HURL.ways` in `src/foes/hurl.js`. Set it on the class. A `Chorister` has `'claw'`: it takes a jar by the rim, lifts it over its head and throws it. A `Hollow` has `'boot'`: he goes round behind it and kicks. Without the word a creature leaves such things alone.

Nothing else is needed for a creature that uses one of the two. One of them at a time does it, then nobody for 11 to 19 seconds. Those who wait their turn with him run up to ten metres for a jar, the one that is at him only a few. On the Shoal nobody does it before he has thrown something himself. The scripted player of `tests/balance.js`, who is always close to somebody, sees it in one fight of four.

A way of its own is one more entry in `HURL.ways`:

| Word | |
| --- | --- |
| `clip` | gives the move, made from the creature's standing pose. `takes` is the second at which it has hold of the thing, `lets` the one at which it lets go. Between them the thing is in its hand |
| `arm` | the arm it needs. Without that arm it does not try |
| `most`, `tall` | how heavy (1 is a grown man, for a body of mass 1) and how high a thing may be |
| `off` | metres from the rim to the middle of whoever takes it |
| `up` | for what is tall: how much higher its hips stay, and how much less it bends |
| `speed` | metres a second for a thing as heavy as a man. At six metres he needs at least 18 frames to see it come |
| `waits` | seconds it holds it up while another is in the middle of a blow |
| `kicks` | it never has it in its hands, and stands behind it |

The clip need not reach the thing by itself. `Armful.pose` puts the hand on the rim, or the sole against the middle, wherever the thing stands. Whoever is struck while it holds one gets it over its own head, and `f.armful` is `null` again.

It says so on the bus: `lifts` and `kicks` when it begins, `hurled` when the thing is on its way, `overhead` when it broke over its own head. What the hero can do about it, and what it does to him, is `src/game/hurled.js`; see [BREAKS.md](BREAKS.md). `node tools/dry.mjs tests/hurl.js --seed 112` lets each of them throw and tries every answer.

## When something comes down on it

Over some rooms hangs something heavy that the hero can bring down (`src/game/loads.js`). A creature needs nothing for it: small ones are flattened (`src/foes/pressed.js`), big ones thrown aside and left open. Two things it can be asked to do, by anybody:

- `f.gape(p, seconds)`: it stops where it is and looks up at `p`. A `Beast` that has a head should turn it to `this.gapeAt`, as `hound.js` does.
- `f.within = dt => true`: it is inside something. It neither thinks, moves nor is seen until `f.within` is `null` again.

`REGION=kelp node tools/dry.mjs tests/loads.js --seed 112` drops one region's load on it and on others.

## Light that runs, and things that are only worn

Light that moves over a body is a mesh of its own, a millimetre above the skin, drawn with `copies: 1` so that no blade finds it (the fencer's bands). Give its act a `wnd` as `FencerLight` in `fencer.js` does. Without it a cut in the body stops at the light, and the light of a severed arm stays hanging in the air.

A hat or a helmet has no flesh in it. Leave it out of `Wounds.body(…).parts` and take it off with `BodyParts.part(f, h, side, { n: null, … })`, as `doff` does, and it comes off without blood.

## Its balance

Every blow adds to `f.stance`, and at `stanceMax` the creature stands open to a finishing blow. A heavy strike of his adds 60 out of standing, 62 out of a run, 46 or 38 inside a chain. A light one adds only six tenths of its 22 to 34 (`LIGHT_SHAKES` in `kit_creature.js`), because opening foes is what heavy strikes are for. Half a second after the last blow it comes back, 6 a second. The line under a foe's life shows it, and burns bright when one heavy strike will do.

| `stanceMax` | Opened by | For |
| --- | --- | --- |
| to 60 | one heavy strike, or a light chain and a half | the small ones |
| 61 to 120 | two, or a chain with one in it | most |
| above | three | the big and the skilful |

`node tools/dry.mjs tests/stance.js --seed 112` counts the strikes for every creature there is. Then see what that does to the fight, for a player who never strikes heavily and for one who likes to: `MODE=duel WHO=NAME HEAVY=0.6 RUNS=25 node tools/dry.mjs tests/balance.js --seed 1`. The first should find it nearly as hard as if it could not be opened at all.

## How he finishes it

When a creature stands open the hero ends it with one great blow, and it is what people remember of the fight. He bends his hips and back and moves his hands until the blade goes through `vital()` (its `core()`, unless it says otherwise), so it always meets. What suits its body is yours to say, with `coup`:

- `by`: `'ripo'` face to face, `'ripoS'` up from below, `'ripoB'` he leaps up it, `'ripoD'` down into something low, with a second way of doing each. Left out, its size decides.
- `far`: how far his feet are from its heart as the blade goes in. Look at it from the side until he stands clear of its jaws and legs. `near`: how close his fist may come. `eye`: how far off the camera watches from.
- `still: 1` for one too big to be turned round: he has to come to where its heart is.

One that outlives it is never open again for that same opening (`outlive()` in `kit_creature.js`). A Walker falls off the blade and gets up, anything else stays down for a breath and gets up the way its move `open` ends, so let `spit` end in the pose that `open` holds. A keeper with a second half must not be finished in its first: give it a floor in `onBurn` as well as in `hurt`, as Tamsin's `yields` does.

`node tools/dry.mjs tests/coup.js --seed 112` looks at every creature from three sides, says where a blade misses, and waits until who outlives it is back in the fight.

## What a keeper is known for

A player who stays at its side may never see the best of it, because the mind picks blows by distance. Decide what has to be seen once in every fight and by when, and let the creature do it then wherever he stands: `due` in `src/foes/tamsin.js`. A fight played by a machine shows what is missing (`tests/balance.js`, or a script like it that counts `f.move`).

## Molten ground

`Scald.pour(x, z, r, { dmg, foe, time })` spills slag that glows, burns whoever stands in it while it is bright, crusts over and goes out; water puts it out. Blood of the kind `slag` leaves glowing stains by itself. `Scald.at(x, z)` says how hot a place is. With `all: true` it burns foes as well as him, wherever it came from; without it, only those who lie in it. Whoever has slag or bell metal for blood does not feel it.

## Putting it into the world

- `Bestiary.add(id, { name, cls, packs: ['foe_NAME'], cost, regions, tags, nacre })`. A keeper has the tag `keeper`.
- `ENCOUNTER_COST` in `src/gen/room.js`, and the region's `foes` table.
- **`NEWCOMERS` in `src/gen/room.js`.** Rooms draw their walls and their creatures from one stream of random numbers, so a creature that is not listed there reshapes rooms in worlds people have saved. `node tests/seaways.mjs 24` must pass. Ten seeds are too few.
- Its pack in `tests/pose_bounds.js`, its id in `tests/passing.js`, and anything that takes hold of the hero in `tests/holds.js`.
- If it plays by rules of its own, a small test of them: `tests/penitent.js` and `tests/fencer.js`.

## Looking at it

```sh
node tools/stage.mjs /tmp/a.jpg --mesh NAME        # eight sides
node tools/stage.mjs /tmp/a.jpg --foe NAME         # through its moves
REGION=kelp TIER=1 SIZE=400x300 COLS=5 node tools/stage.mjs /tmp/a.jpg script.js
```

`node tools/film.mjs shots.mjs --studio 1` films movement, frame by frame, on a ruled floor. With `game: 1` a shot is seen by the game's own camera, which is the one that counts for a boss: what he does above or behind the picture is not there.

A script can use `await stand(id, { x, z, seed })`, `step(frames)`, `view([x, y, z], yaw°, pitch°, metres)`, `await snap('words')`, `HERE`, and everything in the game. Set `f.mind.think = () => null` to stop it choosing for itself. Look at it in the region it lives in and in a fight, list what is weak, and go round again. Three or four rounds are usual.

`node tools/dry.mjs tests/cast.js --seed 112` plays every move of every creature in seconds and fails if a blow can reach nobody or a joint flies off.
