// The six who came when the country got its heights: what they say, and what is heard of them. Out of the same throats, ropes and boards as the others (kit.mjs).
import * as K from '../kit.mjs';
import { crack, fall, grow, say, some } from './voices.mjs';
const { rr, pts, arc, swell, sweep, hump, dec, fade, rise, throats, cry, one, inhale, exhale, mouthed, whoosh, cloth, bubbles, grains, rattle, knock, slip, creak, rope, glass, bell, bank, thump, nz, tick, lay, lpf, hpf, norm, addb, matter, tone, drip, verb, cracked, silt } = K,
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
// ───── the Vigil. A great many very small flames, and between them something like the breath of everybody who ever stood at a window
const { sing, score } = K,
  hush = (d, m, vow, o) => throats({ type: 1, d, m, vow, breath: 0.92, eff: 0.16, size: 1, vib: 0.03, ...o }, [0, 3, 7, 12, -5], 0.7, 0.12),
  flutter = (d, n, a = 1) => some(n, k(1), t => [nz(rr(0.03, 0.11), hump(0.3, 0.09), k(rr(240, 900)), 0.8), rr(0.2, 1) * a, t * d]).reduce((o, [x, g, at]) => addb(o, x, g, at), new Float32Array(0)),
  shells = (d, n, dens) => lay([rattle('shell', d, n, 0.35, 0.9, dens, 0.0004), 1], [rattle('bone', d, Math.ceil(n / 3), 0.25, 0.5, dens, 0.0005), 0.5]);
