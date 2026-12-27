# Voices

Isaude’s lines are spoken by Kokoro-82M, a small voice model that runs on an ordinary processor. `tools/voice/record.py` directs it. The program reads the script itself, so the words can never differ from the subtitles. The recordings are in `assets/voice/`, one mp3 for each line, and are checked in. `python3 tools/prepare.py` packs them for the game.

It is the voice of the first fifteen recordings: the same blend of the model’s voices, the same pitch and pace, the same sound of the rope. Ryan prefers it. Don’t change `CAST` in `cast.py`.

## When a line changes

Reword a line, and the game stops playing its recording at once: the subtitle stands alone until the line has been recorded again. Nothing else breaks, so a rewrite never has to wait for a voice, and no line has to be kept because there is a recording of it. `tests/words.js` lists the lines without a voice.

```sh
python tools/voice/record.py --check                     # what is missing
python tools/voice/record.py                             # record that, and only that
python tools/voice/record.py --pack shoal parish line    # of those, only the ones in these packs
python tools/voice/record.py isa.teach. --listen a.mp3   # record these again, and put them one after another in a file to listen to
python3 tools/prepare.py
```

A line takes about twenty seconds on one processor, and one is recorded on each. For a new line of Isaude’s, write it, give it a row in `directions.txt`, run the program, and commit the text, the mp3 and `assets/voice/index.json` together.

## Directions

A line is only as good as its reading. `tools/voice/directions.txt` has a row for each:

```
isa.hermit.after warm,wonder feel bell helping
```

That is the line, a mood for each side of a `[pause]`, and the words that carry its point. Read the line aloud, and mark the words you hear yourself lean on: two or three at most, and what is new rather than what was just said. `it#2` is the second “it” in the line, and `-it` takes the weight off a word. The moods are `MOODS` in `cast.py`: plain, dry, warm, glad, quick, low, fright, wonder, and ask for a single word called into the dark. `hum` is for a side that is hummed.

A line without a row is still spoken. Its mood comes from `how` in the script, and it leans on nothing.

## Setting it up

Python 3.10 to 3.12, Node, and `ffmpeg` with libmp3lame.

```sh
python -m venv ~/hadal-voice && . ~/hadal-voice/bin/activate
pip install torch --index-url https://download.pytorch.org/whl/cpu
pip install -r tools/voice/requirements.txt
```

The first run fetches two models from Hugging Face (about 620 MB), checks that they are the published files, and keeps them in `~/.cache/hadal-voices`. The dictionary fetches a small English model for spaCy by itself, once. In a Claude Code environment the network settings have to allow `huggingface.co` and `us.aws.cdn.hf.co`.

## What happens to a line

1. **Words to sounds** (`tongue.py`). British pronunciation, with the r’s that a West Country voice keeps. The names are in `NAMES`. A word that no dictionary knows stops the program with a message: add it there. A word that is said in two ways, such as lead, has the unusual one in `SAID` in `cast.py`, for that line only.
2. **Readings** (`act.py`). The model proposes how long each sound lasts, how the pitch moves and how loud it is, once for each mood in the line. The directions bend that proposal: the pace, the pitch, the weight on a word, a rest at each stop that is long enough to take in what was said, and a voice that goes up at the end of a question one can say yes or no to. This is done sixteen times on paper, and the readings nearest to what was asked for are spoken.
3. **Pauses.** `[0.5]` in the script is half a second of silence, and the subtitle shows each side of it when it is spoken.
4. **The tune.** `(Hums …)` is hummed: the voice’s own m, held at the notes in `TUNE`. It breaks off at the same note every time. Only a line that hums “to the end” gets the rest.
5. **The place** (`places.py`). The voice goes down the winch-house speaking tube and sixty fathoms of rope: thin, close, with a hiss that opens before each word. The numbers were measured on the first fifteen recordings.
6. **Listening** (`listen.py`). A speech recogniser that has never seen the script writes down what it hears after the rope has done its work. The first take in which every word has arrived is kept, or else the clearest.

Nobody has to be able to hear to run it, but somebody should listen before a release: a recogniser knows whether the words arrive, not whether they are well said.

## A real voice

An actor’s recordings can take the place of these. Give each file the name of its line, make it a mono mp3 at 16 kHz with the rope already on it (`rope` in `places.py`), put it in `assets/voice/` and give it the same entry in `index.json` that `record.py` writes: `says` (`stamp` of the line), `pack`, `ms`, `at` (start and end of each side of a pause, in ms) and `loud` (`lamp`).

## Packs

`pack` in `cast.py` decides which file a line travels in, and `Voice.NEED` in `src/audio/voice.js` which files a place loads. A line that is asked for before its pack has come is only shown. A line can move to another pack without being recorded again: run `record.py` once more.

## Whose voice it is

[Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) by hexgrad, Apache 2.0. Nobody real is imitated: Isaude is a blend of three of the voices that come with it. `THANKS` in `src/ui/moments.js` names the model in the credits. The recogniser, Whisper by OpenAI (MIT), is only used to check the recordings.
