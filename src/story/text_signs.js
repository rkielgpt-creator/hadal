// ───────────────────────── things written down, and things overheard ─────────────────────────
// Rooms ask for one by id, or for '*' and the story chooses one you have not read. fixed = only where somebody puts it by name.
// kind says what it is written on (post stone slate paper tag chalk brass hymn bottle page thing). then = what it says if you come back knowing more.
// Each has to make sense to somebody who has read none of the others: the title says what you are looking at, the text who wrote it to whom, or why.

// ── the stair
Story.add({ who: '', on: 'read', where: 'stair' }, [
  { id: 'stair.wear', kind: 'thing', title: 'A worn step', text: 'So many people have walked down here that the stone has worn hollow.\nAll of the footprints point down. None of them point up.' },
  { id: 'stair.three', kind: 'stone', title: 'The old signpost', text: 'Three stone hands point down three roads.\nTHE PARISH. THE KELP. THE FOUNDRY.\nThere used to be a fourth hand. Somebody has chiselled it off.' },
  { id: 'stair.bottom', kind: 'chalk', title: 'Chalk on the wall', text: '“This way to the bottom.”\nUnderneath, in another hand, “You said that at the last stair.”' },
  {
    id: 'stair.psalm',
    kind: 'hymn',
    title: 'Psalm for low water, the last verse',
    text: 'Pull up the rope, pull up the light,\npull up the chair. The bread is gone.\nSomebody was hungry down there tonight,\nand folded the cloth that we’d laid it on.',
  },
]);

