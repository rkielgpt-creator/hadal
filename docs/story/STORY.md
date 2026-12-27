# The story in plain facts

This page says outright what the game only lets a player work out. Read it before writing a line, a sign or a notice, so that everything agrees. It gives away the whole story.

## In one paragraph

A diver called Kit reached the bottom, and something down there took hold of his rope. It only wanted to talk. The woman holding the rope felt the wrong weight on it and cut it, as the rule told her to. That night the sea rose into the sky, because the thing below had lifted it, trying to hear her better. Years later she went down herself to say sorry. The player is her coat, walking. The voice on the rope is not her: it is the thing below, which learned to speak by listening to her and believes that it is her.

## What a new player is told

Two captions come first: one night the sea rose into the sky and stayed there, and the sea floor has been dry ever since. Then the first minute answers five questions, in this order, and a fight or a death only delays the answers.

1. Who is talking? Isaude, who works the winch and holds your rope. She thought she had lost you.
2. Where am I, and what does she want? You are down on the sea floor. She wants to bring you home.
3. How? She can only pull you up from one place, the big bell at the end of the road. It can’t ring, because its two weights are missing. Find them and put them back.
4. Why does she talk to me? She can’t see you. She can only hear you, so she talks you through it.
5. Which way? Follow the lamps along the road.

The pause screen and the first page of the handbook repeat the job in plain words at every stage (`Story.task` in `text_handbook.js`), and the second page tells the story so far (`Story.sofar`). **If the way through the game changes, change those sentences with it.**

After that she tells you about herself and the world when it is quiet, one subject at a time, in this order: the winch-house, the night the sea went up, why there are divers, how light you are, the other divers, who else is up there, your steps and your breathing, the knife, her mother, her chair, your whistling, the cat. Anything that has just happened goes in front.

## What happened, in order

| When | What |
| --- | --- |
| Before | Kit Sennen dives for the winch-house, which stands on the cliff above the old harbour: one room, with a stove, a chair, a window, the winch and a hundred fathoms of rope. Isaude Marrable works the winch. Ambrose, the clerk, writes the log and sews the coats. There is a cat called Kettle. |
| 19 years ago, 11.10 | Kit reaches 61 fathoms. Something takes hold of the rope above him and pulls twice. Two pulls mean “talk to me”, so he does. |
| 11.16 | Isaude feels a weight that is not Kit’s, and cuts the rope. Kit’s slate, asking her not to, never reaches her. |
| 11.40 that night | The sea rises into the sky and stays there. The thing below lifted it, because it could not hear her through it. Many people are out in their boats, and never come home. Divers have searched for them ever since. |
| The same night | Corrow’s ferry is halfway across with eleven passengers. He is still up there. They were found on the sea floor in the morning, still in their seats. |
| Since then | Tamsin, the bellfounder, casts bells, and each one holds up a piece of the sea. When one stops, the sea comes down a little. The big bell at the Sounding Stair is a different thing: it is where a diver is pulled up, and it can’t ring without its two weights. |
| The next 9 years | Thirteen more divers go down on Isaude’s rope. She has stopped speaking. The voice that talks to them is the thing below. None comes back. She cuts a notch for each: fourteen with Kit. |
| 10 years ago | Isaude ties the rope round her own waist, with nobody at the winch, cuts a fifteenth notch and goes down to say sorry, “whichever of them it was”. |
| Now | Her coat gets up by the first beacon. The voice says, “Kit? Is that you? It’s Isaude, up at the winch. I thought I’d lost you.” |
| The end, for now | The big bell has its weights back, and you ring it. Isaude asks for three pulls on the rope. You give them, and two pulls come back. They are not hers. Somebody else has hold of your rope, and they want to talk. |

## The voice

It is called `isaude` in the script all the way through. Before the rope is found cut (`!cut`) it is sure that it is Isaude, sitting at the winch with the kettle on. It is kind, dry and bossy, and it calls you Kit.

It is wrong about itself, and it lets things slip. A slip is never a riddle. It says what it has noticed, why that is odd, and how it explains it to itself: “I can’t feel you breathing, and I always used to. I suppose it’s because you’re so far down.” Each one is explained by the end:

- It cannot tell the kettle from the cat, who is called Kettle. It has heard of both and seen neither.
- It feels every beacon you light, as a burn. It says it was the stove.
- It has never left its chair and cannot remember standing up.
- It hums a tune that always breaks off at the same note. That was the sound of the rope when the knife went through it.
- It can feel every step you take, but it cannot feel you breathe. The coat is empty. It weighs 72 pounds, which is what it weighs with nobody in it. Kit weighed 156, so the two of them together were 228.
- It says it has never had to cut a rope.
- It remembers fourteen notches, and there are fifteen.
- It remembers being sung to sleep by Ondrel, on the sea floor, where it says it has never been.

After the cut it knows. It is curious, honest and a little ashamed, and it still talks to you, because you still pull twice.

It only knows what it hears or feels through the rope. It cannot read a sign, see a colour or say what a thing looks like, unless it knows the place of old.

## Everybody else

