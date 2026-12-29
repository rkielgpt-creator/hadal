// What the Fathomer carries: the weapon, the lantern and what lives in it, the chain and the end of his line. They share one picture.
import { parts } from '../../parts.mjs';
import { thread } from './chain.mjs';

export default async () => {
  const out = await parts(import.meta.url, { fluke: ['./fluke.mjs'], lantern: ['./lantern.mjs'], jelly: ['./jelly.mjs'], chain: ['./chain.mjs'], lineend: ['./lineend.mjs'] }, { name: 'thingsMap', size: 1024, q: { relief: 74, colour: 80, matter: 64 } });
  return { ...out, chain: thread(out.chain) };
};
