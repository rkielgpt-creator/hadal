// node tools/dry.mjs tests/moments.js --seed 112
// What sets a line off: she answers a pull on the rope and never speaks of one that nobody made, says who a keeper is while there is time to hear it,
// and explains each of the finer points once, the first time it comes up.
const check = (ok, why) => {
  if (!ok) throw Error(why);
};
await boot();
Work.ms = 100;
UI.start(true, 0, 112);
step(510);
G.pause = async () => {};
const said = [];
Bus.on('line', l => said.push(l.id));
// the story's clock alone, with nobody about
const listen = (s, until) => {
  for (let i = 0; i < s * 10 && !(until && until()); i++) Story.tick(0.1);
};
const heard = id => said.includes(id);
const hush = () => {
  Story.drop();
  Story.calm = 9;
  Story.quiet = 20;
  UI.placeTime = 0; // nobody speaks while the name of a place stands on the screen, and only the game's own clock takes that away
  said.length = 0;
};
G.foes.length = 0;
for (const l of Story.M.begin) Story.H[l.id] = 1; // the opening has a test of its own

// ── two pulls on the rope
{
  hush();
  for (let i = 0; i < 12; i++) {
    Story.moment('tug');
    listen(20);
  }
  check(said.length > 5 && !heard('isa.tug.1'), 'She answered a pull that nobody made');
  // everything she has to tell is told a subject at a time, whole, and in the order it is written
  hush();
  Story.H = {};
  for (const l of Story.M.begin) Story.H[l.id] = 1;
  const tale = Story.M.tug.filter(l => l.talk && !l.back && Story.test(l.needs));
  Bus.emit('tug');
  listen(40);
  check(said[0] === 'isa.tug.1', 'She did not answer the first pull: ' + said);
  for (let i = 0; i < 40 && Story.subject('tug', {}); i++) {
    Story.moment('tug');
    listen(60);
  }
  const news = said.filter(id => /^isa\.talk\./.test(id));
  check(news.length >= tale.length && new Set(news).size === news.length, 'She told something twice: ' + news);
  for (const l of tale) {
    const mine = tale.filter(q => q.talk === l.talk).map(q => q.id).join(' ');
    check(news.join(' ').includes(mine), 'She did not tell in one piece: ' + mine);
  }
  check(news.indexOf('isa.talk.house.1') < news.indexOf('isa.talk.night.1') && news.indexOf('isa.talk.night.1') < news.indexOf('isa.talk.job.1'), 'Out of order: ' + news);
  check(!news.some(id => /\.(rang|both|supper|bells|ondrel)\./.test(id)), 'She spoke of what has not happened: ' + news);

  // she is interrupted: by a fight, or by something that matters more. She goes on where she was, and says what it was about
  for (const l of Story.M.tug) delete Story.H[l.id];
  hush();
  Story.moment('tug');
  listen(40, () => heard('isa.talk.house.2'));
  G.combat = 1;
  listen(20);
  check(said.join(' ') === 'isa.talk.house.1 isa.talk.house.2', 'She went on talking in a fight: ' + said);
  G.combat = 0;
  hush();
  Story.moment('tug');
  listen(40);
  check(said.join(' ') === 'isa.talk.house.b3 isa.talk.house.3', 'She did not go on where she was: ' + said);
  hush();
  Story.moment('tug');
  listen(40, () => heard('isa.talk.night.1'));
  Story.moment('teach:heal', { ttl: 30 });
  listen(12, () => heard('isa.teach.heal'));
  check(heard('isa.teach.heal') && !heard('isa.talk.night.2'), 'A lesson had to wait for a story: ' + said);
  hush();
  Story.moment('tug');
  listen(60);
  check(said.join(' ') === 'isa.talk.night.b2 isa.talk.night.2 isa.talk.night.3', 'She did not go back to the night: ' + said);
  // a subject with nothing to pick it up again by is begun again
  Story.set('lead.parish', 1);
  Story.set('lead.kelp', 1);
  for (const l of Story.M.tug) if (l.talk !== 'both') Story.H[l.id] = 1;
  Story.H['isa.talk.both.1'] = 1;
  hush();
  Story.moment('tug');
  listen(40);
  check(said.join(' ') === 'isa.talk.both.1 isa.talk.both.2', 'She took up a story in the middle: ' + said);
  for (const k of ['lead.parish', 'lead.kelp']) delete Story.F[k];
  // every place where a story can be broken off has words of its own to come back with
  for (const talk of new Set(Story.M.tug.map(l => l.talk).filter(t => t && t !== 'both'))) {
    const n = Story.M.tug.filter(l => l.talk === talk && !l.back).length, back = Story.M.tug.filter(l => l.talk === talk && l.back).map(l => l.back).sort();
    check(back.join() === [...Array(n - 1).keys()].map(i => i + 2).join(), `The story “${talk}” has ${n} lines, and ways back into ${back.join(' and ') || 'none of them'}`);
  }

  // what is new comes first
  for (const l of Story.M.tug) delete Story.H[l.id];
  const F = { ...Story.F }, first = (flags, id) => {
    Object.assign(Story.F, F, { 'fell.hermit': 0, 'lead.parish': 0, 'lead.kelp': 0, 'lead.vents': 0, rang: 0 }, flags);
    const l = Story.subject('tug', {});
    check(l && l[0].id === id, 'What came first was ' + (l && l[0].id) + ', not ' + id);
  };
  first({ 'fell.hermit': 1 }, 'isa.talk.bells.1');
  first({ 'lead.kelp': 1 }, 'isa.talk.supper.1');
  first({ 'lead.vents': 1 }, 'isa.talk.house.1'); // the bell has no use for the third weight
  first({ 'lead.kelp': 1, 'lead.parish': 1 }, 'isa.talk.both.1');
  first({ 'lead.kelp': 1, 'lead.parish': 1, rang: 1 }, 'isa.talk.rang.1');
  Story.F = F;
  // she has told all her news now, and answers all the same
  for (const l of Story.M.tug) if (l.talk) Story.H[l.id] = 1;
  Story.H['isa.tug.1'] = 1;
  const told = [];
  for (let i = 0; i < 6; i++) {
    listen(15);
    said.length = 0;
    Bus.emit('tug');
    listen(8);
    check(said.length === 1 && said[0] !== 'isa.tug.1', 'A later pull was answered with ' + (said.join(' ') || 'nothing'));
    told.push(said[0]);
  }
  check(told.every((id, i) => id !== told[i - 1]), 'The same answer twice running: ' + told);
}

