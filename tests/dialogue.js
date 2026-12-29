// node tools/dry.mjs tests/dialogue.js --seed 112
// Run the actual conversation interpreter without waiting for taps. The
// ferry and logbook integration tests exercise the controls and inventory.
const check = (ok, why) => { if (!ok) throw Error(why); };
const readable = (s, where) => check(
  typeof s === 'string' && s.trim() && !/\[\d+(?:\.\d+)?\]|\{[^}]*\||<\w+>|\bundefined\b/.test(s),
  'Unresolved text at ' + where + ' (' + s + ')',
);
const line = id => readable(Story.L[id]?.text, id);
const visited = new Set(), chosen = new Set();
for (const [who, tree] of Object.entries(Story.tree)) {
  const ids = new Set(tree.map(n => n.id));
  check(ids.size === tree.length && tree.some(n => n.open), 'Invalid openings or duplicate nodes in ' + who);
  for (const n of tree) {
    if (n.read) line(n.read);
    for (const part of [n, ...(n.ask || [])]) {
      if (part.to) check(typeof Story.turns[part.to] === 'function', 'Unknown turn ' + part.to);
      if (part.go) check(part.go === 'end' || ids.has(part.go), 'Missing destination ' + part.go);
      for (const s of part.say || []) {
        if (typeof s === 'number' || s.cue) continue;
        for (const id of s.pick || s.any || [s]) line(id);
      }
    }
    for (const word of n.offer || []) {
      line('wick.say.' + word);
      line('wick.w.' + n.about + '.' + word);
    }
  }
}

let current;
const node = Story.node;
Story.node = async function (t, n) {
  current = n;
  visited.add(n);
  const next = await node.call(this, t, n);
  check(next === 'end' || t.tree.some(q => q.id === next), 'Bad turn from ' + n.id + ' to ' + next);
  return next;
};
UI.trade = UI.note = () => {};
UI.read = o => readable(o.text, o.id);
const reset = (flags = {}) => {
  Story.fresh();
  Growth.fresh();
  G.region = 'shoal';
  Object.assign(Story.F, flags);
};
const visit = async (who, choices = {}, word = 0) => {
  const lines = [];
  let closed = false;
  UI.talk = () => ({
    tree: Story.tree[who],
    wait() {},
    close() { closed = true; },
    say(l) {
      readable(l.text, l.id || current.id);
      if (l.id) lines.push(l.id);
    },
    ask(labels) {
      const list = current.ask.filter(a => Story.test(a.needs));
      check(labels.length && labels.length === list.length && new Set(labels).size === list.length, 'Bad options in ' + current.id);
      for (const label of labels) readable(label, current.id);
      const pick = choices[current.id] ?? (current.id === 'hub' || current.id === 'trade' ? -1 : 0);
      const option = list.at(pick);
      check(option, 'Missing option in ' + current.id);
      chosen.add(option);
      return list.indexOf(option);
    },
    offer(words, tell) {
      check(lines.at(-1) === 'wick.w.' + current.about, 'Missing prompt about ' + current.about);
      for (const s of words) readable(s, current.id);
      if (word >= 0) tell(word);
      return word;
    },
  });
  check(await Story.talk(who), 'Could not start ' + who);
  check(closed && !Story.busy && !Story.shop && lines.length, 'Unfinished ' + who);
  return lines;
};

// Find either weight first. No repeated introductions, exhausted prompts,
// or requests for an unavailable third weight.
for (const order of [['parish', 'kelp'], ['kelp', 'parish']]) {
  const no = Number(order[0] === 'kelp');
  reset({ 'chart.new': 1 });
  const first = await visit('wick', { hub: 0 });
  check(first.includes('wick.e2') && first.includes('wick.z1') && !Story.F['chart.new'], 'New chart');
  for (const [i, region] of order.entries()) {
    G.region = region;
    Story.set('lead.' + region);
    Story.set(region === 'parish' ? 'fell.ebb' : 'fell.sisters');
    const lines = await visit('wick', { hub: 0, sound: no, hums: no });
    check(lines.includes(i ? 'wick.c2' : 'wick.b4') && !lines.includes('wick.a1'), 'Out of order ' + region);
    if (i) check(!/third weight/i.test(Story.L['wick.c2'].text), 'Wrong number of weights');
  }
  const greetings = new Set();
  for (let i = 0; i < 3; i++) {
    const lines = await visit('wick');
    check(!lines.includes('wick.z1') && !lines.includes('wick.e1'), 'Repeated errand or stale chart');
    greetings.add(lines[0]);
  }
  check(greetings.size === 3, 'Wick repeated a greeting before exhausting alternatives');
}

