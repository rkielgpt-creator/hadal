# Creatures still to build

Read `docs/FOES.md`, `docs/BAKER.md`, `docs/WOUNDS.md` and `docs/SOUND.md` in the repository first. All of these already have sounds and story text. Each belongs in its own two files, so several can be built at once. Ryan's direction: quality first, then efficiency; models richly detailed; wounds that suit each enemy.

Limits for each: about 24,000 triangles near, 4,500 far, 48 bones (unless the human rig sets it), one light at most.

## Mantle Fencer, Captain Sepp (`fencer`, Long Kelp, cost 3)
**Built. In main since 27 December 2026 (pull request 52).** 

A gentleman duellist who is mostly cuttlefish. Slim, upright, one hand behind his back. The mantle hangs from his shoulders as a cape whose hem is a live, rippling fin. W-shaped pupils, a moustache of short arms, the remains of a captain's coat, a long thin sword of cuttlebone and pearl.
- "His opponents could never see him. Now he gives a flash of colour before he strikes." He fades until he is hard to see but never gone: a faint outline, stirred silt, footfalls. Bands of colour run over him before every blow, early enough to be fair (`fencerPulse`). A hit, a parry or a flare makes him show for a while. Use what `act` already offers. The shaders belong to the environments thread.
- He fences: salute, advance and retreat, thrust, lunge with a real recovery, disengage, a riposte stance that answers a greedy blow, a flèche past you, a cloud of ink he leaves when pressed (`fencerInk`).
- Ink blood, pale meat. In death every colour he has runs over him once and goes out.

## Flenser (`flenser`, no region yet, cost 4)
"One strip of blubber as wide as a rib, every winter, to keep the lamps burning. Who is going to tell him winter is over?" About 2.3 m, broad and stooped, in an oilskin stiff with old fat, spiked boots, strips of blubber hung over him like a coat, a 3 m pole with a broad curved blade.
- Isaude: "Get inside the reach of that pole." He owns the space from 2 to 4 m: long sweeps, a hooked draw cut that pulls you in, a chop that sticks in the ground, a slow walking series of cuts. Inside 1.3 m he has a shove, a boot and a belt hook, and tries to back away.
- Patient, tired, practised, never angry. Both hands stay on the pole and the pole never passes through him.
- Oilskin, then a deep pale layer of blubber, then meat. Fat burns well.

## Ossuary Deacon (`deacon`, the Ossuary, cost 3)
"To hear the whale better they put their faces away on a shelf. Each wears a polished bone from a whale's ear in its place. You can see your reflection in it." The sounds call it a priest full of worms.
- A tall, still figure in heavy vestments with a smooth, bright bone where the face was. It listens: noise draws it, and standing still or walking softly loses it.

## The Unlit (`unlit`, the Bight, cost 3)
"I have a dozen descriptions. No two agree. Each witness describes something they killed. Keep your light on it."
- It takes the shape and moves of what you last killed, made of dark. Light holds it still and makes it solid. Out of the light it cannot be hurt and it moves.

## Built
The Slag Penitent, Tamsin, the Mantle Fencer, the Two at the Lights, the Haul Hound and the Gleaner are in main. The Lantern Widow is in main in her first form; her second is on the branch `claude/project-thread-tzrdku` (see `widow/README.md` beside this file).

The three above that are not built wait until their regions exist.
