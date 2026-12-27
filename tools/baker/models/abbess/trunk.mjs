// not sculpted yet: the old one, thinned, stands in for it
import { old } from '../../old.mjs';

export default () => old('abbess', 'abbess', { tris: 3000, tris2: 600, keep: (p, q) => (q.lay === 11 && Math.abs(p[0]) < 0.42 && p[1] < 3.62 && p[2] < 0.3 && [1, 2, 3, 6, 10].includes(q.bone)) || (q.lay === 7 && q.bone === 1) });
