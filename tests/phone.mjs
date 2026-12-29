// node tests/phone.mjs [-v]      the rules of the governor, each proven on a made-up phone (tests/kit/phone.mjs) against the game's real pacing. Two seconds.
// A family of phones: the card needs 9 to 14 ms for a walking picture at its full clock; one, two or three pictures may be under way; its clock follows its work quickly, lazily
// or only when it is nearly full, or does not move at all. Nobody knows which of them his phone is: a rule has to hold on all of them.
import { phone, DAY, brief, lines } from './kit/phone.mjs';
const V = process.argv.includes('-v'), fails = [];
const check = (x, why, r) => { if (!x) fails.push(why + (r ? '\n    ' + brief(r) : '')); };
const family = [];
for (const need of [9, 11, 13]) for (const pipe of [1, 2, 3]) for (const clock of ['quick', 'lazy', 'sleeper']) family.push({ need, pipe, clock });
family.push({ need: 12, pipe: 2, clock: 'fixed' }, { need: 14, pipe: 2, clock: 'quick' });
const name = o => `need ${o.need}, ${o.pipe} under way, ${o.clock}`;
// twelve fights of twenty seconds, fifty seconds apart, the sixth and the last with a great foe
const MANY = [];
for (let i = 0; i < 12; i++) MANY.push(i === 5 || i === 11 ? { great: [30 + i * 50, 56 + i * 50] } : { fight: [30 + i * 50, 50 + i * 50] });

// ── 1. In a fight the points give way first and far, the rate last; nothing is tried and nothing given up without cause; what the last fights took is given up beforehand,
// and when it is over all of it is back at once
const KEEN = 0.72; // down to here nobody can tell in a fight (tools/keen.py)
for (const o of family) {
  const hard = o.need * 1.8 * 0.67 > 15.2; // a great foe on the slowest of them is more than sixty can hold at any size: there the rate goes, last
  for (const spikes of [0, 1]) {
    const r = phone({ ...o, spikes, story: DAY }), n = name(o) + (spikes ? ', stumbling' : '');
    if (V) console.log(n + '\n  ' + brief(r));
    check(r.fight.half <= (hard ? 50 : 3), `${n}: ${r.fight.half} s of a fight at half the rate`, r);
    check(r.fight.naps === 0 && r.fight.hushes === 0, `${n}: a card was woken or the screen listened to in a fight`, r);
    check(r.fight.least >= 0.549, `${n}: fewer points than a good half`, r);
    check(r.fight.mid <= 4, `${n}: targets made anew ${r.fight.mid} times in the middle of fights`, r);
    check(r.rest.half <= 3 && r.rest.px >= 0.985 && r.rest.made === 0, `${n}: at rest ${r.rest.half} s at half the rate, ${Math.round(r.rest.px * 100)}% of the points, targets made anew ${r.rest.made} times`, r);
    // nothing without cause: a phone with room for a fight keeps every point in it
    if (o.need * 1.5 < 14) check(r.trace.every(x => x[0] > 200), `${n}: points given up in a fight there was room for: ${r.trace.map(x => x.join(' ')).join('; ')}`, r);
    if (!spikes) check(r.fight.hitch <= (hard ? 90 : 70), `${n}: ${r.fight.hitch} hitches in two minutes of fights`, r);
  }
  // …and after a few fights it is known: nothing stumbles in the middle of one any more, and a great foe finds the points given up before he comes
  const r = phone({ ...o, spikes: 0, story: MANY, secs: 640 }), late = r.trace.filter(x => x[0] > 300 && /turns a picture/.test(x[4]));
  if (V) console.log(name(o) + ', twelve fights\n  ' + brief(r));
  check(r.fight.half <= (hard ? 60 : 5) && r.fight.naps + r.fight.hushes === 0, `${name(o)}, twelve fights: the rate gave way`, r);
  check(late.length <= 1, `${name(o)}: still finding out in the middle of fights after five minutes: ${late.map(x => x.join(' ')).join('; ')}`, r);
  check(r.fight.mid <= 4, `${name(o)}: targets made anew ${r.fight.mid} times in the middle of twelve fights`, r);
  check(r.rest.px >= 0.985, `${name(o)}, twelve fights: at rest ${Math.round(r.rest.px * 100)}% of the points`, r);
  // nothing is given up beforehand that nobody had to give: below what a keen eye tells only where a fight went there
  const pre = r.trace.filter(x => /beforehand/.test(x[4]) && parseFloat(x[2].slice(3)) < KEEN - 0.01), had = r.trace.some(x => /turns a picture/.test(x[4]) && parseFloat(x[2].slice(3)) < KEEN - 0.01);
  check(!pre.length || had, `${name(o)}: went below what a keen eye tells by itself`, r);
}
// ── 2. What it learned is there at the next start
{
  const a = phone({ need: 13, pipe: 2, spikes: 0, story: MANY, secs: 640 }), b = phone({ need: 13, pipe: 2, spikes: 0, story: DAY, store: a.store });
  check(a.store['hadal.fight'], 'what fights took was not written down');
  check(b.fight.mid === 0 && b.fight.half <= 1, 'the next start had to find out again', b);
}
// ── 3. At rest less is given: what nobody can tell there, and then, only if more than a picture now and then comes late, an even thirty with all the points
{
  let r = phone({ need: 24, pipe: 2, story: [], secs: 200 });
  check(r.rest.least >= 0.819 && r.rest.turns > 150 && r.rest.fps > 29 && r.perSec.slice(-30).every(x => x[1] >= 28 && x[1] <= 31 && x[2] > 0.99), 'a slow card at rest: no even thirty with all its points', r);
  r = phone({ need: 18.5, pipe: 2, spikes: 0, story: [], secs: 200 });
  check(r.rest.least >= 0.819 && r.rest.turns === 0 && r.rest.fps > 58, 'a card that wants a little: it fell to thirty, or gave more than nobody can tell', r);
}
// ── 4. Low Power Mode comes on in the middle of a fight and goes off after it: thirty while it lasts, with all the points, and sixty afterwards
{
  const r = phone({ need: 11, pipe: 2, spikes: 0, story: [{ fight: [30, 70] }, { lpm: [45, 110] }], secs: 200 }), end = r.perSec.slice(-20), mid = r.perSec.slice(60, 68);
  if (V) console.log('low power mode in a fight\n  ' + brief(r) + '\n  ' + lines(r));
  check(mid.every(x => x[1] >= 29 && x[2] > 0.99), 'low power mode in a fight: no thirty with all the points: ' + JSON.stringify(mid[0]), r);
  check(end.every(x => x[1] >= 58 && x[2] > 0.89), 'after low power mode in a fight: ' + JSON.stringify(end[19]), r);
  check(r.fight.naps + r.fight.hushes === 0, 'low power mode in a fight: something was tried', r);
}
// ── 5. Where nothing may be under way beside the picture that is begun (pipe 0), points cannot help: nothing is made worse there, and nothing tried in a fight
{
  const r = phone({ need: 8, pipe: 0, clock: 'eager', story: DAY });
  if (V) console.log('nothing under way\n  ' + brief(r));
  check(r.fight.naps + r.fight.hushes === 0 && r.fight.least >= 0.549, 'nothing under way: something was tried in a fight', r);
}
if (fails.length) { console.log(fails.length + ' failed\n' + fails.slice(0, V ? 99 : 6).join('\n')); process.exit(1); }
console.log(`ok: ${family.length} phones: in fights the rate goes last, nothing is given up without cause, and all of it is back at once`);
