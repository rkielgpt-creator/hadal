// node tools/dry.mjs tests/words.js --seed 112
// What a player hears and reads has to make sense by itself. The opening says who is talking, where you are and what you are there to do; nobody
// chats across a fight; the handbook names the buttons of whatever is being held; and no recording plays under words it does not say.
const check = (ok, why) => { if (!ok) throw Error(why); };
const plain = (s, where) => {
  check(typeof s === 'string' && s.trim(), 'Nothing written at ' + where);
  check(!/[{}]|\[\d|\bundefined\b|\bNaN\b|\bnull\b/.test(s), 'Unresolved words at ' + where + ': ' + s);
  check(!/ {2}|\s$|^\s| [,.;:!?]/.test(s), 'Stray space at ' + where + ': ' + s);
  check(!/["']/.test(s), 'Straight quotes at ' + where + ': ' + s);
};
await boot();

// ── every line in the script
for (const id of Story.ids) plain(Story.L[id].text, id);

// ── one word for one thing. What each of them is called is in docs/story/STORY.md
{
  const old = /sounding book|bell for home|wind you (in|up)|haul you (in|up)|\bsea ?bed\b|\bstone and\b|\bstones?\b(?= two| four)|\bbearers?\b|\bcast (the|your) anchor\b|\bflares?\b/i,
    all = [
      ...Story.ids.map(id => [id, Story.L[id].text]),
      ...Object.entries(Sinkers.defs).flatMap(([id, q]) => [['sinker ' + id, q.text], ['sinker ' + id, q.rule]]),
      ...Object.entries(HOLLOW_BOOK).map(([id, q]) => ['last page of ' + id, q.last]),
      ...Handbook.pages().map(p => ['handbook ' + p.id, p.text]),
    ];
  for (const [at, t] of all) check(!old.test(t.replace(/\{\w+\}/g, '')), 'Another word for the same thing at ' + at + ': ' + t);
}

// ── recordings: one is played as long as the script says the same, and a rewritten line loses its old voice
{
  const all = JSON.parse(new TextDecoder().decode(await Voice.bytes('index.json'))),
    lines = async () => {
      Voice.opening = null;
      await Voice.open();
      return Voice.ix.lines;
    },
    kept = await lines(),
    mute = Story.ids.filter(id => Story.L[id].who === 'isaude' && !kept[id]);
  if (mute.length) console.log('without a voice until tools/voice/record.py has run again:', mute.join(' '));
  for (const [id, [pack, from, bytes, ms, at]] of Object.entries(kept)) {
    const sides = Story.L[id].raw.split(/\[[\d.]+\]/).length;
    check(all.packs[pack] && from + bytes <= all.packs[pack].size, id + ' is not in its pack');
    check(at.length === sides * 2 && at.every((t, i) => t >= (at[i - 1] || 0)) && at[at.length - 1] <= ms, id + ' does not say when each side of it is spoken');
  }
  const id = 'isa.begin.1', l = Story.L[id], was = l.raw;
  check(kept[id], 'The first line has no voice');
  l.raw = 'Something else.';
  check(!(await lines())[id], 'A rewritten line kept its old voice');
  l.raw = was;
  await lines();
}

// ── the opening, for somebody who stands still: who, where, what for, which way
UI.start(true, 0, 112);
{
  const heard = {}, from = G.time, off = Bus.on('line', d => (heard[d.id] ??= G.time - from));
  for (let i = 0; i < 60 * 30; i++) step(1, 1 / 30);
  check(heard['isa.begin.2'] < 25, 'Who is talking came at ' + heard['isa.begin.2']);
  check(heard['isa.begin.4'] < 35, 'What to do came at ' + heard['isa.begin.4']);
  check(heard['isa.begin.5'] < 50, 'Which way came at ' + heard['isa.begin.5']);
  if (typeof off === 'function') off();
}
// and for somebody who runs into a keeper while she is saying it, wins, and is then killed: it is said again until it has been heard
{
  Story.fresh();
  Story.brief(1);
  const saying = id => Story.run?.told && Story.run.lines[Story.run.i]?.id === id;
  const until = (ok, secs, why) => {
    for (let i = 0; i < secs * 30 && !ok(); i++) step(1, 1 / 30);
    check(ok(), why);
  };
  const cut = (id, how) => {
    until(() => saying(id), 60, id + ' was never said');
    step(30, 1 / 30);
    how();
    check(!saying(id) && !Story.H[id], id + ' was cut off, and counts as heard');
  };
  const foe = G.foes.find(f => Story.idOf(f) === 'hermit');
  cut('isa.begin.4', () => Story.great({ foe, phase: 'start' }));
  Story.great({ foe, phase: 'end' });
  cut('isa.begin.4', () => (Story.died(), Story.brief(5)));
  cut('isa.begin.5', () => (Story.depart(), Story.brief(3)));
  until(() => Story.H['isa.begin.5'] && !saying('isa.begin.5'), 60, 'The road was never pointed out');
  check(Story.H['isa.begin.2'] === 1 && Story.H['isa.begin.4'] === 1, 'Something was said twice');
}

// ── talk that can wait does wait: for the end of a fight, and a breath after it
{
  const was = G.combat, idle = { pri: 2 }, urgent = { pri: 6 }, calm = { calm: 1 };
  Story.loud = Story.busy = 0;
  UI.placeTime = 0;
  G.combat = 0; Story.calm = 9;
  check(Story.may({}, idle) && Story.may(calm, urgent), 'Nobody may talk in peace');
  Story.calm = 0.5;
  check(!Story.may({}, idle) && !Story.may(calm, urgent) && Story.may({}, urgent), 'No breath after a fight');
  G.combat = 1; Story.calm = 0;
  check(!Story.may({}, idle) && !Story.may(calm, { pri: 9 }) && Story.may({}, urgent), 'Idle talk across a fight');
  G.combat = was; Story.calm = 9;
}

// ── the handbook and the list of buttons, whatever is being held
const spoken = html => html.replace(/<span class="ico" role="img" aria-label="([^"]+)">.*?<\/span>/g, '$1').replace(/<[^>]+>/g, '');
const pages = () => {
  for (const [dev, touch] of [['touch', true], ['pad', false], ['key', false]]) {
    const was = [Input.dev, Input.touch];
    Input.dev = dev;
    Input.touch = touch;
    for (const p of Handbook.pages()) {
      const at = p.group + ', ' + p.name + ' (' + dev + ')';
      for (const t of p.text.split('\n')) plain(spoken(UI.inHand(t)), at);
      check(!/\{/.test(p.name + p.group), at);
    }
    plain(UI.hands().replace(/<[^>]+>/g, '|').replace(/\|+/g, '|').replace(/\|\s+\|/g, '|'), 'buttons (' + dev + ')');
    [Input.dev, Input.touch] = was;
  }
  return Handbook.pages().map(p => p.id);
};
{
  const first = pages();
  check(first.includes('task') && first.includes('story') && first.includes('strike') && !first.includes('marked') && !first.includes('restless'), 'Pages at the start: ' + first);
  check(new Set(Handbook.pages().map(p => p.group)).size <= first.length && Story.book().craft.length === first.length, 'The book lost its handbook');
}

// ── what to do next, at every stage: never empty, and never about a weight you already have
{
  const said = new Set(), task = (region, did, slain = {}) => {
    G.region = region;
    for (const k of ['parish', 'kelp', 'vents', 'returned']) delete G.did[k];
    Object.assign(G.did, did);
    for (const k of ['hermit', 'ondrel']) delete G.slain[k];
    Object.assign(G.slain, slain);
    const t = Story.task();
    plain(t, 'task ' + region + JSON.stringify(did));
    check(t.length < 230, 'Too long for the pause screen: ' + t);
    said.add(t);
    return t;
  };
  task('shoal', {});
  check(/Ondrel/.test(task('shoal', {}, { hermit: 1 })), 'Nobody said where to go after the hermit');
  task('shoal', {}, { hermit: 1, ondrel: 1 });
  await G.followCurrent();
  step(60);
  task('shoal', {}, { hermit: 1, ondrel: 1 });
  Story.set('been.stair');
  const both = { parish: 1, kelp: 1 };
  check(/Drowned Parish/.test(task('shoal', {})) && /Long Kelp/.test(task('shoal', {})), 'Both weights have a place');
  check(!/The other is in the Drowned Parish/.test(task('shoal', { parish: 1 })), 'Sent back to the Parish');
  check(!/The other is in the Long Kelp/.test(task('shoal', { kelp: 1 })), 'Sent back to the Kelp');
  check(/Ring the big bell/.test(task('shoal', both)), 'Nobody said to ring the bell');
  for (const at of ['parish', 'kelp', 'vents']) for (const did of [{}, { [at]: 1 }, both, { ...both, [at]: 1 }, { ...both, returned: 1 }]) task(at, did);
  task('shoal', { ...both, returned: 1 });
  task('shoal', { ...both, vents: 1, returned: 1 });
  // and what has happened so far: it begins with the sea going up, gets longer with every keeper, and ends with the two pulls
  Object.assign(G.slain, { hermit: 1, ondrel: 1 });
  const tale = Story.sofar();
  tale.forEach((t, i) => plain(t, 'the story so far, ' + i));
  check(/sea rose/.test(tale[0]) && /Two pulls/.test(tale[tale.length - 1]) && tale.length === 9, 'The story so far has ' + tale.length + ' parts');
  for (const k of ['parish', 'kelp', 'vents', 'returned']) delete G.did[k];
  for (const k of ['hermit', 'ondrel']) delete G.slain[k];
  check(Story.sofar().length === 3, 'The story so far tells what has not happened yet');
  check(said.size > 10, 'Only ' + said.size + ' different tasks');
  G.region = 'shoal';
}
{
  Story.set('fell.ebb');
  G.slain.ebb = 1;
  G.did.parish = 1;
  const all = pages();
  check(all.includes('marked') && all.includes('toll') && all.includes('corrow') && all.includes('restless'), 'Pages past the first shore: ' + all);
}

// ── things that explain themselves on the spot
for (const t of Object.values(Traits.defs)) for (const k of ['light', 'name', 'text']) plain(t[k], 'marked foe ' + t.id);
for (const [id, s] of Object.entries(Sinkers.defs)) for (const k of ['name', 'text', 'rule']) plain(s[k], 'sinker ' + id + ' ' + k);
for (const s of Object.values(Growth.stats)) {
  plain(s.name, 'stat');
  plain(s.does, s.name);
  check(s.does.length <= 32, 'Too long for a narrow phone: ' + s.does);
}
return `words ok: ${Story.ids.length} lines, ${Handbook.pages().length} handbook pages, ${Object.keys(Sinkers.defs).length} sinkers`;
