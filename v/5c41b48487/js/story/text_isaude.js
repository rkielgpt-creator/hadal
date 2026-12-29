// ───────────────────────── Isaude Marrable on the line, before the cut ─────────────────────────
// Marks inside text: [0.6] is a pause in seconds, {lead|led} is shown first and spoken second. Neither reaches the screen.
// on = the moment, where = region or room, needs = flags (see story.js), at = fathoms, once = never again in this descent.
// Everything here is something she could have said to Kit. She calls you Kit until you meet him.

Story.add({ who: 'isaude', radio: 1, on: 'begin', once: 1 }, [
  {
    id: 'isa.begin.1',
    seq: 1,
    text: 'There you are. [0.5] I’ve got your weight.',
    how: 'very close to the tube. She has waited a long time and will not say so',
  },
  { id: 'isa.begin.2', seq: 2, text: 'Up you get, Kit. One fathom. You could stand up in it.', how: 'brisk, to cover the last line' },
  { id: 'isa.begin.3', seq: 3, text: 'You’re light today. [0.4] Did you eat?', how: 'half to herself, then fond' },
]);

// ── teaching: she says it once, the first time it would help
Story.add({ who: 'isaude', radio: 1, once: 1, pri: 6 }, [
  { id: 'isa.teach.sea', on: 'teach:look', pri: 3, text: 'That’s the sea, over your head. It’s not safe, but it’s high.', how: 'dry, settling in' },
  {
    id: 'isa.teach.lamp',
    on: 'teach:lamp',
    pri: 5,
    text: 'There’s a lamp gone out by you. Light it, would you. I like to know where you’ve been.',
    how: 'as if asking you to shut a gate',
  },
  {
    id: 'isa.teach.atk',
    on: 'teach:atk',
    text: 'Three blows, then breathe. Everyone who tried for four is still down there.',
    how: 'quick, practical',
  },
  { id: 'isa.teach.roll', on: 'teach:roll', text: 'When it swings, be somewhere else. Go under the arm, not away from it.', how: 'quick, clear' },
  { id: 'isa.teach.heavy', on: 'teach:heavy', text: 'If it won’t be told, drop the anchor on it.', how: 'dry' },
  {
    id: 'isa.teach.flare',
    on: 'teach:flare',
    text: 'Lift the lamp as the blow comes. Not before. As. They can’t bear to be looked at.',
    how: 'urgent, then a shade sorry for them',
  },
  { id: 'isa.teach.ripo', on: 'teach:ripo', text: 'It’s open. Go in.', how: 'low, fast' },
  {
    id: 'isa.teach.heal',
    on: 'teach:heal',
    text: 'You’re leaking. Drink some of the light. Small sips, it’s alive.',
    how: 'scolding, frightened under it',
  },
  { id: 'isa.teach.lock', on: 'teach:lock', text: 'Keep your eye on the one. The rest will introduce themselves.', how: 'dry' },
  {
    id: 'isa.teach.cast',
    on: 'teach:cast',
    text: 'Throw the anchor. If it bites, haul. If it’s bigger than you, it’ll haul you.',
    how: 'practical, a smile at the end',
  },
  {
    id: 'isa.teach.nacre',
    on: 'teach:nacre',
    pri: 3,
    text: 'That’s nacre. It’s what a thing puts round a hurt it can’t get out.',
    how: 'plain, gentle',
  },
]);

// ── low on breath
Story.add({ who: 'isaude', radio: 1, on: 'low', needs: '!cut', pri: 7 }, [
  { id: 'isa.low.1', text: 'You’re bleeding on my rope.', how: 'dry, to hide it' },
  { id: 'isa.low.2', text: 'That’s enough of that. Get behind something.', how: 'sharp' },
  { id: 'isa.low.3', text: 'That’s slack. I don’t want slack. Get up, Kit, get up.', how: 'fast, hands working', weight: 2 },
  { id: 'isa.low.4', text: 'Breathe out. It’s the out that people forget.', how: 'steady, talking somebody down off a roof' },
  { id: 'isa.low.5', text: 'Don’t you go quiet on me.', how: 'low, frightened' },
  { id: 'isa.low.6', text: 'Step back. Nobody’s watching but me, and I can’t see.', how: 'kind, wry' },
  { id: 'isa.low.7', text: 'I’ve hauled up worse than you. [0.6] Not by much.', how: 'dry' },
  { id: 'isa.low.8', text: 'One foot. Other foot. That’s all it’s ever been.', how: 'steady, slow' },
]);

