// ───────────────────────── Isaude Marrable on the line, before the cut ─────────────────────────
// Marks inside text: [0.6] is a pause in seconds, {lead|led} is shown first and spoken second. Neither reaches the screen.
// on = the moment, where = region or room, needs = flags (see story.js), at = fathoms, once = never again in this descent.
// Everything here is something she could have said to Kit. She calls you Kit until you meet him.

// The first half-minute has to answer five questions: who is this, where am I, why can she not see me, what am I here for,
// and which way is it. The first two lines may be said in a fight. The rest wait for one to end (calm: 1).
Story.add({ who: 'isaude', radio: 1, on: 'begin', once: 1 }, [
  {
    id: 'isa.begin.1',
    seq: 1,
    text: 'There you are. [0.5] I’ve got your weight.',
    how: 'very close to the tube. She has waited a long time and will not say so',
  },
  { id: 'isa.begin.2', seq: 2, text: 'You’re on the sea bed, Kit. I’m up at the winch, holding your rope.', how: 'brisk. The start of a safety check she has done a thousand times' },
  {
    id: 'isa.begin.4',
    seq: 3,
    calm: 1,
    text: 'The bell for home has lost its two weights. Find them for me, and I can wind you in.',
    how: 'giving you the job, plainly',
  },
  { id: 'isa.begin.3', seq: 4, calm: 1, text: 'You’re light today. [0.4] Did you eat?', how: 'half to herself, then fond' },
  { id: 'isa.begin.5', seq: 5, calm: 1, text: 'Follow the lamps along the road. [0.4] Off you go, Kit.', how: 'warm, and a small push' },
  { id: 'isa.teach.sea', seq: 6, calm: 1, text: 'That’s the sea, over your head. It’s not safe, but it’s high.', how: 'dry, settling in' },
]);

// ── teaching: she says it once, the first time it would help. The prompt on the screen names the button, so she says when and why
Story.add({ who: 'isaude', radio: 1, once: 1, pri: 6 }, [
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
  { id: 'isa.teach.roll', on: 'teach:roll', text: 'When it swings at you, roll. Go under its arm, not straight back.', how: 'quick, clear' },
  { id: 'isa.teach.heavy', on: 'teach:heavy', text: 'Still standing? Bring the whole anchor down on it. That’ll knock it off balance.', how: 'dry' },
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
    text: 'You’re hurt. Take a sip of the light in your lantern. [0.3] Small sips. It’s alive.',
    how: 'scolding, frightened under it',
  },
  { id: 'isa.teach.lock', on: 'teach:lock', text: 'Pick one and keep your eyes on it. Don’t let the others get behind you.', how: 'steady' },
  {
    id: 'isa.teach.cast',
    on: 'teach:cast',
    text: 'Throw the anchor. If it bites, haul. If it’s bigger than you, it’ll haul you.',
    how: 'practical, a smile at the end',
  },
  {
    id: 'isa.teach.nacre',
    on: 'teach:nacre',
    seq: 1,
    pri: 3,
    text: 'That’s nacre. It’s what a thing puts round a hurt it can’t get out.',
    how: 'plain, gentle',
  },
  { id: 'isa.teach.nacre2', on: 'teach:nacre', seq: 2, pri: 3, text: 'Hang on to it. You can spend it at any beacon to make yourself stronger.', how: 'practical' },
]);

