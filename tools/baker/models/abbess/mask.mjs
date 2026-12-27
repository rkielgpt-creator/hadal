// not sculpted yet: the old one, thinned, stands in for it
import { old } from '../../old.mjs';

export default () => old('abbess', 'abbess', { tris: 3400, tris2: 600, keep: (p, q) => q.bone === 26 || q.bone === 27 });