// ── the Drowned Parish. Every roof is a boat that came home without somebody
Story.add({ who: '', on: 'read', where: 'parish' }, [
  { id: 'parish.ardle', kind: 'stone', title: 'A gravestone', text: 'JOSEPH ARDLE\nIS NOT BURIED HERE.\nHe was never found. We are keeping the place for him.' },
  { id: 'parish.tull', kind: 'stone', title: 'Two empty graves', text: 'THE TULL BROTHERS\nBoth missing at sea. Their mother asked for two places side by side.' },
  {
    id: 'parish.roe',
    kind: 'stone',
    title: 'Martin Roe’s gravestone',
    text: 'MARTIN ROE\nBorn on the fourth of March.\nThere’s room left for a second date, but nobody knows what to put.',
  },
  {
    id: 'parish.intent',
    kind: 'brass',
    title: 'A boat’s nameplate, over a front door',
    text: 'THE GOOD INTENT, 28 FEET\nMy husband fished from this boat. She came home one morning without him.\nNow she’s the roof over our heads.',
  },
  {
    id: 'parish.bottle',
    kind: 'bottle',
    title: 'A window made of bottles',
    text: 'There’s a sailor’s letter in one of the bottles. You can only read the end of it.\n“…and please tell Mother that it wasn’t the boat’s fault.”',
  },
  {
    id: 'parish.corks',
    kind: 'paper',
    title: 'A note beside a row of bottles',
    text: 'Please don’t open the letters. They’re from sailors who knew that they weren’t coming home.\nWe can guess what they say.',
  },
  {
    id: 'parish.rota',
    kind: 'paper',
    title: 'Who lights Saint Ebb’s candles',
    text: 'Monday and Tuesday, Mrs Tull.\nWednesday, anybody who can spare an hour.\nThursday to Sunday, Mrs Tull again, because nobody could spare an hour.',
  },
  {
    id: 'parish.eleven',
    kind: 'paper',
    fixed: 1,
    title: 'The Mourners’ book, the first page',
    text: 'The morning after the sea rose, we found eleven people on the sea floor. They were still sitting just as they had on the ferry, in two rows of five, with a girl in front.\nWe dug our first graves.',
  },
  {
    id: 'parish.girl',
    kind: 'paper',
    fixed: 1,
    title: 'The Mourners’ book, the girl from the ferry',
    text: 'She was about nine. She had a tin whistle in her left hand.\nWe buried her by the east wall, out of the wind. We’ve kept the whistle, in case somebody comes to ask for it.',
  },
  {
    id: 'parish.whistle',
    kind: 'tag',
    fixed: 1,
    title: 'A label on a tin whistle',
    text: 'This belonged to the girl from the ferry.\nWe buried her by the east wall, out of the wind.\nPlease keep it for her family.',
  },
  {
    id: 'parish.coat',
    kind: 'paper',
    title: 'The Mourners’ book, a later page',
    text: 'At dawn a diver’s coat walked past us on the road, with nobody in it.\nWe took our hats off to it all the same.',
  },
  {
    id: 'parish.alto',
    kind: 'paper',
    title: 'A note to the choir',
    text: 'You may have noticed that somebody under the church floor has started to sing along with us, half a bar ahead.\nPlease don’t follow the floor. Follow the conductor.',
  },
  {
    id: 'parish.ropewalk',
    kind: 'paper',
    title: 'The ropemaker’s accounts',
    text: 'Lent the winch-house a hundred fathoms of rope. Never got it back.\nSent two letters. Sent a boy with the third. He says that the chair was empty, and the winch was turning by itself. He won’t go again.',
  },
  { id: 'parish.school', kind: 'slate', title: 'The school register', text: 'Nine children present. Fourteen missing.\nI read out all twenty-three names, and I got twenty-three answers.' },
  {
    id: 'parish.banns',
    kind: 'paper',
    title: 'A wedding notice',
    text: 'If anybody knows where the groom is, please speak now.\nThis is the third year of asking.',
  },
  {
    id: 'parish.moorings',
    kind: 'chalk',
    title: 'Advice for people who are new to the Parish',
    text: 'Your house is a boat, and it would like to float. Check its ropes every night.\nIf it turns round in its sleep, let it. It’s only looking for its captain.',
  },
  {
    id: 'parish.knock',
    kind: 'chalk',
    title: 'Written inside a front door',
    text: 'If you hear your husband’s knock, DON’T OPEN THE DOOR.\nThe thing out there has had years to learn it.',
  },
  {
    id: 'parish.nineteen',
    kind: 'stone',
    title: 'The church memorial',
    text: 'NINETEEN BOATS\nThey all came home on the same morning tide, each to its own mooring.\nThere was nobody on board.',
  },
  {
    id: 'parish.penny',
    kind: 'paper',
    title: 'Parish news',
    text: 'The Penny family forgot to tie their house down, and last night it floated away.\nThey waved to us from the window. The kettle was still on.',
  },
  {
    id: 'parish.net',
    kind: 'paper',
    title: 'Notice about the big net',
    text: 'Every household is to knot six feet of it.\nMrs Crake has done twelve. She says that the other six are from her husband.',
  },
  {
    id: 'parish.pinned',
    kind: 'tag',
    title: 'A letter to Saint Ebb',
    text: 'Please look for my husband. He has a brown coat, and he laughs at his own jokes.\nIf he’s happy where he is, leave him there. But tell me.',
  },
  {
    id: 'parish.short',
    kind: 'chalk',
    title: 'The bell-ringer’s measurements',
    text: 'I’ve measured Saint Ebb’s chains three times. When we let him all the way down, his fingers are still a hand’s width above the sea floor.\nHe has never touched a single drowned man. I can’t bring myself to tell the others.',
  },
  {
    id: 'parish.relic',
    kind: 'brass',
    fixed: 1,
    title: 'A diver’s rope, under glass',
    text: 'IT CAME BACK UP WITHOUT THE DIVER.\nUnderneath, in pencil, “This wasn’t cut. Somebody untied it.”',
  },
  { id: 'parish.shoes', kind: 'tag', title: 'What a Mourner is paid', text: 'For each funeral, one pair of dry shoes.\nPlease try to keep them dry.' },
  { id: 'parish.lost', kind: 'chalk', title: 'Chalk on a sailmaker’s bench', text: 'They wrote “lost” in the book, not “dead”.\nI like that word. Somebody who’s lost can still be found.' },
  {
    id: 'parish.pegs',
    kind: 'thing',
    fixed: 1,
    title: 'Fifteen coat pegs',
    text: 'Fourteen pegs in a row, one for each diver’s coat. A fifteenth is lower down, and it has a label on it.\n“Tin whistle. It belonged to the girl from the ferry. We buried her by the east wall, out of the wind.”',
    then: {
      needs: 'collar',
      text: 'Fourteen pegs in a row, one for each diver’s coat. The fifteenth is lower down, at exactly your height, and it has a label on it.\n“Tin whistle. It belonged to the girl from the ferry. We buried her by the east wall, out of the wind.”',
    },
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
    title: 'A label on a young stalk',
    text: 'ELLEN VARCOE, who died on 9 April. As this kelp grows, it will carry her up to the sea.\nThat takes about forty years. Please don’t hurry her.',
  },
  { id: 'kelp.grandad', kind: 'tag', title: 'A label on a very tall stalk', text: 'Nearly there, Grandad.' },
  {
    id: 'kelp.brothers',
    kind: 'tag',
    title: 'A label for two brothers',
    text: 'They hadn’t spoken to each other for years, so we’ve tied them side by side.\nIt’s a long way up. They’ll have time to talk.',
  },
  {
    id: 'kelp.breath',
    kind: 'tag',
    title: 'A label on a kelp float',
    text: 'We keep everybody’s last breath in one of these, to help them float.\nHis last breath was a cough, so we kept the one before it. That one was a laugh.',
  },
  { id: 'kelp.knot', kind: 'chalk', title: 'Written over a workbench', text: 'Always tie TWO knots in the neck of the float.\nEverybody gets only one last breath. Don’t let it out.' },
  {
    id: 'kelp.tom',
    kind: 'thing',
    title: 'Marks on a stalk of kelp',
    text: 'Somebody has measured a boy against it.\nTOM, AGE 4. TOM, AGE 5. TOM, AGE 6.\nThere’s one more mark, thirty feet up. That’s how high the kelp has carried him.',
  },
  { id: 'kelp.first', kind: 'chalk', title: 'Written on the oldest stalk', text: 'Whoever gets to the sea first, please tell us what it’s like up there.' },
  {
    id: 'kelp.tally',
    kind: 'post',
    fixed: 1,
    title: 'The last grave-keeper’s notice',
    text: 'We tied eleven more of our dead to the kelp this year. That makes 2,306 in all.\nI’m the only one left who knows how to tie the knots.',
  },
  {
    id: 'kelp.sleepers',
    kind: 'thing',
    fixed: 1,
    title: 'One family, on one stalk',
    text: 'Each of them has a name beside the knot. Grandmother, Father, Mother, John, Ellen, the little one.\nThe label on the empty sling says, “This one is mine. I still have a few things to see to.”',
  },
  {
    id: 'kelp.kiln',
    kind: 'chalk',
    fixed: 1,
    title: 'The glassmaker’s notes',
    text: 'Burnt kelp makes good glass.\nOnce we burnt a stalk with somebody still tied to it, by mistake, and his face came up in the glass. We’ve made a window of him, so that he can look out.',
  },
  {
    id: 'kelp.boats',
    kind: 'chalk',
    fixed: 1,
    title: 'Written on an upturned boat',
    text: 'If you’re looking for me, there’s absolutely no need to look under the third boat.',
  },
  {
    id: 'kelp.kept',
    kind: 'tag',
    fixed: 1,
    title: 'A label on an empty sling',
    text: 'You told me not to wait for you.\nI’ve kept your place, and I’ve left the lamp on anyway.',
  },
  { id: 'kelp.wayup', kind: 'post', fixed: 1, title: 'Sign for the families', text: 'YOU MAY WAVE TO YOUR DEAD AS THEY GO UP.\nPLEASE DON’T CALL THEM. THEY MIGHT COME BACK.' },
  { id: 'kelp.fruit', kind: 'post', title: 'Sign for travellers', text: 'The small lights up in the leaves are only fruit.\nA beacon stands on the ground.' },
  {
    id: 'kelp.count',
    kind: 'chalk',
    title: 'A watchman’s count',
    text: 'Each of our dead carries a small light on the way up. Tonight I counted 2,306.\nI counted again, and there were 2,307. We haven’t buried anybody this week.',
  },
  {
    id: 'kelp.held',
    kind: 'paper',
    title: 'Left behind at a camp',
    text: 'The dead in the slings all breathe in together. We told each other that it was the current.\nLast night the dogs went by, and every one of the dead held their breath. We’re leaving.',
  },
  {
    id: 'kelp.washing',
    kind: 'paper',
    title: 'A camper’s note',
    text: 'We found a rope running through the kelp. We followed it for a day in both directions, and never came to the end.\nIt’ll do for a washing line.',
    then: {
      needs: 'cut',
      text: 'We found a rope running through the kelp. We followed it for a day in both directions, and never came to the end.\nIt’ll do for a washing line.\nSince then, somebody has taken the washing in and folded it.',
    },
  },
  {
    id: 'kelp.voice',
    kind: 'paper',
    title: 'Left beside a cold fire',
    text: 'Something out in the kelp called my name last night. It had my wife’s voice, but it got my name a little bit wrong.\nShe’s been dead for two years. I think I’ll stay one more night.',
  },
  {
    id: 'kelp.dogs',
    kind: 'chalk',
    title: 'On the wall of a kennel',
    text: 'The dogs won’t track a diver’s coat. They just walk round it and whine.\nI suppose there’s nobody inside it to smell.',
  },
  { id: 'kelp.hitch', kind: 'tag', title: 'A label on a dog’s rope collar', text: 'HITCH\nIf you find him, please don’t take him home. He’s waiting for somebody.' },
  {
    id: 'kelp.third',
    kind: 'paper',
    title: 'A letter to whoever has the lamp',
    text: 'My wife and I have seen your light in the kelp, and we’ve tried to visit you four times. It always moves away from us.\nWe’ll try again tonight.',
  },
  {
    id: 'kelp.sepp',
    kind: 'paper',
    title: 'A visiting card, pinned at the height of your chest',
    text: 'CAPTAIN SEPP, MASTER OF THE SWORD\nOn the back, “One of my best pupils is standing behind you. Kindly turn round, so that he can begin.”',
  },
  { id: 'kelp.deserter', kind: 'thing', title: 'A deserter’s calendar', text: 'DAY 40. Nobody has found me.\nDAY 41. I don’t think that anybody’s looking.' },
  { id: 'kelp.lovers', kind: 'thing', title: 'Cut into a stalk', text: 'T. AND M. WERE HERE.\nUnderneath, “No, we weren’t.”' },
  {
    id: 'kelp.v1',
    kind: 'tag',
    title: 'A note between the two sisters',
    text: 'They sent notes to each other on the lamp.\n“Vesper, the lamp’s smoking. Please trim the wick. Vael.”\nOn the back, “I did it yesterday, Vael. It’s your turn. Vesper.”',
  },
  {
    id: 'kelp.v2',
    kind: 'tag',
    title: 'A note between the two sisters',
    text: 'It was tied to the lamp.\n“Vael, I’ve sent you some soup. Vesper.”\nOn the back, “It was cold when it got here. It was still the best thing I’ve eaten all year. Vael.”',
  },
  {
    id: 'kelp.v3',
    kind: 'tag',
    title: 'A note between the two sisters',
    text: 'It was tied to the lamp.\n“Vesper, did you see me wave? Vael.”\nOn the back, “No. When the lamp’s with me, I can’t see you in the dark. But I waved too. Vesper.”',
  },
  {
    id: 'kelp.v4',
    kind: 'tag',
    title: 'A note between the two sisters',
    text: 'It was tied to the lamp.\n“Vael, how tall are you now? I’ve been trying to remember what you look like. Vesper.”',
  },
  {
    id: 'kelp.v5',
    kind: 'tag',
    title: 'A torn note between the two sisters',
    text: '“Vael, something’s wrong with the sea. I’m sending you the lamp. Hold on to your end of the rope, and I’ll”\nThe rest has been torn off.',
  },
  {
    id: 'kelp.hymn',
    kind: 'hymn',
    title: 'The long way up',
    text: 'Go slow, go slow, the long way up,\na stone in your boot and your breath in a cup.\nForty years to reach the sky.\nWave to us as you go by.',
  },
]);

