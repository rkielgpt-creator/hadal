// A rule is shown on pickup, at the beacon and in Corrow’s basket. Keep it
// short and self-contained. The second line of the item card carries the story.
if (typeof Sinkers !== 'undefined') {
  const add = (id, d) => (Sinkers.defs[id] ? Object.assign(Sinkers.defs[id], d) : Sinkers.add(id, d));
  add('spoon', {
    name: 'Teaspoon',
    text: 'Somebody’s kitchen drawer is one spoon short.',
    rule: 'Carry one extra drink. Each drink heals 20% less.',
    where: 'shoal',
    mods: { flask: 1, heal: 0.8 },
  });
  add('veilpin', {
    name: 'Veil Pin',
    text: 'It held a sleeper’s veil in place. It’s bent where she lay on it.',
    rule: 'When you raise your lantern, its flash reaches 50% farther. The rest of the time, it is 20% dimmer.',
    where: 'shoal',
    mods: { flare: 1.5, lamp: 0.8 },
  });
  add('oar', {
    name: 'Splint from an Oar',
    text: 'A Mourner mended one of his stilts with it, and wrapped it in a clean white glove.',
    rule: 'Deal 35% more stagger damage but 8% less damage to life.',
    where: 'parish',
    mods: { poise: 1.35, dmg: 0.92 },
  });
  add('needle', {
    name: 'Whale-Ivory Needle',
    text: 'If you leave it threaded overnight, the tear is smaller in the morning.',
    rule: 'Killing a foe restores up to 9 life.',
    where: 'parish',
    on: {
      kill(d, p) {
        p.healT = max(p.healT || 0, 9);
      },
    },
  });
  add('wickend', {
    name: 'Wick End',
    text: 'Two sisters trimmed this wick on alternate nights.',
    rule: 'Your lantern is 30% brighter. Carry one fewer drink. Each drink heals 40% more.',
    where: 'kelp',
    mods: { lamp: 1.3, heal: 1.4, flask: -1 },
  });
  add('collar', {
    name: 'Rope Collar',
    text: 'A Haul Hound’s collar. The dog chewed its way out of it.',
    rule: 'Move 10% faster and roll 12% farther. Take 12% more damage.',
    where: 'kelp',
    mods: { speed: 1.1, roll: 1.12, hurt: 1.12 },
  });
  add('pound', {
    name: 'One-Pound Weight',
    text: 'The grocer who owned it was a cheat. It weighs a good deal more than a pound.',
    rule: 'Heavy strikes deal 32% more damage. Spend 10% more stamina.',
    where: 'vents',
    mods: { heavy: 1.32, stam: 1.1 },
  });
  add('bead', {
    name: 'Bead of Slag',
    text: 'A drop of Foundry iron. Someone scratched “sorry” into it while it was soft.',
    rule: 'Finishing blows on staggered foes deal 50% more damage.',
    where: 'vents',
    mods: { ripo: 1.5 },
  });
  add('catbell', {
    name: 'Bell off a Collar',
    text: 'They put it on the cat to warn the birds. It never worked.',
    rule: 'A lantern parry restores 40 extra stamina.',
    where: 'bight',
    on: {
      parry(d, p) {
        p.st = min(100, p.st + 40);
      },
    },
  });
  add('glove', {
    name: 'Left-Hand Glove',
    text: 'It belonged to somebody who held ropes for a living. The palm is worn right through.',
    rule: 'Spend 20% less stamina. Recover it 15% more slowly.',
    where: 'bight',
    mods: { stam: 0.8, regen: 0.85 },
  });
  add('earbone', {
    name: 'Little Bone',
    text: 'A bone from a whale’s ear. Hold it to your own, and it feels as if somebody is listening.',
    rule: 'Every fourth hit restores 5 life. Taking damage resets the count.',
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
    text: 'It’s from a time when there were still gulls down here.',
    rule: 'Roll 20% farther, and stay safe in it 0.05 seconds longer. Deal 15% less stagger damage.',
    where: 'ossuary',
    mods: { roll: 1.2, iframe: 0.05, poise: 0.85 },
  });
  add('dividers', {
    name: 'Brass Dividers',
    text: 'Wick measures his chart with them. One point stays at home while the other travels.',
    rule: 'Throw the anchor 20% farther. A parry with the lantern gives back 10% of your life.',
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
  add('gauze', {
    name: 'Salt Gauze',
    text: 'A bandage from Ondrel’s house. It has been wrung out many times, and it’s still warm.',
    rule: 'Striking back wins back 70% more lost life. Drinks heal 15% less.',
    where: 'shoal',
    mods: { rally: 1.7, heal: 0.85 },
  });
  add('glass', {
    name: 'Half-Minute Glass',
    text: 'Sailors timed their speed with it. The last few grains of sand never fall.',
    rule: 'Last-instant rolls are easier to time.',
    where: 'parish',
    mods: { grace: 0.07 },
  });
  add('gaffhook', {
    name: 'Barb of a Gaff',
    text: 'The barb off a fishing hook. Somebody began to file it smooth, and then thought better of it.',
    rule: 'Counters after a last-instant roll deal 35% more damage. Spend 8% more stamina.',
    where: 'kelp',
    mods: { slip: 1.35, stam: 1.08 },
  });
  add('match', {
    name: 'A Dry Match',
    text: 'It has been under the sea for nineteen years, and it’s still dry. Nobody can say how.',
    rule: 'A last-instant roll sets your anchor burning for 6 seconds.',
    where: 'any',
    on: {
      slip(d, p) {
        p.heat = max(p.heat, 6);
      },
    },
  });
  add('clapper', {
    name: 'Cold Clapper',
    text: 'You rang the bell through all five waves. This is the tongue that did the ringing.',
    rule: 'Killing a foe sets your anchor burning for 5 seconds.',
    where: 'none',
    found: 1,
    bound: 1,
    on: {
      kill(d, p) {
        p.heat = max(p.heat, 5);
      },
    },
  });
  add('swivel', {
    name: 'Chain Swivel',
    text: 'It lets a chain turn without getting twisted.',
    rule: 'Swing the anchor, or a foe on its chain, round you two more times.',
    where: 'none',
    found: 1,
    bound: 1,
    mods: { turns: 2 },
  });
  add('die', {
    name: 'Weighted Die',
    text: 'It always comes up six. Whoever owned it won a great deal of money, until somebody noticed.',
    rule: 'Killing a foe restores 8% of your max life, if nothing has hurt you since the last kill.',
    where: 'none',
    found: 1,
    bound: 1,
    on: {
      hurt(d, p, st) {
        st.die = 1;
      },
      kill(d, p, st) {
        if (!st.die) p.healT = max(p.healT, 0) + p.maxHp * 0.08;
        st.die = 0;
      },
    },
  });
  add('manacle', {
    name: 'Broken Manacle',
    text: 'It’s still locked. Whoever wore it must have pulled their hand out.',
    rule: 'Striking a foe that is marked or restless deals 15% more damage.',
    where: 'none',
    found: 1,
    bound: 1,
  });
  add('gravechain', {
    name: 'Grave Chain',
    text: 'It used to hang round an empty grave, to keep people from falling in. It was found at the bottom.',
    rule: 'Throw the anchor 15% farther, tear it out of foes 30% harder, and swing it round you one more time.',
    where: 'none',
    found: 1,
    bound: 1,
    mods: { cast: 1.15, haul: 1.3, turns: 1 },
  });
  add('ticket', {
    name: 'Ticket, Child, One Way',
    text: 'It belonged to Loveday, Corrow’s daughter. He never clipped it.',
    rule: 'Earn 20% more nacre.',
    where: 'corrow',
    bound: 1,
    found: 1, // never for sale: he gives it, once he has looked
    mods: { nacre: 1.2 },
  });
  // The original sinkers get their effects in actors/growth.js. Only set
  // copy and default region here, preserving all modifiers and callbacks.
  const describe = (id, where, text, rule, name) => {
    const s = Sinkers.defs[id];
    if (!s) return;
    Object.assign(s, { where: s.where || where, text, rule });
    if (name) s.name = name;
  };
  describe('candle', 'shoal',
    'People light one for a missing sailor. This one has been burning for years, and it’s no shorter.',
    'Below 30% life, your strikes deal 35% more damage.');
  describe('tallow', 'any',
    'Sailors lowered a cup of tallow to find out what the sea floor was made of. This one came up full of hair.',
    'Every third finishing blow on a staggered foe restores one drink.');
  describe('tooth', 'any',
    'Sailors call the seventh wave the Grey Mare, because it’s the biggest. They say that this is one of her teeth.',
    'Strikes out of a run, a hop back or a fall deal 40% more damage.', 'Grey Mare’s Tooth');
  describe('shoe', 'parish',
    'A child’s shoe. Somebody has filled it with lead, so that it would sink.',
    'Light hits cannot interrupt your strikes. Your rolls are 22% shorter.', 'A Child’s Shoe');
  describe('ring', 'parish',
    'A wedding ring. Somebody’s thumb has rubbed one side of it paper-thin.',
    'Survive a fatal hit with 1 life, once between rests.');
  describe('cork', 'parish',
    'However far out you throw it, it’s back in your pocket by the evening.',
    'Throw the anchor 30% farther. Tearing it out of a foe that you dragged in does double damage, and foes thrown off the chain fly much harder.');
  describe('whistle', 'parish',
    'It was used to give orders on a ship. One note meant up, and another meant down.',
    'Pulling your anchor back in restores 34 stamina.', 'Bosun’s Pipe');
  describe('deadeye', 'parish',
    'A wooden block from a ship’s rigging. Its three holes make it look like a shocked face.',
    'You have 0.09 seconds longer to parry with the lantern. Raising it costs 8 extra stamina.');
  describe('thimble', 'kelp',
    'It belonged to a blind woman who mended nets by touch.',
    'Gain 3.5% damage per hit, up to 28%. Taking damage resets it.');
  describe('knot', 'kelp',
    'Whoever tied it didn’t trust the first knot, so they tied a second one on top.',
    'Rolling through a blow restores 32 stamina.');
  describe('float', 'kelp',
    'A glass float off a fishing net. The air inside it is the glassblower’s breath.',
    'Fall more slowly.');
  describe('letter', 'kelp',
    'The water has washed out everything but the first line. You keep hoping that it’s for you.',
    'Earn 30% more nacre. Take 12% more damage.');
  describe('tongue', 'vents',
    'The tongue of a bell that was rung four times for every missing crew.',
    'Fully charged and plunging strikes shake the ground 1.3 m farther out.');
  describe('nail', 'ossuary',
    'A nail from a coffin that was never used. They never found the body.',
    'Max life rises 28%. Drinks heal 28% less.');
}
