// The six who came when the country got its heights: what they say, and what is heard of them. Out of the same throats, ropes and boards as the others (kit.mjs).
import * as K from '../kit.mjs';
import { crack, fall, grow, say, some } from './voices.mjs';
const { rr, pts, arc, swell, sweep, hump, dec, fade, rise, throats, cry, one, inhale, exhale, mouthed, whoosh, cloth, bubbles, grains, rattle, knock, slip, creak, rope, glass, bell, bank, thump, nz, tick, lay, lpf, hpf, norm, addb, matter, tone, drip, verb } = K,
  k = K.K;

// ───── the Devil Caulker. A mallet that can be told from every other in the yard, wet leather, pitch; and a mouth full of tow
const mallet = (s = 1, hard = 0.0007) => lay([knock('hollow', 0.9 * s, hard), 1], [knock('wood', 1.15 * s, hard * 0.7), 0.8], [bank(K.blow(0.0004, 0.3), [[934 / s, 0.16, 1], [1490 / s, 0.09, 0.5], [2410 / s, 0.05, 0.3]], 0.4), 0.55]),
  board = (s = 1) => lay([knock('hollow', 1.7 * s, 0.002), 1], [thump(92 / s, 0.16, 0.5), 0.8]),
  peel = (d, a, b, wet = 0.9) => lay([rope(d, sweep(a, b, d), hump(0.35, d, 0.7)), 0.75], [cloth(d, hump(0.3, d, 0.8), wet), 0.9], [heapTick(d, Math.round(d * 34)), 0.35], [bubbles(d, Math.round(d * 12), 220, 700, rise()), 0.3]),
  heapTick = (d, n) => some(n, fade(0.6), t => [tick(rr(900, 3600), rr(0.008, 0.02)), rr(0.2, 1), t * d]).reduce((o, [x, g, at]) => addb(o, x, g, at), new Float32Array(0)),
  gag = (d, m, vow, o) => hpf(lpf(one(throats({ type: 2, d, m, vow, breath: 0.55, eff: 0.85, size: 0.92, wet: 0.25, ...o }, [0, 0.35], 0.2)), 1250), 130),
  flap = (d, n, top = 1500) => lay([whoosh(d, top, 170, 0.55, 1.1, 1.6), 0.8], [cloth(d, t => hump(0.55, d, 1.6)(t) * (0.55 + 0.45 * Math.sin(t * n * 6.283)), 0.7), 1]);
