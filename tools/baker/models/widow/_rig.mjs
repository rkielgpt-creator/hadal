// The Lantern Widow: what her parts have in common. From along the street she is a woman on her knees behind a lamp. From close to, only the upper half of her is: below
// the waist the skirts are an anglerfish, and its mouth opens in her lap, behind the lace of an apron that is not lace. The lamp hangs on a door bracket that has grown out
// of her back. She walks on her hands. And behind, where she cannot see him, is the man she lights it for. He did come home. He has grown into the small of her back, as
// the male of an anglerfish does, and it is he who carries her
import { TAU, V, Group, ball, bar, box, clamp, curve, cut, drum, fbm, field, frame, hash, lathe, lerp, limb, noise, only, ridge, ring, rope, smooth } from '../../sdf.mjs';
import { LAY, M } from '../_parts.mjs';
import { brass, glass, iron, leather, linen, over, steel, wool, wood } from '../../matter.mjs';
import { eye, lip, nail, skin, tooth } from '../../anatomy.mjs';
import { mixIn } from '../_rope.mjs';
export { Group, LAY, M, TAU, V, ball, bar, box, brass, clamp, curve, cut, drum, eye, fbm, field, frame, glass, hash, iron, lathe, leather, lerp, limb, linen, lip, mixIn, nail, noise, only, over, ridge, ring, rope, skin, smooth, steel, tooth, wood, wool };
const { sin, cos, abs, max, min, sqrt, PI, hypot } = Math, D = PI / 180;
export { D, PI, abs, cos, hypot, max, min, sin, sqrt };

// ───── bones, by name
export const bones = [], N = {};
const add = (name, p, from) => {
  N[name] = bones.length;
  bones.push([...p, from === undefined ? -1 : N[from]]);
  return p;
};
export const at = name => bones[N[name]].slice(0, 3);
// the elbow of an arm of two lengths between shoulder and wrist, bent towards `pole`: the game bends it with the same sum (Skel.limb), and a joint modelled on the other
// side of that line would be wrung half round
export const bent = (S, W, a, b, pole) => {
  const v = V.sub(W, S), d = min(V.len(v), (a + b) * 0.999), y = V.norm(v), t = (a * a - b * b + d * d) / (2 * d), q = V.norm(V.sub(pole, V.mul(y, V.dot(pole, y))));
  return V.add(V.mad(S, y, t), V.mul(q, sqrt(max(0, a * a - t * t))));
};
// where the joints of hand({ pose: 'plant' }) come to lie: [[root, second, end joint, tip] of four fingers, …, the thumb's], and the line each one turns on
const PLANT = { f: [-34, 60, 32], more: -2, gap: 16, th: [62, -6, 26] };
export function knuckles({ wrist, to, palm, size, side, long = 1 }) {
  const Y = V.norm(V.sub(to, wrist)), Z = V.norm(V.sub(palm, V.mul(Y, V.dot(palm, Y)))), X = V.mul(V.cross(Z, Y), side), P = (x, y, z) => V.add(V.add(V.add(wrist, V.mul(X, x * size)), V.mul(Y, y * size)), V.mul(Z, z * size)), out = [];
  for (let i = 0; i < 4; i++) {
    const x = lerp(0.152, -0.158, i / 3), dx = x - 0.045, L = (0.49 - 3.3 * dx * dx) * long, a0 = (dx / 0.105) * PLANT.gap * D, d0 = V.norm(V.add(V.mul(Y, cos(a0)), V.mul(X, sin(a0)))), J = [P(x, 0.535 - 2.6 * dx * dx, -0.012)];
    let th = 0;
    PLANT.f.forEach((f, j) => {
      th += (f + PLANT.more * i * (j < 2 ? 1 : 0.5)) * D;
      J.push(V.mad(J[j], V.add(V.mul(d0, cos(th)), V.mul(Z, sin(th))), [0.46, 0.29, 0.25][j] * L * size));
    });
    out.push({ J, axis: V.norm(V.cross(d0, Z)) });
  }
  let d = V.norm(V.add(V.add(V.mul(Y, cos(PLANT.th[0] * D)), V.mul(X, sin(PLANT.th[0] * D) * 0.9)), V.mul(Z, 0.28))), q = V.add(V.mul(Z, 0.75), V.mul(X, -0.65)), fz = V.norm(V.sub(q, V.mul(d, V.dot(q, d))));
  const fx = V.cross(d, fz), J = [P(0.085, 0.07, 0.03)];
  [0.245, 0.18, 0.165].forEach((l, j) => {
    if (j) (d = V.add(V.mul(d, cos(PLANT.th[j] * D)), V.mul(fz, sin(PLANT.th[j] * D)))), (fz = V.cross(fx, d));
    J.push(V.mad(J[j], d, l * size));
  });
  out.push({ J, axis: fx });
  return out;
}

