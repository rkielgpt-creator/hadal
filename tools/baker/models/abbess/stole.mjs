// not sculpted yet: the old one, thinned, stands in for it
import { old } from '../../old.mjs';

export default () => old('abbess', 'abbess', { tris: 1200, tris2: 250, keep: (p, q) => q.lay === 5 });
