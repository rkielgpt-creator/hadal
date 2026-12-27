// What Tamsin casts when she is short of hands, and what she casts it in. See casting/_rig.mjs for who he is
//   casting       half a man, on his bones
//   castingBits   the same man broken into seventeen, each piece on a bone of its own. castingBitsRig: [x, y, z, which of his bones it was on]
//   tamMould      the clay he comes out of, in two halves
//   tamShards     and that broken. mouldShards: see casting/shards.mjs
import { parts } from '../parts.mjs';
import { bones } from './casting/_rig.mjs';
import { bits } from './casting/bits.mjs';
import { mouldBones } from './casting/mould.mjs';
import { shards } from './casting/shards.mjs';

export default async () => ({
  ...(await parts(import.meta.url, { casting: './casting/man.mjs', castingBits: './casting/bits.mjs' }, { name: 'castMap', size: 1024 })),
  ...(await parts(import.meta.url, { tamMould: './casting/mould.mjs', tamShards: './casting/shards.mjs' }, { name: 'mouldMap', size: 1024 })),
  castingRig: bones,
  castingBitsRig: bits,
  mouldRig: mouldBones,
  mouldShards: shards,
});
