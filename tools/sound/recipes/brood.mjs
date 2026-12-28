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
// ───── the Cork Saviour. What is left of his voice comes out of a brass trumpet; a block that wants oil; and floats that knock together over his head
const brassed = (x, d = 2.2) => hpf(lpf(bank(K.drive(x, d), [[430, 0.03, 1], [860, 0.024, 0.8], [1290, 0.018, 0.55], [1900, 0.012, 0.35], [2700, 0.008, 0.2]], x.length / K.SR + 0.12), 3300), 260),
  hailed = (d, m, vow, o) => brassed(one(throats({ type: 2, d, m, vow, breath: 0.35, eff: 1, size: 1.02, wet: 0.15, ...o }, [0, 0.2], 0.1))),
  block = (d, a, b) => lay([creak(d, 0.9, sweep(a, b, d), hump(0.5, d, 0.7)), 0.8], [bank(slip(d, sweep(a * 1.7, b * 1.7, d), hump(0.5, d), 0.35), matter('iron', 1.1), d + 0.2), 0.5], [rope(d, sweep(a * 3, b * 3, d), hump(0.5, d)), 0.6]),
  floatsKnock = (d, n) => lay([rattle('hollow', d, n, 0.4, 0.9, k(1), 0.0014), 0.9], [rattle('glass', d, Math.ceil(n / 2), 1.6, 2.6, k(1), 0.0009), 0.4]),
  gun = (f, d) => lay([nz(0.09, dec(0.05, 0.0003), k(2600), 0.5), 1], [thump(f, d, 1.1), 1.2], [nz(0.8, dec(0.55, 0.002), sweep(900, 140, 0.8), 0.6), 0.9, 0.004], [bell(690, 0.7, 0.0002, 0.003), 0.22, 0.003], [nz(1.6, dec(1.3, 0.05), sweep(420, 90, 1.6), 0.7), 0.35, 0.08]),
  again = (sec, L, f) => { const x = f(sec + 0.8); return x; };