const vigil = {
  vigilNotice: { n: 2, lufs: -16, make: say(0.35, i => lay([hush(1.5, [62, 60][i], 'ah', { loud: swell(0.5, 1.5, 0.4), bend: pts([0, -3], [1, 0], [1.5, 1]) }), 1], [flutter(1.5, 60), 0.6], [shells(1.2, 40, rise(0.7)), 0.5], [glass(1174, 1.4, 0.004), 0.1, 0.5])) },
  vigilWake: { n: 2, lufs: -16, make: say(0.3, i => lay([nz(0.9, hump(0.7, 0.9, 1.4), sweep(300, 1500, 0.9), 0.8), 0.7], [flutter(1, 50), 0.7], [hush(0.9, [57, 62][i], 'ua', { loud: swell(0.4, 0.9, 0.4) }), 0.6, 0.1], [grains(0.9, 40, 1500, 6000, 3, rise()), 0.3])) },
  vigilSnuff: { n: 5, lufs: -20, make: say(0.12, i => lay([nz([0.28, 0.2, 0.34, 0.24, 0.3][i], hump(0.12, 0.3, 0.9), sweep([2400, 3000, 1900, 2600, 2200][i], 500, 0.3), 0.7), 1], [flutter(0.25, 9), 0.8], [exhale(0.3, 1, 1.4), 0.25])) },
  vigilCatch: { n: 4, lufs: -27, make: say(0.12, i => lay([nz(0.13, hump(0.25, 0.13), sweep(500, [1500, 1900, 1300, 1700][i], 0.13), 0.9), 1], [flutter(0.2, 4), 0.7])) },
  vigilJar: { n: 3, lufs: -13, make: say(0.16, i => lay([glass([1396, 1568, 1318][i], 1.1, 0.0004), 0.8], [knock('glass', 1.1, 0.0004), 1], [hush(0.4, [69, 72, 67][i], 'a', { loud: swell(0.02, 0.4, 0.6), eff: 0.5, bend: fall(0.4, 3, -4) }), 0.5])) },
  vigilCrest: { n: 3, lufs: -16, make: say(0.14, i => lay([nz(0.7, hump(0.72, 0.7, 1.3), sweep(240, [1500, 1900, 1200][i], 0.7), 0.7), 1], [shells(0.6, 34, rise(0.8)), 0.6], [flutter(0.6, 30), 0.6])) },
  vigilRush: { n: 3, lufs: -17, make: say(0.12, i => lay([shells([0.6, 0.5, 0.7][i], 70, k(1)), 1], [nz(0.6, hump(0.5, 0.6), k([900, 1200, 760][i]), 0.7), 0.7], [flutter(0.6, 40), 0.6])) },
  vigilCrash: { n: 3, lufs: -12, make: say(0.16, i => lay([shells(0.7, 90, fade(2)), 1], [thump([88, 78, 96][i], 0.24, 0.9), 0.9], [nz(0.5, dec(0.34, 0.004), sweep(2600, 400, 0.5), 0.6), 0.8], [K.bubbles(0.6, 20, 200, 700, fade()), 0.35, 0.05])) },
  vigilSpit: { n: 3, lufs: -17, make: say(0.12, i => lay([nz(0.22, hump(0.2, 0.22), sweep(700, 2400, 0.22), 0.9), 1], [flutter(0.3, 14), 0.8], [shells(0.25, 8, fade()), 0.5], [exhale(0.25, 1, 1.5), 0.3])) },
  vigilDrip: { n: 5, lufs: -22, make: say(0.1, i => lay([K.drip([420, 520, 360, 470, 600][i], 0.05, 0.3), 1], [knock('flesh', 0.45, 0.002), 0.7], [nz(0.18, dec(0.12, 0.004), k(4200), 0.8), 0.25])) },
  vigilHush: { n: 2, lufs: -16, make: say(0.35, i => lay([hush(2, [57, 60][i], 'sha', { loud: swell(0.3, 2, 0.5) }), 1], [flutter(2, 60), 0.5], [nz(1.8, hump(0.2, 1.8, 0.8), k(3600), 0.6), 0.2])) },
  vigilWind: { n: 3, lufs: -21, make: say(0.2, i => lay([hush([0.6, 0.7, 0.5][i], [57, 55, 60][i], 'ua', { loud: swell(0.35, 0.6, 0.3), bend: pts([0, -4], [0.6, 1]) }), 0.9], [shells(0.55, 22, rise(1)), 0.8])) },
  vigilAtk: { n: 4, lufs: -17, make: say(0.2, i => { const d = [0.5, 0.42, 0.6, 0.46][i]; return lay([hush(d, [64, 67, 62, 65][i], ['a', 'ea', 'oa', 'ae'][i], { loud: swell(0.05, d, 0.5), eff: 0.45, bend: arc(2, 3, 4, d) }), 1], [flutter(d, 22), 0.6]); }) },
  vigilHeavy: { n: 3, lufs: -15, make: say(0.25, i => { const d = [0.8, 0.95, 0.7][i]; return lay([hush(d, [57, 55, 60][i], ['oa', 'uao', 'ao'][i], { loud: swell(0.1, d, 0.5), eff: 0.5, bend: arc(4, 3, 5, d) }), 1], [nz(d, hump(0.4, d), sweep(500, 1600, d), 0.7), 0.5], [flutter(d, 40), 0.6]); }) },
  vigilHurt: { n: 4, lufs: -15, make: say(0.2, i => { const d = [0.45, 0.35, 0.55, 0.4][i]; return lay([hush(d, [69, 72, 67, 70][i], ['a', 'i', 'ea', 'e'][i], { loud: swell(0.015, d, 0.6), eff: 0.5, bend: fall(d, 4, -6) }), 1], [shells(d, 26, fade()), 0.6], [flutter(d, 24), 0.8]); }) },
  vigilStagger: { n: 2, lufs: -14, make: say(0.3, i => { const d = [1.3, 1.1][i]; return lay([hush(d, [67, 70][i], ['aou', 'eau'][i], { loud: swell(0.03, d, 0.8), eff: 0.45, bend: fall(d, 3, -9) }), 1], [shells(1.1, 80, fade(1.4)), 0.8], [nz(0.9, dec(0.7, 0.01), sweep(2400, 300, 0.9), 0.7), 0.6]); }) },
  // they go out, one behind another, from the middle
  vigilDie: { n: 1, lufs: -15, make: say(0.35, () => lay([hush(2.6, 62, 'ao', { loud: swell(0.2, 2.6, 0.8), bend: fall(2.6, 0, -5) }), 0.9], ...Array.from({ length: 22 }, (_, j) => [nz(0.2, hump(0.12, 0.2), sweep(rr(1700, 3000), 500, 0.2), 0.7), 0.6 * (1 - j / 30), 0.2 + 0.085 * j + rr(0.04)]))) },
  // and the last. Somebody hums it, who has hummed it before
  vigilLast: { n: 1, lufs: -19, make: say(0.4, () => lay([sing(score('p a4/.75=mu f4/.75=mu d4/2=mu', 60, 0.1), { type: 1, breath: 0.7, effort: 0.1, vib: 0.05, glide: 0.2 }), 1], [nz(0.4, hump(0.1, 0.4), sweep(1500, 260, 0.4), 0.8), 0.35, 3.1], [glass(1174, 1.6, 0.006), 0.05, 3.1])) },
  vigilIdle: { n: 3, lufs: -31, make: say(0.3, i => lay([shells(1.2, [16, 24, 12][i], k(1)), 1], [flutter(1.2, 10), 0.6])) },
  vigilWary: { n: 2, lufs: -22, make: say(0.3, i => lay([shells(0.4, 20, fade()), 0.7], [hush(0.7, [62, 64][i], 'u', { loud: swell(0.2, 0.7, 0.3), bend: pts([0, 0], [0.7, 4]) }), 0.8, 0.4])) },
  vigilSeek: { n: 3, lufs: -24, make: say(0.25, i => lay([shells(0.3, 14, fade()), 0.9], [shells(0.25, 12, fade()), 0.7, [0.6, 0.75, 0.5][i]], [hush(0.35, [62, 64, 60][i], 'u', { loud: swell(0.1, 0.35, 0.4) }), 0.6, [1.1, 1.2, 0.95][i]])) },
  vigilQuit: { n: 2, lufs: -23, make: say(0.3, i => lay([hush(1, [60, 57][i], 'u', { loud: swell(0.2, 1, 0.7), bend: fall(1, 0, -5) }), 0.8], [flutter(0.9, 22), 0.6], [shells(0.8, 18, fade(0.8)), 0.4, 0.4])) },
  vigilSong: { lufs: -26, loop: 6, make: say(0, () => lay([throats({ type: 1, d: 6.8, m: 62, vow: 'u', breath: 0.85, eff: 0.1, vib: 0.03, loud: t => 0.7 + 0.3 * Math.sin((t / 6) * 6.2832) }, [0, 7], 0.6, 0), 0.6], [throats({ type: 1, d: 6.8, m: 65, vow: 'u', breath: 0.9, eff: 0.08, vib: 0.03, loud: t => 0.6 + 0.4 * Math.sin((t / 6) * 6.2832 + 2) }, [0, 5], 0.6, 0), 0.4], [flutter(6.8, 260), 0.8], [nz(6.8, t => 0.5 + 0.2 * Math.sin(t * 9.42), k(420), 0.6), 0.3])) },
};
// ───── the Shroud Topman. Canvas, from a rustle to a topsail taken aback; a man's breath drawn through it; his chain; and the call the boatswain piped him aloft with
const // low note, high note, and the finger shaken between them. There is water in it, and cloth over it
  piped = (d, f, env, wet = 0.3) => lpf(lay([tone(d, env, f, 0.12, 0.03), 0.8], [nz(d, env, f, 14), 0.55], [bubbles(d, Math.round(d * 26 * wet), 900, 1900, k(1)), 0.12 * wet]), 3000),
  warble = (t, r = 19, w = 0.05) => 1 + w * Math.sin(t * r * 6.283),
  // what is said in there
  sewn = (d, m, vow, o) => lay([hpf(lpf(one(throats({ type: 2, d, m, vow, breath: 0.6, eff: 0.6, size: 1.04, wet: 0.2, ...o }, [0, 0.3], 0.15)), 1050), 90), 1], [cloth(d, t => (0.35 + 0.3 * Math.sin(t * 61)) * hump(0.4, d)(t), 0.4), 0.45]),
  // the cloth goes in at his mouth, flutters, and holds
  sucks = (d, g = 1) => lay([inhale(d, g, 1.05), 0.8], [cloth(d, t => hump(0.7, d, 1.4)(t) * (0.5 + 0.5 * Math.sin(t * (30 + 50 * (t / d)) * 6.283 * 0.5)), 0.25), 0.8], [nz(0.05, dec(0.03, 0.001), k(700), 0.8), 0.5, d - 0.06]),
  // a sail fills with a clap
  crackd = (s = 1, f = 1) => lay([nz(0.05 * s, dec(0.03 * s, 0.0003), k(1900 * f), 0.6), 1], [thump(86 * f, 0.16 * s, 0.8), 0.9], [cloth(0.5 * s, hump(0.1, 0.5 * s), 0.25), 0.9], [whoosh(0.4 * s, 700 * f, 110, 0.2, 0.9, 1.3), 0.6]),
  links = (d, n, dens, s0 = 0.5, s1 = 1.1) => lay([rattle('iron', d, n, s0, s1, dens, 0.0004), 1], [rattle('iron', d, Math.ceil(n / 3), 1.4, 2.2, dens, 0.0009), 0.5]);
