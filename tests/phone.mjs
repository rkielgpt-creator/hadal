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
  for (const spikes of o.pipe === 2 ? [0, 1] : [0]) {
    const r = phone({ ...o, spikes, story: DAY }), n = name(o) + (spikes ? ', stumbling' : '');
    if (V) console.log(n + '\n  ' + brief(r));
    check(r.fight.half <= (hard ? 50 : 3), `${n}: ${r.fight.half} s of a fight at half the rate`, r);
    check(r.fight.naps === 0 && r.fight.hushes === 0, `${n}: a card was woken or the screen listened to in a fight`, r);
    check(r.fight.least >= 0.549, `${n}: fewer points than a good half`, r);
    check(r.fight.mid <= 4, `${n}: targets made anew ${r.fight.mid} times in the middle of fights`, r);
    // at rest: every point where a walk leaves the card a third of its turn (11 ms of 16.7), else what nobody can tell, and never the rate
    check(r.rest.half <= 3 && r.rest.px >= (o.need <= 11 ? 0.985 : 0.819) && r.rest.least >= 0.819 && r.rest.made === 0, `${n}: at rest ${r.rest.half} s at half the rate, ${Math.round(r.rest.px * 100)}% of the points, targets made anew ${r.rest.made} times`, r);
    // what the card can do is found out, and nobody sees it being found out: a second now and then while he stands, never with foes about
    const k = r.the.Governor.known;
    check(k && Math.abs(k.ms / o.need - 1) < 0.1, `${n}: weighed ${k ? k.ms.toFixed(1) : 'nothing'} ms`, r);
    check((r.weighing || 0) < 6 && r.perSec.every(x => !(x[4] && x[9])), `${n}: ${r.weighing} s of weighing, or with foes about`, r);
    if (!spikes) check(r.fight.hitch <= (hard ? 90 : 70), `${n}: ${r.fight.hitch} hitches in two minutes of fights`, r);
  }
  if (o.pipe !== 2) continue;
  // …and after a few fights it is known: nothing stumbles in the middle of one any more, and a great foe finds the points given up before he comes
  const r = phone({ ...o, spikes: 0, story: MANY, secs: 640 }), late = r.trace.filter(x => x[0] > 300 && /turns a picture/.test(x[4]));
  if (V) console.log(name(o) + ', twelve fights\n  ' + brief(r));
  check(r.fight.half <= (hard ? 60 : 5) && r.fight.naps + r.fight.hushes === 0, `${name(o)}, twelve fights: the rate gave way`, r);
  check(late.length <= 1, `${name(o)}: still finding out in the middle of fights after five minutes: ${late.map(x => x.join(' ')).join('; ')}`, r);
  check(r.fight.mid <= 4, `${name(o)}: targets made anew ${r.fight.mid} times in the middle of twelve fights`, r);
  check(r.rest.px >= (o.need <= 11 ? 0.985 : 0.819), `${name(o)}, twelve fights: at rest ${Math.round(r.rest.px * 100)}% of the points`, r);
  // nothing is given up beforehand that nobody had to give: below what a keen eye tells only where a fight went there
  const pre = r.trace.filter(x => /beforehand/.test(x[4]) && parseFloat(x[2].slice(3)) < KEEN - 0.01), had = r.trace.some(x => /turns a picture/.test(x[4]) && parseFloat(x[2].slice(3)) < KEEN - 0.01);
  check(!pre.length || had, `${name(o)}: went below what a keen eye tells by itself`, r);
}
// ── 1b. Nothing without cause: a phone whose card has room for a fight keeps every point all day, and one that is not weighed gives nothing until it comes late
{
  const r = phone({ need: 6, pipe: 2, story: DAY });
  check(r.trace.length === 0 && r.fight.px === 1 && r.rest.px === 1 && r.the.App.hz > 58, 'a card with room gave something up, or weighing it was taken for a slow screen: ' + r.trace.map(x => x.join(' ')).join('; '), r);
  const b = phone({ need: 9, pipe: 2, story: DAY, spikes: 0, setup: ({ Governor }) => { Governor.weighs = () => false; Governor.resting = () => {}; } });
  check(b.fight.px > 0.95 && b.rest.px === 1 && b.fight.half <= 1, 'not weighed, and something was given up that was not late', b);
}
// ── 1c. Heat. A third of each turn stays free by what was weighed, in fights as far as nobody can tell. A phone whose fights fill its card without a picture coming late
// grows warm, and the system slows it: with a warning (it is a little slower first), and without one. Weighed, it is never slowed and never comes near; not weighed, it is
// saved by the warning alone, and where there is none the system steps in and everything comes late
{
  const story = [{ still: [5, 10] }, { fight: [30, 150] }, { still: [170, 176] }, { great: [200, 330] }, { still: [350, 356] }, { fight: [380, 560] }], blind = ({ Governor }) => { Governor.weighs = () => false; Governor.resting = () => {}; };
  for (const sudden of [0, 1]) {
    const o = { need: 9.5, pipe: 2, spikes: 0, story, secs: 600, heat: { tau: 60, sudden } }, r = phone(o), b = phone({ ...o, setup: blind });
    if (V) console.log(`heat${sudden ? ' without warning' : ''}, weighed\n  ${brief(r)}\nnot weighed\n  ${brief(b)}`);
    check(r.slowed === 0 && r.hot < 0.75 && r.fight.half <= 3 && r.fight.least >= KEEN - 0.01 && r.rest.px > 0.99, 'a phone grew hot though it was weighed', r);
    check(r.power < b.power - 0.08 && r.fight.hitch <= b.fight.hitch, 'weighing did not spare the card', r);
    if (sudden) check(b.slowed > 20, 'the model does not grow hot without it: the proof proves nothing', b);
  }
}
// ── 1d. What was weighed may be wrong (a browser that does not hold the page as we believe; script that fills the turn itself). Told twice that there is room where
// there is none, it believes nothing more and goes on as it did before it could weigh: no picture that pumps for ever. And where script holds the pictures up, the card
// is not said to be slow
{
  const still = []; for (let t = 20; t < 400; t += 30) still.push({ still: [t, t + 6] });
  const r = phone({ need: 18.5, pipe: 2, spikes: 0, story: still, secs: 400, setup: ({ Governor }) => { const w = Governor.weighed; Governor.weighed = function (ms, how) { return w.call(this, 5 * this.cost(this.now), how, false); }; } });
  const ups = r.trace.filter(x => /room again/.test(x[4])).length;
  if (V) console.log('told wrong\n  ' + brief(r) + '\n  ' + r.trace.map(x => x.join(' ')).join('; '));
  check(r.the.Governor.blind && ups <= 6 && r.rest.least >= 0.819 && r.rest.half <= 6, `told wrong about the card: ${ups} times it came back for nothing`, r);
  const b = phone({ need: 9, pipe: 2, spikes: 0, script: 9.5, story: still, secs: 200 });
  check(!b.the.Governor.known && b.rest.px === 1, 'script that fills the turn was taken for a slow card: ' + JSON.stringify(b.the.Governor.known), b);
}
// ── 1e. A large screen shows every point: there a fight gives no more than a walk does, and nothing is given up for room
{
  const r = phone({ need: 12.5, pipe: 2, story: DAY, setup: (the, ctx) => { ctx.Stage.w = 1512; ctx.Stage.h = 982; } });
  check(r.fight.least >= 0.819 && r.rest.px === 1 && r.trace.every(x => !/third/.test(x[4])), 'a large screen gave up what a phone may: ' + r.trace.map(x => x.join(' ')).join('; '), r);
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
// ── 4b. Low Power Mode while he walks, no foe about: an even thirty with every point within ten seconds, no card woken for it (that is seen), sixty again afterwards
{
  const r = phone({ need: 11, pipe: 2, spikes: 0, story: [{ lpm: [40, 120] }], secs: 200 }), mid = r.perSec.slice(55, 115), end = r.perSec.slice(-30);
  check(mid.every(x => x[1] >= 20 && x[2] > 0.89) && mid.filter(x => x[1] < 29).length <= 2 && end.every(x => x[1] >= 58) && r.rest.naps === 0 && (r.blinks || 0) <= 2, 'low power mode on a walk: ' + JSON.stringify([mid.filter(x => x[1] < 29).length, r.rest.naps, r.blinks, end[29]]), r);
}
// ── 5. Where nothing may be under way beside the picture that is begun (pipe 0), points cannot help: nothing is made worse there, and nothing tried in a fight
{
  const r = phone({ need: 8, pipe: 0, clock: 'eager', story: DAY });
  if (V) console.log('nothing under way\n  ' + brief(r));
  check(r.fight.naps + r.fight.hushes === 0 && r.fight.least >= 0.549, 'nothing under way: something was tried in a fight', r);
}
if (fails.length) { console.log(fails.length + ' failed\n' + fails.slice(0, V ? 99 : 6).join('\n')); process.exit(1); }
console.log(`ok: ${family.length} phones: in fights the rate goes last, nothing is given up without cause, all of it is back at once, and what was weighed keeps a third free`);
