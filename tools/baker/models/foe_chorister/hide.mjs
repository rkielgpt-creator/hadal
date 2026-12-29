// The hood: one heavy hide of drowned wool from the crown over the shoulders to the elbows, open in front, torn into points below, and grown into the
// skin wherever it has lain against it for thirty years. It is written once, as a field, and meshed twice: finely round the face (head.mjs) and more
// coarsely below the chin (veil.mjs), so both must ask the same questions here. What the three voices grow out of it asks them too.
import { V, clamp, fbm, lerp, noise, smooth } from '../../sdf.mjs';
import { over } from '../../matter.mjs';
import { P, HOOD, SKIN, LAY } from './frame.mjs';
const { abs, max, min, sin, cos, atan2, hypot, PI } = Math;

// where the upper mesh hands over to the lower: a slope from the nape down to the collarbones, that the stole lies over
export const SEAM = 1.72;
export const seam = (x, y, z) => SEAM - 0.45 * (z + 0.03) - y;
const smin = (a, b, k) => { const h = clamp(0.5 + (0.5 * (b - a)) / k); return lerp(b, a, h) - k * h * (1 - h); };
// an egg, and everything straight below its widest line: cloth falls from there, it does not follow the neck in
const egg = (x, y, z, c, r) => {
  const px = (x - c[0]) / r[0], py = max(0, y - c[1]) / r[1], pz = (z - c[2]) / r[2], a = hypot(px, py, pz), b = hypot(px / r[0], py / r[1], pz / r[2]);
  return (a * (a - 1)) / (b || 1e-9);
};
// a pole, and everything straight below it
const pole = (x, y, z, a, b, r, thin = 1) => {
  const dx = b[0] - a[0], dz = b[2] - a[2], t = clamp(((x - a[0]) * dx + (z - a[2]) * dz) / (dx * dx + dz * dz)), qy = a[1] + (b[1] - a[1]) * t;
  // wet cloth that hangs from both sides of an arm closes below it
  return hypot(x - a[0] - dx * t, max(0, y - qy), z - a[2] - dz * t) - r * lerp(1, thin, smooth(0.0, 0.17, qy - y));
};
const SH = [P(7), P(11)], EL = [P(8), P(12)];
export const SKULL = { c: [0, 1.93, -0.012], r: [0.106, 0.142, 0.118] };
// what it lies on: the skull with the tip of the hood fallen back on it, the slope of neck and shoulders, the upper arms, the barrel of the ribs, the blades
export const under = (x, y, z) => {
  const ax = abs(x);
  let d = smin(egg(x, y, z, SKULL.c, SKULL.r), hypot(x * 1.15, (y - 2.052) * 0.85, (z + 0.078) * 0.8) - 0.043, 0.07);
  d = smin(d, pole(ax, y, z, [0.045, 1.845, -0.036], [0.205, 1.652, -0.03], 0.052), 0.075);
  for (let i = 0; i < 2; i++) d = smin(d, pole(x, y, z, SH[i], EL[i], 0.044, 0.3), 0.05);
  d = smin(d, egg(x, y, z, [0, 1.48, -0.012], [0.126, 0.19, 0.1]), 0.06);
  // the shoulder blades stand out of the back like wings, and it clings to them
  const q = hypot((ax - 0.076) / 0.042, (y - 1.5 + 0.35 * (ax - 0.076)) / 0.1, (z + 0.106) / 0.03);
  return q > 3 ? d : smin(d, (q - 1) * 0.03, 0.035);
};
const ramp = T => v => {
  let i = 0;
  while (i < T.length - 2 && v > T[i + 1][0]) i++;
  return lerp(T[i][1], T[i + 1][1], clamp((v - T[i][0]) / (T[i + 1][0] - T[i][0])));
};
// half the width it stands open in front, by height: the arch round the face, the slit that is laced over the breastbone, then wide round the opened chest
const open = ramp([[1.4, 0.2], [1.47, 0.158], [1.54, 0.128], [1.585, 0.07], [1.62, 0.038], [1.7, 0.034], [1.75, 0.042], [1.79, 0.07], [1.85, 0.098], [1.93, 0.107], [1.985, 0.096], [2.02, 0.062], [2.043, 0]]);
// metres from the rim of that opening as one sees it from in front, written down once, every 3 mm: less than nothing inside it
const NX = 160, NR = 340, RIM = new Float32Array((NX + 1) * (NR + 1));
{
  const L = Array.from({ length: 90 }, (_, i) => { const y = 1.36 + (i / 89) * 0.683; return [open(y), y]; });
  for (let j = 0; j <= NR; j++) for (let i = 0; i <= NX; i++) {
    const x = i * 0.003, y = 1.15 + j * 0.003;
    let d = 9;
    for (let k = 0; k + 1 < L.length; k++) {
      const [ax, ay] = L[k], ex = L[k + 1][0] - ax, ey = L[k + 1][1] - ay, t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey));
      d = min(d, hypot(x - ax - ex * t, y - ay - ey * t));
    }
    RIM[j * (NX + 1) + i] = y < 2.043 && x < open(y) ? -d : d;
  }
}
// metres from its front edge, measured in the cloth: less than nothing where there is none
export const edge = (x, y, z) => {
  const u = clamp(abs(x) / 0.003, 0, NX - 0.001), v = clamp((y - 1.15) / 0.003, 0, NR - 0.001), i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * (NX + 1) + i;
  const d = (RIM[k] * (1 - f) + RIM[k + 1] * f) * (1 - g) + (RIM[k + NX + 1] * (1 - f) + RIM[k + NX + 2] * f) * g;
  return max(d + 0.007 * fbm(x * 25, y * 25, z * 25, 2, 31), 0.012 - z);
};
const points = v => abs(v - Math.floor(v) - 0.5) * 2;
// metres to the end of the cloth, less than nothing where there is some: elbows at the sides, longer behind, torn into points all round; and on each arm it
// ends in a ragged cuff above the elbow
const hem = (x, y, z) => {
  const a = atan2(x, z + 0.02), b = abs(a) / PI, base = lerp(lerp(1.5, 1.32, smooth(0.12, 0.42, b)), 1.2, smooth(0.55, 0.95, b));
  const tri = points((a * 13) / (2 * PI) + 0.4 * noise(a * 2.2, 3, 1, 12)), low = base - 0.045 + 0.125 * tri ** 1.3 * (0.55 + 0.45 * noise(a * 5, 1, 2, 14)) + 0.012 * noise(a * 40, 2, 2, 15);
  return max(low - y, abs(x) - 0.348 - 0.05 * points(y * 9 + z * 11 + (x > 0 ? 0.3 : 0)) * (0.7 + 0.5 * noise(y * 9, z * 9, 3, 16)));
};
// Folds. Wet wool lies in round ridges with sharp valleys between: they begin at the crown and at the shoulders and are deepest at the hem; on an arm they
// fall across it. Round the neck the weight of the whole has pushed it down into rolls that lie on one another
const cusp = v => 2 * abs(cos(v)) - 1.27;
const fold = (x, y, z) => {
  const ax = abs(x), a = atan2(x, z + 0.02), f = a * 5.2 + 26 * (x > 0 ? 1 : -1) * max(0, ax - 0.15) + 1.5 * noise(a * 1.4, y * 2.6, 1, 3) + y * 1.3;
  const drop = 0.32 * smooth(2.05, 1.9, y) * smooth(0.02, -0.06, z) + 0.68 * smooth(1.94, 1.45, y), big = cusp(f) * (0.75 + 0.5 * noise(a * 1.7, y * 1.5, 4, 8)), small = cusp(f * 2.3 + 2 * noise(a * 2, y * 3, 2, 4));
  const n = smooth(1.87, 1.8, y) * smooth(1.655, 1.71, y) * smooth(0.4, 1.3, abs(a)), roll = n * cusp(((y + 0.03 * cos(a) + 0.02 * noise(a * 1.6, 2, 5, 9)) * PI) / 0.052) * (0.7 + 0.6 * noise(a * 1.9, y * 6, 3, 11));
  return drop * (0.0165 * big + 0.005 * small) * (1 - 0.6 * n) + 0.0085 * roll + 0.005 * fbm(x * 9, y * 6, z * 9, 2, 5) * smooth(2.06, 1.8, y);
};
// at the collarbones it has become skin outright and lies close
const bare = (x, y, z) => smooth(0.03, 0.075, z) * smooth(1.5, 1.57, y) * smooth(1.76, 1.69, y);
// round the face its edge has been turned back and lies in a thick roll, that throws its shadow on the brow
const roll = (x, y, e) => 0.0165 * smooth(0.004, 0.03, e) * smooth(0.072, 0.036, e) * smooth(1.775, 1.84, y) * (1 + 0.45 * noise(x * 17, y * 13, 3, 27));
const lift = (x, y, z, e) => lerp(0.0015, 0.0155 + fold(x, y, z) * (1 - 0.75 * bare(x, y, z)), smooth(0, 0.075, e)) + roll(x, y, e);
// `lo`: how thin it may get where it runs out into skin (half its thickness, metres): the coarser mesh needs more
export const hide = (lo = 0.0035) => (x, y, z) => {
  const D = under(x, y, z);
  if (D > 0.09 || D < -0.03) return D > 0 ? D - 0.055 : 0.02 - D;
  // where the fine mesh hands over it is as thick as the coarse one, or there would be a step
  const l = lo > 0.006 ? lo : lerp(0.0068, lo, smooth(0.0, 0.06, -seam(x, y, z)));
  const e = edge(x, y, z), h = hem(x, y, z), T = lerp(l, 0.0083, smooth(0, 0.06, e)) * lerp(0.75, 1, smooth(0, -0.05, h));
  return max(abs(D - lift(x, y, z, e)) - max(T, l), -e, h) * 0.7;
};
// the same as something solid, for whatever lies on it: metres to its outside, wherever there is any of it
export const outer = (x, y, z) => max(under(x, y, z) - lift(x, y, z, edge(x, y, z)) - 0.0075, hem(x, y, z)) * 0.8;
// more than nothing on its outside, less on its inside
const outside = (x, y, z) => under(x, y, z) - lift(x, y, z, edge(x, y, z));
// 0 where it is wool, 1 where it has become skin: round the face, down both front edges and over the collarbones
export const grown = (x, y, z) => smooth(0.075, 0.014, edge(x, y, z) * lerp(lerp(1.7, 1.1, bare(x, y, z)), 2.1, smooth(1.77, 1.85, y)) + 0.03 * fbm(x * 21, y * 21, z * 21, 3, 6));

