// What they carry: a chapel of whitewashed boards with an upturned boat for a roof, a belfry on its keel, a porch, and a pulpit out in front of it all like a figurehead.
import { V, TAU, clamp, fbm, hash, lerp, noise, smooth } from '../../sdf.mjs';
import { SQUARE, along, block, bronze, drawn, iron, lump, net, nearby, one, rod, sawn, timber, turned, wood } from '../_laid.mjs';
import { BACK, BELL, DECK, FRONT, PULPIT, W, WALL } from './_rig.mjs';
const { sin, cos, abs, max, min, PI, sqrt, sign } = Math, SIDES = [1, -1], Y = DECK, EAVE = DECK + 2.0;
const on = (b, m) => { const n = m.pos.length / 3; m.bi = new Uint8Array(n * 4); m.bw = new Float32Array(n * 4); for (let i = 0; i < n; i++) (m.bi[i * 4] = b), (m.bw[i * 4] = 1); return m; };
const lit = (c, g) => () => ({ c, rough: 0.25, glow: g, lay: 16, scl: 3 });
// whitewash, put on again every spring until there was nobody to do it
const white = (s, dir = [0, 1, 0]) => {
  const under = wood(s, dir, { c: [0.24, 0.18, 0.13] });
  return (x, N) => {
    const u = under(x, N), n = fbm(x[0] * 2.3, x[1] * 0.9, x[2] * 2.3, 4, 71), low = smooth(DECK + 1.1, DECK + 0.1, x[1]), k = smooth(0.42, 0.56, n + 0.3 * low + 0.16 * noise(x[0] * 13, x[1] * 9, x[2] * 13, s)), q = 0.86 + 0.2 * (hash(s, 5, 2) - 0.5) + 0.2 * noise(x[0] * 5, x[1] * 1.2, x[2] * 5, 9);
    const c = [0.58, 0.56, 0.49].map((v, i) => lerp(v * q, [0.3, 0.34, 0.27][i], 0.45 * low));
    return { ...u, c: c.map((v, i) => lerp(v, u.c[i], k)), rough: 0.88 };
  };
};
const tarred = (s, dir) => { const w = wood(s, dir, { c: [0.085, 0.066, 0.054] }); return (x, N) => { const a = w(x, N), g = smooth(0.52, 0.7, fbm(x[0] * 2.1, x[1] * 2.1, x[2] * 1.3, 3, 77)); return { ...a, c: V.lerp(a.c, [0.15, 0.17, 0.11], g * 0.8), rough: lerp(0.52, 0.9, g) }; }; };
const oak = (s, dir, c = [0.2, 0.145, 0.1]) => wood(s, dir, { c });
export const house = (DR = 1) => {
  const L = [], put = (b, ...m) => { for (const q of m.flat(9)) if (q) L.push(on(b, q)); }, X = [1, 0, 0], Z = [0, 0, 1], U = [0, 1, 0];
  let n = 0;
  // ───── what lies on their hands: two sills and the joists across them
  for (const s of SIDES) put(1, timber([s * 1.24, Y - 0.25, BACK - 0.12], [s * 1.24, Y - 0.25, FRONT + 0.05], 0.115, 0.115, oak(n++, Z, [0.13, 0.1, 0.08]), { bev: 0.02 }));
  for (let i = 0; i < 7; i++) put(1, timber([-W - 0.05, Y - 0.1, BACK + 0.1 + i * 1.02], [W + 0.05, Y - 0.1, BACK + 0.1 + i * 1.02], 0.075, 0.06, oak(n++, X, [0.14, 0.11, 0.08]), { side: Z, bev: 0.012 }));
  // ───── the boards of the porch, and what is left of the floor under the house
  for (let i = 0; i < 11; i++) { const w = (2 * W) / 11, x = -W + (i + 0.5) * w, e = 0.05 * (hash(i, 1, 4) - 0.5); put(1, timber([x, Y - 0.022 + 0.008 * (hash(i, 2, 4) - 0.5), WALL - 0.08], [x, Y - 0.022, FRONT + e], w / 2 - 0.006, 0.022, oak(n++, Z, [0.25, 0.2, 0.155]), { bev: 0.006 })); }
  put(1, block([0, Y - 0.03, (BACK + WALL) / 2], [W - 0.1, 0.03, (WALL - BACK) / 2], tarred(n++, X), { bev: 0.006 }));
  // ───── walls
  const HW = 1.52;
  for (const s of SIDES) {
    const N = 11, w = (WALL - BACK) / N;
    for (let i = 0; i < N; i++) { const z = BACK + (i + 0.5) * w; put(1, timber([s * HW, Y, z], [s * HW, EAVE + 0.1, z], 0.02 + 0.006 * hash(i, s, 6), w / 2 - 0.004, white(n++), { side: X, bev: 0.006 })); if (i) put(1, timber([s * (HW + 0.028), Y, z - w / 2], [s * (HW + 0.028), EAVE, z - w / 2], 0.012, 0.024, white(n++), { side: X, bev: 0.005 })); }
    for (const z of [BACK, WALL]) put(1, timber([s * (HW + 0.01), Y - 0.02, z], [s * (HW + 0.01), EAVE + 0.06, z], 0.085, 0.085, oak(n++, U, [0.17, 0.125, 0.09]), { bev: 0.014 }));
    put(1, timber([s * (HW + 0.03), EAVE + 0.03, BACK - 0.08], [s * (HW + 0.03), EAVE + 0.03, WALL + 0.08], 0.07, 0.08, oak(n++, Z, [0.17, 0.125, 0.09])), timber([s * (HW + 0.03), Y + 0.06, BACK - 0.05], [s * (HW + 0.03), Y + 0.06, WALL + 0.05], 0.045, 0.06, oak(n++, Z, [0.15, 0.11, 0.08])));
  }
  for (const [z, d] of [[WALL, 1], [BACK, -1]]) for (let i = 0; i < 9; i++) { const w = (2 * HW) / 9, x = -HW + (i + 0.5) * w; put(1, timber([x, Y, z], [x, EAVE + (d > 0 ? 1.5 : 1.25) * sqrt(max(0, 1 - (x / 1.66) ** 2)), z], w / 2 - 0.004, 0.02, white(n++), { bev: 0.006 })); void d; }
  // ───── windows, with somebody’s light behind them. Bottle ends in lead
  const window_ = (c, F, w, h, seed) => {
    const at = (x, y, z) => V.mad(V.mad(V.mad(c, F[0], x), U, y), F[2], z), top = x => h * 0.5 + w * 1.1 * sqrt(max(0, 1 - (abs(x) / w) ** 1.5)), out = [];
    out.push(net(6, 8, (p, q) => { const x = lerp(-w, w, p / 6), y0 = -h * 0.5, y = lerp(y0, top(x), q / 8); return [at(x, y, 0.045), F[2]]; }, (p, q) => { const k = 0.7 + 0.4 * hash(p >> 1, q >> 1, seed), g = hash(p >> 1, q >> 1, seed + 1), d = 1 - 0.35 * abs(p / 3 - 1) ** 2; return { c: (g < 0.12 ? [0.62, 0.66, 0.3] : g < 0.2 ? [0.86, 0.42, 0.16] : [0.95, 0.66, 0.3]).map(v => v * k * d), rough: 0.2, glow: 1, lay: 16, scl: 3 }; }, [[0, 3, 6], [0, 4, 8]]));
    const fr = (a, b, t = 0.032, d = 0.035) => timber(at(...a), at(...b), t, d, oak(n++, V.norm(V.sub(at(...b), at(...a))), [0.17, 0.125, 0.09]), { side: F[2], bev: 0.007 });
    for (const s of SIDES) { out.push(fr([s * w, -h * 0.5, 0.05], [s * w, h * 0.5, 0.05])); let a = [s * w, h * 0.5, 0.05]; for (let i = 1; i <= 4; i++) { const x = s * w * cos((i / 4) * PI * 0.5), b = [x, top(x), 0.05]; out.push(fr(a, b)); a = b; } }
    out.push(fr([-w - 0.05, -h * 0.5 - 0.02, 0.06], [w + 0.05, -h * 0.5 - 0.02, 0.06], 0.03, 0.06));
    for (const x of [-w / 3, w / 3]) out.push(nearby(rod(at(x, -h * 0.5, 0.052), at(x, top(x), 0.052), 0.009, p => iron(p), 3)));
    for (let i = 1; i < 5; i++) out.push(nearby(rod(at(-w, lerp(-h * 0.5, h * 0.62, i / 5), 0.052), at(w, lerp(-h * 0.5, h * 0.62, i / 5), 0.052), 0.008, p => iron(p), 3)));
    return out;
  };
  for (const s of SIDES) for (const [i, z] of [-2.35, -1.05, 0.25].entries()) put(1, window_([s * HW, Y + 1.06, z], [[0, 0, -s], U, [s, 0, 0]], 0.23, 0.72, 11 + i + s * 5));
  put(1, window_([0, Y + 1.35, BACK - 0.0], [[-1, 0, 0], U, [0, 0, -1]], 0.34, 0.9, 31));
  // ───── the door. Three knocks
  {
    const hinge = -0.44, w = 0.44, h = 1.62, z = WALL + 0.045;
    for (let i = 0; i < 5; i++) { const x = -w + ((i + 0.5) * 2 * w) / 5; put(3, timber([x, Y + 0.02, z], [x, Y + h * 0.82 + 0.3 * sqrt(max(0, 1 - (x / w) ** 2)), z], w / 5 - 0.003, 0.024, oak(n++, U, [0.24, 0.085, 0.055]), { bev: 0.006 })); }
    for (const y of [0.32, 1.12]) put(3, timber([hinge, Y + y, z + 0.03], [0.3, Y + y, z + 0.03], 0.03, 0.007, p => iron(p), { side: U, bev: 0.004 }), lump([0.3, Y + y, z + 0.03], 0.035, 3, p => iron(p)));
    put(3, turned([[0, 0.055], [0.014, 0.05], [0.02, 0.02], [0.05, 0.022], [0.055, 0]], 10, p => iron(p)));
    const kn = L.pop(); // laid flat on the door
    for (let i = 0; i < kn.pos.length; i += 3) { const [a, b, c] = [kn.pos[i], kn.pos[i + 1], kn.pos[i + 2]], [p, q, r] = [kn.nrm[i], kn.nrm[i + 1], kn.nrm[i + 2]]; kn.pos.set([a + 0.06, c + Y + 1.02, b + z + 0.024], i); kn.nrm.set([p, r, q], i); }
    for (let i = 0; i < kn.idx.length; i += 3) [kn.idx[i + 1], kn.idx[i + 2]] = [kn.idx[i + 2], kn.idx[i + 1]];
    if (kn.idx2) for (let i = 0; i < kn.idx2.length; i += 3) [kn.idx2[i + 1], kn.idx2[i + 2]] = [kn.idx2[i + 2], kn.idx2[i + 1]];
    L.push(kn);
    const R_ = 0.09, ringP = i => { const a = (i / 12) * TAU; return [0.06 + sin(a) * R_, Y + 1.0 - R_ + cos(a) * R_ + 0.01, z + 0.075]; };
    for (let i = 0; i < 12; i++) put(3, rod(ringP(i), ringP(i + 1), 0.0125, p => iron(p), 4));
    // its frame, two lamps, and the step everybody stood on
    for (const s of SIDES) put(1, timber([s * (w + 0.05), Y, z], [s * (w + 0.05), Y + h * 0.86, z], 0.045, 0.06, oak(n++, U, [0.16, 0.12, 0.085])));
    let a = [-(w + 0.05), Y + h * 0.86, z];
    for (let i = 1; i <= 6; i++) { const q = PI - (i / 6) * PI, b = [cos(q) * (w + 0.05), Y + h * 0.86 + 0.32 * sin(q), z]; put(1, timber(a, b, 0.045, 0.06, oak(n++, V.norm(V.sub(b, a)), [0.16, 0.12, 0.085]), { side: Z })); a = b; }
    // the board with the numbers of the hymns. They have been on the last one ever since
    put(1, block([0.98, Y + 1.36, WALL + 0.045], [0.2, 0.3, 0.016], tarred(n++, U), { bev: 0.006 }));
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) if (hash(r, c, 8) > 0.12) put(1, nearby(block([0.98 - 0.11 + c * 0.11, Y + 1.54 - r * 0.17, WALL + 0.068], [0.04, 0.06, 0.005], () => ({ c: [0.62, 0.58, 0.46], rough: 0.8, lay: 5, scl: 6 }), { bev: 0.003 })));
  }
  // ───── the boat. She was the Providence; she is upside down, and keeps them dry
  {
    // she lies a little by the stern, so that her bow stands up over the porch
    const z0 = BACK - 0.62, z1 = WALL + 2.75, len = z1 - z0, u_ = z => (z - z0) / len;
    const half = z => { const u = u_(z); return 1.98 * (1 - max(0, (u - 0.5) / 0.5) ** 2.5) * (1 - 0.3 * max(0, (0.18 - u) / 0.18) ** 2) + 0.03; }, keel = z => { const u = u_(z); return EAVE + 1.62 + 0.62 * max(0, (u - 0.5) / 0.5) ** 1.8 + 0.16 * max(0, (0.2 - u) / 0.2) ** 2; }, gun = z => { const u = u_(z); return EAVE - 0.06 + 1.0 * max(0, (u - 0.52) / 0.48) ** 1.7 + 0.18 * max(0, (0.18 - u) / 0.18) ** 2; };
    const S = 8, NZ = 18, sec = (z, v) => { const a = (v * PI) / 2, B = half(z), k = keel(z), g = gun(z); return [B * cos(a) ** 0.72, lerp(g, k, sin(a) ** 0.86)]; };
    for (const s of SIDES) {
      // nine strakes a side, each lapped over the next
      for (let j = 0; j < S; j++) {
        const s0 = n++, P = tarred(s0, Z);
        put(1, net(NZ, 2, (p, q) => {
          const z = lerp(z0, z1, p / NZ), v = q === 2 ? (j + 1.12) / S : j / S, [x, y] = sec(z, min(1, v)), e = q === 2 ? 0.0 : 0.034, [x2, y2] = sec(z, min(1, v + 0.02)), N = V.norm([y2 - y + 1e-4, x - x2 + 1e-4, 0]);
          if (!q) { const [x3, y3] = sec(z, j / S); return [[s * (x3 + N[0] * 0.004), y3 + N[1] * 0.004, z], [-s * 0.3, -1, 0]]; }
          return [[s * (x + N[0] * e), y + N[1] * e, z], [s * N[0], N[1], 0]];
        }, (p, q, x) => P(x, null), [[0, 4, 8, 12, 15, 18], [0, 1, 2]], [[0, 3, 6, 9, 12, 15, 18], [0, 1, 2]]));
        // and what one sees of her from under the eaves
        if (j < 3) put(1, net(NZ >> 1, 1, (p, q) => { const z = lerp(z0, z1, p / (NZ >> 1)), [x, y] = sec(z, (j + q) / S); return [[s * (x - 0.02), y - 0.004, z], [-s, -0.6, 0]]; }, (p, q, x) => { const a = P(x, null); return { ...a, c: V.mul(a.c, 0.8), ao: 0.6 }; }));
      }
      // her rubbing strake, along the gunwale that is her eaves now
      let a = null;
      for (let i = 0; i <= 10; i++) { const z = lerp(z0, z1, i / 10), [x, y] = sec(z, 0), b = [s * (x + 0.03), y, z]; if (a) put(1, timber(a, b, 0.05, 0.045, oak(n++, V.norm(V.sub(b, a)), [0.19, 0.14, 0.1]), { bev: 0.012 })); a = b; }
    }
    let a = null;
    for (let i = 0; i <= 9; i++) { const z = lerp(z0 - 0.04, z1, i / 9), b = [0, keel(clamp(z, z0, z1)) + 0.05, z]; if (a) put(1, timber(a, b, 0.055, 0.07, oak(n++, V.norm(V.sub(b, a)), [0.12, 0.09, 0.07]), { bev: 0.014 })); a = b; }
    // stem and stern post: she still has a bow, and it goes first
    const gy = gun(z1), top = keel(z1);
    let q = [0, gy - 0.3, z1 - 0.2];
    for (let i = 1; i <= 6; i++) { const t = i / 6, b = [0, lerp(gy - 0.3, top + 0.5, t), z1 - 0.2 + 0.26 * sin(t * 2.2)]; put(1, timber(q, b, 0.06, 0.1, oak(n++, V.norm(V.sub(b, q)), [0.13, 0.1, 0.075]), { bev: 0.018 })); q = b; }
    put(1, lump(V.add(q, [0, 0.07, 0.0]), 0.12, 5, oak(n++, U, [0.13, 0.1, 0.075])));
    put(1, sawn([[-1.42, 0], [1.42, 0], [1.3, 0.8], [0.75, 1.44], [0, 1.74], [-0.75, 1.44], [-1.3, 0.8]], 0.05, (x, y, z) => [x, EAVE + 0.04 + y, z0 + 0.12 + z], tarred(n++, X)));
    put(1, timber([0, EAVE, z0 - 0.0], [0, keel(z0) + 0.16, z0 - 0.02], 0.06, 0.08, oak(n++, U, [0.13, 0.1, 0.075])));
  }
  // ───── the belfry
  {
    const [bx, by, bz] = BELL, base = EAVE + 1.5;
    put(1, block([bx, base + 0.22, bz], [0.42, 0.32, 0.42], white(n++), { bev: 0.02 }), block([bx, base + 0.56, bz], [0.48, 0.035, 0.48], oak(n++, X, [0.16, 0.12, 0.09]), { bev: 0.012 }));
    for (const s of SIDES) for (const t of SIDES) put(1, timber([bx + s * 0.35, base + 0.55, bz + t * 0.35], [bx + s * 0.35, base + 1.62, bz + t * 0.35], 0.05, 0.05, oak(n++, U, [0.18, 0.135, 0.1])));
    for (const [a, b] of [[[-0.4, 0, -0.35], [0.4, 0, -0.35]], [[-0.4, 0, 0.35], [0.4, 0, 0.35]], [[-0.35, 0, -0.4], [-0.35, 0, 0.4]], [[0.35, 0, -0.4], [0.35, 0, 0.4]]]) put(1, timber(V.add([bx, base + 1.63, bz], a), V.add([bx, base + 1.63, bz], b), 0.045, 0.045, oak(n++, V.norm(V.sub(b, a)), [0.18, 0.135, 0.1]), { side: U }));
    // its cap: four sides, bent in like a hat
    const cap = [[0, 0.62], [0.06, 0.6], [0.2, 0.4], [0.42, 0.25], [0.72, 0.14], [0.98, 0.04], [1.0, 0.0]], C = turned(cap, 8, (x, a, q) => ({ c: V.mul([0.2, 0.25, 0.2], 0.8 + 0.4 * hash(q, (a * 3) | 0, 5)), rough: 0.62, metal: 0.3, lay: 3, scl: 4 }), { off: (a, y) => 0.06 * cos(a * 4 + PI) * (1 - y) });
    for (let i = 0; i < C.pos.length; i += 3) C.pos.set([C.pos[i] + bx, C.pos[i + 1] + base + 1.68, C.pos[i + 2] + bz], i);
    put(1, C);
    // the bell, and what it hangs from
    const B = turned([[-0.36, 0.29], [-0.33, 0.3], [-0.28, 0.262], [-0.16, 0.212], [-0.04, 0.185], [0.03, 0.14], [0.055, 0.05], [0.06, 0]], 14, x => bronze(x, 2)), D = turned([[0.02, 0.12], [-0.16, 0.19], [-0.355, 0.275]], 10, () => ({ c: [0.03, 0.025, 0.02], rough: 0.9, metal: 0.4, lay: 4, scl: 3, ao: 0.4 }));
    for (const m of [B, D]) for (let i = 0; i < m.pos.length; i += 3) m.pos.set([m.pos[i] + bx, m.pos[i + 1] + by - 0.02, m.pos[i + 2] + bz], i);
    for (const I of [D.idx, D.idx2 || []]) for (let i = 0; i < I.length; i += 3) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]];
    put(2, B, D, timber([bx - 0.33, by + 0.09, bz], [bx + 0.33, by + 0.09, bz], 0.05, 0.05, oak(n++, X), { side: U }), rod([bx, by, bz], [bx, by - 0.4, bz], 0.014, p => iron(p)), lump([bx, by - 0.41, bz], 0.048, 2, p => iron(p)));
    // a fish that says where the current comes from
    const vy = base + 2.68;
    put(1, rod([bx, vy - 0.05, bz], [bx, vy + 0.42, bz], 0.014, p => iron(p)));
    put(13, sawn([[-0.05, 0], [0.12, -0.075], [0.3, -0.06], [0.42, 0], [0.3, 0.07], [0.12, 0.085]], 0.02, (x, y, z) => [bx + z, vy + 0.36 + y, bz + x], p => ({ ...bronze(p, 2) })), sawn([[-0.24, -0.1], [-0.03, -0.012], [-0.03, 0.012], [-0.24, 0.11], [-0.16, 0]].slice(0, 4), 0.016, (x, y, z) => [bx + z, vy + 0.36 + y, bz + x], p => ({ ...bronze(p, 2) })));
  }
  // ───── the porch: rails, two posts and the lamps on them. One sees those first, from a long way off, too high and too steady for anybody’s lantern
  const rail = 0.86;
  for (const s of SIDES) {
    put(1, timber([s * (W - 0.06), Y - 0.3, FRONT - 0.07], [s * (W - 0.06), Y + 2.1, FRONT - 0.07], 0.055, 0.055, oak(n++, U, [0.18, 0.135, 0.1])));
    put(1, timber([s * (W - 0.06), Y + rail, WALL + 0.08], [s * (W - 0.06), Y + rail, WALL + 0.5], 0.04, 0.03, oak(n++, Z)), timber([s * (W - 0.06), Y, WALL + 0.5], [s * (W - 0.06), Y + rail + 0.05, WALL + 0.5], 0.042, 0.042, oak(n++, U)));
    put(1, timber([s * (W - 0.06), Y, WALL + 1.24], [s * (W - 0.06), Y + rail + 0.05, WALL + 1.24], 0.042, 0.042, oak(n++, U)), timber([s * (W - 0.06), Y + rail, WALL + 1.24], [s * (W - 0.06), Y + rail, FRONT - 0.07], 0.04, 0.03, oak(n++, Z)));
    put(1, timber([s * 0.56, Y + rail, FRONT - 0.07], [s * (W - 0.06), Y + rail, FRONT - 0.07], 0.03, 0.04, oak(n++, X), { side: U }));
    for (let i = 0; i < 3; i++) put(1, nearby(timber([s * (W - 0.06), Y, WALL + 1.42 + i * 0.22], [s * (W - 0.06), Y + rail, WALL + 1.42 + i * 0.22], 0.02, 0.02, oak(n++, U, [0.24, 0.19, 0.14]))));
    for (let i = 0; i < 4; i++) put(1, nearby(timber([s * (0.72 + i * 0.24), Y, FRONT - 0.07], [s * (0.72 + i * 0.24), Y + rail, FRONT - 0.07], 0.02, 0.02, oak(n++, U, [0.24, 0.19, 0.14]))));
    // the lamp
    const lx = s * (W + 0.17), lz = FRONT + 0.1, ly = Y + 1.62;
    put(1, timber([s * (W - 0.06), Y + 2.04, FRONT - 0.07], [lx, Y + 2.04, lz], 0.025, 0.03, oak(n++, X), { side: U }), rod([lx, Y + 2.02, lz], [lx, ly + 0.2, lz], 0.01, p => iron(p)));
    const mv = m => { for (let i = 0; i < m.pos.length; i += 3) m.pos.set([m.pos[i] + lx, m.pos[i + 1] + ly, m.pos[i + 2] + lz], i); return m; };
    put(1, mv(turned([[-0.18, 0.1], [-0.15, 0.105], [-0.145, 0.085]], 6, p => iron(p))), mv(turned([[-0.145, 0.08], [0.1, 0.092]], 6, lit([1.0, 0.68, 0.28], 1.6))), mv(turned([[0.1, 0.12], [0.13, 0.115], [0.21, 0.03], [0.22, 0]], 6, p => iron(p))));
    // a ladder on each side, for whoever is late
    const zl = WALL + 0.87;
    for (const t of SIDES) put(1, rod([s * (W + 0.02), Y + 0.7, zl + t * 0.2], [s * (W + 0.05), 0.42, zl + t * 0.2], 0.021, () => ({ c: [0.27, 0.21, 0.14], rough: 0.92, lay: 14, scl: 8 }), 5));
    for (let i = 0; i < 14; i++) put(1, rod([s * (W + 0.045), 0.5 + i * 0.29, zl - 0.23], [s * (W + 0.045), 0.5 + i * 0.29, zl + 0.23], 0.019, oak(n++, Z, [0.3, 0.24, 0.17]), 5));
  }
  // ───── the pulpit, eight sides of it, on a stem like a wine glass; a board over it so that he may be heard
  {
    const [px, py, pz] = PULPIT, mv = m => { for (let i = 0; i < m.pos.length; i += 3) m.pos.set([m.pos[i] + px, m.pos[i + 1] + py, m.pos[i + 2] + pz], i); return m; }, dark = [0.19, 0.105, 0.065], wd = (x, a, q) => ({ ...wood(7 + ((a / TAU) * 8 | 0), U, { c: dark })(x, null) });
    put(1, mv(turned([[-0.95, 0.02], [-0.86, 0.1], [-0.74, 0.07], [-0.55, 0.13], [-0.3, 0.3], [-0.08, 0.47], [-0.02, 0.52]], 8, wd)), mv(turned([[-0.02, 0.52], [0.05, 0.53], [0.06, 0.48], [0.9, 0.48], [0.92, 0.55], [1.0, 0.56], [1.01, 0.44], [0.3, 0.44], [0.29, 0]], 8, wd)));
    for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * TAU, F = [[cos(a), 0, -sin(a)], U, [sin(a), 0, cos(a)]], r = 0.48 * cos(PI / 8) + 0.012; put(1, nearby(block([px + sin(a) * r, py + 0.48, pz + cos(a) * r], [0.125, 0.32, 0.01], oak(n++, U, [0.25, 0.14, 0.085]), { F, bev: 0.008 }))); }
    // the back, and the board
    put(1, timber([px, py + 0.95, pz - 0.42], [px, py + 2.38, pz - 0.44], 0.2, 0.025, oak(n++, U, dark), { bev: 0.01 }), mv(turned([[2.36, 0.0], [2.36, 0.62], [2.42, 0.66], [2.48, 0.6], [2.52, 0.42], [2.66, 0.2], [2.8, 0.1], [2.86, 0.05], [2.95, 0.07], [3.02, 0.0]], 8, wd)));
    // a cushion, and the book: always open at the same place
    put(1, block([px, py + 1.03, pz + 0.42], [0.22, 0.03, 0.14], () => ({ c: [0.27, 0.04, 0.05], rough: 0.85, lay: 25, scl: 5 }), { F: [X, V.norm([0, 0.92, -0.38]), V.norm([0, 0.38, 0.92])], bev: 0.02 }));
    for (const s of SIDES) put(1, block([px + s * 0.095, py + 1.085, pz + 0.42], [0.094, 0.016, 0.12], (x, N) => ({ c: abs(N ? N[1] : 1) > 0.5 ? [0.66, 0.6, 0.47] : [0.42, 0.35, 0.25], rough: 0.85, lay: 5, scl: 9 }), { F: [V.norm([1, -s * 0.13, 0]), V.norm([s * 0.12, 0.92, -0.38]), V.norm([0, 0.38, 0.92])], bev: 0.006 }));
  }
  // ───── the bag for the collection. It is a long way down to whoever stands outside
  {
    const x = 0.75, y = Y - 0.42;
    put(12, rod([x, y, -1.7], [x, y, 2.4], 0.021, oak(n++, Z, [0.3, 0.2, 0.12]), 5));
    const ringP = i => { const a = (i / 10) * TAU; return [x + sin(a) * 0.13, y + 0.02, 2.53 + cos(a) * 0.13]; };
    for (let i = 0; i < 10; i++) put(12, rod(ringP(i), ringP(i + 1), 0.012, p => bronze(p, 2), 4));
    const B = turned([[-0.42, 0], [-0.41, 0.05], [-0.3, 0.1], [-0.12, 0.125], [0.02, 0.128], [0.0, 0.11], [-0.2, 0.09]], 10, (p, a) => ({ c: V.mul([0.3, 0.035, 0.05], 0.75 + 0.4 * abs(sin(a * 5))), rough: 0.8, lay: 25, scl: 5 }), { off: (a, h) => 0.008 * sin(a * 9) });
    for (let i = 0; i < B.pos.length; i += 3) B.pos.set([B.pos[i] + x, B.pos[i + 1] + y, B.pos[i + 2] + 2.53], i);
    put(12, B, lump([x, y - 0.46, 2.53], 0.03, 4, () => ({ c: [0.6, 0.45, 0.16], rough: 0.5, lay: 14, scl: 8 })));
    for (const z of [-0.9, 0.9]) put(1, timber([x - 0.07, Y - 0.12, z], [x - 0.07, y - 0.05, z], 0.012, 0.025, p => iron(p)));
  }
  // ───── weed and shells on what has been under water longest
  for (let i = 0; i < 46; i++) {
    const h = k => hash(i, k, 19), s = h(1) < 0.5 ? 1 : -1, end = h(2) < 0.35, p = end ? [lerp(-W, W, h(3)), Y - 0.16, h(4) < 0.5 ? BACK : FRONT + 0.02] : [s * (W + 0.03), Y - 0.16, lerp(BACK, FRONT, h(3))], l = 0.25 + 0.75 * h(5) ** 2, w = 0.014 + 0.022 * h(6), dir = end ? X : Z;
    put(1, nearby(net(1, 3, (a, q) => { const t = q / 3, k = w * (1 - 0.8 * t); return [V.add(V.mad(p, dir, (a ? k : -k) + 0.03 * sin(t * 5 + i)), [0, -l * t, 0]), end ? [0, 0, p[2] > 0 ? 1 : -1] : [s, 0, 0]]; }, (a, q) => ({ c: V.mul([[0.13, 0.17, 0.07], [0.2, 0.13, 0.05], [0.09, 0.12, 0.08]][i % 3], 0.7 + 0.6 * h(7)), rough: 0.4, lay: 13, scl: 5, soft: 0.5 }))));
  }
  const all = one(L);
  all.idx2 = all.idx2 && all.idx2.length ? all.idx2 : all.idx;
  return all;
};
void along; void drawn; void SQUARE; void sign;