// ── the finer points
{
  hush();
  G.did = {};
  Story.w.firsts = null;
  Story.firsts();
  const flags = { rally: 'rally', slip: 'slip', whirl: 'whirl', dare: 'dares', load: 'loads', bell: 'belled', marked: 'trait.' + Traits.ids()[0] };
  for (const k in Story.FIRSTS) check(Story.M['first:' + k], 'Nobody explains ' + k);
  for (const [k, flag] of Object.entries(flags)) {
    hush();
    UI.notices.length = 0;
    UI.showNote(0);
    G.did[flag] = 1;
    UI.note({ title: 'Test', text: 'How it is done.', secs: 3 });
    check(Story.wait.some(e => e.lines[0].on === 'first:' + k), 'She has nothing to say about ' + k);
    check(UI.el.notes.hidden, 'The notice about ' + k + ' did not wait for her');
    listen(3, () => said.length);
    check(heard('isa.trick.' + k), 'She did not explain ' + k);
    listen(12);
    UI.sub(null);
    UI.showNote(0);
    check(!UI.el.notes.hidden && UI.notices[0].secs > 2.5, 'The notice about ' + k + ' never came');
    Story.w.firsts = null;
    Story.firsts();
    said.length = 0;
    listen(8);
    check(!said.length, k + ' was explained twice');
  }
  // a lesson that comes up meanwhile goes first
  for (const id of ['isa.trick.slip', 'isa.teach.heal']) delete Story.H[id];
  hush();
  Story.moment('first:slip', { ttl: 25 });
  Story.moment('teach:heal', { ttl: 5 });
  listen(25);
  check(said.join(' ') === 'isa.teach.heal isa.trick.slip', 'A finer point went before a lesson: ' + said);
  // an older descent, in which it is all long known, and somebody who wants no hints
  for (const l of Story.ids.filter(id => /^isa\.trick\./.test(id))) delete Story.H[l];
  hush();
  Story.w.firsts = null;
  Story.firsts();
  listen(20);
  check(!said.length, 'She explained what was already known: ' + said);
  G.did = {};
  Story.w.firsts = null;
  Story.firsts();
  Opt.v.hints = 0;
  G.did.rally = 1;
  Story.firsts();
  listen(20);
  check(!said.length, 'She explained something with the hints turned off');
  Opt.v.hints = 1;
}

// ── and those that something happening brings up
{
  for (const l of Story.ids.filter(id => /^isa\.(trick|again)\./.test(id))) delete Story.H[l];
  const first = {
    toll: () => Bus.emit('toll', { phase: 'start' }),
    ownlight: () => Bus.emit('ownlight', {}),
    sinker: () => Bus.emit('pickup', { item: Sinkers.ids().find(id => !Story.M['pickup:' + id]), kind: 'sinker' }),
  };
  for (const [k, happens] of Object.entries(first))
    for (const again of [0, 1]) {
      hush();
      happens();
      listen(15);
      check(heard('isa.trick.' + k) === !again, again ? k + ' was explained twice' : 'She did not explain ' + k);
    }
  // the first time he comes back she sends him after the light he left
  for (const again of [0, 1]) {
    Answer.fell(G.player);
    hush();
    Bus.emit('respawn', {});
    listen(15);
    check(heard('isa.again.light') === !again, again ? 'The light he left was explained twice' : 'She did not mention the light he left');
    check(said.length, 'Nothing said to somebody who has just come back');
  }
  Answer.fallen = null;
}

