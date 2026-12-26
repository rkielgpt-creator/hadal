# Writing and testing dialogue

Hadal builds roads from a seed. Writers supply complete lines, exchanges and clues. The game selects them using the room, the player’s actions and what each speaker knows. A player can visit the Parish and Kelp in either order, save at a fork or leave in the middle of a warning. Write for all three cases.

## Start with the player’s question

| Where | What the player needs | Where to edit under `src/story/` |
| --- | --- | --- |
| Opening and lessons | What to do with the lantern, anchor and line | `text_shoal.js`, `text_isaude.js` |
| Exploration | What changed here, what is worth investigating | `text_rooms.js`, `text_notice.js`, `text_signs.js`, `text_small.js` |
| Keeper fights | What this opponent is doing right now | `text_keepers.js`, `text_shoal.js` |
| Refuge and trade | What a knock means, what the player gives up or receives | `text_wick.js`, `text_corrow.js`, `text_sinkers.js` |
| Records | What the player saw and what Wick believes | `text_book.js`, `text_hollows.js` |
| Later scenes | Who is on the line and what each pull means | `text_bight.js`, `text_after.js`, `text_ends.js` |

Isaude hears the diver through a rope. Give her a sound, a change of weight or a worry she can voice. Wick keeps records by touch and takes pride in his accuracy. Corrow runs a business from above the water and would prefer to keep his eyes there. The diver can knock, gesture and hand things over. Phrase replies as actions or give the meaning of the signal.

Keep a combat instruction short enough to act on while moving. Leave history for a quiet place. If an inscription gives directions, stand where the player will read it. Check the route in both directions. The current playable home bell requires the Parish and Kelp weights. Material for deeper regions must stay behind its own conditions.

## Add a line

1. Give the row a stable, unique ID in a `Story.add` group. Saves track the ID in `Story.H` and facts in `Story.F`. Keep the same ID when correcting wording. Check the voice index before changing recorded dialogue.
2. Choose a moment (`on`), speaker (`who`) and any conditions (`needs`). For example, `!cut heard:isa.hum.1` requires the earlier tune and an intact rope. Use `once` for a discovery. Use numbered `seq` rows for an exchange where order matters. Alternatives from a single voice compete by prior use and weight.
3. In `story_events.js`, trigger `Story.moment` on the event. Supply a short `ttl` and a `valid` function for transient cues. Capture the source object and check its current state. A cue can wait behind another voice. Use `cancelCue` when an entire exchange becomes obsolete. Keep predicates free of side effects.
4. For a new speaker, add a display name and colour in `UI.WHO` in `src/ui/words.js`. Use an empty name for a deliberately anonymous voice. Keep lines in plain text. A pause such as `[0.5]` splits a caption at that breath. The form `{lead|led}` separates written and spoken spellings. The `how` field holds acting direction.
5. For a new recording, check the words, the pack for the region and timing marks in `src/audio/voice.js`. The first voice pack calls the Stair safety talk `isa.shoal.signals`. Its current story ID is `isa.stair.signals` and a new recording under that ID takes precedence.

## Add a conversation or road

The first eligible opening in `Story.tree[who]` starts a conversation. Give every node an ID. Put line IDs in `say`, choices in `ask`, and route each choice with `go` or a named turn in `story_talk.js`. Include a way out. Filter options against current inventory. Test both finding an item early and meeting the person first. The final line stays beside the replies, including when a shared menu follows. The reader controls the pace unless automatic advance is on. Never time out a choice.

Add short, concrete clues for a new room template to `Story.glimpses` in `text_small.js`. Pick a detail visible in that room and shared by its variants. Keep regional and generic fallbacks for old saves. `Story.heading` uses the option ID so the preview and list agree on every visit. Do not consume the world generator’s random stream for wording.

Use `UI.note` for temporary notices. Give each a title, optional explanation and a validity check if the advice expires. Use the existing prompt for an interaction. A second floating label competes with both the prompt and the player’s view of the road.

## Check a change

Run from the project root with the [build inputs](../RELEASE.md) prepared.

```sh
node tools/dry.mjs tests/dialogue.js --seed 112
node tools/dry.mjs tests/logbook.js --seed 112
node tools/dry.mjs tests/ferry.js --seed 112
node tools/dry.mjs tests/journey.js --seed 112
node tests/heading.mjs 512
python3 tools/build.py
node tests/words_layout.mjs dist
```

The browser test uses Playwright. Set `CHROME` to a Chromium executable or `BROWSER=webkit` to use Playwright WebKit. The branch test can exercise material beyond the playable regions. Test the playable path separately. On a phone, rotate while somebody speaks, swipe through the longest list, and check the last reply and the return to play. Try a quick boss kill, a death during a warning and a save restored at a fork. Listen with subtitles on, then mute the device and repeat.
