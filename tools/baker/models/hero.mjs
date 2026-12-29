// The Fathomer: the body in parts that share one picture, what is carried (hero/things.mjs), and the small relics as they always were.
import { rest } from '../old.mjs';
import { parts } from '../parts.mjs';
import things from './hero/things.mjs';

// WITHOUT=mantle,hips leaves parts out, to look at the others while those are being worked on
const without = (process.env.WITHOUT || '').split(',').filter(Boolean),
  body = ['./hero/helm.mjs', './hero/cuirass.mjs', './hero/mantle.mjs', './hero/hips.mjs', './hero/arms.mjs', './hero/gauntlets.mjs', './hero/legs.mjs', './hero/greaves.mjs'].filter(f => !without.some(n => f.endsWith(`/${n}.mjs`)));
export default async () => {
  const [him, carried] = await Promise.all([parts(import.meta.url, { hero: body }, { name: 'heroMap', size: 2048, q: { relief: 66, colour: 74, matter: 58 } }), things()]);
  return { ...rest('hero', ['hero', ...Object.keys(carried)]), ...him, ...carried };
};
