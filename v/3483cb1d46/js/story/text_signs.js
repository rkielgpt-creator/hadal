// ───────────────────────── things written down, and things overheard ─────────────────────────
// Rooms ask for one by id, or for '*' and the story chooses one you have not read. fixed = only where somebody puts it by name.
// kind says what it is written on (post stone slate paper tag chalk brass hymn bottle page thing). then = what it says if you come back knowing more.

// ── the stair
Story.add({ who: '', on: 'read', where: 'stair' }, [
  { id: 'stair.wear', kind: 'thing', title: 'A step', text: 'Worn hollow in the middle, the way a step is.\nThe wear only goes one way.' },
  { id: 'stair.three', kind: 'stone', title: 'Three hands, carved, pointing', text: 'CHOIR.\nBREATH.\nHAMMER.\nA fourth has been chiselled off.' },
  { id: 'stair.bottom', kind: 'chalk', title: 'Chalk, two hands', text: 'This way to the bottom.\nYou said that at the last one.' },
  {
    id: 'stair.psalm',
    kind: 'hymn',
    title: 'Psalm for low water, last verse. Not sung',
    text: 'Haul in the lead, haul in the light,\nhaul in the chair. The loaf has gone.\nSomething was hungry there tonight,\nand folded the cloth the loaf was on.',
  },
]);

