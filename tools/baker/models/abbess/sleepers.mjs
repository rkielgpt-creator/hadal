// not sculpted yet: nothing to see
import { ball } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';

export default () => make(ball([0, 2.5, 0], 0.02, { c: [0.1, 0.08, 0.1], rough: 0.8, lay: 7, scl: 8, bone: 1 }), { h: 0.006, tris: 40, tris2: 12, hue: 0 });
