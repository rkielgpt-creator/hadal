// not sculpted yet: the old one, thinned, stands in for it
import { old } from '../../old.mjs';

export default () => old('abbess', 'abbess', { tris: 2400, tris2: 500, keep: (p, q) => q.lay === 7 && [22, 23, 24, 25].includes(q.bone) });
