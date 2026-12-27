// His head: a cuttlefish's, held like a captain's. Eyes with W-shaped pupils, a moustache and a beard of short arms, three curls of a wig
import { Group, cells } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { DARK, LAY, PALE, V, count, field, headS, hide, lerp3, live, mark, near, part } from './kit.mjs';
import { TAU, ball, clamp, cut, curve, fbm, lerp, limb, noise, ramp, rope, smooth, stain } from '../_parts.mjs';
const { sin, cos, abs, max, min, atan2, hypot, floor, PI } = Math;

const EYE = 0.033, EYES = [1, -1].map(s => [s * 0.0615, 1.982, 0.05]), GAZE = [1, -1].map(s => V.norm([s * 0.62, 0.03, 0.78]));
const CUP = { c: [0.82, 0.71, 0.62], rough: 0.26, soft: 0.8, lay: LAY.skin, scl: 9, look: (t, x, y, z) => {
  t.c = lerp3(t.c, [0.42, 0.2, 0.17], clamp(0.7 * max(0, -t.form) + 0.5 * max(0, -t.edge)));
} };
const PIT = { c: [0.2, 0.07, 0.065], rough: 0.3, lay: LAY.flesh, scl: 8 };
// how a point lies to an eye: [sideways, up, outward], in eyes
const seen = (i, p) => {
  const c = EYES[i], g = GAZE[i], side = V.norm(V.cross([0, 1, 0], g)), up = V.cross(g, side), q = V.sub(p, c);
  return [V.dot(q, side) / EYE, V.dot(q, up) / EYE, V.dot(q, g) / EYE];
};
const rim = (x, y, z) => {
  const [a, b, e] = seen(x > 0 ? 0 : 1, [x, y, z]);
  return e > 0 ? hypot(a, b) : 9;
};
// the lids: how far a point is past the edge of one, in metres. top 1 or -1
const OPEN = { 1: [-0.26, 0.0085, 4.8], '-1': [0.1, 0.0185, 3] }, lidded = (i, top, a, b, e) => {
  const [lean, open, bow] = OPEN[top];
  return (open + lean * a * (i ? -1 : 1) - b * top * 0.93 + e * 0.12 + bow * a * a) * 0.9;
};

// one arm of the face: tapering, finely banded, pale and suckered along the side `under` points to
function whisker(pts, r, bone, under, o = {}) {
  const n = o.n || 16, P = curve(pts, 60), at = t => P[Math.round(clamp(t) * 60)], rad = ramp(r), out = [], arm = rope(pts, r, { n, k: o.k || 0.01, mk: 0.0025, bone });
  const u = V.norm(under);
  arm.paint = {
    c: [0.46, 0.38, 0.33], rough: 0.28, soft: 0.7, lay: LAY.skin, scl: 9,
    fine: (x, y, z) => {
      const [a, l] = arm.own(x, y, z);
      return 0.0005 * sin(l * 1900 + 1.2 * sin(a * 2)) + 0.0005 * noise(x * 160, y * 160, z * 160, 3);
    },
    look: (t, x, y, z) => {
      // bands that close up towards the tip, each with an edge of little sacs
      const [, l] = arm.own(x, y, z), g = arm.along(x, y, z), [d, , id] = cells(x * 210, y * 210, z * 210, 5), sac = smooth(0.5, 0.2, d);
      const f = part(l / lerp(0.021, 0.011, g) + 0.16 * (sac - 0.4) * (id < 0.6 ? 1 : -0.7) + 0.12 * noise(x * 60, y * 60, z * 60, 2)), w = smooth(0.02, 0.1, f) * smooth(0.5, 0.42, f), low = smooth(0.1, 0.65, V.dot(t.n, u));
      const dark = [0, 1, 2].map(i => lerp(DARK[i], [0.42, 0.18, 0.1][i], sac * (0.3 + 0.5 * id))), light = [0, 1, 2].map(i => PALE[i] * (0.92 + 0.12 * id));
      const own = lerp3(lerp3(dark, light, w), [0.84, 0.72, 0.62], low * (o.pale || 0.85)), root = smooth(0.02, 0.006, l); // it grows out of the face
      t.c = (root > 0 ? lerp3(own, hide(headS(x, y, z), x, y, z, 120).c, root) : own).map(q => q * (1 - 0.4 * max(0, -t.edge) - 0.25 * max(0, -t.form)) * lerp(0.75, 1, t.ao));
      t.rough = lerp(0.3, 0.24, w);
    },
  };
  out.push(arm);
  const N = o.cups || 9;
  for (let i = 0; i < N; i++) {
    const t = 0.16 + 0.74 * (i / (N - 1)) ** 0.9, p = at(t), d = V.norm(V.sub(at(t + 0.03), at(t - 0.03))), q = V.norm(V.sub(under, V.mul(d, V.dot(under, d)))), w = V.cross(d, q), R = rad(t), c = V.mad(V.mad(p, q, R * 0.72), w, (i & 1 ? 1 : -1) * R * 0.42);
    out.push(ball(c, [R * 0.5, R * 0.42, R * 0.5], { to: q, k: 0.0012, paint: CUP, bone }), cut(ball(V.mad(c, q, R * 0.42), R * 0.27), { k: 0.0008, paint: PIT, bone }));
  }
  return out;
}

