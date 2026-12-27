// not sculpted yet: the old one, thinned, stands in for it
import { old } from '../../old.mjs';

export default () => old('abbess', 'abbess', { tris: 2000, tris2: 350, keep: (p, q) => q.lay === 15 });