// ── the finer points: once each, the first time one comes up (Story.FIRSTS). The notice on the screen says how it is done. She says what it is, or
// what it is good for, and she cannot see it. In a fight they come after everything else there is to say
Story.add({ who: 'isaude', radio: 1, once: 1, needs: '!cut', pri: 5.5 }, [
  { id: 'isa.trick.rally', on: 'first:rally', text: 'Hit back as soon as you’re hurt, Kit. [0.3] You win back some of the life you’ve just lost.', how: 'quick, pleased' },
  { id: 'isa.trick.slip', on: 'first:slip', text: 'Roll at the very last moment, and the sea slows down for you. [0.3] That’s the time to strike.', how: 'quick, a little breathless' },
  { id: 'isa.trick.whirl', on: 'first:whirl', text: 'Try swinging the anchor round you before you throw it. [0.3] That’s for when they’re on every side.', how: 'practical' },
  { id: 'isa.trick.swing', on: 'first:swing', text: 'Next time you’ve got one on the chain, don’t let go. [0.3] Swing it round, and throw it at its friends.', how: 'dry, enjoying it' },
  { id: 'isa.trick.dare', on: 'first:dare', text: 'A violet lamp means a dare. [0.4] Divers light them for a bet. You can always walk past, Kit.', how: 'offhand, watching what you will do' },
  { id: 'isa.trick.load', on: 'first:load', text: 'There’s something heavy hanging up there. [0.3] Cast your anchor at it, and it’ll drop on them. Mind you’re not underneath.', how: 'low, quick' },
  { id: 'isa.trick.bell', on: 'first:bell', text: 'You’ve shut it in the bell! [0.3] Go on, Kit. Hit the bell!', how: 'delighted' },
  { id: 'isa.trick.oil', on: 'first:oil', text: 'That’s lamp oil you’ve spilt. [0.3] Raise your lantern beside it, and it’ll burn whoever’s standing there. Not you, please.', how: 'quick, then dry' },
  { id: 'isa.trick.mould', on: 'first:mould', text: 'You’ve knocked a new bell out of its clay. [0.3] Strike it while they’re close, Kit. They can’t bear the sound.', how: 'listening, then keen' },
  { id: 'isa.trick.marked', on: 'first:marked', text: 'Is there a coloured light over that one’s head? [0.4] Then it won’t fight like the rest. Your book says what each colour means.', how: 'quick, a warning' },
  { id: 'isa.trick.restless', on: 'first:restless', pri: 5, text: 'Something’s got up, in a room you’ve already walked through. [0.4] It’s a strong one. Look at your chart, Kit.', how: 'listening, uneasy' },
  { id: 'isa.trick.toll', on: 'first:toll', text: 'You’re ringing that bell on purpose? [0.4] They’ll come at you in waves. Stop while you’re ahead, Kit.', how: 'surprised, then practical' },
  { id: 'isa.trick.ownlight', on: 'first:ownlight', pri: 5, text: 'That was your own light. [0.5] You left it there when I lost you.', how: 'low, plain' },
  { id: 'isa.trick.sinker', on: 'first:sinker', pri: 4, text: 'That’s a sinker. [0.4] Tie it to your rope when you next rest, and see what it changes.', how: 'practical' },
  {
    id: 'isa.trick.fish',
    on: 'first:fish',
    needs: '!cut heard:isa.begin.5',
    pri: 2,
    text: 'Something just brushed past the rope. [0.5] Fish, swimming about in the air! Keep still, Kit, and they’ll come to your light.',
    how: 'startled, then charmed',
  },
]);

// ── low on breath
Story.add({ who: 'isaude', radio: 1, on: 'low', needs: '!cut', pri: 7 }, [
  { id: 'isa.low.1', text: 'Kit, you’re bleeding. Fall back!', how: 'dry, to hide it' },
  { id: 'isa.low.2', text: 'Roll clear, quick!', how: 'sharp' },
  { id: 'isa.low.3', text: 'Your rope’s gone slack. Kit!', how: 'fast, hands working', weight: 2 },
  { id: 'isa.low.4', text: 'Easy. Breathe out, Kit.', how: 'steady, talking somebody down off a roof' },
  { id: 'isa.low.5', text: 'Don’t you go quiet on me.', how: 'low, frightened' },
  { id: 'isa.low.6', text: 'Back up. Give yourself room.', how: 'kind, wry' },
  { id: 'isa.low.7', text: 'I’ve hauled divers up in worse shape. [0.3] Just.', how: 'dry' },
  { id: 'isa.low.8', text: 'Keep moving, Kit. That’s it.', how: 'steady, slow' },
]);