const wool = HOOD(3), skin = SKIN(9);
export const GRAIN = 15; // one size of grain for both, so that nothing is drawn out where one becomes the other
export const HIDE = over({ ...wool, soft: 0.25, scl: GRAIN }, {
  fine(x, y, z) {
    // round the face the skin is puckered where it was sewn: short wrinkles that run towards the edge
    const g = grown(x, y, z);
    return g > 0 && g < 1 ? 0.0011 * g * (1 - g) * 4 * noise(atan2(x, y - 1.9) * 26, y * 14, z * 14, 7) : 0;
  },
  look(t, x, y, z, own) {
    const [px, py, pz] = t.p, g = grown(px, py, pz);
    // where the two meshes meet there is an edge, but nobody should see it
    const near = smooth(0.0, 0.018, abs(seam(px, py, pz)));
    t.edge *= near;
    t.form *= near;
    // and it is dark under the cord that was sewn over it
    const shut = smooth(0.016, 0.004, abs(seam(px, py, pz)));
    // its inside is brown and matted
    const inn = smooth(0.002, -0.002, outside(px, py, pz)) * smooth(1.8, 1.7, py);
    t.c = V.lerp(t.c, [0.085, 0.09, 0.07], inn * 0.8);
    // green slime in the valleys and salt on what stands out, where it dried when the crypt was still dry
    t.c = V.lerp(t.c, [0.05, 0.1, 0.07], smooth(0.1, 0.8, -t.form + 0.4 * noise(px * 13, py * 7, pz * 13, 21)) * 0.6);
    // the seam over the crown, and where it is rubbed bare: every ridge of a fold, the whole hem
    const sewn = smooth(0.006, 0.002, abs(px + 0.004 * noise(py * 40, pz * 40, 1, 5))) * smooth(1.9, 1.96, py + 0.3 * pz);
    t.c = V.lerp(t.c, [0.02, 0.025, 0.022], sewn * 0.9);
    const far = -hem(px, py, pz), low = smooth(0.075, 0.0, far);
    t.c = V.lerp(t.c, [0.4, 0.41, 0.33], clamp(0.5 * max(0, t.edge) + 0.13 * max(0, t.form) + 0.5 * low * (0.5 + 0.5 * noise(px * 60, py * 60, pz * 60, 3))) * (1 - inn));
    // a wet shine in runs, from the crown down
    const wetly = smooth(0.12, 0.42, fbm(px * 26, py * 3.2, pz * 26, 3, 17));
    t.rough = lerp(t.rough, 0.3, wetly * 0.75 * (1 - inn));
    t.c = V.mul(t.c, 1 - 0.3 * wetly);
    t.c = V.mul(t.c, 1 - 0.75 * shut);
    if (g <= 0) return;
    const s = { ...t, c: skin.c.slice(), rough: skin.rough };
    skin.look(s, x, y, z, own);
    // below the chin it is skin no longer than it must be: tanned dark by the water, bruised where the lacing pulls
    const tan = smooth(1.86, 1.755, py);
    s.c = V.lerp(s.c, V.mul(V.lerp(s.c, [0.3, 0.24, 0.25], 0.35), 0.5), tan);
    // the weave shows through for a while, as a scar keeps its stitches; where the two meet it is sore
    const w = 0.5 + 0.5 * sin(px * 1500) * sin(py * 1500), sore = 4 * g * (1 - g);
    t.c = V.lerp(t.c, V.mul(s.c, lerp(0.62 + 0.2 * w, 1, g) * (1 - 0.75 * shut)), g);
    t.c = V.lerp(t.c, [0.27, 0.17, 0.17], sore * 0.4 * smooth(-0.1, 0.5, noise(px * 34, py * 34, pz * 34, 23)));
    t.rough = lerp(t.rough, s.rough, g);
  },
});
// tells a mesh that is made of it where it is wool and where skin: for the blows, and for the grain
export const matter = v => {
  if (!v.who || v.who.paint !== HIDE) return;
  v.lay = grown(...v.p) > 0.5 ? LAY.skin : LAY.cloth;
  // along the seam both meshes take the slope of the whole hide, or light would draw a line there
  if (abs(seam(...v.p)) > 0.006) return;
  const [x, y, z] = v.p, e = 0.0025, f = hide(0.005), n = V.norm([f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)]);
  if (V.dot(n, v.n) > 0.35) v.n = n;
};

