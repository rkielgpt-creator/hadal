// not sculpted yet: the old one, thinned, stands in for it
import { old } from '../../old.mjs';

export default () => old('abbess', 'abbess', { tris: 1200, tris2: 240, keep: (p, q) => q.lay === 7 && (q.bone === 4 || q.bone === 5) });
