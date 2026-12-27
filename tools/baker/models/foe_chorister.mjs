// The Brine Choristers: the body all three voices share, and what each of them has grown where the right hand was (src/foes/chorister.js),
// all painted onto one picture.
import { rest } from '../old.mjs';
import { parts } from '../parts.mjs';

export default async () => ({
  ...rest('foe_chorister', ['choir', 'choirTenor', 'choirTreble', 'choirBass']),
  ...(await parts(import.meta.url, {
    choir: ['./foe_chorister/head.mjs', './foe_chorister/face.mjs', './foe_chorister/body.mjs', './foe_chorister/veil.mjs', './foe_chorister/chest.mjs', './foe_chorister/limbs.mjs', './foe_chorister/cloth.mjs'],
    choirTenor: ['./foe_chorister/tenor.mjs'],
    choirTreble: ['./foe_chorister/treble.mjs'],
    choirBass: ['./foe_chorister/bass.mjs'],
  }, { name: 'choirMap', size: 1536, q: { relief: 70, colour: 78, matter: 62 } })),
});
