// not sculpted yet: the old one, thinned, stands in for it
import { old } from '../../old.mjs';

export default () => old('abbess', 'abbess', { tris: 1400, tris2: 300, keep: (p, q) => q.lay === 11 && p[2] > 0.3 && [3, 23, 25].includes(q.bone) });
