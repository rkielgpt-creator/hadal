// ───────────────────────── sinkers: relics tied to the line ─────────────────────────
// The hero seat’s growth.js holds the first of these and the machinery (mods, events). These are the rest, in the same shape,
// and a few of the first set told again so that they agree with everything else. where = the region they are to be found in.
if (typeof Sinkers !== 'undefined') {
  const add = (id, d) => (Sinkers.defs[id] ? Object.assign(Sinkers.defs[id], d) : Sinkers.add(id, d));
  add('spoon', {
    name: 'Teaspoon',
    text: 'There were six. This is the one that went to sea.',
    rule: 'One more drink of light. Each gives a little less.',
    where: 'shoal',
    mods: { flask: 1, heal: 0.8 },
  });
  add('veilpin', {
    name: 'Veil Pin',
    text: 'Bent. Somebody turned over in their sleep.',
    rule: 'The flare reaches half as far again. The lantern gives less light.',
    where: 'shoal',
    mods: { flare: 1.5, lamp: 0.8 },
  });
  add('oar', {
    name: 'Splint from an Oar',
    text: 'Bound with a white glove. The glove is still clean.',
    rule: 'Your blows tell more on their balance, and less on them.',
    where: 'parish',
    mods: { poise: 1.35, dmg: 0.92 },
  });
  add('needle', {
    name: 'Whale-Ivory Needle',
    text: 'Leave it threaded and it will have done a little by morning.',
    rule: 'Every foe you finish mends you a little.',
    where: 'parish',
    on: {
      kill(d, p) {
        p.healT = max(p.healT || 0, 9);
      },
    },
  });
  add('wickend', {
    name: 'Wick End',
    text: 'Trimmed yesterday. Trimmed the day before by somebody else.',
    rule: 'The lantern reaches further and gives more. It holds one drink less.',
    where: 'kelp',
    mods: { lamp: 1.3, heal: 1.4, flask: -1 },
  });
  add('collar', {
    name: 'Rope Collar',
    text: 'Chewed right round, by the owner.',
    rule: 'You are quicker on your feet. What hits you hits harder.',
    where: 'kelp',
    mods: { speed: 1.1, roll: 1.12, hurt: 1.12 },
  });
  add('pound', {
    name: 'One-Pound Weight',
    text: 'It is not one pound.',
    rule: 'Heavy blows fall harder. Everything costs a little more.',
    where: 'vents',
    mods: { heavy: 1.32, stam: 1.1 },
  });
  add('bead', {
    name: 'Bead of Slag',
    text: 'Somebody’s sorry, set hard.',
    rule: 'Finishing a staggered foe does half as much again.',
    where: 'vents',
    mods: { ripo: 1.5 },
  });
  add('catbell', {
    name: 'Bell off a Collar',
    text: 'For the birds’ sake. It never helped the birds.',
    rule: 'Answer a blow with the lantern and your breath comes back.',
    where: 'bight',
    on: {
      parry(d, p) {
        p.st = min(100, p.st + 40);
      },
    },
  });
  add('glove', {
    name: 'Left-Hand Glove',
    text: 'Worn through at the palm, by rope.',
    rule: 'Everything costs less breath. It is slower to come back.',
    where: 'bight',
    mods: { stam: 0.8, regen: 0.85 },
  });
  add('earbone', {
    name: 'Little Bone',
    text: 'Hold it to your ear and you can hear somebody listening.',
    rule: 'Every fourth blow in a row gives back a little life.',
    where: 'ossuary',
    on: {
      hit(d, p, st) {
        if ((st.ear = (st.ear || 0) + 1) % 4 === 0) p.hp = min(p.maxHp, p.hp + 5);
      },
      hurt(d, p, st) {
        st.ear = 0;
      },
    },
  });
  add('feather', {
    name: 'Gull Feather',
    text: 'From before.',
    rule: 'Rolls go further, and are safer. Your blows weigh less.',
    where: 'ossuary',
    mods: { roll: 1.2, iframe: 0.05, poise: 0.85 },
  });
  add('dividers', {
    name: 'Brass Dividers',
    text: 'One foot stays at home. The other goes as far as it can.',
    rule: 'Your cast reaches a fifth further. Turn a blow with the lantern to recover a tenth of your life.',
    where: 'wick',
    found: 1,
    bound: 1,
    mods: { cast: 1.2 },
    on: {
      parry(d, p) {
        if (p.hp >= p.maxHp) return;
        p.hp = min(p.maxHp, p.hp + round(p.maxHp / 10));
        UI.healPulse();
      },
    },
  });
  add('ticket', {
    name: 'Ticket, Child, One Way',
    text: 'He never clipped it.',
    rule: 'Foes leave more nacre.',
    where: 'corrow',
    bound: 1,
    found: 1, // never for sale: he gives it, once he has looked
    mods: { nacre: 1.2 },
  });
  const WHERE = {
    candle: 'shoal',
    tallow: 'any',
    tooth: 'any',
    shoe: 'parish',
    ring: 'parish',
    cork: 'parish',
    whistle: 'parish',
    deadeye: 'parish',
    thimble: 'kelp',
    knot: 'kelp',
    float: 'kelp',
    letter: 'kelp',
    tongue: 'vents',
    nail: 'ossuary',
  };
  for (const id in WHERE) if (Sinkers.defs[id] && !Sinkers.defs[id].where) Sinkers.defs[id].where = WHERE[id];
  // signals on this line are pulls, so what the tender has is a pipe for the deck
  if (Sinkers.defs.whistle) add('whistle', { name: 'Bosun’s Pipe', text: 'One note for up, one for down. There is no note for I am still here.' });
}
