# Writing and testing dialogue

Read [the story in plain facts](STORY.md) first: who is really talking, what happened when, and which word to use for what.

Hadal builds roads from a seed. Writers supply complete lines, exchanges and clues. The game selects them using the room, the player’s actions and what each speaker knows. A player can visit the Parish and Kelp in either order, save at a fork or leave in the middle of a warning. Write for all three cases.

## Start with the player’s question

| Where | What the player needs | Where to edit under `src/story/` |
| --- | --- | --- |
| Opening and lessons | Who is talking, what you are there for, how to fight | `text_shoal.js`, `text_isaude.js` |
| Exploration | What changed here, what is worth investigating | `text_rooms.js`, `text_notice.js`, `text_signs.js`, `text_small.js` |
| Keeper fights | What this opponent is doing right now | `text_keepers.js`, `text_shoal.js` |
| Refuge and trade | What a knock means, what the player gives up or receives | `text_wick.js`, `text_corrow.js`, `text_sinkers.js` |
| Records | What the player saw and what Wick believes | `text_book.js`, `text_hollows.js` |
| The handbook | How a rule works, and what to do next | `text_handbook.js` |
| Later scenes | Who is on the rope and what each pull means | `text_bight.js`, `text_after.js`, `text_ends.js` |

Isaude hears the diver through a rope. Give her a sound, a change of weight or a worry she can voice. Wick keeps records by touch and takes pride in his accuracy. Corrow runs a business from above the water and would prefer to keep his eyes there. The diver can knock, gesture and hand things over. Phrase replies as actions or give the meaning of the signal.

Keep a combat instruction short enough to act on while moving. Leave history for a quiet place. If an inscription gives directions, stand where the player will read it. Check the route in both directions. The big bell needs the Parish and Kelp weights (`weights` counts those two, `leads` all three). Material for deeper regions must stay behind its own conditions.

## Add a line

1. Give the row a stable, unique ID in a `Story.add` group. Saves track the ID in `Story.H` and facts in `Story.F`. Keep the same ID when correcting wording. Check the voice index before changing recorded dialogue.
2. Choose a moment (`on`), speaker (`who`) and any conditions (`needs`). For example, `!cut heard:isa.hum.1` requires the earlier tune and an intact rope. Use `once` for a discovery. Use numbered `seq` rows for an exchange where order matters. Alternatives from a single voice compete by prior use and weight. `boss:vael` in `needs` holds while that keeper is the one you are fighting. `near: 'chorister'` on a line said while walking holds it until one of those is about and alive. `warn: 1` on a room’s line marks a warning that is no use after the fight. A room’s other lines wait until there is time to listen, as long as the player is in that room.
3. In `story_events.js`, trigger `Story.moment` on the event. Supply a short `ttl` and a `valid` function for transient cues. Capture the source object and check its current state. A cue can wait behind another voice. Use `cancelCue` when an entire exchange becomes obsolete. Keep predicates free of side effects. Say who a keeper is on `boss:<name>:before`, which is sent one room before the lair: the fight begins two to four seconds behind its door.
4. For a new speaker, add a display name and colour in `UI.WHO` in `src/ui/words.js`. Use an empty name for a deliberately anonymous voice. Keep lines in plain text. A pause such as `[0.5]` splits a caption at that breath. The form `{lead|led}` separates written and spoken spellings. The `how` field holds acting direction.
5. Say how much the line can wait. `pri` runs from 1, idle talk, to 9, which cannot be missed. From 6 up it is said in a fight, 5.5 is said in a fight once nothing else is waiting, and anything lower waits for a quiet moment. `calm: 1` makes a line wait for the end of a fight however important it is, and it is kept until then: use it for who, where and why. `now: 1` is for a warning or a caught breath that is worthless a second later. It goes ahead of everything in line. If a warning has to cut across somebody, `Story.giveWay()` puts the interrupted words back in line, to be said again whole. A line that is cut off before most of it was heard does not count as heard. It can be chosen again, so nothing that depends on it is lost.
6. For a new recording, check the words, the pack for the region and timing marks in `src/audio/voice.js`. The first voice pack calls the Stair safety talk `isa.shoal.signals`. Its current story ID is `isa.stair.signals` and a new recording under that ID takes precedence. `Voice.WORDS` holds what the first recordings say. Reword one of those lines and its old recording is no longer played, so nobody hears one thing and reads another. Since the script was rewritten on 27 December 2026 none of the fifteen says what is written any more. When you record a line again, put the new words there.

