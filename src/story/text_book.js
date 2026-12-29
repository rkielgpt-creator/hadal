// ───────────────────────── the book: Wick’s notes ─────────────────────────
// Small square writing. Each entry is a list of paragraphs; one with needs shows only when they hold. <ondrel> is the word you gave her.
// know = the flag that puts it in the book (Story.book() hands the screens whatever you have earned). Any one of a|b will do.
// First who or what somebody is, in words that need nothing else to be understood. Then how to deal with them. Everything here has to be true of
// the creature as it fights: a player who is stuck reads this to find out what to do
const WICK_BOOK = {
  people: [
    {
      id: 'you',
      name: 'You',
      know: 'wick.met',
      text: [
        ['One of the winch-house’s divers. You knock firmly, and you don’t speak. Somebody has made your coat smaller at the shoulders.'],
        ['It was me. I made it smaller for Isaude. It fits you better than it ever fitted her.', 'collar'],
      ],
    },
    {
      id: 'isaude',
      name: 'Isaude Marrable',
      know: 'been.shoal',
      text: [
        [
          'She works the winch and holds the divers’ ropes. She has done it for twenty-two years, and she has a good ear and a firm hand. She won’t ask you how you are. She’ll tell you.',
          '!cut',
        ],
        [
          'There are two of them. Isaude Marrable is the woman who cut Kit’s rope. It was the rule, and she was right to do it. For nine years afterwards she spoke only to the cat.\nThe other one is the voice on your rope. It learned to speak by listening to her, and it really believed that it was her. It has her voice and her kindness, but it has never seen a chair.',
          'cut',
        ],
        ['I wish that I could introduce them to each other.', 'cut !collar'],
        ['Today I introduced them to each other. It went better than I expected.', 'collar'],
      ],
    },
    {
      id: 'wick',
      name: 'Wick',
      know: 'wick.met',
      text: [
        ['That’s me. I make the charts. There’s nothing else to tell.', '!ambrose !wick.told'],
        ['I used to be the clerk at the winch-house. I was there when Kit’s rope was cut. I wrote down the time.', 'wick.told'],
        ['My name is Ambrose. I had almost forgotten how to spell it.', 'ambrose'],
      ],
    },
    {
      id: 'corrow',
      name: 'Corrow',
      know: 'corrow.met',
      text: [
        [
          'He runs the ferry. On the night the sea went up, he was halfway across with eleven passengers. If you ask him about it, he tells you all about the price of rope instead.',
          '!corrow.told',
        ],
        ['You sent the whistle up to him. For once, Corrow has nothing to say.', 'corrow.told !corrow.after'],
        [
          'He has looked down at last, and he says that he can see your light. He asked me to write his daughter’s name in this book. Loveday. I used ink.',
          'corrow.after',
        ],
      ],
    },
    {
      id: 'loveday',
      name: 'Loveday Corrow',
      know: 'corrow.after',
      text: [['Corrow’s daughter. She was about nine years old. She used to sit at the front of the ferry and play a tin whistle.']],
    },
    {
      id: 'kit',
      name: 'Kit Sennen',
      know: 'laid.perrin',
      text: [
        [
          'Our first diver. He weighed 156 pounds, and he took two sugars in his tea. He whistled beautifully, and he never did up his boots. He used to pull the rope twice, just to hear somebody answer.',
        ],
        ['The word you gave him was <kit>.', 'word.kit'],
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
          'He lives in the fallen bell on the road, and he won’t let anybody past. He crouches before he jumps. Roll out of the way as the bell comes down, and strike before he gets up again. You can turn his swings aside with your lantern.',
          '!fell.hermit',
        ],
        [
          'He had sworn never to speak again, and then he went to live inside a bell. I still don’t understand it. It was one of the bells that hold up the sea, and now that it’s silent, the sea hangs a foot lower over that road.',
          'fell.hermit',
        ],
        ['The word you gave him was <hermit>.', 'word.hermit'],
      ],
    },
    {
      id: 'ondrel',
      name: 'Ondrel, the Hadal Abbess',
      know: 'tries.abbess|fell.abbess',
      text: [
        [
          'She looks after the drowned and keeps them asleep. Light wakes them, so she wants to put out your lantern. Keep moving, because her tentacles come up through the floor just where you were standing. You can turn her staff aside with your lantern.',
          '!fell.abbess',
        ],
        [
          'She sat up with the drowned every night for nineteen years. She put out every lamp along that road herself, so that nothing would wake them. You lit them all again on your way.',
          'fell.abbess',
        ],
        ['The word you gave her was <ondrel>.', 'word.ondrel'],
      ],
    },
    {
      id: 'ebb',
      name: 'Saint Ebb, the Hauled',
      know: 'tries.ebb|fell.ebb',
      text: [
        [
          'He’s a wooden statue, hanging on chains, and the chains move his hands. Throw your anchor at him three times to break them. A ring on the floor shows you where a hand is about to land. When he lifts both hands, stand close to him.',
          '!fell.ebb',
        ],
        [
          'The first Saint Ebb was a real man. He went down on a rope to look for the drowned, and only the rope came back. So the Parish made a wooden one, and let him down on chains every year to go on looking. Nobody noticed that the chains were too short.',
          'fell.ebb',
        ],
        ['The word you gave him was <ebb>.', 'word.ebb'],
      ],
    },
    {
      id: 'sisters',
      name: 'Vael and Vesper',
      know: 'tries.sisters|fell.sisters',
      text: [
        [
          'They throw one lamp back and forth between them. Only the sister who is holding it can be badly hurt. When the lamp flies across, roll out of its way, and then go for the other one. If the light of your lantern catches both of them, they stop to look at each other. That’s your chance.',
          '!fell.sisters',
        ],
        [
          'A boat needs two lights, one behind the other, to find its way home. The Parish could only afford one lamp. So every night, all night, the sisters threw it back and forth, and from the water it looked like two.',
          'fell.sisters',
        ],
        ['The word you gave them was <sisters>.', 'word.sisters'],
      ],
    },
    {
      id: 'tamsin',
      name: 'Tamsin, the Bellfoundress',
      know: 'tries.tamsin|fell.tamsin',
      text: [
        [
          'She makes the bells that hold up the sea. She pours and throws melted metal out of a ladle. When the ladle is empty, she has to walk off and fill it, so attack her then. When the furnace in her chest opens, let the fire go past you and strike the opening. When she jumps, the great bell comes down in the middle of the floor, so don’t stand under it.',
          '!fell.tamsin',
        ],
        ['She made every one of the bells that hold up the sea. I once wrote her a letter to complain about the noise. I wish that I could have it back.', 'fell.tamsin'],
        ['The word you gave her was <tamsin>.', 'word.tamsin'],
      ],
    },
    {
      id: 'marrow',
      name: 'The Deacon of Marrow',
      know: 'fell.marrow',
      text: [
        [
          'He was the whale’s organist. On the night that her heart stopped, he was the only one awake. He put his foot on the pedal and played the heartbeat himself, so that nobody would know. After a few years he forgot that it was him.',
        ],
        ['The word you gave him was <marrow>.', 'word.marrow'],
      ],
    },
    {
      id: 'unsounded',
      name: 'The Unsounded',
      know: 'been.unsounded',
      text: [['Nobody has ever met it and come back to tell me. I’ve left the rest of this page blank.']],
    },
  ],
  creatures: [
    {
      id: 'chorister',
      name: 'Brine Chorister',
      know: 'seen.chorister',
      text: [
        [
          'They were Ondrel’s young nurses. They sang the drowned to sleep, and took turns to breathe, so that the song never stopped. They still sing it on the road, much too fast.',
        ],
        [
          'How to fight them: a hook sticks in the ground when it misses. A needle stabs three times, and then rests. The big shell is slow, and it shakes the floor. When one of them takes a deep breath, it’s about to scream, so raise your lantern.',
        ],
      ],
    },
    {
      id: 'gleaner',
      name: 'Gleaner',
      know: 'seen.gleaner',
      text: [
        [
          'It used to be a fishing net. Every family in the Parish had made a piece of it. On the night the sea went up, people held on to it, and nobody ever let go. Now it thinks that you’re drowning, and it wants to pull you out.',
        ],
        [
          'How to fight it: when it lets go of the ground, it’s about to drop on you, so get out from under it. Strike the bundle in the middle, or cut the ropes that it stands on. If you leave it alone, it knots itself together again.',
        ],
      ],
    },
    {
      id: 'caulker',
      name: 'Devil Caulker',
      know: 'seen.caulker',
      text: [
        [
          'The longest seam in a ship, down by the keel, is called the devil. Somebody has to lie underneath and stop it up with tar. He was lying there when the ship came down on him. He’s as flat as a plank now, and he still can’t bear a leak. To him, that’s what you are: water, coming in between the boards.',
        ],
        [
          'How to fight him: when he’s under the floor, he’s blind. He follows your steps, and the light of your lantern through the cracks. Cover the lantern and stand still, and he’ll lose you. A heavy blow goes through the boards and hits him. Two or three will knock him loose, and then he falls as far as there is to fall.',
        ],
      ],
    },
    {
      id: 'buoyman',
      name: 'Cork Saviour',
      know: 'seen.buoyman',
      text: [
        [
          'When a ship was sinking, he used to fire a rope out to it with a little brass gun, and bring people home along the rope, one at a time. He wore a jacket made of cork, so that he would float. On the night the sea went up, he floated. He’s still tied to the ground by one rope, and he’s still trying to save people. He has just seen you.',
        ],
        [
          'How to fight him: roll when the gun goes off. If the rope catches you, he’ll pull you over to him, and you’ll fall if you break free halfway. Cut the rope he’s tied to and he’ll shoot up into the air, then come down hard where you were standing. Every float you burst brings him lower. His boots are the only heavy thing about him, so think before you take them.',
        ],
      ],
    },
    {
      id: 'vigil',
      name: 'Vigil',
      know: 'seen.vigil',
      text: [
        [
          'One night a year, every family put a candle in a shell and set it on the water for somebody who hadn’t come home. Then they stayed and watched until the last one went out. When the sea went up, nobody was left to watch. The candles got tired of waiting. Now they go about together, looking for the people they were lit for.',
        ],
        [
          'How to fight it: wide swings put out the most candles, and so does a jar of water, but the others will light them again. The one that matters is the blue one, in a glass jar. It’s always there, somewhere in the middle. When the rest draw back from it, strike.',
        ],
      ],
    },
    {
      id: 'topman',
      name: 'Shroud Topman',
      know: 'seen.topman',
      text: [
        [
          'When a sailor died at sea, they sewed him into his hammock with two cannonballs at his feet, and put the last stitch through his nose, to be sure. This one had worked all his life at the top of the mast. Then the sea went up, and he wanted to go up after it. The cannonballs won’t let him. He has been pulling at them ever since.',
        ],
        [
          'How to fight him: when he whistles, he’s going to dive. The cannonballs stick in the ground and hold him there for a moment, like a kite. Your anchor brings him down as well. If he drops on top of you, hit out until you’re clear. Tear off a wing and he’ll never fly again. Or leave his wings alone, and break his chain. He won’t fight you after that.',
        ],
      ],
    },
    {
      id: 'chapel',
      name: 'Chapel of Ease',
      know: 'seen.chapel',
      text: [
        [
          'It was built for people who lived too far away to walk to church. When the water came, they got underneath and lifted it onto their shoulders, and others climbed on top of them to lift it higher. A clerk stood at the front and knocked on the boards: once to stop, twice to go on. He never told them they could put it down.',
        ],
        [
          'How to fight it: when a leg lifts off the ground, get away from it. Break two legs and the whole thing comes down. Or go up. There’s a ladder on each side of the porch, and your anchor will pull you there too. Deal with the clerk first. Then knock on the door, three times.',
        ],
      ],
    },
    {
      id: 'wether',
      name: 'Wether',
      know: 'seen.wether',
      text: [
        [
          'Every flock on the Down had a wether: an old ram who knew the way, with a bell round his neck, so that the others could follow him in bad weather. On the night of the great fog this one went over the edge, and four hundred of them followed the bell. He still knows the way. He looks where he puts his feet now.',
        ],
        [
          'He means no harm. When he looks round at you, go after him, because he knows where things are that nobody has found. If you hit him by accident, stop, and he’ll forgive it. If you hit him again, his bell cracks and the fog comes down. The flock can’t see where it’s going, but it goes round anybody who stands still. So does he, if you stand there for long enough.',
        ],
      ],
    },
    {
      id: 'mourner',
      name: 'Stilt Mourner',
      know: 'seen.mourner',
      text: [
        [
          'The Mourners carried the dead out to sea. They walked on stilts made of oars, to keep their shoes dry. This one is still carrying somebody, asleep in the jar on his back.',
        ],
        [
          'How to fight it: throw your anchor at its legs, and it’ll come down to your height. When it sweeps its oar round, you’re safe close in, under its coat. Don’t stay there for long.',
        ],
      ],
    },
    {
      id: 'hollow',
      name: 'Hollow Fathomer',
      know: 'seen.hollow',
      text: [
        [
          'This is the coat of a diver who never came back, and there’s nobody inside it. I sewed their names into their collars. When one of them falls, look for the last page of their notebook.',
        ],
        ['How to fight them: they fight just as you do, and they get tired just as you do. Each of them has one habit. Watch for it, and you’ll know when to strike.'],
      ],
    },
    {
      id: 'widow',
      name: 'Lantern Widow',
      know: 'seen.widow',
      text: [
        [
          'Her husband was lost at sea, and she lit a lamp to bring him home. It brings strangers to her door instead. Every time, for a moment, she thinks that it’s him.',
        ],
        [
          'How to fight her: her lamp drags in anybody who faces it. Turn your back on it, or roll. When the lamp goes out, she’s on her way round behind you. She always lights it again before she strikes.',
        ],
      ],
    },
    {
      id: 'hound',
      name: 'Haul Hounds',
      know: 'seen.hound',
      text: [
        [
          'They used to be mooring ropes. Every time they held a boat through a storm, somebody told them that they were good. Nobody ever taught them to let go.',
        ],
        [
          'How to fight them: they run round to the side that you’re not watching. When one of them turns to face you, it’s about to bite. If it gets hold of you, roll, or strike it.',
        ],
      ],
    },
    {
      id: 'fencer',
      name: 'Mantle Fencer',
      know: 'seen.fencer',
      text: [
        [
          'Captain Sepp’s swordsmen never lost a duel, because nobody could see them. The captain decided that this wasn’t fair. Now they have to show a colour before they strike.',
        ],
        [
          'How to fight them: a gold light means a thrust. Red means a long lunge, from further away than you’d think. Blue means that he’s waiting for you to swing first, and only a heavy strike gets through. If he hides in a cloud of ink, the light of your lantern burns it away.',
        ],
      ],
    },
    {
      id: 'penitent',
      name: 'Slag Penitent',
      know: 'seen.penitent',
      text: [
        [
          'He was ashamed of something he had done, and he went to the Foundry to be punished. They told him to walk in circles until he felt better. He’s still walking, and the slag has set hard all over him.',
        ],
        [
          'How to fight him: no blade can cut that shell. Stand in front of a wall, and when he rolls at you, step aside. The wall will crack him open. When he kneels down to pray, strike the fire in his chest before he finishes.',
        ],
      ],
    },
    {
      id: 'casting',
      name: 'Misrun',
      know: 'seen.casting',
      text: [
        [
          'Tamsin is short of workers, so she makes new ones out of melted metal. When there isn’t enough metal in the mould, they stop at the waist. That’s called a misrun. They burn whatever they touch.',
        ],
        ['How to fight them: keep away from them for about twenty seconds. As they cool down, they get slower and slower, and once they’re cold, one blow breaks them.'],
      ],
    },
    {
      id: 'flenser',
      name: 'Flenser',
      know: 'seen.flenser',
      text: [
        [
          'Every winter he cuts one strip of blubber off the whale, as wide as a rib, so that people have oil for their lamps. He has never taken more than that. Nobody has told him that winter is over.',
        ],
      ],
    },
    {
      id: 'deacon',
      name: 'Ossuary Deacon',
      know: 'seen.deacon',
      text: [
        [
          'The deacons spend their lives listening to the whale’s heart. They thought that their faces were getting in the way, so they took them off. Each of them wears a polished bone from a whale’s ear instead.',
        ],
      ],
    },
    {
      id: 'unlit',
      name: 'The Unlit',
      know: 'seen.unlit',
      text: [
        ['I’ve heard twelve descriptions of it, and no two of them are the same. I think it takes the shape of whatever you’ve killed. Keep your light on it.'],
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
          'This is the old pilgrims’ road. People carried lamps along it, to help the lost find their way home. One of them asked a stone saint to hold his lamp for a minute, while he tied his boot. The saint is still holding it.',
        ],
      ],
    },
    {
      id: 'stair',
      name: 'The Sounding Stair',
      know: 'been.stair',
      text: [['All the roads meet here. This is where the big bell hangs, and it’s the only place that a diver can be pulled up from.']],
    },
    {
      id: 'parish',
      name: 'The Drowned Parish',
      know: 'been.parish',
      text: [
        [
          'This used to be a fishing village. When a boat came home with nobody in it, the family turned it over and lived underneath it. That’s why all the roofs are boats.',
        ],
      ],
    },
    {
      id: 'kelp',
      name: 'The Long Kelp',
      know: 'been.kelp',
      text: [
        [
          'This is where people bury their dead. They tie them to the young kelp, and as it grows, it carries them up to the sea. It takes forty years. The families say that the hardest part is that they seem to wave.',
        ],
      ],
    },
    {
      id: 'vents',
      name: 'The Foundry of Black Smokers',
      know: 'been.vents',
      text: [
        [
          'This is where Tamsin makes her bells. Each one holds up its own piece of the sea, and if it breaks, no other bell can take its place. It’s a very well-run foundry. I was glad to leave.',
        ],
      ],
    },
    {
      id: 'bight',
      name: 'The Bight',
      know: 'been.bight',
      text: [['Sixty-one fathoms down. This is the patch that I left blank on the chart, because this is where we lost Kit.']],
    },
    {
      id: 'ossuary',
      name: 'The Ossuary of the Whale That Stayed',
      know: 'been.ossuary',
      text: [
        [
          'When the sea went up, the whales went with it. One of them stayed behind, and she died here. People say that she stayed for their sake. I drew her lying down, because she wouldn’t fit on the page any other way.',
        ],
      ],
    },
    {
      id: 'unsounded',
      name: 'The Last Fathom',
      know: 'been.unsounded',
      text: [['Nobody has ever come back from here, so this part of the chart is plain white paper. At least there are no mistakes in it.']],
    },
  ],
};
// what the book has in it so far: { people: [{ id, name, text }], … , last: the Hollows’ last pages, found: things you have read }
Story.book = function () {
  // the word you gave somebody, or that you gave none
  const fill = t => {
    let none = false;
    const s = t.replace(/<(\w+)>/g, (_, k) => {
      const word = this.word(k);
      none = none || !word;
      return `“${word}”`;
    });
    return none ? 'You didn’t want to choose a word, so I’ve left this line blank.' : s;
  };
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
