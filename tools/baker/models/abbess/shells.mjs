// not sculpted yet: the old one, thinned, stands in for it
import { old } from '../../old.mjs';

export default () => old('abbess', 'abbess', { tris: 1500, tris2: 300, keep: (p, q) => q.lay === 11 && Math.abs(p[0]) > 0.3 && p[1] > 3.36 && p[2] < 0.32 && q.bone !== 3 });
