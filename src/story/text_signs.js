// ───────────────────────── things written down, and things overheard ─────────────────────────
// Rooms ask for one by id, or for '*' and the story chooses one you have not read. fixed = only where somebody puts it by name.
// kind says what it is written on (post stone slate paper tag chalk brass hymn bottle page thing). then = what it says if you come back knowing more.

// ── the stair
Story.add({ who: '', on: 'read', where: 'stair' }, [
  { id: 'stair.wear', kind: 'thing', title: 'A worn step', text: 'Thousands of boots have worn a hollow in the stone. Every scuff leads down.' },
  { id: 'stair.three', kind: 'stone', title: 'The old signpost', text: 'Three stone hands point down three roads.\nPARISH. KELP. FOUNDRY.\nThere was a fourth. Someone has chiselled it off.' },
  { id: 'stair.bottom', kind: 'chalk', title: 'Two hands in chalk', text: '“This way to the bottom.”\n“You said that at the last stair.”' },
  {
    id: 'stair.psalm',
    kind: 'hymn',
    title: 'The unsung verse of Low Water',
    text: 'Haul in the lead, haul in the light,\nhaul in the chair. The loaf is gone.\nSomeone was hungry here tonight\nand folded up the cloth it lay on.',
  },
]);

// ── the Drowned Parish. Every roof is a boat that came home without somebody
Story.add({ who: '', on: 'read', where: 'parish' }, [
  { id: 'parish.ardle', kind: 'stone', title: 'Joseph Ardle’s empty grave', text: 'HERE IS NOT\nJOSEPH ARDLE.\nWe keep his place for him.' },
  { id: 'parish.tull', kind: 'stone', title: 'Two empty graves', text: 'THE TULL BROTHERS\nBoth missing at sea. Their mother asked for two places side by side.' },
  {
    id: 'parish.roe',
    kind: 'stone',
    title: 'Martin Roe’s grave',
    text: 'MARTIN ROE\nBorn on the fourth of March.\nThe stone is smooth where the second date should be.',
  },
  {
    id: 'parish.intent',
    kind: 'brass',
    title: 'A nameplate over the door',
    text: 'GOOD INTENT, 28 FEET\nHe made his living on this boat. Now we live under it.',
  },
  {
    id: 'parish.bottle',
    kind: 'bottle',
    title: 'A letter in a bottle window',
    text: 'Only one corner of the letter has uncurled.\n“…and please tell Mother it wasn’t the boat’s fault.”',
  },
  { id: 'parish.corks', kind: 'paper', title: 'A note by the bottles', text: 'Please leave the letters in the bottles.\nWe know what they’ll say.' },
  {
    id: 'parish.rota',
    kind: 'paper',
    title: 'Candle duty',
    text: 'Monday and Tuesday, Mrs Tull.\nWednesday and Thursday, anyone who can spare an hour.\nFriday, Mrs Tull again. Thank you, whoever it was.',
  },
  {
    id: 'parish.eleven',
    kind: 'paper',
    fixed: 1,
    title: 'Bearers’ register, the morning after',
    text: 'At dawn we found eleven bodies on the flats, still seated as they’d been on the ferry. Two rows of five, a child in front.\nNo tide to take them. We dug our first graves.',
  },
  {
    id: 'parish.girl',
    kind: 'paper',
    fixed: 1,
    title: 'Bearers’ register, the child',
    text: 'A girl of about nine, a tin whistle in her left hand. We buried her by the east wall, out of the wind.\nWe kept the whistle in case someone came asking.',
  },
  { id: 'parish.whistle', kind: 'tag', fixed: 1, title: 'A label on a nail', text: 'One tin whistle, from the girl on the ferry.\nWe buried her by the east wall, out of the wind.\nKeep this for her family.' },
  {
    id: 'parish.coat',
    kind: 'paper',
    title: 'Bearers’ register, a later entry',
    text: 'At dawn a coat walked past us on the road. There was no one in it.\nWe took off our hats all the same.',
  },
  {
    id: 'parish.alto',
    kind: 'paper',
    title: 'A note to the choir',
    text: 'The voice beneath the floor is half a bar ahead of the altos.\nPlease follow the conductor.',
  },
  {
    id: 'parish.ropewalk',
    kind: 'paper',
    title: 'Ropewalk ledger',
    text: 'Lent the winch house a hundred fathoms of hemp. None returned.\nSent two reminders. Sent a boy with the third. He begged us never to send him back.',
  },
  { id: 'parish.school', kind: 'slate', title: 'School roll', text: 'Nine children present. Fourteen absent.\nEvery name got an answer.' },
  {
    id: 'parish.banns',
    kind: 'paper',
    title: 'A wedding notice',
    text: 'For the third year running, we ask anyone who knows where the groom is to speak now.',
  },
  {
    id: 'parish.moorings',
    kind: 'chalk',
    title: 'A warning at the moorings',
    text: 'Check the rope on your house every night.\nIf the house turns, let it. It’s looking for someone.',
  },
  {
    id: 'parish.knock',
    kind: 'chalk',
    title: 'Inside a front door',
    text: 'Even if you hear his knock, keep the door bolted.\nWhatever’s out there had years to learn it.',
  },
  {
    id: 'parish.nineteen',
    kind: 'stone',
    title: 'The church memorial',
    text: 'NINETEEN BOATS\nThey sailed in on the morning tide, each in its proper place.\nNobody aboard.',
  },
  { id: 'parish.penny', kind: 'paper', title: 'Parish news', text: 'The Penny family’s house floated up last night. The kettle was still boiling.\nThey waved to us from the window.' },
  {
    id: 'parish.net',
    kind: 'paper',
    title: 'A parish collection',
    text: 'Each household owes one fathom of net.\nWidow Crake made two. She won’t say who the other one is for.',
  },
  {
    id: 'parish.pinned',
    kind: 'tag',
    title: 'A plea to Saint Ebb',
    text: 'Look for a man in a brown coat. He laughs at his own jokes.\nIf he’s happy, leave him there.',
  },
  {
    id: 'parish.short',
    kind: 'chalk',
    title: 'The sexton’s measurements',
    text: 'When the chains reach their limit, there’s still a handspan between Saint Ebb’s fingers and the floor.\nI measured it three times. I never told them.',
  },
  {
    id: 'parish.relic',
    kind: 'brass',
    fixed: 1,
    title: 'A rope under glass',
    text: 'THE LINE THAT CAME BACK\nBeneath it, in pencil, “No one cut this rope. Someone untied it.”',
  },
  { id: 'parish.shoes', kind: 'tag', title: 'A bearer’s pay', text: 'One pair of dry shoes per bearer.\nPlease keep them dry.' },
  { id: 'parish.lost', kind: 'chalk', title: 'A sailmaker’s chalk', text: 'I like the word “lost”. A man can still come home from being lost.' },
  {
    id: 'parish.pegs',
    kind: 'thing',
    fixed: 1,
    title: 'Fifteen coat pegs',
    text: 'Fourteen pegs in a row. One lower down, with a label.\n“Tin whistle. We buried the girl from the ferry by the east wall, out of the wind.”',
    then: { needs: 'collar', text: 'The lowest peg is exactly your height. A label hangs from it.\n“Tin whistle. We buried the girl from the ferry by the east wall, out of the wind.”' },
  },
  {
    id: 'parish.hymn',
    kind: 'hymn',
    title: 'Evening hymn of the Parish',
    text: 'Turn the boat over, her keel to the sky,\nput in a chimney and keep the bed dry.\nThe man at the tiller won’t join us for tea.\nLay him a place, as he’d lay one for me.',
  },
]);

