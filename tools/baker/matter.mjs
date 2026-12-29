// What things are made of: paints for sdf.mjs, for meshes that get a picture of their surface (atlas.mjs). Without a picture only their mean colour shows.
//
//   import { steel, brass, leather, mail, wear, engrave, waves, rivets, stitches, rime } from '../matter.mjs';
//   limb(a, b, prof, { paint: steel({ polish: 0.6, rust: 0.3, seed: 4 }) })
//   plate(c, outline, 0.003, { paint: rivets(engrave(brass({ green: 0.6 }), waves(), { on: { outline }, band: [0.006, 0.026], frame: true }), { on: { outline }, rows: [0.034] }) })
//
// A material is a function of a few knobs, 0 to 1 unless it says otherwise, and `seed`: give neighbours different seeds. Whatever stands on top takes a paint
// and gives a paint, so they nest: rime(stain(steel(), { from: [0.1, 1.3, 0.12] }), { line: 0.55 }). Every material knows its bare self (paint.bare), which is
// what wear() brings out. Add your own last word with over(paint, { look(t, x, y, z, own) { … } }); change soft, lay or scl with { ...steel(), scl: 12 }
// (scl: repeats of the engine's fine grain a metre; 15.9 is the finest a mesh can hold).
// c is always the colour of the clean material as seen on screen; whatever is darker, browner or paler in it follows from that.
//
// METAL    steel    polish 0.5 · rust 0.25 · wear 0.5 (bright edges, scratches) · dents 0.35 · hammer 0.5 · blue 0 (tempered) · grime 0.5 · c · lay
//                   It wears the STEEL layer (37), made for polished plate. lay: 3 (IRON) for something rough from the forge
//          iron     black iron: cast false · rust 0.35 · wear 0.4 · pits 0.4 · hammer 0.7 · grime 0.5 · c
//          brass bronze copper   polish · brown (skin of age) · green (verdigris) · wear · dents · cast · grime · c
//          mail     rust 0.35 · broken 0.15 (slits where rings burst) · wear 0.5 · grime 0.5 · c · scl 6 (rings 8 mm; 9 makes them 5 mm)
//          silver   tarnish 0.5 · wear 0.6 · dents      gilt  worn 0.45 (through red clay) · over: the paint below it      lead  bloom 0.5 · dents 0.7
// HIDE     leather  kind belt saddle glove boiled black rotten · wear · wrinkle · cracks 0.3 · salt 0.25 · grime · c
//          oilskin  cracks 0.45 · wear · salt · c       sealskin  spots 0.6 · wet 0.5 · bald 0.35 · c (hair lies down along Y)
// CLOTH    wool (knit: true for a jersey) felt linen sailcloth (mildew 0.4)   c · worn 0.4 · dirt 0.45 · salt 0.2 · moth 0 · damp 0
//          velvet   crushed 0.6 · bald 0.4 · c          brocade   c · thread · pattern (damask) · frayed 0.35 · tarnish 0.45 · on
//          gambeson quilted linen: on · size 0.042 · puff · kind rows diamond square · cloth: { c, … }      net  its holes are cut by the layer, for thin sheets
//          bandage  wound round a limb of about r metres: width 0.034 · seep 0.4 · blood: its colour · dirt
//          hemp     rope, for rope() and bar(): r (metres, the thickness it was made with) · strands 3 · lay (metres a turn) · fray · tar · wet · salt · c
// SEA      kelp     width (metres; its rib runs along the shape's Y) · round: true on a flattened limb() or rope() · rib · holes · yellow · mat · wet · c
//          coral    kind branch brain cup · dead 0.35 (overgrown from below) · tip 0.8 · size (metres from cup to cup) · c
//          sponge   size · silt · c      salt  size · dirty      mud  dry 0.3 (over 0.4 it cracks into plates) · c      nacre  stained
//          mussel oyster shellfish({ kind: 'scallop' })   beak: where it grew from, in the shape's own coordinates (for a ball: [0, -its height, 0]) · worn · c
//          barnacle limpet   for cones you model yourself, standing on their end: ribs · c      tubeworm  for a thin rope()
// OTHERS   wood     kind oak drift black pine · worm · checks (splits) · green (algae) · wear · axis 'x' 'z' if the grain does not run along Y · c
//          painted  (paint below, { c, under (older coat), gone 0.35, cracks 0.6, gloss 0.35 })      plaster stone  cracks · moss · wear · c
//          horn     tip 0.8 (dark end)   ivory  age · cracks   wax  tallow · dust · run (own length, so a limb or lathe)   tar  dust
//          glass    c · salt · scratches      enamel  (metal below, { c, pattern (its lines stand as wire), on, chips })
//          vellum   text: height of a line in metres (0 none) · on · wash 0.35 (ink that ran)
//
// ON TOP   wear     (paint, { edge 0.6, dirt 0.5, bright: { c, rough, metal }, grime: [r, g, b] })   more of what the materials already do by themselves
//          engrave  (paint, pattern, { on, deep 0.0005 metres, band: [w0, w1], frame, dirt 0.8, worn 0.3, fill: { c, rough, metal }, within: (u, w) → 0..1 })
//          tooling  the same, pressed into leather
//          rivets   (paint, { on, every 0.03, rows: [0], r 0.0045, high, of: brass() | c, at: [[u, w], …] })
//          stitches (paint, { on, every 0.0075, rows: [0], long, slant, thread: [r, g, b], gone 0.06, kind: 'cross' })
//          quilting (paint, { on, size 0.045, puff 0.0045, kind: diamond square rows, thread })
//          rime     (paint, { line: height | [heights], crust 0.4, band 0.02, amount })                salt; heights on the creature
//          stain    (paint, { kind: rust green salt soot (a film, in streaks) tar blood ink slime wet (runs that end in a drop), from: [x, y, z] | [points] |
//                   height, on the creature, long 0.12, wide 0.012, amount })   under every rivet and buckle, where water would carry it
//          wet      (paint, { below: height, up 0.7, all })                                              soaked below, standing on what faces up
//          silt     (paint, { up 0.7, corners 0.5, below: height, splash 0.12 })     slime (paint, { amount 0.6, clear, c })     soot (paint, { at, r, amount })
//          growth   (paint, { amount 0.4, weed, barnacles, crust, worms, size, where: (x, y, z) → 0..1 })
//
// PATTERNS waves scales knot scrolls runes rule lines damask rose sign, or any (u, w) → 0..1 in metres.  size · pen (half a line's width) · w or tall (how high)
//          knot and scrolls lie about W = 0, runes from W = 0 up, rose and sign (the lamp and lead of the order) are single and lie about 0, 0
//
// WHERE    on: nothing                        the shape's own x and y, for plates and boxes
//              { round: r }                   round a long shape about r metres thick (limb, bar, rope, lathe, drum): U round it, W along it from its start
//              { c, to, side }                a plane through c facing `to`, U along `side`, in the coordinates the shape was written in
//              { line: [[x, y, z], …], out }  along a line on the surface; out: the way the surface faces there
//              { outline: [[x, y], …] }       round the rim of a plate(), inward: the outline it was made with
//          and with any of them turn: degrees, move: [u, w]
//
// NUMBERS  steel 6 µs a point, others 1 to 5; what lies on top 1 to 4 more. Lines finer than the picture grow wider and fainter instead of flickering:
//          ornament reads from about 3 points a line up (size 0.03, pen 0.0009 at 1 mm a point); a fill wants it twice as large, for the picture keeps colour coarser
//          than relief. Metal is as bright as what it mirrors: judge it on a round shape and in the game's light, a flat plate shows one patch of a dark room.
// Sheets and draped cloth have no shape to ask: look: onSheet(wool(), (u, v) => [u * 0.6, v * 1.4]) gives the look(u, v) they want. Fourth argument: (u, v) →
// the place on the creature, for rime, wet, silt and stain; without it their heights and points are those same flat metres.
// For your own last touches: n3 n2 f2 f3 (noise, fast) o3 (noise turned askew, for lines) spot cuts runs rim(t) shelter(t) over(paint, { fine, look }).
import { TAU, V, clamp, lerp, smooth } from './sdf.mjs';
const { abs, atan2, cos, exp, floor, hypot, max, min, sin, sqrt, PI } = Math;

// ───── tools
// the noise of sdf.mjs with its loops written out, for this is asked a hundred times a point: same numbers, five times as fast
const HA = 374761393, HB = 668265263, HC = 2147483647, HS = 1274126177;
const last = h => {
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h = Math.imul(h ^ (h >>> 16), 1103515245);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
};
export function n3(x, y, z, s = 0) {
  const i = floor(x), j = floor(y), k = floor(z), f = x - i, g = y - j, e = z - k, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), w = e * e * (3 - 2 * e);
  const h = (Math.imul(i, HA) + Math.imul(j, HB) + Math.imul(k, HC) + Math.imul(s, HS)) | 0;
  let a = last(h), b = last((h + HB) | 0), c = last((h + HC) | 0), d = last((h + HB + HC) | 0);
  a += (last((h + HA) | 0) - a) * u;
  b += (last((h + HA + HB) | 0) - b) * u;
  c += (last((h + HA + HC) | 0) - c) * u;
  d += (last((h + HA + HB + HC) | 0) - d) * u;
  a += (b - a) * v;
  c += (d - c) * v;
  return (a + (c - a) * w) * 2 - 1;
}
export function n2(x, y, s = 0) {
  const i = floor(x), j = floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), h = (Math.imul(i, HA) + Math.imul(j, HB) + Math.imul(s, HS)) | 0;
  let a = last(h), b = last((h + HB) | 0);
  a += (last((h + HA) | 0) - a) * u;
  b += (last((h + HA + HB) | 0) - b) * u;
  return (a + (b - a) * v) * 2 - 1;
}
// the same, its grid turned askew: for whatever draws a line along the noise (cracks, tide lines, the edge of a rust patch), or the squares would show
export const o3 = (x, y, z, s = 0) => n3(x * 0.742 + y * 0.484 - z * 0.464, y * 0.79 - x * 0.334 + z * 0.514 + 5.3, z * 0.722 + x * 0.581 - y * 0.376, s);
export const f3 = (x, y, z, s = 0) => 0.57 * n3(x, y, z, s) + 0.28 * n3(x * 2.03, y * 2.03, z * 2.03, s + 1) + 0.15 * n3(x * 4.1, y * 4.1, z * 4.1, s + 2);
export const f2 = (x, y, z, s = 0) => 0.66 * n3(x, y, z, s) + 0.34 * n3(x * 2.03, y * 2.03, z * 2.03, s + 1);
// the nearest of scattered points: how far off (in cells), and in AT whose it is, the way from it, and the gap to the second nearest, which is 0 on the border
// between two. It looks into eight cells, not twenty-seven
const AT = { id: 0, x: 0, y: 0, z: 0, gap: 0 };
export function spot(x, y, z, s = 0) {
  const i = floor(x - 0.5), j = floor(y - 0.5), k = floor(z - 0.5);
  let best = 9, two = 9;
  for (let c = 0; c < 8; c++) {
    const X = i + (c & 1), Y = j + ((c >> 1) & 1), Z = k + (c >> 2), h = last((Math.imul(X, HA) + Math.imul(Y, HB) + Math.imul(Z, HC) + Math.imul(s, HS)) | 0) * 1024, a = floor(h), q = (h - a) * 1024, b = floor(q);
    const dx = x - X - 0.1 - a * 0.00078125, dy = y - Y - 0.1 - b * 0.00078125, dz = z - Z - 0.1 - (q - b) * 0.8, d = dx * dx + dy * dy + dz * dz;
    if (d < best) {
      two = best;
      best = d;
      AT.id = (h * 61.803) % 1;
      AT.x = dx;
      AT.y = dy;
      AT.z = dz;
    } else if (d < two) two = d;
  }
  best = sqrt(best);
  AT.gap = sqrt(two) - best;
  return best;
}
// straight cuts every way: each a plane through a scattered point, seen only near it. x, y, z in cells, w its width in cells → 0..1
export function cuts(x, y, z, s, some, w) {
  const i = floor(x - 0.5), j = floor(y - 0.5), k = floor(z - 0.5);
  let m = 0;
  for (let c = 0; c < 8; c++) {
    const X = i + (c & 1), Y = j + ((c >> 1) & 1), Z = k + (c >> 2), h = last((Math.imul(X, HA) + Math.imul(Y, HB) + Math.imul(Z, HC) + Math.imul(s, HS)) | 0) * 1024, a = floor(h), q = (h - a) * 1024, b = floor(q), id = (h * 61.803) % 1;
    if (id > some) continue;
    const dx = x - X - 0.1 - a * 0.00078125, dy = y - Y - 0.1 - b * 0.00078125, dz = z - Z - 0.1 - (q - b) * 0.8, r = dx * dx + dy * dy + dz * dz;
    if (r > 0.8) continue;
    const A = id * 971.3, u = ((id * 7919.7) % 1) * 2 - 1, g = sqrt(1 - u * u), d = abs(dx * cos(A) * g + dy * u + dz * sin(A) * g);
    if (d < w) m = max(m, (1 - d / w) * (1 - r / 0.8));
  }
  return m;
}
// how far apart the points of the picture are, as the last one said: fine() is not told. Whatever is narrower than that is drawn wider and fainter
let PX = 0.002;
const seen = w => clamp((w / PX - 0.8) / 1.4);
const wide = w => max(w, PX * 1.1);
const faint = w => min(1, w / (PX * 1.1));
let GR = 270;
const see = t => {
  if (!t.px || t.px === PX) return;
  PX = t.px;
  GR = clamp(0.52 / PX, 120, 420);
};
// grain about two points across: any finer and it would show as squares
const grit = (x, y, z, s) => n3(x * GR, y * GR, z * GR, s);
// colour, roughness and metal move toward another layer's, k of the way
function lie(t, k, c, rough, metal) {
  if (k <= 0) return;
  if (k > 1) k = 1;
  const q = t.c;
  q[0] += (c[0] - q[0]) * k;
  q[1] += (c[1] - q[1]) * k;
  q[2] += (c[2] - q[2]) * k;
  if (rough !== undefined) t.rough += (rough - t.rough) * k;
  if (metal !== undefined) t.metal += (metal - t.metal) * k;
}
const dim = (t, k) => {
  t.c[0] *= k;
  t.c[1] *= k;
  t.c[2] *= k;
};
const mix3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const set = (t, a, b, k, rough, metal) => {
  t.c = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  t.rough = rough;
  t.metal = metal;
};
// one paint on top of another: relief adds up, looks come one after the other
export const over = (p, q) => ({
  ...p,
  ...q,
  fine: p.fine && q.fine ? (x, y, z, own) => p.fine(x, y, z, own) + q.fine(x, y, z, own) : p.fine || q.fine,
  look: p.look && q.look ? (t, x, y, z, own) => {
    p.look(t, x, y, z, own);
    q.look(t, x, y, z, own);
  } : p.look || q.look,
});

// ───── where on a thing a point lies
// How much of a ridge it is on: E within 3 mm of a rim, F within a hand's width of fingers, 9 mm. t.edge and t.form say how thin the matter is, and a plate
// that hangs free is thin all over: so wherever they speak up, the shape itself is felt a little to each side for where it ends
let E = 0, F = 0;
function feel(t) {
  const e = t.edge > 0 ? t.edge : 0, f = t.form > 0 ? t.form : 0, s = t.who;
  E = e;
  F = f;
  if ((e < 0.06 && f < 0.3) || !s || !s.at || !t.p) return;
  const [nx, ny, nz] = t.n, up = abs(ny) < 0.9, l = up ? sqrt(nx * nx + nz * nz) : sqrt(ny * ny + nz * nz), ax = up ? nz / l : 0, ay = up ? 0 : -nz / l, az = up ? -nx / l : ny / l, bx = ny * az - nz * ay, by = nz * ax - nx * az, bz = nx * ay - ny * ax;
  const out = (r, k) => {
    const x = t.p[0] - nx * k, y = t.p[1] - ny * k, z = t.p[2] - nz * k;
    return max(s.at(x + ax * r, y + ay * r, z + az * r), s.at(x - ax * r, y - ay * r, z - az * r), s.at(x + bx * r, y + by * r, z + bz * r), s.at(x - bx * r, y - by * r, z - bz * r)) / r;
  };
  if (e >= 0.06) E = min(e, clamp(out(0.003, 0.001) + 0.12));
  F = min(f, clamp(out(0.009, 0.0015) + 0.1));
}
export const rim = t => (feel(t), E);
// 0..1 in creases, in hollows, where little of the sky is seen, on what looks down
export const shelter = t => clamp(-t.edge * 0.55 + max(-t.form, 0) * 0.6 + (1 - (t.ao === undefined ? 1 : t.ao)) * 0.75 - t.n[1] * 0.08);
// what water has drawn on its way down, 0..1: drips that start anywhere, wander a little, thin out and end. Upright in Y whatever way the wall faces
function drip(u, y, size, long, s) {
  const q = u / size, i0 = floor(q - 0.5), v = y / long;
  let m = 0;
  for (let c = 0; c < 2; c++) {
    const i = i0 + c, h = last((Math.imul(i, HA) + Math.imul(s, HS)) | 0), w0 = v + h * 7.31, j0 = floor(w0);
    for (let e = 0; e < 2; e++) {
      const j = j0 + e, g = last((Math.imul(i, HA) + Math.imul(j, HB) + Math.imul(s, HS)) | 0);
      if (g < 0.42) continue;
      const a = (g * 97.31) % 1, b = (g * 991.7) % 1, k = (j + a * 0.5 - w0) / (0.35 + 0.65 * b);
      if (k < -0.05 || k > 1) continue;
      const d = abs(q - i - 0.5 - (h - 0.5) * 0.55 - 0.1 * sin(y * 95 + g * 40) - 0.07 * sin(y * 231 + h * 31)), w = (0.13 + 0.3 * a) * (1 - 0.62 * k);
      if (d < w) m = max(m, smooth(w, 0, d) * (k < 0 ? 1 + k * 20 : (1 - k) ** 0.7));
    }
  }
  return m;
}
export function runs(t, size = 0.008, long = 0.12, s = 0) {
  const steep = 1.25 - abs(t.n[1]) * 1.1;
  if (steep <= 0) return 0;
  const p = t.p, a = t.n[0] * t.n[0], b = t.n[2] * t.n[2], w = clamp((b / (a + b + 1e-6) - 0.5) * 5 + 0.5);
  return ((w > 0 ? w * drip(p[0], p[1], size, long, s) : 0) + (w < 1 ? (1 - w) * drip(p[2], p[1], size, long, s + 5) : 0)) * min(1, steep);
}

