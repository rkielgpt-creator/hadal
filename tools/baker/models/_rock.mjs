// Living rock: beds laid down one on another, split by joints, broken along flat faces. Shared by every region that has cliffs or boulders.
import { V, cells, clamp, fbm, field, hash, lerp, noise, smooth } from '../sdf.mjs';
const { min, max, abs, sqrt, floor, sin, cos, PI } = Math;
export const STONE = 0, SAND = 1, REEF = 9, BARNACLE = 21, MOSS = 29;

// a stone of its own making.
//   c, half     its middle and half its size (metres)
//   s           which stone: any whole number
//   cuts        how many planes it is hewn by
//   bed         how thick its layers are; ledge: how far one stands out past the next; dip: how they lean, [along x, along z]
//   joint       how far apart the upright splits are; gape: how deep they go
//   chip        how large the broken faces are; bite: how deep; worn: how far the sea has rounded its corners
export function crag(c, half, o = {}) {
  const { s = 1, cuts = 16, bed = 0.4, ledge = 0.12, dip = [0.08, 0.05], joint = 0.9, gape = 0.07, chip = 0.5, bite = 0.06, keep = 0.8, foot = 0, worn = 0.03 } = o, planes = [];
  for (let i = 0; i < cuts; i++) {
    // spread over the ball, then shaken
    const y = 1 - (2 * (i + 0.5)) / cuts + (hash(i, 1, 0, s) - 0.5) * 0.35, r = sqrt(max(0, 1 - y * y)), a = i * 2.39996 + (hash(i, 2, 0, s) - 0.5) * 0.9, n = V.norm([r * cos(a), y, r * sin(a)]);
    planes.push([...n, sqrt((n[0] * half[0]) ** 2 + (n[1] * half[1]) ** 2 + (n[2] * half[2]) ** 2) * lerp(keep, 1.02, hash(i, 3, 0, s))]);
  }
  const at = (X, Y, Z) => {
    const x = X - c[0], y = Y - c[1], z = Z - c[2];
    let d = -1e9;
    for (const p of planes) {
      const e = p[0] * x + p[1] * y + p[2] * z - p[3], h = max(worn - abs(d - e), 0); // its corners are worn round
      d = max(d, e) + (h * h) / (worn * 4);
    }
    if (d > 0.9) return d - ledge;
    // beds, each a little further out or in than its neighbours, with a worn seam between them
    const w = (y + dip[0] * x + dip[1] * z + 0.10 * bed * noise(x * 1.7, y * 0.6, z * 1.7, s + 4)) / bed, k = floor(w), j = b => b + (hash(b, 5, 0, s) - 0.5) * 0.55, n = w < j(k) ? k - 1 : w >= j(k + 1) ? k + 1 : k, near = min(w - j(n), j(n + 1) - w) * bed;
    const some = smooth(-0.25, 0.25, noise(x * 1.1, n * 1.7, z * 1.1, s + 6)); // a seam closes and opens again
    d += ledge * (0.5 - hash(n, 6, 0, s)) + 0.4 * ledge * some * smooth(0.05, 0, near);
    // joints run up through several beds; blocks between them have slipped
    const q = cells((x + 0.35 * y * (hash(s, 1, 0, 2) - 0.5)) / joint + 0.22 * noise(x * 1.6, y * 0.9, z * 1.6, s + 7), (floor(n / 2) * 7.3 + 0.5) * 0.9, z / joint, s + 9);
    d += gape * smooth(0.10, 0, q[1] - q[0]) * smooth(-0.1, 0.3, noise(x * 0.9, y * 0.9, z * 0.9, s + 11)) + ledge * 1.1 * (0.5 - q[2]);
    d += chips(x, y, z, chip, s + 13) * bite;
    if (foot) d -= foot * smooth(-half[1] * 0.35, -half[1], y); // wider where it goes into the ground
    return (d + 0.016 * fbm(x * 5, y * 5, z * 5, 2, s + 17)) * 0.8;
  };
  return field([...c, V.len(half) + ledge + foot], at, { k: 0.02, ...o });
}
// flat faces where pieces came away: every cell of the stone has a plane of its own
export function chips(x, y, z, size, s) {
  x /= size;
  y /= size;
  z /= size;
  const i = floor(x), j = floor(y), k = floor(z);
  let a = 9, d = 0;
  for (let u = -1; u < 2; u++)
    for (let v = -1; v < 2; v++)
      for (let w = -1; w < 2; w++) {
        const X = i + u, Y = j + v, Z = k + w, dx = x - X - hash(X, Y, Z, s), dy = y - Y - hash(X, Y, Z, s + 1), dz = z - Z - hash(X, Y, Z, s + 2), e = dx * dx + dy * dy + dz * dz;
        if (e < a) {
          a = e;
          const t = hash(X, Y, Z, s + 3) * 6.283, h = hash(X, Y, Z, s + 4) * 2 - 1, r = sqrt(1 - h * h);
          d = dx * r * cos(t) + dy * h + dz * r * sin(t);
        }
      }
  return d;
}

