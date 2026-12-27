# The story in plain facts

This page says outright what the game only lets a player work out. Read it before writing a line, a sign or a notice, so that everything agrees. It gives away the whole story.

## In one paragraph

A diver called Kit reached the bottom, and something down there took hold of his rope. It only wanted to talk. The woman holding the rope felt the wrong weight on it and cut it, as the rule told her to. That night the sea rose into the sky, because the thing below had lifted it, trying to hear her better. Years later she went down herself to say sorry. The player is her coat, walking. The voice on the rope is not her: it is the thing below, which learned to speak by listening to her and believes that it is her.

## What a new player is told

The first half-minute answers five questions, in this order, and a fight or a death only delays the answers.

1. Who is talking? Isaude, who is up at the winch and holds your rope.
2. Where am I? On the sea bed. The sea is over your head.
3. Why can she not see me? She hears you, and feels you through the rope.
4. What am I here for? The bell for home has lost its two weights. Find them, and she can wind you in.
5. Which way? Follow the lamps along the road.

The pause screen and the first page of the handbook repeat the job in plain words at every stage (`Story.task` in `text_handbook.js`). **If the way through the game changes, change those sentences with it.**

## What happened, in order

| When | What |
| --- | --- |
| Before | Kit Sennen dives for the winch-house. Isaude Marrable tends the rope. Ambrose, the clerk, writes the log and sews the coats. There is a cat called Kettle. |
| 19 years ago, 11.10 | Kit reaches 61 fathoms. Something takes hold of the rope above him and pulls twice. Two pulls mean “talk to me”, so he does. |
| 11.16 | Isaude feels a weight that is not Kit’s, and cuts the rope. Kit’s slate, asking her not to, never reaches her. |
| 11.40 that night | The sea gets up off its bed and stays in the sky. The thing below lifted it because it could not hear her through it. |
| The same night | Corrow’s ferry is halfway across with eleven passengers. He is still up there. They were found on the flats, still in their seats. |
| Since then | Tamsin, the bellfounder, casts bells, and each one holds up a patch of the sea. |
| The next 9 years | Thirteen more divers go down on Isaude’s rope. She has stopped speaking. The voice that talks to them is the thing below. None comes back. She cuts a notch for each: fourteen with Kit. |
| 10 years ago | Isaude ties the rope round her own waist, with nobody at the winch, cuts a fifteenth notch and goes down to say sorry, “whichever of them it was”. |
| Now | Her coat gets up by the first beacon. The voice says, “There you are. I’ve got your weight.” |

## The voice

It is called `isaude` in the script all the way through. Before the rope is found cut (`!cut`) it is sure that it is Isaude, sitting at the winch with the kettle on. It is kind, dry and bossy, and it calls you Kit.

It is wrong about itself, and it lets things slip. Each slip should be noticeable to somebody who is listening, and explained by the end:

- It cannot tell the kettle from the cat, who is called Kettle. It has heard of both and seen neither.
- It feels every beacon you light, as a burn. It says it was the stove.
- It has never left its chair and cannot remember standing up.
- It hums a tune that always breaks off at the same note. That was the sound of the rope when the knife went through it.
- It can feel every step you take, but it cannot feel you breathe. The coat is empty, and weighs five stone two, which is what the coat weighs with nobody in it.
- It says it has never had to cut a rope.
- It remembers fourteen notches, and there are fifteen.

After the cut it knows. It is curious, honest and a little ashamed, and it still talks to you, because you still pull twice.

It only knows what it hears or feels through the rope. It cannot read a sign, see a colour or say what a thing looks like, unless it knows the place of old.

## Everybody else

