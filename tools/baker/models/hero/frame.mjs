// What every part of the Fathomer shares: his skeleton, how thick he may be, and the stuff his harness is made of. The parts are sculpted and baked
// apart; that they look like one man's gear, made by one smith and drowned on one day, is decided here.
import { V, clamp, lerp, smooth, noise, fbm, ridge } from '../../sdf.mjs';
import { kept } from '../../old.mjs';
import { steel, iron, brass, bronze, leather, mail, linen, gambeson, hemp, rime, wet } from '../../matter.mjs';

// [x, y, z, parent]: 1 hips, 2 waist, 3 chest, 4 neck, 5 head; left (+X) 6 collarbone, 7 upper arm, 8 forearm, 9 hand, 14 thigh, 15 shin, 16 foot, 17 toes;
// the same on the right 10 to 13 and 18 to 21; 22 the row of keepsakes at the right hip, 24 the loose end of the belt, 26 27 28 the long blades of kelp behind
export const B = kept('hero', 'heroBones');
// for mirror(): what moves a left piece, and what moves its twin
export const RIGHT = { 6: 10, 7: 11, 8: 12, 9: 13, 14: 18, 15: 19, 16: 20, 17: 21 };

// How thick he may be, in metres, everything he wears included. The cape, the lantern and his own arms go round a body of this size (tests/clearance.js).
// The cape's upper edge lies from [.255, 1.45] to [-.195, 1.45], 15 cm behind the spine; whatever stands out farther than BACK there comes through it.
const through = L => x => {
  if (x <= L[0][0]) return L[0][1];
  for (let i = 1; i < L.length; i++) if (x <= L[i][0]) return lerp(L[i - 1][1], L[i][1], smooth(L[i - 1][0], L[i][0], x));
  return L[L.length - 1][1];
};
export const WIDE = through([[0.75, 0.23], [0.9, 0.235], [1.0, 0.205], [1.05, 0.18], [1.1, 0.163], [1.15, 0.147], [1.2, 0.161], [1.25, 0.19], [1.32, 0.215], [1.4, 0.225]]); // half his width, the mantle and arms left out
export const FRONT = through([[0.8, 0.2], [0.95, 0.18], [1.05, 0.158], [1.1, 0.15], [1.15, 0.153], [1.2, 0.18], [1.3, 0.215], [1.35, 0.225], [1.42, 0.21], [1.5, 0.15], [1.55, 0.09]]);
export const BACK = through([[0.8, 0.175], [0.95, 0.185], [1.05, 0.155], [1.1, 0.14], [1.15, 0.115], [1.2, 0.145], [1.3, 0.18], [1.4, 0.185], [1.5, 0.14], [1.56, 0.1]]);

// ───── his harness
export { hard } from '../../armour.mjs';
// the sea reached his knees and dried there; his boots never dry
export const sea = (p, seed = 1) => wet(rime(p, { line: 0.44, crust: 0.3, band: 0.012, amount: 0.5, seed }), { below: 0.09, up: 0.25 });
// The two sides of a mirrored plate would age alike, and nothing does. The sword arm's side (the figure's right) is rubbed brighter and scored where the
// guard rides; the lantern's side keeps more rust, and a bloom of green from the brass above it. Asked where the point really is (t.p).
export const sided = p => ({
  ...p,
  look(t, x, y, z, own) {
    p.look(t, x, y, z, own);
    const [X, Y, Z] = t.p, big = fbm(X * 8, Y * 8, Z * 8, 3, 91), fineN = noise(X * 70, Y * 70, Z * 70, 93);
    // what lies across the middle, like the skull of the helm, passes from one to the other without a line
    const right = smooth(0.045, -0.045, X + noise(X * 9, Y * 9, Z * 9, 99) * 0.05), left = 1 - right;
    if (right > 0) {
      const rub = clamp(0.2 + big * 1.6) * (t.metal > 0.5 ? right : 0), score = ridge(X * 60 + Y * 25, Y * 8, Z * 120, 1, 95) > 0.46 ? 1 : 0;
      t.c = V.lerp(t.c, [0.62, 0.64, 0.66], rub * 0.22 + score * rub * 0.35);
      t.rough = lerp(t.rough, 0.3, rub * 0.3);
    }
    if (left > 0) {
      const rust = clamp((big - 0.12) * 3 + fineN * 0.4) * smooth(0.2, 0.7, t.metal) * left, green = clamp((fbm(X * 12, Y * 5, Z * 12, 2, 97) - 0.2) * 4) * smooth(0.25, 0.5, Y) * smooth(0.6, 0.3, Y) * left;
      t.c = V.lerp(t.c, [0.33, 0.19, 0.11], rust * 0.38);
      t.rough = lerp(t.rough, 0.85, rust * 0.55);
      t.metal = lerp(t.metal, 0.2, rust * 0.5);
      t.c = V.lerp(t.c, [0.28, 0.5, 0.43], green * 0.3);
    }
  },
});
// Six materials and no more, so that he reads at four metres in green dusk: blue-black plate with bright worn edges, warm bronze that has only gone green in
// its hollows, ox-blood leather, pale rope and linen, grey mail. Give each piece its own seed, and change a knob where a piece has its own history.
export const PLATE = (seed, o) => sided(sea(steel({ polish: 0.6, rust: 0.28, wear: 0.8, dents: 0.22, hammer: 0.05, c: [0.4, 0.425, 0.455], ...o, seed }), seed)); // what is struck
export const LIP = (seed, o) => PLATE(seed, { polish: 0.72, rust: 0.16, wear: 0.95, dents: 0.15, c: [0.48, 0.5, 0.53], ...o }); // rolled edges, ridges, lames: brighter
export const DARK = (seed, o) => PLATE(seed, { polish: 0.3, rust: 0.45, wear: 0.45, dents: 0.2, hammer: 0.3, c: [0.2, 0.215, 0.24], ...o }); // what lies under other plates
export const BLACK = (seed, o) => sea(iron({ rust: 0.4, wear: 0.5, ...o, seed }), seed); // buckles, hooks, rings
export const GOLD = (seed, o) => sea(brass({ polish: 0.55, green: 0.35, wear: 0.65, dents: 0.3, ...o, seed }), seed); // trim, rivets, keel
export const BRONZE = (seed, o) => sea(bronze({ polish: 0.5, green: 0.4, wear: 0.6, brown: 0.6, ...o, seed }), seed); // the breastplate, the comb
export const STRAP = (seed, o) => sea(leather({ kind: 'belt', wear: 0.6, salt: 0.35, ...o, seed }), seed);
export const HIDE = (seed, o) => sea(leather({ kind: 'black', wear: 0.4, ...o, seed }), seed); // the suit under it all
export const RINGS = (seed, o) => mail({ rust: 0.3, broken: 0.12, wear: 0.6, ...o, seed });
export const PADDED = (seed, o) => gambeson({ ...o, seed });
export const LINEN = (seed, o) => linen({ ...o, seed });
export const ROPE = (seed, o) => hemp({ fray: 0.35, salt: 0.4, ...o, seed });