// Every word, including declining all three, must yield a reply and the
// right entry in the book. The subject must not be asked about again.
const offers = Story.tree.wick.filter(n => n.offer);
for (const answer of [-1, 0, 1, 2]) {
  reset({ 'laid.perrin': 1 });
  for (const id of ['hermit', 'abbess', 'ebb', 'sisters', 'tamsin', 'marrow']) Story.set('fell.' + id);
  const lines = await visit('wick', {}, answer), book = Story.book();
  for (const n of offers) {
    const k = answer < 0 ? 'none' : n.offer[answer];
    check(Story.F['word.' + n.about] === k, 'Missing record for ' + n.about);
    check(lines.includes(answer < 0 ? 'wick.w.none' : 'wick.w.' + n.about + '.' + k), 'Wrong reply for ' + n.about);
    const entry = [...book.keepers, ...book.people].find(e => e.id === n.about);
    check(entry.text.includes(answer < 0 ? 'blank' : Story.word(n.about)), 'Wrong journal entry for ' + n.about);
  }
  if (answer === 2) check(Story.word('kit') === 'still Kit', 'Kit lost his name');
  check(!(await visit('wick')).some(id => id.startsWith('wick.w.')), 'Repeated a word choice');
}

// Some players arrive at the table with all three leaves already in hand.
for (const said of [true, false]) {
  reset();
  for (const [i, leaf] of Logbook.leaves.entries()) {
    Story.set('page.' + leaf.key);
    if (i === 1) Story.H['page.' + leaf.key] = 1;
  }
  const lines = await visit('wick', { hub: 0, page: said ? 0 : 1 });
  check(!lines.includes('wick.e2') && !Story.held().length, 'Stale page hint');
  for (const did of ['y', 'n']) check(lines.includes('wick.pg.' + (said ? 'y' : 'n') + did), 'Wrong page response');
  check(Growth.nacre === 240 && Growth.own.includes('dividers'), 'Wrong reward');
}

// The late scenes are already authored. Keep both routes through the
// collar reveal, the later change of mind and each lamp choice coherent.
for (const immediate of [false, true]) {
  reset({ cut: 1 });
  G.region = 'ossuary';
  check((await visit('wick')).includes('wick.a1'), 'Wick skipped his introduction');
  await visit('wick', { after2: immediate ? 0 : 1 });
  check(!!Story.F.book === immediate && Story.H['page.last'], 'Collar choice ignored');
  if (!immediate) await visit('wick', { hub: 0 });
  check(Story.F.collar && Story.H['book.isaude'], 'No pocket book');
}
for (const gate1 of [0, 1, 2, 3]) {
  reset({ cut: 1, 'wick.met': 1, 'wick.errand': 1, collar: gate1 === 2 });
  G.region = 'unsounded';
  const lines = await visit('wick', { gate1 });
  check(Story.F.ambrose && lines.includes(['wick.f.chart', 'wick.f.sea', 'wick.f.you', 'wick.f.no'][gate1]), 'Wrong lamp response');
  if (gate1 === 3) {
    const later = await visit('wick', { hub: 0, gate1: 2 });
    check(later.includes('wick.f.you2') && !later.includes('wick.f5'), 'Could not light the wick later');
  }
}