// ───── metal
const SOOTY = [0.115, 0.095, 0.082], EARTH = [0.2, 0.155, 0.115], RUST = [0.3, 0.17, 0.105], RUST2 = [0.48, 0.285, 0.16], RUST3 = [0.155, 0.1, 0.075];
// rust. R: how far it has come, 0 where it begins. A brown stain goes ahead of it, specks after that, then the crust: black and pitted where it is old, orange at its edge
function rusted(t, R, x, y, z, s) {
  if (R < -0.2) return;
  const g = grit(x, y, z, s + 5), h = o3(x * 130, y * 130, z * 130, s + 6), e = R + g * 0.1 + h * 0.13;
  lie(t, smooth(-0.14, 0.2, R + h * 0.06) * 0.55, [0.31, 0.225, 0.165], t.rough + 0.14, t.metal * 0.65);
  const k = smooth(0, 0.12, e);
  if (k <= 0) return;
  const w = o3(x * 64, y * 64, z * 64, s + 7), old = clamp(e * 2.2 - 0.2 + h * 0.6 + w * 0.7);
  lie(t, k * 0.95, mix3(mix3(RUST2, RUST, clamp(0.45 + g * 0.9 + w * 0.5)), RUST3, old), 0.86 + 0.08 * g, 0.05);
}
// rubbed ridges: the bare metal comes out, uneven, for hands and straps do not reach every place
function rubbed(t, k, bare, x, y, z, s) {
  if (k <= 0) return;
  feel(t);
  if (E + F <= 0) return;
  const m = smooth(1.02 - 0.72 * k, 1.42 - 0.78 * k, E + F * 0.6 + n3(x * 55, y * 55, z * 55, s + 21) * 0.24 + n3(x * 210, y * 210, z * 210, s + 22) * 0.14);
  lie(t, m * (0.4 + 0.6 * k), bare.c, bare.rough, bare.metal);
}
// what gathers in creases, dents and cuts and is never wiped out of them
function grimed(t, k, c, x, y, z, s, rough = 0.9) {
  if (k <= 0) return;
  const m = smooth(0.66 - 0.42 * k, 1.08 - 0.4 * k, shelter(t) + clamp(-(t.h || 0) * 420) * 0.4 + n3(x * 75, y * 75, z * 75, s + 31) * 0.17);
  lie(t, m * 0.9, c, rough, 0);
}

// yellow metals and silver take their finest grain from the brass layer at its very smallest (15.9 is the most a mesh can hold): there its pits are as fine as real ones and
// its patches melt into a cloud. Any larger and they are seen to repeat like the spots of a camouflage
const tile = seed => 15.9 - ((seed * 7) % 5) * 0.3;
// plate steel. polish: from the black of the forge to a mirror. rust. wear: bright edges, scratches. dents: blows it has taken. hammer: marks of the
// planishing hammer. blue: tempered blue and violet. grime: dirt in its creases. c: its colour when clean
export function steel(o = {}) {
  const { polish = 0.5, rust = 0.25, wear: rub = 0.5, dents = 0.35, hammer = 0.5, blue = 0, grime = 0.5, seed = 1, c = [0.7, 0.69, 0.67], lay = 37, scl = lay === 3 ? 7 : tile(seed) } = o, S = seed * 13;
  const bare = { c: [0.84, 0.83, 0.8], rough: 0.24, metal: 1 }, film = [c[0] * 0.55, c[1] * 0.51, c[2] * 0.47], rough0 = lerp(0.54, 0.18, polish);
  // where it rusts: relief and colour must agree about it
  const bed = (x, y, z) => 0.5 * o3(x * 13, y * 13, z * 13, S + 1) + 0.36 * o3(x * 44, y * 44, z * 44, S + 2);
  const th = lerp(0.8, -0.32, rust);
  return {
    c: mix3(c, film, 0.3), rough: rough0 + 0.08, metal: 1, lay, scl, bare,
    fine(x, y, z) {
      let h = 0;
      if (hammer) h += 0.0011 * hammer * spot(x * 62, y * 62, z * 62, S + 3) ** 2;
      if (dents) {
        const d = spot(x * 17, y * 17, z * 17, S + 4);
        if (AT.id < dents * 0.55 && d < 0.42) h -= 0.0016 * (1 - d / 0.42) ** 2 * (0.4 + 0.6 * dents);
      }
      if (rub) h -= 0.00022 * cuts(x * 15, y * 15, z * 15, S + 8, rub * 0.7, wide(0.0011) * 15) * faint(0.0011);
      if (rust) h -= 0.0003 * smooth(th, th + 0.35, bed(x, y, z) + 0.25) * (grit(x, y, z, S + 9) * 0.5 + 0.5);
      return h;
    },
    look(t, x, y, z) {
      see(t);
      const p = t.p, a = n3(p[0] * 6, p[1] * 6, p[2] * 6, S + 10), b = f2(x * 36, y * 36, z * 36, S + 11), g = 0.5 * grit(x, y, z, S + 12) + 0.5 * n3(x * 45, y * 360, z * 45, S + 13), k = clamp((1.1 - polish) * (0.35 + a * 0.6 + b * 0.55));
      set(t, c, film, k * 0.75, rough0 + a * 0.05 + b * 0.09 + g * 0.05 + k * 0.16, 1 - 0.15 * k);
      dim(t, 1 + g * 0.05 + a * 0.05);
      // drops that dried on it: a pale ring each
      const w = spot(x * 58, y * 58, z * 58, S + 15);
      if (AT.id < 0.3) lie(t, smooth(0.07, 0, abs(w - 0.1 - AT.id * 0.4)) * 0.22, [min(c[0] * 1.1, 0.7), min(c[1] * 1.08, 0.68), min(c[2] * 1.02, 0.64)], rough0 + 0.25, 0.8);
      if (blue) {
        const q = clamp(0.5 + a * 0.6 + b * 0.5), m = blue * (0.75 + 0.25 * b);
        lie(t, m, mix3([0.19, 0.25, 0.4], [0.33, 0.24, 0.33], smooth(0.35, 0.75, q)), 0.3 + b * 0.08, 1);
      }
      if (rub) {
        const s = cuts(x * 15, y * 15, z * 15, S + 8, rub * 0.7, wide(0.0011) * 15) * faint(0.0011);
        lie(t, s * 0.8, bare.c, 0.3, 1);
        rubbed(t, rub, bare, x, y, z, S);
      }
      const R = bed(x, y, z) + 0.8 * shelter(t) + (rust ? runs(t, 0.011, 0.08, S + 14) * 0.26 : 0) - 0.16;
      rusted(t, R - th, x, y, z, S);
      grimed(t, grime, SOOTY, x, y, z, S);
    },
  };
}

// black iron, forged under the hammer with its scale still on, or cast in sand. pits: how deep the sea has eaten into it
export function iron(o = {}) {
  const { cast = false, rust = 0.35, wear: rub = 0.4, pits = 0.4, hammer = cast ? 0 : 0.7, grime = 0.5, seed = 2, c = [0.27, 0.262, 0.26] } = o, S = seed * 17;
  const bare = { c: [0.66, 0.65, 0.63], rough: 0.34, metal: 1 }, th = lerp(0.82, -0.3, rust), bed = (x, y, z) => 0.5 * o3(x * 11, y * 11, z * 11, S + 1) + 0.38 * o3(x * 40, y * 40, z * 40, S + 2);
  const hole = (x, y, z) => {
    const d = spot(x * 135, y * 135, z * 135, S + 5);
    return AT.id < 0.25 + pits * 0.5 ? max(0, 1 - d / 0.46) : 0;
  };
  return {
    c, rough: 0.6, metal: 0.85, lay: 3, scl: 4.5, bare,
    fine(x, y, z) {
      let h = 0;
      if (hammer) h += 0.0022 * hammer * spot(x * 40, y * 40, z * 40, S + 3) ** 2;
      if (pits) h -= 0.0007 * pits * hole(x, y, z) * clamp(0.6 + bed(x, y, z) * 1.3);
      if (cast) h += 0.00022 * n3(x * 420, y * 420, z * 420, S + 6);
      return h;
    },
    look(t, x, y, z) {
      see(t);
      const p = t.p, a = n3(p[0] * 7, p[1] * 7, p[2] * 7, S + 10), b = f2(x * 31, y * 31, z * 31, S + 11), g = grit(x, y, z, S + 12);
      set(t, c, [c[0] * 0.63, c[1] * 0.61, c[2] * 0.635], clamp(0.4 + a * 0.6 + b * 0.5), 0.58 + a * 0.07 + b * 0.12 + g * 0.06, 0.85);
      // where the forge scale has sprung off, greyer metal shows
      if (!cast) lie(t, smooth(0.2, 0.32, b + g * 0.08) * 0.65, [c[0] * 1.48, c[1] * 1.46, c[2] * 1.42], 0.44 + g * 0.08, 0.95);
      dim(t, 1 + g * 0.09);
      if (rub) rubbed(t, rub, bare, x, y, z, S);
      const R = bed(x, y, z) + 0.7 * shelter(t) + (rust ? runs(t, 0.012, 0.1, S + 14) * 0.26 : 0) - 0.12;
      rusted(t, R - th, x, y, z, S);
      if (pits) lie(t, hole(x, y, z) * pits * 0.8, SOOTY, 0.88, 0.2);
      grimed(t, grime, SOOTY, x, y, z, S);
    },
  };
}

// brass, bronze, copper: bright where it is handled, brown in the shade, green where water has stood and run
function yellow(o, d) {
  const { polish = 0.45, brown = 0.5, green = 0.35, wear: rub = 0.6, dents = 0.25, cast = false, grime = 0.5, seed = 3, c = d.c } = o, S = seed * 19;
  const bare = { c: d.bright, rough: 0.2, metal: 1 }, rough0 = lerp(0.46, 0.18, polish), th = lerp(1.15, 0.1, green);
  return {
    c: mix3(c, d.brown, brown * 0.5), rough: rough0 + 0.08, metal: 1, lay: 4, scl: o.scl || tile(seed), bare,
    fine(x, y, z) {
      let h = cast ? 0.00018 * n3(x * 380, y * 380, z * 380, S + 6) : 0.0004 * spot(x * 75, y * 75, z * 75, S + 3) ** 2;
      if (dents) {
        const q = spot(x * 19, y * 19, z * 19, S + 4);
        if (AT.id < dents * 0.5 && q < 0.4) h -= 0.0014 * (1 - q / 0.4) ** 2;
      }
      if (rub) h -= 0.00018 * cuts(x * 17, y * 17, z * 17, S + 8, rub * 0.55, wide(0.001) * 17) * faint(0.001);
      return h;
    },
    look(t, x, y, z) {
      see(t);
      const p = t.p, a = n3(p[0] * 7, p[1] * 7, p[2] * 7, S + 10), b = f2(x * 34, y * 34, z * 34, S + 11), g = grit(x, y, z, S + 12), dark = shelter(t);
      // the brown skin air and sea give it, thick where nobody rubs
      const k = clamp(brown * (0.55 + a * 0.55 + b * 0.75 + dark * 1.2));
      set(t, c, d.brown, k, rough0 + a * 0.05 + b * 0.09 + g * 0.05 + k * 0.2, 1 - k * 0.25);
      lie(t, k * smooth(0.1, 0.5, b + g * 0.2 + dark * 0.4) * 0.6, d.black, 0.62, 0.5);
      dim(t, 1 + g * 0.06 + a * 0.05);
      if (rub) {
        lie(t, cuts(x * 17, y * 17, z * 17, S + 8, rub * 0.55, wide(0.001) * 17) * faint(0.001) * 0.7, bare.c, 0.28, 1);
        rubbed(t, rub, bare, x, y, z, S);
      }
      grimed(t, grime, d.black, x, y, z, S);
      if (green) {
        const r = runs(t, 0.012, 0.11, S + 14), v = 0.4 * a + 0.42 * b + dark * 0.95 + r * 0.42 - th, h = o3(x * 130, y * 130, z * 130, S + 15), q = grit(x, y, z, S + 16), e = v + q * 0.09 + h * 0.14;
        lie(t, smooth(-0.22, 0.1, v + h * 0.05) * 0.5, d.damp, 0.58, 0.45);
        const m = smooth(0, 0.13, e);
        if (m > 0) lie(t, m * 0.93, mix3(d.green, d.pale, clamp(0.3 + q * 0.55 + h * 0.5 + (1 - clamp(e * 3)) * 0.4)), 0.88 + q * 0.06, 0);
      }
    },
  };
}
const VERDIGRIS = { green: [0.19, 0.37, 0.31], pale: [0.48, 0.63, 0.54], damp: [0.24, 0.27, 0.17], black: [0.11, 0.085, 0.06] };
export const brass = (o = {}) => yellow(o, { c: [0.75, 0.585, 0.34], bright: [0.93, 0.79, 0.52], brown: [0.36, 0.25, 0.145], ...VERDIGRIS });
export const bronze = (o = {}) => yellow({ polish: 0.35, brown: 0.65, cast: true, ...o }, { c: [0.66, 0.46, 0.28], bright: [0.88, 0.67, 0.43], brown: [0.29, 0.19, 0.115], ...VERDIGRIS });
export const copper = (o = {}) => yellow({ green: 0.5, ...o }, { c: [0.78, 0.46, 0.33], bright: [0.94, 0.66, 0.52], brown: [0.36, 0.2, 0.14], ...VERDIGRIS });

// mail: the rings are the layer's, 8 mm across at scl 6. broken: how many are gone. rust, grime, wear (bright where it is stretched over something)
export function mail(o = {}) {
  const { rust = 0.35, broken = 0.15, wear: rub = 0.5, grime = 0.5, seed = 4, c = [0.62, 0.61, 0.6], scl = 6 } = o, S = seed * 23, th = lerp(0.85, -0.25, rust);
  const bed = (x, y, z) => 0.55 * n3(x * 9, y * 9, z * 9, S + 1) + 0.33 * n3(x * 31, y * 31, z * 31, S + 2);
  // where rings have burst: a slit that gapes like a mouth, its lips scalloped by the rings that still hold. How deep inside one, 1 at its lips
  const slit = ({ p, n }) => {
    let best = 9;
    for (const [f, some, long, q] of [[9, 1.3, 0.021, 4], [21, 0.5, 0.0085, 5]]) {
      spot(p[0] * f, p[1] * f, p[2] * f, S + q);
      if (AT.id > broken * some) continue;
      const a = AT.x / f, b = AT.y / f, c1 = AT.z / f, deep = a * n[0] + b * n[1] + c1 * n[2], H = long * (0.6 + 0.8 * ((AT.id * 317) % 1)), k = 1 - (b / H) ** 2;
      if (k <= 0 || abs(deep) > 0.045) continue;
      const w = H * 0.42 * k * (0.62 + 0.5 * abs(sin(b * PI * 24 * scl))) + 0.0008;
      best = min(best, sqrt(max(0, a * a + c1 * c1 - (deep - b * n[1]) ** 2)) / w);
    }
    return best;
  };
  return {
    c, rough: 0.42, metal: 1, lay: 12, scl,
    bare: { c: [0.86, 0.85, 0.82], rough: 0.24, metal: 1 },
    fine: (x, y, z) => 0.0013 * n3(x * 23, y * 11, z * 23, S + 3),
    look(t, x, y, z) {
      see(t);
      const p = t.p, a = n3(p[0] * 6, p[1] * 6, p[2] * 6, S + 10), b = f2(x * 40, y * 40, z * 40, S + 11), g = n3(x * 200, y * 200, z * 200, S + 12);
      set(t, c, [c[0] * 0.53, c[1] * 0.5, c[2] * 0.475], clamp(0.35 + a * 0.5 + b * 0.5), 0.42 + a * 0.06 + b * 0.09 + g * 0.05, 1);
      dim(t, 1 + g * 0.1);
      lie(t, smooth(0.15, 0.75, t.form + b * 0.25) * rub * 0.8, [0.8, 0.79, 0.76], 0.27, 1);
      rusted(t, bed(x, y, z) + 0.7 * shelter(t) - th - 0.08, x, y, z, S);
      grimed(t, grime, SOOTY, x, y, z, S);
      if (broken) {
        const q = slit(t);
        lie(t, smooth(2.6, 1, q) * 0.55, [0.2, 0.11, 0.06], 0.8, 0.4);
        lie(t, smooth(1.05, 0.8, q), [0.035, 0.03, 0.028], 0.95, 0);
      }
    },
  };
}

// ───── leather
const HIDES = {
  belt: { c: [0.3, 0.205, 0.145], old: [0.165, 0.11, 0.08], worn: [0.52, 0.385, 0.27], rough: 0.5, wrinkle: 0.5, scl: 13 },
  saddle: { c: [0.42, 0.285, 0.185], old: [0.235, 0.15, 0.1], worn: [0.64, 0.485, 0.335], rough: 0.42, wrinkle: 0.3, scl: 12 },
  glove: { c: [0.36, 0.265, 0.185], old: [0.2, 0.145, 0.105], worn: [0.52, 0.41, 0.3], rough: 0.66, wrinkle: 1, scl: 15.9 },
  boiled: { c: [0.225, 0.15, 0.105], old: [0.115, 0.08, 0.062], worn: [0.44, 0.315, 0.22], rough: 0.36, wrinkle: 0.12, scl: 9 },
  black: { c: [0.15, 0.13, 0.12], old: [0.09, 0.08, 0.078], worn: [0.34, 0.265, 0.21], rough: 0.44, wrinkle: 0.4, scl: 13 },
  rotten: { c: [0.2, 0.165, 0.11], old: [0.1, 0.1, 0.075], worn: [0.36, 0.32, 0.22], rough: 0.4, wrinkle: 1, scl: 9 },
};
// kind: belt, saddle, glove, boiled, black, rotten. wrinkle: folds where it bends. cracks: how dry it has been. salt: pale tide lines. wear, grime as ever
export function leather(o = {}) {
  const k0 = HIDES[o.kind || 'belt'], { wear: rub = 0.5, cracks = 0.3, salt = 0.25, grime = 0.5, seed = 5, wrinkle = k0.wrinkle, c = k0.c, scl = k0.scl } = o, S = seed * 29, bad = o.kind === 'rotten' ? 1 : 0;
  const fold = (x, y, z) => 1 - abs(o3(x * 70, y * 70, z * 70, S + 1) + 0.4 * o3(x * 150, y * 150, z * 150, S + 2)) * 2.4;
  const crack = (x, y, z) => smooth(0.1, 0, abs(o3(x * 95, y * 95, z * 95, S + 3) + 0.35 * o3(x * 240, y * 240, z * 240, S + 4))) * smooth(-0.05, 0.4, n3(x * 21, y * 21, z * 21, S + 6) + cracks - 0.45);
  return {
    c, rough: k0.rough, metal: 0, soft: 0.05, lay: 6, scl, bare: { c: k0.worn, rough: 0.6, metal: 0 },
    fine(x, y, z) {
      let h = 0.0004 * n3(x * 33, y * 33, z * 33, S + 5);
      if (wrinkle) h -= 0.00042 * wrinkle * max(0, fold(x, y, z)) ** 2;
      if (cracks) h -= 0.0004 * crack(x, y, z);
      if (bad) h += 0.0009 * n3(x * 120, y * 120, z * 120, S + 7);
      return h;
    },
    look(t, x, y, z) {
      see(t);
      const p = t.p, a = n3(p[0] * 8, p[1] * 8, p[2] * 8, S + 10), b = f2(x * 42, y * 42, z * 42, S + 11), g = grit(x, y, z, S + 12), d = shelter(t);
      const k = clamp(0.35 + a * 0.55 + b * 0.55 + d * 0.6);
      set(t, c, k0.old, k, k0.rough + a * 0.08 + b * 0.1 + g * 0.05, 0);
      dim(t, 1 + g * 0.08);
      if (wrinkle) dim(t, 1 - 0.3 * wrinkle * max(0, fold(x, y, z)) ** 2);
      // scuffs first show as a paler, drier place
      const s = smooth(0.2, 0.55, b * 0.7 + n3(x * 110, y * 110, z * 110, S + 13) * 0.45 + max(t.form, 0) * 0.35);
      lie(t, s * rub * 0.55, k0.worn, k0.rough + 0.16, 0);
      // its cut edge is burnished dark, and rubbed pale again where it chafes
      feel(t);
      lie(t, E * 0.6, k0.old, k0.rough - 0.1, 0);
      if (rub) rubbed(t, rub, { c: k0.worn, rough: k0.rough + 0.1, metal: 0 }, x, y, z, S);
      if (cracks) lie(t, crack(x, y, z) * 0.75, [0.09, 0.06, 0.045], 0.85, 0);
      if (salt) {
        const q = o3(p[0] * 9, p[1] * 9, p[2] * 9, S + 14) + b * 0.4, line = smooth(0.035, 0, abs(q - 0.22)) + 0.6 * smooth(0.02, 0, abs(q - 0.33));
        lie(t, salt * (line * 0.75 + smooth(0.24, 0.5, q) * 0.22) * (0.7 + 0.5 * g), [0.66, 0.62, 0.54], 0.88, 0);
      }
      if (bad) lie(t, smooth(0.0, 0.5, b + d * 0.6 + g * 0.2) * 0.8, [0.12, 0.13, 0.085], 0.2 + 0.25 * (0.5 + 0.5 * g), 0);
      grimed(t, grime, [0.085, 0.065, 0.05], x, y, z, S);
    },
  };
}

