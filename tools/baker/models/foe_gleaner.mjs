// The Gleaner. A net that every household in the parish knotted a fathom of. On the night the sea went up they took hold of it, and nobody let go. Its parts are in
// gleaner/, and _rig.mjs there says how it is made. The net that it throws is a mesh of its own. gleanerGrips: the lines that the fingers of its clutching hands turn on
import { parts } from '../parts.mjs';
import { V } from '../sdf.mjs';
import { HOLD, HOLDS, bones } from './gleaner/_rig.mjs';
import { castnet, joints } from './gleaner/cast.mjs';
// names written out in full, for that is how the baker knows whose sources they are
const PARTS = ['./gleaner/ropes.mjs', './gleaner/hands.mjs', './gleaner/catch.mjs', './gleaner/clutch.mjs', './gleaner/crown.mjs', './gleaner/web.mjs', './gleaner/hem.mjs'];
export default async () => ({ ...(await parts(import.meta.url, { gleaner: PARTS }, { name: 'gleanerMap', size: 2048, pad: 2, q: { relief: 82, colour: 80, matter: 74 } })), gleanerRig: bones, gleanerGrips: HOLDS.map((_, n) => V.norm(V.cross(HOLD(n).Y, HOLD(n).palm))), gleanerCast: castnet(), gleanerCastRig: joints });
