// ───────────────────────── the book: Wick’s notes ─────────────────────────
// Small square writing. Each entry is a list of paragraphs; one with needs shows only when they hold. <ondrel> is the word you gave her.
// know = the flag that puts it in the book (Story.book() hands the screens whatever you have earned)
const WICK_BOOK = {
  people: [
    {
      id: 'you',
      name: 'The Fathomer',
      know: 'wick.met',
      text: [
        ['Knocks clearly. Does not talk. The coat has been taken in at the shoulder.'],
        ['I sewed that coat for somebody else. It has never hung so well.', 'collar'],
      ],
    },
    {
      id: 'isaude',
      name: 'Isaude Marrable',
      know: 'been.shoal',
      text: [
        [
          'Line-tender, twenty-two years. She does not ask how you are, she tells you. I would sooner not put more until you have been a bit further down.',
          '!cut',
        ],
        [
          'There are two. One of them cut a line, and was right to, and did not speak in that house for nine years. The other has her voice and all her kindness and has never seen a chair.',
          'cut',
        ],
        ['I should have liked to introduce them.', 'cut !collar'],
        ['I have introduced them. It went better than I expected.', 'collar'],
      ],
    },
    {
      id: 'wick',
      name: 'Wick',
      know: 'wick.met',
      text: [
        ['That is me. There is nothing to add.', '!ambrose !wick.told'],
        ['Clerk to the winch-house. I was there. I put down the time.', 'wick.told'],
        ['Ambrose.', 'ambrose'],
      ],
    },
    {
      id: 'corrow',
      name: 'Corrow',
      know: 'corrow.met',
      text: [
        [
          'He had eleven aboard and he was half way over. That is as much as he will say, and he says it by talking about rope. I would not tell him anything he has not asked for. He has not asked.',
          '!corrow.told',
        ],
        ['He has stopped. I did not think he could.', 'corrow.told !corrow.after'],
        [
          'He has looked. He says it is a great deal further than he thought, and that he can see your light. He asks me to put that she was called Loveday. I have put it in ink.',
          'corrow.after',
        ],
      ],
    },
    { id: 'loveday', name: 'Loveday Corrow', know: 'corrow.after', text: [['Nine or so. Half fare. She sat up the front.']] },
    {
      id: 'kit',
      name: 'Kit Sennen',
      know: 'laid.perrin',
      text: [
        [
          'Eleven stone two without the coat. Two sugars. Good whistle, boots never done up. Would pull twice when once would do, for the conversation.',
        ],
        ['I have put: <kit>.', 'word.kit'],
      ],
    },
  ],
  keepers: [
    {
      id: 'hermit',
      name: 'The Tolling Hermit',
      know: 'fell.hermit',
      text: [
        [
          'He took a vow of silence and went to live in a bell. I have thought about this a good deal, and I believe he meant it kindly. It was one of Tamsin’s. The sea is down a foot where he was.',
        ],
        ['I have put: <hermit>.', 'word.hermit'],
      ],
    },
    {
      id: 'ondrel',
      name: 'Ondrel, the Hadal Abbess',
      know: 'fell.abbess',
      text: [
        [
          'She sat up thirty years with whatever was down there and never once asked it what it was. Every lamp you lit on the way to see her, she had put out by hand.',
        ],
        ['I have put: <ondrel>.', 'word.ondrel'],
      ],
    },
    {
      id: 'ebb',
      name: 'Saint Ebb, the Hauled',
      know: 'fell.ebb',
      text: [
        [
          'The first of them was let down on a line, and the line came up without him. So they made one out of keels, and let that down every year to look, on a chain a hand too short. It is a long time to be polite about a chain.',
        ],
        ['I have put: <ebb>.', 'word.ebb'],
      ],
    },
    {
      id: 'sisters',
      name: 'Vael and Vesper',
      know: 'fell.sisters',
      text: [
        [
          'Two lights in line will bring a boat home. The parish could pay for one. They sent it across to each other on a rope, all night, every night, and from the water it looked like two.',
        ],
        ['I have put: <sisters>.', 'word.sisters'],
      ],
    },
    {
      id: 'tamsin',
      name: 'Tamsin, the Bellfoundress',
      know: 'fell.tamsin',
      text: [
        ['The sea is held up by bells, and the bells were all hers. People complained of the noise. I was one of them. I have had my letter.'],
        ['I have put: <tamsin>.', 'word.tamsin'],
      ],
    },
    {
      id: 'marrow',
      name: 'The Deacon of Marrow',
      know: 'fell.marrow',
      text: [
        [
          'He was only the organist. One night she stopped, and he was the only one awake, and he put his foot on the pedal. That is all he did. He was not able to take it off.',
        ],
        ['I have put: <marrow>.', 'word.marrow'],
      ],
    },
    { id: 'unsounded', name: 'The Unsounded', know: 'been.unsounded', text: [['I have kept this page clean.']] },
  ],
  creatures: [
    {
      id: 'chorister',
      name: 'Brine Chorister',
      know: 'seen.chorister',
      text: [
        [
          'Novices of Ondrel’s House. They sang so that people would stay asleep, and breathed in turns, because of the gap. What you hear is the same song, taken much too fast.',
        ],
      ],
    },
    {
      id: 'gleaner',
      name: 'Gleaner',
      know: 'seen.gleaner',
      text: [
        [
          'The great net of the Parish. Every house knotted one fathom. When the sea got up it was the only thing in the water to hold on to, so everybody held it, and nobody has thought it was time to let go. It believes you are drowning.',
        ],
      ],
    },
    {
      id: 'mourner',
      name: 'Stilt Mourner',
      know: 'seen.mourner',
      text: [
        [
          'The bearers walked their dead out to the tide on oars, because they were paid in shoes. There is no tide now. This one has kept a little of it in a jar, with somebody asleep in it, and is looking for the rest.',
        ],
      ],
    },
    {
      id: 'hollow',
      name: 'Hollow Fathomer',
      know: 'seen.hollow',
      text: [['A coat, a lamp gone out, and a habit or two. I sewed the names in. If you bring me the name I can at least cross-reference it.']],
    },
    {
      id: 'widow',
      name: 'Lantern Widow',
      know: 'seen.widow',
      text: [
        [
          'She keeps a light on for him. It is a good light and she keeps it beautifully. A number of people have gone to it. None of them was him, and she is not at her best when she is disappointed.',
        ],
      ],
    },
    {
      id: 'hound',
      name: 'Haul Hounds',
      know: 'seen.hound',
      text: [
        [
          'Mooring ropes. They held boats for years, and were told they were good, and nobody has been by to tell them to stop. They pull because it was the pulling that was praised. Mind your cape.',
        ],
      ],
    },
    {
      id: 'fencer',
      name: 'Mantle Fencer',
      know: 'seen.fencer',
      text: [
        [
          'Captain Sepp never lost a duel, because nobody could see him, and it was not sporting, and he knew it. He gives you a little warning now, in colours. I understand that is considered handsome.',
        ],
      ],
    },
    {
      id: 'penitent',
      name: 'Slag Penitent',
      know: 'seen.penitent',
      text: [
        [
          'They went to the Foundry with something on their conscience and asked if it would do. It did. They were told to go round until they felt better.',
        ],
      ],
    },
    {
      id: 'flenser',
      name: 'Flenser',
      know: 'seen.flenser',
      text: [
        [
          'One strip each winter, a rib wide, for the lamps. That was the agreement and he has kept to it. It is only that nobody has told him when it is not winter.',
        ],
      ],
    },
    {
      id: 'deacon',
      name: 'Ossuary Deacon',
      know: 'seen.deacon',
      text: [
        [
          'They put their faces on a shelf to hear her better. What they wear is the little bone from a whale’s ear, polished. I am told you can see yourself in it. I am told they listen to that as well.',
        ],
      ],
    },
    {
      id: 'unlit',
      name: 'The Unlit',
      know: 'seen.unlit',
      text: [
        ['Everybody describes this one differently, and everybody is describing something they killed. Keep the light on it. I will leave a space.'],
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
          'The pilgrim road. People walked down it with lamps so that whoever was out there could find the way home. The saints were only asked to hold them while somebody did up a boot.',
        ],
      ],
    },
    { id: 'stair', name: 'The Stair', know: 'been.stair', text: [['I have been down it more often than up. I cannot account for that.']] },
    {
      id: 'parish',
      name: 'The Drowned Parish',
      know: 'been.parish',
      text: [
        [
          'If a boat came home without its man they turned it over and moved in. It is a very friendly town. Nobody will tell you which house is empty. I had it marked, and I have rubbed it out.',
        ],
      ],
    },
    {
      id: 'kelp',
      name: 'The Long Kelp',
      know: 'been.kelp',
      text: [['They tie their dead to a young stalk and let it grow. It takes forty years. They tell me it is not the waiting, it is the waving.']],
    },
    {
      id: 'vents',
      name: 'The Foundry of Black Smokers',
      know: 'been.vents',
      text: [
        [
          'Every bell holds up its own bit of sea and none of them can hold up anybody else’s. It is the best-run place I have ever mapped, and I could not get out of it fast enough.',
        ],
      ],
    },
    {
      id: 'bight',
      name: 'The Bight',
      know: 'been.bight',
      text: [['Sixty-one fathom. I have had this drawn for nineteen years. It is only a line.']],
    },
    {
      id: 'ossuary',
      name: 'The Ossuary of the Whale That Stayed',
      know: 'been.ossuary',
      text: [
        [
          'One would not go up with the rest. They say she stayed for them. I have drawn her lying down. There is no other way to get her on the sheet.',
        ],
      ],
    },
    { id: 'unsounded', name: 'The Last Fathom', know: 'been.unsounded', text: [['I have left it white. I could say that was accuracy.']] },
  ],
};
// what the book has in it so far: { people: [{ id, name, text }], … , last: the Hollows’ last pages, found: things you have read }
Story.book = function () {
  const fill = t => t.replace(/<(\w+)>/g, (_, k) => this.word(k) || 'nothing yet'),
    out = {};
  for (const part in WICK_BOOK)
    out[part] = WICK_BOOK[part]
      .filter(e => this.flag(e.know))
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
    .map(id => ({ id, name: this.L[id].title, kind: this.L[id].kind, where: this.L[id].where, text: this.L[id].text }));
  return out;
};