const buoyman = {
  // "ahoy", as far as it will carry, to whoever is on the other side
  buoymanHail: { n: 3, lufs: -17, far: true, make: say(0.3, i => { const d = [1.5, 1.2, 1.8][i], a = 0.42; return lay([hailed(a, [45, 47, 44][i], 'ah', { loud: swell(0.05, a, 0.4), bend: pts([0, 0], [a, 1]) }), 0.8], [hailed(d, [50, 52, 49][i], ['oi', 'ou', 'oi'][i], { loud: swell(0.12, d, 0.6), bend: pts([0, -2], [0.2, 0], [d * 0.7, 0], [d, -3]) }), 1, a + 0.02]); }) },
  buoymanNotice: { n: 2, lufs: -13, make: say(0.16, i => lay([hailed(0.34, 50, 'ou', { loud: swell(0.03, 0.34, 0.4) }), 0.9], [hailed(0.9, [53, 55][i], ['oa', 'eo'][i], { loud: swell(0.05, 0.9, 0.5), bend: pts([0, 0], [0.5, 2], [0.9, 0]) }), 1, 0.36])) },
  buoymanFlare: { n: 2, lufs: -16, make: say(0.12, i => lay([nz(0.1, dec(0.06, 0.0006), k(5200), 0.8), 0.9], [nz(1.7, hump(0.08, 1.7, 0.6), t => 3300 + 900 * Math.sin(t * 31) * fade()(Math.min(1, t / 1.7)), 0.7), 0.7, 0.05], [grains(1.6, 70, 1800, 7000, 3, fade(0.6)), 0.6, 0.05])) },
  buoymanGun: { n: 3, lufs: -7, make: say(0.35, i => gun([62, 56, 68][i], [0.42, 0.5, 0.36][i])) },
  buoymanCaught: { n: 2, lufs: -13, make: say(0.12, i => lay([rope(0.4, sweep(300, 60, 0.4), fade()), 1], [thump(120, 0.14, 0.4), 0.8], [knock('hollow', 1.1, 0.0012), 0.7, 0.05], [bell([1450, 1290][i], 0.3, 0.0002), 0.25, 0.02])) },
  buoymanSnap: { n: 2, lufs: -12, make: say(0.14, i => lay([nz(0.05, dec(0.025, 0.0003), k(2400), 0.7), 1], [K.pluck([98, 87][i], 0.9, 0.8, 0.12), 0.9], [rope(0.5, sweep(260, 30, 0.5), fade(1.4)), 0.7, 0.01], [whoosh(0.4, 2600, 260, 0.2, 1.4), 0.6, 0.02])) },
  buoymanStake: { n: 3, lufs: -15, make: say(0.1, i => lay([knock('iron', [1.2, 1.4, 1.05][i], 0.0004), 1], [knock('stone', 1.2, 0.0006), 0.7], [thump(110, 0.1, 0.6), 0.6], [bell([820, 760, 900][i], 0.5, 0.0002, 0.004), 0.3], [rope(0.2, sweep(120, 320, 0.2), fade()), 0.4, 0.06])) },
  buoymanLead: { n: 3, lufs: -13, make: say(0.12, i => lay([thump([74, 82, 68][i], 0.24, 0.9), 1], [knock('stone', 2, 0.0012), 0.8], [knock('iron', 2.4, 0.002), 0.25], [grains(0.4, 16, 700, 3200, 2, fade(2)), 0.3, 0.02])) },
  buoymanGlass: { n: 3, lufs: -13, make: say(0.1, i => lay([nz(0.05, dec(0.03, 0.0002), k(6200), 0.7), 1], [knock('hollow', 0.7, 0.0005), 0.6], [rattle('glass', 0.5, 14, 0.5, 1.8, fade(2.2), 0.0003), 1, 0.01], [glass([1720, 1980, 1510][i], 0.5, 0.0004), 0.3])) },
  buoymanPop: { n: 3, lufs: -14, make: say(0.1, i => lay([knock('hollow', [0.8, 1, 0.66][i], 0.0005), 1], [nz(0.05, dec(0.03, 0.0004), k(1500), 0.8), 0.8], [grains(0.3, 18, 500, 2600, 2, fade(2)), 0.6, 0.01])) },
  buoymanSwoop: { n: 3, lufs: -15, make: say(0.1, i => lay([whoosh([0.75, 0.6, 0.9][i], 1100, 130, 0.6, 0.9, 1.6), 1], [cloth(0.75, hump(0.6, 0.75, 1.4), 0.6), 0.7], [floatsKnock(0.6, 5), 0.4, 0.1])) },
  buoymanSwing: { n: 4, lufs: -18, make: say(0.08, i => lay([whoosh([0.36, 0.3, 0.42, 0.33][i], [1500, 1900, 1200, 1700][i], 200, 0.55, 1.2, 1.7), 1], [cloth(0.36, hump(0.5, 0.36), 0.6), 0.5], [knock('hollow', 0.7, 0.002), 0.2, 0.2])) },
  buoymanWhirr: { n: 3, lufs: -18, make: say(0.08, i => { const f = [13, 11, 15][i]; return lay([nz(0.6, t => hump(0.4, 0.6)(t) * (0.35 + 0.65 * Math.abs(Math.sin(t * f * 3.1416))), k(900), 1.1), 1], [cloth(0.5, hump(0.4, 0.5), 0.3), 0.4]); }) },
  buoymanFall: { n: 2, lufs: -16, make: say(0.12, i => lay([knock('hollow', 1.6, 0.003), 0.9], [thump([88, 78][i], 0.18, 0.6), 0.9], [floatsKnock(0.5, 7), 0.6, 0.03], [cloth(0.6, hump(0.15, 0.6), 0.8), 0.7])) },
  buoymanStep: { n: 4, lufs: -24, make: say(0.08, i => lay([knock('iron', [2.2, 2.6, 2, 2.4][i], 0.004), 0.5], [thump(105, 0.09, 0.6), 1], [grains(0.2, 8, 600, 2600, 2, fade()), 0.3])) },
  buoymanWind: { n: 3, lufs: -20, make: say(0.1, i => lay([inhale([0.45, 0.55, 0.4][i], 1, 0.85), 0.5], [block([0.5, 0.6, 0.42][i], 14, [46, 38, 54][i]), 1])) },
  buoymanAtk: { n: 4, lufs: -15, make: say(0.12, i => { const d = [0.36, 0.44, 0.3, 0.4][i]; return hailed(d, [50, 48, 53, 51][i], ['ou', 'eo', 'ei', 'oa'][i], { loud: swell(0.03, d, 0.5), bend: i % 2 ? fall(d, 2, -3) : arc(2, 2, 3, d) }); }) },
  buoymanHeavy: { n: 3, lufs: -13, make: say(0.14, i => { const d = [0.62, 0.74, 0.55][i]; return hailed(d, [47, 45, 49][i], ['oao', 'eou', 'aou'][i], { loud: swell(0.07, d, 0.5), bend: i === 1 ? crack(d, -2, 3, -4) : arc(3, 3, 5, d), eff: 1.2 }); }) },
  buoymanHurt: { n: 4, lufs: -14, make: say(0.1, i => { const d = [0.32, 0.26, 0.4, 0.3][i]; return lay([hailed(d, [54, 57, 52, 55][i], ['a', 'e', 'oa', 'ae'][i], { loud: swell(0.012, d, 0.6), bend: fall(d, 5, -5), eff: 1.1 }), 1], [floatsKnock(0.4, 5), 0.45, 0.04]); }) },
  buoymanStagger: { n: 2, lufs: -13, make: say(0.14, i => { const d = [1, 0.8][i]; return lay([hailed(d, [52, 55][i], ['aou', 'eau'][i], { loud: swell(0.03, d, 0.7), bend: pts([0, 4], [d * 0.3, 0], [d, -8]) }), 1], [block(0.9, 60, 9), 0.8, 0.05], [floatsKnock(0.8, 9), 0.6, 0.08]); }) },
  // the trumpet falls away from his mouth, and it is only somebody saying it: there. There now
  buoymanDie: { n: 2, lufs: -14, make: say(0.2, i => lay([hailed(0.7, [51, 49][i], 'aou', { loud: swell(0.04, 0.7, 0.5), bend: arc(2, 3, 7, 0.7) }), 0.9], [block(1.2, 40, 5), 0.6, 0.4], [one(throats({ type: 2, d: 0.42, m: 45, vow: 'ea', breath: 0.9, eff: 0.2, loud: swell(0.08, 0.42, 0.6) }, [0], 0)), 0.42, 1.1], [one(throats({ type: 2, d: 0.7, m: 43, vow: 'ea', breath: 0.95, eff: 0.15, loud: swell(0.12, 0.7, 0.7), bend: fall(0.7, 0, -3) }, [0], 0)), 0.36, 1.62], [exhale(1, 1, 0.9), 0.4, 1.5])) },
  // and going up, for as long as he can be heard
  buoymanLost: { n: 1, lufs: -14, make: say(0.3, () => lay(...[0, 1, 2, 3].map(j => [hailed([0.7, 0.8, 0.95, 1.2][j], [53, 54, 55, 56][j], ['ou', 'oi', 'eou', 'ou'][j], { loud: swell(0.05, 0.8, 0.6), bend: pts([0, 0], [0.9, -2]) }), [1, 0.62, 0.36, 0.18][j], [0, 1.05, 2.25, 3.6][j]]))) },
  buoymanIdle: { n: 3, lufs: -30, make: say(0.12, i => lay([floatsKnock(1.6, [4, 6, 3][i]), 1], [block(1.2, 6, 14), 0.4, 0.2])) },
  buoymanWary: { n: 2, lufs: -21, make: say(0.14, i => lay([floatsKnock(0.4, 4), 0.5], [hailed(0.32, [48, 50][i], 'ue', { loud: swell(0.05, 0.32, 0.4), bend: pts([0, 0], [0.32, 5]), eff: 0.5 }), 0.8, 0.3])) },
  buoymanSeek: { n: 3, lufs: -23, make: say(0.16, i => lay([hailed(0.26, 47, 'ou', { loud: swell(0.04, 0.26, 0.4), eff: 0.45 }), 0.7], [hailed(0.3, [49, 50, 47][i], 'ou', { loud: swell(0.04, 0.3, 0.5), eff: 0.45 }), 0.7, [0.62, 0.8, 0.5][i]], [block(0.4, 10, 26), 0.5, [1.2, 1.4, 1][i]])) },
  buoymanQuit: { n: 2, lufs: -22, make: say(0.16, i => lay([exhale(0.7, 1, 0.8), 0.6], [hailed(0.6, [45, 44][i], 'ou', { loud: swell(0.1, 0.6, 0.7), bend: fall(0.6, 0, -5), eff: 0.35 }), 0.6, 0.35], [floatsKnock(0.7, 4), 0.4, 0.8])) },
  // what goes on as long as it goes on
  buoymanLine: { lufs: -18, loop: 1.2, make: say(0, () => again(1.2, 1.2, d => lay([rope(d, k(420), k(1)), 1], [nz(d, k(0.5), k(2600), 0.7), 0.5]))) },
  buoymanHaul: { lufs: -17, loop: 2, make: say(0, () => again(2, 2, d => lay([block(d, 22, 26), 1], [rope(d, k(60), t => 0.6 + 0.4 * Math.sin(t * 9.42)), 0.8]))) },
  buoymanRush: { lufs: -18, loop: 1.4, make: say(0, () => again(1.4, 1.4, d => lay([nz(d, k(0.8), t => 620 + 120 * Math.sin(t * 13.5), 0.7), 1], [cloth(d, t => 0.6 + 0.4 * Math.sin(t * 22.4), 0.6), 0.7]))) },
  buoymanWhirrs: { lufs: -20, loop: 1.2, make: say(0, () => again(1.2, 1.2, d => nz(d, t => 0.3 + 0.7 * Math.abs(Math.sin(t * 36.65)), k(880), 1.1))) },
};
function hump2(u) {
  return 0.2 + 0.8 * Math.sin(Math.min(1, u * 1.2) * Math.PI);
}

export default { foe_caulker: caulker, foe_buoyman: buoyman };
