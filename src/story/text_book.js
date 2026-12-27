// ───────────────────────── the book: Wick’s notes ─────────────────────────
// Small square writing. Each entry is a list of paragraphs; one with needs shows only when they hold. <ondrel> is the word you gave her.
// know = the flag that puts it in the book (Story.book() hands the screens whatever you have earned). Any one of a|b will do.
// Everything here has to be true of the creature as it fights: a player who is stuck reads this to find out what to do
const WICK_BOOK = {
  people: [
    {
      id: 'you',
      name: 'The Fathomer',
      know: 'wick.met',
      text: [
        ['Fathomers are what we called our divers. This one knocks firmly and does not speak. The coat has been taken in at the shoulder.'],
        ['I stitched that coat for someone else. It has never fitted anyone so well.', 'collar'],
      ],
    },
    {
      id: 'isaude',
      name: 'Isaude Marrable',
      know: 'been.shoal',
      text: [
        [
          'Isaude tended the line at the winch-house for twenty-two years. A good ear and a firm hand. She never asks how you are. She tells you.',
          '!cut',
        ],
        [
          'There are two of them. Isaude Marrable cut Kit’s line. She was right to do it. For nine years afterwards she spoke only to the cat.\nThe other learned to speak by listening to her. Same voice. Same kindness. Never seen a chair.',
          'cut',
        ],
        ['I wish I could introduce them.', 'cut !collar'],
        ['I introduced them today. It went better than I expected.', 'collar'],
      ],
    },
    {
      id: 'wick',
      name: 'Wick',
      know: 'wick.met',
      text: [
        ['That would be me. No further particulars.', '!ambrose !wick.told'],
        ['Clerk to the winch-house. I was there when the line was cut. I noted the time.', 'wick.told'],
        ['Ambrose. I had almost forgotten how to write it.', 'ambrose'],
      ],
    },
    {
      id: 'corrow',
      name: 'Corrow',
      know: 'corrow.met',
      text: [
        [
          'The ferryman was halfway across with eleven passengers when the sea rose. Ask him about that crossing and he will tell you all about the price of rope.',
          '!corrow.told',
        ],
        ['You sent the whistle up to him. For once, Corrow has nothing to say.', 'corrow.told !corrow.after'],
        [
          'He has finally looked down, and says he can see your light. He asked me to write her name in the book. Loveday. I used ink.',
          'corrow.after',
        ],
      ],
    },
    { id: 'loveday', name: 'Loveday Corrow', know: 'corrow.after', text: [['About nine years old. Half fare. Sat at the front of the ferry with a tin whistle in her hand.']] },
    {
      id: 'kit',
      name: 'Kit Sennen',
      know: 'laid.perrin',
      text: [
        [
          'Eleven stone two without the coat. Two sugars in his tea. Whistled beautifully. Never did up his boots. He liked to give the line two pulls just to hear someone answer.',
        ],
        ['You chose <kit>.', 'word.kit'],
      ],
    },
  ],
  keepers: [
    {
      id: 'hermit',
      name: 'The Tolling Hermit',
      know: 'tries.hermit|fell.hermit',
      text: [
        [
          'He lives in the fallen bell on the pilgrim road. He gathers himself before he jumps. Roll clear as the bell lands, then strike while he is winded. Raise your lantern to turn his swings aside.',
          '!fell.hermit',
        ],
        [
          'He took a vow of silence and moved into one of Tamsin’s bells. I am still trying to make sense of that. The sea hangs a foot lower where the bell stood.',
          'fell.hermit',
        ],
        ['You chose <hermit>.', 'word.hermit'],
      ],
    },
    {
      id: 'ondrel',
      name: 'Ondrel, the Hadal Abbess',
      know: 'tries.abbess|fell.abbess',
      text: [
        [
          'She nurses the drowned to sleep and wants your lamp put out. Do not stand still. What reaches up through her floor comes up where you were a moment ago. Her staff can be turned aside with the lantern.',
          '!fell.abbess',
        ],
        [
          'For thirty years she kept watch over the sleepers. She put out every lamp along the pilgrim road by hand. You know how many there were. You lit them again.',
          'fell.abbess',
        ],
        ['You chose <ondrel>.', 'word.ondrel'],
      ],
    },
    {
      id: 'ebb',
      name: 'Saint Ebb, the Hauled',
      know: 'tries.ebb|fell.ebb',
      text: [
        [
          'Chains hold him up and move his hands. Cast the anchor at him three times to break them. A ring on the floor shows where a hand will land. When he raises both, stand close to him.',
          '!fell.ebb',
        ],
        [
          'When they lowered the first saint into the deep, only his line came back. They carved a second saint from old keels and sent him down each year to search. His chain was a hand too short.',
          'fell.ebb',
        ],
        ['You chose <ebb>.', 'word.ebb'],
      ],
    },
    {
      id: 'sisters',
      name: 'Vael and Vesper',
      know: 'tries.sisters|fell.sisters',
      text: [
        [
          'Only the sister with the lamp can be badly hurt. Roll when the lamp flies across, then go to the other. A flare that catches them both stops them both. They have not seen each other in years.',
          '!fell.sisters',
        ],
        [
          'Two lights in line can guide a boat home. The Parish could afford one. All night, every night, the sisters passed a single lamp back and forth on a rope. From the water you saw two.',
          'fell.sisters',
        ],
        ['You chose <sisters>.', 'word.sisters'],
      ],
    },
    {
      id: 'tamsin',
      name: 'Tamsin, the Bellfoundress',
      know: 'fell.tamsin',
      text: [
        ['Tamsin cast every bell that holds up the sea. I once wrote to complain about the noise. I would very much like that letter back.'],
        ['You chose <tamsin>.', 'word.tamsin'],
      ],
    },
    {
      id: 'marrow',
      name: 'The Deacon of Marrow',
      know: 'fell.marrow',
      text: [
        [
          'The organist was the only one awake when the whale’s heart stopped. He put his foot on the pedal and played the beat himself. He never took his foot off.',
        ],
        ['You chose <marrow>.', 'word.marrow'],
      ],
    },
    { id: 'unsounded', name: 'The Unsounded', know: 'been.unsounded', text: [['I have left the rest of this page blank.']] },
  ],
  creatures: [
    {
      id: 'chorister',
      name: 'Brine Chorister',
      know: 'seen.chorister',
      text: [
        [
          'Ondrel’s novices took turns to breathe so the sleepers would never hear a break in their lullaby. You still hear it on the road, sung much too fast.',
        ],
        [
          'From the divers: the hook sticks in the ground when it misses. The needle stabs three times, then rests. The great shell is slow, and shakes the floor. When one draws breath to scream, raise your lantern.',
        ],
      ],
    },
    {
      id: 'gleaner',
      name: 'Gleaner',
      know: 'seen.gleaner',
      text: [
        [
          'Every household in the Parish knotted a fathom of this net. When the sea rose, everyone clung to it. No one ever let go. The net thinks you are drowning.',
        ],
        [
          'From the divers: when it lets go of the ground, get out from under it. Strike the bundle in the middle, or cut the ropes it stands on. Left alone, it knots itself whole again.',
        ],
      ],
    },
    {
      id: 'mourner',
      name: 'Stilt Mourner',
      know: 'seen.mourner',
      text: [
        [
          'The bearers took their dead out to the tide on stilts made of oars. They were paid in shoes and liked to keep them dry. This one still carries a little tide in a jar, and someone asleep in it.',
        ],
        [
          'From the divers: cast your anchor at its legs and it will come down to your height. When it sweeps, the safe place is close in, under its coat. Do not stay there long.',
        ],
      ],
    },
    {
      id: 'hollow',
      name: 'Hollow Fathomer',
      know: 'seen.hollow',
      text: [
        ['An empty coat, a cold lamp and a few old habits. I sewed their names into their collars. Look for the last page of a sounding book where each of them fell.'],
        ['They fight as you do, and tire as you do. Each of them has one habit. Learn it.'],
      ],
    },
    {
      id: 'widow',
      name: 'Lantern Widow',
      know: 'seen.widow',
      text: [
        [
          'She keeps her lamp trimmed for the man she lost. It has brought a great many strangers to her door. Each time, for a moment, she thinks it is him.',
        ],
        [
          'From the divers: her lamp drags in whoever is facing it. Turn your back, or roll. When it goes out, she is on her way round behind you. She always lights it again before she strikes.',
        ],
      ],
    },
    {
      id: 'hound',
      name: 'Haul Hounds',
      know: 'seen.hound',
      text: [
        [
          'These ropes once held boats at their moorings. Every time they pulled tight, someone told them how good they were. No one ever taught them to let go.',
        ],
        [
          'From the divers: they run round to the side you are not watching. When one turns to face you, it is about to bite. If it takes hold, roll or strike it.',
        ],
      ],
    },
    {
      id: 'fencer',
      name: 'Mantle Fencer',
      know: 'seen.fencer',
      text: [
        [
          'Captain Sepp never lost a duel. His opponents could never see him. He must have felt that was unsporting, because now he gives a flash of colour before he strikes.',
        ],
        [
          'From the divers: gold light means a thrust. Red means a lunge from further off than you would think. Blue means he is waiting for you to swing first, and only a heavy strike gets through. If he hides in his own ink, a flare burns it away.',
        ],
      ],
    },
    {
      id: 'penitent',
      name: 'Slag Penitent',
      know: 'seen.penitent',
      text: [
        [
          'They brought their guilty consciences to the Foundry and asked if that would do for payment. It did. They were told to keep walking in circles until they felt better.',
        ],
        [
          'From the divers: no blade opens the shell. Stand in front of a wall when it rolls, and step aside. The wall will crack it. When it kneels to pray, strike the fire in its chest before it finishes.',
        ],
      ],
    },
    {
      id: 'flenser',
      name: 'Flenser',
      know: 'seen.flenser',
      text: [
        [
          'One strip of blubber as wide as a rib, every winter, to keep the lamps burning. He keeps his side of the bargain. Who is going to tell him winter is over?',
        ],
      ],
    },
    {
      id: 'deacon',
      name: 'Ossuary Deacon',
      know: 'seen.deacon',
      text: [
        [
          'To hear the whale better they put their faces away on a shelf. Each wears a polished bone from a whale’s ear in its place. I am told you can see your reflection in it.',
        ],
      ],
    },
    {
      id: 'unlit',
      name: 'The Unlit',
      know: 'seen.unlit',
      text: [
        ['I have a dozen descriptions. No two agree. Each witness describes something they killed. Keep your light on it.'],
      ],
    },
  ],
  places: [
    {
      id: 'shoal',
      name: 'The Shoal of the First Fathom',
      know: 'been.shoal',
      text: [
        [
          'Pilgrims carried lamps along this road to guide the lost home. One of them stopped to tie a boot, and asked a stone saint to hold the lamp. The saint is still holding it.',
        ],
      ],
    },
    { id: 'stair', name: 'The Sounding Stair', know: 'been.stair', text: [['I have walked down this stair more often than I have walked up. I have counted twice.']] },
    {
      id: 'parish',
      name: 'The Drowned Parish',
      know: 'been.parish',
      text: [
        [
          'When a boat came home without its owner, the family turned it over and lived under the hull. There is one empty house. I marked it on the chart, then thought better of it.',
        ],
      ],
    },
    {
      id: 'kelp',
      name: 'The Long Kelp',
      know: 'been.kelp',
      text: [['They bind the dead to young stalks of kelp. It takes forty years to reach the surface. The families tell me the hardest part is seeing them wave as the current passes.']],
    },
    {
      id: 'vents',
      name: 'The Foundry of Black Smokers',
      know: 'been.vents',
      text: [
        [
          'Each bell holds up its own patch of sea. No other bell can take the strain if one breaks. The place runs like clockwork. I was glad to leave.',
        ],
      ],
    },
    {
      id: 'bight',
      name: 'The Bight',
      know: 'been.bight',
      text: [['Sixty-one fathoms. For nineteen years I have had just one line on this part of the chart.']],
    },
    {
      id: 'ossuary',
      name: 'The Ossuary of the Whale That Stayed',
      know: 'been.ossuary',
      text: [
        [
          'One whale stayed behind when the others rose. They say she stayed for them. I have drawn her lying down. No other way to fit her on the page.',
        ],
      ],
    },
    { id: 'unsounded', name: 'The Last Fathom', know: 'been.unsounded', text: [['White paper. I could claim that the chart is accurate.']] },
  ],
};
// what the book has in it so far: { people: [{ id, name, text }], … , last: the Hollows’ last pages, found: things you have read }
Story.book = function () {
  const fill = t => t.replace(/<(\w+)>/g, (_, k) => {
    const word = this.word(k);
    return word ? `“${word}”` : 'to leave this line blank';
  });
  const out = { craft: Handbook.pages() };
  for (const part in WICK_BOOK)
    out[part] = WICK_BOOK[part]
      .filter(e => e.know.split('|').some(k => this.flag(k)))
      .map(e => ({
        id: e.id,
        name: e.name,
        text: e.text
          .filter(([, needs]) => this.test(needs))
          .map(([t]) => fill(t))
          .join('\n'),
      }));
  out.last = Object.keys(HOLLOW_BOOK)
    .filter(k => this.F['laid.' + k])
    .map(k => ({ id: k, name: HOLLOW_BOOK[k].name, text: HOLLOW_BOOK[k].last }));
  if (this.H['book.isaude']) out.last.push({ id: 'isaude', name: 'Isaude Marrable', text: this.L['book.isaude'].text });
  out.found = this.ids
    .filter(id => this.L[id].on === 'read' && this.H[id] && id !== 'book.isaude')
    .map(id => ({ id, name: this.L[id].title, kind: this.L[id].kind, where: this.L[id].where, text: this.reading(this.L[id]) }));
  return out;
};