const topman = {
  topmanPipe: { n: 3, lufs: -14, far: true, make: say(0.35, i => { const d = [1.0, 1.1, 0.95][i], a = 0.26, lo = [1240, 1180, 1290][i], hi = lo * 1.5; return piped(d, t => (t < a ? lo * (1 + 0.02 * Math.sin(t * 40)) : t < a + 0.1 ? lo + (hi - lo) * ((t - a) / 0.1) : hi * warble(t, 17 + i * 2, 0.055) * (1 + 0.1 * Math.max(0, (t - 0.7) / 0.3))), t => Math.min(1, t / 0.03) * (t < a ? 0.6 : 0.6 + 0.4 * (t / d)) * Math.min(1, (d - t) / 0.02)); }) },
  topmanBreath: { n: 4, lufs: -20, make: say(0.16, i => lay([sucks([0.85, 0.7, 1.0, 0.78][i]), 1], [exhale([0.7, 0.6, 0.8, 0.64][i], 0.7, 1), 0.4, [0.95, 0.8, 1.1, 0.88][i]])) },
  topmanFlap: { n: 5, lufs: -12, make: say(0.14, i => crackd([1, 0.8, 1.2, 0.9, 1.1][i], [1, 1.2, 0.85, 1.1, 0.92][i])) },
  topmanSweep: { n: 4, lufs: -14, make: say(0.12, i => { const d = [0.6, 0.52, 0.68, 0.56][i]; return lay([whoosh(d, [1500, 1800, 1300, 1650][i], 120, 0.55, 1, 1.5), 1], [cloth(d, t => hump(0.55, d, 1.3)(t) * (0.5 + 0.5 * Math.sin(t * [26, 33, 21, 29][i] * 6.283)), 0.2), 1], [rope(d, sweep(60, 240, d), hump(0.6, d)), 0.3]); }) },
  topmanDrag: { n: 3, lufs: -15, make: say(0.12, i => { const d = [0.7, 0.6, 0.8][i]; return lay([links(d, [16, 13, 19][i], hump(0.5, d)), 1], [whoosh(d, 900, 120, 0.5, 0.8, 1.3), 0.6], [grains(d, 18, 500, 2600, 2, hump(0.5, d)), 0.35]); }) },
  topmanHeave: { n: 4, lufs: -15, make: say(0.1, i => { const d = [0.46, 0.4, 0.52, 0.44][i]; return lay([whoosh(d, [900, 1100, 800, 1000][i], 90, 0.55, 1.3, 1.8), 1], [links(d, 12, k(1), 0.7, 1.3), 0.5], [tone(d, t => Math.max(0, hump(0.5, d)(Math.min(t, d))) || 0, sweep(70, [130, 150, 118, 140][i], d), 0.3), 0.5]); }) },
  topmanShot: { n: 3, lufs: -9, make: say(0.2, i => lay([thump([52, 46, 58][i], 0.42, 1), 1.1], [knock('stone', [2.6, 3, 2.3][i], 0.0009), 0.9], [knock('iron', [2.4, 2.1, 2.8][i], 0.0007), 0.6], [links(0.5, 9, fade(1.6), 0.7, 1.4), 0.5, 0.03], [grains(0.8, 34, 400, 2600, 2, fade(1.6)), 0.45, 0.02])) },
  topmanSnag: { n: 3, lufs: -13, make: say(0.12, i => lay([links([0.5, 0.42, 0.6][i], [12, 10, 15][i], fade(1.4)), 1], [bank(slip(0.4, sweep(160, 40, 0.4), fade(1.2), 0.4), matter('iron', 1.3), 0.6), 0.5], [knock('iron', [1.7, 1.5, 2][i], 0.0005), 0.8, 0.02])) },
  topmanSmother: { n: 2, lufs: -13, make: say(0.12, i => lay([cloth(0.9, hump(0.2, 0.9), 0.3), 1.1], [crackd(0.9, 0.7), 0.5], [lpf(whoosh(0.9, 900, 70, 0.3, 0.8, 1.4), 700), 0.9], [sewn(0.7, [40, 42][i], 'um', { eff: 0.3, loud: swell(0.2, 0.7, 0.4) }), 0.5, 0.25])) },
  // fire that burns nothing
  topmanSpark: { n: 3, lufs: -20, make: say(0.14, i => lay([rattle('glass', 0.8, 26, 0.3, 0.7, rise(), 0.0002), 0.35], [nz(0.8, t => (K.rn() < 0.3 ? 1 : 0.25) * swell(0.3, 0.8, 0.2)(t), k(6200), 0.9), 0.6], [tone(0.8, swell(0.4, 0.8, 0.2), t => [118, 126, 110][i] * (1 + 0.004 * Math.sin(t * 300)), 0.7, 0.5), 0.3])) },
  topmanBolt: { n: 3, lufs: -10, make: say(0.3, i => lay([nz(0.03, dec(0.014, 0.0002), k(5200), 0.5), 1.1], [nz(0.35, dec(0.12, 0.0004), sweep(3800, 500, 0.35), 0.6), 0.9], [thump([72, 64, 80][i], 0.3, 1.1), 0.9], [rattle('glass', 0.4, 12, 0.3, 0.6, fade(2), 0.0002), 0.3, 0.02], [nz(0.9, dec(0.7, 0.003), k(210), 0.6), 0.5, 0.02])) },
  // the chain parts. For the first time there is nothing in his voice but air; and somebody pipes him over the side
  topmanFree: { n: 1, lufs: -12, far: true, make: say(0.5, () => lay([knock('iron', 1.5, 0.0004), 1], [links(0.9, 18, fade(1.2), 0.6, 1.4), 0.8, 0.01], [thump(58, 0.4, 0.9), 0.8, 0.12], [exhale(2.2, 1, 1.1), 0.7, 0.5], [crackd(1.4, 0.7), 0.6, 0.8],
    [piped(3.4, t => (t < 0.8 ? 1180 : t < 1.0 ? 1180 + 590 * ((t - 0.8) / 0.2) : t < 2.4 ? 1770 * warble(t, 8, 0.006) : 1770 - 590 * Math.min(1, (t - 2.4) / 0.35)), t => 0.8 * Math.min(1, t / 0.12) * Math.min(1, (3.4 - t) / 0.7), 0.1), 0.5, 1.5])) },
  topmanFall: { n: 2, lufs: -14, make: say(0.14, i => lay([cloth(0.8, hump(0.12, 0.8), 0.4), 1], [thump([64, 58][i], 0.24, 0.8), 0.9], [knock('flesh', 2.4, 0.004), 0.6], [links(0.5, 8, fade(1.4)), 0.5, 0.05])) },
  topmanStep: { n: 5, lufs: -24, make: say(0.08, i => lay([knock('flesh', [1.2, 1, 1.4, 1.1, 1.3][i], 0.004), 0.8], [cloth([0.3, 0.26, 0.34, 0.28, 0.32][i], hump(0.4, 0.3), 0.3), 0.9])) },
  topmanNotice: { n: 2, lufs: -14, make: say(0.2, i => lay([sucks(1.25, 1.2), 1.1], [sewn(0.8, [43, 41][i], ['uo', 'oa'][i], { bend: pts([0, -3], [0.4, 0], [0.8, 3]), loud: swell(0.2, 0.8, 0.3) }), 0.7, 1.1], [creak(1.2, 1.1, sweep(18, 60, 1.2), rise()), 0.4, 0.3])) },
  topmanWind: { n: 3, lufs: -19, make: say(0.12, i => sucks([0.5, 0.6, 0.44][i], 1.1)) },
  topmanAtk: { n: 4, lufs: -16, make: say(0.12, i => { const d = [0.4, 0.5, 0.34, 0.44][i]; return lay([sewn(d, [46, 44, 48, 45][i], ['ua', 'oa', 'ue', 'ao'][i], { bend: arc(2, 4, 6, d), loud: swell(0.03, d, 0.5), eff: 0.9 }), 1], [exhale(d, 0.8, 1), 0.4]); }) },
  topmanHeavy: { n: 3, lufs: -14, make: say(0.14, i => { const d = [0.8, 0.95, 0.7][i]; return lay([sewn(d, [40, 38, 42][i], ['uoa', 'uao', 'oau'][i], { bend: arc(3, 5, 7, d), loud: swell(0.08, d, 0.5), eff: 1 }), 1], [exhale(d, 0.9, 1.1), 0.4]); }) },
  topmanHurt: { n: 4, lufs: -14, make: say(0.12, i => { const d = [0.4, 0.3, 0.5, 0.36][i]; return lay([sewn(d, [50, 53, 48, 51][i], ['a', 'eu', 'oa', 'e'][i], { bend: fall(d, [5, 7, 4, 6][i], -5), loud: swell(0.015, d, 0.6), eff: 1 }), 1], [cloth(d, hump(0.2, d), 0.2), 0.6]); }) },
  topmanStagger: { n: 2, lufs: -13, make: say(0.16, i => { const d = [1.2, 1.0][i]; return lay([crackd(1.1, 0.8), 0.7], [sewn(d, [47, 49][i], ['auo', 'oeu'][i], { bend: pts([0, 6], [d * 0.3, 0], [d, -8]), loud: swell(0.03, d, 0.7), eff: 1 }), 1], [cloth(d, hump(0.3, d), 0.4), 0.5]); }) },
  topmanDie: { n: 2, lufs: -13, make: say(0.25, i => lay([sewn(1.4, [46, 44][i], 'aou', { bend: pts([0, 5], [0.4, 0], [1.4, -10]), loud: swell(0.03, 1.4, 0.7), eff: 0.9 }), 1], [cloth(1.6, hump(0.35, 1.6), 0.4), 0.7, 0.3], [exhale(2.0, 1, 1.1), 0.7, 1.2], [links(0.7, 9, fade(1.4)), 0.4, 0.9])) },
  // in, and out. It might be the wind
  topmanIdle: { n: 3, lufs: -30, make: say(0.18, i => lay([sucks([1.4, 1.7, 1.2][i], 0.8), 0.8], [exhale([1.4, 1.6, 1.3][i], 0.7, 1.1), 0.6, [1.6, 1.9, 1.4][i]], [creak(1.6, 1.2, sweep(9, 20, 1.6), hump(0.5, 1.6)), 0.35, 0.8], [links(1.4, 4, k(1), 0.6, 1), 0.2, 1])) },
  topmanWary: { n: 2, lufs: -21, make: say(0.16, i => lay([sucks([0.55, 0.65][i], 1), 1], [creak(0.6, 1.1, sweep(20, 60, 0.6), rise()), 0.5, 0.5])) },
  topmanSeek: { n: 3, lufs: -22, make: say(0.2, i => piped([0.5, 0.6, 0.42][i], t => [1180, 1120, 1240][i] * (1 + 0.24 * Math.max(0, t - 0.2)), t => Math.min(1, t / 0.05) * Math.min(1, ([0.5, 0.6, 0.42][i] - t) / 0.12), 0.5)) },
  topmanQuit: { n: 2, lufs: -22, make: say(0.18, i => lay([exhale([1.1, 1.3][i], 1, 1.1), 0.8], [cloth(0.9, hump(0.4, 0.9), 0.3), 0.6, 0.3], [creak(0.7, 1.2, sweep(40, 12, 0.7), fade()), 0.4, 0.7])) },
  topmanRush: { lufs: -15, loop: 1.4, make: say(0, () => again(1.4, 1.4, d => lay([nz(d, k(0.85), t => 760 + 160 * Math.sin(t * 17.95), 0.6), 1], [cloth(d, t => 0.5 + 0.5 * Math.sin(t * 130), 0.15), 0.9]))) },
  topmanWhirl: { lufs: -15, loop: 1.248, make: say(0, () => again(1.248, 1.248, d => lay([nz(d, t => 0.25 + 0.75 * Math.abs(Math.sin(t * 5.034)) ** 2, t => 420 + 520 * Math.abs(Math.sin(t * 5.034)), 0.8), 1], [links(d, 22, k(1), 0.6, 1.2), 0.4], [tone(d, t => Math.abs(Math.sin(t * 5.034)) ** 3, k(92), 0.4), 0.4]))) },
  topmanChain: { lufs: -21, loop: 1.6, make: say(0, () => again(1.6, 1.6, d => links(d, 26, k(1)))) },
};
// ───── the Chapel of Ease. Forty people's worth of timber on the shoulders of twelve, who sing so as to keep in step; a Clerk; and one bell
const HYMN = [['mf d4/2 f4/1 e4/1 | d4/2 a4/2 | g4/1 f4/1 e4/2 | d4/4', 1], ['mf a3/2 d4/1 c4/1 | a3/2 d4/2 | d4/1 d4/1 c4/2 | a3/4', 1], ['mf f3/2 a3/1 g3/1 | f3/2 f3/2 | bb3/1 a3/1 g3/2 | f3/4', 2], ['f d3/2 d3/1 a2/1 | d3/2 d3/2 | g2/1 d3/1 a2/2 | d2/4', 3]],
  // sung under a load, with the head bowed. n voices to a part
  choir = (parts, bpm, vow, n = 2, o = {}, tail = 0.6) => norm(parts.flatMap(([l, type], j) => Array.from({ length: n }, (_, i) => [sing(score(l, bpm), { type, vow: vow[(i + j) % vow.length], effort: 0.5, breath: 0.3, tune: 0.22, vib: 0.12, glide: 0.09, size: rr(0.94, 1.08), ...o }, tail), rr(0.7, 1), rr(0, 0.05)])).reduce((x, [y, g, at]) => addb(x, y, g, at), new Float32Array(0))),
  timbers = (d, n = 1) => lay([creak(d, 2.6 * n, sweep(7, 19, d), hump(0.5, d), 0.3), 1], [creak(d, 1.7 * n, sweep(13, 31, d), hump(0.35, d), 0.3), 0.7, 0.08], [rope(d, sweep(18, 40, d), hump(0.5, d)), 0.4]),
  beam = (s, f) => lay([knock('hollow', 2.6 * s, 0.002), 1], [knock('wood', 2.2 * s, 0.0012), 0.8], [thump(f, 0.28 * s, 0.8), 1]),
  tolled = (f, d, k = 1) => lay([bell(f, d, 0.0011, 0.0016, 1.1), 1], [bell(f * 2.004, d * 0.6, 0.0007, 0.001, 1), 0.3 * k], [knock('iron', 2.6, 0.0011), 0.25]),
  // an old man who has said the same word ten thousand times
  clerk = (d, m, vow, o) => hpf(lpf(one(throats({ type: 3, d, m, vow, breath: 0.22, eff: 0.75, size: 0.98, wet: 0.1, vib: 0.35, ...o }, [0], 0.05)), 3200), 110),
  crowd = (d, vow, n, o) => norm(Array.from({ length: n }, (_, i) => [one(throats({ type: i % 3 ? 2 : 1, d: d * rr(0.7, 1), m: rr(43, 62), vow: vow[i % vow.length], breath: 0.55, eff: 0.6, size: rr(0.85, 1.1), wet: 0.2, ...o }, [0], 0.05)), rr(0.4, 1), rr(0, d * 0.25)]).reduce((x, [y, g, at]) => addb(x, y, g, at), new Float32Array(0)));