// ── the Drowned Parish. Every roof is a boat that came home without somebody
Story.add({ who: '', on: 'read', where: 'parish' }, [
  { id: 'parish.ardle', kind: 'stone', title: 'Under a mooring stone', text: 'HERE IS NOT JOSEPH ARDLE.\nWE HAVE KEPT THE PLACE FOR HIM.' },
  { id: 'parish.tull', kind: 'stone', title: 'Under a mooring stone', text: 'HERE ARE NOT THE BROTHERS TULL.\nTHEY ARE NOT HERE TOGETHER.' },
  {
    id: 'parish.roe',
    kind: 'stone',
    title: 'Under a mooring stone',
    text: 'MARTIN ROE.\nBORN THE FOURTH OF MARCH.\nThe rest of the stone has been left smooth.',
  },
  {
    id: 'parish.intent',
    kind: 'brass',
    title: 'Over a door, on the inside of the bow',
    text: 'GOOD INTENT, 28 FEET.\nHE LIVED ON HER AND WE LIVE IN HER.',
  },
  {
    id: 'parish.bottle',
    kind: 'bottle',
    title: 'A window made of bottles. In one, the letter has unrolled a little',
    text: '…and tell Mother it was not the boat’s fault…',
  },
  { id: 'parish.corks', kind: 'paper', title: 'Pinned beside the window', text: 'Please do not draw the corks.\nWe know what they probably say.' },
  {
    id: 'parish.rota',
    kind: 'paper',
    title: 'Candle rota',
    text: 'Monday, Mrs Tull.\nTuesday, Mrs Tull.\nWednesday, somebody.\nThursday, somebody.\nFriday, Mrs Tull thanks whoever it is.',
  },
  {
    id: 'parish.eleven',
    kind: 'paper',
    fixed: 1,
    title: 'Bearers’ register, the first page after the sea got up',
    text: 'Found on the flats at first light, eleven. Sitting in two rows of five with one in front, very upright, as you would in a boat.\nNo tide to give them to. We dug. None of us had dug before.',
  },
  {
    id: 'parish.girl',
    kind: 'paper',
    fixed: 1,
    title: 'Bearers’ register, the same page',
    text: 'The one in front was a girl, nine or so, with a tin whistle in her left hand. East wall, out of the wind.\nWe put the whistle in with her. Then we took it out again, in case anybody should come asking.',
  },
  { id: 'parish.whistle', kind: 'tag', fixed: 1, title: 'A tin whistle on a nail', text: 'IN CASE.' },
  {
    id: 'parish.coat',
    kind: 'paper',
    title: 'Bearers’ register, a later page',
    text: 'Passed us on the road at first light, going down: one coat, walking.\nTook our hats off. Did not like to say.',
  },
  {
    id: 'parish.alto',
    kind: 'paper',
    title: 'Choir practice, a note',
    text: 'Whoever is singing alto from under the floor is now ahead of the altos.\nPlease do not encourage it. It is not flat.',
  },
  {
    id: 'parish.ropewalk',
    kind: 'paper',
    title: 'Ropewalk ledger',
    text: 'To the winch-house, best hemp line, one hundred fathom.\nReturned, nothing.\nSecond request sent. Third request sent by a boy, who came back and asked not to be sent again.',
  },
  { id: 'parish.school', kind: 'slate', title: 'School register', text: 'Present, 9.\nAbsent, 14.\nAnswered for somebody else, 14.' },
  {
    id: 'parish.banns',
    kind: 'paper',
    title: 'Church door',
    text: 'Banns, for the third year.\nIf any person knows where he is, they are to say so now.',
  },
  {
    id: 'parish.moorings',
    kind: 'chalk',
    title: 'Beside a hawser',
    text: 'Check your moorings nightly.\nIf the house has turned round, it is looking for something. Let it.',
  },
  {
    id: 'parish.knock',
    kind: 'chalk',
    title: 'On the inside of a front door',
    text: 'If it knocks the way he did, that only means it was listening when he did.',
  },
  {
    id: 'parish.nineteen',
    kind: 'stone',
    title: 'At the foot of the church',
    text: 'NINETEEN CAME IN ON THE MORNING TIDE, SAILS SET, IN LINE, WITH NOBODY ABOARD.\nTHEY HAD KEPT THEIR PLACES.',
  },
  { id: 'parish.penny', kind: 'paper', title: 'Parish news', text: 'The Penny house went up in the night with the kettle on.\nThey waved.' },
  {
    id: 'parish.net',
    kind: 'paper',
    title: 'About the great net',
    text: 'Every house to knot one fathom.\nThe Widow Crake has done two and will not say who the other is for.',
  },
  {
    id: 'parish.pinned',
    kind: 'tag',
    title: 'Pinned to the saint’s hem',
    text: 'Look for: one man, brown coat, laughs at his own jokes.\nIf he is happy, leave him.',
  },
  {
    id: 'parish.short',
    kind: 'chalk',
    title: 'Sexton’s chalk, behind a pillar',
    text: 'The chain is a hand too short. It has always been a hand too short.\nI have measured it three times and told nobody, and nobody has thanked me.',
  },
  {
    id: 'parish.relic',
    kind: 'brass',
    fixed: 1,
    title: 'Under the glass',
    text: 'THE END OF THE LINE THAT CAME BACK.\nAnd below, very small, in pencil: it has not been cut. It has been untied.',
  },
  { id: 'parish.shoes', kind: 'tag', title: 'Bearers’ wages', text: 'One pair of shoes, dry.\nIt is expected that you will keep them so.' },
  { id: 'parish.lost', kind: 'chalk', title: 'On a sail loft wall', text: 'LOST is a good word. You can come back from it.' },
  {
    id: 'parish.pegs',
    kind: 'thing',
    fixed: 1,
    title: 'Fifteen pegs for fifteen coats',
    text: 'One has been put lower than the rest, by somebody who had to reach.',
    then: { needs: 'collar', text: 'One has been put lower than the rest.\nIt is exactly your height.' },
  },
  {
    id: 'parish.hymn',
    kind: 'hymn',
    title: 'Evening hymn',
    text: 'Turn her over, turn her over, her keel to the sky,\nand put in a chimney and keep the bed dry.\nThere’s one in the timber who’ll not come to tea.\nLay him a place, as he’d lay one for me.',
  },
]);