// ───── nobler and softer metals
// silver: polished on its heights, black in its depths. tarnish: how long nobody has looked after it
export function silver(o = {}) {
  const { tarnish = 0.5, wear: rub = 0.6, dents = 0.2, seed = 61, c = [0.86, 0.845, 0.8] } = o, S = seed * 101;
  const bare = { c: [0.95, 0.94, 0.9], rough: 0.16, metal: 1 };
  return {
    c: mix3(c, [0.36, 0.31, 0.3], tarnish * 0.4), rough: 0.28, metal: 1, lay: 4, scl: tile(seed), bare,
    fine(x, y, z) {
      const q = spot(x * 22, y * 22, z * 22, S);
      return 0.0004 * spot(x * 95, y * 95, z * 95, S + 1) ** 2 - (AT.id < dents * 0.6 && q < 0.4 ? 0.0012 * (1 - q / 0.4) ** 2 : 0);
    },
    look(t, x, y, z) {
      see(t);
      const p = t.p, a = n3(p[0] * 9, p[1] * 9, p[2] * 9, S + 10), b = f2(x * 42, y * 42, z * 42, S + 11), g = grit(x, y, z, S + 12), k = clamp(tarnish * 1.5 * (0.3 + a * 0.5 + b * 0.5 + shelter(t) * 1.3 + clamp(-(t.h || 0) * 900) * 0.5));
      // it goes yellow, then violet, then black
      set(t, c, [0.62, 0.52, 0.36], smooth(0.05, 0.4, k), 0.2 + b * 0.06 + g * 0.04 + k * 0.25, 1);
      lie(t, smooth(0.3, 0.75, k), [0.33, 0.27, 0.31], 0.4 + g * 0.06, 0.9);
      lie(t, smooth(0.65, 1, k) * 0.9, [0.12, 0.11, 0.115], 0.55, 0.6);
      if (rub) rubbed(t, rub, bare, x, y, z, S);
    },
  };
}
// gold leaf over red clay over whatever is below (wood unless you give another paint). worn: 0 whole … 1 only in the depths
export function gilt(o = {}) {
  const { worn = 0.45, over: base = null, seed = 62, c = [0.87, 0.695, 0.41] } = o, S = seed * 103, clay = [0.42, 0.165, 0.11], chalk = [0.66, 0.6, 0.49];
  // flakes that came off whole, with the corners of a break: how deep inside one, below 0 outside
  const chip = (x, y, z) => {
    const d = spot(x * 46 + 0.6 * n3(x * 90, y * 90, z * 90, S + 5), y * 46, z * 46, S + 4), i = AT.id;
    return i < worn * 0.5 ? min(0.2 + i * 0.5 - d + 0.1 * o3(x * 170, y * 170, z * 170, S + 6), AT.gap * 0.9) : -1;
  };
  return {
    c, rough: 0.3, metal: 1, lay: 4, scl: tile(seed), bare: { c: clay, rough: 0.6, metal: 0 },
    fine: (x, y, z) => 0.0003 * n3(x * 90, y * 90, z * 90, S + 2) - 0.0005 * smooth(-0.02, 0.05, chip(x, y, z)),
    look(t, x, y, z, own) {
      see(t);
      const p = t.p, a = n3(p[0] * 9, p[1] * 9, p[2] * 9, S + 10), k = o3(x * 34, y * 34, z * 34, S), q = o3(x * 118, y * 118, z * 118, S + 1), g = grit(x, y, z, S + 12);
      feel(t);
      // hands and cloths took it from whatever stands out; in the hollows it is as bright as it was
      const v = worn * 1.5 - 0.95 + E * 0.75 + F * 0.5 - shelter(t) * 0.5 + a * 0.3 + k * 0.3 + q * 0.16;
      set(t, c, [c[0] * 0.8, c[1] * 0.71, c[2] * 0.55], clamp(0.3 + a * 0.4 + k * 0.4), 0.27 + g * 0.05 + abs(q) * 0.1, 1);
      // leaf rubbed thin lets the red clay warm it long before the clay is bare
      lie(t, smooth(-0.55, 0.1, v) * 0.6, [0.72, 0.42, 0.2], 0.36, 0.95);
      const m = smooth(0.02, 0.4, v + g * 0.2);
      lie(t, m, mix3(clay, [0.3, 0.115, 0.08], clamp(0.5 + g * 0.6 + k * 0.4)), 0.56 + g * 0.08, 0);
      const d = max(smooth(0, 0.05, chip(x, y, z)) * smooth(-0.5, -0.1, v), base ? smooth(0.3, 0.62, v + g * 0.15) : 0);
      if (d > 0) {
        if (base && base.look) {
          const u = { ...t, c: base.c.slice(), rough: base.rough, metal: base.metal || 0 };
          base.look(u, x, y, z, own);
          lie(t, d, u.c, u.rough, u.metal);
        } else lie(t, d * 0.92, mix3(chalk, [0.42, 0.34, 0.24], clamp(0.35 + k * 0.7 + g * 0.3)), 0.82, 0);
      }
      grimed(t, 0.5, SOOTY, x, y, z, S);
    },
  };
}
// lead: soft, dented by everything, white with its own bloom
export function lead(o = {}) {
  const { bloom = 0.5, dents = 0.7, wear: rub = 0.4, seed = 63, c = [0.36, 0.37, 0.39] } = o, S = seed * 107;
  return {
    c, rough: 0.55, metal: 0.8, lay: 4, scl: tile(seed), bare: { c: [0.6, 0.61, 0.63], rough: 0.36, metal: 1 },
    fine(x, y, z) {
      const q = spot(x * 34, y * 34, z * 34, S);
      return 0.0011 * n3(x * 42, y * 42, z * 42, S + 1) - (AT.id < dents * 0.7 ? 0.0014 * max(0, 1 - q / 0.45) ** 2 : 0) - 0.0002 * cuts(x * 18, y * 18, z * 18, S + 2, 0.5, wide(0.0011) * 18);
    },
    look(t, x, y, z) {
      see(t);
      const p = t.p, a = n3(p[0] * 9, p[1] * 9, p[2] * 9, S + 10), b = f2(x * 40, y * 40, z * 40, S + 11), g = grit(x, y, z, S + 12);
      set(t, c, [0.25, 0.255, 0.275], clamp(0.4 + a * 0.5 + b * 0.5), 0.55 + b * 0.1 + g * 0.05, 0.8);
      if (rub) rubbed(t, rub, this.bare, x, y, z, S);
      lie(t, cuts(x * 18, y * 18, z * 18, S + 2, 0.5, wide(0.0011) * 18) * 0.6, this.bare.c, 0.34, 1);
      if (bloom) lie(t, bloom * smooth(0.1, 0.6, b + shelter(t) * 0.8 + g * 0.2 + bloom * 0.3 - 0.1), [0.62, 0.62, 0.6], 0.9, 0);
    },
  };
}

// ───── wood
const WOODS = {
  oak: { c: [0.42, 0.29, 0.185], old: [0.235, 0.155, 0.1], pale: [0.58, 0.45, 0.31], rough: 0.62, ring: 0.5 },
  drift: { c: [0.55, 0.52, 0.47], old: [0.33, 0.31, 0.28], pale: [0.72, 0.7, 0.65], rough: 0.88, ring: 1 },
  black: { c: [0.165, 0.13, 0.11], old: [0.085, 0.072, 0.066], pale: [0.33, 0.26, 0.2], rough: 0.6, ring: 0.8 },
  pine: { c: [0.6, 0.46, 0.3], old: [0.4, 0.27, 0.16], pale: [0.74, 0.62, 0.45], rough: 0.7, ring: 0.7 },
};
// kind oak, drift (grey, its soft years worn away), black (bog oak, ship's timber), pine. The grain runs along the shape's own Y. worm: holes of the shipworm.
// checks: splits as it dried. green: algae. axis: 'x' or 'z' if the grain runs that way in the coordinates you wrote it in
export function wood(o = {}) {
  const k0 = WOODS[o.kind || 'oak'], { wear: rub = 0.5, worm = o.kind === 'drift' ? 0.5 : 0.15, checks = 0.4, green = 0, grime = 0.5, axis = 'y', seed = 64, c = k0.c, ring = k0.ring } = o, S = seed * 109;
  const turn = axis === 'x' ? (x, y, z) => [y, x, z] : axis === 'z' ? (x, y, z) => [x, z, y] : null;
  let G = 0;
  // the rings of the tree cut by the surface: a trunk's axis passes a hand's width from here
  const grain = (x, y, z) => {
    const a = x + 0.11 + 0.012 * n2(y * 4, 1, S), b = z + 0.07 + 0.01 * n2(y * 5, 2, S), r = sqrt(a * a + b * b) * 150 + 1.6 * n3(x * 14, y * 3, z * 14, S + 1);
    G = r - floor(r);
    return smooth(0, 0.75, G) * smooth(1, 0.86, G);
  };
  const split = (x, y, z) => smooth(0.055, 0, abs(o3(x * 42, y * 5.5, z * 42, S + 3))) * smooth(0.25 - checks * 0.5, 0.45 - checks * 0.3, n3(x * 13, y * 4, z * 13, S + 4));
  const hole = (x, y, z) => {
    const d = spot(x * 62, y * 45, z * 62, S + 5);
    return AT.id < worm * 0.4 ? smooth(0.2, 0.14, d) : 0;
  };
  const inner = f => (turn ? (x, y, z) => f(...turn(x, y, z)) : f);
  return {
    c, rough: k0.rough, metal: 0, lay: 10 + (axis === 'x' ? 64 : axis === 'z' ? 128 : 0), scl: 6, bare: { c: k0.pale, rough: k0.rough + 0.08, metal: 0 },
    fine: inner((x, y, z) => ring * 0.0007 * grain(x, y, z) - 0.0011 * split(x, y, z) - 0.0012 * hole(x, y, z) + 0.0004 * n3(x * 210, y * 18, z * 210, S + 6)),
    look(t, X, Y, Z) {
      see(t);
      const [x, y, z] = turn ? turn(X, Y, Z) : [X, Y, Z], p = t.p, a = n3(p[0] * 7, p[1] * 7, p[2] * 7, S + 10), b = f2(x * 40, y * 7, z * 40, S + 11), g = n3(x * GR, y * GR * 0.12, z * GR, S + 12), r = grain(x, y, z);
      set(t, c, k0.old, clamp(0.25 + a * 0.45 + b * 0.55 + (1 - r) * 0.35 * ring), k0.rough + b * 0.08 + g * 0.05, 0);
      dim(t, 1 + g * 0.13);
      if (rub) rubbed(t, rub, this.bare, x, y, z, S);
      lie(t, split(x, y, z) * 0.85, [0.07, 0.055, 0.045], 0.9, 0);
      lie(t, hole(x, y, z), [0.045, 0.035, 0.03], 0.95, 0);
      if (green) lie(t, green * smooth(0.05, 0.55, shelter(t) * 0.8 + a * 0.4 + b * 0.3 + t.n[1] * 0.2 + green * 0.2), [0.2, 0.25, 0.115], 0.75, 0);
      grimed(t, grime, [0.1, 0.082, 0.062], x, y, z, S);
    },
  };
}
// paint on wood, metal or plaster, cracked and flaked. c: its colour, under: an older coat below, gone: how much has come off, cracks. What shows is the paint below
export function painted(base, o = {}) {
  const { c = [0.2, 0.34, 0.36], under = [0.66, 0.62, 0.52], gone = 0.35, cracks = 0.6, gloss = 0.35, grime = 0.4, seed = 65, size = 0.012 } = o, S = seed * 113, f = 1 / size;
  let flake = 0, crackle = 0;
  const coat = (x, y, z) => {
    const u = x + 0.004 * n3(x * 90, y * 90, z * 90, S + 1), v = y + 0.004 * n3(x * 90, y * 90, z * 90, S + 2), d = spot(u * f, v * f * 0.8, z * f, S + 3), id = AT.id;
    // a chip comes off whole: every cell between the cracks has its own hour
    flake = o3(x * 15, y * 11, z * 15, S + 4) * 0.5 + o3(x * 48, y * 40, z * 48, S + 5) * 0.2 + (id - 0.5) * 0.42 + gone * 1.1 - 0.62;
    crackle = cracks * smooth(0.4, 0.62, d + 0.08 * id) * smooth(-0.55, -0.05, flake);
  };
  return over({ ...base, c: mix3(c, base.c, gone * 0.5), rough: 1 - gloss * 0.7, metal: 0, bare: { c: base.bare ? base.bare.c : base.c, rough: base.rough, metal: base.metal || 0 } }, {
    fine(x, y, z) {
      coat(x, y, z);
      return flake > 0 ? -0.0005 * smooth(0, 0.03, flake) : smooth(-0.14, 0, flake) * 0.00035 - crackle * 0.0004;
    },
    look(t, x, y, z) {
      see(t);
      coat(x, y, z);
      feel(t);
      const p = t.p, a = n3(p[0] * 8, p[1] * 8, p[2] * 8, S + 10), b = f2(x * 38, y * 30, z * 38, S + 11), g = grit(x, y, z, S + 12), e = flake + E * 0.4 + F * 0.12;
      const k = smooth(0.035, 0, e), q = smooth(0.1, 0.05, e + g * 0.03);
      // the older coat shows as a rim round the bare places
      lie(t, q, mix3(under, [under[0] * 0.7, under[1] * 0.66, under[2] * 0.6], clamp(0.5 + b)), 0.8, 0);
      lie(t, k, [c[0] * (1 + a * 0.12 + g * 0.05), c[1] * (1 + a * 0.12 + g * 0.05), c[2] * (1 + a * 0.12 + g * 0.05)], 1 - gloss * 0.75 + b * 0.12, 0);
      lie(t, k * smooth(0.1, 0.5, b + a * 0.4) * 0.35, [lerp(c[0], 0.7, 0.4), lerp(c[1], 0.7, 0.4), lerp(c[2], 0.66, 0.4)], 0.85, 0); // chalked
      lie(t, k * crackle * 0.75, [0.08, 0.075, 0.065], 0.9, 0);
      grimed(t, grime, SOOTY, x, y, z, S);
    },
  });
}

// ───── grown things and their fats
// horn: layered, dark toward the tip (the shape's own length), polished by handling
export function horn(o = {}) {
  const { tip = 0.8, wear: rub = 0.4, seed = 66, c = [0.5, 0.4, 0.27], dark = [0.13, 0.105, 0.085] } = o, S = seed * 127;
  return {
    c, rough: 0.36, metal: 0, soft: 0.35, lay: 27, scl: 5, bare: { c: [0.72, 0.62, 0.46], rough: 0.3, metal: 0 },
    fine: (x, y, z, own) => 0.0004 * n2(own()[1] * 160 + n3(x * 20, y * 20, z * 20, S) * 2, 1, S) + 0.0004 * n3(x * 120, y * 14, z * 120, S + 1),
    look(t, x, y, z, own) {
      see(t);
      const al = t.who && t.who.along ? t.who.along(t.p[0], t.p[1], t.p[2]) : 0.5, b = f2(x * 60, y * 9, z * 60, S + 11), a = n3(x * 12, y * 12, z * 12, S + 10), g = grit(x, y, z, S + 12), r = n2(own()[1] * 110, 3, S);
      set(t, c, dark, clamp(tip * smooth(0.25, 0.95, al + a * 0.25) + b * 0.4 + r * 0.12), 0.34 + b * 0.1 + g * 0.05, 0);
      dim(t, 1 + g * 0.06);
      if (rub) rubbed(t, rub, this.bare, x, y, z, S);
      grimed(t, 0.4, [0.12, 0.09, 0.065], x, y, z, S);
    },
  };
}
// ivory, whale tooth: yellow in the hollows, cracked lengthwise. ink: scrimshaw, a pattern rubbed with lampblack (see engrave)
export function ivory(o = {}) {
  const { age = 0.5, cracks = 0.5, seed = 67, c = [0.86, 0.8, 0.67] } = o, S = seed * 131, old = [0.62, 0.46, 0.27];
  const split = (x, y, z) => smooth(0.035, 0, abs(o3(x * 34, y * 6, z * 34, S + 3))) * smooth(0.3 - cracks * 0.6, 0.5 - cracks * 0.4, n3(x * 17, y * 6, z * 17, S + 4));
  return {
    c, rough: 0.34, metal: 0, soft: 0.4, lay: 27, scl: 7, bare: { c: [0.93, 0.89, 0.79], rough: 0.24, metal: 0 },
    fine: (x, y, z) => 0.0003 * n3(x * 60, y * 25, z * 60, S) - 0.0007 * split(x, y, z),
    look(t, x, y, z) {
      see(t);
      const p = t.p, a = n3(p[0] * 9, p[1] * 9, p[2] * 9, S + 10), b = f2(x * 45, y * 15, z * 45, S + 11), g = grit(x, y, z, S + 12);
      set(t, c, old, clamp(age * (0.25 + a * 0.5 + b * 0.5 + shelter(t) * 1.4)), 0.32 + b * 0.1 + g * 0.04, 0);
      dim(t, 1 + g * 0.04);
      rubbed(t, 0.5, this.bare, x, y, z, S);
      lie(t, split(x, y, z) * 0.8, [0.2, 0.13, 0.08], 0.7, 0);
      grimed(t, age * 0.7, [0.22, 0.155, 0.095], x, y, z, S);
    },
  };
}
// candle wax that has run. tallow: yellower and duller. soot: near the wick. dust. Lit from inside by its softness: give the shape's glow yourself
export function wax(o = {}) {
  const { tallow = 0, dust = 0.35, seed = 68, c = tallow ? [0.78, 0.68, 0.48] : [0.85, 0.79, 0.67], run = 0.8 } = o, S = seed * 137;
  let D = 0;
  const thread = own => {
    // runs round the candle: each has its own length and hangs in a drop
    const q = own(), u = (q[0] / TAU) * 13, i = floor(u), h = last((Math.imul(i, HA) + Math.imul(S, HB)) | 0), f = abs(u - i - 0.5) * 2;
    D = sqrt(max(0, 1 - (f / (0.5 + 0.4 * h)) ** 2)) * smooth(0, 0.02, q[1] - 0.16 * h * h);
    return D;
  };
  return {
    c, rough: 0.4, metal: 0, soft: 0.8, lay: 18, scl: 5, bare: { c: [0.92, 0.88, 0.79], rough: 0.32, metal: 0 },
    fine: (x, y, z, own) => run * 0.0022 * thread(own) + 0.0006 * n3(x * 50, y * 20, z * 50, S),
    look(t, x, y, z, own) {
      see(t);
      const p = t.p, a = n3(p[0] * 9, p[1] * 9, p[2] * 9, S + 10), b = f2(x * 45, y * 25, z * 45, S + 11), g = grit(x, y, z, S + 12);
      thread(own);
      set(t, c, [c[0] * 0.82, c[1] * 0.72, c[2] * 0.55], clamp(0.4 + a * 0.5 + b * 0.4 - D * 0.35), 0.4 + b * 0.12 + tallow * 0.15, 0);
      if (dust) lie(t, dust * smooth(0.0, 0.7, t.n[1] * 0.5 + shelter(t) * 0.7 + g * 0.25 + b * 0.3), [0.33, 0.3, 0.25], 0.9, 0);
    },
  };
}