// ── drinking the light
Story.add({ who: 'isaude', radio: 1, needs: '!cut' }, [
  { id: 'isa.drink.1', on: 'drink', text: 'Sip the light. Slowly, now.', how: 'as to a child with hot milk' },
  { id: 'isa.drink.2', on: 'drink', text: 'There. I can feel the rope warming up.', how: 'relief, quiet' },
  { id: 'isa.drink.3', on: 'drink', text: 'Does that light still taste of pennies?', how: 'musing' },
  { id: 'isa.drink.4', on: 'drink', text: 'There. I’ll bet that’s put the colour back in your cheeks.', how: 'dry' },
  { id: 'isa.drink.5', on: 'drink', text: 'Easy, Kit. You’ll choke.', how: 'short, fond' },
  { id: 'isa.empty.1', on: 'empty', text: 'That was your last sip of light. Rest at a beacon to fill up again.', how: 'dry, worried', pri: 5 },
  { id: 'isa.empty.2', on: 'empty', text: 'No light left to drink. Go carefully until the next beacon.', how: 'low', pri: 5 },
]);

// ── a hard fight won
Story.add({ who: 'isaude', radio: 1, on: 'won', needs: '!cut', pri: 4 }, [
  { id: 'isa.won.1', text: 'I gripped the rope so hard I split my glove.', how: 'letting out a breath, a small laugh in it' },
  { id: 'isa.won.2', text: 'That was horrible. [0.5] Well done, Kit.', how: 'flat, then warm' },
  { id: 'isa.won.3', text: 'I was counting the blows through the rope. [0.4] I lost count.', how: 'surprised at herself' },
  { id: 'isa.won.4', text: 'I knew you’d win. [0.4] I had my eyes shut, mind.', how: 'wry' },
  { id: 'isa.won.5', text: 'Take a minute, Kit. You’ve earned it.', how: 'bossy, then giving in' },
  { id: 'isa.won.6', text: 'My tea’s stone cold. I forgot I was holding it.', how: 'dry' },
  { id: 'isa.won.7', text: 'Give me a minute. My hands won’t stop shaking.', how: 'shaky, honest' },
]);

// ── put back at the lamp
Story.add({ who: 'isaude', radio: 1, on: 'again', needs: '!cut', pri: 6 }, [
  { id: 'isa.again.1', text: 'There you are, Kit. I lost you for a minute.', how: 'lightly, and it costs her' },
  { id: 'isa.again.light', needs: '!cut left', once: 1, first: 1, text: 'There you are, Kit. [0.5] You left a light behind, where you fell. Go back for it.', how: 'lightly, and it costs her' },
  { id: 'isa.again.2', text: 'We’ll say that one didn’t count.', how: 'kind, brisk' },
  { id: 'isa.again.3', text: 'Come on, Kit… [0.7] There. I’ve got you again.', how: 'searching for you, then finding you' },
  { id: 'isa.again.4', needs: '!cut same', text: 'That’s the same spot twice, Kit. Shall we try something different?', how: 'dry' },
  { id: 'isa.again.5', text: 'I hate that moment when your rope goes slack.', how: 'low, plain' },
  { id: 'isa.again.6', text: 'I’d know that weight anywhere. Welcome back.', how: 'fond' },
  {
    id: 'isa.again.7',
    needs: '!cut deaths>3',
    once: 1,
    text: 'You’re back at the beacon. [0.6] But I never hauled you in. Who did?',
    how: 'puzzled. She has only just noticed',
  },
  {
    id: 'isa.again.8',
    needs: '!cut deaths=7',
    once: 1,
    text: 'Seven times I’ve lost you now. Of course I count, Kit.',
    how: 'wry',
    pri: 8,
  },
  {
    id: 'isa.again.9',
    needs: '!cut deaths>9',
    once: 1,
    text: 'I was about to send another diver down. [0.7] Kit? Oh, thank heavens.',
    how: 'absent-minded, then alarmed by her own words',
  },
]);