// ── the Foundry of Black Smokers. Notices, tallies, tea at the half
Story.add({ who: '', on: 'read', where: 'vents' }, [
  {
    id: 'vents.noise',
    kind: 'paper',
    title: 'Tamsin’s answer to a complaint',
    text: 'Dear Sir,\nThe noise that keeps you awake is the sound of our bells. They are holding up the sea.\nWould you like us to stop?\nTamsin',
  },
  {
    id: 'vents.days',
    kind: 'slate',
    title: 'A slate by the gate',
    text: 'DAYS SINCE THE SEA LAST CAME DOWN A LITTLE: 0\nThe number has been rubbed out and written again so often that there’s a hollow in the slate.',
  },
  {
    id: 'vents.tin',
    kind: 'paper',
    title: 'What people gave us for the next bell',
    text: '212 gate hinges.\nEvery spoon in town.\n340 wedding rings, and 19 more that somebody left on the step at night.',
  },
  {
    id: 'vents.mix',
    kind: 'chalk',
    title: 'Tamsin’s recipe for a bell',
    text: 'Eight parts copper and two parts tin. Then somebody has to whisper a secret into the mould.\nWithout a secret, the bell will ring, but it won’t hold anything up.',
  },
  {
    id: 'vents.pike',
    kind: 'paper',
    title: 'A secret for the mould',
    text: 'Oswald Pike, grocer. Weight, 154 pounds.\nFor forty years I kept my thumb on the scales.',
  },
  {
    id: 'vents.ruth',
    kind: 'paper',
    title: 'Another secret for the mould',
    text: 'Ruth Ames. Weight, 126 pounds.\nI would rather not say what I did.\nUnderneath, in Tamsin’s writing, “That will do nicely.”',
  },
  { id: 'vents.moulds', kind: 'brass', title: 'Sign beside the moulds', text: 'PLEASE BE QUIET HERE.\nThe clay is still wet. Whatever you say will be in the bell for ever.' },
  { id: 'vents.answers', kind: 'brass', title: 'Instructions for the biggest mould', text: 'LET THE BELL COOL DOWN BEFORE YOU SPEAK TO IT.\nIf it answers you while it’s still hot, break it.' },
  { id: 'vents.once', kind: 'brass', title: 'Written round the rim of a cracked bell', text: 'I WAS RUNG ONCE.\nUnderneath, in chalk, “Never again, please. The windows!”' },
  {
    id: 'vents.harry',
    kind: 'tag',
    title: 'A label on a bell',
    text: 'Harry had his foot under the mould when we poured this one. You can still hear what he said.\nPlease don’t ring it if there are children about.',
  },
  {
    id: 'vents.weigh',
    kind: 'brass',
    fixed: 1,
    title: 'Plate on the big scales',
    text: 'DIVERS: YOUR COAT WEIGHS 72 POUNDS WITH NOBODY IN IT.\nTake 72 away from what the needle says, and that’s how much you weigh.',
  },
  {
    id: 'vents.needle',
    kind: 'thing',
    fixed: 1,
    title: 'Your turn on the scales',
    text: 'You step onto the big scales. The needle clicks round, pound by pound, and stops.\nSeventy-two pounds.',
  },
  { id: 'vents.tea', kind: 'chalk', title: 'Canteen notice', text: 'Tea at half past.\nIf there’s no tea left, stop work anyway, and stand where the tea used to be.' },
  {
    id: 'vents.salvage',
    kind: 'paper',
    title: 'What we found below the north face',
    text: 'Six boots, a church pew, and one end of a diver’s rope.\nThe rope was cut through with a single stroke. Whoever did it had cut rope before.',
  },
  { id: 'vents.agnes', kind: 'brass', title: 'Written round the rim of a bell', text: 'MY NAME IS AGNES.\nI HOLD UP THE SEA ABOVE THE FISH MARKET.' },
  { id: 'vents.spoons', kind: 'brass', title: 'Written round the rim of a small bell', text: 'I USED TO BE FORTY SPOONS AND A GATE.' },
  { id: 'vents.noname', kind: 'brass', title: 'Written round the rim of a plain bell', text: 'I HAVE NO NAME.\nTAMSIN NAMES US AFTER SAINTS, AND SHE HAD RUN OUT.' },
  {
    id: 'vents.sea',
    kind: 'chalk',
    title: 'Marks on a chimney',
    text: 'Somebody marks the height of the sea here every day. Tuesday’s mark is the highest. Wednesday’s is a little lower, and Thursday’s is lower still.\nThe chalk is lying on the ground, snapped in two.',
  },
  {
    id: 'vents.mam',
    kind: 'paper',
    title: 'A worker’s letter home, never sent',
    text: 'Dear Mam,\nIt’s warm here, and there’s plenty to do. Miss Tamsin says that I have good hands.\nI don’t think she knows my name.',
  },
  {
    id: 'vents.round',
    kind: 'thing',
    title: 'A path worn into the slag',
    text: 'The workers walk round here to make up for what they’ve done wrong. Somebody has kept count on the wall.\nCHEATING ON THE SCALES, 40 TIMES ROUND.\nGIN, ONCE.\nJUST IN CASE, ONCE MORE.',
  },
  {
    id: 'vents.resign',
    kind: 'paper',
    title: 'A letter to Tamsin',
    text: 'Dear Miss Tamsin,\nI quit.\nUnderneath, “I couldn’t find anybody to give this to, so I’ve gone back to work.”',
  },
  { id: 'vents.wanted', kind: 'chalk', title: 'Chalked on the biggest hook', text: 'HELP WANTED\nHold this hook while I look for somebody to hold this hook.' },
  {
    id: 'vents.hymn',
    kind: 'hymn',
    title: 'Pouring song',
    text: 'Pour it slow and pour it red,\neverything you never said.\nLet it cool and see it hung.\nNow it’s got an iron tongue.',
  },
]);