// ───── black and shining things
// soot over anything, thickest near a point (creature coordinates) or in all shelter
export function soot(paint, o = {}) {
  const { amount = 0.7, at, r = 0.15, seed = 69 } = o, S = seed * 139;
  return over(paint, {
    look(t, x, y, z) {
      see(t);
      const g = grit(x, y, z, S + 1), p = t.p, b = 0.6 * o3(p[0] * 30, p[1] * 9, p[2] * 30, S) + 0.4 * o3(p[0] * 80, p[1] * 34, p[2] * 80, S + 2);
      // black at the flame, then tongues that thin out upward: fine soot is a veil before it is a crust
      const k = at ? smooth(r, r * 0.1, Math.hypot(p[0] - at[0], (p[1] - at[1]) * (p[1] > at[1] ? 0.5 : 1.4), p[2] - at[2]) + b * r * 0.42) : clamp(shelter(t) * 1.3 + b * 0.4);
      lie(t, 1 - (1 - clamp(k * (0.94 + g * 0.12))) ** (0.4 + 2.6 * amount), [0.052, 0.049, 0.047], 0.96, 0);
    },
  });
}
// tar: poured, brushed on or wept out of a seam; wrinkled skin, dust where it has set
export function tar(o = {}) {
  const { dust = 0.3, seed = 70, c = [0.07, 0.062, 0.058] } = o, S = seed * 149;
  return {
    c, rough: 0.24, metal: 0, lay: 19, scl: 5, bare: { c: [0.13, 0.1, 0.08], rough: 0.3, metal: 0 },
    fine: (x, y, z) => 0.0011 * n3(x * 40, y * 16, z * 40, S) + 0.0005 * (1 - abs(o3(x * 110, y * 60, z * 110, S + 1)) * 2.5),
    look(t, x, y, z) {
      see(t);
      const b = f2(x * 36, y * 20, z * 36, S + 11), g = grit(x, y, z, S + 12);
      set(t, c, [0.14, 0.1, 0.07], clamp(0.2 + b * 0.5), 0.2 + max(b, 0) * 0.25, 0);
      lie(t, dust * smooth(0.1, 0.7, t.n[1] * 0.6 + b * 0.5 + g * 0.3), [0.3, 0.28, 0.24], 0.85, 0);
    },
  };
}
// thick old glass: c its colour (green bottle, blue, red); salt and scratches dull it. Light passes through it by its layer
export function glass(o = {}) {
  const { c = [0.36, 0.52, 0.46], salt = 0.35, scratches = 0.4, seed = 71 } = o, S = seed * 151;
  return {
    c, rough: 0.1, metal: 0, soft: 0.6, lay: 16, scl: 5, bare: { c, rough: 0.08, metal: 0 },
    fine: (x, y, z) => 0.0009 * n3(x * 24, y * 15, z * 24, S) - 0.0002 * cuts(x * 22, y * 22, z * 22, S + 1, scratches * 0.6, wide(0.0009) * 22),
    look(t, x, y, z) {
      see(t);
      const b = f2(x * 40, y * 40, z * 40, S + 11), g = grit(x, y, z, S + 12);
      set(t, c, [c[0] * 0.7, c[1] * 0.75, c[2] * 0.75], clamp(0.5 + b * 0.5), 0.1 + max(0, b) * 0.1, 0);
      lie(t, cuts(x * 22, y * 22, z * 22, S + 1, scratches * 0.6, wide(0.0009) * 22) * 0.4, [0.75, 0.78, 0.76], 0.5, 0);
      feel(t);
      lie(t, E * 0.5, [0.75, 0.82, 0.8], 0.4, 0); // ground edges are white
      if (salt) lie(t, salt * smooth(0.25, 0.7, shelter(t) + b * 0.5 + g * 0.25 + salt * 0.3), [0.74, 0.76, 0.72], 0.8, 0);
    },
  };
}
// enamel fired on metal: c, or cloisons: a pattern whose lines stand as wire of the metal below. chips: where it has jumped off
export function enamel(base, o = {}) {
  const { c = [0.09, 0.2, 0.42], pattern, chips = 0.25, seed = 72 } = o, S = seed * 157, at = pattern && place(o.on, pattern.size, pattern.tall), wire = base.bare || { c: base.c, rough: base.rough, metal: 1 };
  const chip = (x, y, z) => smooth(0.05, 0.09, o3(x * 30, y * 30, z * 30, S) * 0.5 + o3(x * 95, y * 95, z * 95, S + 1) * 0.3 + chips * 0.9 - 0.72);
  return {
    c, rough: 0.14, metal: 0, soft: 0.1, lay: 27, scl: 9, bare: wire,
    fine(x, y, z, own) {
      let h = 0.0002 * n3(x * 50, y * 50, z * 50, S + 2) - 0.0006 * chip(x, y, z);
      if (at) {
        at(x, y, z, own);
        h += 0.0003 * pattern(U, W);
      }
      return h;
    },
    look(t, x, y, z, own) {
      see(t);
      const b = f2(x * 42, y * 42, z * 42, S + 11), g = grit(x, y, z, S + 12);
      set(t, c, [c[0] * 0.55, c[1] * 0.55, c[2] * 0.6], clamp(0.4 + b * 0.6), 0.13 + max(b, 0) * 0.12, 0);
      feel(t);
      const k = max(chip(x, y, z), smooth(0.5, 0.75, E + g * 0.2));
      lie(t, k, mix3(base.c, [0.16, 0.13, 0.11], clamp(0.4 + g)), 0.6, 0.6);
      if (at) {
        at(x, y, z, own);
        lie(t, smooth(0.3, 0.7, pattern(U, W)), wire.c, wire.rough, 1);
      }
      grimed(t, 0.4, SOOTY, x, y, z, S);
    },
  };
}

// ───── stone, plaster, skins to write on
export function stone(o = {}) {
  const { wear: rub = 0.4, moss = 0.2, cracks = 0.4, seed = 73, c = [0.44, 0.44, 0.41] } = o, S = seed * 163;
  const crack = (x, y, z) => smooth(0.03, 0, abs(o3(x * 17, y * 17, z * 17, S + 3) + 0.3 * o3(x * 60, y * 60, z * 60, S + 4))) * smooth(0.35 - cracks * 0.7, 0.6 - cracks * 0.6, n3(x * 7, y * 7, z * 7, S + 5));
  return {
    c, rough: 0.86, metal: 0, lay: 0, scl: 3, bare: { c: [0.62, 0.61, 0.57], rough: 0.8, metal: 0 },
    fine: (x, y, z) => 0.0012 * f2(x * 50, y * 50, z * 50, S) - 0.0016 * crack(x, y, z),
    look(t, x, y, z) {
      see(t);
      const p = t.p, a = n3(p[0] * 5, p[1] * 5, p[2] * 5, S + 10), b = f2(x * 30, y * 30, z * 30, S + 11), g = grit(x, y, z, S + 12);
      set(t, c, [c[0] * 0.58, c[1] * 0.58, c[2] * 0.6], clamp(0.35 + a * 0.5 + b * 0.5), 0.86 + g * 0.06, 0);
      dim(t, 1 + g * 0.13);
      lie(t, crack(x, y, z) * 0.7, [0.1, 0.095, 0.085], 0.95, 0);
      if (rub) rubbed(t, rub, this.bare, x, y, z, S);
      if (moss) lie(t, moss * smooth(0.1, 0.6, t.n[1] * 0.4 + shelter(t) * 0.7 + b * 0.5 + a * 0.3 + moss * 0.3 - 0.1), [0.2, 0.25, 0.12], 0.92, 0);
      grimed(t, 0.5, [0.12, 0.115, 0.095], x, y, z, S);
    },
  };
}
// limed plaster, as a ground for painted()
export const plaster = (o = {}) => ({ ...stone({ moss: 0, cracks: 0.5, c: [0.74, 0.71, 0.63], ...o }), lay: 34, scl: 4 });
// vellum and parchment, with writing if you like: text: how tall a line is (metres), on: where, wash: ink that has run in the wet
export function vellum(o = {}) {
  const { c = [0.78, 0.68, 0.5], text = 0, on, ink: black = [0.1, 0.075, 0.06], wash = 0.35, seed = 74 } = o, S = seed * 167, at = text ? place(on) : null;
  // a book hand: upright strokes shoulder to shoulder, some tall, some with a tail, in words of unequal length. Too fine for the picture it turns to grey bars
  const pen = (x, y, z, own) => {
    at(x, y, z, own);
    const w0 = W / text + 0.07 * n2(U * 9, floor(W / text), S), r = floor(w0), w = w0 - r, rnd = (i, q) => last((Math.imul(i, HA) + Math.imul(r, HB) + Math.imul(S + q, HS)) | 0), u = U / text + 9 * rnd(7, 9);
    // words: each cell of 2.6 letters' heights holds one, which leaves a gap where it ends
    const v = u / 2.4 + 0.45 * n2(u * 0.31, r * 3.7, S), i = floor(v), f = v - i, from = 0.03 + 0.09 * rnd(i, 0), to = 0.5 + 0.46 * rnd(i, 1);
    if (f < from || f > to || rnd(i, 2) < 0.06) return 0;
    const j = floor(u / 0.19), e = rnd(j, 3), s = abs(u / 0.19 - j - 0.5 - 0.16 * (rnd(j, 4) - 0.5)) * 0.19, low = e < 0.13 ? 0.04 : 0.26, high = e > 0.8 ? 0.92 : 0.6, reach = smooth(low - 0.03, low + 0.04, w) * smooth(high + 0.04, high - 0.03, w);
    if (reach <= 0) return 0;
    const body = w > 0.24 && w < 0.62, line = ink(s * text, text * 0.042), foot = body ? 0.8 * smooth(0.055, 0.02, abs(w - (rnd(j, 5) > 0.5 ? 0.3 : 0.56))) : 0, k = seen(0.16 * text);
    return reach * lerp(body ? 0.34 + 0.5 * rnd(j, 6) : 0.55 * smooth(0.09, 0.02, s), max(line, foot), k);
  };
  return {
    c, rough: 0.7, metal: 0, soft: 0.4, lay: 7, scl: 9, bare: { c: [0.86, 0.79, 0.63], rough: 0.6, metal: 0 },
    fine: (x, y, z) => 0.0009 * n3(x * 26, y * 26, z * 26, S) + 0.0002 * n3(x * 140, y * 140, z * 140, S + 1),
    look(t, x, y, z, own) {
      see(t);
      const p = t.p, a = n3(p[0] * 9, p[1] * 9, p[2] * 9, S + 10), q = o3(p[0] * 13, p[1] * 13, p[2] * 13, S + 13) + 0.3 * o3(x * 50, y * 50, z * 50, S + 14), g = grit(x, y, z, S + 12);
      feel(t);
      set(t, c, [0.55, 0.42, 0.26], clamp(0.25 + a * 0.45 + E * 0.6 + F * 0.3 + shelter(t) * 0.5), 0.7 + g * 0.05, 0);
      const wetted = smooth(0.12, 0.16, q);
      lie(t, wetted * 0.2 + smooth(0.03, 0, abs(q - 0.14)) * 0.5, [0.4, 0.28, 0.16], 0.75, 0);
      dim(t, 1 + g * 0.05);
      if (at) {
        const m = pen(x, y, z, own);
        lie(t, m * lerp(0.88, 0.25, wetted * wash * 1.6), black, 0.6, 0);
        if (wetted) lie(t, wash * 0.35 * wetted * smooth(-0.2, 0.5, n3(x * 45, y * 45, z * 45, S + 15)), [0.24, 0.2, 0.19], 0.75, 0);
      }
    },
  };
}

// ───── on top of a material
// edge: how far its ridges are rubbed bare. dirt: how much has settled in its creases. bright, grime: what shows and what settles, if not the usual
export function wear(paint, o = {}) {
  const { edge = 0.6, dirt = 0.5, seed = 7, grime = SOOTY } = o, S = seed * 31;
  return over(paint, {
    look(t, x, y, z) {
      see(t);
      const c = t.c, m = t.metal > 0.5, bare = o.bright || paint.bare || (m ? { c: [min(c[0] * 1.5, 0.94), min(c[1] * 1.5, 0.92), min(c[2] * 1.5, 0.9)], rough: 0.24, metal: 1 } : { c: [lerp(c[0], 0.8, 0.35), lerp(c[1], 0.76, 0.35), lerp(c[2], 0.68, 0.35)], rough: t.rough, metal: t.metal });
      rubbed(t, edge, bare, x, y, z, S);
      grimed(t, dirt, grime, x, y, z, S);
    },
  });
}

// ───── where a pattern lies. A place turns a point into U metres along and W metres across, and OFF, how far it is from there
//   on: nothing                            the shape's own x and y, for plates and boxes
//       { round: r }                       round a long shape about r metres thick (limb, bar, rope, lathe, drum): U round it, W along it, closed without a seam
//       { c, to, side }                    a plane through c facing `to`, U along `side`, in the coordinates the shape was written in
//       { line: [[x, y, z], …], out }      along a line laid on the surface; out: which way the surface faces there, then W has a sign and depth does not count
//       { outline: [[x, y], …] }           round the rim of a plate, inward: give it the outline the plate was made with
//   and with any of them turn: degrees, move: [u, w]
let U = 0, W = 0, OFF = 0;
function place(on, size = 0, tall = 0) {
  on = on || {};
  let at;
  if (on.round) {
    const a = on.turn && abs(sin(on.turn * PI / 180)) > 0.7 ? tall : size, r = a ? (max(1, Math.round((TAU * on.round) / a)) * a) / TAU : on.round;
    at = (x, y, z, own) => {
      const q = own();
      U = q[0] * r;
      W = q[1];
      OFF = 0;
    };
  } else if (on.line || on.outline) {
    const flat = !!on.outline, P = (flat ? on.outline.concat([on.outline[0]]) : on.line).map(p => [p[0], p[1], p[2] || 0]), S = [];
    let run = 0;
    for (let i = 0; i + 1 < P.length; i++) {
      const d = V.sub(P[i + 1], P[i]), l = V.len(d) || 1e-9, D = V.mul(d, 1 / l), O = flat ? [0, 0, 1] : on.out && V.norm(V.sub(on.out, V.mul(D, V.dot(on.out, D))));
      S.push([...P[i], ...D, l, run, O, O && V.cross(O, D)]);
      run += l;
    }
    at = (x, y, z, own) => {
      if (flat) {
        const q = own();
        x = q[0];
        y = q[1];
        z = 0;
      }
      let best = 1e9, u = 0, w = 0, off = 0;
      for (const s of S) {
        const a = x - s[0], b = y - s[1], c = z - s[2], h = clamp(a * s[3] + b * s[4] + c * s[5], 0, s[6]), i = a - s[3] * h, j = b - s[4] * h, k = c - s[5] * h, d = i * i + j * j + k * k;
        if (d >= best) continue;
        best = d;
        u = s[7] + h;
        if (s[8]) {
          off = i * s[8][0] + j * s[8][1] + k * s[8][2];
          const e = sqrt(max(d - off * off, 0));
          w = i * s[9][0] + j * s[9][1] + k * s[9][2] < 0 ? -e : e;
        } else w = sqrt(d);
      }
      U = u;
      W = flat ? abs(w) : w;
      OFF = off;
    };
    at.run = run;
  } else if (on.c || on.to || on.side) {
    const c = on.c || [0, 0, 0], Z = V.norm(on.to || [0, 0, 1]), s0 = on.side || (abs(Z[1]) < 0.9 ? V.cross([0, 1, 0], Z) : [1, 0, 0]), X = V.norm(V.sub(s0, V.mul(Z, V.dot(s0, Z)))), Y = V.cross(Z, X);
    at = (x, y, z) => {
      x -= c[0];
      y -= c[1];
      z -= c[2];
      U = x * X[0] + y * X[1] + z * X[2];
      W = x * Y[0] + y * Y[1] + z * Y[2];
      OFF = x * Z[0] + y * Z[1] + z * Z[2];
    };
  } else
    at = (x, y, z, own) => {
      const q = own();
      U = q[0];
      W = q[1];
      OFF = 0;
    };
  if (!on.turn && !on.move) return at;
  const A = ((on.turn || 0) * PI) / 180, ca = cos(A), sa = sin(A), [mu, mw] = on.move || [0, 0], f = (x, y, z, own) => {
    at(x, y, z, own);
    const u = U - mu, w = W - mw;
    U = u * ca + w * sa;
    W = w * ca - u * sa;
  };
  f.run = at.run;
  return f;
}
// a line of half width w at distance d. Finer than the picture can hold it grows wider and fainter, but never vanishes
const ink = (d, w) => {
  const q = max(w, PX * 0.62);
  return d >= q ? 0 : smooth(q, q * 0.3, d) * min(1, 0.3 + (0.7 * w) / q);
};
const wrap1 = (x, a) => x - a * floor(x / a);
const near1 = (x, a) => abs(x - a * Math.round(x / a)); // distance to the nearest whole step