// ── the Long Kelp. The dead are tied to young stalks and go up as slowly as weed grows
Story.add({ who: '', on: 'read', where: 'kelp' }, [
  {
    id: 'kelp.ellen',
    kind: 'tag',
    title: 'Tied at the foot of a stalk',
    text: 'ELLEN VARCOE.\nStarted the ninth of April. Due up in forty years.\nPlease do not hurry her.',
  },
  { id: 'kelp.grandad', kind: 'tag', title: 'Tied at the foot of a very old stalk', text: 'Grandad.\nNearly there.' },
  {
    id: 'kelp.brothers',
    kind: 'tag',
    title: 'Tied at the foot of a stalk',
    text: 'Going up beside his brother. They were not speaking.\nIt is a long way.',
  },
  {
    id: 'kelp.breath',
    kind: 'tag',
    title: 'Tied to a bladder, with the breath still in it',
    text: 'The last one was only a cough.\nWe have used the one before it, which was a laugh.',
  },
  { id: 'kelp.knot', kind: 'chalk', title: 'Over a bench', text: 'Tie the neck twice.\nThere is not a spare.' },
  {
    id: 'kelp.tom',
    kind: 'thing',
    title: 'Pencil marks on a stalk, the way you would measure a child',
    text: 'TOM, 4.\nTOM, 5.\nTOM, 6.\nThe next is thirty feet up.',
  },
  { id: 'kelp.first', kind: 'chalk', title: 'At the foot of the oldest', text: 'First one up, please tell the rest what it’s like.' },
  {
    id: 'kelp.tally',
    kind: 'post',
    fixed: 1,
    title: 'A post hung with cork tags, one for everybody',
    text: 'UP THIS YEAR, 11.\nUP IN ALL, 2,306.\nLEFT TO DO THE TYING, 1.',
  },
  {
    id: 'kelp.sleepers',
    kind: 'thing',
    fixed: 1,
    title: 'Names cut in one stalk, each beside its knot',
    text: 'GRANDMOTHER.\nFATHER. MOTHER.\nJOHN. ELLEN.\nTHE SMALL ONE.\nAnd by the empty sling: I have a few things to see to.',
  },
  {
    id: 'kelp.kiln',
    kind: 'chalk',
    fixed: 1,
    title: 'Kiln book',
    text: 'East cut burns green. West cut burns clear.\nBurned one of the old ones by mistake, and the glass came out with somebody in it. He looked quite well. We have put him in a window.',
  },
  {
    id: 'kelp.boats',
    kind: 'chalk',
    fixed: 1,
    title: 'On the hide of an upturned boat',
    text: 'If you are looking for me, I am not under the third one.',
  },
  {
    id: 'kelp.kept',
    kind: 'tag',
    fixed: 1,
    title: 'Tied to an empty sling, with a lamp beside it',
    text: 'I know what you said.\nIt is here anyway.',
  },
  { id: 'kelp.wayup', kind: 'post', fixed: 1, title: 'A board, where people came to look', text: 'YOU MAY WAVE.\nDO NOT BECKON.' },
  { id: 'kelp.fruit', kind: 'post', title: 'A board at a fork', text: 'THE FRUIT IS NOT LAMPS.\nIt would like to be.' },
  {
    id: 'kelp.count',
    kind: 'chalk',
    title: 'On a stalk, in a watchman’s hand',
    text: 'Counted the lights going up. 2,306.\nCounted them again. 2,307.',
  },
  {
    id: 'kelp.held',
    kind: 'paper',
    title: 'A camp, left in a hurry',
    text: 'They all breathe in together, every one of them, all the way up. It is only the current.\nLast night when the dogs went by they held it.',
  },
  {
    id: 'kelp.washing',
    kind: 'paper',
    title: 'Pegged to a rope that runs along the ground',
    text: 'There’s a line comes through here. It isn’t tied to anything we could find.\nWe’ve hung the washing on it.',
    then: {
      needs: 'cut',
      text: 'There’s a line comes through here. It isn’t tied to anything we could find.\nThe washing has been taken in, and folded.',
    },
  },
  {
    id: 'kelp.voice',
    kind: 'paper',
    title: 'A camp, long cold',
    text: 'It said my name back to me in Alice’s voice, only it got the end wrong, as you might if you had never met her.\nI stayed another night.',
  },
  {
    id: 'kelp.dogs',
    kind: 'chalk',
    title: 'Kennel wall',
    text: 'Painter. Hitch. Warp. Old Bess.\nThey won’t follow a lamp-coat. They walk round it and whine.\nNothing in it to smell, I suppose.',
  },
  { id: 'kelp.hitch', kind: 'tag', title: 'On a collar made of rope', text: 'HITCH.\nIf found, he is not lost. He is waiting.' },
  {
    id: 'kelp.third',
    kind: 'paper',
    title: 'Left under a stone',
    text: 'To whoever keeps the light at the third bend.\nMy wife and I have now walked to it four times and it is never where it was. We should like to be asked in.',
  },
  { id: 'kelp.sepp', kind: 'paper', title: 'A calling card, good stock', text: 'Captain Sepp presents his compliments.\nHe is behind you.' },
  { id: 'kelp.deserter', kind: 'thing', title: 'Cut in a stalk, a notch a day', text: 'Day 40. Nobody has found me.\nDay 41. Nobody has looked.' },
  { id: 'kelp.lovers', kind: 'thing', title: 'Cut in a stalk', text: 'T. and M. were never here.' },
  { id: 'kelp.v1', kind: 'tag', title: 'Tied to a lamp ring', text: 'V. The wick wants trimming. V.\nOn the back: V. I trimmed it yesterday. V.' },
  { id: 'kelp.v2', kind: 'tag', title: 'Tied to a lamp ring', text: 'V. There was soup in the pot. V.\nOn the back: V. There was. V.' },
  {
    id: 'kelp.v3',
    kind: 'tag',
    title: 'Tied to a lamp ring',
    text: 'V. I waved last night. I had the lamp behind me, so I expect I was only a shape. V.\nOn the back: V. I waved back, but you had the lamp. V.',
  },
  { id: 'kelp.v4', kind: 'tag', title: 'Tied to a lamp ring', text: 'V. How tall are you now? V.' },
  {
    id: 'kelp.v5',
    kind: 'tag',
    title: 'Tied to a lamp ring',
    text: 'V. Lamp’s on its way over. Something’s the matter with the sea. Hold on to your end and I’ll',
  },
  {
    id: 'kelp.hymn',
    kind: 'hymn',
    title: 'The long way up',
    text: 'Go slow, go slow, the long way up,\na stone for your boots and your breath in a cup.\nForty years is not so high.\nSay good morning, going by.',
  },
]);