// ── two pulls on the line: talk to me (pull). Without them she talks when you stand still, or after a long quiet, and must not mention any (tug)
Story.add({ who: 'isaude', radio: 1, on: 'tug', needs: '!cut', pri: 2 }, [
  { id: 'isa.tug.1', on: 'pull', once: 1, text: 'Two pulls on the rope. That means you want to talk. [0.4] Good. I’ve got all day, Kit.', how: 'pleased' },
  { id: 'isa.tug.2', text: 'It’s raining up here. I can hear it on the winch-house roof.', how: 'content' },
  { id: 'isa.tug.3', on: 'rest', first: 1, text: 'You rest. I’ll put the kettle on.', how: 'comfortable' },
  {
    id: 'isa.tug.4',
    on: 'rest',
    first: 1,
    needs: '!cut heard:isa.tug.3',
    text: 'The cat’s asleep in my chair. We named it Kettle. [0.4] It does cause mix-ups.',
    how: 'fond, perfectly ordinary',
  },
  {
    id: 'isa.tug.5',
    on: 'rest',
    first: 1,
    needs: '!cut heard:isa.tug.4',
    text: 'There’s fur in my tea. [0.5] I must have filled the wrong Kettle.',
    how: 'perfectly ordinary. She hears nothing odd in it',
  },
  {
    id: 'isa.tug.6',
    on: 'rest',
    first: 1,
    needs: '!cut heard:isa.tug.5',
    text: 'I’ve put the kettle out and left the cat on the stove. [0.7] Other way round. I meant the other way round.',
    how: 'cheerful, then less sure',
  },
  { id: 'isa.tug.7', needs: '!cut heard:isa.tug.4', text: 'When did I last feed the cat? [0.6] I can’t remember ever feeding the cat.', how: 'plain, then lost' },
  { id: 'isa.tug.8', text: 'There’s a gull on my window sill with a face like a magistrate.', how: 'amused' },
  { id: 'isa.tug.9', text: 'There’s a hundred fathoms of rope on this drum. I tied on every mark myself.', how: 'proud, quiet' },
  { id: 'isa.tug.10', once: 1, text: 'There’s a knife hanging by the winch. I tell people it’s for the bread.', how: 'light, then not' },
  {
    id: 'isa.tug.11',
    once: 1,
    needs: '!cut heard:isa.tug.10',
    text: 'That knife’s for the rope. If the wrong weight comes up on it, I have to cut. [0.5] I never have.',
    how: 'proud of it',
  },
  { id: 'isa.tug.13', text: 'I can’t seem to leave this winch. [0.5] When did I last stand up?', how: 'as if it had just occurred to her' },
  { id: 'isa.tug.14', text: 'Our clerk’s in the corner, writing it all down. I’d know that cough anywhere.', how: 'confiding' },
  { id: 'isa.tug.15', text: 'I’m knitting you a hat, but I’ve run out of wool. [0.4] Could you manage with one ear?', how: 'rueful' },
  { id: 'isa.tug.16', text: 'You used to whistle on the way down. [0.5] Or was that somebody else?', how: 'fond, then losing hold of it' },
  { id: 'isa.tug.17', text: 'A stove, a chair and a window. That’s the whole winch-house, Kit.', how: 'content, small' },
  { id: 'isa.tug.18', text: 'My mother used to say, “Never hold the rope for someone you’d miss.”', how: 'plain. She is not asking for anything' },
  { id: 'isa.tug.19', text: 'Your coat’s rattling about down there. [0.5] Anyone would think it was empty.', how: 'teasing' },
  { id: 'isa.tug.20', text: 'I can feel every step you take through this rope. [0.5] Funny. I can’t feel you breathe.', how: 'content, then puzzled' },
]);
// a pull when she has told all her news
Story.add({ who: 'isaude', radio: 1, on: 'pull:again', needs: '!cut', pri: 4, rest: 60 }, [
  { id: 'isa.pull.1', text: 'I felt that. I’m still here, Kit.', how: 'warm, at once' },
  { id: 'isa.pull.2', text: 'That’s all my news, I’m afraid. [0.4] Go on. I’m listening.', how: 'rueful, then kind' },
  { id: 'isa.pull.3', text: 'Yes, Kit? [0.5] No? Well, it’s nice to be asked.', how: 'bright, waiting, then amused' },
  { id: 'isa.pull.4', text: 'Two pulls. That still means you’re all right. [0.3] Good.', how: 'relieved, hiding it' },
]);

