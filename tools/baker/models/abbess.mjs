// Ondrel, the Hadal Abbess (src/foes/abbess.js, abbess_body.js): herself, one of the twelve arms she goes about on, and her staff, all painted onto one picture.
import { rest } from '../old.mjs';
import { parts } from '../parts.mjs';

// Their far versions leave out thin things that nobody sees from there (gills in the ruff, small bones in the ring, the edges of the chamber walls): they have been
// looked at side by side with the near ones, from seven metres and from fourteen
const seen = made => ({ ...made, abbess: { ...made.abbess, far: true }, crozier: { ...made.crozier, far: true } });
export default async () => ({
  ...rest('abbess', ['abbess', 'tentacle', 'crozier']),
  ...seen(await parts(import.meta.url, {
    abbess: [
      './abbess/mask.mjs', './abbess/within.mjs', './abbess/neck.mjs', './abbess/ruff.mjs', './abbess/shells.mjs', './abbess/ring.mjs',
      './abbess/trunk.mjs', './abbess/arms.mjs', './abbess/praying.mjs', './abbess/beads.mjs', './abbess/stole.mjs', './abbess/belt.mjs',
      './abbess/gown.mjs', './abbess/sleepers.mjs',
    ],
    tentacle: ['./abbess/tentacle.mjs'],
    crozier: ['./abbess/crozier.mjs'],
  }, { name: 'abbessMap', size: 2048, q: { relief: 74, colour: 80, matter: 64 } })),
});
