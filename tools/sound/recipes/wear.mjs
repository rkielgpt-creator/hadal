// What bodies wear, and what hangs from them, as it is heard when they move (src/audio/wear.js): cloth over cloth, straps, rope, plates, water in a jar. Each goes round and
// round, and the game opens it only as far as the limbs of its wearer jerk, so nothing in it may stand out: many small things, evenly strewn, never one that would be
// recognised. What each of them wears is what its sculpture has on (tools/baker/models). Loud is what lies outside.
import * as D from '../dsp.mjs';
const { make, add, gain, noise, bp, hp, lp, peak, burst, thump, strike, slip, modes, ring, bubble, wander, loudness } = D;

const { max, pow } = Math,
  L = 5,
  S = L + 0.8,
  // `per` of them a second, evenly enough that a short movement always finds a few
  strewn = (r, per, f) => {
    const d = make(S);
    for (let t = 0; (t += r.in(0.3, 1.7) / per) < S - 0.02; ) f(d, t, r.in(0.35, 1));
    return d;
  },
  // cloth drawn over cloth, never at one pressure
  rubs = (r, f, rate, q = 0.6, colour) => {
    const w = wander(r, rate),
      v = wander(r, rate * 0.4);
    return gain(bp(noise(S, r, colour), t => f * pow(2, 0.6 * v(t)), q), t => 0.16 + pow(max(0, 0.45 + 0.55 * w(t)), 1.5));
  },
  // folds that open and shut
  flaps = (r, per, f, t60, q = 0.8) => strewn(r, per, (d, t, g) => add(d, burst(t60 * 2.2, r, f * r.wob(0.5), q, t60 * r.in(0.6, 1.4), 0.0025), t, g)),
  // something that is bent, or rubs under load: so many slips a second, from a to b
  creaks = (r, a, b, kind, f, o = {}) => {
    const w = wander(r, 2.6),
      g = wander(r, 3.4);
    return ring(slip(S, r, { rate: t => a + (b - a) * (0.5 + 0.5 * w(t)), loose: 0.35, soft: o.soft || 8, amp: t => pow(max(0, 0.5 + 0.5 * g(t)), 1.3) }), modes(kind, f, r, { ring: o.ring || 1, tilt: 0.3 }));
  },
  // hard things that touch
  clinks = (r, per, kind, f, long, ms = 0.4) => strewn(r, per, (d, t, g) => add(d, strike(kind, r.log(...f), r, { sec: 0.22, ms: ms * r.wob(0.4), ring: long }), t, g)),
  knocks = (r, per, f, t60 = 0.07) => strewn(r, per, (d, t, g) => add(d, thump(t60 * 2, f * r.wob(0.2), f * 0.7, t60), t, g)),
  // water that is pressed out, or shut in
  wet = (r, per, f, size = 1) => strewn(r, per, (d, t, g) => bubble(d, t, r.log(...f), g * g * size, r.in(0.05, 0.25))),
  // and water that goes to and fro in something
  slosh = (r, f, hz) => {
    const w = wander(r, hz),
      v = wander(r, hz * 0.7);
    return gain(bp(noise(S, r, 'pink'), t => f * pow(2, 0.8 * v(t)), 1.4), t => pow(max(0, 0.5 + 0.5 * w(t)), 2));
  },
  // every part is first made equally loud, so the number beside it is how loud it is beside the others. shape: what sets it apart from everybody else's
  worn = (parts, shape = x => x) => ({
    lufs: -25,
    loop: L,
    win: 3,
    make: r => {
      const d = make(S);
      for (const [x, db] of parts(r)) add(d, x, 0, pow(10, (db - loudness(x, 3)) / 20));
      return shape(d);
    },
  });