// pushes a mesh into the box an older one had: what stands on it, and how far it reaches, were measured from that
export function fit(m, lo, hi) {
  const a = [9e9, 9e9, 9e9], b = [-9e9, -9e9, -9e9], n = m.pos.length;
  for (let i = 0; i < n; i++) {
    a[i % 3] = min(a[i % 3], m.pos[i]);
    b[i % 3] = max(b[i % 3], m.pos[i]);
  }
  const k = a.map((v, i) => (hi[i] - lo[i]) / (b[i] - v));
  for (let i = 0; i < n; i += 3) {
    const N = V.norm([0, 1, 2].map(c => m.nrm[i + c] / k[c]));
    for (let c = 0; c < 3; c++) {
      m.pos[i + c] = lo[c] + (m.pos[i + c] - a[c]) * k[c];
      m.nrm[i + c] = N[c];
    }
  }
  return m;
}

const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
// what the sea does to stone it has had for a long time. o: s which stone, base its colour, top what settles on it, red and gold how much colour grows on it and rust how
// much runs down it, 0..1, low the height it is crusted up to
export function weather(o = {}) {
  const { s = 1, base = [0.35, 0.38, 0.36], pale = [0.58, 0.57, 0.51], top = [0.25, 0.31, 0.16], red = 0.5, gold = 0.35, rust = 1, low = 0.7, bed = 0.4, cover = MOSS, mottle = 1 } = o; // cover: the layer of what settles on it, mottle: how uneven its colour is
  return v => {
    const [x, y, z] = v.p, up = v.n[1], a = fbm(x * 1.3, y * 1.3, z * 1.3, 3, s + 31), b = fbm(x * 3.1, y * 3.1, z * 3.1, 2, s + 37), band = noise(x * 0.4, (y / bed) * 1.3, z * 0.4, s + 41);
    let c = V.mul(base, 1 + mottle * (0.55 * a + 0.22 * band));
    c = mix(c, [c[0] * 1.22, c[1] * 1.02, c[2] * 0.8], smooth(0, 0.6, band) * 0.6 * mottle); // some beds are warmer than others
    // breaks show pale stone, seams hold the dark
    c = mix(c, pale, clamp(v.edge * 0.55) * (0.6 + 0.6 * b));
    c = V.mul(c, 1 - 0.5 * clamp(-v.edge * 1.1));
    let rough = 0.56 + 0.22 * b;
    // rust-coloured weep below the seams, lilac crust in the shade, gold sponge in the hollows
    const weep = smooth(0.12, 0.42, fbm(x * 2.6, y * 0.55, z * 2.6, 3, s + 43)) * (1 - smooth(0.3, 0.7, up));
    c = mix(c, [0.36, 0.22, 0.12], weep * 0.55 * rust);
    const rim = smooth(0.1, 0.26, fbm(x * 1.1, y * 1.1, z * 1.1, 3, s + 47)) * smooth(0.85, 0.2, up);
    c = mix(c, [0.5, 0.27, 0.36], rim * red * (0.75 + 0.5 * b));
    const g = smooth(0.2, 0.3, fbm(x * 2.3, y * 2.3, z * 2.3, 2, s + 53)) * smooth(0.5, 0.1, abs(up));
    c = mix(c, [0.68, 0.4, 0.13], g * gold);
    // growth on what faces the light, silt where it lies level
    const lie = smooth(0.42, 0.8, up + 0.22 * a), silt = smooth(0.8, 0.98, up + 0.2 * b);
    c = mix(c, V.mul(top, 0.8 + 0.7 * b + 0.4 * a), lie * 0.85);
    c = mix(c, [0.44, 0.44, 0.38], silt * 0.45);
    rough = lerp(rough, 0.86, lie);
    // a crust of shells at the foot
    const crust = smooth(low, low * 0.35, y + 0.35 * a) * smooth(0.02, 0.2, b + 0.1);
    c = mix(c, [0.52, 0.5, 0.44], crust * 0.6);
    v.c = c;
    v.rough = rough;
    if (lie > 0.6 && silt < 0.5) v.lay = cover;
    else if (crust > 0.55) v.lay = BARNACLE;
    else if (rim * red > 0.42 || g * gold > 0.3) v.lay = REEF;
  };
}