const chapel = {
  chapelHymn: { lufs: -21, loop: 14.545, make: say(0.35, () => again(14.545, 14.545, () => lpf(choir(HYMN, 66, ['uoa', 'oau', 'ouo'], 2, {}, 1.4), 2300))) },
  chapelTread: { n: 6, lufs: -19, make: say(0.12, i => lay([thump([74, 66, 82, 70, 78, 62][i], 0.16, 0.7), 1], [knock('flesh', [2, 2.4, 1.8, 2.2, 1.9, 2.5][i], 0.004), 0.7], [silt2(0.24, i), 0.6], [knock('hollow', 2.4, 0.004), 0.25, 0.03])) },
  chapelKnock: { n: 4, lufs: -11, far: true, make: say(0.3, i => lay([knock('wood', [1.7, 1.8, 1.62, 1.74][i], 0.0005), 1], [knock('hollow', [2.2, 2.4, 2.1, 2.3][i], 0.0009), 1], [thump([104, 98, 110, 101][i], 0.15, 0.6), 0.7], [knock('iron', 1.1, 0.0004), 0.3])) },
  chapelStamp: { n: 3, lufs: -10, make: say(0.2, i => lay([beam(1.2, [48, 44, 53][i]), 1], [thump([42, 38, 47][i], 0.5, 1), 1], [crowd(0.4, ['u', 'o'], 5, { eff: 0.9, loud: swell(0.02, 0.4, 0.6) }), 0.5], [grains(0.8, 30, 380, 2400, 2, fade(1.6)), 0.4, 0.02])) },
  chapelCrash: { n: 2, lufs: -7, far: true, make: say(0.4, i => lay([thump([34, 38][i], 1.1, 1.2), 1.2], [beam(1.9, 41), 1], [rattle('wood', 1.8, 46, 0.7, 2.4, fade(1.5), 0.001), 0.9, 0.02], [timbers(2.0, 1.2), 0.8, 0.15], [rattle('glass', 1.2, 24, 0.5, 1.6, fade(1.8), 0.0003), 0.35, 0.08], [grains(1.8, 70, 260, 1900, 2, fade(1.4)), 0.5, 0.03])) },
  chapelGrasp: { n: 3, lufs: -14, make: say(0.14, i => lay([crowd(0.8, ['ao', 'ue', 'oa'], 7, { loud: swell(0.15, 0.8, 0.4), bend: arc(2, 4, 3, 0.8) }), 1], [cloth(0.6, hump(0.25, 0.6), 0.6), 0.8], [knock('flesh', [1.6, 1.4, 1.8][i], 0.003), 0.8, 0.05], [knock('flesh', 1.3, 0.003), 0.6, 0.16])) },
  chapelCreak: { n: 5, lufs: -18, make: say(0.2, i => timbers([1.1, 0.9, 1.4, 1.2, 0.8][i], [1, 0.8, 1.2, 0.9, 1.1][i])) },
  chapelGroan: { lufs: -21, loop: 5.2, make: say(0.25, () => again(5.2, 5.2, d => lay([creak(d, 2.8, k(9), t => 0.35 + 0.65 * Math.abs(Math.sin((t * Math.PI) / 1.3)), 0.35), 1], [creak(d, 1.8, k(15), t => 0.2 + 0.8 * Math.abs(Math.sin((t * Math.PI) / 1.3 + 0.9)), 0.3), 0.7], [rope(d, k(24), k(0.6)), 0.4]))) },
  chapelOil: { n: 3, lufs: -16, make: say(0.12, i => lay([knock('wood', 1.3, 0.001), 0.6], [knock('hollow', [0.7, 0.8, 0.64][i], 0.0006), 0.8, 0.04], [whoosh(0.5, 1300, 200, 0.4, 0.9, 1.4), 0.8, 0.06], [bubbles(0.4, 9, 300, 900, k(1)), 0.4, 0.05])) },
  chapelFlames: { n: 3, lufs: -13, make: say(0.16, i => lay([knock('hollow', 0.7, 0.0005), 0.7], [rattle('glass', 0.5, 16, 0.4, 1.5, fade(2), 0.0003), 0.7, 0.01], [nz(1.2, hump(0.12, 1.2, 0.7), sweep([420, 380, 480][i], 160, 1.2), 0.6), 1.1, 0.04], [grains(1.0, 26, 900, 4200, 2, fade(1.2)), 0.3, 0.1])) },
  chapelBurns: { lufs: -23, loop: 2.4, make: say(0.1, () => again(2.4, 2.4, d => lay([nz(d, t => 0.6 + 0.25 * Math.sin(t * 7.85) + 0.15 * Math.sin(t * 20.9), k(320), 0.5), 1], [grains(d, 60, 900, 4600, 2, k(1)), 0.35]))) },
  chapelBell: { n: 2, lufs: -12, far: true, make: say(0.4, i => tolled([392, 390][i], [3.4, 3.1][i])) },
  chapelCoins: { n: 3, lufs: -17, make: say(0.12, i => lay([rattle('shell', 0.5, [12, 9, 15][i], 0.25, 0.6, fade(1.4), 0.0002), 1], [cloth(0.4, hump(0.2, 0.4), 0.2), 0.5], [bell([2350, 2600, 2180][i], 0.5, 0.0001, 0.001), 0.25, 0.05])) },
  // the word that he is there to say
  chapelAmen: { n: 3, lufs: -12, make: say(0.35, i => { const m = [43, 41, 44][i], a = [0.7, 0.8, 0.62][i], b = [1.1, 1.3, 1.0][i]; return lay([clerk(a, m + 3, 'a', { loud: swell(0.08, a, 0.2), bend: pts([0, -1], [0.15, 0], [a, -1]) }), 0.9], [clerk(b, m, 'eum', { loud: swell(0.03, b, 0.7), bend: pts([0, 1], [0.2, 0], [b, -1]) }), 1, a - 0.05], [choir([['mf d4/1 d4/1.6', 1], ['mf g3/1 a3/1.6', 2], ['mf g2/1 d3/1.6', 3]], 84, ['ae', 'ao'], 1, { breath: 0.45 }, 0.6), 0.45, 0.2]); }) },
  chapelBook: { n: 2, lufs: -13, make: say(0.16, i => lay([knock('wood', [1.4, 1.5][i], 0.0011), 1], [knock('flesh', 1.6, 0.0016), 0.7], [nz(0.2, dec(0.09, 0.001), k(900), 0.6), 0.7], [thump(96, 0.16, 0.6), 0.6])) },
  // he stops in the middle of a word
  chapelClerk: { n: 1, lufs: -13, make: say(0.4, () => lay([clerk(0.9, 45, 'ae', { loud: swell(0.05, 0.9, 0.15), bend: pts([0, 0], [0.6, 2], [0.9, -4]), eff: 1 }), 1], [exhale(1.4, 0.9, 1), 0.6, 0.85], [knock('flesh', 1.9, 0.004), 0.8, 1.3], [knock('wood', 1.3, 0.002), 0.6, 1.33], [knock('wood', 1.7, 0.0006), 0.5, 1.7], [rattle('wood', 0.6, 5, 1, 1.6, fade(1.2), 0.001), 0.3, 1.8])) },
  chapelDoor: { n: 4, lufs: -9, far: true, make: say(0.35, i => lay([knock('iron', [2.2, 2.1, 2.35, 2.25][i], 0.0005), 0.8], [knock('hollow', [3, 3.2, 2.9, 3.1][i], 0.0011), 1.2], [thump([70, 66, 74, 68][i], 0.34, 0.9), 1.1], [knock('wood', 2.4, 0.001), 0.7])) },
  chapelBoards: { n: 3, lufs: -15, make: say(0.14, i => lay([beam([0.8, 0.9, 0.72][i], [84, 78, 92][i]), 1], [creak(0.4, 1.8, sweep(30, 12, 0.4), fade()), 0.4, 0.05])) },
  chapelStaff: { n: 4, lufs: -16, make: say(0.1, i => lay([whoosh([0.4, 0.34, 0.46, 0.37][i], [1700, 2100, 1450, 1850][i], 220, 0.6, 1.1, 1.7), 1], [cloth(0.35, hump(0.4, 0.35), 0.2), 0.7])) },
  // and all the people said it, and it was over
  chapelRest: { n: 1, lufs: -13, far: true, make: say(0.6, () => lay([lpf(choir([['mf g4/2 f#4/1 g4/1 | a4/6', 1], ['mf d4/2 d4/2 | d4/6', 1], ['mf bb3/2 a3/2 | f#3/6', 2], ['f g2/2 g2/2 | d3/6', 3]], 60, ['ao', 'aeo', 'oa'], 2, { effort: 0.35, breath: 0.35 }, 1.6), 2700), 1, 0.7], [timbers(3.4, 1.1), 0.5, 1.4], [tolled(392, 4.2), 0.35, 7.2], [beam(1.4, 46), 0.6, 4.6], [exhale(2.4, 1, 1.1), 0.5, 9.2])) },
  chapelFalls: { n: 1, lufs: -9, far: true, make: say(0.4, () => lay([crowd(1.6, ['aoe', 'eao', 'oau'], 10, { eff: 1, loud: swell(0.06, 1.6, 0.4), bend: pts([0, 6], [0.4, 2], [1.6, -8]) }), 1], [timbers(1.7, 1.3), 1], [tolled(392, 2.8), 0.5, 0.35], [rattle('wood', 1.4, 24, 0.9, 2, rise(), 0.001), 0.6])) },
  chapelFall: { n: 2, lufs: -12, make: say(0.3, i => beam([1.6, 1.8][i], [46, 42][i])) },
  chapelStep: { n: 3, lufs: -24, make: say(0.1, i => lay([thump([72, 80, 66][i], 0.12, 0.6), 1], [cloth(0.2, hump(0.4, 0.2), 0.6), 0.5])) },
  chapelNotice: { n: 1, lufs: -14, make: say(0.35, () => lay([crowd(0.9, ['ue', 'oa', 'eu'], 8, { loud: swell(0.25, 0.9, 0.25), breath: 0.7, bend: arc(1, 3, 2, 0.9) }), 0.9, 0.9], [clerk(0.5, 46, 'ao', { loud: swell(0.05, 0.5, 0.4) }), 0.8, 0.25], [timbers(0.9), 0.5, 0.6])) },
  chapelWind: { n: 3, lufs: -17, make: say(0.2, i => lay([crowd(0.5, ['u', 'o', 'a'], 6, { breath: 0.9, eff: 0.2, loud: swell(0.35, 0.5, 0.1) }), 0.8], [timbers([0.6, 0.7, 0.54][i], 0.9), 0.7])) },
  chapelAtk: { n: 4, lufs: -14, make: say(0.2, i => { const d = [0.5, 0.62, 0.44, 0.56][i]; return lay([crowd(d, [['oa', 'ao', 'ue'], ['ou', 'oa', 'uo'], ['a', 'o', 'e'], ['uo', 'ao', 'oe']][i], 8, { eff: 0.95, loud: swell(0.04, d, 0.5), bend: arc(2, 4, 5, d) }), 1], [clerk(d, [48, 46, 50, 47][i], ['o', 'a', 'e', 'o'][i], { loud: swell(0.03, d, 0.5) }), 0.5]); }) },
  chapelHeavy: { n: 2, lufs: -12, make: say(0.25, i => { const d = [0.95, 1.1][i]; return lay([crowd(d, ['uoa', 'oau', 'aou'], 9, { eff: 1, loud: swell(0.1, d, 0.5), bend: arc(3, 5, 7, d) }), 1], [clerk(d, [45, 43][i], 'ao', { loud: swell(0.05, d, 0.5) }), 0.5], [timbers(d, 1.1), 0.5]); }) },
  chapelHurt: { n: 4, lufs: -14, make: say(0.18, i => { const d = [0.4, 0.32, 0.5, 0.36][i]; return crowd(d, [['a', 'eu'], ['e', 'oa'], ['ao', 'e'], ['ue', 'a']][i], 4, { eff: 1, loud: swell(0.015, d, 0.6), bend: fall(d, 6, -5) }); }) },
  chapelStagger: { n: 1, lufs: -11, make: say(0.35, () => lay([crowd(1.7, ['auo', 'oeu', 'eao'], 10, { eff: 0.9, loud: swell(0.05, 1.7, 0.6), bend: pts([0, 5], [0.5, 0], [1.7, -7]) }), 1], [timbers(1.8, 1.3), 0.9, 0.1], [beam(1.3, 48), 0.7, 0.9], [tolled(392, 2), 0.25, 0.5])) },
  chapelDie: { n: 1, lufs: -14, make: say(0.35, () => crowd(1.6, ['aou', 'eau', 'uao'], 8, { eff: 0.8, loud: swell(0.05, 1.6, 0.7), bend: pts([0, 4], [0.5, 0], [1.6, -9]) })) },
  chapelIdle: { n: 2, lufs: -28, make: say(0.3, i => lay([timbers([1.6, 2][i]), 0.7], [exhale(1.4, 0.7, 1), 0.4, 0.5], [knock('wood', 1.7, 0.003), 0.25, 1.1])) },
  chapelWary: { n: 1, lufs: -18, make: say(0.3, () => lay([crowd(0.7, ['u', 'ue'], 5, { breath: 0.8, eff: 0.3, loud: swell(0.2, 0.7, 0.3), bend: arc(0, 3, 3, 0.7) }), 1], [timbers(0.7), 0.5])) },
  chapelSeek: { n: 2, lufs: -20, make: say(0.3, i => clerk([0.7, 0.6][i], [45, 47][i], ['eo', 'oe'][i], { loud: swell(0.08, 0.7, 0.3), bend: pts([0, 0], [0.6, 4]) })) },
  chapelQuit: { n: 1, lufs: -20, make: say(0.3, () => lay([crowd(1.0, ['uo', 'u'], 6, { breath: 0.8, eff: 0.2, loud: swell(0.1, 1, 0.6), bend: fall(1, 1, -4) }), 1], [timbers(1), 0.5, 0.3])) },
};
// ───── the Wether. A bell out of a ship, small and very clear, that is heard before it is seen; hooves that ask first; and the voice of an animal that has long had nobody to call to
const quake = (x, r = 7, dep = 0.6) => x.map((v, i) => { const t = i / 44100; return v * (1 - dep * (0.5 + 0.5 * Math.sin(6.2832 * t * r + 1.6 * Math.sin(t * 5)))); }),
  bleat = (d, m, vow, o, r = 7.4, dep = 0.62) => quake(hpf(lpf(one(throats({ d, m, vow, breath: 0.35, eff: 0.62, size: 1.32, ...o }, [0, 0.4], 0.12)), 2900), 75), r, dep),
  hoofed = (s = 1, hard = 0.0009) => lay([knock('wood', 0.8 * s, hard), 1], [knock('hollow', 0.7 * s, hard * 1.4), 0.6], [nz(0.05, dec(0.02, 0.0006), k(1900 / s), 0.8), 0.45], [thump(120 / s, 0.09, 0.4), 0.5]),
  FOB = 1108;
