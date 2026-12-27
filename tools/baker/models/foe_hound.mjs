// A Haul Hound. Mooring rope that was told so often how good it was that it learnt to come when it is called. Its parts are in hound/, and _rig.mjs there says what
// it is made of. The line that its head is thrown on is a mesh of its own
import { parts } from '../parts.mjs';
import { bones } from './hound/_rig.mjs';
import { heaving } from './hound/line.mjs';
// names written out in full, for that is how the baker knows whose sources they are
const PARTS = ['./hound/trunk.mjs', './hound/foreleg.mjs', './hound/hindleg.mjs', './hound/neck.mjs', './hound/head.mjs', './hound/tail.mjs', './hound/frays.mjs'];
export default async () => ({ ...(await parts(import.meta.url, { hound: PARTS }, { name: 'houndMap', size: 2048, q: { relief: 82, colour: 80, matter: 74 } })), houndRig: bones, houndLine: heaving() });