const caulker = {
  caulkerTap: { n: 6, lufs: -19, make: say(0.12, i => mallet([1, 1.06, 0.95, 1.02, 0.98, 1.1][i], [0.0006, 0.0009, 0.0007, 0.0005, 0.0011, 0.0008][i])) },
  caulkerIron: { n: 4, lufs: -14, make: say(0.1, i => lay([nz(0.08, dec(0.05, 0.0005), k([1500, 1900, 1300, 2300][i]), 0.8), 0.8], [knock('wood', [1.5, 1.2, 1.7, 1.3][i], 0.0004), 1], [bell([1180, 1330, 1060, 1450][i], 0.35, 0.0002, 0.004), 0.4, 0.012], [bell([1610, 1790, 1420, 1900][i], 0.25, 0.0002, 0.004), 0.25, 0.03], [rattle('wood', 0.35, 9, 0.2, 0.6, fade(2)), 0.6, 0.03])) },
  caulkerBoom: { n: 3, lufs: -10, make: say(0.14, i => lay([board([1.5, 1.7, 1.35][i]), 1], [mallet(1.5, 0.0006), 0.8], [thump([58, 52, 66][i], 0.3, 0.7), 1], [rattle('wood', 0.7, 14, 0.4, 1.2, fade(1.4)), 0.5, 0.05], [creak(0.5, 2.2, sweep(60, 18, 0.5), fade()), 0.35, 0.1])) },
  caulkerPeel: { n: 4, lufs: -18, make: say(0.1, i => peel([0.75, 0.95, 0.6, 0.85][i], [16, 24, 40, 20][i], [130, 90, 170, 150][i])) },
  caulkerSlap: { n: 5, lufs: -17, make: say(0.1, i => lay([knock('flesh', [1.1, 1.4, 0.9, 1.2, 1][i], 0.0016), 1], [nz(0.05, dec(0.03, 0.0006), k([1200, 900, 1700, 1100, 1500][i]), 0.7), 0.8], [knock('hollow', 0.9, 0.003), 0.45], [bubbles(0.12, 5, 300, 900, fade()), 0.25, 0.03])) },
  caulkerDoor: { n: 3, lufs: -9, make: say(0.16, i => lay([nz(0.14, dec(0.09, 0.0008), k([700, 560, 820][i]), 0.6), 1], [thump([64, 56, 72][i], 0.32, 0.9), 1], [knock('flesh', 3.2, 0.002), 0.8], [board([1.6, 1.8, 1.4][i]), 0.8, 0.004], [cloth(0.5, hump(0.08, 0.5), 0.9), 0.6, 0.02], [rattle('wood', 0.6, 9, 0.4, 1, fade(1.6)), 0.35, 0.06])) },
  caulkerFall: { n: 3, lufs: -16, make: say(0.12, i => lay([nz(0.1, dec(0.06, 0.001), k([620, 760, 520][i]), 0.6), 0.9], [thump([82, 74, 90][i], 0.2, 0.7), 0.9], [knock('flesh', 2, 0.003), 0.8], [cloth(0.4, hump(0.1, 0.4), 0.9), 0.6])) },
  caulkerGust: { n: 2, lufs: -17, make: say(0.1, i => lay([whoosh(0.5, 620, 90, 0.8, 0.8, 1.4), 1], [cloth(0.5, hump(0.75, 0.5, 1.4), 0.6), 0.6])) },
  caulkerSwing: { n: 6, lufs: -19, make: say(0.08, i => flap([0.34, 0.28, 0.4, 0.31, 0.36, 0.26][i], [9, 14, 7, 11, 17, 8][i], [1500, 1900, 1200, 1700, 1400, 2100][i])) },
  caulkerReap: { n: 3, lufs: -15, make: say(0.1, i => lay([nz(0.5, hump(0.4, 0.5, 1.2), sweep(1600, [3100, 2600, 3600][i], 0.5), 2.2), 0.5], [bank(slip(0.5, sweep(120, [320, 260, 380][i], 0.5), hump(0.45, 0.5), 0.4), matter('iron', 0.7), 0.7), 0.6], [creak(0.5, 0.8, sweep(90, 240, 0.5), hump(0.4, 0.5)), 0.7])) },
  caulkerPitch: { n: 3, lufs: -18, make: say(0.12, i => lay([bubbles(1.1, 34, 130, 520, hump2), 1], [nz(1.1, hump(0.4, 1.1, 0.8), k([3800, 3200, 4400][i]), 0.7), 0.35], [heapTick(1.1, 40), 0.35])) },
  caulkerStep: { n: 6, lufs: -25, make: say(0.08, i => lay([knock('flesh', [0.8, 1, 0.9, 0.75, 1.1, 0.85][i], 0.003), 1], [nz(0.04, dec(0.02, 0.001), k(rr(700, 1300)), 0.7), 0.5], [rope(0.18, sweep(60, 150, 0.18), fade()), 0.35, 0.05])) },
  caulkerNotice: { n: 2, lufs: -15, make: say(0.12, i => { const d = [0.9, 0.75][i]; return lay([gag(d, [45, 48][i], ['um', 'uo'][i], { bend: pts([0, -2], [d * 0.5, 0], [d, [6, 4][i]]), loud: swell(0.12, d, 0.3) }), 1], [inhale(0.3, 1, 0.9), 0.5], [peel(0.5, 30, 160), 0.45, 0.35]); }) },
  caulkerWind: { n: 3, lufs: -20, make: say(0.1, i => { const d = [0.42, 0.5, 0.36][i]; return lay([inhale(d, 1, [0.9, 0.8, 1][i]), 0.6], [creak(d, 1.2, sweep(22, [90, 70, 110][i], d), rise()), 0.7], [cloth(d, hump(0.6, d), 0.9), 0.4]); }) },
  caulkerAtk: { n: 5, lufs: -16, make: say(0.1, i => { const d = [0.34, 0.42, 0.28, 0.38, 0.31][i], m = [50, 47, 53, 49, 51][i]; return lay([gag(d, m, ['ua', 'um', 'oa', 'ue', 'uo'][i], { bend: i % 2 ? fall(d, 5, -3) : arc(3, 4, 4, d), loud: swell(0.03, d, 0.5), eff: 1 }), 1], [rope(d, sweep(180, 60, d), fade()), 0.35, 0.02]); }) },
  caulkerHeavy: { n: 3, lufs: -14, make: say(0.12, i => { const d = [0.6, 0.72, 0.54][i], m = [44, 41, 46][i]; return lay([gag(d, m, ['uoa', 'uao', 'oau'][i], { bend: i === 1 ? crack(d, -3, 4, -4) : arc(4, 3, 6, d), loud: swell(0.08, d, 0.45), eff: 1.1 }), 1], [cloth(d, hump(0.4, d), 0.8), 0.35]); }) },
  caulkerHurt: { n: 4, lufs: -14, make: say(0.1, i => { const d = [0.34, 0.26, 0.44, 0.3][i]; return lay([gag(d, [52, 55, 50, 54][i], ['a', 'ue', 'oa', 'e'][i], { bend: fall(d, [6, 8, 5, 7][i], -5), loud: swell(0.012, d, 0.6), eff: 1.1 }), 1], [knock('flesh', 1.2, 0.002), 0.5], [rope(0.3, sweep(220, 40, 0.3), fade()), 0.5]); }) },
  caulkerStagger: { n: 2, lufs: -13, make: say(0.14, i => { const d = [1.1, 0.9][i]; return lay([gag(d, [47, 50][i], ['auo', 'oeu'][i], { bend: pts([0, 6], [d * 0.3, 0], [d, -7]), loud: swell(0.03, d, 0.7), eff: 1 }), 1], [peel(0.9, 150, 18), 0.8, 0.05], [cloth(0.7, hump(0.2, 0.7), 0.9), 0.5, 0.2]); }) },
  // and the tow comes out of his mouth at last, and it is only a man's voice
  caulkerDie: { n: 2, lufs: -14, make: say(0.18, i => { const d = [1.5, 1.8][i]; return lay([gag(0.8, [50, 47][i], 'uao', { bend: arc(3, 5, 6, 0.8), loud: swell(0.04, 0.8, 0.5) }), 0.9], [exhale(d, 1, 0.95), 0.8, 0.6], [one(throats({ type: 2, d: 0.9, m: [45, 43][i], vow: 'ah', breath: 0.9, eff: 0.2, bend: fall(0.9, 0, -4), loud: swell(0.2, 0.9, 0.7) }, [0], 0)), 0.4, 0.75], [peel(1.1, 120, 12), 0.6, 0.5]); }) },
  // he hums at it, with his mouth full
  caulkerIdle: { n: 3, lufs: -30, make: say(0.16, i => { const d = [2.2, 1.7, 2.5][i]; return lay([gag(d, [38, 41, 36][i], 'mum', { bend: pts([0, 0], [d * 0.3, 2], [d * 0.55, 0], [d * 0.8, -3], [d, -5]), loud: swell(0.3, d, 0.4), eff: 0.2, breath: 0.4 }), 1]); }) },
  // the tapping stops. That is how one knows
  caulkerWary: { n: 2, lufs: -21, make: say(0.12, i => lay([mallet(1), 0.8], [mallet(1.03), 0.7, 0.3], [inhale(0.3, 1, 0.8), 0.8, [0.62, 0.55][i]], [creak(0.4, 1.4, sweep(24, 70, 0.4), rise()), 0.5, 0.7])) },
  // one board, and the next, and the next
  caulkerSeek: { n: 3, lufs: -23, make: say(0.12, i => lay(...[[0, 0.5, 1.15], [0, 0.7, 0.95], [0, 0.42, 0.84]][i].flatMap(t => [[mallet(rr(0.96, 1.08)), 0.8, t], [cloth(0.25, hump(0.4, 0.25), 0.9), 0.3, t + 0.16]]))) },
  caulkerQuit: { n: 2, lufs: -22, make: say(0.14, i => lay([exhale([0.7, 0.9][i], 1, 0.85), 0.8], [mallet(1.08, 0.0012), 0.55, 0.85], [mallet(1.14, 0.0016), 0.4, 1.25], [gag(0.6, 38, 'um', { bend: fall(0.6, 0, -4), eff: 0.2, loud: swell(0.15, 0.6, 0.6) }), 0.5, 0.3])) },
};
function hump2(u) {
  return 0.2 + 0.8 * Math.sin(Math.min(1, u * 1.2) * Math.PI);
}

export default { foe_caulker: caulker };