// ── the Long Kelp. The dead are tied to young stalks and go up as slowly as weed grows
Story.add({ who: '', on: 'read', where: 'kelp' }, [
  {
    id: 'kelp.ellen',
    kind: 'tag',
    title: 'Ellen Varcoe’s tag',
    text: 'ELLEN VARCOE\nTied to this stalk on 9 April. Allow forty years to reach the sea.\nPlease don’t hurry her.',
  },
  { id: 'kelp.grandad', kind: 'tag', title: 'A tag on an old stalk', text: 'Nearly there, Grandad.' },
  {
    id: 'kelp.brothers',
    kind: 'tag',
    title: 'Two brothers on adjoining stalks',
    text: 'We tied them side by side. They hadn’t spoken in years.\nIt’s a long way up. They’ve got time.',
  },
  {
    id: 'kelp.breath',
    kind: 'tag',
    title: 'A last breath, sealed in a bladder',
    text: 'His last breath was a cough.\nWe kept the one before it, when he laughed.',
  },
  { id: 'kelp.knot', kind: 'chalk', title: 'At the tying bench', text: 'Tie two knots in the neck of the bladder. You only get one last breath.' },
  {
    id: 'kelp.tom',
    kind: 'thing',
    title: 'Tom’s height marks',
    text: 'TOM, AGE 4\nTOM, AGE 5\nTOM, AGE 6\nThe next mark is thirty feet above your head.',
  },
  { id: 'kelp.first', kind: 'chalk', title: 'The oldest stalk', text: 'Whoever gets to the sea first, please tell us what it’s like up there.' },
  {
    id: 'kelp.tally',
    kind: 'post',
    fixed: 1,
    title: 'The keeper’s tally',
    text: 'Eleven people reached the sea this year.\nThat makes 2,306 in all.\nThere’s only me left to tie the knots.',
  },
  {
    id: 'kelp.sleepers',
    kind: 'thing',
    fixed: 1,
    title: 'One family, one stalk',
    text: 'Six names, one beside each knot.\nGrandmother. Father. Mother. John. Ellen. The little one.\nBy the empty sling, “I’ve still a few things to see to.”',
  },
  {
    id: 'kelp.kiln',
    kind: 'chalk',
    fixed: 1,
    title: 'The glassmaker’s log',
    text: 'Eastern kelp makes green glass. Western kelp makes clear.\nWe burnt an old stalk by mistake. A man appeared in the glass. He looks well in the window.',
  },
  {
    id: 'kelp.boats',
    kind: 'chalk',
    fixed: 1,
    title: 'Under an upturned boat',
    text: 'If you’re looking for me, there’s absolutely no need to check under the third boat.',
  },
  {
    id: 'kelp.kept',
    kind: 'tag',
    fixed: 1,
    title: 'An empty sling',
    text: 'I know you asked me not to wait.\nI’ve kept your lamp lit anyway.',
  },
  { id: 'kelp.wayup', kind: 'post', fixed: 1, title: 'Where the families waved', text: 'YOU MAY WAVE.\nDO NOT BECKON.' },
  { id: 'kelp.fruit', kind: 'post', title: 'A warning for travellers', text: 'That glow in the leaves could be fruit. Don’t mistake it for a beacon.' },
  {
    id: 'kelp.count',
    kind: 'chalk',
    title: 'A watchman’s count',
    text: 'I counted 2,306 lights rising through the kelp.\nI counted again. 2,307.',
  },
  {
    id: 'kelp.held',
    kind: 'paper',
    title: 'A hastily abandoned camp',
    text: 'All the dead in the slings breathe in together. We used to blame the current.\nLast night the dogs passed by. The dead held their breath.',
  },
  {
    id: 'kelp.washing',
    kind: 'paper',
    title: 'A camper’s note',
    text: 'We followed this rope both ways and never found either end.\nIt’ll do for the washing.',
    then: {
      needs: 'cut',
      text: 'We followed this rope both ways and never found either end.\nSomeone’s taken in the washing and folded it.',
    },
  },
  {
    id: 'kelp.voice',
    kind: 'paper',
    title: 'Beside a cold fire',
    text: 'Something in the kelp called my name in Alice’s voice. It got the last syllable wrong.\nI stayed another night.',
  },
  {
    id: 'kelp.dogs',
    kind: 'chalk',
    title: 'The kennel wall',
    text: 'Painter, Hitch, Warp and Old Bess won’t track a coat carrying a lamp. They just circle it and whine.\nI suppose there’s nobody inside to smell.',
  },
  { id: 'kelp.hitch', kind: 'tag', title: 'A rope collar', text: 'HITCH\nIf you find him, let him be. He’s waiting for someone.' },
  {
    id: 'kelp.third',
    kind: 'paper',
    title: 'A request for an invitation',
    text: 'To the keeper of the light at the third bend,\nWe’ve come four times and your light keeps moving. My wife and I would very much like to come in.',
  },
  { id: 'kelp.sepp', kind: 'paper', title: 'Captain Sepp’s calling card', text: 'Captain Sepp sends his compliments and asks you to turn around.' },
  { id: 'kelp.deserter', kind: 'thing', title: 'A deserter’s notches', text: 'Day 40. No one’s found me.\nDay 41. No one’s looking.' },
  { id: 'kelp.lovers', kind: 'thing', title: 'Two initials in a stalk', text: 'T. and M. were never here.' },
  { id: 'kelp.v1', kind: 'tag', title: 'The sisters’ lamp, the wick', text: 'Vesper, the wick needs trimming.\nOn the back, “Vael, I trimmed it yesterday.”' },
  { id: 'kelp.v2', kind: 'tag', title: 'The sisters’ lamp, supper', text: 'Vael, I left soup for you in the pot.\nOn the back, “I had your share too. Sorry.”' },
  {
    id: 'kelp.v3',
    kind: 'tag',
    title: 'The sisters’ lamp, a wave',
    text: 'Vesper, did you see me wave? I held the lamp behind me.\nOn the back, “I waved back, Vael. Of course you couldn’t see me.”',
  },
  { id: 'kelp.v4', kind: 'tag', title: 'The sisters’ lamp, a question', text: 'Vael, how tall are you now?' },
  {
    id: 'kelp.v5',
    kind: 'tag',
    title: 'The sisters’ lamp, a torn tag',
    text: 'Vael, something’s wrong with the sea. I’m sending the lamp across. Hold on to your end and I’ll…\nThe paper ends there.',
  },
  {
    id: 'kelp.hymn',
    kind: 'hymn',
    title: 'The Long Way Up',
    text: 'Go slow, go slow, the long way up,\na stone in your boot and your breath in a cup.\nForty years to reach the sky.\nWave to us as you go by.',
  },
]);