// ── the Ossuary of the Whale That Stayed. They keep a dead whale’s heart going, and will not say that she is dead
Story.add({ who: '', on: 'read', where: 'ossuary' }, [
  { id: 'ossuary.was', kind: 'brass', title: 'Sign at the door', text: 'THE WHALE IS ONLY RESTING.\nPLEASE DON’T SAY THAT SHE’S DEAD. NOBODY HERE SAYS THAT.' },
  { id: 'ossuary.stayed', kind: 'stone', title: 'Cut into the wall', text: 'ALL THE OTHER WHALES WENT UP WITH THE SEA. SHE STAYED HERE FOR US.\nUnderneath, somebody has scratched, “Did she say so?”' },
  {
    id: 'ossuary.rota',
    kind: 'paper',
    title: 'Who listened to her heart last night',
    text: 'First watch: it’s beating steadily.\nSecond watch: it’s beating steadily.\nThird watch: it’s beating steadily, but it’s a little out of tune.',
  },
  { id: 'ossuary.face', kind: 'brass', title: 'Sign over a shelf', text: 'PLEASE LEAVE YOUR MASK HERE.\nYou can’t put your ear to her side with it on.' },
  { id: 'ossuary.slower', kind: 'paper', title: 'Pencilled on the organist’s music', text: 'Slowly.\nNo, slower than that. Think how big her heart is.' },
  {
    id: 'ossuary.asleep',
    kind: 'paper',
    title: 'From the organist’s diary',
    text: 'I fell asleep at the organ. When I woke up, her heart was still beating, and I cried for joy. It could beat without me!\nThen I saw that my foot was still on the pedal.',
  },
  {
    id: 'ossuary.tally',
    kind: 'chalk',
    title: 'Beside a row of long cuts',
    text: 'Every winter I cut one strip of fat from her, to burn in our lamps. One strip, never two.\nYou can count the cuts, if you don’t believe me.',
  },
  {
    id: 'ossuary.asked',
    kind: 'chalk',
    title: 'Written by the same hand, lower down',
    text: 'My father taught me to ask her before I cut. He said that she always told him yes.\nI’ve asked her every time. She’s never said anything to me.',
  },
  { id: 'ossuary.red', kind: 'tag', title: 'A label tied to a rib', text: 'The red things that grow in here are flowers.\nIf one of them turns to look at you, it isn’t a flower. Run.' },
  { id: 'ossuary.vein', kind: 'post', title: 'Sign in a round passage', text: 'YOU ARE WALKING THROUGH ONE OF HER VEINS.\nPLEASE KEEP LEFT.' },
  {
    id: 'ossuary.child',
    kind: 'chalk',
    title: 'A child’s writing in chalk',
    text: 'I put my ear to the whale and she went mmmmm.\nDad says that was the man at the organ.',
  },
  {
    id: 'ossuary.missed',
    kind: 'paper',
    title: 'A note, folded very small',
    text: 'Last night her heart missed a beat. We all heard it.\nNobody has said a word about it, and nobody has slept.',
  },
  {
    id: 'ossuary.eye',
    kind: 'stone',
    title: 'Cut into a newer piece of wall',
    text: 'HER EYE IS BEHIND THESE STONES.\nWe closed it in, out of respect. But every morning, the stones are wet.',
  },
  {
    id: 'ossuary.whaler',
    kind: 'paper',
    title: 'From a whaler’s log',
    text: 'The whale sang under our ship all night. At four o’clock she stopped, the way you do when somebody speaks to you.\nWhen she started again, she was much deeper down.',
  },
  { id: 'ossuary.swept', kind: 'thing', title: 'Inside one of the bones', text: 'The bone is full of little empty rooms, like a honeycomb.\nSomebody has swept every one of them.' },
  { id: 'ossuary.nobody', kind: 'stone', title: 'A very large grave', text: 'NOBODY IS BURIED HERE.\nIT’S ONLY IN CASE.' },
  {
    id: 'ossuary.quiet',
    kind: 'paper',
    title: 'A letter to the Deacon, still sealed',
    text: 'Dear Deacon,\nSome of us have noticed that her heart only beats while you’re playing the organ.\nPlease don’t answer this letter. We would rather not know.',
  },
  {
    id: 'ossuary.hymn',
    kind: 'hymn',
    title: 'The whale’s song',
    text: 'She sang one song the whole night through.\nWho answered her? We never knew.\nShe turned her head and settled down.\nWe came and built ourselves a town.',
  },
]);