// ── the Foundry of Black Smokers. Notices, tallies, tea at the half
Story.add({ who: '', on: 'read', where: 'vents' }, [
  { id: 'vents.noise', kind: 'paper', title: 'Reply to a complaint', text: 'Regarding the noise.\nPlease find enclosed the sea.\nT.' },
  { id: 'vents.days', kind: 'slate', title: 'DAYS SINCE IT CAME DOWN A BIT', text: '0\nThe slate has been wiped so often there is a dip in it.' },
  {
    id: 'vents.tin',
    kind: 'paper',
    title: 'Stores',
    text: 'Tin, none. Copper, none.\nGate hinges, 212. Spoons, all.\nWedding rings, given, 340.\nWedding rings, left on the step, 19.',
  },
  {
    id: 'vents.mix',
    kind: 'chalk',
    title: 'Beside the great ladle',
    text: 'Eight of copper, two of tin, and something on its conscience.\nWithout the last it rings but it does not carry.',
  },
  {
    id: 'vents.pike',
    kind: 'paper',
    title: 'A form, filled in',
    text: 'Name, Oswald Pike. Trade, grocer. Weight, eleven stone.\nWhat it is you did: my thumb, on the scale, forty years.',
  },
  {
    id: 'vents.ruth',
    kind: 'paper',
    title: 'A form, filled in',
    text: 'Name, Ruth Ames. Weight, nine stone.\nWhat it is you did: I would rather not say.\nIn another hand: that will do nicely.',
  },
  { id: 'vents.moulds', kind: 'brass', title: 'Plate on a wall', text: 'DO NOT TALK NEAR THE MOULDS.\nThe ground picks things up.' },
  { id: 'vents.answers', kind: 'brass', title: 'Plate on the largest mould', text: 'IF IT ANSWERS BEFORE IT HAS COOLED, BREAK IT.' },
  { id: 'vents.once', kind: 'brass', title: 'Cast round the lip of a bell you can feel in your teeth', text: 'I WAS RUNG ONCE.' },
  {
    id: 'vents.harry',
    kind: 'tag',
    title: 'Tied to the lip of a bell',
    text: 'Cast while Harry had his foot under it.\nDo not ring in front of children.',
  },
  { id: 'vents.weigh', kind: 'brass', fixed: 1, title: 'At the weighbridge', text: 'COATS, EMPTY, 5 STONE 2.\nMEN, THE REST.' },
  {
    id: 'vents.needle',
    kind: 'thing',
    fixed: 1,
    title: 'You step on the plate',
    text: 'The needle swings, and thinks about it, and settles.\nFive stone two.',
  },
  { id: 'vents.tea', kind: 'chalk', title: 'Canteen', text: 'Tea at the half.\nIf there is no tea, stop anyway, and stand where the tea was.' },
  {
    id: 'vents.salvage',
    kind: 'paper',
    title: 'Salvage, north face',
    text: 'Boots, 6. A pew. Rope, one end of, cut.\nKept the rope. A clean cut like that is somebody’s trade.',
  },
  { id: 'vents.agnes', kind: 'brass', title: 'Cast round the lip of a bell', text: 'I AM AGNES.\nI HOLD UP THE HERRING GROUND.' },
  { id: 'vents.spoons', kind: 'brass', title: 'Cast round the lip of a bell', text: 'I WAS FORTY SPOONS AND A GATE.' },
  { id: 'vents.noname', kind: 'brass', title: 'Cast round the lip of a bell', text: 'I HAVE NO NAME.\nSHE HAD RUN OUT OF SAINTS.' },
  {
    id: 'vents.sea',
    kind: 'chalk',
    title: 'Lines on a chimney, each below the last',
    text: 'Sea, Tuesday.\nSea, Wednesday.\nSea, Thursday.\nStop measuring it.',
  },
  {
    id: 'vents.mam',
    kind: 'paper',
    title: 'A letter, not sent',
    text: 'Dear Mam, it is warm and there is plenty to do. Miss Tamsin says I have good hands.\nShe does not say anything about the rest of me.',
  },
  {
    id: 'vents.round',
    kind: 'thing',
    title: 'Scratched in slag, at the height of a rolling thing',
    text: 'Forty times round for the thumb.\nOnce for the gin.\nRound again, in case.',
  },
  {
    id: 'vents.resign',
    kind: 'paper',
    title: 'A resignation',
    text: 'I have resigned.\nI could not find anybody to give it to, so I have gone back to work.',
  },
  { id: 'vents.wanted', kind: 'chalk', title: 'Over the biggest hook', text: 'WANTED. Somebody to hold this while I find somebody to hold this.' },
  {
    id: 'vents.hymn',
    kind: 'hymn',
    title: 'Pouring song',
    text: 'Pour it slow and pour it red,\neverything you never said.\nLet it cool and see it hung.\nNow it’s got an iron tongue.',
  },
]);