// ── the hum. Always the same tune, always broken off at the same note (Toll has the tune)
Story.add({ who: 'isaude', radio: 1, on: 'hum', needs: '!cut', pri: 1 }, [
  {
    id: 'isa.hum.1',
    hum: 1,
    text: '(Hums a few bars.) [0.6] I always forget how that tune ends.',
    how: 'hums the tune, stops where it stops, says this lightly',
  },
  { id: 'isa.hum.2', hum: 1, needs: '!cut heard:isa.hum.1', text: '(Hums, then stops.) [0.6] Lost it at the very same note.', how: 'hums, stops at the same note' },
  { id: 'isa.hum.3', hum: 1, needs: '!cut heard:isa.hum.2', text: '(The tune breaks off at the same note.)', how: 'hums, stops at the same note, says nothing' },
]);

// ── headings: the silt offers, you walk
Story.add({ who: 'isaude', radio: 1, on: 'fork', needs: '!cut', pri: 3 }, [
  {
    id: 'isa.fork.1',
    once: 1,
    first: 1,
    text: 'The ground isn’t settled past here. Choose a way, and your lantern will make it solid.',
    how: 'plain, a little uneasy',
  },
  { id: 'isa.fork.2', text: 'Take your time. None of it’s real until you choose.', how: 'dry' },
  { id: 'isa.fork.3', text: 'You pick the road. If it’s a good one, I’ll take the credit.', how: 'warm' },
  { id: 'isa.fork.4', text: 'I can feel every one of those roads pulling. [0.4] How? I’ve only got the one rope.', how: 'listening hard' },
  { id: 'isa.fork.5', text: 'Choose carefully. Once you’ve lit one road, the silt takes the others.', how: 'uneasy, then too brisk' },
  { id: 'isa.fork.6', text: 'I’d make a poor guide, Kit. I want to try every road.', how: 'wry' },
]);
Story.add({ who: 'isaude', radio: 1, on: 'chose', needs: '!cut', pri: 2 }, [
  {
    id: 'isa.chose.1',
    once: 1,
    first: 1,
    text: 'Feel that? [0.4] The silt’s settled. Your road will stay put now.',
    how: 'quiet, not sure she should mind',
  },
  { id: 'isa.chose.2', text: 'That’s your road fixed. The silt’s swallowed the others.', how: 'brisk, for both of you' },
  { id: 'isa.chose.3', text: 'I was sure you’d go the other way. [0.5] You always used to.', how: 'sure, then not' },
  { id: 'isa.chose.4', text: 'It’s gone quiet since you picked that road.', how: 'low' },
]);