// ───── ornament: (u, w) in metres → 0 untouched … 1 cut deepest. `size` repeats along U, `tall` across it. pen: half the width of a line
const pat = (f, size, tall) => Object.assign(f, { size, tall });
// rows of swell with sharp crests, every second row shifted
export function waves({ size = 0.036, tall = size * 0.42, pen = 0.0009, lines = 2 } = {}) {
  return pat((u, w) => {
    const r = floor(w / tall), q = abs(wrap1(u / size + (r & 1) * 0.5, 1) - 0.5) * 2, y = (1 - (1 - q) ** 0.55) * tall * 0.92, s = 0.75, d = w - r * tall;
    let m = ink(abs(d - y) * s, pen);
    if (lines > 1) m = max(m, 0.7 * ink(abs(d - y * 0.72 - tall * 0.36) * s, pen * 0.8) * (q < 0.8 ? 1 : 0));
    return m;
  }, size, tall * 2);
}
// scales lapped like a fish's, or the waves of old charts: rings within rings
export function scales({ size = 0.04, rings = 2, pen = 0.0009 } = {}) {
  const R = size / 2, h = R * 0.62;
  return pat((u, w) => {
    const r0 = floor(w / h);
    for (let k = 0; k < 4; k++) {
      const r = r0 - k + 1, cx = near1(u - (r & 1) * R, size), d = Math.hypot(cx, w - r * h + h);
      if (d > R || w - r * h + h < 0) continue;
      let m = ink(R - d, pen);
      for (let i = 1; i <= rings; i++) m = max(m, 0.75 * ink(abs(d - (R * (rings + 1 - i)) / (rings + 1)), pen * 0.8));
      return m;
    }
    return 0;
  }, size, h * 2);
}
// a plait of three strands over and under each other, its ground cut away. It lies about W = 0; w: half its width
export function knot({ size = 0.036, w: half = 0.0105, strand = 0.0031, pen = 0.0008 } = {}) {
  const A = half - strand;
  return pat((u, w) => {
    if (abs(w) > half + pen * 2) return 0;
    let top = -9, m = 0.85 * smooth(half + pen, half - pen, abs(w));
    for (let i = 0; i < 3; i++) {
      const f = (u / size) * TAU + (i * TAU) / 3, d = abs(w - A * sin(f)) / sqrt(1 + ((A * TAU) / size) ** 2 * cos(f) ** 2), z = sin(2 * f + 0.6);
      if (d < strand + pen && z > top) {
        top = z;
        m = d < strand * 0.55 ? 0 : ink(abs(d - strand), pen * 1.2);
      }
    }
    return m;
  }, size, half * 2);
}
// a stem that runs in waves and rolls up into a spiral at every turn, with a leaf at its back
export function scrolls({ size = 0.08, w: half = 0.018, pen = 0.001 } = {}) {
  const H = size / 2, R = min(half * 0.72, H * 0.42);
  return pat((u, w) => {
    if (abs(w) > half * 1.25) return 0;
    const k = floor(u / H), s = k & 1 ? -1 : 1, x = u - (k + 0.5) * H, y = w * s, stem = -half * 0.62 * cos((x / H) * PI);
    let m = ink(abs(y - stem) * 0.8, pen * 1.15);
    const r = Math.hypot(x, y - half * 0.12), a = wrap1(atan2(y - half * 0.12, x) + PI / 2, TAU), g = R / 2.3;
    if (r < R * 1.1) m = max(m, ink(abs(near1(r - (g * a) / TAU, g)) * 0.95, pen) * (r > g * 0.35 ? 1 : 0.4));
    if (r < g * 0.5) m = 1;
    const lx = x - H * 0.42, ly = y + half * 0.05, lf = (lx * 0.5 + ly * 0.86) / (half * 0.5), lw = lx * 0.86 - ly * 0.5;
    if (lf > 0 && lf < 1) m = max(m, ink(abs(abs(lw) - half * 0.2 * sin(lf * PI)), pen * 0.9), 0.6 * ink(abs(lw), pen * 0.6));
    return m;
  }, size, half * 2);
}
// letters of the drowned order: a stem like an anchor's shank with arms, flukes, a ring or a bar, never twice the same in a row. One line of writing, W 0 to tall
const ARMS = [[0.5, 1, 0.12, 0.7], [0.5, 1, 0.88, 0.7], [0.5, 0.62, 0.12, 0.36], [0.5, 0.62, 0.88, 0.36], [0.5, 0, 0.08, 0.26], [0.5, 0, 0.92, 0.26], [0.14, 0.5, 0.86, 0.5], [0.14, 0.78, 0.86, 0.78], [0.12, 0, 0.12, 0.6], [0.88, 0.4, 0.88, 1]];
const seg = (x, y, a, b, c, d) => {
  const ex = c - a, ey = d - b, t = clamp(((x - a) * ex + (y - b) * ey) / (ex * ex + ey * ey));
  return Math.hypot(x - a - ex * t, y - b - ey * t);
};
export function runes({ size = 0.022, tall = size * 1.6, pen = 0.0011, seed = 1, rows = 1 } = {}) {
  return pat((u, w) => {
    const gap = tall * 1.35, r = floor(w / gap), i = floor(u / size), x = (u / size - i - 0.14) / 0.72, y = (w - r * gap) / tall;
    if (r < 0 || r >= rows || y < -0.1 || y > 1.1) return 0;
    const h = last((Math.imul(i, HA) + Math.imul(r, HB) + Math.imul(seed, HS)) | 0);
    if (h > 0.93) return ink(abs(Math.hypot(x - 0.5, (y - 0.5) * 1.5) - 0.12) * size * 0.72, pen); // the space between two words: a small ring
    let d = seg(x, y * 1.5, 0.5, 0, 0.5, 1.5), n = floor(h * 9973);
    for (let k = 0; k < 3; k++) {
      const q = ARMS[n % 10];
      n = floor(n / 7);
      d = min(d, seg(x, y * 1.5, q[0], q[1] * 1.5, q[2], q[3] * 1.5));
    }
    if (h < 0.3) d = min(d, abs(Math.hypot(x - 0.5, y * 1.5 - 1.32) - 0.17));
    return ink(d * size * 0.72, pen);
  }, size, tall * 1.35 * rows);
}
// the marks of a sounding line: a tick at every step, a long one at every fifth
export const rule = ({ size = 0.008, w = 0.007, pen = 0.0007 } = {}) => pat((u, v) => (v < -pen || v > w ? 0 : max(ink(abs(v), pen), (v < (near1(u, size * 5) < size / 2 ? w : w * 0.5) ? 1 : 0) * ink(near1(u, size), pen))), size * 5, 0);
// lines that run along, at the given distances
export const lines = ({ at = [0], pen = 0.0008 } = {}) => pat((u, w) => {
  let m = 0;
  for (const a of at) m = max(m, ink(abs(w - a), pen));
  return m;
}, 0, 0);
// one sign about U 0, W 0. The wind rose: eight points, each with one side in shadow, two rings round it
export function rose({ r = 0.04, pen = 0.0009 } = {}) {
  return pat((u, w) => {
    const d = Math.hypot(u, w);
    if (d > r * 1.15) return 0;
    let m = max(ink(abs(d - r), pen), ink(abs(d - r * 0.9), pen * 0.7));
    const a = atan2(u, w) / (TAU / 8), k = Math.round(a), f = a - k, long = k & 1 ? 0.62 : 0.98, e = (abs(f) * 2) / (1 - d / (r * long));
    if (d < r * long && e < 1.15) m = f > 0 ? 0.8 * smooth(1.1, 0.95, e) : ink(abs(e - 1) * d * 0.4, pen);
    return max(m, ink(abs(d - r * 0.16), pen), d < r * 0.08 ? 1 : 0);
  }, 0, 0);
}
// the sign of the order: the lamp in its six-sided frame, rays, and the sounding lead on its line, with a wave to either side
export function sign({ size = 0.1, pen = 0.0012 } = {}) {
  const R = size * 0.2;
  return pat((u, w) => {
    const y = w - size * 0.16, a = abs(u), d = Math.hypot(u, y), hex = max(a * 0.866 + abs(y) * 0.5, abs(y));
    if (a > size * 0.5 || abs(w) > size * 0.66) return 0;
    let m = max(ink(abs(hex - R), pen * 1.3), ink(abs(d - R * 0.48), pen * 1.1));
    if (a < size * 0.05) m = max(m, y > R ? (w < size * 0.6 ? ink(a, pen) : 0) : y < -R && w > -size * 0.32 ? ink(a, pen) : 0);
    const f = atan2(a, y), k = Math.round(f / (PI / 6)); // rays between the corners
    if (k > 0 && k < 6 && d > R * 1.35 && d < R * (k & 1 ? 1.95 : 1.7)) m = max(m, ink(abs(f - (k * PI) / 6) * d, pen));
    const v = w + size * 0.44, half = lerp(0.075, 0.045, clamp(v / (size * 0.24) + 0.5)) * size; // the lead
    m = max(m, ink(abs(max(a - half, abs(v) - size * 0.12)), pen * 1.2));
    if (a > size * 0.13) for (const h of [0.4, 0.5]) m = max(m, ink(abs(w + size * h - size * 0.022 * abs(sin((a / size) * 17))) * 0.85, pen));
    return m;
  }, 0, 0);
}

// woven flowers for brocade and velvet: the same half drawn twice, in rows that stand between each other, each in its pointed frame. Broad areas, not lines
export function damask({ size = 0.09, tall = size * 1.45, pen = 0.0012, seed = 1 } = {}) {
  return pat((u, w) => {
    let r = floor(w / tall + 0.5), best = 0;
    for (let k = 0; k < 2; k++) {
      // the frame: two bows that meet in a point above and below
      const o = k * 0.5, j = floor(w / tall + o), y = w / tall + o - j - 0.5, x = near1(u - k * size * 0.5, size) / size, bow = 0.5 * cos(y * PI) ** 0.8;
      if (x > bow + 0.01) continue;
      const q = x / 0.5, d = bow - x, n = n2(q * 3.4 + 0.3, y * 7.5 + 40 * seed, seed) + 0.6 * n2(q * 6.5 + 9, y * 13, seed + 1), stem = x < 0.018 ? 1 : 0;
      const bud = smooth(0.24, 0.2, Math.hypot(q * 0.5, (y + 0.06) * 0.95)) * (0.5 + 0.5 * sin(atan2(q * 0.5, y + 0.2) * 14) > 0.32 ? 1 : 0);
      best = max(best, ink(abs(d - 0.02) * size, pen * 1.5), d > 0.055 ? max(stem, bud, smooth(0.1, 0.16, n - 0.4 * (1 - q)) * (d > 0.075 ? 1 : 0)) : 0);
    }
    return best;
  }, size, tall);
}

// ───── cut, set and sewn into a material
// ornament cut into metal, wood, horn, or pressed into leather. pattern: one of the above, or your own (u, w) → 0..1. on: where it lies. deep: metres.
// band: [from, to] of W it keeps to, frame: true draws a line at either side of that. dirt: how black the cuts are. fill: { c, rough, metal } laid into
// them instead: gold, silver, paint. worn: how far it is rubbed away in places. within: (u, w) → 0..1, your own limits. deepest: how far off its plane it may still reach
export function engrave(paint, pattern, o = {}) {
  const { deep = 0.0007, dirt = 0.9, worn = 0.25, band, fill, seed = 9, within, pen = 0.0009, reach = 0.03 } = o, at = place(o.on, pattern.size, pattern.tall), S = seed * 37, planar = o.on && (o.on.c || o.on.to);
  const cut = (x, y, z, own) => {
    at(x, y, z, own);
    const u = U, w = W;
    if (planar && abs(OFF) > reach) return 0;
    if (band && (w < band[0] - 0.004 || w > band[1] + 0.004)) return 0;
    let m = !band || (w > band[0] && w < band[1]) ? pattern(band ? u : u, band && o.frame ? w - (band[0] + band[1]) / 2 * (pattern.mid === false ? 0 : 1) : w) : 0;
    if (band && o.frame) m = max(m * smooth(0, 0.001, min(w - band[0], band[1] - w) - pen), ink(abs(w - band[0]), pen), ink(abs(w - band[1]), pen));
    if (within) m *= within(u, w);
    return m <= 0 ? 0 : m * (1 - worn * smooth(0.05, 0.55, n3(x * 26, y * 26, z * 26, S)));
  };
  return over(paint, {
    fine: (x, y, z, own) => (fill ? -0.45 : -1) * deep * cut(x, y, z, own),
    look(t, x, y, z, own) {
      see(t);
      const m = cut(x, y, z, own);
      if (m <= 0) return;
      if (fill) {
        // laid in nearly flush and polished with the rest; a dark seam round it, where the picture is fine enough to hold one
        lie(t, smooth(0, 0.2, m) * dirt * 0.8 * clamp(1.9 - PX / 0.0008), [t.c[0] * 0.12, t.c[1] * 0.11, t.c[2] * 0.1], 0.7, t.metal * 0.3);
        lie(t, smooth(0.1, 0.42, m), fill.c, fill.rough, fill.metal);
      } else {
        // dirt has settled in it, and the lip of the cut is polished with the rest
        const k = clamp(m * 1.25) * dirt, d = t.metal > 0.5 ? 0.1 : 0.32;
        lie(t, k, [t.c[0] * d, t.c[1] * d * 0.92, t.c[2] * d * 0.84], 0.8, t.metal * 0.2);
      }
    },
  });
}
// pressed into damp leather with a stamp and burnished: softer than a cut, dark and shining at the bottom
export function tooling(paint, pattern, o = {}) {
  const p = engrave({ ...paint, look: undefined, fine: undefined }, pattern, { deep: 0.0014, worn: 0.2, ...o, dirt: 0 }), D = o.deep || 0.0014;
  return over(paint, {
    fine: p.fine,
    look(t, x, y, z, own) {
      see(t);
      const m = -p.fine(x, y, z, own) / D;
      if (m > 0) lie(t, m * (o.dirt === undefined ? 0.9 : o.dirt), [t.c[0] * 0.36, t.c[1] * 0.32, t.c[2] * 0.3], max(t.rough - 0.14, 0.28), t.metal);
    },
  });
}
// heads of rivets or nails. A row along U every so many metres at each W of `rows`, or one at each point of at: [[u, w], …]. r, high: metres.
// c, rough, metal: what they are made of (the paint's own bare metal if you do not say). run: what they bleed down the plate: 'rust', 'green'
export function rivets(paint, o = {}) {
  const { every = 0.03, r = 0.0045, high = 0.0019, rows = [0], from = 0, grime = 0.7, seed = 11 } = o, on = place(o.on, every), S = seed * 41, m0 = o.c ? { c: o.c, rough: o.rough === undefined ? 0.35 : o.rough, metal: o.metal === undefined ? 1 : o.metal } : o.of ? { c: o.of.bare ? mix3(o.of.bare.c, o.of.c, 0.35) : o.of.c, rough: 0.32, metal: 1 } : null;
  const far = (x, y, z, own) => {
    on(x, y, z, own);
    let d = 9;
    if (o.at) for (const [u, w] of o.at) d = min(d, Math.hypot(U - u, W - w));
    else {
      const u = near1(U - from, every);
      for (const w of rows) d = min(d, Math.hypot(u, W - w));
    }
    return d;
  };
  return over(paint, {
    fine(x, y, z, own) {
      const d = far(x, y, z, own) / r;
      return d < 1 ? high * sqrt(1 - d * d * 0.96) : d < 1.5 ? -0.0003 * (1.5 - d) : 0;
    },
    look(t, x, y, z, own) {
      see(t);
      const d = far(x, y, z, own) / r, g = grit(x, y, z, S);
      if (d < 1) {
        const b = m0 || paint.bare || { c: t.c.slice(), rough: t.rough, metal: t.metal };
        lie(t, 0.92, b.c, b.rough + 0.08 + g * 0.06, b.metal);
        dim(t, lerp(1.08, 0.6, smooth(0.35, 1, d)) + g * 0.06);
      } else if (d < 1.7) lie(t, (1.7 - d) * grime * 1.2, SOOTY, 0.9, 0.1);
    },
  });
}
// a seam sewn by hand: every, long: metres from stitch to stitch and of thread that shows; slant 0 to 1; r: half the thread. thread: its colour. gone: how
// many are missing. kind 'cross' laces it like a boot
export function stitches(paint, o = {}) {
  const { every = 0.0075, long = every * 0.7, r = 0.0009, rows = [0], slant = 0.3, thread = [0.6, 0.53, 0.41], deep = 0.0007, gone = 0.06, seed = 13, kind } = o, on = place(o.on, every), S = seed * 43, w0 = kind === 'cross' ? long * 0.5 : 0;
  // → how much thread there is here (0..1) and in GAP how much groove
  let GAP = 0;
  const sew = (x, y, z, own) => {
    on(x, y, z, own);
    let m = 0;
    GAP = 0;
    for (const row of rows) {
      const w = W - row, a = abs(w);
      if (a > 0.006 + w0) continue;
      const i = floor(U / every), u = U - (i + 0.5) * every, h = last((Math.imul(i, HA) + Math.imul(S, HB)) | 0), q = max(r, PX * 0.55);
      GAP = max(GAP, smooth(0.0032 + w0 * 0.3, 0.0006, a));
      if (h < gone) continue;
      let d;
      const s = slant * (0.75 + 0.5 * h), L = long / 2 - r;
      if (kind === 'cross') d = min(seg(u, w, -L, -w0, L, w0), seg(u, w, -L, w0, L, -w0));
      else d = seg(u, w, -L, -L * s, L, L * s);
      if (d < q) m = max(m, sqrt(1 - (d / q) ** 2));
    }
    return m;
  };
  return over(paint, {
    fine(x, y, z, own) {
      const m = sew(x, y, z, own);
      return m * r * 1.3 - GAP * deep;
    },
    look(t, x, y, z, own) {
      see(t);
      const m = sew(x, y, z, own), g = grit(x, y, z, S);
      if (GAP > 0) dim(t, 1 - GAP * 0.4);
      if (m > 0) {
        lie(t, smooth(0.05, 0.6, m), thread, 0.85, 0);
        dim(t, 0.9 + g * 0.12 + n3(x * 30, y * 30, z * 30, S + 1) * 0.18);
      }
    },
  });
}
// padding sewn through: kind 'diamond', 'square' or 'rows'. size: metres between seams, puff: how far it swells between them
export function quilting(paint, o = {}) {
  const { size = 0.045, puff = 0.0045, kind = 'diamond', seed = 14, thread } = o, on = place(o.on, kind === 'diamond' ? size * Math.SQRT2 : size, kind === 'diamond' ? size * Math.SQRT2 : size), S = seed * 47;
  let D = 0, ALONG = 0;
  const swell = (x, y, z, own) => {
    on(x, y, z, own);
    let a = U, b = W;
    if (kind === 'diamond') {
      a = (U + W) * Math.SQRT1_2;
      b = (U - W) * Math.SQRT1_2;
    }
    const p = near1(a, size), q = kind === 'rows' ? size / 2 : near1(b, size);
    D = min(p, q);
    ALONG = p < q ? b : a;
    return sqrt(max(0, sin((PI * p) / size) * sin((PI * q) / size)));
  };
  return over(paint, {
    fine(x, y, z, own) {
      const h = swell(x, y, z, own), k = smooth(0.012, 0.001, D);
      // the cloth is gathered where the thread draws it in
      return puff * h - k * 0.0009 * (0.5 + 0.5 * sin(ALONG * 900 + 3 * n3(x * 60, y * 60, z * 60, S))) + 0.0012 * n3(x * 24, y * 24, z * 24, S + 1);
    },
    look(t, x, y, z, own) {
      see(t);
      const h = swell(x, y, z, own), k = smooth(0.005, 0, D);
      dim(t, lerp(0.62, 1.06, smooth(0, 0.65, h)));
      if (thread && k > 0) lie(t, smooth(0.0021, 0.0009, D) * smooth(0.0016, 0.0026, near1(ALONG, 0.0085)) * 0.85, thread, 0.85, 0);
    },
  });
}

// ───── rope
// laid rope, for sdf.mjs's rope() and bar(): r is the thickness it was made with. strands wind once round in `lay` metres (seven thicknesses if you do not
// say). fray: hairs and burst yarns. tar, wet, salt. c: its colour
export function hemp(o = {}) {
  const { r = 0.01, strands = 3, lay: turn = r * 7, fray = 0.3, tar = 0, wet: damp = 0.2, salt = 0.3, seed = 15, c = [0.6, 0.5, 0.345], left = false } = o, S = seed * 53, dark = [0.3, 0.225, 0.14], k0 = left ? -1 : 1;
  // where in its strand a point lies: -0.5 … 0.5, and in YARN where among that strand's yarns, which are twisted the other way
  let YARN = 0;
  const strand = own => {
    const q = own(), f = (q[0] / TAU) * strands + (k0 * q[1] * strands) / turn, s = f - floor(f) - 0.5;
    YARN = s * 3.2 - (k0 * q[1]) / (r * 1.15);
    return s;
  };
  return {
    c, rough: 0.86, metal: 0, soft: 0.1, lay: 14, scl: 15.9, bare: { c: [0.74, 0.65, 0.49], rough: 0.9, metal: 0 },
    fine(x, y, z, own) {
      const s = strand(own), h = sqrt(max(0, 1 - 3.7 * s * s));
      return r * 0.3 * h + r * 0.035 * sin(YARN * TAU) * h + (fray ? 0.0009 * fray * n3(x * 210, y * 210, z * 210, S) : 0);
    },
    look(t, x, y, z, own) {
      see(t);
      const p = t.p, s = strand(own), v = 1 - sqrt(max(0, 1 - 3.7 * s * s)), a = n3(p[0] * 9, p[1] * 9, p[2] * 9, S + 1), b = f2(x * 40, y * 40, z * 40, S + 2), g = grit(x, y, z, S + 3);
      set(t, c, dark, clamp(0.28 + a * 0.45 + b * 0.35 + v * 0.75), 0.86 + g * 0.06, 0);
      dim(t, (1 + g * 0.12) * (1 - 0.1 * sin(YARN * TAU) * seen(r * 0.36)) * lerp(1, 0.5, smooth(0.45, 1, v)));
      if (fray) lie(t, fray * smooth(0.25, 0.6, g + b * 0.5 - v) * 0.7, [0.78, 0.69, 0.53], 0.92, 0);
      if (salt) lie(t, salt * smooth(0.15, 0.6, a + b * 0.6 + v * 0.3) * 0.5, [0.76, 0.73, 0.66], 0.92, 0);
      if (tar) lie(t, tar * smooth(-0.35, 0.35, a + b * 0.5 + v * 0.5 + tar - 0.5) * 0.92, [0.085, 0.07, 0.06], 0.34 + g * 0.1, 0);
      if (damp) {
        const w = damp * smooth(-0.1, 0.5, shelter(t) + a * 0.5);
        dim(t, 1 - 0.4 * w);
        t.rough -= 0.35 * w;
      }
    },
  };
}