export default {
  core: {
    // the Fathomer: a coat of mail, lames of steel on leathers, a mantle of kelp sewn blade by blade, three turns of rope, two keys and a sounding lead
    wearHero: worn(r => [
      [clinks(r, 70, 'beam', [3800, 7600], 0.02, 0.14), -3],
      [clinks(r, 13, 'plate', [820, 2100], 0.12, 0.5), -2],
      [rubs(r, 720, 11), -3],
      [flaps(r, 12, 1050, 0.045), -2],
      [creaks(r, 60, 180, 'wood', 420), -6],
      [clinks(r, 4, 'beam', [2300, 3300], 0.09, 0.25), -11],
    ]),
  },
  // a diver's canvas full of water, a hose, a thread of chain, lead on breast and shoes
  foe_hollow: {
    wearHollow: worn(r => [
      [rubs(r, 400, 8), 0],
      [flaps(r, 9, 520, 0.07), -2],
      [creaks(r, 40, 120, 'wood', 300), -4],
      [clinks(r, 16, 'beam', [900, 2300], 0.05, 0.4), -6],
      [clinks(r, 5, 'plate', [300, 640], 0.2, 0.9), -7],
      [wet(r, 16, [240, 900]), -8],
    ], x => lp(peak(x, 330, 0.9, 5), 1100)),
  },
  // thick wool that has not been dry for thirty years, a girdle of rope, the kneeling board of a pew, a hymn book, and seven pipes in an open breast
  foe_chorister: {
    wearChorister: worn(r => [
      [rubs(r, 310, 6), 0],
      [flaps(r, 7, 370, 0.09), -1],
      [clinks(r, 6, 'wood', [250, 520], 0.9, 0.8), -4],
      [flaps(r, 9, 2700, 0.022, 0.7), -9],
      [clinks(r, 5, 'plate', [1100, 2300], 0.16, 0.4), -10],
      [creaks(r, 30, 80, 'wood', 240), -8],
    ], x => lp(peak(x, 400, 1.2, 4), 2600, 0.5)),
  },
  // from along the street a woman in a veil; from close to, limbs in shell, a wet hem of five strands, and the bail of a lamp
  foe_widow: {
    wearWidow: worn(r => [
      [clinks(r, 22, 'shell', [620, 2100], 0.9, 0.35), 0],
      [rubs(r, 640, 8), -2],
      [flaps(r, 9, 880, 0.05), -3],
      [creaks(r, 210, 430, 'beam', 1700, { ring: 0.04, soft: 14 }), -11],
      [wet(r, 9, [300, 1100]), -9],
    ], x => peak(hp(x, 700, 0.6), 1900, 0.9, 5)),
  },
  // mooring rope, laid, knotted and frayed
  foe_hound: {
    wearHound: worn(r => [
      [creaks(r, 50, 170, 'wood', 330), 0],
      [rubs(r, 880, 13), -1],
      [flaps(r, 14, 1700, 0.026, 0.7), -5],
      [knocks(r, 6, 120), -7],
      [creaks(r, 120, 260, 'wood', 760, { soft: 12 }), -5],
    ], x => peak(peak(x, 640, 1.4, 6), 180, 1, -4)),
  },
  // a mantle that is alive, over what is left of a captain's coat and his linen, and a sword belt
  foe_fencer: {
    wearFencer: worn(r => [
      [flaps(r, 10, 560, 0.075), 0],
      [wet(r, 26, [260, 1500]), -4],
      [rubs(r, 470, 9), -2],
      [flaps(r, 9, 2100, 0.03), -5],
      [clinks(r, 5, 'beam', [2100, 3600], 0.05, 0.25), -10],
    ], x => peak(hp(x, 380, 0.6), 1150, 0.8, 5)),
  },
  // clinker, plate over plate, with grit between them; a chain; and under it something that still burns
  // leather as stiff as a board that has gone soft at the folds, tar that sticks and lets go, tow
  foe_caulker: {
    wearCaulker: worn(r => [
      [creaks(r, 26, 110, 'wood', 260, { ring: 0.7 }), 0],
      [flaps(r, 11, 640, 0.05), -1],
      [rubs(r, 2300, 12), -5],
      [wet(r, 10, [260, 700]), -9],
    ], x => peak(hp(x, 180, 0.6), 700, 0.8, 4)),
  },
  // oilskin, cork on cork, a block, and glass that knocks on glass
  foe_buoyman: {
    wearBuoyman: worn(r => [
      [flaps(r, 12, 1500, 0.03), 0],
      [clinks(r, 13, 'wood', [420, 1100], 0.35, 1.4), -2],
      [creaks(r, 20, 80, 'wood', 520), -4],
      [clinks(r, 3, 'glass', [1500, 2900], 0.12, 0.8), -13],
      [rubs(r, 1900, 9), -6],
    ], x => hp(x, 200, 0.6)),
  },
  // some hundreds of feet of wax, and what stands on them
  foe_chapel: {
    wearChapel: worn(r => [
      [creaks(r, 12, 60, 'beam', 210, { ring: 1.4, soft: 6 }), 0],
      [rubs(r, 700, 9), -3],
      [clinks(r, 8, 'wood', [260, 900], 0.1, 0.8), -7],
    ]),
  },
  foe_wether: {
    wearWether: worn(r => [
      [rubs(r, 620, 7), 0],
      [flaps(r, 5, 420, 0.12), -4],
      [clinks(r, 7, 'shell', [900, 2600], 0.1, 0.5), -9],
    ]),
  },
  foe_topman: {
    wearTopman: worn(r => [
      [flaps(r, 9, 620, 0.09), 0],
      [rubs(r, 1100, 11), -2],
      [creaks(r, 40, 150, 'beam', 380, { ring: 0.8, soft: 6 }), -8],
      [clinks(r, 9, 'plate', [900, 2600], 0.12, 0.5), -9],
    ]),
  },
  foe_vigil: {
    wearVigil: worn(r => [
      [clinks(r, 46, 'shell', [1500, 4200], 0.1, 0.5), 0],
      [clinks(r, 14, 'glass', [1900, 3400], 0.06, 0.7), -11],
      [rubs(r, 3300, 14), -6],
    ], x => hp(x, 500, 0.6)),
  },
  foe_penitent: {
    wearPenitent: worn(r => [
      [clinks(r, 26, 'stone', [420, 1700], 1.4, 0.6), 0],
      [creaks(r, 90, 320, 'stone', 620, { ring: 1.6, soft: 5 }), -2],
      [rubs(r, 1500, 16), -5],
      [clinks(r, 14, 'beam', [800, 2100], 0.06, 0.4), -6],
      [flaps(r, 13, 3900, 0.007, 1.2), -9],
    ], x => peak(hp(x, 640, 0.6), 2800, 0.7, 4)),
  },
  // a net that a whole parish knotted, on six ropes, with its floats of cork and of glass
  foe_gleaner: {
    wearGleaner: worn(r => [
      [rubs(r, 2100, 12), -1],
      [creaks(r, 40, 130, 'wood', 260), -3],
      [clinks(r, 10, 'wood', [460, 940], 0.9, 0.7), 1],
      [clinks(r, 4, 'glass', [900, 1700], 0.16, 0.6), -8],
      [flaps(r, 9, 700, 0.05), -4],
      [wet(r, 18, [260, 1200]), -7],
    ], x => peak(x, 2300, 0.7, 5)),
  },
  // old seawater in a jar where a head was, a hired coat, crape, and two oars and a pole that bear all of it
  foe_mourner: {
    wearMourner: worn(r => [
      [slosh(r, 520, 5), 0],
      [wet(r, 22, [330, 1300]), -3],
      [rubs(r, 370, 7), -4],
      [flaps(r, 6, 500, 0.08), -5],
      [creaks(r, 26, 84, 'wood', 190), -2],
      [clinks(r, 4, 'wood', [300, 430], 0.8, 1), -8],
    ], x => lp(peak(x, 520, 1.2, 5), 2100, 0.5)),
  },
  foe_sisters: {
    // an oilskin that has gone stiff, forty years of paper slips on an iron gallery, scissors, matches and a can of oil
    wearVael: worn(r => [
      [flaps(r, 30, 2100, 0.013, 0.9), 0],
      [rubs(r, 1250, 15), -2],
      [flaps(r, 10, 4200, 0.02, 0.7), -9],
      [clinks(r, 6, 'beam', [2000, 3900], 0.09, 0.25), -8],
      [clinks(r, 4, 'plate', [640, 1100], 0.18, 0.7), -8],
    ]),
    // more patches than skirt, a jersey, the keys of two towers, a pot of soup, and a clock on her back that may not stop
    wearVesper: worn(r => [
      [rubs(r, 300, 6), 0],
      [flaps(r, 7, 360, 0.09), -2],
      [clinks(r, 12, 'beam', [1500, 2900], 0.08, 0.35), -2],
      [clinks(r, 9, 'beam', [2900, 4800], 0.12, 0.2), -9],
      [clinks(r, 3, 'pot', [420, 640], 0.5, 1), -8],
    ], x => peak(x, 760, 0.8, -9)),
  },
  // an apron of hide, stiff with what has set on it, the harness that holds a bell, an iron door that does not quite shut, and coals behind it
  foe_tamsin: {
    wearTamsin: worn(r => [
      [rubs(r, 250, 5), 0],
      [flaps(r, 5, 290, 0.11), -1],
      [creaks(r, 34, 96, 'wood', 210), -3],
      [clinks(r, 9, 'plate', [340, 860], 0.24, 0.8), -3],
      [clinks(r, 18, 'stone', [800, 2300], 0.9, 0.5), -6],
      [clinks(r, 5, 'beam', [600, 1300], 0.1, 0.5), -7],
    ], x => lp(peak(x, 170, 0.8, 7), 2800, 0.5)),
  },
  // bronze that is not quite cold, in what is left of the clay that it was cast in
  foe_casting: {
    wearCasting: worn(r => [
      [clinks(r, 13, 'plate', [560, 1700], 0.3, 0.7), 0],
      [clinks(r, 28, 'stone', [1700, 4600], 0.7, 0.3), -4],
      [creaks(r, 60, 210, 'beam', 480, { ring: 0.05 }), -4],
      [rubs(r, 1700, 14), -8],
    ], x => peak(hp(x, 520, 0.6), 1500, 1.1, 6)),
  },
  // yards of wet velvet, a rosary as long as she is, and arms that nobody took a vow for
  foe_abbess: {
    wearAbbess: worn(r => [
      [rubs(r, 230, 4), 0],
      [flaps(r, 5, 270, 0.13), 0],
      [clinks(r, 22, 'wood', [820, 1700], 0.4, 0.5), -4],
      [wet(r, 26, [170, 900]), -3],
      [rubs(r, 900, 7), -7],
    ], x => lp(peak(x, 240, 0.8, 5), 1300, 0.5)),
  },
  // a fallen bell, with everything that has grown on it, and the six arms that carry it
  foe_hermit: {
    wearHermit: worn(r => [
      [clinks(r, 6, 'plate', [170, 430], 0.7, 1.4), 0],
      [clinks(r, 26, 'shell', [820, 2500], 0.7, 0.4), -2],
      [rubs(r, 400, 6), -2],
      [creaks(r, 70, 190, 'plate', 310, { ring: 0.2 }), -5],
      [wet(r, 12, [200, 800]), -7],
    ], x => peak(x, 850, 0.8, -9)),
  },
  // forty fathoms of chain, a robe, and a boat
  foe_ebb: {
    wearEbb: worn(r => [
      [clinks(r, 34, 'beam', [620, 2600], 0.14, 0.45), 0],
      [clinks(r, 12, 'beam', [170, 420], 0.12, 1.1), -3],
      [creaks(r, 20, 66, 'wood', 150), -4],
      [rubs(r, 260, 5), -6],
      [flaps(r, 5, 320, 0.1), -7],
    ], x => peak(hp(x, 260, 0.6), 2400, 0.7, 6)),
  },
};
