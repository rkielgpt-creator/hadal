// ───────────────────────── the handbook: how everything works, in plain words ─────────────────────────
// The first part of the book, so that nobody has to look anything up outside the game: one page for each thing you can do or run into.
// Handbook.add(id, { group, name, text, needs })
//   text   paragraphs, or a function that gives them. {atk} {heavy} {roll} {flare} {cast} {heal} {lock} stand for a button, and {walk} {look}
//          {run} {charge} {use} {chart} {book} for what the hands have to do. Both are written for whatever the player is holding (UI.inHand)
//   hands  true to print the list of buttons under the text
//   needs  a function that says whether the page is in the book yet. It is marked as new when it appears, and again when its words change
// Whoever adds a rule to the game adds a page here, or a line to one. A hint in play may be short, because this says it in full.
// Keep it plain: say what to do, then what happens. Everything has to be true of the code.
const Handbook = Registry('handbook page');
{
  const beyond = () => !!World.realms.shoal?.nodes.some(n => n.id > 0 && n.been), // past Ondrel's house, on foot or by the current
    freed = () => ['shoal', 'parish', 'kelp', 'vents'].some(r => Restless.freed(r)),
    group = (name, needs, pages) => {
      for (const id in pages) Handbook.add(id, { group: name, needs, ...pages[id] });
    };

  group('First things', null, {
    task: {
      name: 'What to do next',
      text: () => [
        Story.task(),
        'You are a diver. One night the sea rose into the sky and stayed there, so now you can walk on its bed, with the water high over your head.',
        'Isaude holds the other end of your rope, up at the winch. She feels what happens to you, and she talks to you.',
      ],
    },
    moving: {
      name: 'Walking and looking',
      text: [
        'Walk with {walk} and look around with {look}.',
        '{run} to run. Running takes stamina, the thin bar under your life. It comes back as soon as you slow down.',
        'When there is something you can do, a prompt says what it is: light a beacon, read, take, talk. {use} to do it.',
        'Open the chart {chart}, and this book {book}.',
      ],
    },
    buttons: {
      name: 'Buttons',
      hands: true, // and the list of what each button does
      text: () => (Input.touch ? ['Your thumbs can change places in Settings, under Controls.'] : Input.dev === 'pad' ? ['Settings has more choices, under Controls.'] : ['You can change the keys in Settings, under Controls.']),
    },
    rope: {
      name: 'The rope',
      text: [
        'Isaude can’t see you. She hears you, and she feels you through the rope.',
        'Stand still for a while, somewhere quiet, and you pull the rope twice. That means “talk to me”, and she will.',
        'Divers have four signals. One pull: more line. Two pulls: talk to me. Three pulls: haul me up. No pull at all, and the rope is cut.',
      ],
    },
  });

  group('Fighting', null, {
    strike: {
      name: 'Striking',
      text: [
        'Press {atk} to strike, up to three times in a row. The third blow is the hardest.',
        '{charge}. A heavy strike is slow, but it staggers foes sooner and cracks hard shells. A full charge shakes the ground round it.',
        'You strike in a different way while you run, as you come out of a roll, and while you fall.',
        'Blows and rolls take stamina. It comes back when you pause. With none left, you can’t strike or roll.',
        'Where you strike is where the wound is. Cut a foe apart, and the ones near it shrink back for a moment.',
      ],
    },
    roll: {
      name: 'Rolling',
      text: [
        'Press {roll} while you walk, and you roll. For most of the roll nothing can hurt you, so go through a blow, not away from it. If you are standing still, you hop back instead.',
        'Roll at the very last instant and time slows. Strike then, and the blow hits much harder.',
      ],
    },
    lantern: {
      name: 'Raising the lantern',
      text: [
        'Press {flare} just as a blow lands, and the light turns the blow aside. This is a parry. It leaves the foe open, gives you stamina back, and sets your anchor burning for a few seconds. A burning anchor hits harder.',
        'Slams, waves and grabs can’t be parried. Roll clear of those.',
        'Strike while the lantern is raised, and you shove the foe away.',
      ],
    },
    stagger: {
      name: 'Staggered foes',
      text: [
        'Every blow wears down a foe’s balance as well as its life. Heavy strikes do it fastest. If you leave a foe alone, it steadies itself again.',
        'When its balance breaks, it stands open. Step in close and press {atk} for a finishing blow, which is worth many ordinary ones.',
        'Under every foe’s life is a second, thinner bar. It fills as the foe’s balance goes. When it is full, the foe staggers. If it burns bright, one heavy strike will fill it.',
      ],
    },
    cast: {
      name: 'Casting the anchor',
      text: [
        'Press {cast} to throw the anchor on its chain. A light foe is hauled to you. A heavy one stays put, and you are hauled to it.',
        'Hold {cast}, and the anchor swings round you first, up to three times. It strikes everyone near, and each turn makes the throw harder. Every turn after the first takes stamina.',
        'While the chain hauls a light foe in, hold {cast} again. You swing the foe round you, and when you let go, it flies at whoever you are looking at.',
        'The anchor also bites into things in the sea: some can be pulled over, some pull you up to them, and what hangs overhead comes down.',
      ],
    },
    loads: {
      name: 'What hangs overhead',
      text: () => [
        'Over some fights something heavy hangs on a line. Where something drips on the ground, look up. Cast the anchor at it with {cast}, and it comes down on whoever is below. It hits you too, if you stand close.',
        'When it glints brightly, a foe is right under it.',
        ...Object.values(Load.defs).filter(d => G.did['load.' + d.id]).map(d => d.tells),
        'Rest at a beacon, and it is hauled up again.',
      ],
      needs: () => !!G.did.loads,
    },
    breaks: {
      name: 'What can be broken',
      text: () => [
        'Much of what stands about can be broken. Strike it, cast the anchor at it with {cast}, or throw a foe into it. A roll goes through the light things, and you can run straight through jars and baskets.',
        'If oil runs out, raise the lantern beside it with {flare}. The oil burns for a few seconds, and hurts everyone who stands in it.',
        ...Object.values(Break.defs).filter(d => d.tells && G.did['broke.' + d.id]).map(d => d.tells),
        'What you break stays broken until you rest at a beacon.',
      ],
      needs: () => !!G.did.breaks,
    },
    lock: {
      name: 'Locking on',
      text: () => [
        'Press {lock} to keep your eyes on one foe. Look sharply to one side to change to the next. Press it again to look away.',
        ...(Input.touch ? ['On a touch screen this happens by itself when a fight starts. You can turn that off in Settings, under Controls.'] : []),
      ],
    },
    keeper: {
      name: 'Keepers',
      text: [
        'Each stretch of the sea bed has a keeper at the far end, much stronger than anything on the way there. A keeper has a name, and stays down once you have defeated it.',
        'Wick writes down how each one fights. After you have met a keeper, look for its page in this book, under Keepers.',
      ],
    },
  });

  group('Staying alive', null, {
    heal: {
      name: 'Healing',
      text: [
        'Press {heal} to drink light from your lantern. It heals you, but it takes a moment, and a blow can stop it.',
        'You start with three drinks. The small flames under your bars show how many are left. Resting at a beacon gives them all back.',
        'When a foe hurts you, part of the life you lost stays pale on the bar for a moment. Strike back before it fades, and that part is yours again. Drinking gives it up.',
      ],
    },
    drown: {
      name: 'Drowning',
      text: [
        'When your life runs out, you wake at the last beacon you lit or rested at. You keep everything you carry, but the ordinary foes are on their feet again.',
        'Where you fell, a small light stays behind. Walk into it for one more drink and a burning anchor.',
        'If you keep drowning, foes begin to hit less hard. You can turn that off in Settings, under Difficulty.',
      ],
    },
    beacon: {
      name: 'Beacons',
      text: [
        'Light every beacon you find. If you drown, you wake at the last one.',
        'Resting at a beacon heals you, fills your lantern and saves the game. It also puts the ordinary foes back on their feet.',
        'While you rest, you can spend nacre, tie on sinkers, and travel to any other beacon you have lit.',
      ],
    },
  });

  group('Growing stronger', null, {
    nacre: {
      name: 'Nacre',
      text: [
        'Foes leave nacre behind when they fall. It is mother-of-pearl, and drowning never costs you what you carry. Spend it at a beacon to raise one of four things.',
        'Life: how much harm you can take before you drown.',
        'Stamina: how many blows and rolls you have, and how far you can run, before you must rest.',
        'Strength: how hard you hit, and how soon foes stagger.',
        'Lantern: how far your light reaches, and how much each drink heals. At levels 4, 9 and 15 it also holds one more drink.',
        'Each level costs more than the last, whichever you choose.',
      ],
    },
    sinkers: {
      name: 'Sinkers',
      text: [
        'Sinkers are small things that other people lost to the sea. Tie up to three to your rope at a beacon. Each one changes a rule, and you can change them whenever you rest.',
        'Look for them down side paths. Dares and the restless have some that nobody else has, and Corrow sells others.',
      ],
    },
  });

  group('Finding your way', beyond, {
    silt: {
      name: 'Shapes in the silt',
      text: [
        'The sea bed has no fixed shape until a light reaches it. Your lantern sets it hard as you go, and after that it stays.',
        'Where the road forks, two or three faint shapes hang in the dark. Walk up to them and choose one. It becomes solid ground, and the others are gone for good.',
        'Before you choose, you are told what each one is: a fight, a lookout, quiet ground, something hidden, or shelter. You are also told if it has a beacon.',
      ],
    },
    chart: {
      name: 'Lamps, chart and needle',
      text: [
        'Two warm lamps side by side stand on the road that takes you further. One sea-green lamp marks a side path.',
        'The chart is drawn as you walk. Open it {chart}. It shows beacons, people, and things you have passed and not picked up.',
        'Choose any place on it, and a brass needle points the way there as you walk.',
      ],
    },
  });

  group('Out on the sea bed', beyond, {
    marked: {
      name: 'Marked foes',
      text: () => [
        'Some foes carry a coloured light over their heads. The colour tells you what is different about them. They leave more nacre than others.',
        ...Object.values(Traits.defs).map(t => `${t.light}: ${t.name.toLowerCase()}. ${t.text}`),
      ],
    },
    dares: {
      name: 'Dares',
      text: [
        'Some rooms with foes in them have a violet lamp by the way in. Light it before anybody falls, and you take on its dare: win this fight on its terms.',
        'Winning pays nacre, and the third and the eighth dare you win each give a sinker. Failing costs nothing. Rest at a beacon, and you can try again.',
      ],
    },
    toll: {
      name: 'Ringing the bell',
      text: [
        'At any beacon past the first shore you can choose “Ring the bell”. Foes come up round the beacon in waves, and each wave is harder than the last.',
        'After every wave, take one of three gifts and fight on, or stop and keep the nacre you have earned. The gifts last until the bell is quiet.',
        'If you drown, you lose what you earned there. If you walk away from the beacon, you keep it. Beat five waves, and a sinker is yours.',
      ],
    },
    fish: {
      name: 'Fish',
      text: [
        'The sea has gone up, but fish still swim down here, through the air, as if nothing had happened. They do you no harm, and you can’t catch them.',
        'Stand still for a few seconds with your lantern lit, and they come and circle it. Blows frighten them off, and so does raising the lantern.',
        'They keep well away from foes, even from one that lies still and waits for you. Where they swim round a spot that looks empty, be ready.',
      ],
    },
    log: {
      name: 'Wick’s lost pages',
      text: [
        'Wick keeps the charts, and his log has lost three pages. One is in the Shoal, one in the Drowned Parish and one in the Long Kelp. Look down the side paths for a page burning blue.',
        'Bring them to him, at any table where you find him. He pays nacre for the first two and gives you his brass dividers for the third.',
        'At a beacon, “Wick’s log” tells you where to look.',
      ],
    },
    corrow: {
      name: 'Corrow’s basket',
      text: [
        'Corrow’s ferry is still up there, afloat on the sea over your head. Near the start of each region, three amber lights hang one above the other. That is where his rope comes down.',
        'Ring the bell there and talk to him. He lowers a basket of sinkers to buy, and he buys the ones you don’t want.',
      ],
    },
  });
  Handbook.add('restless', {
    group: 'Out on the sea bed',
    needs: freed,
    name: 'The restless',
    text: [
      'After a region’s keeper has fallen, rest at a beacon there, and one of the restless rises in a room you have already crossed. Your chart shows where it waits.',
      'It has a name, a coloured light like a marked foe, and far more life than its kind. Defeat it for a large sum of nacre. The second and the sixth also leave a sinker.',
      'After your next rest another can rise, a little stronger.',
    ],
  });
}
// the pages that are in the book now, as the screens want them
Handbook.pages = () =>
  Handbook.where(p => !p.needs || p.needs()).map(p => ({
    id: p.id,
    group: p.group,
    name: p.name,
    hands: p.hands,
    text: (typeof p.text === 'function' ? p.text() : p.text).join('\n'),
  }));

