The trees of the Long Kelp were smooth brown cones, with leaves like flat bunting. All of them are sculpted anew, under their old names and in their old bounding boxes, so rooms in saved worlds stay as they are.

**New models** (`tools/baker/models/env_forest.mjs`, helpers in `_forest.mjs`)
- `kel_trunk`, `kel_trunkb`: bundles of stems wrung round each other. They stand on arched roots with light between them, and leave each other high up. The large one carries a rope with the names of the dead.
- `kel_stand`, `kel_standb`: stems of different ages in a row, with young ones between them.
- `kel_gate`: two trees that cross over the way, lashed with rope, a caged lamp hanging from the crossing.
- `kel_hollow`: ten fingers round a hall. Between them webs of bark arch from finger to finger and close far up into the trunk.
- `kel_rootwall`: three great roots over a bank of boulders, with thinner ones running down the stones.
- `kel_ladder`, `kel_curtain`, `kel_canopy`, `kel_spire`: young stalks, a hanging curtain, the roof of leaves, the trees in the distance.

**Bark** is a surface of its own (layer 43): long cords that climb, split and close again.

**Grain, everywhere in the game**: a surface whose grain runs along x or z is marked in its layer (+64, +128). The turn was made per vertex, so a triangle between two marks mixed turned and unturned coordinates and showed a scrambled strip. It is made in the fragment shader now, once for each triangle. Ropes, hoops, rails and roots in all regions gain from it.

**Studio**: `tools/stage.mjs` no longer shows the skyline as black shapes behind a model.