// ── the Last Fathom. The thing that lives here has only ever heard about houses, signs and rain, and it has tried to make some.
// So each of these says what it is meant to be, and what is wrong with it
Story.add({ who: '', on: 'read', where: 'unsounded' }, [
  { id: 'unsounded.sign', kind: 'post', title: 'A signpost', text: 'The word on it is SIGN.\nWhoever made this had heard of signs, but didn’t know what they’re for.' },
  { id: 'unsounded.here', kind: 'stone', title: 'A gravestone', text: 'HERE LIES\nThere’s no name. Whoever made this didn’t know that one goes there.' },
  { id: 'unsounded.shoes', kind: 'brass', title: 'A plate like the one beside Ondrel’s door', text: 'PLEASE TAKE YOUR SHOES\nThe rest of the plate is blank, as if somebody had forgotten how it goes on.' },
  {
    id: 'unsounded.window',
    kind: 'thing',
    fixed: 1,
    title: 'A painted window',
    text: 'There’s only rock behind it. Somebody has painted eleven straight lines on the glass, and written RAIN underneath.',
  },
  { id: 'unsounded.chair', kind: 'thing', fixed: 1, title: 'A kitchen chair', text: 'It has a fifth leg in the middle, as if somebody had wanted to be on the safe side.' },
  { id: 'unsounded.cups', kind: 'thing', fixed: 1, title: 'Two cups by the stove', text: 'One of them is nearly right. The other has its handle on the inside.' },
  {
    id: 'unsounded.kettle',
    kind: 'thing',
    fixed: 1,
    title: 'Something warm on the stove',
    text: 'It’s round, and it has a lid, a spout and a tail.\nIsaude’s cat is called Kettle. Whoever made this had only ever heard the name.',
  },
  { id: 'unsounded.calendar', kind: 'thing', title: 'A kitchen calendar', text: 'You turn the page. The next day is Tuesday too. They’re all Tuesdays.' },
  { id: 'unsounded.passing', kind: 'paper', title: 'A new line in the Mourners’ book', text: 'Going down, just now, one coat, walking.\nThe ink is still wet. It means you.' },
  { id: 'unsounded.lamps', kind: 'thing', title: 'A row of divers’ lamps', text: 'There are fourteen, and none of them is lit.\nSomebody has swept a space at the end for one more.' },
  { id: 'unsounded.door', kind: 'thing', title: 'A closed door', text: 'You can hear somebody walking about on the other side.\nWhen you stop, they stop.' },
  {
    id: 'unsounded.list',
    kind: 'slate',
    title: 'A list in chalk',
    text: 'STOVE. CHAIR. WINDOW. GULL. SOUP. TUESDAY. KETTLE. KIT.\nIt’s everything that Isaude ever talked about on the rope.',
  },
  { id: 'unsounded.harbour', kind: 'post', title: 'A signpost at the edge of the empty mud', text: 'HARBOUR?' },
  { id: 'unsounded.name', kind: 'slate', title: 'A name, written over and over', text: 'ISAUDE. ISAUDE. ISAUDE.\nThe letters get better as they go on, the way a child’s do.' },
  {
    id: 'unsounded.psalm',
    kind: 'hymn',
    title: 'Psalm for low water, from memory',
    text: 'Let down a rope, let down a… light,\nlet down some… something, and a chair.\nSay a few words to the dark tonight.\nPlease say them. There’s someone listening there.',
  },
  {
    id: 'unsounded.words',
    kind: 'page',
    title: 'The words you chose for Wick’s notebook',
    text: 'Somebody has been listening, and has written them all down.\nOndrel: <ondrel>\nSaint Ebb: <ebb>\nThe sisters: <sisters>\nTamsin: <tamsin>\nThe Deacon: <marrow>\nKit: <kit>',
  },
]);