// What there is to do now, in a sentence or two that can be understood by somebody who has forgotten everything. The pause screen shows it
Story.task = function () {
  const did = G.did,
    at = G.region,
    first = at === 'shoal' && !this.F['been.stair'],
    lamps = 'Two warm lamps side by side mark the road.',
    next = G.bothWeights()
      ? 'You have both weights. Ring the bell for home, in the right-hand arch of the Sounding Stair, and Isaude can wind you in.'
      : did.parish
        ? 'You have one of the two weights. The other is in the Long Kelp, straight ahead at the Sounding Stair.'
        : did.kelp
          ? 'You have one of the two weights. The other is in the Drowned Parish, through the left arch at the Sounding Stair.'
          : 'The bell for home needs its two weights back. One is in the Drowned Parish, through the left arch at the Sounding Stair. The other is in the Long Kelp, straight ahead.',
    keeper = { parish: 'Saint Ebb has', kelp: 'Vael and Vesper have' }[at];
  if (first && !Shoal.beyond)
    return !G.slain.hermit
      ? 'The bell for home has lost its two weights, and without it Isaude can’t wind you in. Follow the lamps along the road and look for them.'
      : !G.slain.ondrel
        ? 'Follow the lamps to the house of Ondrel, the Hadal Abbess. The way on to the two weights is behind her.'
        : 'Go through the broken jawbone on the far right of Ondrel’s house. The road to the two weights begins there.';
  if (first) return 'Follow the road to the Sounding Stair, where the ways to the two weights begin. ' + lamps;
  if (did.returned)
    return 'You have rung the bell for home, and there is nothing more you have to do. The sea bed is still there to explore.' +
      (did.vents ? '' : ' There is a third weight in the Foundry, through the warm arch furthest right at the Sounding Stair.');
  if (keeper && !did[at]) return keeper + ' one of the two weights for the bell, at the far end of this region. ' + lamps;
  if (at === 'vents' && !did.vents)
    return 'There is a third weight at the far end of the Foundry. The bell for home can do without it. ' +
      (G.bothWeights() ? 'You already have its two.' : 'Its own two are in the Drowned Parish and the Long Kelp.');
  return (at !== 'shoal' && did[at] ? 'Take the light across the water back to the Sounding Stair. ' : '') + next;
};