## Tell a story in more than one line

What Isaude tells you to pass the time comes a subject at a time. Give the lines of one subject the same `talk`, on the moment `tug`. They are said together, in the order written, and the subjects follow one another in the order of the file: put one with something new in it in front, with `needs` for what has to have happened. She stops for a fight, and for anything that matters more. Later she goes on with the line she had got to. The line marked `back: 3` is said before the third one then, and tells somebody who has forgotten the second what she was talking about (“I didn’t finish my story. I’d just looked out of the window, and the harbour was dry.”). Write one for every line of a story but the first. Where there is none, she begins the story again.

A scene in which a line has to be over before something else happens asks `Story.takes(id)` for the seconds and `Story.play(id)` to say it. `G.ringHome` in `src/game/journey.js` is one.

## Add a conversation or road

The first eligible opening in `Story.tree[who]` starts a conversation. Give every node an ID. Put line IDs in `say`, choices in `ask`, and route each choice with `go` or a named turn in `story_talk.js`. Include a way out. Filter options against current inventory. Test both finding an item early and meeting the person first. The final line stays beside the replies, including when a shared menu follows. The reader controls the pace unless automatic advance is on. Never time out a choice.

Add short, concrete clues for a new room template to `Story.glimpses` in `text_small.js`. Pick a detail visible in that room and shared by its variants. Keep regional and generic fallbacks for old saves. `Story.heading` uses the option ID so the preview and list agree on every visit. Do not consume the world generator’s random stream for wording.

Use `UI.note` for temporary notices. Give each a title, optional explanation and a validity check if the advice expires. Use the existing prompt for an interaction. A second floating label competes with both the prompt and the player’s view of the road.

## Explain a rule

The first part of the book is the handbook. Add a page with `Handbook.add` in `text_handbook.js` whenever the game gains a rule, or add a sentence to the page it belongs to. Say what to do, then what happens, and check both against the code. `{atk}`, `{roll}`, `{flare}` and the others in the list at the top of the file become the button on whatever the player is holding, so never name a key or a side of the screen. `needs` keeps a page out of the book until its subject has turned up. A new trait for marked foes needs `light`, the name of its colour: the handbook lists it by itself.

Isaude explains a finer point aloud, once, the first time it comes up. Write down in `Story.FIRSTS` (`story_events.js`) how the game can tell that it has, and give her a line on `first:<name>` in `text_isaude.js`. She says what it is, or what it is good for. She cannot see it, and she does not know about buttons. A notice shown in the same moment waits until she has finished.

A hint in play (`UI.note`) can then be short. Name the button and the moment. `Story.task` says what to do next at every stage of the game, on the pause screen and on the first page. It has to be right in every order the regions can be played. `Story.sofar` is the second page, the story so far: give it a sentence for every keeper.

## Check a change

Run from the project root with the [build inputs](../RELEASE.md) prepared.

```sh
node tools/dry.mjs tests/words.js --seed 112
node tools/dry.mjs tests/dialogue.js --seed 112
node tools/dry.mjs tests/moments.js --seed 112
node tools/dry.mjs tests/logbook.js --seed 112
node tools/dry.mjs tests/ferry.js --seed 112
node tools/dry.mjs tests/journey.js --seed 112
node tests/heading.mjs 512
python3 tools/build.py
node tests/words_layout.mjs dist
```

The browser test uses Playwright. Set `CHROME` to a Chromium executable or `BROWSER=webkit` to use Playwright WebKit. The branch test can exercise material beyond the playable regions. Test the playable path separately. On a phone, rotate while somebody speaks, swipe through the longest list, and check the last reply and the return to play. Try a quick boss kill, a death during a warning and a save restored at a fork. Listen with subtitles on, then mute the device and repeat.