// ── drinking the light
Story.add({ who: 'isaude', radio: 1, needs: '!cut' }, [
  { id: 'isa.drink.1', on: 'drink', text: 'Small sips. Be polite to it.', how: 'as to a child with hot milk' },
  { id: 'isa.drink.2', on: 'drink', text: 'There. The rope’s gone warm.', how: 'relief, quiet' },
  { id: 'isa.drink.3', on: 'drink', text: 'You said it tasted of pennies. I’ve thought about that a good deal.', how: 'musing' },
  { id: 'isa.drink.4', on: 'drink', text: 'That’s your colour coming back. I assume.', how: 'dry' },
  { id: 'isa.drink.5', on: 'drink', text: 'Don’t gulp.', how: 'short, fond' },
  { id: 'isa.empty.1', on: 'empty', text: 'That’s the last of it. From here on it’s manners.', how: 'dry, worried', pri: 5 },
  { id: 'isa.empty.2', on: 'empty', text: 'Nothing left in the lamp but the lamp. Go careful.', how: 'low', pri: 5 },
]);

// ── a hard fight won
Story.add({ who: 'isaude', radio: 1, on: 'won', needs: '!cut', pri: 4 }, [
  { id: 'isa.won.1', text: 'I’ve gone right through a glove.', how: 'letting out a breath, a small laugh in it' },
  { id: 'isa.won.2', text: 'That was horrible. [0.4] Well done, Kit.', how: 'flat, then warm' },
  { id: 'isa.won.3', text: 'I’d stopped counting. I never stop counting.', how: 'surprised at herself' },
  { id: 'isa.won.4', text: 'I said you’d be all right. I just didn’t say it out loud.', how: 'wry' },
  { id: 'isa.won.5', text: 'Are you sitting down? Sit down. [0.9] No. All right.', how: 'bossy, then giving in' },
  { id: 'isa.won.6', text: 'Good. Now I can have my tea. [0.6] Cold. Good.', how: 'dry' },
  { id: 'isa.won.7', text: 'Stay there a minute. Not for you. For me.', how: 'shaky, honest' },
]);

// ── put back at the lamp
Story.add({ who: 'isaude', radio: 1, on: 'again', needs: '!cut', pri: 6 }, [
  { id: 'isa.again.1', text: 'There you are, Kit. I lost you for a minute.', how: 'lightly, and it costs her' },
  { id: 'isa.again.2', text: 'We’ll say that one didn’t count.', how: 'kind, brisk' },
  { id: 'isa.again.3', text: 'No. No, no. [1.0] There. By the lamp. Good.', how: 'searching for you, then finding you' },
  { id: 'isa.again.4', needs: '!cut same', text: 'That’s the same place as before. I’m saying nothing.', how: 'dry' },
  { id: 'isa.again.5', text: 'I don’t like it when the line goes light.', how: 'low, plain' },
  { id: 'isa.again.6', text: 'You do come back. I’ll say that for you.', how: 'fond' },
  {
    id: 'isa.again.7',
    needs: '!cut deaths>3',
    once: 1,
    text: 'I never hauled. [0.8] I never hauled, and there you are.',
    how: 'puzzled. She has only just noticed',
  },
  {
    id: 'isa.again.8',
    needs: '!cut deaths=7',
    once: 1,
    text: 'That’s seven. I’m not counting. [0.4] I’m a line-tender. I’m always counting.',
    how: 'wry',
    pri: 8,
  },
  {
    id: 'isa.again.9',
    needs: '!cut deaths>9',
    once: 1,
    text: 'Never mind. I’ve another. [0.5] There you are. Never mind.',
    how: 'the first three words are absent-minded, and she hears herself',
  },
]);