// ───── from the sea
// a blade of kelp or weed. Its rib runs along the shape's own Y (a plate), or round: true when the blade is a flattened limb() or rope(), side being its
// width. width: metres. holes: eaten by snails. yellow: how far it has begun to die from the edges. mat: lace of sea mat on it. wet: gloss
export function kelp(o = {}) {
  const { width = 0.05, rib = 0.7, holes = 0.25, yellow = 0.35, mat = 0.2, wet: gloss = 0.7, seed = 20, round, c = [0.35, 0.295, 0.11], soft = 0.55 } = o, S = seed * 59, H = width / 2;
  const old = [0.58, 0.41, 0.14], dark = [c[0] * 0.48, c[1] * 0.52, c[2] * 0.55], pale = [0.54, 0.47, 0.2];
  let X = 0, Y = 0;
  const where = own => {
    const q = own();
    if (round) {
      X = sin(q[0]) * q[2];
      Y = q[1];
    } else {
      X = q[0];
      Y = q[1];
    }
  };
  const hole = (x, y, z) => {
    const d = spot(x * 34, y * 34, z * 34, S + 1), r = 0.1 + 0.2 * AT.id;
    return AT.id < holes * 0.6 ? d / (r * (1 + 0.3 * n3(x * 190, y * 190, z * 190, S + 2))) : 9;
  };
  // the blade is blistered in rows to either side of its rib
  const blister = () => sin((Y * 1.0 + abs(X) * 0.55) * 210 + 2.2 * n2(X * 40, Y * 16, S)) * smooth(0.004, 0.012, abs(X)) * smooth(H, H * 0.6, abs(X));
  return {
    c, rough: 0.3, metal: 0, soft, lay: 13, scl: 6, bare: { c: pale, rough: 0.4, metal: 0 },
    fine(x, y, z, own) {
      let h = 0.0007 * n3(x * 60, y * 25, z * 60, S + 3);
      where(own);
      if (rib) h += rib * (0.0016 * exp(-((X / 0.0024) ** 2)) - 0.0005 * exp(-(((abs(X) - 0.005) / 0.002) ** 2)));
      h += 0.0006 * blister();
      if (holes) h -= 0.0009 * smooth(1.05, 0.85, hole(x, y, z));
      return h;
    },
    look(t, x, y, z, own) {
      see(t);
      where(own);
      const p = t.p, a = n3(p[0] * 9, p[1] * 9, p[2] * 9, S + 10), b = f2(x * 45, y * 22, z * 45, S + 11), g = n3(x * 240, y * 90, z * 240, S + 12), e = abs(X) / H;
      set(t, c, dark, clamp(0.45 + a * 0.6 + b * 0.5), 0.5 - 0.28 * gloss + b * 0.1 + g * 0.05, 0);
      dim(t, 1 + g * 0.1);
      if (rib) lie(t, rib * 0.7 * exp(-((X / 0.0032) ** 2)), pale, 0.34, 0);
      lie(t, 0.16 * max(0, blister()), pale, 0.26, 0);
      if (yellow) lie(t, yellow * smooth(1.15 - yellow * 0.5, 1.5 - yellow * 0.3, e + a * 0.55 + b * 0.35 + 0.1) * 1.3, old, 0.46, 0);
      if (yellow) lie(t, yellow * smooth(0.25, 0.55, b - a * 0.4) * 0.6, [0.2, 0.125, 0.07], 0.5, 0);
      if (mat) {
        const m = smooth(0.62 - mat * 0.75, 0.72 - mat * 0.75, n3(x * 27, y * 27, z * 27, S + 14) + 0.25 * b);
        if (m > 0) lie(t, m * (0.55 + 0.45 * g), [0.63, 0.61, 0.53], 0.82, 0);
      }
      if (holes) {
        const d = hole(x, y, z);
        lie(t, smooth(1.75, 1.05, d) * 0.65, old, 0.5, 0);
        lie(t, smooth(1.02, 0.85, d), [0.03, 0.03, 0.025], 0.95, 0);
      }
    },
  };
}
// coral. kind 'branch' (staghorn: cups all over, pale growing tips), 'brain' (winding valleys), 'cup'. dead: grey and overgrown from below. c: living colour
const CORALS = { branch: [0.78, 0.64, 0.55], brain: [0.62, 0.52, 0.36], cup: [0.72, 0.5, 0.37] };
export function coral(o = {}) {
  const { kind = 'branch', c = CORALS[kind], dead = 0.35, tip = 0.8, size = kind === 'brain' ? 0.011 : kind === 'cup' ? 0.012 : 0.0062, seed = 22 } = o, S = seed * 61, f = 1 / size;
  const wind = (x, y, z) => sin((2.2 * o3(x * f * 0.42, y * f * 0.42, z * f * 0.42, S + 1) + 0.9 * o3(x * f * 0.17, y * f * 0.17, z * f * 0.17, S + 2)) * PI);
  let Q = 0;
  const cup = (x, y, z) => {
    const d = spot(x * f, y * f, z * f, S + 3), r = 0.34 + 0.14 * AT.id;
    Q = d / r;
    return exp(-(((Q - 0.85) / 0.3) ** 2)) - 0.9 * smooth(0.65, 0.2, Q);
  };
  return {
    c, rough: 0.8, metal: 0, soft: 0.25, lay: 9, scl: kind === 'brain' ? 12 : 15, bare: { c: [0.9, 0.87, 0.8], rough: 0.8, metal: 0 },
    fine: (x, y, z) => (kind === 'brain' ? size * 0.16 * wind(x, y, z) : size * 0.13 * cup(x, y, z)) + 0.0006 * n3(x * 55, y * 55, z * 55, S + 4),
    look(t, x, y, z) {
      see(t);
      const p = t.p, a = n3(p[0] * 8, p[1] * 8, p[2] * 8, S + 10), b = f2(x * 50, y * 50, z * 50, S + 11), g = grit(x, y, z, S + 12), d = shelter(t), al = kind === 'branch' && t.who && t.who.along ? t.who.along(p[0], p[1], p[2]) : 0;
      set(t, c, [c[0] * 0.62, c[1] * 0.5, c[2] * 0.46], clamp(0.3 + b * 0.5 + d * 0.7), 0.8 + g * 0.08, 0);
      const h = kind === 'brain' ? wind(x, y, z) : cup(x, y, z);
      if (kind === 'brain') {
        lie(t, smooth(0.1, -0.8, h) * 0.8, [c[0] * 0.42, c[1] * 0.46, c[2] * 0.4], 0.72, 0);
        lie(t, smooth(0.3, 0.95, h) * 0.45, [0.84, 0.79, 0.66], 0.85, 0);
      } else {
        lie(t, smooth(0.62, 0.2, Q) * 0.75 * seen(size), [c[0] * 0.38, c[1] * 0.28, c[2] * 0.27], 0.7, 0);
        lie(t, smooth(0.2, 0.9, h) * 0.4, [0.92, 0.88, 0.8], 0.82, 0);
      }
      if (al > 0) lie(t, tip * smooth(0.62, 0.98, al + b * 0.1), [0.93, 0.91, 0.86], 0.76, 0);
      dim(t, 1 + g * 0.09 + a * 0.08);
      if (dead) lie(t, smooth(0.95 - dead * 1.1, 1.3 - dead * 0.9, 0.5 + a * 0.55 + b * 0.5 - al * 0.9 + d * 0.5) * 0.85, mix3([0.42, 0.41, 0.3], [0.25, 0.27, 0.17], clamp(0.5 + g)), 0.9, 0);
    },
  };
}
// a barnacle modelled as a cone standing on its end (limb, lathe, bar, drum): six plates and the ribs in them. Its mouth is dark by itself where little light gets in
export function barnacle(o = {}) {
  const { c = [0.72, 0.68, 0.6], ribs = 3, seed = 23, size = 0.012 } = o, S = seed * 67;
  let R = 0, G = 0;
  const rib = own => {
    const q = own(), a = (q[0] / TAU) * 6 + 0.12 * sin(q[1] * 600), f = a - floor(a);
    G = min(f, 1 - f);
    R = 0.5 + 0.5 * cos(f * ribs * TAU);
    return R * 0.35 * size * 0.12 - smooth(0.08, 0, G) * size * 0.06;
  };
  return {
    c, rough: 0.84, metal: 0, lay: 2, scl: 15.9, bare: { c: [0.88, 0.85, 0.79], rough: 0.8, metal: 0 },
    fine: (x, y, z, own) => rib(own) + 0.0004 * grit(x, y, z, S),
    look(t, x, y, z, own) {
      see(t);
      rib(own);
      const b = f2(x * 90, y * 90, z * 90, S + 1), g = grit(x, y, z, S + 2), d = 1 - (t.ao === undefined ? 1 : t.ao);
      set(t, c, [0.5, 0.44, 0.43], clamp(0.35 + b * 0.6 + (1 - R) * 0.35), 0.84, 0);
      dim(t, 1 + g * 0.12);
      lie(t, smooth(0.09, 0, G) * 0.55, [0.27, 0.25, 0.2], 0.9, 0);
      lie(t, smooth(0.35, 0.8, d + b * 0.2) * 0.85, [0.16, 0.16, 0.12], 0.85, 0);
    },
  };
}

// ───── cloth, as a plain surface. Folds are the sculptor's business, or drape.mjs's
// what all cloth has in common: a tone that drifts, threads that differ, wear that bleaches, damp that climbs, salt, dirt in the folds, moth
function weave(d, o) {
  const { c = d.c, worn = 0.4, dirt = 0.45, salt = 0.2, moth = 0, damp = 0, seed = 30, slub = d.slub, scl = d.scl, lay = d.lay } = o, S = seed * 71;
  const dark = [c[0] * 0.55, c[1] * 0.53, c[2] * 0.54], pale = o.pale || [lerp(c[0], 0.72, 0.38), lerp(c[1], 0.68, 0.38), lerp(c[2], 0.6, 0.38)];
  const eaten = (x, y, z) => {
    const q = spot(x * 26, y * 26, z * 26, S + 1), r = 0.05 + 0.16 * AT.id;
    return AT.id < moth * 0.5 ? q / (r * (1 + 0.35 * n3(x * 210, y * 210, z * 210, S + 2))) : 9;
  };
  return {
    c, rough: d.rough, metal: 0, soft: d.soft === undefined ? 0.15 : d.soft, lay, scl, bare: { c: pale, rough: 0.92, metal: 0 },
    fine(x, y, z) {
      let h = d.rumple * n3(x * 38, y * 30, z * 38, S + 3);
      if (d.pill) h += 0.0005 * d.pill * max(0, 1 - spot(x * 120, y * 120, z * 120, S + 4) * 2.6) * (AT.id < 0.5 ? 1 : 0);
      if (moth) h -= 0.0009 * smooth(1.1, 0.8, eaten(x, y, z));
      return h;
    },
    look(t, x, y, z) {
      see(t);
      const p = t.p, a = f2(p[0] * 7, p[1] * 7, p[2] * 7, S + 10), b = f2(x * 34, y * 34, z * 34, S + 11), g = grit(x, y, z, S + 12), s = shelter(t);
      set(t, c, dark, clamp(0.35 + a * 0.6 + b * 0.35 + s * 0.45), d.rough + b * 0.06 + g * 0.04, 0);
      // fat threads and thin ones, both ways
      if (slub) dim(t, 1 + slub * (0.16 * n3(x * 34, y * 420, z * 34, S + 13) + 0.12 * n3(x * 420, y * 24, z * 420, S + 14)));
      dim(t, 1 + g * d.grain);
      if (worn) lie(t, worn * smooth(0.3, 0.95, max(t.form, 0) * 0.9 + E * 0.4 + b * 0.55 + a * 0.35 + 0.12) * 0.75, pale, d.rough + 0.03, 0);
      if (o.mark) o.mark(t, x, y, z);
      if (salt) {
        const q = o3(p[0] * 7, p[1] * 7, p[2] * 7, S + 15) * 0.8 + b * 0.35, l = smooth(0.03, 0, abs(q - 0.16)) + 0.5 * smooth(0.018, 0, abs(q - 0.25));
        lie(t, salt * (l + 0.3 * smooth(0.18, 0.5, q)) * (0.75 + g * 0.6), [0.72, 0.7, 0.63], 0.95, 0);
      }
      if (dirt) grimed(t, dirt, [0.13, 0.115, 0.085], x, y, z, S, 0.95);
      if (damp) {
        const m = damp * smooth(0.1, 0.5, s + a * 0.5 + 0.25 * damp);
        dim(t, 1 - 0.45 * m);
        t.rough -= 0.4 * m;
      }
      if (moth) {
        const q = eaten(x, y, z);
        lie(t, smooth(1.7, 1.05, q) * 0.5, pale, 0.95, 0);
        lie(t, smooth(1.02, 0.85, q), [0.03, 0.028, 0.026], 1, 0);
      }
    },
  };
}
export const wool = (o = {}) => weave({ c: [0.24, 0.245, 0.27], rough: 0.92, lay: o.knit ? 26 : 5, scl: o.knit ? 5 : 14.5, rumple: 0.0007, pill: o.knit ? 0 : 0.8, grain: 0.13, slub: 0.5 }, o);
export const felt = (o = {}) => weave({ c: [0.33, 0.29, 0.24], rough: 0.95, lay: 24, scl: 15.9, rumple: 0.0009, pill: 1.4, grain: 0.17, slub: 0 }, o);
export const linen = (o = {}) => weave({ c: [0.6, 0.55, 0.45], rough: 0.86, lay: 5, scl: 15.9, rumple: 0.0006, pill: 0, grain: 0.07, slub: 1, soft: 0.25 }, o);
// canvas from a wreck: seams every `cloths` metres down it, mildew in the damp places
export function sailcloth(o = {}) {
  const { mildew = 0.4, seed = 33 } = o, S = seed * 73;
  return weave({ c: [0.56, 0.52, 0.42], rough: 0.88, lay: 5, scl: 11.5, rumple: 0.0009, pill: 0, grain: 0.07, slub: 0.8 }, { salt: 0.4, ...o, seed, mark(t, x, y, z) {
    if (!mildew) return;
    const d = spot(x * 95, y * 95, z * 95, S), k = smooth(0.35 - mildew * 0.5, 0.75 - mildew * 0.5, n3(x * 15, y * 15, z * 15, S + 1) + shelter(t) * 0.5);
    lie(t, k * smooth(0.42, 0.16, d / (0.5 + AT.id)) * 0.7, [0.15, 0.15, 0.125], 0.92, 0);
    lie(t, k * 0.28, [0.3, 0.31, 0.22], 0.9, 0);
    if (o.mark) o.mark(t, x, y, z);
  } });
}

