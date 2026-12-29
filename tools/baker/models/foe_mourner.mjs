// The Stilt Mourner: a hired mourner three metres and a half high, on two broken oars, with somebody else's face in a jar where his own would be (src/foes/mourner.js drives it,
// src/foes/mourner_jar.js draws the living jar). Its bones and the rig of its hands are kept from the first carving; everything that is seen is made here, on one picture.
import { rest } from '../old.mjs';
import { parts } from '../parts.mjs';

export default async () => ({
  ...rest('foe_mourner', ['mourner']),
  ...(await parts(import.meta.url, {
    mourner: ['./foe_mourner/coat.mjs', './foe_mourner/skirts.mjs', './foe_mourner/pall.mjs', './foe_mourner/body.mjs', './foe_mourner/legs.mjs', './foe_mourner/hands.mjs', './foe_mourner/oars.mjs', './foe_mourner/neck.mjs', './foe_mourner/crutch.mjs'],
  }, { name: 'mournerMap', size: 1536, q: { relief: 72, colour: 80, matter: 64 } })),
});