// ── the Foundry of Black Smokers. Notices, tallies, tea at the half
Story.add({ who: '', on: 'read', where: 'vents' }, [
  { id: 'vents.noise', kind: 'paper', title: 'Reply to a complaint', text: 'Dear Sir, the noise you object to is the sound of our bells holding up the sea.\nShall we stop?\nTamsin' },
  { id: 'vents.days', kind: 'slate', title: 'Safety record', text: 'DAYS SINCE THE LAST DROP IN SEA LEVEL\n0\nThey’ve worn a hollow in the slate where the number goes.' },
  {
    id: 'vents.tin',
    kind: 'paper',
    title: 'Metal for the next casting',
    text: 'No copper or tin left.\n212 gate hinges. Every spoon in town.\n340 wedding rings donated. A further 19 left on the step.',
  },
  {
    id: 'vents.mix',
    kind: 'chalk',
    title: 'The bellfounder’s recipe',
    text: 'Eight parts copper, two parts tin. Add a guilty secret.\nLeave it out and the bell will ring, but the sound won’t carry.',
  },
  {
    id: 'vents.pike',
    kind: 'paper',
    title: 'Oswald Pike’s confession',
    text: 'Oswald Pike, grocer. Eleven stone.\nI kept my thumb on the scales for forty years.',
  },
  {
    id: 'vents.ruth',
    kind: 'paper',
    title: 'Ruth Ames’s confession',
    text: 'Ruth Ames. Nine stone.\nI’d rather keep what I did to myself.\nUnderneath, in a different hand, “That’ll do nicely.”',
  },
  { id: 'vents.moulds', kind: 'brass', title: 'A warning in the casting hall', text: 'QUIET BY THE MOULDS\nThe clay picks up every word.' },
  { id: 'vents.answers', kind: 'brass', title: 'Instructions for the largest mould', text: 'A BELL MUST COOL\nIf it answers you while it’s hot, break it.' },
  { id: 'vents.once', kind: 'brass', title: 'A bell that sets your teeth on edge', text: 'I WAS RUNG ONCE.' },
  {
    id: 'vents.harry',
    kind: 'tag',
    title: 'A warning on Harry’s bell',
    text: 'Harry had his foot under the mould when we poured this one.\nDon’t ring it in front of children.',
  },
  { id: 'vents.weigh', kind: 'brass', fixed: 1, title: 'The weighbridge plate', text: 'DIVER’S COAT\nFive stone two, empty.\nSubtract this to get the weight of the diver.' },
  {
    id: 'vents.needle',
    kind: 'thing',
    fixed: 1,
    title: 'Your turn on the scales',
    text: 'You step onto the weighbridge. The needle swings back and forth, then settles.\nFive stone two.',
  },
  { id: 'vents.tea', kind: 'chalk', title: 'Canteen notice', text: 'Tea at half past.\nIf the tea runs out, stop work anyway. Stand where the tea was.' },
  {
    id: 'vents.salvage',
    kind: 'paper',
    title: 'Salvage from the north face',
    text: 'Six boots, a church pew and one end of a rope.\nI kept the rope. Whoever cut it did that for a living.',
  },
  { id: 'vents.agnes', kind: 'brass', title: 'The bell named Agnes', text: 'I AM AGNES.\nI HOLD UP THE SEA\nOVER THE HERRING.' },
  { id: 'vents.spoons', kind: 'brass', title: 'The bell made of spoons', text: 'I WAS FORTY SPOONS\nAND A GATE.' },
  { id: 'vents.noname', kind: 'brass', title: 'The nameless bell', text: 'I HAVE NO NAME.\nSHE RAN OUT OF SAINTS.' },
  {
    id: 'vents.sea',
    kind: 'chalk',
    title: 'Three marks on a chimney',
    text: 'Tuesday’s sea level. A little lower, Wednesday’s. A little lower still, Thursday’s.\nSomeone’s snapped the chalk in two.',
  },
  {
    id: 'vents.mam',
    kind: 'paper',
    title: 'Unsent letter home',
    text: 'Dear Mam,\nIt’s warm here and there’s plenty to do. Miss Tamsin says I have good hands.\nShe hasn’t said a word about the rest of me.',
  },
  {
    id: 'vents.round',
    kind: 'thing',
    title: 'A track worn in the slag',
    text: 'Forty laps for cheating on the scales.\nOne for the gin.\nOne more, in case.',
  },
  {
    id: 'vents.resign',
    kind: 'paper',
    title: 'Letter of resignation',
    text: 'I quit.\nI couldn’t find anyone to give this to, so I’ve gone back to work.',
  },
  { id: 'vents.wanted', kind: 'chalk', title: 'Chalk on the largest hook', text: 'HELP WANTED\nHold this while I find someone to hold this.' },
  {
    id: 'vents.hymn',
    kind: 'hymn',
    title: 'Pouring song',
    text: 'Pour it slow and pour it red,\neverything you never said.\nLet it cool and see it hung.\nNow it’s got an iron tongue.',
  },
]);