// ── two pulls on the line: talk to me. Standing still, or a long quiet
Story.add({ who: 'isaude', radio: 1, on: 'tug', needs: '!cut', pri: 2 }, [
  { id: 'isa.tug.1', once: 1, first: 1, text: 'Two pulls. That’s talk to me. [0.5] You only had to ask.', how: 'pleased' },
  { id: 'isa.tug.2', text: 'It’s raining here. Straight down, like it used to.', how: 'content' },
  { id: 'isa.tug.3', on: 'rest', first: 1, text: 'Kettle’s on.', how: 'comfortable' },
  {
    id: 'isa.tug.4',
    on: 'rest',
    first: 1,
    needs: '!cut heard:isa.tug.3',
    text: 'Kettle’s asleep in my chair. I haven’t the heart.',
    how: 'perfectly ordinary. She hears nothing odd in it',
  },
  {
    id: 'isa.tug.5',
    on: 'rest',
    first: 1,
    needs: '!cut heard:isa.tug.4',
    text: 'Kettle’s furred up again. I’ll have to see to him.',
    how: 'perfectly ordinary',
  },
  {
    id: 'isa.tug.6',
    on: 'rest',
    first: 1,
    needs: '!cut heard:isa.tug.5',
    text: 'Kettle’s boiled over and gone up the curtains.',
    how: 'mild annoyance',
  },
  { id: 'isa.tug.7', needs: '!cut heard:isa.tug.4', text: 'I couldn’t tell you if Kettle’s in or out. I haven’t looked.', how: 'plain fact' },
  { id: 'isa.tug.8', text: 'There’s a gull on the sill. He’s got a face like a magistrate.', how: 'amused' },
  { id: 'isa.tug.9', text: 'There’s a hundred fathom on this drum. I tied in every mark myself.', how: 'proud, quiet' },
  { id: 'isa.tug.10', once: 1, text: 'There’s a knife on a nail here. It’s for the bread. [1.2] It’s not for the bread.', how: 'light, then not' },
  {
    id: 'isa.tug.11',
    once: 1,
    needs: '!cut heard:isa.tug.10',
    text: 'If what comes up isn’t what went down, you cut. That’s the rule. [0.6] I’ve never cut a line in my life.',
    how: 'proud of it',
  },
  { id: 'isa.tug.13', text: 'Somebody has to be up here. Otherwise it isn’t up.', how: 'as if it had just occurred to her' },
  { id: 'isa.tug.14', text: 'The clerk’s in. He doesn’t talk. He coughs.', how: 'confiding' },
  { id: 'isa.tug.15', text: 'I’m knitting you something. It was going to be a hat.', how: 'rueful' },
  { id: 'isa.tug.16', text: 'You used to whistle. [0.7] Somebody used to whistle.', how: 'fond, then losing hold of it' },
  { id: 'isa.tug.17', text: 'I’ve a stove, a chair and a window. You’d be surprised how far that goes.', how: 'content, small' },
  { id: 'isa.tug.18', text: 'My mother said never hold a rope for anybody you’d miss.', how: 'plain. She is not asking for anything' },
  { id: 'isa.tug.19', text: 'You rattle. [0.4] You never used to rattle.', how: 'puzzled, listening' },
  { id: 'isa.tug.20', text: 'You’re breathing too fast. No, I can’t hear it. I can feel the rope.', how: 'steady' },
]);

// ── the hum. Always the same tune, always broken off at the same note (Toll has the tune)
Story.add({ who: 'isaude', radio: 1, on: 'hum', needs: '!cut', pri: 1 }, [
  {
    id: 'isa.hum.1',
    hum: 1,
    text: '(humming) [0.8] I never can remember how that ends.',
    how: 'hums the tune, stops where it stops, says this lightly',
  },
  { id: 'isa.hum.2', hum: 1, needs: '!cut heard:isa.hum.1', text: '(humming) [1.2] No. Gone again.', how: 'hums, stops at the same note' },
  { id: 'isa.hum.3', hum: 1, needs: '!cut heard:isa.hum.2', text: '(humming)', how: 'hums, stops at the same note, says nothing' },
]);

