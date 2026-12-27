# Saint Ebb: what a new sculpture has to keep, and what it should become

**Who he is.** A wooden saint, carved out of old keels, let down on chains into the sea every year to look for the lost. The chains were always a hand too short. The Parish hung the big weight on him because wood floats. He burns from inside when he dies. Tar for blood.

**Today** (pack `ebb`): body 90,513 triangles, robe 41,172, sleeve 7,594, boat 40,208, chain 10,392. Aim: about 45,000 near and 9,000 far for all that is seen at once.

**Keep**: 130 bones, their number, order and places at rest; `ebbWicks`, `ebbChainY` and every other named value of the pack. From the animation thread (PR 101; `src/foes/ebb.js`, `ebb_body.js`, `ebb_hung.js`, `ebb_moves.js`, `ebb_stand.js`):
- The arms are modelled straight and the elbows bend backwards: enough rings at elbow and knee.
- Read by the code: `EBB.hands` (which way fingers and palms point, and his fists), `EBB.held` (where each chain takes hold), rope, keel, the lengths of arms and legs, the sole `EBB_SOLE`, the wicks. If one has to move, change the number there and run `tests/ebb.js`, which measures hands, soles and crown against the mesh.
- The two halves of his face (bones 22 and 23) open outward and stay open in the second half: what is inside is seen for minutes and deserves something worth seeing.
- His bare feet and hands are seen close up; he holds the hero in his left hand. The boat is hauled away empty, so its inside is seen, and his bare back. `ebb_lchain` bends on bones 122 to 129. The robe's 436 vertices on bone 20 are the straps to the boat.
- Used now: ebb_heap, ebb_cut, ebb_stone, ebb_wreck0 to 2, ebb_tin0 to 3, the stump of chain on his wrist.
- In the wounds SKIN, FLESH, IVORY and BONE count as wood on him, MEMBRANE as cloth.

**Plan**: read how he moves, photograph him in every move, measure the old mesh; write a frame file as `tools/baker/models/abbess/frame.mjs` does for Ondrel; three parts of work: head with what is inside it, hands and feet; trunk, arms, legs and robe; boat, chains and wreckage.