// ── the Ossuary of the Whale That Stayed
Story.add({ who: '', on: 'read', where: 'ossuary' }, [
  { id: 'ossuary.was', kind: 'brass', title: 'A request at the door', text: 'THE WHALE IS RESTING.\nPlease use the present tense when speaking of her.' },
  { id: 'ossuary.stayed', kind: 'stone', title: 'A carving and a scratched reply', text: 'SHE STAYED FOR US.\nDid she say so?' },
  {
    id: 'ossuary.rota',
    kind: 'paper',
    title: 'Notes from the listening watch',
    text: 'First watch. Heartbeat steady.\nSecond watch. Same.\nThird watch. A little sharp.',
  },
  { id: 'ossuary.face', kind: 'brass', title: 'A shelf for faces', text: 'BEFORE YOU LISTEN\nPlease take off your face and leave it on the shelf. It gets in the way.' },
  { id: 'ossuary.slower', kind: 'paper', title: 'In the organist’s score', text: 'Slowly.\nSlower than that. Think how big she is.' },
  {
    id: 'ossuary.asleep',
    kind: 'paper',
    title: 'The organist’s diary',
    text: 'I fell asleep at the keys. When I woke, her heart was still beating. I wept.\nMy foot was still on the pedal.',
  },
  {
    id: 'ossuary.tally',
    kind: 'chalk',
    title: 'Winter oil for the lamps',
    text: 'I cut one strip of blubber each winter, the width of one rib.\nI’ve never taken two. You can count the cuts.',
  },
  {
    id: 'ossuary.asked',
    kind: 'chalk',
    title: 'A flenser’s confession',
    text: 'I asked her permission before I cut, just as Father did. He said she always told him yes.\nShe’s never answered me.',
  },
  { id: 'ossuary.red', kind: 'tag', title: 'A tag tied to a rib', text: 'Those red things are flowers.\nUnless they turn to look at you.' },
  { id: 'ossuary.vein', kind: 'post', title: 'A sign in a round passage', text: 'THIS WAS A VEIN.\nKEEP LEFT.' },
  {
    id: 'ossuary.child',
    kind: 'chalk',
    title: 'A child’s writing in chalk',
    text: 'I put my ear to the whale and she went mmmmm.\nDad says that was the man at the organ.',
  },
  {
    id: 'ossuary.missed',
    kind: 'paper',
    title: 'A note folded into quarters',
    text: 'On the sixth night her heart missed a beat. We all heard it.\nNo one’s mentioned it. No one’s slept.',
  },
  {
    id: 'ossuary.eye',
    kind: 'stone',
    title: 'A patch of newer stone',
    text: 'HER EYE LIES HERE.\nWe walled it up out of respect. Every morning the stones are wet.',
  },
  {
    id: 'ossuary.whaler',
    kind: 'paper',
    title: 'A whaler’s log',
    text: 'She sang the same song all night. At four she broke off, the way you do when someone speaks to you.\nShe started again, much further down.',
  },
  { id: 'ossuary.swept', kind: 'thing', title: 'Inside a bone', text: 'The marrow has dried into a honeycomb. Someone has swept out every cell.' },
  { id: 'ossuary.nobody', kind: 'stone', title: 'A tomb without a lid', text: 'HERE LIES NOBODY.\nSHE IS RESTING.' },
  {
    id: 'ossuary.quiet',
    kind: 'paper',
    title: 'An unopened letter to the Deacon',
    text: 'Dear Deacon,\nSome of us have noticed that her heart only beats when you’re at the organ.\nWe’d be grateful if you didn’t reply.',
  },
  {
    id: 'ossuary.hymn',
    kind: 'hymn',
    title: 'The whale’s song',
    text: 'She sang one song the whole night through.\nWho answered her? We never knew.\nShe turned her head and settled down.\nWe came and built ourselves a town.',
  },
]);