// ── ground made certain, and ground come back to
Story.add({ who: 'isaude', radio: 1, needs: '!cut', pri: 1 }, [
  { id: 'isa.lit.1', on: 'lit', text: 'There’s solid ground under your boots now.', how: 'satisfied' },
  { id: 'isa.lit.2', on: 'lit', text: 'I felt that ground go hard. [0.5] How did I feel that from up here?', how: 'a small caught breath, then puzzled' },
  { id: 'isa.lit.3', on: 'lit', text: 'What’s come up out of the silt this time? Something nice, I hope.', how: 'curious, close' },
  { id: 'isa.lit.4', on: 'lit', text: 'First pair of boots on this road, Kit. Wipe your feet.', how: 'dry, a little awed' },
  { id: 'isa.back.1', on: 'back', text: 'I know this bend in the rope. We’ve been here before.', how: 'surprised by the pleasure of it' },
  { id: 'isa.back.2', on: 'back', text: 'Everything’s stayed where you left it. Even the loose stones.', how: 'warm' },
  { id: 'isa.back.3', on: 'back', text: 'Somebody’s been through here in heavy boots. [0.5] Oh. That was you.', how: 'fond' },
]);

// ── lamps lit. She feels it, and covers
Story.add({ who: 'isaude', radio: 1, on: 'kindle', needs: '!cut', pri: 6 }, [
  {
    id: 'isa.kindle.1',
    now: 1,
    once: 1,
    first: 1,
    needs: '!cut heard:isa.begin.4', // not across the first half-minute: what you are here for comes first
    text: 'Ow! [0.4] I felt that beacon catch all the way up here.',
    how: 'a small sharp breath, as if she had touched a hot plate. Then quick',
  },
  { id: 'isa.kindle.2', text: 'Ah! [0.3] Just a spark from the stove. Go on, Kit.', how: 'quick to blame the stove' },
  { id: 'isa.kindle.3', text: 'Good. I can find you by that beacon now.', how: 'warm' },
  { id: 'isa.kindle.4', text: 'Every time you light a beacon, I feel it in my fingertips.', how: 'a surprised confession' },
  { id: 'isa.rest.1', on: 'rest', pri: 2, text: 'Take your time, Kit. I’ve got my feet up.', how: 'easy' },
  { id: 'isa.rest.2', on: 'rest', pri: 2, text: 'Sit by the beacon a while. I’ll mind the line.', how: 'easy' },
  { id: 'isa.rest.3', on: 'rest', pri: 2, text: 'Shake the sand out of your boots while you’re there.', how: 'practical' },
]);

// ── the count. Every ten fathoms a scrap of her life is tied into the rope, so that she can tell the depth in the dark. She says what each
// mark is, because at the Bight you find them again, one by one (text_bight.js)
Story.add({ who: 'isaude', radio: 1, on: 'count', needs: '!cut', once: 1, pri: 3 }, [
  { id: 'isa.count.2', at: 2, text: 'Two fathoms down.', how: 'working voice' },
  { id: 'isa.count.4', at: 4, text: 'Four fathoms. Steady as you go, Kit.', how: 'working voice, warm' },
  { id: 'isa.count.8', at: 8, text: 'Eight fathoms. Swallow if your ears hurt.', how: 'practical' },
  { id: 'isa.count.10', at: 10, must: 1, text: 'Ten fathoms. I tie a mark on the rope every ten, to count by. This one’s leather.', how: 'working voice, taking care to explain the marks' },
  { id: 'isa.count.14', at: 14, text: 'Fourteen fathoms. Some of my divers never got this far.', how: 'plain' },
  {
    id: 'isa.count.17',
    at: 17,
    must: 1,
    text: 'Seventeen fathoms. What do you think about down there? [0.6] I think about soup.',
    how: 'companionable',
  },
  { id: 'isa.count.20', at: 20, must: 1, text: 'Twenty fathoms. That mark’s red flannel, cut from my best petticoat.', how: 'fond' },
  { id: 'isa.count.27', at: 27, text: 'Twenty-seven fathoms. Before the sea went up, daylight stopped here.', how: 'low' },
  { id: 'isa.count.30', at: 30, must: 1, text: 'Thirty fathoms. The mark’s a brass button. I know it by touch.', how: 'fond' },
  { id: 'isa.count.34', at: 34, text: 'Thirty-four fathoms. Still with me, Kit? [0.5] Ah, there’s your weight.', how: 'asking, then answering herself' },
  {
    id: 'isa.count.37',
    at: 37,
    must: 1,
    text: 'Thirty-seven fathoms. Twenty-two years at this winch, and I’ve never had to cut a rope.',
    how: 'proud. It comes out of nowhere',
  },
  { id: 'isa.count.40', at: 40, must: 1, text: 'Forty fathoms. That mark’s a strip of my yellow curtain.', how: 'fond, wry' },
  { id: 'isa.count.44', at: 44, text: 'Forty-four fathoms. I’d sooner have you up here, Kit.', how: 'low' },
  { id: 'isa.count.47', at: 47, text: 'Forty-seven fathoms. Hear that? It’s the rope singing.', how: 'listening' },
  { id: 'isa.count.50', at: 50, must: 1, text: 'Fifty fathoms. I tied a teaspoon on for this one. We’ve been one short ever since.', how: 'dry, fond' },
  { id: 'isa.count.55', at: 55, text: 'Fifty-five fathoms. Is there anything to hold on to down there, Kit?', how: 'practical, then quiet' },
  { id: 'isa.count.60', at: 60, must: 1, text: 'Sixty fathoms. [0.7] What did I tie on for sixty? I can’t remember.', how: 'reaching for something that is not there' },
]);