// ── headings: the silt offers, you walk
Story.add({ who: 'isaude', radio: 1, on: 'fork', needs: '!cut', pri: 3 }, [
  {
    id: 'isa.fork.1',
    once: 1,
    first: 1,
    text: 'It hasn’t made its mind up, that ground. It’ll be whatever you walk at.',
    how: 'plain, a little uneasy',
  },
  { id: 'isa.fork.2', text: 'One of those is breathing. I don’t know which I like less.', how: 'dry' },
  { id: 'isa.fork.3', text: 'Go on, pick. If it’s good I’ll say it was my idea.', how: 'warm' },
  { id: 'isa.fork.4', text: 'One way sounds like a kitchen. The other sounds like a kitchen on fire.', how: 'listening hard' },
  { id: 'isa.fork.5', text: 'It’s waiting to see which you like. [0.5] That’s only silt. Silt does that.', how: 'uneasy, then too brisk' },
  { id: 'isa.fork.6', text: 'I’ve no opinion. [0.6] I’ve an opinion. I’m not telling you.', how: 'wry' },
]);
Story.add({ who: 'isaude', radio: 1, on: 'chose', needs: '!cut', pri: 2 }, [
  {
    id: 'isa.chose.1',
    once: 1,
    first: 1,
    text: 'There was something down the other way. [0.9] There isn’t now.',
    how: 'quiet, not sure she should mind',
  },
  { id: 'isa.chose.2', text: 'That one’s made. The other never was. Don’t dwell on it.', how: 'brisk, for both of you' },
  { id: 'isa.chose.3', text: 'You always go left. [0.6] Do you?', how: 'sure, then not' },
  { id: 'isa.chose.4', text: 'Did you hear something stop?', how: 'low' },
]);

// ── ground made certain, and ground come back to
Story.add({ who: 'isaude', radio: 1, needs: '!cut', pri: 1 }, [
  { id: 'isa.lit.1', on: 'lit', text: 'There. That’s somewhere, now.', how: 'satisfied' },
  { id: 'isa.lit.2', on: 'lit', text: 'Ooh. [0.4] That’s a cold one.', how: 'a small caught breath, then light' },
  { id: 'isa.lit.3', on: 'lit', text: 'What is it? I felt it go from anything to something.', how: 'curious, close' },
  { id: 'isa.lit.4', on: 'lit', text: 'Wipe your feet. You’re the first.', how: 'dry, a little awed' },
  { id: 'isa.back.1', on: 'back', text: 'I remember this bit. [0.5] It’s nice, remembering.', how: 'surprised by the pleasure of it' },
  { id: 'isa.back.2', on: 'back', text: 'All just where you left it. That’s rarer than you’d think.', how: 'warm' },
  { id: 'isa.back.3', on: 'back', text: 'Those are your own footprints. Look at the size of you.', how: 'fond' },
]);

// ── lamps lit. She feels it, and covers
Story.add({ who: 'isaude', radio: 1, on: 'kindle', needs: '!cut', pri: 6 }, [
  {
    id: 'isa.kindle.1',
    now: 1,
    once: 1,
    first: 1,
    text: 'Oh. [0.7] No, nothing. Draught.',
    how: 'a small sharp breath, as if she had touched a hot plate. Then quick',
  },
  { id: 'isa.kindle.2', text: 'Ah. [0.5] Bit my tongue. Go on.', how: 'the same breath, the same cover' },
  { id: 'isa.kindle.3', text: 'That’s one I’ll be able to find you by.', how: 'warm' },
  { id: 'isa.kindle.4', text: 'There. [0.6] Somebody’s walked over something.', how: 'a shiver, laughed off' },
  { id: 'isa.rest.1', on: 'rest', pri: 2, text: 'Take your time, Kit. I’ve got my feet up.', how: 'easy' },
  { id: 'isa.rest.2', on: 'rest', pri: 2, text: 'Sit by it a minute. It likes company.', how: 'easy' },
  { id: 'isa.rest.3', on: 'rest', pri: 2, text: 'Give your boots a shake. You’d be amazed what gets in.', how: 'practical' },
]);