// ── the Last Fathom. It has heard about writing
Story.add({ who: '', on: 'read', where: 'unsounded' }, [
  { id: 'unsounded.sign', kind: 'post', title: 'A post with one word on it', text: 'SIGN.' },
  { id: 'unsounded.here', kind: 'stone', title: 'An unfinished headstone', text: 'HERE IS NOT\nThere’s room for a name. The stone is smooth.' },
  { id: 'unsounded.shoes', kind: 'brass', title: 'A loose door, face up', text: 'PLEASE CARRY YOUR\nThe rest of the plate is blank.' },
  {
    id: 'unsounded.window',
    kind: 'thing',
    fixed: 1,
    title: 'A painted window',
    text: 'Eleven straight lines run down the glass. Underneath, in careful letters, “RAIN”.',
  },
  { id: 'unsounded.chair', kind: 'thing', fixed: 1, title: 'A kitchen chair', text: 'Four legs and a spare, right in the middle.' },
  { id: 'unsounded.cups', kind: 'thing', fixed: 1, title: 'Two cups by the stove', text: 'One has its handle on the inside.' },
  { id: 'unsounded.kettle', kind: 'thing', fixed: 1, title: 'A warm kettle', text: 'Something round and warm sits on the stove. It has a lid, a spout and a tail.' },
  { id: 'unsounded.calendar', kind: 'thing', title: 'A kitchen calendar', text: 'You turn the page. Tuesday again.' },
  { id: 'unsounded.passing', kind: 'paper', title: 'A fresh entry in the register', text: 'Going down, just now. One coat, walking.\nThe ink is still wet.' },
  { id: 'unsounded.lamps', kind: 'thing', title: 'A row of dark lamps', text: 'Fourteen lamps, all out. Someone’s swept a space at the end for one more.' },
  { id: 'unsounded.door', kind: 'thing', title: 'Behind a closed door', text: 'You stop to listen. On the other side, the footsteps stop too.' },
  {
    id: 'unsounded.list',
    kind: 'slate',
    title: 'A kitchen inventory',
    text: 'STOVE. CHAIR. WINDOW.\nGULL. SOUP. TUESDAY.\nKIT. KETTLE. KETTLE.\nSORRY.',
  },
  { id: 'unsounded.harbour', kind: 'post', title: 'A sign facing the empty silt', text: 'HARBOUR?' },
  { id: 'unsounded.name', kind: 'slate', title: 'A name written twice', text: 'Someone wrote ISAUDE, crossed it out, then wrote it again in the same careful hand.' },
  {
    id: 'unsounded.psalm',
    kind: 'hymn',
    title: 'A half-remembered psalm',
    text: 'Let down the… let down the light,\nlet down a… something. Let down a chair.\nSay two words to the dark tonight.\nPlease say them. Someone’s there.',
  },
  {
    id: 'unsounded.words',
    kind: 'page',
    title: 'Small square letters in midair',
    text: 'Ondrel — <ondrel>\nSaint Ebb — <ebb>\nThe sisters — <sisters>\nTamsin — <tamsin>\nThe Deacon — <marrow>\nKit — <kit>',
  },
]);