// ── anywhere: small things a room can have in it
Story.add({ who: '', on: 'read', where: 'any', kind: 'thing' }, [
  { id: 'any.cups', title: 'Two cups', text: 'One has tea stains in it. The other’s been turned upside down, to keep it clean for a visitor.' },
  { id: 'any.boots', title: 'A pair of boots', text: 'Somebody took them off here, and put them neatly side by side.\nThere are no footprints leading away.' },
  { id: 'any.lamp', title: 'A lamp that’s gone out', text: 'It didn’t run dry. There are two fingerprints in the soot, where somebody pinched out the flame.' },
  { id: 'any.rope', title: 'A piece of rope', text: 'It isn’t tied to anything at either end.' },
  { id: 'any.back', kind: 'page', title: 'A note on the back of a sign', text: 'I’ve lost the path. If you find this, wait here for me. I’ve gone back for a lamp.' },
  { id: 'any.kettle', fixed: 1, title: 'A kettle', text: 'It’s cold, and there isn’t a stove anywhere near it.\nSomebody must have carried it all this way.' },
  { id: 'any.table', title: 'A table, laid for supper', text: 'There’s one more plate than there are chairs.' },
  { id: 'any.knot', title: 'A very old knot', text: 'One good pull would undo it. It looks as if nobody has ever dared to.' },
]);