add('root', [0, 0, 0]);
add('body', [0, 0.62, -0.14], 'root'); // the fish
add('loins', [0, 0.6, -0.5], 'body'); // where he is
add('up', [0, 0.72, -0.22], 'body'); // the upper jaw, which is her apron
add('low', [0, 0.64, -0.2], 'body'); // the lower one, which is her lap
add('pouch', [0, 0.36, 0.2], 'low');
add('pouchL', [0.24, 0.4, 0.0], 'low');
add('pouchR', [-0.24, 0.4, 0.0], 'low');
add('tongue1', [0, 0.5, 0.0], 'low');
add('tongue2', [0, 0.47, 0.17], 'tongue1');
add('tongue3', [0, 0.475, 0.32], 'tongue2');
add('waist', [0, 0.95, -0.16], 'body');
add('chest', [0, 1.12, -0.155], 'waist');
add('neck', [0, 1.36, -0.15], 'chest');
add('head', [0, 1.46, -0.115], 'neck');
// the bracket. It is iron, and broken in three places, and she has healed round the breaks. So that is where it bends
export const ROD = [[0, 1.2, -0.27], [0, 1.58, -0.43], [0, 2.0, -0.27], [0, 2.14, 0.2], [0, 1.93, 0.74]];
ROD.forEach((p, i) => add(i < 4 ? 'rod' + (i + 1) : 'lamp', p, i ? 'rod' + i : 'chest'));
export const LAMP = [0, 1.58, 0.74]; // the middle of its light
[[0.035, 0.02, 0.5], [-0.04, 0.0, 2.6], [0.0, -0.035, 4.4]].forEach(([x, z, a], i) => {
  add('root' + i + 'a', [LAMP[0] + x, LAMP[1] - 0.185, LAMP[2] + z], 'lamp');
  add('root' + i + 'b', [LAMP[0] + x * 1.5 + 0.02 * sin(a), LAMP[1] - 0.33, LAMP[2] + z * 1.5 + 0.02 * cos(a)], 'root' + i + 'a');
});
// her arms, which were always long for reaching up to a lamp
export const SHOULDER = s => [s * 0.178, 1.29, -0.145], WRIST = s => [s * 0.6, 0.112, 0.5], UPPER = 0.69, FORE = 0.76, HANDS = 0.25, POLE = s => [s * 0.9, 0.55, -0.45];
export const ELBOW = s => bent(SHOULDER(s), WRIST(s), UPPER, FORE, POLE(s));
// his: a rower's
export const HSHOULDER = s => [s * 0.205, 0.76, -0.68], HWRIST = s => [s * 0.6, 0.104, -0.86], HUPPER = 0.42, HFORE = 0.43, HHANDS = 0.225, HPOLE = s => [s * 0.85, 0.7, 0.25];
export const HELBOW = s => bent(HSHOULDER(s), HWRIST(s), HUPPER, HFORE, HPOLE(s));
export const WAY = (s, his) => V.norm(his ? [s * 0.42, 0, -1] : [s * 0.22, 0, 1]); // where the fingers point
// a hand tipped forward from its wrist until its finger ends stand on the floor. anatomy's planted() does the same; this one keeps the angle
export const STAND = (s, his) => {
  const wrist = his ? HWRIST(s) : WRIST(s), size = his ? HHANDS : HANDS, f = WAY(s, his), long = his ? 1 : 1.12, aim = a => ({ wrist, to: [wrist[0] + f[0] * cos(a), wrist[1] - sin(a), wrist[2] + f[2] * cos(a)], palm: [-f[0] * sin(a), -cos(a), -f[2] * sin(a)], size, side: s, long });
  let lo = -0.3, hi = 1.5;
  for (let i = 0; i < 16; i++) {
    const mid = (lo + hi) / 2;
    if (min(...knuckles(aim(mid)).slice(0, 4).map(q => q.J[3][1])) - 0.045 * size > 0.001) lo = mid;
    else hi = mid;
  }
  return aim((lo + hi) / 2);
};
export const AXES = []; // [bone, the line it turns on], for the fingers
for (const his of [0, 1]) for (const s of [1, -1]) {
  const t = (his ? 'h' : '') + (s > 0 ? 'L' : 'R'), K = knuckles(STAND(s, his));
  if (his && s > 0) {
    add('his', [0, 0.8, -0.64], 'loins'); // between his shoulders
    add('hips', [0, 0.5, -1.03], 'his');
    add('face', [0, 0.84, -0.53], 'loins');
  }
  add('arm' + t, his ? HSHOULDER(s) : SHOULDER(s), his ? 'his' : 'chest');
  add('fore' + t, his ? HELBOW(s) : ELBOW(s), 'arm' + t);
  add('hand' + t, his ? HWRIST(s) : WRIST(s), 'fore' + t);
  // hers have two joints to a finger. His go together
  if (his) {
    const m = j => V.mul([1, 2].reduce((a, i) => V.add(a, K[i].J[j]), [0, 0, 0]), 0.5), ax = V.norm(V.add(K[1].axis, K[2].axis));
    add('grip' + t, m(0), 'hand' + t);
    add('ends' + t, m(1), 'grip' + t);
    add('thumb' + t, K[4].J[1], 'hand' + t);
    AXES.push([N['grip' + t], ax], [N['ends' + t], ax], [N['thumb' + t], K[4].axis]);
  } else K.forEach(({ J, axis }, i) => {
    const o = i > 3 ? 1 : 0;
    add('f' + i + 'a' + t, J[o], 'hand' + t);
    add('f' + i + 'b' + t, J[o + 1], 'f' + i + 'a' + t);
    AXES.push([N['f' + i + 'a' + t], axis], [N['f' + i + 'b' + t], axis]);
  });
}
// his legs have grown together
export const TAIL = [[0, 0.355, -1.27], [0, 0.225, -1.53], [0, 0.12, -1.79], [0, 0.075, -2.0]];
TAIL.forEach((p, i) => add('tail' + i, p, i ? 'tail' + (i - 1) : 'hips'));

