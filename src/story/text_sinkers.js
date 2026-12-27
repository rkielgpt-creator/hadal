// A rule is shown on pickup, at the beacon and in Corrow’s basket. Keep it
// short and self-contained. The second line of the item card carries the story.
if (typeof Sinkers !== 'undefined') {
  const add = (id, d) => (Sinkers.defs[id] ? Object.assign(Sinkers.defs[id], d) : Sinkers.add(id, d));
  add('spoon', {
    name: 'Teaspoon',
    text: 'Six spoons in the drawer. Only this one went to sea.',
    rule: 'Carry one extra drink. Each drink heals 20% less.',
    where: 'shoal',
    mods: { flask: 1, heal: 0.8 },
  });
  add('veilpin', {
    name: 'Veil Pin',
    text: 'Bent where a sleeping cheek pressed against it.',
    rule: 'Flares reach 50% farther. Your lantern is 20% dimmer.',
    where: 'shoal',
    mods: { flare: 1.5, lamp: 0.8 },
  });
  add('oar', {
    name: 'Splint from an Oar',
    text: 'Bound in a white glove. Even the fingertips are spotless.',
    rule: 'Deal 35% more stagger damage but 8% less damage to life.',
    where: 'parish',
    mods: { poise: 1.35, dmg: 0.92 },
  });
  add('needle', {
    name: 'Whale-Ivory Needle',
    text: 'Leave it threaded overnight. By morning the tear is smaller.',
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
    text: 'The dog chewed through it from the inside.',
    rule: 'Move 10% faster and roll 12% farther. Take 12% more damage.',
    where: 'kelp',
    mods: { speed: 1.1, roll: 1.12, hurt: 1.12 },
  });
  add('pound', {
    name: 'One-Pound Weight',
    text: 'The stamp says one pound. The scales disagree.',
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
    text: 'A rope has worn a groove straight through the palm.',
    rule: 'Spend 20% less stamina. Recover it 15% more slowly.',
    where: 'bight',
    mods: { stam: 0.8, regen: 0.85 },
  });
  add('earbone', {
    name: 'Little Bone',
    text: 'Press it to your ear. Someone is listening back.',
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
    text: 'A gull dropped it before the sea rose.',
    rule: 'Roll 20% farther, and stay safe in it 0.05 seconds longer. Deal 15% less stagger damage.',
    where: 'ossuary',
    mods: { roll: 1.2, iframe: 0.05, poise: 0.85 },
  });
  add('dividers', {
    name: 'Brass Dividers',
    text: 'Wick keeps one point at home while the other travels.',
    rule: 'Cast 20% farther. A lantern parry restores 10% of your max life.',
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
    text: 'It has been wrung out many times. It is still wet, and still warm.',
    rule: 'Striking back wins back 70% more lost life. Drinks heal 15% less.',
    where: 'shoal',
    mods: { rally: 1.7, heal: 0.85 },
  });
  add('glass', {
    name: 'Half-Minute Glass',
    text: 'For timing the log line. The sand has stopped just short of the end.',
    rule: 'Last-instant rolls are easier to time.',
    where: 'parish',
    mods: { grace: 0.07 },
  });
  add('gaffhook', {
    name: 'Barb of a Gaff',
    text: 'Someone filed off the maker’s name, then started on the barb, then thought better of it.',
    rule: 'Counters after a last-instant roll deal 35% more damage. Spend 8% more stamina.',
    where: 'kelp',
    mods: { slip: 1.35, stam: 1.08 },
  });
  add('match', {
    name: 'A Dry Match',
    text: 'Nineteen years under the sea, and still dry. Nobody can say how.',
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
    text: 'The bell rang five times. This is what was doing the ringing.',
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
    text: 'It lets a chain turn without twisting. The ship it came from could have used it.',
    rule: 'The whirled anchor, or a foe swung on its chain, can make two more turns.',
    where: 'none',
    found: 1,
    bound: 1,
    mods: { turns: 2 },
  });
  add('die', {
    name: 'Weighted Die',
    text: 'It has come up six every time for nineteen years. Nobody was down here to pay.',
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
    text: 'Whoever wore it got one hand out. It is still locked.',
    rule: 'Striking a foe that is marked or restless deals 15% more damage.',
    where: 'none',
    found: 1,
    bound: 1,
  });
  add('gravechain', {
    name: 'Grave Chain',
    text: 'It was put up round an empty grave. It was found at the bottom of it.',
    rule: 'Cast 15% farther, tear the anchor out of foes 30% harder, and whirl it one more turn.',
    where: 'none',
    found: 1,
    bound: 1,
    mods: { cast: 1.15, haul: 1.3, turns: 1 },
  });
  add('ticket', {
    name: 'Ticket, Child, One Way',
    text: 'Corrow never clipped her ticket.',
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
    'A candle for a sailor. Only the side facing you is warm.',
    'Below 30% life, your strikes deal 35% more damage.');
  describe('tallow', 'any',
    'Sounders use tallow to sample the seabed. This cup came back full of hair.',
    'Every third finishing blow on a staggered foe restores one drink.');
  describe('tooth', 'any',
    'The seventh wave is the Grey Mare. Someone bit her back.',
    'Strikes out of a run, a hop back or a fall deal 40% more damage.', 'Grey Mare’s Tooth');
  describe('shoe', 'parish',
    'A child’s shoe, heavy with lead. It would have sunk at once.',
    'Light hits cannot interrupt your strikes. Your rolls are 22% shorter.', 'A Child’s Shoe');
  describe('ring', 'parish',
    'A thumb has rubbed one side of the gold paper-thin.',
    'Survive a fatal hit with 1 life, once between rests.');
  describe('cork', 'parish',
    'Throw it out to sea. By evening it’s back in your pocket.',
    'Cast 30% farther. Tearing the anchor out of a foe you hauled in deals double damage, and foes thrown off the chain fly much harder.');
  describe('whistle', 'parish',
    'One note for up, one for down. No note for “I’m still here.”',
    'Hauling in your anchor restores 34 stamina.', 'Bosun’s Pipe');
  describe('deadeye', 'parish',
    'A wooden block from the rigging. Two eyes and a mouth wide open.',
    'Flares can parry for 0.09 seconds longer and cost 8 extra stamina.');
  describe('thimble', 'kelp',
    'She mended nets by touch. The needle is still in there somewhere.',
    'Gain 3.5% damage per hit, up to 28%. Taking damage resets it.');
  describe('knot', 'kelp',
    'The first knot held. The second was for peace of mind.',
    'Rolling through a blow restores 32 stamina.');
  describe('float', 'kelp',
    'A single breath, sealed in glass.',
    'Fall more slowly.');
  describe('letter', 'kelp',
    'Only the greeting is legible. You keep checking the name.',
    'Earn 30% more nacre. Take 12% more damage.');
  describe('tongue', 'vents',
    'It rang four times for a missing crew. It still counts to four.',
    'Fully charged and plunging strikes shake the ground 1.3 m farther out.');
  describe('nail', 'ossuary',
    'They sent him out in a boat. The coffin stayed on shore.',
    'Max life rises 28%. Drinks heal 28% less.');
}
