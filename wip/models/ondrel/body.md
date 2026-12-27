# Ondrel's body: notes

Files, all in /home/user/hadal/tools/baker/models/abbess/: arms, praying, trunk, stole, beads, belt.

## How things hang together
- arms.mjs gives `digit`, `mixc`, `seat` to praying.mjs; trunk.mjs gives `laced(q, y)` and `carried(y)` to stole.mjs. A change in the first re-bakes the second.
- `laced(q, y)` in trunk.mjs is the corset's surface: q the angle from the front, y the height. The stole, lacing, hem, eyelets and busk all lie on it.
- Below the waist everything lies on `outline(y)` of frame.mjs plus a distance: tabs 3.6 to 5.6 cm, belt 6 to 7.3, chatelaine from 7 cm on down a slope of 0.46 rad, apron strings 9.8, stole 3.4 to 7.4.
  The top tier of the gown swells to 10 cm at y 2.25. If the gown grows wider, change `over_`, `skirt`, `tilt` in belt.mjs and `far` in trunk.mjs. /tmp/w/ab_body/where.mjs and gownrad.mjs measure it.
- The corset ends at y 2.588 under the tabs. Lower down it came through the pleats.
- Orientation in strips: the face looks along (down x right). The frames of the two great arms are mirror images, so what is tied round the left has turn: false and round the right turn: true.
- Colours of the lines in `mark` multiply. Four fine lines on one knuckle become one red spot at 6 mm a texel; `tint` in `digit` damps them.
- The rosary's side strands sag close to the breast on purpose. tests/abbess.js takes vertices of bone 3 for her chest; when the strands ran straight to the wrists the test found her hands inside it.
- The hand strands are wound over the backs of the praying hands and stay on bones 23 and 25 until y 3.185, then go over to bone 14. The brief wanted (3.28 - y) / .18.

## Unfinished
- Near 13,001 triangles (12,000 asked), far 2,351 (2,300).
- arms.mjs needs 21 to 28 s of building alone (under 20 asked); trunk.mjs 15 to 21 s.
- Mesh on upper arms and shoulders: 90% of the skin has edges under 9 cm, long ones along the arm. 2.5 to 3.5 cm would need about 3,400 triangles an arm. Cuts there will be coarse.
- tests/abbess.js, "falls": praying hands 2.23 cm in her on the average, 1.7 allowed. Nearly all of it is "broken open: left / right praying hand in gown". The pose lets the long hands hang into the wider gown.
- Praying hands are 43 cm long, not 24: wrist and finger ends in the brief are that far apart.
- Cuffs and hem are eyelet lace with large holes; finer lace turns to spots at this size of picture.
- The number on the linen cloth can only just be read. The bow behind is a little angular.
- The claws of the fist stand free behind the staff.