// ── anywhere: small things a room can have in it
Story.add({ who: '', on: 'read', where: 'any', kind: 'thing' }, [
  { id: 'any.cups', title: 'A cup turned over', text: 'Tea stains in one cup. The other sits upside down to keep the dust out.' },
  { id: 'any.boots', title: 'A pair of boots', text: 'Someone left them side by side, toes to the wall. The insides are still dry.' },
  { id: 'any.lamp', title: 'An unlit lamp', text: 'Two fingerprints in the soot where someone pinched out the flame.' },
  { id: 'any.rope', title: 'A loose rope', text: 'You follow it with your eyes. Both ends lie loose in the silt.' },
  { id: 'any.back', kind: 'page', title: 'The back of a signboard', text: 'I lost the path here. I’ll come back with a lamp.' },
  { id: 'any.kettle', fixed: 1, title: 'A kettle on its own', text: 'Cold to the touch. No sign of a stove.' },
  { id: 'any.table', title: 'A spare place', text: 'Someone’s laid the table. You count one more plate than there are chairs.' },
  { id: 'any.knot', title: 'A loose knot', text: 'One tug would undo it. The rope has worn smooth around it.' },
]);

// ── heard through a wall, a floor, a leaf, from people he never meets. Echo may whisper them
Story.add({ who: 'voices', on: 'overheard', pri: 1, how: 'through a wall, going away, not meant for you' }, [
  { id: 'over.parish.1', where: 'parish', text: 'Don’t say “drowned”. We say “late”.' },
  { id: 'over.parish.2', where: 'parish', text: 'Leave his supper on the table. He’ll be home.' },
  { id: 'over.parish.3', where: 'parish', text: 'That’s just the rope knocking, love.' },
  { id: 'over.parish.4', where: 'parish', text: 'If the net starts pulling, sit on it.' },
  { id: 'over.parish.5', where: 'parish', text: 'Which house is ours? The one with the lamp lit.' },
  { id: 'over.kelp.1', where: 'kelp', text: 'Up a bit, love. You’re doing beautifully.' },
  { id: 'over.kelp.2', where: 'kelp', text: 'Don’t wave. They’ll think you’re coming too.' },
  { id: 'over.kelp.3', where: 'kelp', text: 'Grandad’s past the first leaves already.' },
  { id: 'over.kelp.4', where: 'kelp', text: 'A lamp! Oh, it’s only fruit.' },
  { id: 'over.vents.1', where: 'vents', text: 'Whose foot is that?' },
  { id: 'over.vents.2', where: 'vents', text: 'One more bell and we’ll stop. One more.' },
  { id: 'over.vents.3', where: 'vents', text: 'Easier to hold it up if you don’t look.' },
  { id: 'over.vents.4', where: 'vents', text: 'I did say sorry. Right into the mould.' },
  { id: 'over.ossuary.1', where: 'ossuary', text: 'Hush. Did you hear a beat?' },
  { id: 'over.ossuary.2', where: 'ossuary', text: 'Give her time. She’s thinking.' },
  { id: 'over.ossuary.3', where: 'ossuary', text: 'Who said “was”?' },
  { id: 'over.ossuary.4', where: 'ossuary', text: 'Her heart’s louder on this side.' },
  { id: 'over.unsounded.1', where: 'unsounded', text: 'Mind the third step.' },
  { id: 'over.unsounded.2', where: 'unsounded', text: 'Whose foot is that? We say “late”.' },
  { id: 'over.unsounded.3', where: 'unsounded', text: 'Leave his supper on the table. Which table? The one with the lamp lit.' },
]);