// What moves it. The cowl goes with the head, the yoke with the chest, and what lies on an upper arm follows that arm; where it hangs free no bone
// has more than half of it.
const seg = (p, a, b) => { const d = V.sub(b, a), t = clamp(V.dot(V.sub(p, a), d) / V.dot(d, d)); return V.len(V.sub(p, V.mad(a, d, t))); };
export const pull = p => {
  const y = p[1], f = 0.12 * smooth(0, 0.06, p[2]), h = smooth(1.78 - f, 1.87 - f, y), n = smooth(1.66, 1.76, y) * (1 - h), w = [[5, h], [4, n]];
  let rest = 1 - h - n;
  for (let i = 0; i < 2; i++) {
    const d = seg(p, SH[i], EL[i]), a = rest * lerp(0.46, 0.8, smooth(0.085, 0.06, d)) * smooth(0.2, 0.09, d) * smooth(0.04, 0.12, abs(p[0]));
    w.push([i ? 11 : 7, a]);
    rest -= a;
  }
  // the long points behind already swing with the tail
  const t = rest * 0.45 * smooth(1.42, 1.24, y) * smooth(0.02, -0.08, p[2]) * smooth(0.22, 0.1, abs(p[0]));
  w.push([55, t], [3, rest - t]);
  return w.filter(q => q[1] > 0.01);
};
// writes those into a mesh that make() has finished
export const hang = m => {
  for (let i = 0; i < m.pos.length / 3; i++) {
    const L = pull([m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]]).sort((a, b) => b[1] - a[1]).slice(0, 4), s = L.reduce((a, q) => a + q[1], 0);
    for (let c = 0; c < 4; c++) {
      m.bi[i * 4 + c] = c < L.length ? L[c][0] : 0;
      m.bw[i * 4 + c] = c < L.length ? L[c][1] / s : 0;
    }
  }
  return m;
};