// ── the count. Every ten fathoms a scrap of somebody’s life is tied into the line, and she calls it as it goes over the sill
Story.add({ who: 'isaude', radio: 1, on: 'count', needs: '!cut', once: 1, pri: 3 }, [
  { id: 'isa.count.2', at: 2, text: 'Two fathom.', how: 'working voice' },
  { id: 'isa.count.4', at: 4, text: 'Four fathom. You’re doing nicely.', how: 'working voice, warm' },
  { id: 'isa.count.8', at: 8, text: 'Eight fathom. Swallow, if your ears hurt.', how: 'practical' },
  { id: 'isa.count.10', at: 10, must: 1, text: 'Ten fathom. That’s the leather gone over the sill.', how: 'working voice, a small ceremony' },
  { id: 'isa.count.14', at: 14, text: 'Fourteen. That’s as far as some of them got.', how: 'plain' },
  {
    id: 'isa.count.17',
    at: 17,
    must: 1,
    text: 'Seventeen fathom. [1.0] What do you think about, down there? I think about soup.',
    how: 'companionable',
  },
  { id: 'isa.count.20', at: 20, must: 1, text: 'Twenty. That’s the red flannel. It was a good petticoat.', how: 'fond' },
  { id: 'isa.count.27', at: 27, text: 'Twenty-seven. This is where the light used to stop.', how: 'low' },
  { id: 'isa.count.30', at: 30, must: 1, text: 'Thirty. There goes the brass button.', how: 'fond' },
  { id: 'isa.count.34', at: 34, text: 'Thirty-four fathom. Still there? Still there.', how: 'asking, then answering herself' },
  {
    id: 'isa.count.37',
    at: 37,
    must: 1,
    text: 'Thirty-seven. [1.0] Twenty-two years, and I’ve never cut a line.',
    how: 'proud. It comes out of nowhere',
  },
  { id: 'isa.count.40', at: 40, must: 1, text: 'Forty. That’s my yellow curtain, gone to see the world.', how: 'fond, wry' },
  { id: 'isa.count.44', at: 44, text: 'Forty-four. I don’t say so, Kit, but I don’t like it.', how: 'low' },
  { id: 'isa.count.47', at: 47, text: 'Forty-seven fathom. The rope’s singing a bit.', how: 'listening' },
  { id: 'isa.count.50', at: 50, must: 1, text: 'Fifty. That’s the teaspoon. We had six.', how: 'dry, fond' },
  { id: 'isa.count.55', at: 55, text: 'Fifty-five. Hold on to something. [0.6] No. No, there isn’t, is there.', how: 'practical, then quiet' },
  { id: 'isa.count.60', at: 60, must: 1, text: 'Sixty. [0.8] I can’t think what’s tied at sixty.', how: 'reaching for something that is not there' },
]);

// ── arriving
Story.add({ who: 'isaude', radio: 1, once: 1, pri: 8 }, [
  { id: 'isa.stair.1', on: 'enter:stair', seq: 1, text: 'There’s your stair. She was sitting on it.', how: 'low' },
  {
    id: 'isa.stair.signals',
    on: 'enter:stair',
    seq: 2,
    wait: 1,
    text: 'You know the signals. One pull, more line. Two, talk to me. Three, haul away. [0.9] None, I cut.',
    how: 'the safety talk, given a thousand times, and meant every time',
  },
  {
    id: 'isa.stair.2',
    on: 'enter:stair',
    seq: 3,
    wait: 6,
    text: 'Line’s too light to reach bottom. There’s three weights want fetching. They’ve all got names.',
    how: 'practical, warming to it',
  },
  { id: 'isa.stair.3', on: 'enter:stair', seq: 4, text: 'A choir, a breath, or a hammer. You choose.', how: 'offering' },
  {
    id: 'isa.enter.parish.1',
    on: 'enter:parish',
    seq: 1,
    needs: '!cut',
    text: 'It’s a whole street of boats, keel up, with the washing out.',
    how: 'charmed, against her will',
  },
  {
    id: 'isa.enter.parish.2',
    on: 'enter:parish',
    seq: 2,
    needs: '!cut',
    text: 'When a boat came home without its man they turned it over and lived under it. So every roof’s somebody.',
    how: 'plain, gentle',
  },
  {
    id: 'isa.enter.kelp.1',
    on: 'enter:kelp',
    seq: 1,
    needs: '!cut',
    text: 'It’s all going up. I never knew anything in such a hurry to be elsewhere.',
    how: 'wondering',
  },
  {
    id: 'isa.enter.kelp.2',
    on: 'enter:kelp',
    seq: 2,
    needs: '!cut',
    text: 'People came in here so as not to be found. Walk quietly. Some of them still aren’t.',
    how: 'low',
  },
  { id: 'isa.enter.vents.1', on: 'enter:vents', seq: 1, needs: '!cut', text: 'That’s warm. I can feel that up the rope.', how: 'pleased, then wary' },
  {
    id: 'isa.enter.vents.2',
    on: 'enter:vents',
    seq: 2,
    needs: '!cut',
    text: 'Every bell in there is holding up a bit of sea. So don’t ring anything.',
    how: 'dry, meaning it',
  },
]);