// The working shore. Each mark belongs to the tool or room it describes.
Story.add({ who: '', on: 'read', fixed: 1 }, [
  {
    id: 'shoal.past', where: 'shoal', kind: 'post', title: 'Corrow’s ferry notice',
    text: 'THREE AMBER LIGHTS\nRing the bell to buy or sell sinkers for nacre.\nNo passengers.',
  },
  {
    id: 'shoal.sounding', where: 'shoal', kind: 'stone', title: 'The sounding well',
    text: 'COUNT EACH LINK\nTally marks run all the way round the rim of the well. The last three are on the inside.',
  },
  {
    id: 'shoal.scales', where: 'shoal', kind: 'brass', title: 'The weighman’s guarantee',
    text: 'BOTH WEIGHTS ARE TRUE.\nIf one hangs lower, ask who’s holding on.',
  },
  {
    id: 'parish.tideclock', where: 'parish', kind: 'post', title: 'The tide clock',
    text: 'When the tide reaches the first oar, bring in the washing. At the second, bring in the children.\nThe highest tide mark is above the rooftops.',
  },
  {
    id: 'parish.customs', where: 'parish', kind: 'paper', title: 'A customs declaration',
    text: 'Three casks of lamp oil. One sewing machine. One bottle of rain from home.\nThe officer waived the duty on the rain. He asked for a smell of it.',
  },
  {
    id: 'kelp.nursery', where: 'kelp', kind: 'tag', title: 'Tom’s first light',
    text: 'Leave this light for Tom. He planted it upside down and it’s grown all the way round.\nHe’ll want to see.',
  },
  {
    id: 'kelp.salt', where: 'kelp', kind: 'slate', title: 'A salt raker’s tally',
    text: 'Four salt pans. Three sacks filled.\nIn the last pan the salt set in the shape of a shirt. I’ve hung it up to see whose it is.',
  },
  {
    id: 'shoal.shell', where: 'shoal', kind: 'stone', title: 'Scratched inside the lip',
    text: 'TO LET\nRoomy. Quiet neighbours. The last tenant left by the front and took the front with them.',
  },
  {
    id: 'shoal.orrery', where: 'shoal', kind: 'brass', title: 'A plate on the model',
    text: 'The outer ring is the surface. We have had to move it up eleven times.\nThere’s no more thread on the screw.',
  },
  {
    id: 'shoal.bell', where: 'shoal', kind: 'brass', title: 'Stamped on the bell',
    text: 'ONE PULL, MORE LINE.\nTWO, TALK TO ME.\nTHREE, HAUL ME UP.\nThere was a line about four pulls. Someone has filed it flat.',
  },
  {
    id: 'parish.organ', where: 'parish', kind: 'paper', title: 'The organist’s note',
    text: 'The low pipes are full of water and won’t speak. I play them anyway, so the choir knows where to breathe.',
  },
  {
    id: 'parish.yard', where: 'parish', kind: 'stone', title: 'The captain’s stone',
    text: 'He wouldn’t leave her, so we carved her small enough to go in with him.',
  },
  {
    id: 'parish.font', where: 'parish', kind: 'stone', title: 'Round the rim of the font',
    text: 'SAY THE NAME ONCE, CLEARLY.\nIf the water says it back, choose another.',
  },
  {
    id: 'kelp.bloom', where: 'kelp', kind: 'tag', title: 'A gardener’s label',
    text: 'Feed: one lamp a week, lit.\nDon’t let it see you carry the lamp away again.',
  },
  {
    id: 'kelp.loom', where: 'kelp', kind: 'tag', title: 'Pinned to the cloth',
    text: 'Every house we’ve hung is on here. I’ve left the thread loose at the bottom for whoever comes next.',
  },
  {
    id: 'kelp.upstairs', where: 'kelp', kind: 'slate', title: 'Hung on a ladder rope',
    text: 'We can hear you’re not a neighbour. Neighbours whistle.',
  },
]);
