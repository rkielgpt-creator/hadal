# Where the voice work stands (27 December 2026, 23:46 UTC)

Paused by Ryan’s decision, not finished. Everything is saved on the branch `claude/project-thread-yq3thc`. Nothing of it is in main yet, except the rewritten script (PR 78). Delete this file when the branch is merged.

**Works**

- `tools/voice` records Isaude’s lines in her old voice, the one Ryan prefers. It was measured against the first fifteen recordings: same sound, pitch, pace and rope.
- All 503 of her lines are recorded, in `assets/voice` (13 MB). A speech recogniser that has never seen the script wrote down 455 of them without a mistake. In 44 it heard one or two words differently, in 4 lines three or four (isa.two.5, isa.trick.sinker, isa.see.penitent, isa.n.lower: look at these first). The first 26 of these were looked at one by one, the others not yet: nearly all are spellings of the same sound (“weight” and “wait”) or names. “Clerk” and “Saint Ebb” were easy to mishear, and those five lines have been done again.
- The melody of the first 130 lines was checked: statements come down at the end, yes-or-no questions go up.
- The game plays a recording only while the script still says the same words (`src/audio/voice.js`), and `tools/prepare.py` packs them by place.
- The opening was heard in the running game with an earlier set of recordings: every word arrives over the sea and the music.

**Not done**

- The game has not been built with the full set of recordings, and the test suite has not been run with them. `tests/words.js` passed with the first 30.
- The branch contains main up to PR 109.
- Nobody has listened to the recordings by ear.

**Next**

1. Merge main. `python tools/voice/record.py --check` names lines that other work has added or reworded. `python tools/voice/record.py` records only those.
2. `python3 tools/prepare.py`, `python3 tools/build.py`, then all tests. The recordings are about 15% shorter than the time the captions had without a voice, so the tests that follow the story matter most: words, moments, dialogue, journey, hermit, silence.
3. Open a pull request into main and merge it when the tests pass. Players get it with the next release, which is Ryan’s decision.
4. Update the section “What has a voice today” in the document https://claude.ai/artifact/QUmwXWXKJYorgmTX9EAyvS, and send Ryan a clip of the first two minutes: isa.begin.1 to 4, 6 and 5, isa.teach.sea, isa.shoal.sing, isa.teach.atk, isa.shoal.lev, isa.shoal.bell, isa.hermit.start, isa.hermit.end, isa.hermit.after.

**Where the models come from**

`record.py` downloads them by itself, once, into `~/.cache/hadal-voices`: the voice Kokoro-82M (Apache 2.0) from https://huggingface.co/hexgrad/Kokoro-82M and the listener Whisper base.en (MIT) from https://huggingface.co/openai/whisper-base.en. In a Claude Code environment the network settings have to allow `huggingface.co` and `us.aws.cdn.hf.co`. `docs/VOICE.md` says how to set up Python for it.