// velvet. crushed: how it has been sat on. bald: worn down to its ground on ridges and in patches
export function velvet(o = {}) {
  const { c = [0.34, 0.085, 0.1], crushed = 0.6, bald = 0.4, dirt = 0.4, seed = 34 } = o, S = seed * 173, ground = [lerp(c[0], 0.42, 0.55), lerp(c[1], 0.34, 0.55), lerp(c[2], 0.26, 0.55)];
  return {
    c, rough: 0.82, metal: 0, soft: 0.2, lay: 25, scl: 5, bare: { c: ground, rough: 0.92, metal: 0 },
    fine: (x, y, z) => 0.0007 * n3(x * 40, y * 26, z * 40, S) + crushed * 0.0005 * o3(x * 90, y * 40, z * 90, S + 1),
    look(t, x, y, z) {
      see(t);
      feel(t);
      const p = t.p, a = f2(p[0] * 8, p[1] * 8, p[2] * 8, S + 10), b = o3(x * 32, y * 15, z * 32, S + 11), g = grit(x, y, z, S + 12);
      // the pile lies this way or that: light or dark, without a border
      set(t, c, [c[0] * 0.5, c[1] * 0.45, c[2] * 0.48], clamp(0.4 + a * 0.6 - b * crushed * 0.6), 0.8 + g * 0.05, 0);
      dim(t, 1 + g * 0.08 + crushed * 0.3 * smooth(0.12, 0.5, abs(b)));
      if (bald) lie(t, smooth(0.75 - bald * 0.4, 1.15 - bald * 0.35, E * 0.5 + F * 0.6 + max(t.form, 0) * 0.5 + a * 0.5 + b * 0.3 + g * 0.1 + bald * 0.3) * 0.85, mix3(ground, [ground[0] * 0.7, ground[1] * 0.7, ground[2] * 0.7], clamp(0.5 + n3(x * 60, y * 420, z * 60, S + 13))), 0.93, 0);
      if (dirt) grimed(t, dirt, [0.09, 0.075, 0.06], x, y, z, S, 0.95);
    },
  };
}
// brocade: a pattern in gold or silver thread on silk. frayed: threads that have gone, tarnish: how brown the gold is
export function brocade(o = {}) {
  const { c = [0.2, 0.07, 0.085], thread = [0.74, 0.58, 0.32], pattern = damask(), frayed = 0.35, tarnish = 0.45, seed = 35 } = o, S = seed * 179, on = place(o.on, pattern.size, pattern.tall);
  let Y = 0;
  const gold = (x, y, z, own) => {
    on(x, y, z, own);
    Y = U + W;
    return pattern(U, W);
  };
  return {
    c: mix3(c, thread, 0.3), rough: 0.6, metal: 0.2, soft: 0.15, lay: 5, scl: 15, bare: { c: [lerp(c[0], 0.5, 0.4), lerp(c[1], 0.44, 0.4), lerp(c[2], 0.36, 0.4)], rough: 0.9, metal: 0 },
    fine: (x, y, z, own) => {
      const m = gold(x, y, z, own);
      return 0.0006 * m + 0.00018 * m * sin(Y * 2400) * seen(0.0022) + 0.0006 * n3(x * 34, y * 26, z * 34, S);
    },
    look(t, x, y, z, own) {
      see(t);
      const p = t.p, m = gold(x, y, z, own), a = f2(p[0] * 9, p[1] * 9, p[2] * 9, S + 10), b = f2(x * 45, y * 45, z * 45, S + 11), g = grit(x, y, z, S + 12), gone = smooth(0.5 - frayed * 0.55, 0.62 - frayed * 0.5, 0.6 * o3(x * 26, y * 26, z * 26, S + 13) + 0.35 * n3(x * 60, y * 330, z * 60, S + 14) + 0.3 * max(t.form, 0));
      set(t, c, [c[0] * 0.55, c[1] * 0.5, c[2] * 0.55], clamp(0.35 + a * 0.6 + b * 0.3), 0.56 + g * 0.06, 0);
      lie(t, m * (1 - gone * 0.8), mix3(thread, [thread[0] * 0.5, thread[1] * 0.42, thread[2] * 0.4], clamp(tarnish * (0.5 + a + b) + g * 0.15)), 0.36 + tarnish * 0.12 + g * 0.08, 0.85);
      lie(t, gone * (0.3 + 0.35 * m), this.bare.c, 0.9, 0);
      grimed(t, 0.4, [0.09, 0.075, 0.06], x, y, z, S, 0.95);
    },
  };
}
// canvas proofed with oil and lamp black, for sou'westers and coats: cracked where it folds, down to the canvas on its edges
export function oilskin(o = {}) {
  const { c = [0.46, 0.335, 0.14], cracks = 0.45, wear: rub = 0.5, salt = 0.3, seed = 36 } = o, S = seed * 181, canvas = [0.62, 0.56, 0.43];
  const crease = (x, y, z) => smooth(0.045, 0, abs(o3(x * 36, y * 36, z * 36, S) + 0.3 * o3(x * 95, y * 95, z * 95, S + 1))) * smooth(0.5 - cracks, 0.8 - cracks, o3(x * 14, y * 14, z * 14, S + 2) + 0.4);
  return {
    c, rough: 0.34, metal: 0, soft: 0.1, lay: 31, scl: 5, bare: { c: canvas, rough: 0.88, metal: 0 },
    fine: (x, y, z) => 0.0009 * o3(x * 45, y * 45, z * 45, S + 3) - 0.0006 * crease(x, y, z),
    look(t, x, y, z) {
      see(t);
      const p = t.p, a = n3(p[0] * 8, p[1] * 8, p[2] * 8, S + 10), b = f2(x * 38, y * 38, z * 38, S + 11), g = grit(x, y, z, S + 12);
      set(t, c, [c[0] * 0.5, c[1] * 0.46, c[2] * 0.45], clamp(0.35 + a * 0.55 + b * 0.5 + shelter(t) * 0.5), 0.3 + b * 0.12 + g * 0.05, 0);
      dim(t, 1 + g * 0.06);
      lie(t, crease(x, y, z) * 0.7, mix3(canvas, [0.2, 0.15, 0.09], clamp(0.5 + g)), 0.85, 0);
      if (rub) rubbed(t, rub, this.bare, x, y, z, S);
      if (salt) lie(t, salt * smooth(0.1, 0.5, shelter(t) * 0.6 + b * 0.6 + g * 0.2) * 0.6, [0.74, 0.72, 0.65], 0.92, 0);
      grimed(t, 0.45, [0.11, 0.085, 0.055], x, y, z, S);
    },
  };
}
// the hide of a seal with its short hair on, lying down along Y: spots, wet locks, bald where it rubs
export function sealskin(o = {}) {
  const { c = [0.42, 0.39, 0.34], spots = 0.6, wet: damp = 0.5, bald = 0.35, seed = 37 } = o, S = seed * 191, dark = [0.15, 0.14, 0.13];
  return {
    c, rough: 0.6, metal: 0, soft: 0.15, lay: 25, scl: 9, bare: { c: [0.3, 0.215, 0.16], rough: 0.5, metal: 0 },
    fine: (x, y, z) => 0.0005 * n3(x * 260, y * 38, z * 260, S) + 0.0008 * n3(x * 60, y * 20, z * 60, S + 1),
    look(t, x, y, z) {
      see(t);
      const p = t.p, a = n3(p[0] * 7, p[1] * 7, p[2] * 7, S + 10), h = n3(x * GR, y * GR * 0.16, z * GR, S + 12), l = n3(x * 70, y * 14, z * 70, S + 13), d = spot(x * 30 + 0.3 * n3(x * 55, y * 55, z * 55, S + 2), y * 24, z * 30, S + 3) + 0.07 * h, r = 0.2 + 0.28 * ((AT.id * 7.7) % 1), k = AT.id < spots ? smooth(r, r - 0.12, d) * (AT.id < spots * 0.4 ? smooth(r * 0.25, r * 0.6, d) : 1) * 0.9 : 0;
      set(t, c, dark, clamp(0.12 + a * 0.35 + k), 0.56 + h * 0.08, 0);
      dim(t, 1 + h * 0.2);
      // wet hair hangs together in locks, dark between them and shining on them
      dim(t, 1 - damp * 0.45 * smooth(-0.1, -0.5, l));
      t.rough -= damp * 0.32 * smooth(-0.1, 0.4, l);
      if (bald) rubbed(t, bald, this.bare, x, y, z, S);
      grimed(t, 0.4, [0.09, 0.08, 0.065], x, y, z, S);
    },
  };
}
// fishing net: the layer cuts the holes, so give it to thin sheets. Knots 7 cm apart at scl 2
export const net = (o = {}) => ({ ...hemp({ r: 0.003, fray: 0.4, ...o }), fine: undefined, lay: 22, scl: o.scl || 3, look(t, x, y, z) {
  see(t);
  const c = o.c || [0.5, 0.42, 0.3], p = t.p, a = n3(p[0] * 9, p[1] * 9, p[2] * 9, 3), g = grit(x, y, z, 5);
  set(t, c, [c[0] * 0.45, c[1] * 0.42, c[2] * 0.4], clamp(0.4 + a * 0.6 + g * 0.3), 0.88, 0);
  lie(t, 0.7 * smooth(0.2, 0.6, a + g * 0.3), [0.17, 0.2, 0.1], 0.6, 0);
} });
// a padded coat to wear under plate: linen, quilted. on, size, puff, kind as in quilting()
export const gambeson = (o = {}) => quilting(linen({ c: [0.52, 0.45, 0.34], dirt: 0.65, worn: 0.6, salt: 0.35, seed: 38, ...o.cloth }), { size: 0.042, puff: 0.005, kind: 'rows', thread: [0.62, 0.55, 0.42], ...o });
// strips of linen wound round a limb of about r metres. width: of the strip. seep: what has come through. blood: its colour
export function bandage(o = {}) {
  const { r = 0.045, width = 0.034, seep = 0.4, dirt = 0.5, seed = 39, c = [0.66, 0.6, 0.48], blood = [0.27, 0.09, 0.055] } = o, S = seed * 193;
  let V0 = 0, I = 0;
  const wrap = own => {
    // each turn climbs by two thirds of its width and lies over the last; no two at quite the same slant
    const q = own(), step = width * 0.62, v = q[1] / step + q[0] / TAU + 0.35 * sin(q[0] + 2 * sin(q[1] * 31)) + 0.12 * sin(q[0] * 3 + q[1] * 70);
    I = floor(v);
    V0 = v - I;
  };
  return {
    c, rough: 0.9, metal: 0, soft: 0.25, lay: 5, scl: 13, bare: { c: [0.78, 0.73, 0.62], rough: 0.92, metal: 0 },
    fine(x, y, z, own) {
      wrap(own);
      return 0.0013 * smooth(0, 0.07, V0) * (1 - V0 * 0.75) + 0.0004 * n3(x * 60, y * 200, z * 60, S);
    },
    look(t, x, y, z, own) {
      see(t);
      wrap(own);
      const p = t.p, a = f2(p[0] * 11, p[1] * 11, p[2] * 11, S + 10), g = grit(x, y, z, S + 12), h = last((Math.imul(I, HA) + Math.imul(S, HB)) | 0), q = 0.6 * o3(p[0] * 13, p[1] * 13, p[2] * 13, S + 13) + 0.3 * n3(x * 60, y * 60, z * 60, S + 14) + seep * 0.8 - 0.5;
      set(t, c, [c[0] * 0.66, c[1] * 0.6, c[2] * 0.52], clamp(0.3 + a * 0.55 + (h - 0.5) * 0.5), 0.9, 0);
      dim(t, (1 + g * 0.1) * lerp(0.52, 1, smooth(0, 0.16, V0)) * (1 + 0.1 * n3(x * 30, y * 420, z * 30, S + 15)));
      // blood goes brown, with a yellow border where the water of it went on
      lie(t, smooth(-0.1, 0.02, q) * 0.45, [0.58, 0.46, 0.25], 0.85, 0);
      lie(t, smooth(0, 0.14, q + g * 0.03) * 0.85, mix3(blood, [blood[0] * 0.5, blood[1] * 0.45, blood[2] * 0.5], smooth(0.1, 0.4, q)), 0.6, 0);
      grimed(t, dirt, [0.15, 0.125, 0.09], x, y, z, S, 0.95);
    },
  };
}

// ───── shells and soft things
// a shell that grew from its beak outward: rings about the point `beak` (the shape's own coordinates). kind mussel, oyster, scallop (ribs: how many)
const SHELLS = {
  mussel: { c: [0.13, 0.135, 0.19], old: [0.07, 0.06, 0.07], ring: [0.27, 0.22, 0.27], pale: [0.66, 0.66, 0.7], rough: 0.26, step: 0.0032, frill: 0.0002, wob: 0.05 },
  oyster: { c: [0.5, 0.47, 0.42], old: [0.25, 0.235, 0.21], ring: [0.36, 0.29, 0.33], pale: [0.76, 0.74, 0.69], rough: 0.85, step: 0.0085, frill: 0.0018, wob: 0.6 },
  scallop: { c: [0.66, 0.43, 0.34], old: [0.42, 0.22, 0.2], ring: [0.85, 0.74, 0.64], pale: [0.9, 0.85, 0.77], rough: 0.55, step: 0.007, frill: 0.0004, wob: 0.03 },
};
export function shellfish(o = {}) {
  const k = SHELLS[o.kind || 'mussel'], { beak = [0, -0.03, 0], c = k.c, worn = 0.4, ribs = o.kind === 'scallop' ? 18 : 0, seed = 81 } = o, S = seed * 197;
  let R = 0, A = 0, T = 0, I = 0;
  const grow = (x, y, z, own) => {
    const q = own(), a = q[0] - beak[0], b = q[1] - beak[1], e = q[2] - beak[2];
    R = sqrt(a * a + b * b + e * e);
    A = atan2(a, b);
    const v = R / k.step + k.wob * (n3(x * 60, y * 60, z * 60, S) * 1.6 + 0.8 * n3(x * 170, y * 170, z * 170, S + 1));
    I = floor(v);
    T = v - I;
  };
  return {
    c, rough: k.rough, metal: 0, soft: 0.1, lay: 27, scl: 9, bare: { c: k.pale, rough: 0.4, metal: 0 },
    fine(x, y, z, own) {
      grow(x, y, z, own);
      return k.frill * (T - 0.35 * smooth(0.85, 1, T)) + (ribs ? 0.0011 * cos(A * ribs * 1.6) * smooth(0.004, 0.02, R) : 0) + (o.kind === 'oyster' ? 0.0014 * n3(x * 48, y * 48, z * 48, S + 2) : 0);
    },
    look(t, x, y, z, own) {
      see(t);
      grow(x, y, z, own);
      const h = last((Math.imul(I, HA) + Math.imul(S, HB)) | 0), b = f2(x * 55, y * 55, z * 55, S + 11), g = grit(x, y, z, S + 12);
      set(t, c, k.old, clamp(0.35 + b * 0.55 + (h - 0.5) * 0.7), k.rough + b * 0.1 + g * 0.05, 0);
      lie(t, smooth(0.62, 1, h) * 0.6 + (ribs ? 0.25 * max(0, cos(A * ribs * 1.6)) : 0), k.ring, k.rough + 0.05, 0);
      dim(t, lerp(0.72, 1.06, smooth(0, 0.3, T)) + g * 0.08);
      // the oldest part, about the beak, is worn through to mother of pearl
      lie(t, worn * smooth(0.022, 0.006, R + b * 0.01) * 0.9, k.pale, 0.35, 0);
      rubbed(t, worn, this.bare, x, y, z, S);
      grimed(t, 0.45, [0.12, 0.12, 0.085], x, y, z, S);
    },
  };
}
export const mussel = (o = {}) => shellfish({ kind: 'mussel', ...o });
export const oyster = (o = {}) => shellfish({ kind: 'oyster', beak: [0, -0.05, 0], ...o });
// a limpet, or any low cone standing on its end (limb, lathe, bar): ribs from the top down, rings round it
export function limpet(o = {}) {
  const { ribs = 22, seed = 82, c = [0.56, 0.52, 0.43] } = o, S = seed * 199;
  return {
    c, rough: 0.8, metal: 0, lay: 2, scl: 14, bare: { c: [0.8, 0.77, 0.69], rough: 0.7, metal: 0 },
    fine: (x, y, z, own) => {
      const q = own();
      return 0.0005 * cos(q[0] * ribs + 0.6 * sin(q[1] * 400)) + 0.0003 * sin(q[1] * 2400 + 2 * sin(q[0] * 3));
    },
    look(t, x, y, z, own) {
      see(t);
      const q = own(), b = f2(x * 90, y * 90, z * 90, S + 1), g = grit(x, y, z, S + 2), r = 0.5 + 0.5 * cos(q[0] * ribs + 0.6 * sin(q[1] * 400));
      set(t, c, [0.27, 0.25, 0.2], clamp(0.65 - r * 0.5 + b * 0.6), 0.8 + g * 0.06, 0);
      lie(t, smooth(0.2, 0.5, n2(q[1] * 420, 1, S) + b * 0.2) * 0.3, [0.35, 0.3, 0.28], 0.8, 0);
      rubbed(t, 0.6, this.bare, x, y, z, S);
      grimed(t, 0.6, [0.13, 0.135, 0.09], x, y, z, S);
    },
  };
}
// the inside of a shell. Its rainbow is the layer's
export function nacre(o = {}) {
  const { stained = 0.35, seed = 83, c = [0.8, 0.79, 0.78] } = o, S = seed * 211;
  return {
    c, rough: 0.2, metal: 0, soft: 0.3, lay: 11, scl: 4, bare: { c: [0.9, 0.9, 0.9], rough: 0.14, metal: 0 },
    fine: (x, y, z) => 0.0008 * n3(x * 34, y * 34, z * 34, S) + 0.0003 * o3(x * 110, y * 110, z * 110, S + 1),
    look(t, x, y, z) {
      see(t);
      feel(t);
      const b = f2(x * 40, y * 40, z * 40, S + 11), g = grit(x, y, z, S + 12);
      set(t, c, [0.66, 0.62, 0.64], clamp(0.35 + b * 0.6), 0.18 + max(0, b) * 0.15, 0);
      lie(t, stained * smooth(0.2, 0.9, shelter(t) * 0.8 + F * 0.5 + b * 0.5 + g * 0.1), [0.48, 0.37, 0.24], 0.5, 0);
      lie(t, E * 0.6, [0.36, 0.31, 0.27], 0.7, 0);
    },
  };
}
// a sponge: craters all over, each with its lip
export function sponge(o = {}) {
  const { c = [0.66, 0.53, 0.33], size = 0.013, silt: mud = 0.3, seed = 84 } = o, S = seed * 223, f = 1 / size;
  let Q = 9;
  const hole = (x, y, z) => {
    const w = 0.25 * n3(x * f * 0.8, y * f * 0.8, z * f * 0.8, S + 1), d = spot(x * f + w, y * f + w, z * f - w, S);
    Q = AT.id < 0.75 ? d / (0.2 + 0.18 * AT.id) : 9;
    return exp(-(((Q - 1.15) / 0.35) ** 2)) - 1.6 * smooth(1, 0.55, Q);
  };
  return {
    c, rough: 0.92, metal: 0, soft: 0.45, lay: 0, scl: 11, bare: { c: [0.8, 0.68, 0.45], rough: 0.9, metal: 0 },
    fine: (x, y, z) => size * 0.13 * hole(x, y, z) + 0.0012 * n3(x * 55, y * 55, z * 55, S + 2),
    look(t, x, y, z) {
      see(t);
      const h = hole(x, y, z), b = f2(x * 45, y * 45, z * 45, S + 11), g = grit(x, y, z, S + 12);
      set(t, c, [c[0] * 0.66, c[1] * 0.58, c[2] * 0.5], clamp(0.4 + b * 0.6 - max(0, h) * 0.4), 0.92, 0);
      dim(t, 1 + g * 0.16);
      lie(t, smooth(1, 0.7, Q) * 0.88, [c[0] * 0.2, c[1] * 0.15, c[2] * 0.13], 0.95, 0);
      if (mud) lie(t, mud * smooth(0.1, 0.8, t.n[1] * 0.5 + shelter(t) * 0.5 + b * 0.4 + 0.1), [0.34, 0.31, 0.24], 0.95, 0);
    },
  };
}
// the chalk tube of a worm, for a thin rope(): it grew collar by collar
export function tubeworm(o = {}) {
  const { step = 0.0042, c = [0.78, 0.74, 0.66], seed = 85 } = o, S = seed * 227;
  const collar = own => {
    const v = own()[1] / step + 0.5 * n2(own()[1] * 90, 1, S);
    return v - floor(v);
  };
  return {
    c, rough: 0.84, metal: 0, lay: 2, scl: 15, bare: { c: [0.88, 0.85, 0.78], rough: 0.8, metal: 0 },
    fine: (x, y, z, own) => 0.0007 * collar(own) ** 2 + 0.0003 * n3(x * 260, y * 260, z * 260, S + 1),
    look(t, x, y, z, own) {
      see(t);
      const v = collar(own), b = f2(x * 60, y * 60, z * 60, S + 11), g = grit(x, y, z, S + 12);
      set(t, c, [0.5, 0.46, 0.38], clamp(0.35 + b * 0.7 - v * 0.2), 0.84, 0);
      dim(t, lerp(0.7, 1.05, smooth(0, 0.35, v)) + g * 0.08);
      grimed(t, 0.6, [0.17, 0.17, 0.115], x, y, z, S);
    },
  };
}
// salt itself, grown into a crust of cubes
export function salt(o = {}) {
  const { size = 0.0065, dirty = 0.3, seed = 86, c = [0.84, 0.83, 0.79] } = o, S = seed * 229, f = 1 / size;
  return {
    c, rough: 0.7, metal: 0, soft: 0.5, lay: 34, scl: 9, bare: { c: [0.94, 0.94, 0.92], rough: 0.35, metal: 0 },
    fine(x, y, z) {
      const d = spot(x * f, y * f, z * f, S), i = AT.id, a = max(abs(AT.x + AT.y * 0.4), abs(AT.y - AT.z * 0.4), abs(AT.z + AT.x * 0.4));
      return size * (0.3 * (0.4 + 0.6 * i) * smooth(0.55, 0.42, a) + 0.05 * d) + 0.0011 * n3(x * 45, y * 45, z * 45, S + 1);
    },
    look(t, x, y, z) {
      see(t);
      spot(x * f, y * f, z * f, S);
      const i = AT.id, b = f2(x * 40, y * 40, z * 40, S + 11), g = grit(x, y, z, S + 12);
      set(t, c, [0.66, 0.64, 0.58], clamp(0.3 + b * 0.5 + (i - 0.5) * 0.4), i > 0.7 ? 0.24 : 0.8, 0);
      lie(t, dirty * smooth(-0.1, 0.6, b + shelter(t) * 0.7), [0.42, 0.36, 0.27], 0.9, 0);
      dim(t, 1 + g * 0.05);
    },
  };
}
// mud and silt as a thing of its own. dry: 0 wet and shining … 1 cracked into plates
export function mud(o = {}) {
  const { dry = 0.3, c = [0.33, 0.295, 0.23], seed = 87 } = o, S = seed * 233;
  let P = 0;
  const plates = (x, y, z) => {
    if (dry < 0.4) return (P = 0);
    const w = 0.35 * n3(x * 60, y * 60, z * 60, S + 4);
    spot(x * 27 + w, y * 27 - w, z * 27 + w, S + 3);
    P = AT.id;
    return smooth(0.13, 0.02, AT.gap) * smooth(0.35, 0.75, dry);
  };
  return {
    c, rough: lerp(0.25, 0.95, dry), metal: 0, lay: 1, scl: 4, bare: { c: [0.48, 0.44, 0.36], rough: 0.95, metal: 0 },
    fine(x, y, z) {
      const k = plates(x, y, z);
      // each plate curls up toward its own rim
      return 0.0011 * f2(x * 34, y * 34, z * 34, S) - 0.0022 * k + (dry > 0.4 ? 0.0009 * smooth(0.45, 0.13, AT.gap) : 0);
    },
    look(t, x, y, z) {
      see(t);
      const p = t.p, a = n3(p[0] * 7, p[1] * 7, p[2] * 7, S + 10), b = f2(x * 36, y * 36, z * 36, S + 11), g = grit(x, y, z, S + 12), k = clamp(dry + a * 0.4 + b * 0.3);
      set(t, [c[0] * 0.62, c[1] * 0.6, c[2] * 0.58], [min(c[0] * 1.35, 1), min(c[1] * 1.35, 1), min(c[2] * 1.38, 1)], k, lerp(0.2, 0.95, k), 0);
      dim(t, 1 + g * 0.13);
      const m = plates(x, y, z);
      dim(t, 1 + (P - 0.5) * 0.25);
      lie(t, m * 0.85, [0.08, 0.07, 0.057], 0.95, 0);
    },
  };
}