// ── the Ossuary of the Whale That Stayed
Story.add({ who: '', on: 'read', where: 'ossuary' }, [
  { id: 'ossuary.was', kind: 'brass', title: 'At the door', text: 'VISITORS ARE ASKED NOT TO SAY WAS.' },
  { id: 'ossuary.stayed', kind: 'stone', title: 'Carved deep. Under it, scratched', text: 'SHE STAYED FOR US.\nDid she say so?' },
  {
    id: 'ossuary.rota',
    kind: 'paper',
    title: 'Listening rota',
    text: 'First watch: a heart.\nSecond watch: a heart.\nThird watch: a heart, slightly sharp.',
  },
  { id: 'ossuary.face', kind: 'brass', title: 'Over a row of small shelves', text: 'TAKE YOUR FACE OFF BEFORE YOU LISTEN.\nIt gets in the way.' },
  { id: 'ossuary.slower', kind: 'paper', title: 'Written over the first bar', text: 'Slow.\nSlower than that. She is very large.' },
  {
    id: 'ossuary.asleep',
    kind: 'paper',
    title: 'From the organist’s day-book',
    text: 'Fell asleep at the keys. Woke, and it had gone on without me. I wept.\nThen, smaller: I had my foot on the pedal.',
  },
  {
    id: 'ossuary.tally',
    kind: 'chalk',
    title: 'A flenser’s tally',
    text: 'Owed to the lamps, one strip each winter, a rib wide.\nTaken, one. Taken, one. Taken, one.\nI have never taken two.',
  },
  {
    id: 'ossuary.asked',
    kind: 'chalk',
    title: 'A flenser’s tally, further on',
    text: 'Asked her before I cut, as my father did. He said she always said yes.\nI have not heard her say yes.',
  },
  { id: 'ossuary.red', kind: 'tag', title: 'Tied to a rib', text: 'The red ones are flowers.\nThe red ones that turn to look at you are not.' },
  { id: 'ossuary.vein', kind: 'post', title: 'A board in a round passage', text: 'THIS WAS A VEIN.\nKEEP LEFT.' },
  {
    id: 'ossuary.child',
    kind: 'chalk',
    title: 'Low down, a child’s hand',
    text: 'I put my ear on her and she went mmmm.\nFather says that was only the man.',
  },
  {
    id: 'ossuary.missed',
    kind: 'paper',
    title: 'Written small, folded smaller',
    text: 'On the sixth night we all heard it miss one.\nNobody has said so. Nobody has slept.',
  },
  {
    id: 'ossuary.eye',
    kind: 'stone',
    title: 'A wall of newer stone',
    text: 'HER EYE IS BEHIND THIS WALL.\nWe closed it up, out of respect. In the mornings the stones are wet.',
  },
  {
    id: 'ossuary.whaler',
    kind: 'paper',
    title: 'A whaler’s log',
    text: 'Heard her all night, the one song. Towards four she stopped, the way you do when somebody speaks to you.\nThen she sang it again, lower down.',
  },
  { id: 'ossuary.swept', kind: 'thing', title: 'Marrow, like honeycomb', text: 'Every cell is empty, and every cell has been swept.' },
  { id: 'ossuary.nobody', kind: 'stone', title: 'A tomb with no lid', text: 'HERE LIES NOBODY.\nSHE IS RESTING.' },
  {
    id: 'ossuary.quiet',
    kind: 'paper',
    title: 'Letter to the Deacon, unopened',
    text: 'With respect, some of us have noticed that she only beats when you are at the organ.\nWe would sooner you did not reply.',
  },
  {
    id: 'ossuary.hymn',
    kind: 'hymn',
    title: 'The one song',
    text: 'She had one song. She sang it through.\nSomebody answered. No one knew.\nShe turned her head and she lay down,\nand we came after, and built the town.',
  },
]);