// ── the hero asks her to talk when she is silent, and not across what she is saying
{
  hush();
  check(Story.wouldAsk(), 'He never asks');
  delete Story.H['isa.teach.heal'];
  Story.moment('teach:heal');
  listen(5, () => said.length);
  check(!Story.wouldAsk(), 'He asks her to talk while she is talking');
}

// ── who is behind the last door is said in the room before it, whole, and not once the keeper has fallen
await G.followCurrent();
await App.follow;
step(16);
for (const [region, id] of [['parish', 'isa.ebb.before'], ['kelp', 'isa.sis.before']]) {
  await G.travel(region, { land: true, seed: 112 });
  await App.follow;
  step(16);
  G.foes.length = 0;
  const r = World.realm;
  for (let i = 0; r.front() && i < 100; i++) if (!r.decide(...r.front())) break;
  const lair = r.nodes.find(n => n.kind === 'lair'),
    room = r.nodes[lair.from];
  hush();
  Story.entered(r.nodes[room.from]);
  listen(15);
  check(!heard(id), 'Too soon for ' + id);
  hush();
  Story.entered(room);
  listen(30, () => heard(id));
  check(heard(id), 'Nobody said who is in ' + lair.tpl);
  // after a fight in that room it is the first thing she says
  hush();
  delete Story.H[id];
  Story.entered(room);
  listen(5, () => heard(id));
  Story.drop();
  said.length = 0;
  Story.entered(room);
  G.combat = 1;
  listen(20);
  check(!said.length, 'Small talk or an introduction in the middle of a fight: ' + said);
  G.combat = 0;
  Story.quiet = 9;
  Story.moment('teach:nacre');
  listen(8, () => said.length);
  check(said[0] === id, 'After the fight she went on about something else: ' + said);
  Story.tick(1);
  Story.entered(lair);
  check(Story.run && Story.run.lines[0].id === id, 'Cut off at the door of ' + lair.tpl);
  // the fight begins: she stops, and it does not count as heard
  Story.great({ foe: { story: region === 'parish' ? 'ebb' : 'vael' }, phase: 'start' });
  check(!Story.run || Story.run.lines[0].id !== id, 'She went on about it into the fight');
  check(!Story.H[id], 'Half a sentence counted as heard');
  lair.flags = { ...lair.flags, fallen: 1 };
  hush();
  Story.entered(r.nodes[room.from]);
  Story.entered(room);
  listen(30);
  check(!heard(id), id + ' is said of somebody who has fallen');
}

// ── what a room is can be told after the fight in it. A warning about that fight can't
{
  G.region = 'parish';
  const r = World.realm, room = (tpl, after) => {
    for (const l of Story.M['room:' + tpl]) delete Story.H[l.id];
    hush();
    G.combat = 1;
    Story.entered({ kind: 'fight', tpl, id: 900 + tpl.length, r: 9, slot: -1 });
    listen(30);
    check(!said.length, 'She told ' + said + ' across a fight');
    G.combat = 0;
    listen(20);
    check(heard(Story.M['room:' + tpl][0].id) === after, after ? 'Nobody said what this place is: ' + tpl : 'A warning came after the fight: ' + said);
  };
  room('parish.square', true);
  room('parish.slip', false);
}

// ── Saint Ebb calls out which hand is coming while the chains move them. Once he moves by himself he says what he wants, and never that he could not help it
G.region = 'parish';
for (const kind of ['left', 'right', 'both', 'drop', 'free', 'miss', 'hit']) check(Story.M['bark:ebb:' + kind], 'Saint Ebb has nothing to say for ' + kind);
G.bossF = { story: 'ebb', name: 'Saint Ebb', pos: [0, 0, 0] };
Story.act2 = 2;
check(!Story.choose('bark:ebb:hit', {}).flat().some(l => l.id === 'ebb.hit.2'), 'He could not stop a hand that is his own');
Story.act2 = 0;
G.bossF = null;
const last = Story.choose('ebb:rest', {})[0].map(l => l.id);
check(last.join(' ') === 'ebb.die.1 ebb.die.2 isa.ebb.end', 'His last words are not answered: ' + last);
return 'moments ok: ' + Object.keys(Story.FIRSTS).length + ' finer points';