- **You.** Isaude’s coat, taken in at the shoulder to fit her. It does not speak. It knocks, pulls the rope and hands things over. Wick calls it the Fathomer, which is what the winch-house called its divers.
- **Wick.** Ambrose, once the clerk. Blind, exact, dry. He keeps the chart by touch. He knows whose coat it is from the first handshake and does not say so until you have seen the Bight. He wants his three washed-out pages back. The fourth is in his pocket.
- **Corrow.** The ferryman. He trades by basket from his boat on the sea above and never looks down, because of his last crossing. A girl called Loveday, half fare, sat at the front with a tin whistle.
- **The Tolling Hermit.** A man who took a vow of silence and moved into a fallen bell.
- **Ondrel, the Hadal Abbess.** She nurses the drowned to sleep. Her choristers sing to them, and light wakes them. She is not cruel. She wants your lantern out.
- **Saint Ebb.** A wooden saint let down on chains every year to look for the lost. The chains move his hands, and he is sorry about it. The chains are a hand too short: in three hundred years he has never touched the bottom. Throw the anchor at him and it breaks a chain. When the last one goes he can move by himself, and he wants your lantern to search with. The Parish hung the big weight on him, because wood floats.
- **Vael and Vesper.** Two sisters who keep two lights for the boats with one lamp between them. It goes back and forth on a line all night, and the small weight pulls it. So they have never sat in the light together, and with your lantern there would be one each. Whoever holds the lamp finishes the sentence.
- **Tamsin, the Bellfoundress.** Right about the bells. She has held the third weight for nineteen years, and has nobody to help her.
- **The Deacon of Marrow.** He plays the whale’s heartbeat on the organ and thinks that it is hers. The whale stayed behind because the voice asked her to.
- **The Unsounded.** The thing below, lit. It has only ever had other people’s words, so in the last fight it says other people’s lines. When one of those is reworded, reword its echo too (`of` in `text_keepers.js`).

Creatures are people, or were made by people for a reason: the Gleaner is a net that thinks you are drowning, a Mourner carries one of the dead in the jar on his back, the Hounds are mooring ropes, the Widow keeps a lamp for a husband, a Hollow is the coat of one of the fourteen. After the first of each kind falls, the voice says who it was.

## Places and numbers

The rope is 100 fathoms long and the bottom is at 101. Every ten fathoms Isaude tied on a scrap of her life: leather at 10, red flannel at 20, a brass button at 30, a strip of yellow curtain at 40, a teaspoon at 50. At 60 there is Kit’s slate.

| Place | Fathoms | What is there |
| --- | --- | --- |
| Shoal of the First Fathom | 1 to 9 | The first beacon, the Hermit, Ondrel, then the coast to the Stair |
| The Sounding Stair | 10 | Left arch: the Parish. Straight ahead: the Kelp. Right arch: the big bell. Furthest right: the Foundry |
| The Drowned Parish | 12 to 58 | A fishing village that lives under its upturned boats. Saint Ebb and the big weight, 28 pounds, called the Bishop |
| The Long Kelp | 12 to 58 | A forest of seaweed that carries the dead up to the sea. Vael, Vesper and the small weight, 9 pounds, called Little Enough |
| The Foundry of Black Smokers | 12 to 58 | Where the bells are made. Tamsin and a third weight, called Dumpling. The big bell does not need it |
| The Bight | 61 | Kit, and the end of the rope |
| The Ossuary of the Whale That Stayed | 62 to 90 | The Deacon |
| The Last Fathom | 91 to 101 | The Unsounded, and three endings: one pull, two pulls, three |

Three signals: one pull means “more rope”, two mean “talk to me”, three mean “pull me up”. And one rule: if anything that is not the diver gets hold of the rope, it has to be cut. There is a knife by the winch for that.

Past Ondrel’s house the sea floor is silt with no shape of its own. A light sets it hard, and it stays as it was lit. That is why roads change from one descent to the next, and why the voice can feel them.

## Words

Use one word for one thing, everywhere: speech, notices, menus, handbook.

| Say | Not |
| --- | --- |
| Life, Stamina, Strength, Lantern | breath, line, weight, wick |
| strike, heavy strike, finishing blow | light attack, slam, riposte |
| roll, last-instant roll | dodge, slack water |
| lantern, for the light you carry; raise it, parry | lamp, flare |
| throw the anchor, swing it round you | cast, whirl, hook |
| lock on | watch, target |
| stagger | break its stance |
| beacon, for the ones you light and rest at | lamp, shrine |
| rope | line |
| more rope, talk to me, pull me up | more line, haul away, wind you in |
| the big bell (at the Sounding Stair) | the bell for home, the bell |
| the beacon’s bell (for fighting waves of foes) | the bell |
| the sea floor | the sea bed, the bottom (except for the very bottom) |
| Mourner | bearer |
| notebook | sounding book |
| pounds | stone |
| two orange lamps, one green lamp | warm lamps, sea-green lamps |
| diver | Fathomer |
| keeper, marked foe, the restless | boss, elite |

`tests/words.js` fails when one of the old words comes back.

## A line is good when

A player hears it once, in the middle of doing something else, with nothing on the screen to explain it. Ryan heard an earlier script and called it incoherent. It was full of short, clever, half-said things (“I’ve got your weight.” “You’re light today. Did you eat?”). So:

- It makes sense by itself, to somebody who has heard nothing else. Say what you are talking about before you call it “it”, “he” or “that one”.
- It follows from the line before, and says why. “We only need one more weight” comes before “I’ve been planning your supper”.
- It is a whole sentence that somebody would say, for a reason, to the person they are saying it to. No riddles, no proverbs, no half-sentences that wait for the listener to finish them.
- Its words are ones that a listener in America knows. A trade word gets its meaning the first time: “Two fathoms, which is twelve feet.”
- It is true. An instruction matches what the prompt on the screen asks for. A clue matches the facts above.
- In a fight, it is short enough to act on while moving: what is coming, then what to do.
- It still makes sense if the line before it was never heard, because a fight or a closed game got in the way. If it doesn’t, use `needs: 'heard:…'` or `talk` (see [RUNTIME.md](RUNTIME.md)).
- A joke or a mystery comes after the plain part, not in place of it.
- It is about 120 characters or fewer. A longer thought is two lines.

Never keep a line because a recording of it exists.
