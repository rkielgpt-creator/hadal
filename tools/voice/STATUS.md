# Where the voice work stands (27 December 2026, 23:16 UTC)

Unfinished work, saved on the branch `claude/project-thread-yq3thc`. Delete this file when it is merged into main.

**Works**

- The whole script has been written again and is in main already (PR 78).
- `tools/voice` records Isaude’s lines in her old voice, the one Ryan prefers. It was measured against the first fifteen recordings: same sound, pitch, pace and rope.
- `tools/voice/directions.txt` has directions for all 503 of her lines.
- The game plays a recording only while the script still says the same words (`src/audio/voice.js`), and `tools/prepare.py` packs them.
- The opening has been heard in the running game: a speech recogniser understands every word over the sea and the music.

**Not finished**

- The recordings in `assets/voice` are not complete. `python tools/voice/record.py --check` lists what is missing, and `python tools/voice/record.py` records only that. A line without a recording is shown as text, so the game works as it is.
- The whole test suite has not been run with the recordings in the game. `tests/words.js` passes.

**Next**

1. Run `record.py` until nothing is missing (about 16 lines a minute on four processors).
2. `python3 tools/prepare.py`, `python3 tools/build.py`, then all tests.
3. Open a pull request into main. Players only get it with the next release, and that is Ryan’s decision.
4. Update the section “What has a voice today” in the document https://claude.ai/artifact/QUmwXWXKJYorgmTX9EAyvS and send Ryan a clip of the opening.

**Where the models come from**

`record.py` downloads them by itself, once, into `~/.cache/hadal-voices`: the voice Kokoro-82M (Apache 2.0) from https://huggingface.co/hexgrad/Kokoro-82M and the listener Whisper base.en (MIT) from https://huggingface.co/openai/whisper-base.en. In a Claude Code environment the network settings have to allow `huggingface.co` and `us.aws.cdn.hf.co`. `docs/VOICE.md` says how to set up Python for it.
