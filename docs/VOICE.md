# Voices

Isaude's lines are spoken by a small neural voice that `tools/voice/record.py` runs on an ordinary processor. It reads the script itself, so the words can never differ from the subtitles. The recordings are in `assets/voice/`, one mp3 for each line, and are checked in. `python3 tools/prepare.py` packs them for the game.

## When a line changes

Reword a line that has a recording, and the game stops playing the recording at once: the subtitle stands alone until the line is recorded again. Nothing else breaks, so a rewrite never has to wait for a voice. `tests/words.js` lists the lines that have fallen silent.

```sh
python tools/voice/record.py --check                 # what is missing
python tools/voice/record.py                         # record that, and only that
python tools/voice/record.py --pack shoal line       # of those, only the ones that can be heard in the places built so far
python tools/voice/record.py isa.teach. --listen a.wav   # record these again and put them one after another in a file, to listen to
python3 tools/prepare.py
```

A line takes about half a minute on one processor, and one is recorded on each. A new line of Isaude's needs nothing special: write it, run the program, commit the text and the mp3 together with `assets/voice/index.json`.

## Setting it up

Python 3.12 or 3.13, Node, and `ffmpeg` with libmp3lame.

```sh
python -m venv ~/hadal-voice && . ~/hadal-voice/bin/activate
pip install torch --index-url https://download.pytorch.org/whl/cpu
pip install --no-deps espnet==202612.post1
pip install cmudict==1.1.3 numba==0.68.1 numpy pocketsphinx==5.1.1 pyworld==0.3.5 pyyaml scipy "setuptools<80" typeguard==4.7.0
```

ESPnet is installed without what it depends on, because only the part that speaks is used. The first run fetches the voice from Zenodo (374 MB), checks that it is the published file and keeps it in `~/.cache/hadal-voices`.

## What happens to a line

1. **Words to sounds.** `words.txt` first, then the CMU dictionary. A name that neither knows stops the program with a message: add it to `words.txt`. A word with two ways to say it (lead, wind, read) has its usual one there, and the exceptions stand beside the line in `cast.py`.
2. **Directions.** `how` in the script is written for an actor. `cast.py` looks for words it can follow (low, quick, frightened, fond, dry …) and turns them into speed, pitch, breadth of the melody and loudness. A line without any of them is spoken plainly.
3. **Takes.** Each line is spoken several times, a little differently. A speech recogniser that has never seen the script listens to every take, after the rope has done its work on it, and the clearest one is kept. A dull reading loses to a lively one that is as clear.
4. **Pauses.** `[0.5]` in the script is half a second of silence, and the subtitle shows each side of it when it is spoken.
5. **The tune.** `(Hums …)` is hummed: the voice's own m, held at the notes in `TUNE`. It breaks off at the same note every time. Only a line that hums “to the end” gets the rest.
6. **The place.** `places.py` sends the voice down the rope: the winch-house speaking tube, thin and close. The numbers were measured on the first recordings, so the levels and the colour are the same as before.

Nobody has to be able to hear to run it, but somebody should listen before a release: a recogniser knows whether the words arrive, not whether they are well said.

## A real voice

An actor's recordings can take the place of these. Give each file the name of its line, make it a mono mp3 at 16 kHz with the rope already on it (`rope` in `places.py`), put it in `assets/voice/` and give it the same entry in `index.json` that `record.py` writes: `says` (`stamp` of the line), `pack`, `ms`, `at` (start and end of each side of a pause, in ms) and `loud` (`lamp`).

## Packs

`pack` in `cast.py` decides which file a line travels in, and `Voice.NEED` in `src/audio/voice.js` which files a place loads: `shoal` for the opening, the lessons and the talk at the Stair, `line` for everything she says before the rope is found cut, `after` for the same voice afterwards, and one each for the Bight, the Ossuary and the Last Fathom.

## Whose voice it is

ESPnet2 pretrained model `kan-bayashi/ljspeech_vits` by Tomoki Hayashi, CC BY 4.0, [doi.org/10.5281/zenodo.5443814](https://doi.org/10.5281/zenodo.5443814). It learned from the LJ Speech recordings, which are in the public domain. The licence asks for credit, which is in `THANKS` in `src/ui/moments.js`. Leave it there as long as the voice is in the game.