// ───── the bell of her skirts: how far out it stands at height y, a from the front round to her left
const LINE = [[0.95, 0.118, 0.1], [0.9, 0.165, 0.15], [0.82, 0.262, 0.26], [0.72, 0.365, 0.39], [0.6, 0.452, 0.5], [0.48, 0.505, 0.565], [0.36, 0.54, 0.6], [0.28, 0.56, 0.61]];
export const bell = (a, y, fat = 0) => {
  let i = 0;
  while (i < LINE.length - 2 && y < LINE[i + 1][0]) i++;
  const [p, q] = [LINE[i], LINE[i + 1]], t = clamp((p[0] - y) / (p[0] - q[0])), x = lerp(p[1], q[1], t) + fat, z = lerp(p[2], q[2], t) + fat, back = 0.5 - 0.5 * cos(a);
  return [sin(a) * x, y, -0.15 + cos(a) * z * lerp(1, 0.92, back)];
};
// strips of cloth that swing: eight of the skirts, her left first of each pair; six of the veil; a rag at each elbow; his shirt tails
export const SKIRTS = [48, -48, 80, -80, 112, -112, 141, -141].map(a => a * D);
SKIRTS.forEach((a, k) => [0.82, 0.6, 0.37, 0.14].forEach((y, i) => add('skirt' + k + i, bell(a, y, 0.02), i ? 'skirt' + k + (i - 1) : k < 4 ? 'up' : 'body'))); // the ones in front lie over the apron, and go up with it
export const VEIL = [
  [[0.075, 1.31, 0.02], [0.1, 1.13, 0.06], [0.12, 0.96, 0.08]], [[0.215, 1.31, -0.13], [0.3, 1.12, -0.13], [0.34, 0.93, -0.13]], [[0.11, 1.33, -0.29], [0.17, 1.1, -0.4], [0.2, 0.86, -0.47]],
].flatMap(P => [P, P.map(p => [-p[0], p[1], p[2]])]);
VEIL.forEach((P, k) => P.forEach((p, i) => add('veil' + k + i, p, i ? 'veil' + k + (i - 1) : k < 2 ? 'neck' : 'chest')));
for (const s of [1, -1]) [[s * 0.15, 0.5, -1.02], [s * 0.185, 0.335, -1.09]].forEach((p, i) => add('shirt' + (s > 0 ? 'L' : 'R') + i, p, i ? 'shirt' + (s > 0 ? 'L' : 'R') + (i - 1) : 'hips'));
export const chainOf = (n, P) => P.map((p, i) => [N[n + i], p]);

// ───── the mouth, as it is modelled: half open. a runs round it from the middle in front, + to her left
export const REACH = 1.72; // where its corners are
export const LIP = a => [sin(a) * 0.45, 0.665 + 0.062 * (1 - cos(a)), -0.13 + cos(a) * 0.63];
export const JAW = a => [sin(a) * 0.435, 0.465 + 0.205 * (1 - cos(a)) * 0.98, -0.13 + cos(a) * 0.605];
// nothing hangs on these. They are where the edges of the two jaws are, so that the skirts can lie over them: the upper one's left and right, behind and in front, and the lower one's
for (const [n, f, b] of [['lip', LIP, 'up'], ['jaw', JAW, 'low']]) for (const s of [1, -1]) [96, 38].forEach((a, i) => add(n + (s > 0 ? 'L' : 'R') + i, f(s * a * D), b));