// ── heard through a wall, a floor, a leaf, from people he never meets. Echo may whisper them.
// The thing at the bottom has heard the Parish too, and says two of theirs again
Story.add({ who: 'voices', on: 'overheard', pri: 1, how: 'through a wall, going away, not meant for you' }, [
  { id: 'over.parish.1', where: 'parish', text: 'Don’t say that he’s drowned. Say that he’s late.' },
  { id: 'over.parish.2', where: 'parish', text: 'Leave his supper on the table. He’ll be home soon.' },
  { id: 'over.parish.3', where: 'parish', text: 'That wasn’t a knock, love. It’s only the rope.' },
  { id: 'over.parish.4', where: 'parish', text: 'The house is trying to float again. Go and sit on the rope!' },
  { id: 'over.parish.5', where: 'parish', text: 'He’ll find us. Ours is the house with a light in the window.' },
  { id: 'over.kelp.1', where: 'kelp', text: 'Look how high you are already, love. You’re doing so well.' },
  { id: 'over.kelp.2', where: 'kelp', text: 'Don’t wave back at them. They’ll think that you want to come too.' },
  { id: 'over.kelp.3', where: 'kelp', text: 'Grandad’s got as far as the first leaves already!' },
  { id: 'over.kelp.4', where: 'kelp', text: 'Look, there’s a lamp! [0.6] Oh. It’s only fruit.' },
  { id: 'over.vents.1', where: 'vents', text: 'Stop pouring! Whose foot is that?' },
  { id: 'over.vents.2', where: 'vents', text: 'One more bell, and then we’ll stop. Just one more.' },
  { id: 'over.vents.3', where: 'vents', text: 'Don’t look up at the sea. It’s easier to hold up if you don’t look.' },
  { id: 'over.vents.4', where: 'vents', text: 'I did say that I was sorry. I said it into the mould.' },
  { id: 'over.ossuary.1', where: 'ossuary', text: 'Be quiet a minute. Was that her heart?' },
  { id: 'over.ossuary.2', where: 'ossuary', text: 'She’ll wake up when she’s ready. Give her time.' },
  { id: 'over.ossuary.3', where: 'ossuary', text: 'Who said that she’s dead? Take that back!' },
  { id: 'over.ossuary.4', where: 'ossuary', text: 'Come round to this side. You can hear her heart better from here.' },
  { id: 'over.unsounded.1', where: 'unsounded', text: 'You’re nearly at the bottom, love. You’re doing so well.' },
  { id: 'over.unsounded.2', where: 'unsounded', text: 'Don’t say that he’s drowned. Say that he’s late. [0.8] Am I late?' },
  { id: 'over.unsounded.3', where: 'unsounded', text: 'Leave his supper on the table. [0.8] What is supper?' },
]);

