// not sculpted yet: the old one, thinned, stands in for it
import { old } from '../../old.mjs';

export default () => old('abbess', 'abbess', { tris: 4200, tris2: 850, keep: (p, q) => q.lay === 7 && [6, 7, 8, 9, 10, 11, 12, 13].includes(q.bone) });