// ── the Last Fathom. It has heard about writing
Story.add({ who: '', on: 'read', where: 'unsounded' }, [
  { id: 'unsounded.sign', kind: 'post', title: 'A sign', text: 'SIGN.' },
  { id: 'unsounded.here', kind: 'stone', title: 'A stone', text: 'HERE IS NOT\nNobody has thought of the rest.' },
  { id: 'unsounded.shoes', kind: 'brass', title: 'A plate, on a door, on its back', text: 'PLEASE CARRY YOUR' },
  {
    id: 'unsounded.window',
    kind: 'thing',
    fixed: 1,
    title: 'A window, painted on',
    text: 'In it, eleven straight lines, going down. Beside them, to be sure: RAIN.',
  },
  { id: 'unsounded.chair', kind: 'thing', fixed: 1, title: 'A chair', text: 'Five legs. In case.' },
  { id: 'unsounded.cups', kind: 'thing', fixed: 1, title: 'Two cups', text: 'One has the handle on the inside.' },
  { id: 'unsounded.kettle', kind: 'thing', fixed: 1, title: 'On the stove', text: 'Something round and warm, with a lid, a spout and a tail.' },
  { id: 'unsounded.calendar', kind: 'thing', title: 'A calendar', text: 'Every day is Tuesday.' },
  { id: 'unsounded.passing', kind: 'paper', title: 'A register, open, the ink wet', text: 'Passing now, going down: one coat, walking.' },
  { id: 'unsounded.lamps', kind: 'thing', title: 'Lamps, set down in a row', text: 'Fourteen, out.\nThen a space, swept clean.' },
  { id: 'unsounded.door', kind: 'thing', title: 'A door', text: 'Somebody on the other side stopped when you stopped.' },
  {
    id: 'unsounded.list',
    kind: 'slate',
    title: 'A list, in very careful letters',
    text: 'STOVE. CHAIR. WINDOW. GULL. SOUP. TUESDAY.\nKIT. KETTLE. KETTLE.\nSORRY.',
  },
  { id: 'unsounded.harbour', kind: 'post', title: 'A board, facing an empty stretch of silt', text: 'HARBOUR (?)' },
  { id: 'unsounded.name', kind: 'slate', title: 'A slate', text: 'ISAUDE, crossed out.\nISAUDE, not crossed out.' },
  {
    id: 'unsounded.psalm',
    kind: 'hymn',
    title: 'A psalm, from memory',
    text: 'Let down the, let down the light,\nlet down a something, let down a chair.\nSay two words.\nSay them. Someone’s there.',
  },
  {
    id: 'unsounded.words',
    kind: 'page',
    title: 'Small square writing, on nothing at all',
    text: 'Ondrel: <ondrel>.\nThe saint: <ebb>.\nThe two at the lights: <sisters>.\nThe Bellfoundress: <tamsin>.\nThe Deacon: <marrow>.\nKit: <kit>.',
  },
]);