- **You.** Isaude’s coat, taken in at the shoulder to fit her. It does not speak. It knocks, pulls the rope and hands things over. Wick calls it the Fathomer, which is what the winch-house called its divers.
- **Wick.** Ambrose, once the clerk. Blind, exact, dry. He keeps the chart by touch. He knows whose coat it is from the first handshake and does not say so until you have seen the Bight. He wants his three washed-out pages back. The fourth is in his pocket.
- **Corrow.** The ferryman. He trades by basket from his boat on the sea above and never looks down, because of his last crossing. A girl called Loveday, half fare, sat at the front with a tin whistle.
- **The Tolling Hermit.** A man who took a vow of silence and moved into a fallen bell.
- **Ondrel, the Hadal Abbess.** She nurses the drowned to sleep. Her choristers sing to them, and light wakes them. She is not cruel. She wants your lamp out.
- **Saint Ebb.** A wooden saint let down on chains every year to look for the lost. The chains move his hands, and he is sorry about it. Cast the anchor at him and it breaks a chain. When the last one goes he can move by himself, and he wants your lamp to search with.
- **Vael and Vesper.** Two sisters who keep two lights with one lamp between them, thrown back and forth all night, so they have never sat in the light together. Whoever holds the lamp finishes the sentence.
- **Tamsin, the Bellfoundress.** Right about the bells. She has carried the third weight for nineteen years.
- **The Deacon of Marrow.** He plays the whale’s heartbeat on the organ and thinks that it is hers. The whale stayed behind because the voice asked her to.
- **The Unsounded.** The thing below, lit. It has only ever had other people’s words, so in the last fight it says other people’s lines. When one of those is reworded, reword its echo too (`of` in `text_keepers.js`).

Creatures are people, or were made by people for a reason: the Gleaner is a net that thinks you are drowning, a Mourner is a bearer with a sleeper in its jar, the Hounds are mooring ropes, the Widow keeps a lamp for a husband, a Hollow is the coat of one of the fourteen. After the first of each kind falls, the voice says who it was.

## Places and numbers

The rope is 100 fathoms long and the bottom is at 101. Every ten fathoms Isaude tied on a scrap of her life: leather at 10, red flannel at 20, a brass button at 30, a strip of yellow curtain at 40, a teaspoon at 50. At 60 there is Kit’s slate.

| Place | Fathoms | What is there |
| --- | --- | --- |
| Shoal of the First Fathom | 1 to 9 | The first beacon, the Hermit, Ondrel, then the coast to the Stair |
| The Sounding Stair | 10 | Left arch: the Parish. Straight ahead: the Kelp. Right arch: the bell for home. Furthest right, warm: the Foundry |
| The Drowned Parish | 12 to 58 | Saint Ebb and the big weight, called the Bishop |
| The Long Kelp | 12 to 58 | Vael, Vesper and the small weight, called Little Enough |
| The Foundry of Black Smokers | 12 to 58 | Tamsin and a third weight, called Dumpling. The bell for home does not need it |
| The Bight | 61 | Kit, and the end of the rope |
| The Ossuary of the Whale That Stayed | 62 to 90 | The Deacon |
| The Last Fathom | 91 to 101 | The Unsounded, and three endings: one pull, two pulls, three |

Four signals: one pull, more line. Two, talk to me. Three, haul me up. None, and the rope is cut.

The sea bed is silt with no shape of its own. A light sets it hard, and it stays as it was lit. That is why roads change from one descent to the next, and why the voice can feel them.

## Words

Use one word for one thing, everywhere: speech, notices, menus, handbook.

| Say | Not |
| --- | --- |
| Life, Stamina, Strength, Lantern | breath, line, weight, wick |
| strike, heavy strike, finishing blow | light attack, slam, riposte |
| roll, last-instant roll | dodge, slack water |
| raise the lantern, parry | flare (except as the name of the light itself) |
| cast the anchor, whirl it | throw the hook |
| lock on | watch, target |
| stagger | break its stance |
| beacon, for the ones you light and rest at | lamp, shrine |
| rope, when it can be touched | line (the winch-house trade may say line-tender, more line, cut the line) |
| diver | Fathomer (Wick’s book may) |
| keeper, marked foe, the restless | boss, elite |

## A line is good when

- It makes sense by itself, to somebody who has heard nothing else. Name the thing before calling it “it”.
- Somebody would say it, for a reason, to the person they are saying it to.
- It is true. An instruction matches what the prompt on the screen asks for. A clue matches the facts above.
- In a fight, it is short enough to act on while moving: what is coming, then what to do.
- A joke or a mystery comes after the plain part, not in place of it.
- It is about 110 characters or fewer. A longer thought is two lines.