// ── arriving
Story.add({ who: 'isaude', radio: 1, once: 1, pri: 8 }, [
  { id: 'isa.stair.1', on: 'enter:stair', seq: 1, text: 'This is the Sounding Stair, Kit. The bell for home hangs in the arch on your right.', how: 'low' },
  {
    id: 'isa.stair.2',
    on: 'enter:stair',
    seq: 2,
    text: 'It won’t ring without its two weights, and I can’t wind you in until it does.',
    how: 'practical, warming to it',
  },
  { id: 'isa.stair.3', on: 'enter:stair', seq: 3, text: 'One weight’s in the Drowned Parish, through the left arch. The other’s straight ahead, in the Long Kelp.', how: 'offering' },
  {
    id: 'isa.stair.signals',
    on: 'enter:stair',
    needs: '!heard:shoal.rule',
    seq: 4,
    wait: 1,
    text: 'You know the signals. One pull, more line. Two, talk to me. Three, haul away. [0.9] None, I cut.',
    how: 'the safety talk, given a thousand times, and meant every time',
  },
  {
    id: 'isa.enter.parish.1',
    on: 'enter:parish',
    seq: 1,
    needs: '!cut',
    text: 'This is the Drowned Parish, Kit. Look up. The roofs are all boats.',
    how: 'charmed, against her will',
  },
  {
    id: 'isa.enter.parish.2',
    on: 'enter:parish',
    seq: 2,
    needs: '!cut',
    text: 'When a boat came home empty, the family turned it over and lived under it.',
    how: 'plain, gentle',
  },
  { id: 'isa.enter.parish.3', on: 'enter:parish', seq: 3, needs: '!cut !lead.parish', text: 'Our big weight’s at the far end, with their wooden saint. Follow the lamps.', how: 'practical' },
  {
    id: 'isa.enter.kelp.1',
    on: 'enter:kelp',
    seq: 1,
    needs: '!cut',
    text: 'This is the Long Kelp. It grows all the way up to the sea, and it’s tugging at my rope.',
    how: 'wondering',
  },
  {
    id: 'isa.enter.kelp.2',
    on: 'enter:kelp',
    seq: 2,
    needs: '!cut',
    text: 'Our small weight’s at the far end, with the two sisters who keep the light.',
    how: 'low',
  },
  { id: 'isa.enter.vents.1', on: 'enter:vents', seq: 1, needs: '!cut', text: 'The rope’s hot in my hands. You’ve reached the Foundry.', how: 'pleased, then wary' },
  {
    id: 'isa.enter.vents.2',
    on: 'enter:vents',
    seq: 2,
    needs: '!cut',
    text: 'They cast bells there. Each one holds up a patch of the sea, so mind what you break.',
    how: 'dry, meaning it',
  },
  { id: 'isa.enter.vents.3', on: 'enter:vents', seq: 3, needs: '!cut !lead.vents', text: 'There’s a third weight in there. The bell for home can do without it, so please yourself.', how: 'light, watching what you will do' },
]);

