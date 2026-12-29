// Vesper's legs: what the skirt leaves to be seen of them. Grey wool, and boots cut down from somebody's sea boots
import { Group, box, ring } from '../../sdf.mjs';
import { join, make } from '../../mesh.mjs';
import { BOOT, BRASS, LEG, V, growth, smooth } from './_rig.mjs';
import { hose, legs } from './vael_legs.mjs';
export default () => {
  const wet = growth(BOOT, { amount: 0.5, barnacles: 0.6, weed: 0.5, size: 0.013, where: (x, y) => smooth(0.3, 0.05, y) }), both = legs({ w: 1.06, hose: hose([0.24, 0.235, 0.23], [0.36, 0.06, 0.045], 0.036), boot: wet, up: 0.16, up2: 0.2 }), o = { h: 0.0048, tris: 1500, tris2: 260, edge: 0.07, hue: 0 };
  // a strap over each instep
  const kit = [1, -1].map(s => [ring([s * 0.138, 0.088, 0.012], 0.0585, 0.0055, { to: V.norm([0, 0.75, 0.66]), k: 0.002, paint: BOOT, bone: LEG(s).foot }), box([s * 0.138 + s * 0.05, 0.094, 0.026], [0.004, 0.0105, 0.0095], 0.002, { paint: BRASS, k: 0.001, bone: LEG(s).foot })]);
  return join(...both.map((L, i) => make(new Group([L, kit[i]].flat(9), { k: 0.006 }), { ...o, name: i ? 'vesper, right leg' : 'vesper, left leg' })));
};
