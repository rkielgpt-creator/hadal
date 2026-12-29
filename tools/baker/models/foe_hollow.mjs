// The Hollow Fathomers: a body, and the helms, hulls, shoulders and tools that fourteen divers wear in turn (src/foes/hollow.js), all painted onto one picture.
import { rest } from '../old.mjs';
import { parts } from '../parts.mjs';
import { thread } from './foe_hollow/chain.mjs';

const pieces = {
  hol_core: ['./foe_hollow/arms.mjs', './foe_hollow/waist.mjs', './foe_hollow/legs.mjs'],
  hol_maw: ['./foe_hollow/maw.mjs'],
  hol_neck: ['./foe_hollow/neck.mjs'],
  hol_kelp: ['./foe_hollow/kelp.mjs'],
  hol_net: ['./foe_hollow/net.mjs'],
  hol_prow: ['./foe_hollow/prow.mjs'],
  hol_bell: ['./foe_hollow/bell.mjs'],
  hol_hood: ['./foe_hollow/hood.mjs'],
  hol_whole: ['./foe_hollow/whole.mjs'],
  hol_bare: ['./foe_hollow/bare.mjs'],
  hol_reef: ['./foe_hollow/reef.mjs'],
  hol_lead: ['./foe_hollow/lead.mjs'],
  hol_fluke: ['./foe_hollow/fluke.mjs'],
  hol_stub: ['./foe_hollow/stub.mjs'],
  hol_maul: ['./foe_hollow/maul.mjs'],
  hol_pike: ['./foe_hollow/pike.mjs'],
  hol_lamp: ['./foe_hollow/lamp.mjs'],
  hol_chain: ['./foe_hollow/chain.mjs'],
};
export default async () => {
  const made = await parts(import.meta.url, pieces, { name: 'holMap', size: 2048, q: { relief: 66, colour: 74, matter: 58 } });
  // the cords of the net show the distance their outer side alone: half the surface, and all one sees of them
  made.hol_net.far = true;
  return { ...rest('foe_hollow', Object.keys(pieces)), ...made, hol_chain: { ...thread(made.hol_chain), far: true } };
};
