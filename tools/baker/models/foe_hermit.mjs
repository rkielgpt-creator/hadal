// The Tolling Hermit: a man who took a vow of silence, moved into a fallen bell, and has outgrown it. What he is made of is told in the files beside this one.
import { rest } from '../old.mjs';
import { parts } from '../parts.mjs';

const hermit = [
  './foe_hermit/bell.mjs', './foe_hermit/crown.mjs', './foe_hermit/candles.mjs', './foe_hermit/trunk.mjs', './foe_hermit/mouth.mjs', './foe_hermit/head.mjs',
  './foe_hermit/arm0.mjs', './foe_hermit/arm1.mjs', './foe_hermit/arm2.mjs', './foe_hermit/arm3.mjs', './foe_hermit/arm4.mjs', './foe_hermit/arm5.mjs',
];
export default async () => ({ ...rest('foe_hermit', ['hermit']), ...(await parts(import.meta.url, { hermit }, { name: 'hermitMap', size: 2048, q: { relief: 74, colour: 80, matter: 64 } })) });