// ── anywhere: small things a room can have in it
Story.add({ who: '', on: 'read', where: 'any', kind: 'thing' }, [
  { id: 'any.cups', title: 'Two cups', text: 'One used. The other turned upside down, to keep the dust out.' },
  { id: 'any.boots', title: 'A pair of boots', text: 'Side by side, toes to the wall. Dry inside.' },
  { id: 'any.lamp', title: 'A lamp', text: 'Somebody put it out carefully, with two fingers.' },
  { id: 'any.rope', title: 'A rope on the ground', text: 'It is not tied to anything, in either direction.' },
  { id: 'any.back', kind: 'page', title: 'Small square writing, on the back of a board', text: 'Not this way. I looked.' },
  { id: 'any.kettle', fixed: 1, title: 'A kettle', text: 'Cold. There is no stove.' },
  { id: 'any.table', title: 'A table', text: 'Laid for one more than there are chairs.' },
  { id: 'any.knot', title: 'A knot', text: 'You could undo it. Nobody has.' },
]);

// ── heard through a wall, a floor, a leaf. Shown small, no name. Echo may whisper them
Story.add({ who: 'voices', on: 'overheard', pri: 1, how: 'through a wall, going away, not meant for you' }, [
  { id: 'over.parish.1', where: 'parish', text: '…we don’t say drowned. We say late.' },
  { id: 'over.parish.2', where: 'parish', text: '…leave it on the table, he’ll want it when he’s in.' },
  { id: 'over.parish.3', where: 'parish', text: '…that’s not him. That’s only the rope.' },
  { id: 'over.parish.4', where: 'parish', text: '…if it’s pulling, sit on it.' },
  { id: 'over.parish.5', where: 'parish', text: '…she said, which window? I said, the lit one.' },
  { id: 'over.kelp.1', where: 'kelp', text: '…up a bit. Up a bit. You’re doing lovely.' },
  { id: 'over.kelp.2', where: 'kelp', text: '…don’t wave, they’ll think you’re coming.' },
  { id: 'over.kelp.3', where: 'kelp', text: '…how far’s he got? Past the first leaves.' },
  { id: 'over.kelp.4', where: 'kelp', text: '…somebody’s lamp. No. Fruit.' },
  { id: 'over.vents.1', where: 'vents', text: '…whose foot is that?' },
  { id: 'over.vents.2', where: 'vents', text: '…one more and we’ll stop. One more.' },
  { id: 'over.vents.3', where: 'vents', text: '…it’s not heavy if you don’t look up.' },
  { id: 'over.vents.4', where: 'vents', text: '…I did say sorry. I said it into the mould.' },
  { id: 'over.ossuary.1', where: 'ossuary', text: '…shh. There. No. There.' },
  { id: 'over.ossuary.2', where: 'ossuary', text: '…she’s only thinking.' },
  { id: 'over.ossuary.3', where: 'ossuary', text: '…did somebody say was?' },
  { id: 'over.ossuary.4', where: 'ossuary', text: '…it’s louder on the left.' },
  { id: 'over.unsounded.1', where: 'unsounded', text: '…mind the third step.' },
  { id: 'over.unsounded.2', where: 'unsounded', text: '…whose foot is that? We say late.' },
  { id: 'over.unsounded.3', where: 'unsounded', text: '…leave it on the table. Which table? The lit one.' },
]);