// Approach the ferryman before or after picking up the whistle. All three
// replies at the next landing lead to a single ticket, never a second gift.
for (const path of ['early', 'late', 'silence']) {
  reset();
  if (path === 'early') Story.set('tinwhistle');
  const start = await visit('corrow', { trade: path === 'early' ? 0 : -1 });
  check(start.includes(path === 'early' ? 'cor.have' : 'cor.e1'), 'Missing whistle context');
  if (path !== 'early') {
    Story.set('lead.parish');
    if (path === 'late') Story.set('fell.hermit');
    const next = await visit('corrow', { trade: 0 });
    check(next.includes(path === 'late' ? 'cor.b1' : 'cor.b1b'), 'Wrong second greeting');
    Story.set('lead.kelp');
    check((await visit('corrow')).includes('cor.c2'), 'Missing ferry crossing');
    await visit('corrow');
    Story.set('tinwhistle');
    await visit('corrow', { trade: 0 });
  }
  check(Ferry.quiet() && !Story.F.tinwhistle && !Growth.own.includes('ticket'), 'Whistle handoff');
  G.region = 'kelp';
  const reunion = await visit('corrow', { told: path === 'silence' ? 1 : 0, wind: path === 'early' ? 0 : 1 });
  check(reunion.includes({ early: 'cor.t5', late: 'cor.t5b', silence: 'cor.t4n' }[path]), 'Wrong reply from Corrow');
  check(Story.book().people.some(e => e.id === 'loveday'), 'Missing Loveday');
  for (let i = 0; i < 4; i++) check(!(await visit('corrow')).includes('cor.t7'), 'Repeated gift');
  check(Growth.own.filter(k => k === 'ticket').length === 1, 'Ticket count');
}
for (const last of [0, 1, 2]) {
  reset({ 'corrow.met': 1, 'corrow.errand': 1, tinwhistle: 1 });
  G.region = 'unsounded';
  await visit('corrow', { last });
  check(Ferry.quiet() === (last === 0), 'Wrong final whistle choice');
}

// Wildcard inscriptions stay put. Each still-unread sign in a region
// should be used once before repeating or borrowing from another pool.
for (const region of ['shoal', 'parish', 'kelp']) {
  reset();
  const unused = new Set(Story.M.read.filter(l => !l.fixed && [region, 'any'].includes(l.where) && Story.test(l.needs)).map(l => l.id));
  const count = unused.size;
  for (let i = 0; i < count; i++) {
    const key = region + ':test:' + i;
    const id = Story.signAt(key, '*', region);
    check(unused.delete(id), 'Repeated or out-of-place inscription ' + id);
    Story.H[id] = 1;
    check(Story.signAt(key, '*', region) === id, 'Rerolled a known inscription at ' + key);
  }
}
reset();
for (const { key, name } of HOLLOWS) {
  const item = HOLLOW_BOOK[key];
  check(item && (!name || item.name === name), 'Mismatched sounding book ' + key);
  readable(item.last, key);
  Story.set('laid.' + key);
}
check(Story.book().last.length === HOLLOWS.length, 'Missing a last page');

// The archive is another reading of the same signs, including later
// interpretations and the words the player chose for the keepers.
reset();
for (const l of Story.M.read) Story.H[l.id] = 1;
for (const later of [false, true]) {
  if (later) Object.assign(Story.F, { cut: 1, collar: 1, 'word.ondrel': 'kind', 'word.kit': 'still' });
  for (const e of Story.book().found) {
    readable(e.text, e.id);
    const l = Story.L[e.id];
    check(e.text === Story.reading(l), 'Inconsistent archived sign ' + e.id);
    if (l.then && Story.test(l.then.needs)) check(e.text !== l.text, 'Stale reading of ' + e.id);
  }
}
for (const [who, tree] of Object.entries(Story.tree)) for (const n of tree) {
  check(visited.has(n), 'Untested ' + who + ' node ' + n.id);
  for (const a of n.ask || []) check(chosen.has(a), 'Untested ' + who + ' option in ' + n.id + ' (' + a.t + ')');
}
return { nodes: visited.size, replies: chosen.size, prompts: offers.length, readings: Story.M.read.length };
