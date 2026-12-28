# How fast, how cool

The owner plays on an iPhone. Safari does not say what its graphics card is doing, and nobody here has the phone, so there are two kinds of numbers: what the phone itself says when it runs the test below, and what can be counted on any machine (triangles, draws, texture reads, bytes, milliseconds of script).

## The phone's own test

Open the game with `?probe` at the end of the address, or tap Settings, Picture, **Test this phone**. It runs by itself for under a minute and ends with a text and a **Copy** button. It plays a descent of its own that is written nowhere. Code: `src/sys/probe.js`. To try it here: `far "python3 tools/manifest.py; node tools/probe.mjs --px 40000"`, and in WebKit `far -t 14 "python3 tools/manifest.py; . tools/webkit.sh; node tools/probe.mjs --webkit --px 20000 --short"` (a software card: the test is tested, its numbers mean nothing).

How it measures: it notes down every WebGL call that two pictures make, then plays that list many times on end and waits for the card to finish, so the screen's 60 a second do not hide the true cost. Then it plays the list again with one part left out: what is missing from the clock is what that part costs. All times are milliseconds a picture.

| Line | What it says |
|---|---|
| `start` | how long until the programs were built, the files unpacked, the title drawn |
| `programs warmed`, `first use` | a driver builds a program to order when it is first drawn with. How long that took behind the loading page (core/warm.js), and how much of it was left for later: that part is stutter |
| `script … + drawing …, then waited` | in play, one picture after another: the game's own script, the script that sends the picture, and the wait for the card afterwards; the worst single picture in brackets |
| `picture` | the whole picture at full speed, at first and at last (more at last: the phone is slowing itself down from heat); at half the pixels; with every pixel left out but all shapes drawn; with one triangle for every draw (what asking alone costs) |
| `without` | what each pass costs: mirror (the picture in the water), shadow (moving things), haze (light in the water), glow, history (adding up of pictures), sprites, grade (colour and sharpening), ripple |
| `in the main view` | what each kind of thing costs there. Below zero: it hides more than it costs |
| `of its shader` | what each part of the main shader costs: shade (shadow maps), caustic, relief (the surface pictures), lamps (local lights), fill (light from all round), flat (everything but the shapes) |
| `SWIM` | eight seconds at the screen's own pace while running through the Kelp: gaps between pictures, and for the worst of them what script did just before |
| `memory` | what was put on the card, and the large pieces script holds |