const wether = {
  wetherBell: { n: 3, lufs: -20, far: true, make: say(0.55, i => lay([bell(FOB * [1, 1.003, 0.997][i], [2.6, 2.2, 2.9][i], [0.0005, 0.0009, 0.0007][i], 0.0011, 1.1), 1], [knock('iron', 0.5, 0.0004), 0.12])) },
  wetherCracked: { n: 3, lufs: -17, far: true, make: say(0.45, i => lay([cracked(FOB * [0.94, 0.937, 0.944][i], [0.9, 0.7, 1.1][i], 0.0005, 0.45), 1], [cracked(FOB * 0.571, 0.5, 0.0009, 0.6), 0.45], [knock('iron', 0.6, 0.0003), 0.3])) },
  wetherCracks: { n: 1, lufs: -11, far: true, make: say(0.5, () => lay([knock('iron', 1.1, 0.0002), 1], [cracked(FOB * 0.95, 1.7, 0.0003, 0.6), 0.9, 0.012], [nz(0.05, dec(0.02, 0.0002), k(4300), 0.8), 0.8], [bell(FOB * 0.94, 1.4, 0.0005, 0.02), 0.4, 0.02], [creak(0.5, 0.5, sweep(160, 40, 0.5), fade(1.6), 0.4), 0.25, 0.05])) },
  wetherBleat: { n: 3, lufs: -17, far: true, make: say(0.5, i => { const d = [1.5, 1.15, 1.8][i]; return bleat(d, [45, 47, 44][i], ['e', 'ea', 'ae'][i], { loud: swell(0.12, d, 0.5), bend: pts([0, -3], [d * 0.2, 1], [d * 0.7, 0], [d, -4]) }, [7.4, 8.1, 6.8][i]); }) },
  wetherHum: { n: 1, lufs: -20, make: say(0.3, () => lay([quake(lpf(one(throats({ d: 3.4, m: 37, vow: 'om', breath: 0.3, eff: 0.3, size: 1.5, loud: swell(0.7, 3.4, 1.2) }, [0, 0.2], 0.25)), 700), 3.1, 0.3), 1], [grains(3.2, 40, 1400, 5200, 2, hump(0.4, 3.2)), 0.12], [bell(FOB, 2.4, 0.0016, 0.001, 0.7), 0.1, 0.5])) },
  wetherScrape: { n: 3, lufs: -17, make: say(0.14, i => lay([silt(0.5, hump(0.3, 0.5, 0.8), sweep([1500, 1250, 1700][i], 620, 0.5), 1), 1], [hoofed([1, 1.1, 0.94][i]), 0.6], [rattle('stone', 0.5, [9, 7, 11][i], 0.25, 0.7, fade(1.2), 0.0006), 0.5, 0.08])) },
  wetherTap: { n: 4, lufs: -24, make: say(0.12, i => hoofed([0.72, 0.8, 0.66, 0.76][i], [0.0012, 0.0008, 0.001, 0.0014][i])) },
  wetherStep: { n: 5, lufs: -23, make: say(0.12, i => lay([hoofed([1, 1.08, 0.94, 1.04, 0.9][i], 0.0018), 1], [silt(0.2, dec(0.09, 0.004), k([800, 700, 900, 760, 860][i])), 0.45, 0.01])) },
  wetherStamp: { n: 3, lufs: -10, make: say(0.18, i => lay([hoofed([1.6, 1.75, 1.5][i], 0.0005), 1], [hoofed([1.5, 1.4, 1.62][i], 0.0006), 0.9, [0.022, 0.03, 0.016][i]], [thump([58, 52, 63][i], 0.42, 0.9), 1.1], [grains(0.6, 34, 420, 2600, 2, fade(1.5)), 0.4, 0.02])) },
  wetherToss: { n: 3, lufs: -16, make: say(0.1, i => lay([whoosh([0.42, 0.36, 0.48][i], [900, 1100, 780][i], 170, 0.55, 1, 1.6), 1], [cloth(0.4, hump(0.5, 0.4), 0.4), 0.5], [cracked(FOB * 0.94, 0.3, 0.0008, 0.5), 0.12, 0.1])) },
  wetherLunge: { n: 2, lufs: -15, make: say(0.12, i => lay([whoosh([0.7, 0.8][i], 620, 110, 0.5, 0.9, 1.4), 1], [exhale(0.6, 1, 1.4), 0.7], [cracked(FOB * 0.94, 0.4, 0.0006, 0.5), 0.2, 0.12])) },
  wetherBalk: { n: 2, lufs: -13, make: say(0.2, i => lay([silt(0.55, dec(0.24, 0.004), sweep(1500, 500, 0.55), 1), 1], [hoofed(1.4, 0.0007), 0.9], [hoofed(1.3, 0.0008), 0.8, 0.07], [rattle('stone', 0.8, 18, 0.25, 0.9, fade(1.4), 0.0006), 0.5, 0.06], [nz(0.55, hump(0.2, 0.55, 0.8), sweep(1500, 700, 0.55), 0.8), [0.8, 0.95][i], 0.42], [quake(exhale(0.6, 1, 1.5), 21, 0.6), 0.9, 0.42])) },
  wetherShed: { n: 3, lufs: -16, make: say(0.14, i => lay([cloth(0.5, hump(0.3, 0.5), 0.9), 1], [quake(whoosh(0.5, 1200, 300, 0.4, 0.8, 1.2), 17, 0.8), 0.8], [grains(0.7, 22, 1600, 6200, 3, fade(1.2)), 0.4, 0.1], [bubbles(0.4, 7, 400, 1200, fade()), 0.25, 0.1])) },
  // They are still coming
  wetherFlock: { n: 1, lufs: -11, far: true, make: say(0.6, () => { const run = hump(0.62, 4.2, 1.1), parts = [];
    for (let i = 0; i < 90; i++) { const t = 4 * Math.pow(rr(0, 1), 0.72); parts.push([hoofed(rr(0.5, 1), rr(0.0009, 0.002)), 0.35 * run(t) * rr(0.4, 1), t]); }
    for (let i = 0; i < 9; i++) { const d = rr(0.5, 1); parts.push([lpf(bleat(d, rr(50, 62), ['e', 'ae', 'ea'][i % 3], { size: rr(0.8, 1), loud: swell(0.05, d, 0.4), bend: arc(1, 2, 3, d) }, rr(8, 11)), 1700), 0.35 * rr(0.5, 1), rr(0.2, 3.2)]); }
    return lay([nz(4.2, t => run(t) * 0.8, k(120), 0.6), 1.2], [silt(4.2, run, k(700), 1), 0.6], ...parts); }) },
  wetherHooves: { lufs: -17, loop: 1.8, make: say(0.12, () => again(1.8, 1.8, d => lay([nz(d, k(0.8), k(130), 0.6), 0.8], ...Array.from({ length: 34 }, (_, i) => [hoofed(rr(0.5, 0.95), rr(0.001, 0.002)), rr(0.2, 0.5), (i / 34) * d])))) },
  wetherRush: { lufs: -14, loop: 0.92, make: say(0.12, () => again(0.92, 0.92, d => lay(...[0, 0.1, 0.23, 0.33, 0.46, 0.56, 0.69, 0.79].map((t, i) => [lay([hoofed([1.3, 1.5][i % 2], 0.0009), 1], [thump([72, 64][i % 2], 0.12, 0.7), 0.7]), [1, 0.8, 1, 0.85][i % 4], t]), [quake(nz(d, k(0.5), k(900), 0.7), 4.35, 0.8), 0.35], [cracked(FOB * 0.94, 0.3, 0.0007, 0.5), 0.12, 0.1], [cracked(FOB * 0.94, 0.3, 0.0009, 0.5), 0.09, 0.56]))) },
  wetherNotice: { n: 1, lufs: -13, make: say(0.5, () => { const d = 2.1; return lay([bleat(d, 41, 'eao', { loud: swell(0.25, d, 0.6), bend: pts([0, 2], [0.5, 6], [1.2, 1], [d, -7]), eff: 0.95 }, 6.2, 0.7), 1, 0.35], [bleat(d * 0.8, 53, 'ae', { size: 0.9, loud: swell(0.5, d, 0.4), breath: 0.8 }, 9, 0.7), 0.3, 0.7], [exhale(1.2, 1, 1.4), 0.5, 1.8]); }) },
  wetherWind: { n: 3, lufs: -19, make: say(0.12, i => { const d = [0.45, 0.55, 0.38][i]; return lay([inhale(d, 1, 1.4), 0.9], [quake(nz(d, hump(0.6, d), k([700, 620, 800][i]), 0.8), 19, 0.5), 0.4]); }) },
  wetherAtk: { n: 4, lufs: -15, make: say(0.16, i => { const d = [0.5, 0.42, 0.6, 0.46][i]; return bleat(d, [44, 46, 42, 45][i], ['ea', 'e', 'ao', 'ae'][i], { eff: 0.95, loud: swell(0.03, d, 0.5), bend: arc(2, 3, 6, d) }, [11, 12, 10, 13][i], 0.5); }) },
  wetherHeavy: { n: 2, lufs: -13, make: say(0.2, i => { const d = [0.9, 1.05][i]; return bleat(d, [40, 38][i], ['eao', 'aoe'][i], { eff: 1, loud: swell(0.05, d, 0.5), bend: arc(3, 5, 8, d) }, 9, 0.6); }) },
  wetherHurt: { n: 3, lufs: -15, make: say(0.14, i => { const d = [0.4, 0.34, 0.5][i]; return bleat(d, [51, 53, 49][i], ['e', 'i', 'ea'][i], { eff: 1, loud: swell(0.012, d, 0.6), bend: fall(d, 5, -6) }, 14, 0.45); }) },
  wetherStagger: { n: 1, lufs: -12, make: say(0.35, () => lay([bleat(1.4, 46, 'eao', { eff: 0.9, loud: swell(0.04, 1.4, 0.5), bend: pts([0, 6], [0.4, 0], [1.4, -9]) }, 8, 0.65), 1], [hoofed(1.4, 0.001), 0.6, 0.5], [hoofed(1.5, 0.001), 0.7, 0.72], [thump(66, 0.3, 0.7), 0.8, 0.8])) },
  // and for a while after that one still hears the bell, whole again
  wetherDie: { n: 1, lufs: -14, far: true, make: say(0.7, () => lay([bleat(2.2, 43, 'eaou', { eff: 0.5, breath: 0.6, loud: swell(0.1, 2.2, 0.9), bend: pts([0, 4], [0.7, 0], [2.2, -10]) }, 5.4, 0.7), 1], [thump(58, 0.4, 0.8), 0.8, 1.3], [cloth(0.9, hump(0.2, 0.9), 0.7), 0.5, 1.3], [bell(FOB, 3.4, 0.0012, 0.0009, 0.9), 0.24, 2.4], [bell(FOB, 3, 0.0016, 0.0009, 0.8), 0.12, 3.5])) },
  wetherWary: { n: 1, lufs: -21, make: say(0.3, () => lay([quake(exhale(0.8, 1, 1.4), 17, 0.6), 1], [cracked(FOB * 0.94, 0.5, 0.001, 0.5), 0.25, 0.2])) },
  wetherFall: { n: 1, lufs: -14, make: say(0.2, () => lay([thump(56, 0.4, 0.8), 1], [cloth(0.7, hump(0.12, 0.7), 0.8), 0.8], [hoofed(1.2, 0.002), 0.4, 0.1], [cracked(FOB * 0.94, 0.5, 0.0007, 0.5), 0.3, 0.05])) },
};
function silt2(d, i) { return nz(d, dec(0.09, 0.002), k([620, 540, 700, 580, 660, 510][i]), 0.6); }
function hump2(u) {
  return 0.2 + 0.8 * Math.sin(Math.min(1, u * 1.2) * Math.PI);
}

export default { foe_caulker: caulker, foe_buoyman: buoyman, foe_vigil: vigil, foe_topman: topman, foe_chapel: chapel, foe_wether: wether };