// The working shore. Each mark belongs to the tool or room it describes.
Story.add({ who: '', on: 'read', fixed: 1 }, [
  {
    id: 'shoal.past', where: 'shoal', kind: 'post', title: 'Notice under three amber lights',
    text: 'CORROW’S FERRY\nRing the bell, and I’ll let down a basket. I buy and sell sinkers, and I take nacre.\nNo passengers.',
  },
  {
    id: 'shoal.sounding', where: 'shoal', kind: 'stone', title: 'A very deep well',
    text: 'Somebody let a chain down to see how deep it is, and cut a mark in the rim for every hundred feet. The marks go all the way round.\nThe last three are on the inside.',
  },
  {
    id: 'shoal.scales', where: 'shoal', kind: 'brass', title: 'Plate on a pair of scales',
    text: 'THESE SCALES ARE HONEST.\nIf one side goes down and there’s nothing in it, ask who’s holding on to it.',
  },
  {
    id: 'parish.tideclock', where: 'parish', kind: 'post', title: 'How to read the tide clock',
    text: 'When the water reaches the first oar, bring in the washing. When it reaches the second, bring in the children.\nThe highest mark on the post is above the rooftops.',
  },
  {
    id: 'parish.customs', where: 'parish', kind: 'paper', title: 'A customs form',
    text: 'Three barrels of lamp oil, a sewing machine, and a bottle of rain.\nNo charge for the rain. We haven’t had any here for years, and the officer only wanted to smell it.',
  },
  {
    id: 'kelp.nursery', where: 'kelp', kind: 'tag', title: 'A label on the smallest plant',
    text: 'Please leave a light on for this one. Tom planted it upside down, and it’s grown all the way round to the top.\nHe’ll want to see it when he’s better.',
  },
  {
    id: 'kelp.salt', where: 'kelp', kind: 'slate', title: 'A salt maker’s tally',
    text: 'Three pans of seawater, three sacks of salt.\nIn the fourth pan, the salt had set in the shape of a shirt. I’ve hung it up, in case somebody comes for it.',
  },
  {
    id: 'shoal.shell', where: 'shoal', kind: 'stone', title: 'Scratched inside an enormous shell',
    text: 'TO LET\nPlenty of room, and quiet neighbours. The last tenant took the front door with it when it left.',
  },
  {
    id: 'shoal.orrery', where: 'shoal', kind: 'brass', title: 'Plate on a model of the sea',
    text: 'The outer ring shows how high the sea is. We’ve had to move it down eleven times already.\nThe screw won’t go any further.',
  },
  {
    id: 'shoal.bell', where: 'shoal', kind: 'brass', title: 'Rope signals, stamped on a bell',
    text: 'ONE PULL: MORE ROPE.\nTWO PULLS: TALK TO ME.\nTHREE PULLS: PULL ME UP.\nThere was a fourth line. Somebody has filed it flat.',
  },
  {
    id: 'parish.organ', where: 'parish', kind: 'paper', title: 'The organist’s note',
    text: 'The low pipes are full of water, and they don’t make a sound any more. I play them anyway, so that the choir can see where to breathe.',
  },
  {
    id: 'parish.yard', where: 'parish', kind: 'stone', title: 'A captain’s gravestone',
    text: 'He wouldn’t leave his ship, not even for his own funeral.\nSo we carved a small one, and we buried it with him.',
  },
  {
    id: 'parish.font', where: 'parish', kind: 'stone', title: 'Cut round the edge of the font',
    text: 'SAY THE BABY’S NAME ONCE, LOUD AND CLEAR.\nIF THE WATER SAYS IT BACK TO YOU, CHOOSE ANOTHER NAME.',
  },
  {
    id: 'kelp.bloom', where: 'kelp', kind: 'tag', title: 'How to look after the big flower',
    text: 'It eats light. Give it one burning lamp a week.\nDon’t let it see you take the lamp away again.',
  },
  {
    id: 'kelp.loom', where: 'kelp', kind: 'tag', title: 'Pinned to the cloth on the loom',
    text: 'There’s one row in this cloth for every house we’ve built in the kelp.\nI’ve left the thread hanging, so that the next family can go on with it.',
  },
  {
    id: 'kelp.upstairs', where: 'kelp', kind: 'slate', title: 'Hung on a rope ladder',
    text: 'PLEASE WHISTLE BEFORE YOU COME UP.\nOur neighbours always whistle. If you don’t, we’ll know that you aren’t one.',
  },
]);

// ── at the foot of the great sights, which are seen from two hundred metres (src/climes)
Story.add({ who: '', on: 'read', fixed: true }, [
  { id: 'kelp.pens.sight', where: 'kelp', kind: 'tag', title: 'Tied to the foot of the great quill', text: 'It’s been dipped.\nWe’re all waiting for the first word. Please don’t stand where the page might be.' },
  { id: 'kelp.glass.sight', where: 'kelp', kind: 'slate', title: 'Hung on the great glass', text: 'She holds one note, and all the others tune themselves to her.\nIf she ever stops, don’t be the next one to make a sound.' },
  { id: 'kelp.orchard.sight', where: 'kelp', kind: 'tag', title: 'Tied to the last rope', text: 'Seven men held it the first night, and eleven the second.\nPlease don’t lean on the ropes. It’s only just decided to stay.' },
  { id: 'parish.fen.sight', where: 'parish', kind: 'post', title: 'The lowest arm of the great signpost', text: 'HOME, 3 MILES.\nIt’s been painted over many times, and every time it said three miles.' },
  { id: 'parish.chalk.sight', where: 'parish', kind: 'chalk', title: 'Chalk beside the great door', text: 'We knocked for nine years.\nThen something knocked back, from this side.' },
  { id: 'parish.wrecks.sight', where: 'parish', kind: 'brass', title: 'A ship’s plate', text: 'SHE WENT DOWN LIKE ALL THE OTHERS.\nIn the morning she was standing like this. We think that she’s changed her mind.' },
  { id: 'vents.quarry.sight', where: 'vents', kind: 'brass', title: 'A plate under the great bell', text: 'WE DID NOT CAST THIS ONE.\nIt was here when we came, and it was still warm.' },
  { id: 'vents.basalt.sight', where: 'vents', kind: 'slate', title: 'A slate on the organist’s bench', text: 'Whoever sits down here, play softly.\nThe low ones can be heard at the bottom, and somebody down there has begun to sing along.' },
  { id: 'vents.tar.sight', where: 'vents', kind: 'post', title: 'Nailed to the leg of the tower', text: 'DO NOT PUT IT OUT.\nUnderneath, much older, “We did, once. Everything came to see why.”' },
  { id: 'shoal.pans.sight', where: 'shoal', kind: 'slate', title: 'The salt foreman’s slate', text: 'It was pouring before the pans were dug. We only take what falls off.\nLast winter it was three steps further from the village.' },
  { id: 'shoal.waves.sight', where: 'shoal', kind: 'post', title: 'A board at the foot of the great splash', text: 'IT WAS COMING FOR THE TOWN. THE TOWN PAID IT TO WAIT.\nUnderneath, in small letters, “Nobody can remember what we paid.”' },
  { id: 'shoal.coral.sight', where: 'shoal', kind: 'stone', title: 'Cut into the trunk of the great table', text: 'WE LAID ELEVEN HUNDRED PLACES IN ITS SHADE.\nWhen we came back with the chairs, every one of them was taken.' },
]);
