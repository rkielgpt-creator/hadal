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
        'You’re a diver, but you don’t need to hold your breath. The sea has risen into the sky, so you can walk about on the sea floor, with the water high over your head.',
        'Isaude holds the other end of your rope, in the winch-house up on the cliff. She talks to you, and she wants to bring you home.',
      ],
    },
    story: {
      name: 'The story so far',
      text: () => Story.sofar(),
    },
    moving: {
      name: 'Walking and looking',
      text: [
        'Walk with {walk} and look around with {look}.',
        '{run} to run. Running uses up stamina, the thin bar under your life. It comes back as soon as you slow down.',
        'When there’s something you can do, such as lighting a beacon, reading a page or talking to somebody, the screen tells you. {use} to do it.',
        'You can open your chart {chart}, and this book {book}.',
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
        'You’re tied to a rope, and Isaude holds the other end. She can’t see you, but she can hear you, and she feels every step you take.',
        'If you stand still for a while, somewhere quiet, you pull the rope twice. That’s the signal for “talk to me”, and she will.',
        'There are two more signals. One pull means “more rope”, and three pulls mean “pull me up”.',
        'There’s also a rule. If anything that isn’t the diver gets hold of the rope, it has to be cut.',
      ],
    },
  });

  group('Fighting', null, {
    strike: {
      name: 'Striking',
      text: [
        'Your weapon is an anchor. Press {atk} to strike with it, up to three times in a row. The third blow is the hardest.',
        '{charge}. That’s a heavy strike. It’s slow, but it staggers foes sooner, and it cracks hard shells. If you charge it all the way, it shakes the ground as well.',
        'You have other strikes for when you’re running, when you’re coming out of a roll, and when you’re falling.',
        'Striking and rolling use up stamina. It comes back when you stop for a moment. When you have none left, you can’t strike or roll.',
        'A foe is wounded exactly where you hit it. If you cut one apart, the others near it shrink back for a moment.',
      ],
    },
    roll: {
      name: 'Rolling',
      text: [
        'Press {roll} while you’re walking, and you roll. Nothing can hurt you for most of a roll, so roll through a blow, not away from it. If you’re standing still, you hop backwards instead.',
        'If you roll at the very last moment, time slows down. Strike then, and you hit much harder.',
      ],
    },
    lantern: {
      name: 'Raising the lantern',
      text: [
        'Press {flare} just as a blow lands, and the light of your lantern knocks the blow aside. That’s called a parry. It leaves the foe open, it gives you stamina back, and it sets your anchor on fire for a few seconds. A burning anchor hits harder.',
        'You can’t parry a slam, a wave or a grab. Roll clear of those.',
        'If you strike while your lantern is raised, you push the foe away.',
      ],
    },
    dark: {
      name: 'Covering the lantern',
      text: [
        'Hold {flare} down, and you pull your cape over your lantern. Press it again to uncover it. The lantern also comes out when you strike, when you drink, and when a blow hits you.',
        'With your lantern covered, foes see you much later. Foes that lie hidden and wait for you come out later too, and then they have to look for you. Walk slowly, because they still hear you if you run. An eye opens over a foe that’s beginning to notice you. Stand still, and it’s much harder for the foe to see you, so the eye closes again. If the eye turns red, the foe has seen you.',
        'If you strike a foe before it has noticed you, it staggers at once, and you can finish it with one more strike. The biggest foes don’t stagger from that, but it takes away most of their balance.',
        'You can also slip away from a fight. Cover your lantern, get away from the foe, and then stand still or walk slowly. After a moment, it loses you. It searches the place where it last saw you, and then it gives up. Keepers never lose you.',
        'If you press {flare} in the dark while a foe is looking at you from close by, the sudden light blinds it for a moment. And if something breaks, every foe that hears it goes to look. You can use that to lead them away.',
      ],
    },
    stagger: {
      name: 'Staggered foes',
      text: [
        'Every blow takes away some of a foe’s balance, as well as some of its life. Heavy strikes take the most. If you leave a foe alone, it gets its balance back.',
        'A foe that has lost its balance staggers, and it can’t defend itself. Step in close and press {atk} for a finishing blow, which does as much harm as many ordinary ones.',
        'There’s a thin bar under each foe’s life. It fills up as the foe loses its balance, and when it’s full, the foe staggers. If the bar is shining brightly, one heavy strike will fill it.',
      ],
    },
    cast: {
      name: 'Throwing the anchor',
      text: [
        'Your anchor is on a chain, so you can throw it. Press {cast}. It drags a light foe to you, and it drags you to a heavy one.',
        'If you hold {cast}, you swing the anchor round your head before you throw it, up to three times. It hits everyone near you, and each turn makes the throw harder. After the first turn, each one uses up stamina.',
        'While the chain is dragging a light foe to you, hold {cast} again, and you swing the foe round you. Let go, and it flies at whoever you’re looking at.',
        'You can also throw the anchor at things. Some of them fall over, some of them pull you up to them, and anything that hangs over your head comes down.',
      ],
    },
    loads: {
      name: 'Things that hang overhead',
      text: () => [
        'In some fights, something heavy is hanging over you on a rope. If you see drops falling on the ground, look up. Throw your anchor at it with {cast}, and it comes down on whoever is underneath. That could be you, so don’t stand too close.',
        'When it glints brightly, there’s a foe right under it.',
        ...Object.values(Load.defs).filter(d => G.did['load.' + d.id]).map(d => d.tells),
        'When you rest at a beacon, it’s hung up again.',
      ],
      needs: () => !!G.did.loads,
    },
    breaks: {
      name: 'Things you can break',
      text: () => [
        'You can break many of the things that stand about, such as jars, casks and baskets. Strike them, throw your anchor at them with {cast}, or throw a foe into them. You can roll through the light ones, and run straight through jars and baskets.',
        'Some of them are full of lamp oil. Stand beside the oil and press {flare} to raise your lantern. The oil burns for a few seconds, and it hurts everybody who’s standing in it. That could be you, so step back.',
        ...Object.values(Break.defs).filter(d => d.tells && G.did['broke.' + d.id]).map(d => d.tells),
        'Whatever you break stays broken until you rest at a beacon.',
      ],
      needs: () => !!G.did.breaks,
    },
    throws: {
      name: 'Throwing jars and casks',
      text: [
        'You can throw many of the things you can break, such as jars, casks, baskets and small boats. Throw your anchor at one with {cast}. While the anchor is still flying, press {cast} again and hold it. The anchor bites into the thing, and you swing it round you. Let go, and it flies at whoever you’re looking at.',
        'It breaks on whoever it hits. What was in it goes all over them, and sharp pieces of it stay stuck in their bodies. Something heavy, such as a cask or a church pew, can go through more than one foe before it breaks.',
        'A clever foe that sees it coming steps aside, or stops it with its lantern. Throw it while the foe is striking, or looking the other way.',
      ],
      needs: () => !!G.did.hurled || G.did.smashed > 2,
    },
    thrown: {
      name: 'When foes throw things',
      text: [
        'Some foes pick up jars and baskets and throw them at you. Others go round behind a jar and kick it at you. If you strike a foe while it’s holding something over its head, the thing breaks on the foe instead.',
        'When something is flying at you, roll out of its way, or press {atk} to strike it out of the air. You can also press {flare} just before it reaches you, and the light of your lantern breaks it. While you’re swinging the anchor round your head, nothing can get past it.',
        'A heavy strike does more: it sends the thing back at whoever threw it.',
        'You can even catch it. Throw your anchor at it with {cast}, then press {cast} again and hold it. Now you’re the one who’s swinging it.',
      ],
      needs: () => !!G.did.hurledAt,
    },
    fire: {
      name: 'Oil, fire and water',
      text: [
        'If lamp oil goes over a foe, it stays on it for a while, and fire of any kind sets it alight. Press {flare} close to that foe to raise your lantern, or strike it with a burning anchor. Hot coals and molten metal set a foe alight without any oil.',
        'A burning foe loses life all the time. Sooner or later it forgets about you and runs. If it runs into another foe that has oil on it, that one burns too.',
        'Water puts the fire out, and foes know it. If there’s water nearby, they run into it. Some of them roll on the ground instead.',
        'Water also puts out a foe’s lantern. There’s water in the baskets that hold eels, and in the casks that hold fish.',
      ],
      needs: () => !!G.did.oiled || !!G.did.doused,
    },
    lock: {
      name: 'Locking on',
      text: () => [
        'Press {lock} to keep looking at one foe. Look quickly to one side to change to the next one. Press it again to stop.',
        ...(Input.touch ? ['On a touch screen, this happens by itself when a fight starts. If you’re looking at a foe farther off and another one comes right up to you, you turn to the one beside you. You can turn all of this off in Settings, under Controls.'] : []),
      ],
    },
    keeper: {
      name: 'Keepers',
      text: [
        'At the far end of each region there’s a keeper, who is much stronger than anybody you meet on the way. Every keeper has a name. When you’ve beaten one, they don’t come back.',
        'After you’ve met a keeper, look in this book, under Keepers. You’ll find a page about who they are and how they fight.',
      ],
    },
  });

  group('Staying alive', null, {
    heal: {
      name: 'Healing',
      text: [
        'Press {heal} to drink some of the light in your lantern. It heals you, but it takes a moment, and a blow can stop you.',
        'You start with three drinks. The small flames under your bars show how many you have left. When you rest at a beacon, you get them all back.',
        'When a foe hurts you, part of the life you’ve lost stays pale on the bar for a moment. Strike back before it fades, and you win that part back. If you drink instead, it’s gone.',
      ],
    },
    covered: {
      name: 'Oil and crabs on you',
      text: [
        'If a jar of lamp oil breaks on you, the oil stays on you for a while, and any fire sets it alight. That includes your own lantern, so don’t raise it, and stay away from flames.',
        'Roll twice, and the oil is gone. If you’re already burning, a roll puts out about half of the fire. The sea puts it out at once, and washes the oil off as well.',
        'Crabs and eels that fall on you hold on and bite. One roll shakes them all off.',
      ],
      needs: () => !!G.did.oiledHim || !!G.did.bitten,
    },
    drown: {
      name: 'Drowning',
      text: [
        'When your life runs out, you drown, and you wake up at the last beacon that you lit or rested at. You keep everything you were carrying, but the ordinary foes are back on their feet.',
        'You leave a small light behind in the place where you fell. Walk into it, and you get one more drink and a burning anchor.',
        'If you drown again and again, foes start to hit less hard. You can turn that off in Settings, under Difficulty.',
      ],
    },
    unsure: {
      name: 'Things that haven’t made up their mind',
      needs: () => !!G.did.unsure || Undecided.n > 0,
      text: [
        'Here and there something shivers in the silt, with two or three pale lights going round it. It could still be one thing or another. What it looks like depends on where you stand.',
        'When the light of your lantern reaches it, it becomes what you were seeing at that moment. So walk round it first, a few steps outside your own light, and then go closer. If you raise your lantern, it settles from further away.',
        'If you don’t like what you’ve got, cover your lantern and stay beside it. In the dark it comes loose again, and you can choose from another side. That only works as long as you haven’t used it.',
        'Look closely before you choose. Not everybody who waits for you is a friend, and not every chest is a chest.',
      ],
    },
    locks: {
      name: 'Gates and what opens them',
      needs: () => Locks.n > 0 || !!G.did.lock,
      text: [
        'Some gates have small lamps over them. From each lamp a chain leads to something you can work. When that’s done, light runs along the chain and its lamp goes on. When all the lamps are lit, the gate goes up.',
        'A winch: turn it with {use}, or let your anchor bite it from a distance. It runs back by itself, so hurry.',
        'A round plate in the ground wants a weight. You can stand on it, or leave your anchor there and walk on without it. {atk}, {heavy} or {cast} calls it back to your hand, through anybody who’s in the way.',
        'A bowl on three legs wants fire. Light it with {use}, or raise your lantern near it. If there’s more than one, they burn out after a while.',
        'A pale bud opens only in the dark. Cover your lantern, wait beside it, and don’t uncover it until you’re well away.',
        'A row of bells plays a few notes by itself. Strike the same bells in the same order. A rope with a board beside it wants as many pulls as there are notches on the board, and then a moment’s peace.',
        'Once you’ve been through a gate or opened what’s behind it, it stays open.',
      ],
    },
    beacon: {
      name: 'Beacons',
      text: [
        'A beacon is a big old lamp in an iron cage. Light every one you find. If you drown, you wake up at the last one.',
        'Resting at a beacon heals you, fills your lantern and saves the game. It also puts the ordinary foes back on their feet.',
        'While you’re resting, you can spend nacre, tie sinkers to your rope, and travel to any other beacon that you’ve lit. From anywhere else, open the chart and choose a lit beacon there.',
      ],
    },
  });

  group('Growing stronger', null, {
    finds: {
      name: 'What lies about',
      text: [
        'Things that lie on the ground give a light, and the light tells you what they are. You can see it from thirty metres away. Walk up to one, and it comes to your hand by itself.',
        'A low, pale shimmer on the ground is nacre. A tall, thin flame of gold is gear: a sinker for your rope, or something for your anchor. Blue light belongs to the story, such as a lost page. A red light that beats like a heart is a drink for your lantern.',
        'If your lantern can’t hold another drink, the red one stays where it is until you need it. Gear waits until a fight is over. A page rises up in front of you, and you take it with {use}.',
        'If you’re close and still can’t see one, listen. Each kind has a sound of its own.',
      ],
    },
    nacre: {
      name: 'Nacre',
      text: [
        'Nacre is the shiny stuff that pearls are made of, and foes leave it behind when they fall. You never lose it, even if you drown. Spend it at a beacon to raise one of these four things.',
        'Life: how much harm you can take before you drown.',
        'Stamina: how much you can strike, roll and run before you have to stop.',
        'Strength: how hard you hit, and how soon foes stagger.',
        'Lantern: how far your light reaches, and how much each drink heals you. At levels 4, 9 and 15 it also holds one more drink.',
        'Each level costs more than the last, whichever you choose.',
      ],
    },
    sinkers: {
      name: 'Sinkers',
      text: [
        'A sinker is a small weight that somebody lost in the sea. You can tie up to three of them to your rope at a beacon. Each one changes something about you, and you can swap them whenever you rest.',
        'Look for them at the ends of side paths. Further on you can also win them in dares, win them from strong foes called the restless, and buy them from Corrow, the ferryman.',
      ],
    },
  });

  group('Finding your way', beyond, {
    silt: {
      name: 'Shapes in the silt',
      text: [
        'Past Ondrel’s house the sea floor is loose silt, and it keeps shifting. Your lantern turns it solid as you go, and after that it stays as it is.',
        'Where the road divides, you see two or three faint shapes in the dark. Each one is a place that you could go to. Walk up to one and choose it, and it turns solid. The others are gone for good.',
        'Before you choose, you’re told what each one is: a fight, a lookout, quiet ground, something hidden, or a shelter. You’re also told if there’s a beacon.',
      ],
    },
    chart: {
      name: 'Lamps, chart and needle',
      text: [
        'Two orange lamps side by side mark the road that takes you further. One green lamp marks a side path.',
        'Your chart draws itself as you walk. Open it {chart}. It shows you beacons, people, and things that you’ve walked past and not picked up.',
        'Choose any place on the chart, and a brass needle points the way there as you walk.',
      ],
    },
  });

  group('Out on the sea floor', beyond, {
    marked: {
      name: 'Marked foes',
      text: () => [
        'Some foes have a coloured light over their heads. The colour tells you how they’re different from the rest of their kind. They leave more nacre behind than the others.',
        ...Object.values(Traits.defs).map(t => `${t.light}: ${t.name.toLowerCase()}. ${t.text}`),
      ],
    },
    dares: {
      name: 'Dares',
      text: [
        'In some rooms there’s a violet lamp by the way in, and there are foes further on. If you light the lamp before any of them has fallen, you’ve taken on a dare: you have to win that fight by the lamp’s rule.',
        'If you win, you’re paid in nacre, and the third and the eighth dare that you win each give you a sinker too. If you lose, it costs you nothing. Rest at a beacon, and you can try again.',
      ],
    },
    toll: {
      name: 'The bell at a beacon',
      text: [
        'Every beacon past the first shore has a small bell. (It isn’t the big bell. That one’s at the Sounding Stair.) Choose “Ring the beacon’s bell”, and foes come up round the beacon in waves. Each wave is harder than the last.',
        'After every wave, you choose one of three gifts and fight on, or you stop and keep the nacre you’ve won. The gifts only last until you stop.',
        'If you drown, you lose the nacre that you won there. If you walk away from the beacon, you keep it. Beat five waves, and you win a sinker.',
      ],
    },
    fish: {
      name: 'Fish',
      text: [
        'The water has gone, but there are still fish down here. They swim through the air as if nothing had happened. They won’t hurt you, and you can’t catch them.',
        'If you stand still for a few seconds with your lantern lit, they come and circle round it. If you strike, or raise your lantern, you frighten them away.',
        'Fish keep well away from foes, even from one that’s lying still and waiting for you. If they’re swimming round a spot that looks empty, be ready for a fight.',
      ],
    },
    wild: {
      name: 'Wild jellyfish',
      text: [
        'The light in your lantern comes from a small jellyfish. There are wild ones too, but they’re afraid of light. As long as your lantern is burning, they lie on the ground, closed up like glass bulbs.',
        'Hold {flare} to cover your lantern, and stand still. After a few seconds they open, swim up and gather round you. A big one with a golden light inside it can be caught, and it gives you one more drink. The small blue ones are still too young.',
        'If you run, roll or strike close to them, they take fright and flash, and foes come to look. They come back after a while, if it stays dark. The ones that you’ve caught come back when you rest at a beacon.',
      ],
      needs: () => !!G.did.wildMet,
    },
    log: {
      name: 'Wick’s lost pages',
      text: [
        'Wick draws the charts, and he’s lost three pages of an old diary. One is in the Shoal, one is in the Drowned Parish, and one is in the Long Kelp. Look along the side paths for a page that’s burning with a blue flame.',
        'Take them to him, at any table where you find him. He pays you nacre for the first two, and he gives you his brass dividers for the third.',
        'When you rest at a beacon, choose “Wick’s lost pages”, and you’re told where to look.',
      ],
    },
    corrow: {
      name: 'Corrow’s basket',
      text: [
        'Corrow is a ferryman, and his ferry is still up there, floating on the sea over your head. Near the start of each region you’ll see three amber lights, one above the other. That’s where his rope comes down.',
        'Ring the bell on his rope, and talk to him. He lets down a basket of sinkers for you to buy, and he buys the ones that you don’t want.',
      ],
    },
  });
  Handbook.add('restless', {
    group: 'Out on the sea floor',
    needs: freed,
    name: 'The restless',
    text: [
      'When you’ve beaten a region’s keeper, rest at a beacon there. One strong foe gets up again, in a room that you’ve already been through. These foes are called the restless, and your chart shows you where to find them.',
      'Each one has a name, a coloured light like a marked foe, and much more life than the rest of its kind. Beat it, and it leaves a lot of nacre behind. The second one and the sixth one leave a sinker too.',
      'The next time you rest, another one can get up, and it’s a little stronger than the last.',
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
    lamps = 'Two orange lamps side by side mark the road.',
    next = G.bothWeights()
      ? 'You have both weights. Ring the big bell, in the right-hand arch of the Sounding Stair, and Isaude can pull you up.'
      : did.parish
        ? 'You have one of the big bell’s two weights. The other one is in the Long Kelp, straight ahead at the Sounding Stair.'
        : did.kelp
          ? 'You have one of the big bell’s two weights. The other one is in the Drowned Parish, through the left arch at the Sounding Stair.'
          : 'The big bell needs its two weights. One is in the Drowned Parish, through the left arch at the Sounding Stair. The other is in the Long Kelp, straight ahead.',
    keeper = { parish: 'Saint Ebb has', kelp: 'Vael and Vesper have' }[at];
  if (first && !Shoal.beyond)
    return !G.slain.hermit
      ? 'Isaude can pull you up at the big bell, but it can’t ring, because its two weights are missing. Follow the lamps along the road to look for them.'
      : !G.slain.ondrel
        ? 'Follow the lamps to the house of Ondrel, the Hadal Abbess. The road to the big bell and its two weights goes past her.'
        : 'Go through the broken jawbone, on the far right of Ondrel’s house. The road to the big bell begins there.';
  if (first) return 'Follow the road to the Sounding Stair. The big bell is there, and so are the ways to its two weights. ' + lamps;
  if (did.returned)
    return 'You rang the big bell, but somebody else has hold of your rope, so Isaude can’t pull you up. The story stops there for now.' +
      (did.vents ? ' You can go on exploring.' : ' There’s a third weight in the Foundry, through the arch on the far right at the Sounding Stair.');
  if (keeper && !did[at]) return keeper + ' one of the big bell’s two weights, at the far end of this region. ' + lamps;
  if (at === 'vents' && !did.vents)
    return 'There’s a third weight at the far end of the Foundry. The big bell doesn’t need it. ' +
      (G.bothWeights() ? 'You already have the two that it needs.' : 'The two that it needs are in the Drowned Parish and the Long Kelp.');
  return (at !== 'shoal' && did[at] ? 'The flame at the far end takes you back to the Sounding Stair. ' : '') + next;
};
// and what has happened up to now, for somebody who has been away for a week. It grows with every keeper
Story.sofar = function () {
  const did = G.did,
    slain = G.slain;
  return [
    'One night, nineteen years ago, the sea rose into the sky and stayed there. A lot of people were out in their boats, and they never came home. Ever since then, divers have walked along the dry sea floor and looked for them.',
    'You’re one of those divers. Isaude, who holds your rope, thought that she’d lost you. Now she’s found you again, and she wants to bring you home.',
    'She can only pull you up from one place: the big bell, at the Sounding Stair. It can’t ring, because its two weights are missing.',
    did.straight && did.straight !== 'shoal' && 'The current carried you a long way out, past the Shoal, to ' + Regions.defs[did.straight].name.replace(/^The /, 'the ') + '.',
    slain.hermit && 'On the road there you beat the Tolling Hermit, who lived inside a fallen bell. When the bell stopped ringing, the sea came down a little.',
    slain.ondrel && 'Then you beat Ondrel, the Hadal Abbess. She kept the drowned asleep, so that they wouldn’t suffer, and she was afraid that your lantern would wake them.',
    did.parish && 'In the Drowned Parish you won back the bell’s big weight from Saint Ebb. He was a wooden statue, and every year they let him down on chains to look for the missing. He asked you to go on looking.',
    did.kelp && 'In the Long Kelp you won back the bell’s small weight from Vael and Vesper. For forty years the two sisters had kept two lights for the boats, with only one lamp between them.',
    did.vents && 'In the Foundry you won a third weight from Tamsin. She made the bells that hold up the sea, and now nobody is making them.',
    did.returned && 'You rang the big bell and pulled the rope three times, so that Isaude would pull you up. Two pulls came back, and they weren’t from her. Somebody else has hold of your rope, and they want to talk.',
  ].filter(Boolean);
};
