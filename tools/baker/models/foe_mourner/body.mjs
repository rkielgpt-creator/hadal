// Who is inside: a drowned man, long and thin, wet, grey, violet where the blood has sunk, in what is left of a linen shirt. Nobody sees him until the coat is cut open;
// only two fingers' width of his wrists shows between cuff and glove. Trunk and arms are closed, so that a cut goes through somebody.
import { Group, V, noise, clamp, lerp, smooth, fbm } from './_s.mjs';
import { join, make } from '../../mesh.mjs';
import { DROWNED, arm, skin, torso } from '../../anatomy.mjs';
import { ELB, RIG, SHD, WRI, flip } from './frame.mjs';

const GREY = skin({ ...DROWNED, tone: [0.5, 0.49, 0.47], veins: 1, blue: 0.6, dead: 0.9, wet: 0.7, seed: 7 });
const SHIRT = { c: [0.5, 0.485, 0.43], rough: 0.7, soft: 0.2, lay: 5, scl: 15, fine: (x, y, z) => 0.0012 * noise(x * 30, y * 60, z * 30, 3), look(t) { const p = t.p, a = fbm(p[0] * 9, p[1] * 9, p[2] * 9, 3, 4); t.c = V.lerp(t.c, [0.34, 0.33, 0.27], clamp(0.3 + a)); t.rough = lerp(0.75, 0.5, clamp(0.3 + a)); t.c = V.lerp(t.c, [0.165, 0.16, 0.168], smooth(3.06, 3.03, p[1])); } };
export default () => {
  const build = { gaunt: 0.75, old: 0.4, seed: 5 };
  const T = torso({ pelvis: [0, 2.955, -0.004], waist: [0, 3.08, -0.004], chest: [0, 3.31, -0.006], neck: [0, 3.585, -0.012], shoulders: [[0.158, 3.505, -0.012], [-0.158, 3.505, -0.012]], hips: [[0.07, 2.93, 0], [-0.07, 2.93, 0]], bones: { pelvis: 1, waist: 2, chest: 3, clavicles: [6, 10] }, ...build, skin: SHIRT });
  const A = s => arm({ shoulder: s > 0 ? SHD : flip(SHD), elbow: s > 0 ? ELB : flip(ELB), wrist: V.mad(s > 0 ? WRI : flip(WRI), s > 0 ? RIG.L.d : RIG.R.d, 0.004), side: s, thick: 0.74, palm: V.mul((s > 0 ? RIG.L : RIG.R).n, -1), bones: s > 0 ? { trunk: 3, clavicle: 6, upper: 7, fore: 8, hand: 9 } : { trunk: 3, clavicle: 10, upper: 11, fore: 12, hand: 13 }, ...build, skin: GREY });
  return join(make(new Group([T], { k: 0.02 }), { h: 0.0075, tris: 520, tris2: 56, edge: 0.064, hue: 0, name: 'trunk' }), ...[1, -1].map(s => make(new Group([A(s)], { k: 0.012 }), { h: 0.0055, tris: 240, tris2: 38, edge: 0.078, hue: 0, name: 'arm' })));
};
