// not sculpted yet: the old one, thinned, stands in for it
import { old } from '../../old.mjs';

export default () => old('abbess', 'abbess', { tris: 2600, tris2: 500, keep: (p, q) => q.lay === 7 && q.bone === 3 && p[1] > 3.36 && Math.hypot(p[0], p[2]) > 0.2 && p[0] * p[0] < 0.25 });
