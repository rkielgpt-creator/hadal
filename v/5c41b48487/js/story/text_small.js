// ───────────────────────── small words: loading, dying, sitting down, the half-shapes at a fork ─────────────────────────
Story.small = {
  // while the game loads
  load: [
    'Lowering the line',
    'Raising the sea',
    'Setting the bones in place',
    'Lighting the lantern',
    'Asking the saints to hold still',
    'Counting the bells',
    'Letting the silt settle',
    'Paying out rope',
    'Putting Kettle out',
    'Taking the kettle off',
    'Airing the veils',
    'Trimming somebody’s candles',
    'Untangling the dogs',
    'Winding the whale',
    'Finding the third step',
    'Looking for the other glove',
    'Tying a second knot above the first',
  ],
  // under “The sea keeps you”
  died: [
    'It is careful with its things.',
    'It will put you back where it found you.',
    'The lamp remembers where you stood.',
    'Somebody is winding in the slack.',
    'Up there, a kettle is taken off.',
    'The coat will get up again. It generally does.',
    'You were very nearly somewhere.',
  ],
  // sitting by a beacon
  rest: [
    'You sit. The lamp does the breathing.',
    'The light moves over to make room.',
    'You take off one glove, and put it back on.',
    'A long way up, very slowly, a boat goes over.',
    'You count to a hundred. It is as far as anybody goes.',
    'The jellyfish turns over in its sleep.',
    'You do up a strap. It was done up.',
    'For a minute nothing is looking at you.',
    'You check the knot at your waist. It is a good knot. You do not remember tying it.',
    'You put your boots by the light to dry. They are dry.',
  ],
  // the same, once you have held the end of the line
  restCut: [
    'You sit. She does not say anything, and you can hear her not saying it.',
    'Two pulls, very small. You give her two back.',
    'You take off one glove, and look, and put it back on.',
    'The ground is warm where you sat before.',
    'A long way up, a boat goes over. It is steering.',
  ],
};
// what there is to go by at a fork: a shape, a sound. By region, then by the kind of room it would be
Story.half = {
  any: {
    fight: ['Something shifting its weight', 'Breathing, more than one'],
    quiet: ['Nothing, and a chair', 'A room with nobody in it'],
    vista: ['Air, a great deal of it', 'An edge'],
    treasure: ['A small light, low down', 'Something put away carefully'],
    refuge: ['A cough'],
    lair: ['A silence with somebody in it'],
    gate: ['A way out, or in'],
  },
  parish: {
    fight: ['A net being dragged', 'Oars on stone, walking'],
    quiet: ['A window with a candle in it', 'Somebody laying a table'],
    vista: ['Rigging, and wind in it', 'Bells for nobody, far below'],
    treasure: ['A cork being drawn', 'A drawer that sticks'],
    lair: ['Chains, taking weight'],
  },
  kelp: {
    fight: ['Rope, panting', 'Leaves parting where nobody is'],
    quiet: ['Something humming in its sleep', 'Washing, dripping'],
    vista: ['Light, coming down slowly', 'A great many people, going up'],
    treasure: ['Fruit, or a lamp', 'A knock on hollow wood'],
    lair: ['One light, going back and forth'],
  },
  vents: {
    fight: ['Something round, rolling', 'A blade on a stone, on a blade'],
    quiet: ['A cup set down on iron', 'Heat, and no fire'],
    vista: ['A bell that has just stopped', 'Red, on the underside of the sea'],
    treasure: ['Something cooling, ticking', 'A lid'],
    lair: ['A hammer, in no hurry'],
  },
  ossuary: {
    fight: ['Feet that stop when you stop', 'Singing, on one note'],
    quiet: ['A heart', 'Sweeping'],
    vista: ['Ribs, going on and on', 'Cold, from very high up'],
    treasure: ['Something red, turning', 'A small bone, humming'],
    lair: ['An organ, holding its breath'],
  },
  unsounded: {
    fight: ['You, from behind', 'Something you have killed'],
    quiet: ['A kitchen, nearly', 'A stair going down to where you are'],
    vista: ['Not yet', 'Everywhere, a long way off'],
    treasure: ['A thing you put down somewhere else', 'A small gold light. Yours'],
    lair: ['Nothing. It is very large'],
  },
};
// one line of a kind, never the same twice running
Story.small.last = {};
Story.little = function (kind) {
  const list = this.small[kind === 'rest' && this.F.cut ? 'restCut' : kind] || [''];
  let i = floor(random() * list.length);
  if (i === this.small.last[kind]) i = (i + 1) % list.length;
  this.small.last[kind] = i;
  return list[i];
};
// Story.heading({ id, region, kind }): always the same words for the same half-shape
Story.heading = function (n) {
  const r = (this.half[n.region] || {})[n.kind] || this.half.any[n.kind] || this.half.any.quiet,
    k = String(n.id || '')
      .split('')
      .reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7);
  return r[k % r.length];
};