// ── the three weights
Story.add({ who: 'isaude', radio: 1, once: 1, needs: '!cut', pri: 9 }, [
  {
    id: 'isa.lead.parish',
    on: 'pickup:lead.parish',
    text: 'That’s the Bishop. Twenty-eight pound. He’s never been lifted by fewer than two choirboys.',
    how: 'delighted',
  },
  {
    id: 'isa.lead.kelp',
    on: 'pickup:lead.kelp',
    text: 'That’s Little Enough. Nine pound, and she always goes straight down.',
    how: 'fond, respectful',
  },
  {
    id: 'isa.lead.vents',
    on: 'pickup:lead.vents',
    text: 'That’s Dumpling. Don’t drop her on your foot. Kit did. [0.6] You did.',
    how: 'laughing, then a small stumble',
  },
  { id: 'isa.leads.1', on: 'leads:1', text: 'Two to go, Kit. You’re walking heavier. I like it.', how: 'warm' },
  { id: 'isa.leads.2', on: 'leads:2', text: 'One more and we’ll touch bottom. [0.8] There’s no hurry.', how: 'glad, then not' },
  { id: 'isa.leads.3', on: 'leads:3', text: 'That’s the three. That’ll reach. [1.2] We could stop a bit first.', how: 'trying to sound practical' },
]);

// ── creatures, the first time
Story.add({ who: 'isaude', radio: 1, once: 1, needs: '!cut', pri: 7 }, [
  {
    id: 'isa.see.gleaner',
    on: 'see:gleaner',
    text: 'Net. Above you. It’s full of hands. [0.5] They’re only what it caught.',
    how: 'fast, then trying to be fair to it',
  },
  { id: 'isa.see.mourner', on: 'see:mourner', text: 'They walk on oars so as not to wet their shoes. Look up, they stab down.', how: 'quick' },
  { id: 'isa.see.widow', on: 'see:widow', text: 'That’s not one of ours. That lamp’s breathing.', how: 'sharp whisper' },
  { id: 'isa.see.hound', on: 'see:hound', text: 'Dogs. They’re rope, but they’re dogs. Don’t run, they’re fond of running.', how: 'low, quick' },
  { id: 'isa.see.fencer', on: 'see:fencer', text: 'There’s somebody there with very good manners. I can’t tell where.', how: 'listening' },
  {
    id: 'isa.see.penitent',
    on: 'see:penitent',
    text: 'It’s curled up so you can’t see its face. It’ll come out to pray. Wait for that.',
    how: 'low',
  },
  { id: 'isa.see.flenser', on: 'see:flenser', text: 'That’s a twelve-foot pole. Get inside it. He’s no use at arm’s length.', how: 'quick, dry' },
  { id: 'isa.see.hollow', on: 'see:hollow', text: 'That’s your walk. [0.7] That’s your walk, Kit, who’s that?', how: 'frightened' },
  {
    id: 'isa.kill.hollow',
    on: 'kill:hollow',
    once: 1,
    text: 'There’s a name sewn in the collar. There always is. It’s so we know what to write.',
    how: 'quiet, looking after the detail',
  },
]);