// ── The home bell takes the Parish and Kelp weights. The Foundry belongs to the deeper route. All three have pet names at the winch-house:
// say what the thing is before what it is called
Story.add({ who: 'isaude', radio: 1, once: 1, needs: '!cut', pri: 9 }, [
  {
    id: 'isa.lead.parish',
    on: 'pickup:lead.parish',
    text: 'That’s our big weight! Twenty-eight pounds of lead. We call him the Bishop.',
    how: 'delighted',
  },
  {
    id: 'isa.lead.kelp',
    on: 'pickup:lead.kelp',
    text: 'That’s the small weight. Nine pounds, and it sinks like a stone. We call it Little Enough.',
    how: 'fond, respectful',
  },
  {
    id: 'isa.lead.vents',
    on: 'pickup:lead.vents',
    text: 'That’s the third weight. We call her Dumpling. Kit dropped her on his foot once. [0.5] You did, I mean.',
    how: 'laughing, then a small stumble',
  },
  { id: 'isa.leads.1', on: 'leads:1', text: 'That’s one weight, Kit. Go back to the Stair and fetch the other.', how: 'warm' },
  { id: 'isa.leads.2', on: 'leads:2', text: 'That’s both weights! Take them to the bell at the Stair, and I can bring you home.', how: 'glad, then not' },
  { id: 'isa.leads.3', on: 'leads:3', text: 'That’s all three weights. With those tied on, your rope will reach the bottom.', how: 'trying to sound practical' },
]);

// ── creatures, the first time: what it is, then the one thing worth knowing about it
Story.add({ who: 'isaude', radio: 1, once: 1, needs: '!cut', pri: 7 }, [
  {
    id: 'isa.see.gleaner',
    on: 'see:gleaner',
    text: 'That net’s alive, Kit, and it’s all hands. Don’t stand still underneath it.',
    how: 'urgent, then startled',
  },
  { id: 'isa.see.mourner', on: 'see:mourner', text: 'That’s a Mourner, up on stilts. Cast your anchor at its legs and bring it down to your size.', how: 'quick' },
  { id: 'isa.see.widow', on: 'see:widow', text: 'There’s something behind that lamp. Look away from it, Kit, or it’ll draw you in.', how: 'sharp whisper' },
  { id: 'isa.see.hound', on: 'see:hound', text: 'Hounds, made of old mooring rope. If one gets its teeth in you, roll.', how: 'low, quick' },
  { id: 'isa.see.fencer', on: 'see:fencer', text: 'He’s nearly invisible. Watch for a flash of colour just before he strikes.', how: 'listening' },
  {
    id: 'isa.see.penitent',
    on: 'see:penitent',
    text: 'That shell’s too hard to cut. Wait till it stops rolling and kneels to pray, then hit it.',
    how: 'low',
  },
  { id: 'isa.see.flenser', on: 'see:flenser', text: 'That’s a long blade on a long pole. Get in close, where he can’t swing it.', how: 'quick, dry' },
  { id: 'isa.see.hollow', on: 'see:hollow', text: 'Kit? [0.4] There’s another diver down there. They walk just like you.', how: 'frightened' },
  {
    id: 'isa.kill.hollow',
    on: 'kill:hollow',
    once: 1,
    text: 'That was one of our divers. We sew a name in every collar, so we know who to write to.',
    how: 'quiet, looking after the detail',
  },
]);
