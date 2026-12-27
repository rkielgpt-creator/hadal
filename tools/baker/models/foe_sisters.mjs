// Two at the Lights: Vael, Vesper, the lamp they share and the line it crosses on. Each of them is sculpted, dressed and painted in parts (sisters/), and each
// has a picture of her own. The weight Vesper fights with and its chain are things of their own, so that she can let them go
import { TAU, hash } from '../sdf.mjs';
import { parts } from '../parts.mjs';
import { LAY, M } from './_parts.mjs';
import { rig } from './sisters/_rig.mjs';
import * as vael from './sisters/vael_chains.mjs';
import * as vesper from './sisters/vesper_chains.mjs';
import { chain } from './sisters/weight.mjs';
const { sin, cos } = Math;
// names written out in full, for that is how the baker knows whose sources they are
const VAEL = ['./sisters/vael_body.mjs', './sisters/vael_cape.mjs', './sisters/vael_head.mjs', './sisters/vael_gallery.mjs', './sisters/vael_hair.mjs', './sisters/vael_legs.mjs', './sisters/vael_kit.mjs', './sisters/vael_hands.mjs'];
const VESPER = ['./sisters/vesper_body.mjs', './sisters/vesper_skirt.mjs', './sisters/vesper_head.mjs', './sisters/vesper_kerchief.mjs', './sisters/vesper_clock.mjs', './sisters/vesper_kit.mjs', './sisters/vesper_hands.mjs', './sisters/vesper_legs.mjs'];

// the line it travels on: 24 joints along z, one to a bone
function line() {
  const n = 24, r = 0.013, sides = 6, m = { pos: [], nrm: [], col: [], mat: [], lay: [], scl: [], bi: [], bw: [], idx: [] };
  for (let j = 0; j < n; j++) for (let i = 0; i <= sides; i++) {
    const a = (i / sides) * TAU, k = 0.75 + 0.4 * hash(j, i % sides, 2);
    m.pos.push(cos(a) * r, sin(a) * r, j / (n - 1));
    m.nrm.push(cos(a), sin(a), 0);
    m.col.push(...M.rope.c.map(v => v * k), 0.9);
    m.mat.push(1, 0, 0.12, 0.1);
    m.lay.push(LAY.rope);
    m.scl.push(9);
    m.bi.push(j, 0, 0, 0);
    m.bw.push(1, 0, 0, 0);
    if (i < sides && j < n - 1) {
      const p = j * (sides + 1) + i, q = p + sides + 1;
      m.idx.push(p, p + 1, q, p + 1, q + 1, q);
    }
  }
  return { ...m, pos: Float32Array.from(m.pos), nrm: Float32Array.from(m.nrm), col: Float32Array.from(m.col), mat: Float32Array.from(m.mat), lay: Uint8Array.from(m.lay), scl: Float32Array.from(m.scl), bi: Uint8Array.from(m.bi), bw: Float32Array.from(m.bw), idx: Uint32Array.from(m.idx) };
}

export default async () => ({
  ...(await parts(import.meta.url, { sisVael: VAEL, sisLamp: './sisters/lamp.mjs' }, { name: 'sisMap', size: 2048 })),
  ...(await parts(import.meta.url, { sisVesper: VESPER, sisWeight: './sisters/weight.mjs' }, { name: 'sisMap2', size: 2048 })),
  sisVaelRig: rig(vael.HAIR, vael.BEHIND, vael.WORKS), sisVesperRig: rig(vesper.HAIR, vesper.BEHIND, vesper.WORKS, 1), sisLine: line(), sisChain: chain(),
});