function head() {
  const S = [];
  // loose skin in folds, warts that stand up when he is cross, crow's feet
  const wart = (x, y, z) => {
    const [d, , id] = cells(x * 44, y * 44, z * 44, 12);
    return (id > 0.7 ? 0.0032 * smooth(0.3, 0, d) : 0) + 0.0012 * noise(x * 60, y * 60, z * 60, 3) + 0.0015 * sin((y * 1.2 - abs(x) * 0.5) * 300 + 4 * noise(x * 30, y * 30, z * 30)) * smooth(2.03, 1.97, y);
  };
  const skin = live(headS, {
    grain: 120,
    more: (x, y, z) => {
      const r = rim(x, y, z), n = noise(x * 26, y * 26, z * 26, 4);
      return -0.0008 * smooth(2.5, 1.5, r) * smooth(0.35, 0.1, abs(part(r * 4.4 + 0.7 * n) - 0.5)) - 0.0006 * smooth(0.3, 0.05, abs(part((y * 0.8 - abs(x) * 0.6 + z * 0.4) * 70 + 1.4 * n) - 0.5)) * smooth(2.06, 2.0, y);
    },
    last: (t, x, y, z) => {
      // the skin round his eyes is thin and shines blue and rose, a line of kohl runs along it, and he has not slept
      const i = x > 0 ? 0 : 1, r = rim(x, y, z), [d, , id] = cells(x * 44, y * 44, z * 44, 12), q = seen(i, [x, y, z]).map(v => v * EYE), b = q[1], lid = smooth(1.62, 1.12, r), line = r < 1.35 ? lidded(i, b > -0.0055 ? 1 : -1, ...q) : -1;
      t.c = lerp3(t.c, b > 0 ? [0.33, 0.4, 0.5] : [0.46, 0.27, 0.31], lid * 0.72);
      t.c = lerp3(t.c, [0.035, 0.024, 0.028], smooth(-0.0042, -0.0018, line) * 0.92);
      t.rough = lerp(t.rough, 0.2, lid);
      if (id > 0.7) t.c = lerp3(t.c, [0.88, 0.82, 0.72], smooth(0.22, 0.06, d) * 0.6);
    },
  }), at = (b, k = 0.012, o = {}) => ({ paint: skin, bone: b, k, mk: 0.003, ...o });
  const lids = EYES.flatMap((c, i) => {
    const g = GAZE[i], up = V.cross(g, V.norm(V.cross([0, 1, 0], g))), lid = top => field([...c, 0.05], (x, y, z) => {
      const [a, b, e] = seen(i, [x, y, z]).map(v => v * EYE);
      return max(abs(hypot(a, b, e) - EYE - 0.0024) - 0.0038, lidded(i, top, a, b, e), -e - 0.018);
    }, at(5, 0.005, { bump: (x, y, z) => 0.0011 * sin(V.dot(V.sub([x, y, z], c), up) * 900), amp: 0.002 }));
    return [ball(V.mad(c, g, -0.014), 0.0375, at(5, 0.02)), lid(1), lid(-1)];
  });
  const list = [
    // the dome, smooth where a hat has sat on it for a lifetime
    ball([0, 2.012, -0.022], [0.078, 0.094, 0.1], at(5, 0.01, { bump: (x, y, z) => wart(x, y, z) * smooth(2.09, 2.04, y), amp: 0.005 })),
    ball([0, 1.952, 0.022], [0.063, 0.062, 0.071], at(5, 0.035, { bump: wart, amp: 0.005 })),
    // cheeks, and a brow that has never been impressed
    ...[1, -1].map(s => ball([s * 0.05, 1.935, 0.045], [0.026, 0.021, 0.031], at(5, 0.022, { bump: wart, amp: 0.005 }))),
    ...[1, -1].map(s => rope([[s * 0.012, 2.012, 0.078], [s * 0.047, 2.0265, 0.076], [s * 0.083, 2.0215, 0.047], [s * 0.097, 2.0, 0.012]], [0.009, 0.0122, 0.012, 0.006], at(5, 0.011, { bump: wart, amp: 0.005 }))),
    ...[1, -1].map(s => cut(ball(EYES[s > 0 ? 0 : 1], EYE + 0.0015), { k: 0.003, paint: { c: [0.06, 0.02, 0.03], rough: 0.25, lay: LAY.flesh, scl: 8 }, bone: 5 })),
    lids,
    // where a nose would be the arms begin
    limb([0, 2.0, 0.074], [0, 1.94, 0.104], [[0, 0.012, 0.012], [0.6, 0.017, 0.019], [1, 0.024, 0.022]], at(5, 0.022, { side: [1, 0, 0], bump: wart, amp: 0.005 })),
    ball([0, 1.922, 0.086], [0.037, 0.027, 0.03], at(5, 0.02)),
    // the neck
    limb([0, 1.74, -0.024], [0, 1.91, -0.008], [[0, 0.046, 0.049], [0.5, 0.043, 0.047], [1, 0.053, 0.06]], { paint: skin, k: 0.025, bone: [[4, 0.2], [5, 0.9]], bump: (x, y, z) => 0.0024 * Math.pow(abs(sin(atan2(x, z) * 5)), 5), amp: 0.004 }),
    // the beak, for whoever opens the arms to look
    limb([0, 1.921, 0.098], [0, 1.903, 0.12], [[0, 0.013, 0.013], [0.6, 0.009, 0.011], [1, 0.002, 0.002]], { paint: { c: [0.13, 0.07, 0.045], rough: 0.25, lay: LAY.ivory, scl: 10 }, k: 0.003, bone: 5 }),
    // the moustache, waxed
    [1, -1].map(s => {
      const f = p => [p[0] * s, p[1], p[2]], b = s > 0 ? 50 : 53;
      return [
        whisker([f([0.01, 1.935, 0.096]), f([0.03, 1.934, 0.115]), f([0.071, 1.925, 0.124]), f([0.118, 1.936, 0.106]), f([0.15, 1.968, 0.082]), f([0.147, 1.998, 0.07]), f([0.127, 2.0, 0.074])], [0.0125, 0.0145, 0.0128, 0.0095, 0.0066, 0.0046, 0.0022], [[5, 0], [b, 0.12], [b + 1, 0.42], [b + 2, 0.68]], [0, -1, 0.35], { n: 22, cups: 11, k: 0.008 }),
        whisker([f([0.02, 1.925, 0.094]), f([0.05, 1.908, 0.107]), f([0.088, 1.895, 0.1]), f([0.12, 1.898, 0.08]), f([0.135, 1.918, 0.064])], [0.0115, 0.0112, 0.0085, 0.006, 0.002], [[5, 0], [b, 0.2], [b + 1, 0.62], [b + 2, 1.05]], [0, -1, 0.3], { n: 14, cups: 8, k: 0.007 }),
      ];
    }),
    // the beard, brought to a point
    [1, -1].map(s => {
      const f = p => [p[0] * s, p[1], p[2]], b = s > 0 ? 56 : 59;
      return [
        whisker([f([0.011, 1.914, 0.097]), f([0.014, 1.875, 0.115]), f([0.0145, 1.825, 0.12]), f([0.011, 1.77, 0.108]), f([0.0055, 1.715, 0.103]), f([0.004, 1.685, 0.116])], [0.0125, 0.0135, 0.0118, 0.009, 0.0058, 0.002], [[5, 0], [b, 0.16], [b + 1, 0.45], [b + 2, 0.76]], [0, 0, 1], { n: 18, cups: 12, k: 0.005, pale: 0.5 }),
        whisker([f([0.028, 1.912, 0.082]), f([0.034, 1.872, 0.092]), f([0.03, 1.825, 0.1]), f([0.021, 1.785, 0.096])], [0.0115, 0.0112, 0.0082, 0.0025], [[5, 0], [b, 0.3], [b + 1, 0.8]], [0.6 * s, 0, 1], { n: 12, cups: 7, k: 0.005, pale: 0.5 }),
      ];
    }),
    // the last curls of a powdered wig, stiff with salt. The hair runs round them, and at the ends you see it wound
    ...[1, -1].flatMap(s => [[1.965, -0.022, 0.0165], [1.93, -0.026, 0.0155]].map(([y, z, r], i) => {
      const c = [s * (0.091 - 0.004 * i), y + 0.001, z], roll = (x, q, u) => [hypot(q - c[1], x - c[0]) / r, atan2(q - c[1], (x - c[0]) * s), u - c[2]];
      return limb([c[0] + s * 0.001, y + 0.006, z - 0.043], [c[0] - s * 0.001, y - 0.004, z + 0.043], [[0, r * 0.8, r * 0.8], [0.25, r, r], [0.75, r, r], [1, r * 0.82, r * 0.82]], {
        paint: {
          c: [0.95, 0.93, 0.88], rough: 0.88, soft: 0.35, lay: LAY.plaster, scl: 5, tone: stain(0.3, 26, 4),
          fine: (x, q, u) => {
            const [R, a, l] = roll(x, q, u), end = smooth(0.036, 0.044, abs(l)), hair = sin(l * 1500 + 2.5 * sin(a * 2 + 9 * l) + 3 * noise(x * 70, q * 70, u * 70, 3)), wind = sin(R * 13 - a);
            return lerp(0.0006 * hair, 0.0016 * wind, end);
          },
          look: (t, x, q, u) => {
            const [R, a, l] = roll(x, q, u), end = smooth(0.036, 0.044, abs(l)), strand = 0.5 + 0.5 * sin(l * 640 + 2.5 * sin(a * 2 + 9 * l) + 3 * noise(x * 70, q * 70, u * 70, 3)), n = fbm(x * 45, q * 45, u * 45, 3, 5);
            t.c = lerp3(t.c.map(k => k * lerp(0.62, 1.05, lerp(strand, 0.5 + 0.5 * sin(R * 13 - a), end)) * (1 - 0.6 * end * smooth(0.45, 0.1, R))), [0.42, 0.4, 0.27], smooth(0.12, 0.45, n) * 0.5);
          },
        }, k: 0.004, bone: 5, bump: (x, q, u) => 0.0018 * sin(roll(x, q, u)[2] * 190 + 2.5 * sin(roll(x, q, u)[1] * 2)), amp: 0.002,
      });
    })),
  ];
  return mark(near(make(new Group(list, { k: 0.004 }), { h: 0.0036, tris: 4700, edge: 0.026, hue: 0, tris2: 0, name: 'the head', touch: count(S) })), S);
}
function eyes() {
  return EYES.map((c, i) => {
    const eye = { c: [0.5, 0.46, 0.42], rough: 0.05, soft: 0.25, lay: LAY.glass, scl: 5, look: (t, x, y, z) => {
      const [a, b] = seen(i, [x, y, z]), u = a / 0.62, r = hypot(a, b * 1.12);
      // the W, narrow, sharp, with a thread of light round it; an iris like old brass with spokes in it; a dark ring; a white with veins
      const mid = 0.17 * (abs(2 * abs(u) - 1) - 0.5) * -1.5 + 0.02, d = abs(b + mid * 0.95) - lerp(0.105, 0.075, abs(u)), q = max(d, abs(u) - 1), pupil = smooth(0.012, -0.012, q);
      const A = atan2(a, b), spoke = 0.62 + 0.75 * abs(noise(A * 13, r * 2.5, i, 3)) + 0.3 * noise(A * 31, r * 5, i, 4), iris = smooth(0.8, 0.76, r), ring = smooth(0.055, 0.01, abs(r - 0.775)), halo = smooth(0.1, 0.02, q), gild = smooth(0.62, 0.3, r);
      const I = [0, 1, 2].map(k => lerp(lerp([0.5, 0.36, 0.16][k], [0.86, 0.66, 0.28][k], gild) * spoke, [1, 0.93, 0.7][k], halo * 0.75)), vein = smooth(0.1, 0.02, abs(noise(a * 7 + 0.6 * noise(a * 17, b * 17, i, 6), b * 7, i, 5))) * smooth(0.8, 1.2, r);
      const W = lerp3([0.62, 0.57, 0.5], [0.5, 0.16, 0.13], vein * 0.7);
      t.c = lerp3(lerp3(lerp3(W, I, iris), [0.03, 0.022, 0.02], ring * 0.9), [0.003, 0.003, 0.005], pupil);
      // under the lid it is dark
      const k = 0.35 + 0.65 * smooth(0.75, 0.1, b);
      t.c = t.c.map(v => clamp(v * k));
    } };
    const m = make(new Group([ball(c, EYE, { paint: { ...eye, glow: (x, y, z) => {
      const [a, b] = seen(i, [x, y, z]);
      return 0.42 * smooth(0.85, 0.6, hypot(a, b * 1.12)) * smooth(0.85, 0.3, b);
    } }, bone: 5, k: 0.001 })]), { h: 0.0024, tris: 300, tris2: 0, ao: 0, hue: 0, name: 'an eye' });
    // nobody sees the back of it
    const idx = [];
    for (let t = 0; t < m.idx.length; t += 3) if ([0, 1, 2].some(k => seen(i, [...m.pos.subarray(m.idx[t + k] * 3, m.idx[t + k] * 3 + 3)])[2] > -0.05)) idx.push(m.idx[t], m.idx[t + 1], m.idx[t + 2]);
    return near(Object.assign(m, { idx: Uint32Array.from(idx) }));
  });
}
export default () => [head(), ...eyes()];
export const fine = (p, n) => (EYES.some(c => V.len(V.sub(p, c)) < EYE + 0.003) ? 2.4 : p[2] < -0.02 ? 1.1 : 1.6);
export const mm = 2.6;