// ───── what the sea does to it all
// salt. line: a height, or several, where the water stood and dried (metres, on the creature). crust: how much sits in the shelter of its forms. band: how wide a line is
export function rime(paint, o = {}) {
  const { line = [], crust = 0.4, band = 0.02, amount = 0.8, seed = 41, c = [0.76, 0.75, 0.69] } = o, S = seed * 79, L = [line].flat();
  return over(paint, {
    look(t, x, y, z) {
      see(t);
      const p = t.p, g = grit(x, y, z, S), b = f2(x * 48, y * 48, z * 48, S + 1);
      let m = 0;
      for (const l of L) {
        const d = p[1] - l - 0.35 * band * n3(p[0] * 14, p[1] * 5, p[2] * 14, S + 2) - 0.2 * band * n3(p[0] * 50, 0, p[2] * 50, S + 3);
        // sharp above, where it dried last, fading below; and the fainter lines of the days after
        m = max(m, d > 0 ? smooth(band * 0.12, 0, d) : smooth(-band * 1.2, 0, d) * 0.75, 0.55 * smooth(band * 0.1, 0, abs(d + band * 1.5)), 0.35 * smooth(band * 0.08, 0, abs(d + band * 2.3)));
      }
      if (m > 0) m = lerp(m, smooth(0.3, 0.62, m + g * 0.3 + b * 0.22), 0.6);
      if (crust) m = max(m, crust * smooth(0.5, 0.85, shelter(t) + b * 0.45 + g * 0.2 + crust * 0.35 - 0.05));
      if (m > 0) lie(t, m * amount, c, 0.93, 0);
    },
  });
}
const RUNS = { rust: [[0.3, 0.13, 0.05], 0.84, [0.6, 0.31, 0.14]], green: [[0.34, 0.52, 0.42], 0.86, [0.55, 0.82, 0.68]], salt: [[0.76, 0.74, 0.68], 0.93], tar: [[0.06, 0.05, 0.045], 0.25], blood: [[0.2, 0.035, 0.03], 0.42], soot: [[0.07, 0.065, 0.06], 0.95], slime: [[0.26, 0.3, 0.14], 0.18], ink: [[0.05, 0.055, 0.09], 0.3], wet: [null, 0.12] };
// what runs down from somewhere: kind rust, green, salt, tar, blood, soot, slime, ink, wet, or your own c and rough. from: [x, y, z] or a list of such points on
// the creature, or a height it all starts from. long, wide: metres
export function stain(paint, o = {}) {
  const { kind = 'rust', long = 0.12, wide = 0.012, amount = 0.85, seed = 43 } = o, S = seed * 83, [c, rough, film] = o.c ? [o.c, o.rough === undefined ? 0.7 : o.rough] : RUNS[kind], P = Array.isArray(o.from) ? (Array.isArray(o.from[0]) ? o.from : [o.from]) : [], top = typeof o.from === 'number' ? o.from : null, thin = ['tar', 'blood', 'ink', 'slime', 'wet'].includes(kind);
  // what metal bleeds is a film: a collar where it comes out, and under it streaks of unequal length, combed by the water, thinner the further they go
  const wash = (t, p, q, dy, i, x, y, z) => {
    if (dy < -wide || dy > long) return 0;
    const front = abs(t.n[2]) > abs(t.n[0]), dx = front ? p[0] - q[0] : p[2] - q[2], off = front ? p[2] - q[2] : p[0] - q[0];
    if (abs(off) > 0.04 + dy * 0.6 || abs(dx) > wide * 1.8) return 0;
    let m = 0.8 * smooth(1.2, 0.2, Math.hypot(dx, dy) / (wide * 0.36) + 0.5 * o3(x * 140, y * 140, z * 140, S));
    if (dy <= 0) return m;
    // it leaves the source as one trickle and spreads
    const K = dy / long, open = smooth(-wide * 0.4, wide * 3.5, dy), sway = wide * 0.45 * n2(dy * 21, i * 7.3, S) * open;
    const veil = 0.42 * smooth(wide * (0.12 + 0.75 * open), 0, abs(dx - sway)) * (1 - K) ** 1.5 * (0.8 + 0.4 * n3(x * 60, y * 25, z * 60, S + 5));
    for (let j = 0; j < 6; j++) {
      const h = last((Math.imul(i, HA) + Math.imul(j, HB) + Math.imul(S, HS)) | 0), a = (h * 37.7) % 1, k = dy / (long * (0.2 + 0.8 * h));
      if (k >= 1) continue;
      const w = wide * (0.07 + 0.1 * a) * (1 + 0.6 * k), u = (j - 2.95 + a * 0.9) * wide * 0.24 * open + sway + wide * 0.08 * n2(dy * 70, j + i * 9, S + 1);
      m = max(m, smooth(max(w, PX * 1.1), 0, abs(dx - u)) * faint(w) * (1 - k) ** 0.8 * 0.95);
    }
    return 1 - (1 - m) * (1 - veil);
  };
  return over(paint, {
    look(t, x, y, z) {
      see(t);
      const p = t.p;
      let m = 0;
      if (top !== null && p[1] < top + 0.004) {
        // each thread as long as its luck: many short ones, a few that reach the end
        const zz = abs(t.n[2]) > abs(t.n[0]), u = (zz ? p[0] : p[2]) / wide + 0.25 * sin(p[1] * 70), i = floor(u), h = last((Math.imul(i, HA) + Math.imul(S, HB)) | 0), f = abs(u - i - 0.5) * 2, d = (top - p[1]) / long, l = 0.12 + 0.88 * h ** 2.2, w = lerp(1, 0.28, smooth(0, 0.2 + 0.3 * l, d));
        m = max(smooth(l, l * 0.55, d) * smooth(w, w * 0.45, f), smooth(0.16, 0, d + 0.05 * n2(u * 2.3, 1, S)) * 0.9) * smooth(-0.004, 0.002, top - p[1]);
      }
      for (let i = 0; i < P.length; i++) {
        const q = P[i], dy = q[1] - p[1];
        if (!thin) {
          m = max(m, wash(t, p, q, dy, i, x, y, z));
          continue;
        }
        if (dy < -wide * 2 || dy > long * 1.1) continue;
        const front = abs(t.n[2]) > abs(t.n[0]), dx = front ? p[0] - q[0] : p[2] - q[2], off = front ? p[2] - q[2] : p[0] - q[0];
        if (abs(off) > 0.05 + dy * 0.6 || abs(dx) > wide * 3.2) continue;
        // a splash with a ragged lip; out of it runs that start broad, thin as they go and end in a drop
        const e = Math.hypot(dx, dy * (dy < 0 ? 1.3 : 0.5)) / (wide * 0.55) + 0.6 * o3(x * 105, y * 70, z * 105, S + 4);
        m = max(m, smooth(1.05, 0.62, e));
        if (dy < 0) continue;
        for (let j = 0; j < 4; j++) {
          const h = last((Math.imul(i, HA) + Math.imul(j, HB) + Math.imul(S, HS)) | 0), a = (h * 37.7) % 1, l = long * (j ? 0.2 + 0.7 * h * h : 1), k = dy / l;
          if (k > 1) continue;
          const u = (j - 1.5 + (a - 0.5) * 0.7) * wide * 0.3 + wide * 0.2 * n2(dy * 28, j * 5 + i, S + 6), w = wide * ((j ? 0.1 : 0.14) * (1 + 1.9 * exp(-k * 8)) * (1 - 0.35 * k) + 0.09 * exp(-(((k - 0.95) / 0.04) ** 2)));
          m = max(m, smooth(max(w, PX * 1.1), w * 0.35, abs(dx - u)) * smooth(1, 0.985, k) * (0.7 + 0.3 * (1 - k)));
        }
      }
      m *= amount * (0.85 + 0.3 * n3(x * 130, y * 60, z * 130, S + 3));
      if (m <= 0) return;
      if (film) {
        // a film the metal still shows through, a crust only where it is thickest
        const k = min(1, m * 1.3), l = m * m * 0.75;
        for (let i = 0; i < 3; i++) t.c[i] *= 1 - k * (1 - film[i]);
        t.rough += (max(t.rough, rough) - t.rough) * k * 0.8;
        t.metal *= 1 - 0.7 * k;
        lie(t, l, c, rough, 0);
      } else if (c) lie(t, m, c, rough + (kind === 'tar' || kind === 'slime' ? 0 : 0.05), 0);
      else {
        dim(t, 1 - 0.4 * m * (1 - t.metal));
        t.rough += (rough - t.rough) * m;
      }
    },
  });
}
// below: a height under which it is soaked. up: how much stands on what faces the sky. all: a film everywhere
export function wet(paint, o = {}) {
  const { below, up = below === undefined ? 0.7 : 0, all = 0, soft = 0.06, seed = 47 } = o, S = seed * 89;
  return over(paint, {
    look(t, x, y, z) {
      see(t);
      const p = t.p, b = f2(x * 26, y * 26, z * 26, S);
      let m = all;
      if (below !== undefined && p[1] < below + soft * 3) {
        // the water climbs by tongues to a sharp edge, and above that it is only damp
        const h = p[1] - below - soft * (0.75 * o3(p[0] * 14, p[1] * 6, p[2] * 14, S + 1) + 0.4 * o3(p[0] * 47, p[1] * 17, p[2] * 47, S + 2));
        m = max(m, smooth(0.0045, -0.0045, h), 0.42 * smooth(soft * 1.5, 0, h));
      }
      if (up) m = max(m, up * smooth(0.25, 0.85, t.n[1] + b * 0.5));
      if (m <= 0) return;
      dim(t, 1 - 0.42 * m * (1 - t.metal));
      t.rough += (lerp(0.12, 0.2, 0.5 + b * 0.5) - t.rough) * m * 0.85;
    },
  });
}
// silt lies on whatever faces up and in every corner, like dust. up: how thick, below: a height under which it has been trodden or stood in, splashes above that
export function silt(paint, o = {}) {
  const { up = 0.7, below, corners = 0.5, splash = 0.12, c = [0.36, 0.325, 0.255], seed = 53 } = o, S = seed * 239;
  return over(paint, {
    look(t, x, y, z) {
      see(t);
      const p = t.p, b = f2(x * 34, y * 34, z * 34, S), g = grit(x, y, z, S + 1);
      let m = max(up * smooth(0.25, 0.75, t.n[1] + b * 0.4 + g * 0.16), corners * smooth(0.35, 0.7, shelter(t) + b * 0.3 + g * 0.14));
      if (below !== undefined) {
        const h = p[1] - below - 0.03 * n3(p[0] * 15, p[1] * 6, p[2] * 15, S + 2), d = spot(x * 85, y * 70, z * 85, S + 3);
        m = max(m, smooth(0.35, 0.65, smooth(0.035, -0.02, h) + g * 0.22 + b * 0.2) * (0.86 + b * 0.25), h < splash ? smooth(0.4, 0.26, d / (0.1 + 1.3 * AT.id * max(0, 1 - max(h, 0) / splash))) * 0.88 : 0);
      }
      if (m > 0) lie(t, min(m, 0.94), mix3(c, [c[0] * 0.7, c[1] * 0.69, c[2] * 0.66], clamp(0.5 + b)), 0.93 + g * 0.05, 0);
    },
  });
}
// slime: a film that shines, thick below edges, hanging in threads
export function slime(paint, o = {}) {
  const { amount = 0.6, c = [0.37, 0.375, 0.205], clear = 0.35, seed = 54 } = o, S = seed * 241, lies = (x, y, z) => 0.7 * o3(x * 22, y * 11, z * 22, S) + 0.35 * o3(x * 70, y * 30, z * 70, S + 2);
  return over(paint, {
    // it stands on the surface with a round lip, and is never flat
    fine(x, y, z) {
      const v = lies(x, y, z) * 0.7 + amount * 0.75 - 0.42;
      return v < -0.05 ? 0 : 0.0011 * smooth(-0.05, 0.3, v) + 0.0004 * smooth(0, 0.3, v) * n3(x * 85, y * 38, z * 85, S + 5);
    },
    look(t, x, y, z) {
      see(t);
      const b = lies(x, y, z), v = b * 0.7 + shelter(t) * 0.6 + runs(t, 0.02, 0.16, S + 1) * 0.3 + amount * 0.75 - 0.45, m = smooth(-0.08, 0.16, v);
      if (m <= 0) return;
      const thick = smooth(0, 0.6, v + b * 0.2);
      dim(t, 1 - 0.34 * m);
      lie(t, m * (1 - clear) * (0.22 + 0.85 * thick), mix3([c[0] * 0.5, c[1] * 0.55, c[2] * 0.45], c, thick), t.rough, t.metal * (1 - 0.7 * thick));
      t.rough += (0.08 + 0.07 * max(b, 0) - t.rough) * m * 0.95;
    },
  });
}
// what settles and grows on whatever lies still. amount; weed: green and brown film where water rests; barnacles: clusters of them; crust: pink and white stone
// skin; worms: chalk tubes. where: (x, y, z) → 0..1, in the coordinates the shape was written in, to keep it to a place; it thins out toward the edge of that
export function growth(paint, o = {}) {
  const { amount = 0.4, weed = 0.6, barnacles = 0.6, crust = 0.4, worms = 0.3, seed = 51, where, size = 0.011 } = o, S = seed * 97, f = 1 / size;
  // asked three times for the same point: remember the last
  let X, Y, Z, K = 0;
  const bed = (x, y, z) => {
    if (x === X && y === Y && z === Z) return K;
    X = x;
    Y = y;
    Z = z;
    return (K = 0.62 * n3(x * 9, y * 9, z * 9, S) + 0.38 * n3(x * 27, y * 27, z * 27, S + 1) + (where ? 1.1 * where(x, y, z) - 0.85 : amount * 0.9 - 0.5));
  };
  let q = 9, id = 0, rib = 0;
  const cone = (x, y, z) => {
    q = 9;
    const k = bed(x, y, z);
    if (k < -0.16 || !barnacles) return 0;
    const d = spot(x * f, y * f, z * f, S + 2);
    id = AT.id;
    const some = barnacles * smooth(-0.16, 0.3, k);
    if (id > some) return 0;
    const r = 0.26 + 0.26 * ((id * 17) % 1);
    q = d / r;
    if (q > 1.25) return 0;
    rib = 0.5 + 0.5 * cos(atan2(AT.y, AT.x + AT.z * 0.7) * (6 + floor(id * 40) % 4) + id * 40);
    return q < 0.42 ? 0.5 + 0.5 * smooth(0.3, 0.42, q) - 0.35 * smooth(0.36, 0.2, q) : max(0, 1 - ((q - 0.42) / 0.66) ** 1.3) * (0.86 + 0.14 * rib);
  };
  const tube = (x, y, z) => {
    if (!worms) return 0;
    const m = n3(x * 24, y * 24, z * 24, S + 5) + (worms - 1) * 0.7 + bed(x, y, z) * 0.5;
    return m < 0 ? 0 : smooth(0.13, 0.03, abs(o3(x * 85, y * 85, z * 85, S + 6))) * smooth(0, 0.12, m) * smooth(0.25, 0.1, abs(o3(x * 60, y * 60, z * 60, S + 7)));
  };
  return over(paint, {
    fine(x, y, z) {
      if (bed(x, y, z) < -0.35) return 0;
      const c = cone(x, y, z);
      return c > 0 ? size * 0.28 * c : 0.0012 * tube(x, y, z) + (crust ? 0.0006 * smooth(0.1, 0.3, bed(x, y, z)) * n3(x * 150, y * 150, z * 150, S + 3) : 0);
    },
    look(t, x, y, z) {
      see(t);
      const k = bed(x, y, z), g = grit(x, y, z, S + 8), b = f2(x * 60, y * 60, z * 60, S + 9), rest = clamp(t.n[1] * 0.5 + 0.35 + shelter(t) * 0.6), h = cone(x, y, z);
      if (weed) lie(t, weed * smooth(-0.1, 0.45, k + b * 0.35 + rest * 0.5 - 0.2), mix3([0.17, 0.2, 0.085], [0.27, 0.22, 0.12], clamp(0.5 + b + g * 0.4)), 0.55 + g * 0.15, 0);
      if (crust) lie(t, crust * smooth(0.18, 0.34, k + b * 0.3) * 0.9, mix3([0.56, 0.36, 0.38], [0.66, 0.6, 0.54], clamp(0.5 + b * 1.2)), 0.86, 0);
      const w = tube(x, y, z);
      if (w > 0) lie(t, w, [0.77, 0.74, 0.67], 0.8, 0);
      if (q < 1.25) {
        lie(t, smooth(1.25, 0.98, q), mix3([0.72, 0.69, 0.61], [0.5, 0.45, 0.45], clamp(0.35 + b * 0.7 + (1 - rib) * 0.4)), 0.85, 0);
        lie(t, smooth(0.44, 0.3, q), [0.13, 0.125, 0.105], 0.6, 0);
        lie(t, smooth(0.86, 1.05, q) * smooth(1.35, 1.1, q) * 0.6, [0.1, 0.1, 0.075], 0.9, 0);
        dim(t, 0.94 + g * 0.1);
      }
    },
  });
}

// ───── the same materials on a mesh made with sheet() (mesh.mjs) or drape.mjs, which have no shape to ask: at(u, v) → [x, y, z] says how the cloth lies when it is
// spread flat, in metres (x across, y down it). Gives the look(u, v, side) those want
export const onSheet = (paint, at, more = {}, where) => (u, v, side = 0) => {
  const [x, y, z = 0] = at(u, v), own = () => [x, y, z], t = { p: where ? where(u, v) : [x, y, z], n: [0, 0, side ? -1 : 1], ao: 1, edge: 0, form: 0, h: 0, c: paint.c.slice(), rough: paint.rough, metal: paint.metal || 0 };
  if (paint.fine) t.h = paint.fine(x, y, z, own);
  if (paint.look) paint.look(t, x, y, z, own);
  return { c: t.c.map(q => clamp(q)), rough: clamp(t.rough, 0.04, 1), metal: clamp(t.metal), soft: paint.soft, lay: paint.lay, scl: paint.scl, h: t.h, ...more };
};
