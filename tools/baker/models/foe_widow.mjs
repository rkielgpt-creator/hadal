// The Lantern Widow. Her husband was lost at sea, and she lit a lamp to bring him home. Her parts are in widow/, and _rig.mjs there says what she is and names her bones.
// widowAxes: [bone, the line it turns on] of every finger joint, for the game's hands
import { parts } from '../parts.mjs';
import { AXES, bones } from './widow/_rig.mjs';
// names written out in full, for that is how the baker knows whose sources they are
const PARTS = ['./widow/apron.mjs', './widow/lap.mjs', './widow/teeth.mjs', './widow/cheeks.mjs', './widow/trunk.mjs', './widow/bust.mjs', './widow/veil.mjs', './widow/arms.mjs', './widow/him.mjs', './widow/skirts.mjs', './widow/lamp.mjs'];
export default async () => ({ ...(await parts(import.meta.url, { widow: PARTS }, { name: 'widowMap', size: 2048, pad: 2, q: { relief: 82, colour: 82, matter: 74 } })), widowRig: bones, widowAxes: AXES.map(([b, a]) => [b, ...a]) });