// The working shore. Each mark belongs to the tool or room it describes.
Story.add({ who: '', on: 'read', fixed: 1 }, [
  {
    id: 'shoal.past', where: 'shoal', kind: 'post', title: 'The ferry notice',
    text: 'THREE LIGHTS IN A ROW. RING FOR THE FERRY.\nCorrow takes goods and leaves nacre. No passengers at present.',
  },
  {
    id: 'shoal.sounding', where: 'shoal', kind: 'stone', title: 'The lip of the well',
    text: 'COUNT THE LINKS AS THEY GO DOWN.\nA smaller hand has cut a row of strokes all the way round. The last three are on the inside.',
  },
  {
    id: 'shoal.scales', where: 'shoal', kind: 'brass', title: 'The weighman’s plate',
    text: 'BOTH WEIGHTS TRUE.\nIF ONE HANGS LOW, ASK WHO IS HOLDING ON.',
  },
  {
    id: 'parish.tideclock', where: 'parish', kind: 'post', title: 'Notches on the mast',
    text: 'FIRST OAR, BRING IN THE WASH.\nSECOND OAR, BRING IN THE CHILDREN.\nHigh above the others, one small nick. Someone stood on the roof to make it.',
  },
  {
    id: 'parish.customs', where: 'parish', kind: 'paper', title: 'Goods declared at the slip',
    text: 'Three casks of lamp oil. A sewing machine. A little rain from home, in a bottle.\nDuty on the rain remitted. The officer asked for a smell of it.',
  },
  {
    id: 'kelp.nursery', where: 'kelp', kind: 'tag', title: 'Tied to the smallest light',
    text: 'Leave this one for Tom.\nHe planted it upside down and it came round the long way. He’ll want to see.',
  },
  {
    id: 'kelp.salt', where: 'kelp', kind: 'slate', title: 'The salt rake',
    text: 'Eight pans scraped. Seven sacks filled.\nThe eighth has set in the shape of a shirt. I’ve hung it up to see whose it is.',
  },
]);
