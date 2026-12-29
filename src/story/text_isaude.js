// ───────────────────────── Isaude Marrable on the rope, before the cut ─────────────────────────
// Marks inside text: [0.6] is a pause in seconds, {lead|led} is shown first and spoken second. Neither reaches the screen.
// on = the moment, where = region or room, needs = flags (see story.js), at = fathoms, once = never again in this descent.
// talk = a subject: its lines are told together, in the order written, and the subjects follow one another in the order of this file.
//
// Write for somebody who hears each line once, with nothing on the screen to explain it. Say what you are talking about, then why it matters or
// what to do. Each line follows from the one before. She can't see: she hears you, she feels you move through the rope, and she knows the places
// from the divers who went there before you. When she notices something odd about herself she says what it is, why it's odd, and how she explains
// it to herself. She calls you Kit until you meet him.

// The first half-minute has to answer five questions: who is this, where am I, what am I here for, why does she talk to me, and which way is it.
// The first two lines may be said in a fight. The rest wait for one to end (calm: 1).
Story.add({ who: 'isaude', radio: 1, on: 'begin', once: 1 }, [
  {
    id: 'isa.begin.1',
    seq: 1,
    text: 'Kit? [0.5] Is that you? It’s Isaude, up at the winch. I thought I’d lost you.',
    how: 'hardly daring to believe it, then very glad',
  },
  {
    id: 'isa.begin.2',
    seq: 2,
    text: 'You’re down on the sea floor, and I’ve still got hold of your rope. I’m going to bring you home.',
    how: 'steadying you, and herself. A promise',
  },
  {
    id: 'isa.begin.3',
    seq: 3,
    calm: 1,
    text: 'I can only pull you up from one place: the big bell at the end of this road. When you ring it, I’ll know you’re there.',
    how: 'clear and practical. This is the plan',
  },
  {
    id: 'isa.begin.4',
    seq: 4,
    calm: 1,
    text: 'But the bell can’t ring, because its two weights are missing. We have to find them and put them back.',
    how: 'the difficulty, plainly',
  },
  {
    id: 'isa.begin.6',
    seq: 5,
    calm: 1,
    text: 'I can’t see you from up here. I can only hear you, so I’ll talk you through it.',
    how: 'you are not on your own',
  },
  { id: 'isa.begin.5', seq: 6, calm: 1, text: 'Follow the lamps along the road, Kit. They lead to the bell.', how: 'warm, and a small push' },
  {
    id: 'isa.teach.sea',
    seq: 7,
    calm: 1,
    text: 'And don’t worry about the sea over your head. It’s been up there for nineteen years, and it hasn’t fallen yet.',
    how: 'dry, settling in',
  },
]);

// Whoever begins straight in open country hears these instead, before what she has to say about the place
Story.add({ who: 'isaude', radio: 1, on: 'begin:land', once: 1 }, [
  {
    id: 'isa.land.1',
    seq: 1,
    text: 'Kit? [0.5] Is that you? It’s Isaude, up at the winch. The current’s carried you a long way out.',
    how: 'hardly daring to believe it, then very glad',
  },
  {
    id: 'isa.land.2',
    seq: 2,
    calm: 1,
    text: 'I’ve still got hold of your rope, but I can only pull you up from one place: the big bell at the Sounding Stair.',
    how: 'clear and practical. This is the plan',
  },
  {
    id: 'isa.land.3',
    seq: 3,
    calm: 1,
    text: 'It can’t ring, because its two weights are missing. One’s in the Drowned Parish, and the other’s in the Long Kelp. We have to put them back.',
    how: 'the difficulty, plainly',
  },
]);

// ── teaching: she says it once, the first time it would help. The prompt on the screen names the button, so she says when to do it and why
Story.add({ who: 'isaude', radio: 1, once: 1, pri: 6 }, [
  {
    id: 'isa.teach.lamp',
    on: 'teach:lamp',
    pri: 5,
    text: 'There’s an old beacon beside you. Light it, would you? If anything happens to you, that’s where you’ll wake up.',
    how: 'asking a favour that is really for you',
  },
  {
    id: 'isa.teach.atk',
    on: 'teach:atk',
    text: 'Hit it with your anchor! You can strike three times in a row. Then step back and get your breath.',
    how: 'quick, practical',
  },
  { id: 'isa.teach.roll', on: 'teach:roll', text: 'When it swings at you, roll towards it, not away. You’ll go under its arm and come up behind it.', how: 'quick, clear' },
  { id: 'isa.teach.heavy', on: 'teach:heavy', text: 'If it won’t go down, lift the anchor right up and bring it down hard. That’ll knock it off balance.', how: 'quick, firm' },
  { id: 'isa.teach.flare', on: 'teach:flare', text: 'They hate the light. Raise your lantern just as a blow lands, and you’ll knock the blow aside.', how: 'urgent, clear' },
  { id: 'isa.teach.ripo', on: 'teach:ripo', text: 'It’s off balance! Hit it now!', how: 'fast' },
  {
    id: 'isa.teach.heal',
    on: 'teach:heal',
    text: 'You’re hurt, Kit. Drink some of the light from your lantern. It sounds strange, I know, but it’ll heal you.',
    how: 'worried, and keeping it out of her voice',
  },
  {
    id: 'isa.teach.cover',
    on: 'teach:cover',
    text: 'I can hear one of them up ahead, and it hasn’t noticed you yet. Cover your lantern and walk slowly, and you can surprise it.',
    how: 'low, quick',
  },
  {
    id: 'isa.teach.wild',
    on: 'teach:wild',
    text: 'I can hear something small near your feet. I think it’s afraid of your light. Cover your lantern and stand still for a moment.',
    how: 'soft, curious',
  },
  { id: 'isa.teach.lock', on: 'teach:lock', text: 'Keep your eyes on one of them, and don’t let the others get behind you.', how: 'steady' },
  {
    id: 'isa.teach.cast',
    on: 'teach:cast',
    text: 'Your anchor’s on a chain, so you can throw it. It’ll drag the small ones to you, and it’ll drag you to the big ones.',
    how: 'practical, a smile at the end',
  },
  {
    id: 'isa.teach.nacre',
    on: 'teach:nacre',
    seq: 1,
    pri: 3,
    text: 'Did it leave something shiny behind? That’s nacre, the stuff that pearls are made of. Keep all you can find.',
    how: 'interested, practical',
  },
  { id: 'isa.teach.nacre2', on: 'teach:nacre', seq: 2, pri: 3, text: 'You can use it at any beacon to make yourself stronger.', how: 'practical' },
]);

// ── the finer points: once each, the first time one comes up (Story.FIRSTS). The notice on the screen says how it is done. She says what it is, or
// what it is good for. In a fight they come after everything else there is to say
Story.add({ who: 'isaude', radio: 1, once: 1, needs: '!cut', pri: 5.5 }, [
  { id: 'isa.trick.rally', on: 'first:rally', text: 'If something hurts you, hit it straight back. You’ll win back some of the life you’ve just lost.', how: 'quick, pleased' },
  { id: 'isa.trick.slip', on: 'first:slip', text: 'That was close! If you roll at the very last moment, everything seems to slow down. That’s the time to hit back.', how: 'a little breathless' },
  { id: 'isa.trick.whirl', on: 'first:whirl', text: 'When they’re all around you, swing the anchor round your head before you throw it. It’ll hit every one of them.', how: 'practical' },
  { id: 'isa.trick.swing', on: 'first:swing', text: 'Next time you hook one on your chain, don’t let go of it. Swing it round, and throw it at the others.', how: 'dry, enjoying it' },
  {
    id: 'isa.trick.dare',
    on: 'first:dare',
    text: 'Is that lamp violet? Then it’s a dare. If you light it, you have to win this fight by its rules. You’ll be paid if you do.',
    how: 'half amused, half wary',
  },
  { id: 'isa.trick.ambush', on: 'first:ambush', text: 'It never heard you coming, Kit! Hit it again, before it gets its balance back.', how: 'quick, delighted' },
  { id: 'isa.trick.lost', on: 'first:lost', text: 'I think it’s lost you, Kit. I can hear it walking about and looking for you. Move away slowly, and keep your lantern covered.', how: 'a whisper' },
  { id: 'isa.trick.wild', on: 'first:wild', text: 'What was that? It rang like a wet glass, and then it went into your lantern. I can feel that you’re walking more easily already.', how: 'amazed, then pleased' },
  { id: 'isa.trick.fright', on: 'first:fright', text: 'Something close to you rang like a whole row of glasses. If I can hear it from up here, they can hear it too. Be careful.', how: 'startled, then low' },
  { id: 'isa.trick.load', on: 'first:load', text: 'I can hear something heavy creaking over your head. Throw your anchor at it, and it’ll fall on them. Don’t stand under it!', how: 'low, quick' },
  { id: 'isa.trick.bell', on: 'first:bell', text: 'You’ve trapped it inside the bell! Hit the bell, Kit. It’ll feel every blow.', how: 'delighted' },
  {
    id: 'isa.trick.oil',
    on: 'first:oil',
    text: 'That sounded like lamp oil running out. Raise your lantern beside it, and it’ll burn whoever’s standing in it. Keep your own feet out!',
    how: 'quick, then dry',
  },
  { id: 'isa.trick.hurl', on: 'first:hurl', text: 'Don’t just break those things, Kit! Catch one on your anchor, swing it round you, and throw it at somebody.', how: 'dry, enjoying it' },
  { id: 'isa.trick.oiled', on: 'first:oiled', text: 'I can hear oil dripping off one of them. Hold your lantern close to it, Kit, and it’ll catch fire!', how: 'listening, then keen' },
  { id: 'isa.trick.thrown', on: 'first:thrown', text: 'Are they throwing things at you now? Hit whatever it is while it’s still in the air, and it’ll never reach you.', how: 'startled, then practical' },
  { id: 'isa.trick.oiledHim', on: 'first:oiledHim', text: 'I can hear oil dripping off you, Kit! Keep your lantern down until it’s gone. Roll on the ground, or get into the sea.', how: 'quick, a warning' },
  { id: 'isa.trick.mould', on: 'first:mould', text: 'You’ve knocked the clay off a new bell! Strike it when they’re close to you, Kit. The sound will push them all back.', how: 'listening, then keen' },
  { id: 'isa.trick.marked', on: 'first:marked', text: 'Is there a coloured light over that one’s head? Then it won’t fight like the rest. Your book says what each colour means.', how: 'quick, a warning' },
  {
    id: 'isa.trick.restless',
    on: 'first:restless',
    pri: 5,
    text: 'Something strong has woken up behind you, in a place you’ve already been. It’s marked on your chart, if you want to fight it.',
    how: 'listening, uneasy',
  },
  { id: 'isa.trick.toll', on: 'first:toll', text: 'Everything nearby has heard that bell, Kit! They’ll come at you in waves. You can stop after any wave, if you’ve had enough.', how: 'surprised, then practical' },
  { id: 'isa.trick.ownlight', on: 'first:ownlight', pri: 5, text: 'That was your own light. You left it there when you fell.', how: 'low, plain' },
  {
    id: 'isa.trick.sinker',
    on: 'first:sinker',
    pri: 4,
    text: 'That’s a sinker, a little weight for your rope. Tie it on next time you rest at a beacon. Each one changes something about you.',
    how: 'practical',
  },
  {
    id: 'isa.trick.fish',
    on: 'first:fish',
    needs: '!cut heard:isa.begin.5',
    pri: 2,
    text: 'Something’s brushing against the rope. [0.4] It’s fish! They can swim in the air. Keep still, and they’ll come to your light.',
    how: 'startled, then charmed',
  },
]);

// ── badly hurt
Story.add({ who: 'isaude', radio: 1, on: 'low', needs: '!cut', pri: 7 }, [
  { id: 'isa.low.1', text: 'You’re badly hurt, Kit! Get away from it!', how: 'sharp' },
  { id: 'isa.low.2', text: 'Roll away, quick!', how: 'sharp' },
  { id: 'isa.low.3', text: 'I can hardly feel you on the rope, Kit! Get clear of it!', how: 'fast, frightened', weight: 2 },
  { id: 'isa.low.4', text: 'Get back, Kit! Get your breath!', how: 'steady, talking somebody down off a roof' },
  { id: 'isa.low.5', text: 'Kit? [0.3] Don’t you go quiet on me.', how: 'low, frightened' },
  { id: 'isa.low.6', text: 'Back up, Kit. Give yourself some room.', how: 'kind, urgent' },
  { id: 'isa.low.7', text: 'I’ve pulled divers up in a worse state than this. Keep going!', how: 'fierce, to encourage you' },
  { id: 'isa.low.8', text: 'Keep moving! Don’t let it hit you again!', how: 'quick' },
]);

// ── drinking the light
Story.add({ who: 'isaude', radio: 1, needs: '!cut' }, [
  { id: 'isa.drink.1', on: 'drink', text: 'That’s it. Drink the light slowly.', how: 'as to a child with hot milk' },
  { id: 'isa.drink.2', on: 'drink', text: 'That’s better. I can feel you pulling on the rope again.', how: 'relief, quiet' },
  { id: 'isa.drink.3', on: 'drink', text: 'What does that light taste of? You told me once that it was like sucking a penny.', how: 'musing' },
  { id: 'isa.drink.4', on: 'drink', text: 'There. I expect that’s put some colour back in your cheeks.', how: 'dry, relieved' },
  { id: 'isa.drink.5', on: 'drink', text: 'Not so fast, Kit. You’ll choke.', how: 'short, fond' },
  { id: 'isa.empty.1', on: 'empty', text: 'That was the last of the light in your lantern. You can fill it up again at a beacon.', how: 'worried, practical', pri: 5 },
  { id: 'isa.empty.2', on: 'empty', text: 'You’ve got no light left to drink, so be careful until you reach a beacon.', how: 'low', pri: 5 },
]);

// ── a hard fight won
Story.add({ who: 'isaude', radio: 1, on: 'won', needs: '!cut', pri: 4 }, [
  { id: 'isa.won.1', text: 'I was holding the rope so tightly that I’ve split my glove. [0.3] Are you all right?', how: 'letting out a breath, a small laugh in it' },
  { id: 'isa.won.2', text: 'That was horrible. [0.5] Well done, Kit.', how: 'flat, then warm' },
  { id: 'isa.won.3', text: 'I could feel every blow through the rope. [0.4] I’m so glad that’s over.', how: 'shaky' },
  { id: 'isa.won.4', text: 'I knew you’d win. [0.5] All right, I didn’t. But you did!', how: 'wry, then proud' },
  { id: 'isa.won.5', text: 'Take a minute, Kit. You’ve earned it.', how: 'kind' },
  { id: 'isa.won.6', text: 'That fight went on so long that my tea’s gone cold.', how: 'dry, to cover how frightened she was' },
  { id: 'isa.won.7', text: 'Give me a minute. My hands won’t stop shaking.', how: 'shaky, honest' },
]);

// ── woken at the beacon again
Story.add({ who: 'isaude', radio: 1, on: 'again', needs: '!cut', pri: 6 }, [
  { id: 'isa.again.1', text: 'There you are, Kit. I lost you for a minute.', how: 'lightly, and it costs her' },
  {
    id: 'isa.again.light',
    needs: '!cut left',
    once: 1,
    first: 1,
    text: 'There you are, Kit. [0.4] You left some of your light behind, where you fell. Go back for it, and it’ll help you.',
    how: 'lightly, and it costs her',
  },
  { id: 'isa.again.2', text: 'You’re back at the beacon. We’ll say that one didn’t count.', how: 'kind, brisk' },
  { id: 'isa.again.3', text: 'Come on, Kit… [0.7] There. I’ve got you again.', how: 'searching for you, then finding you' },
  { id: 'isa.again.4', needs: '!cut same', text: 'That’s twice in the same place, Kit. Shall we try it a different way?', how: 'dry' },
  { id: 'isa.again.5', text: 'Your rope went slack, and I thought that was the end of you. Please don’t do that again.', how: 'low, plain' },
  { id: 'isa.again.6', text: 'There’s your weight on the rope again. Welcome back, Kit.', how: 'fond' },
  {
    id: 'isa.again.7',
    needs: '!cut deaths>3',
    once: 1,
    text: 'You’re back at the beacon, but I didn’t pull you there. [0.6] So who did?',
    how: 'puzzled. She has only just noticed',
  },
  {
    id: 'isa.again.8',
    needs: '!cut deaths=7',
    once: 1,
    text: 'That’s seven times I’ve lost you now. [0.4] Yes, I’m counting.',
    how: 'wry',
    pri: 8,
  },
  {
    id: 'isa.again.9',
    needs: '!cut deaths>9',
    once: 1,
    text: 'I was about to send another diver down to look for you. [0.6] Thank heavens you’re all right.',
    how: 'brisk, then the fright comes out',
  },
]);

// ── two pulls on the rope: talk to me (pull). Without them she talks when you stand still, or after a long quiet, and must not mention any (tug)
Story.add({ who: 'isaude', radio: 1, on: 'pull', once: 1, needs: '!cut', pri: 2 }, [
  { id: 'isa.tug.1', text: 'I felt two pulls on the rope. That’s our signal for “talk to me”, so I will. [0.4] I’m glad of the company.', how: 'pleased' },
]);

// What she tells you when it is quiet, one subject at a time. A subject with something new in it goes in front. After those, first who and where
// she is, then what happened to the sea, why there are divers, and what became of them. back: 2 = what she says when she was interrupted before the
// second line and goes on with it later. It has to lead into that line for somebody who has forgotten the one before. A subject without it is begun again
Story.add({ who: 'isaude', radio: 1, on: 'tug', once: 1, needs: '!cut rang', pri: 2, talk: 'rang' }, [
  { id: 'isa.talk.rang.1', text: 'I keep thinking about those two pulls. I’ve tried to bring you up, Kit, but the winch won’t turn. Somebody’s holding your rope.', how: 'low. She has been trying for a long time' },
  { id: 'isa.talk.rang.2', text: 'There’s a rule. If anything else gets hold of a diver’s rope, I have to cut it. [0.6] I’m not going to, Kit. I’m not letting go of you.', how: 'she has had the knife in her hand, and put it down' },
  { id: 'isa.talk.rang.3', text: 'And two pulls means “talk to me”. [0.5] So whoever it is, they don’t want to hurt you. They want to talk.', how: 'working it out, and half believing it' },
  { id: 'isa.talk.rang.b2', back: 2, text: 'About your rope, Kit. Somebody else has got hold of it, and they won’t let go.', how: 'low, picking it up again' },
  { id: 'isa.talk.rang.b3', back: 3, text: 'I can’t stop thinking about whoever’s holding your rope. They pulled on it twice.', how: 'low, picking it up again' },
]);
Story.add({ who: 'isaude', radio: 1, on: 'tug', once: 1, needs: '!cut !rang weights>1', pri: 2, talk: 'both' }, [
  { id: 'isa.talk.both.1', text: 'You’ve got both weights now. All you have to do is go back to the big bell and ring it.', how: 'she can hardly sit still' },
  { id: 'isa.talk.both.2', text: 'I’ve got both hands on the winch already. [0.4] I can’t wait to see your face.', how: 'glad, and shy about it' },
]);
Story.add({ who: 'isaude', radio: 1, on: 'tug', once: 1, needs: '!cut weights=1', pri: 2, talk: 'supper' }, [
  { id: 'isa.talk.supper.1', text: 'We only need one more weight, and then you’re coming home. I’ve been planning your supper.', how: 'happy, busy' },
  {
    id: 'isa.talk.supper.2',
    text: 'I thought I’d make soup, because you like soup. [0.6] You do like soup, don’t you? I ought to know that.',
    how: 'certain, then not certain at all',
  },
  { id: 'isa.talk.supper.b2', back: 2, text: 'Now, about your supper. I hadn’t finished planning it.', how: 'happy, picking it up again' },
]);
Story.add({ who: 'isaude', radio: 1, on: 'tug', once: 1, needs: '!cut fell.hermit', pri: 2, talk: 'bells' }, [
  { id: 'isa.talk.bells.1', text: 'I’ve been thinking about the hermit’s bell. When it stopped ringing, the sea came down a little. I felt it.', how: 'working it out' },
  {
    id: 'isa.talk.bells.2',
    text: 'There are bells like that all over the sea floor. A woman called Tamsin makes them. [0.4] I think they’re what’s holding the sea up.',
    how: 'uneasy',
  },
  { id: 'isa.talk.bells.b2', back: 2, text: 'I was telling you about the hermit’s bell, and how the sea came down when it stopped.', how: 'picking it up again' },
]);
Story.add({ who: 'isaude', radio: 1, on: 'tug', once: 1, needs: '!cut fell.abbess heard:isa.talk.house.3', pri: 2, talk: 'ondrel' }, [
  { id: 'isa.talk.ondrel.1', text: 'I keep thinking about Ondrel. I was very frightened once, and she sat with me and sang, three nights in a row.', how: 'warm. It is a good memory' },
  { id: 'isa.talk.ondrel.2', text: 'But I’ve never been down there, Kit. I’ve always been up here. [0.6] So how can I remember it?', how: 'puzzled, then uneasy' },
  { id: 'isa.talk.ondrel.b2', back: 2, text: 'I’m still thinking about Ondrel, and the nights when she sat with me and sang.', how: 'warm, picking it up again' },
]);
Story.add({ who: 'isaude', radio: 1, on: 'tug', once: 1, needs: '!cut', pri: 2, talk: 'house' }, [
  { id: 'isa.talk.house.1', text: 'It’s very quiet down there. I’ll talk to you for a bit, if you don’t mind. It makes me feel less far away.', how: 'comfortable' },
  { id: 'isa.talk.house.2', text: 'I’m in the winch-house, up on the cliff. It’s one small room, with a stove, a chair and a window.', how: 'looking round it, content' },
  { id: 'isa.talk.house.3', text: 'The winch takes up most of it. There are a hundred fathoms of rope on the drum, and you’re on the other end.', how: 'proud of it' },
  { id: 'isa.talk.house.b2', back: 2, text: 'I said I’d talk to you for a bit. I’ll tell you what it’s like up here.', how: 'comfortable' },
  { id: 'isa.talk.house.b3', back: 3, text: 'Where was I? [0.4] Oh, yes. I was telling you about the winch-house.', how: 'picking it up again' },
]);
Story.add({ who: 'isaude', radio: 1, on: 'tug', once: 1, needs: '!cut', pri: 2, talk: 'night' }, [
  { id: 'isa.talk.night.1', text: 'Do you remember the night the sea went up? I was sitting right here. It was nearly midnight.', how: 'beginning a story' },
  {
    id: 'isa.talk.night.2',
    text: 'I heard a noise like a huge crowd getting to its feet. I looked out of the window, and the harbour was dry.',
    how: 'hearing it again',
  },
  {
    id: 'isa.talk.night.3',
    text: 'The whole sea had gone up into the sky, fish and all. That was nineteen years ago, and nobody knows why it happened.',
    how: 'she has never got used to it',
  },
  { id: 'isa.talk.night.b2', back: 2, text: 'I was going to tell you about the night the sea went up. I was sitting right here, and it was nearly midnight.', how: 'beginning a story again' },
  { id: 'isa.talk.night.b3', back: 3, text: 'I didn’t finish my story. I’d just looked out of the window, and the harbour was dry.', how: 'picking it up again' },
]);
Story.add({ who: 'isaude', radio: 1, on: 'tug', once: 1, needs: '!cut', pri: 2, talk: 'job' }, [
  { id: 'isa.talk.job.1', text: 'A lot of people were out in their boats that night, and they never came home. Their families asked us to look for them.', how: 'quiet' },
  {
    id: 'isa.talk.job.2',
    text: 'That’s why we send divers down. You walk along the sea floor and search, and I hold your rope, so that you don’t get lost as well.',
    how: 'this is what she is for',
  },
  { id: 'isa.talk.job.b2', back: 2, text: 'I told you about the people who never came home that night. Their families asked us to look for them.', how: 'quiet, picking it up again' },
]);
Story.add({ who: 'isaude', radio: 1, on: 'tug', once: 1, needs: '!cut !leads', pri: 2, talk: 'light' }, [
  { id: 'isa.talk.light.1', text: 'You feel very light on the rope, Kit. You used to weigh a lot more than this.', how: 'thoughtful' },
  { id: 'isa.talk.light.2', text: 'I think your coat’s heavier than you are! [0.4] You’re going to have a proper meal when you get home.', how: 'scolding, to cover the worry' },
  { id: 'isa.talk.light.b2', back: 2, text: 'I still can’t get over how light you feel on this rope.', how: 'thoughtful, picking it up again' },
]);
Story.add({ who: 'isaude', radio: 1, on: 'tug', once: 1, needs: '!cut', pri: 2, talk: 'divers' }, [
  { id: 'isa.talk.divers.1', text: 'I’ve had fourteen divers on this rope over the years. You were the first, Kit.', how: 'plain' },
  { id: 'isa.talk.divers.2', text: 'All the others stopped answering me, sooner or later. I never found out what happened to them.', how: 'it has never stopped troubling her' },
  { id: 'isa.talk.divers.3', text: 'I thought it had happened to you as well. Then I felt you move, and I was so happy that I cried.', how: 'she had not meant to tell you that' },
  { id: 'isa.talk.divers.b2', back: 2, text: 'Where did I get to? [0.4] My divers, that’s it. There have been fourteen, and you were the first.', how: 'picking it up again' },
  { id: 'isa.talk.divers.b3', back: 3, text: 'I was telling you how my other divers stopped answering me, one after another.', how: 'quiet, picking it up again' },
]);
Story.add({ who: 'isaude', radio: 1, on: 'tug', once: 1, needs: '!cut', pri: 2, talk: 'clerk' }, [
  { id: 'isa.talk.clerk.1', text: 'There are three of us up here. There’s me, there’s Ambrose, who’s our clerk, and there’s the cat.', how: 'fond' },
  { id: 'isa.talk.clerk.2', text: 'Ambrose writes everything down. He hardly ever speaks, but he’s got a cough, so I always know he’s there.', how: 'confiding' },
  { id: 'isa.talk.clerk.3', text: 'The cat’s called Kettle, because he hisses. We’ve got a real kettle too, so it does get confusing.', how: 'amused' },
  { id: 'isa.talk.clerk.b2', back: 2, text: 'I’d started telling you who else is up here. There’s the cat, and there’s Ambrose, our clerk.', how: 'fond, picking it up again' },
  { id: 'isa.talk.clerk.b3', back: 3, text: 'I’ve told you about Ambrose, but I haven’t told you about the cat yet.', how: 'amused already' },
]);
Story.add({ who: 'isaude', radio: 1, on: 'tug', once: 1, needs: '!cut', pri: 2, talk: 'breath' }, [
  { id: 'isa.talk.breath.1', text: 'I can feel every step you take through this rope. I know when you’re running, and I know when you stop.', how: 'proud of it' },
  { id: 'isa.talk.breath.2', text: 'But I can’t feel you breathing, and I always used to. [0.5] I suppose it’s because you’re so far down.', how: 'puzzled, then satisfied with that' },
  { id: 'isa.talk.breath.b2', back: 2, text: 'I meant what I said, Kit. I can feel every step you take through this rope.', how: 'picking it up again' },
]);
Story.add({ who: 'isaude', radio: 1, on: 'tug', once: 1, needs: '!cut !rang', pri: 2, talk: 'knife' }, [
  { id: 'isa.talk.knife.1', text: 'There’s a knife hanging next to the winch. People think it’s for the bread, but it’s for the rope.', how: 'light, then not' },
  {
    id: 'isa.talk.knife.2',
    text: 'If anything else ever gets hold of your end, I have to cut the rope, so that it can’t climb up here. That’s the rule.',
    how: 'plain. She learned it by heart',
  },
  { id: 'isa.talk.knife.3', text: 'I’ve never had to do it, Kit. I don’t think I could.', how: 'meaning it' },
  { id: 'isa.talk.knife.b2', back: 2, text: 'I was telling you about the knife next to the winch. It’s there for the rope.', how: 'plain, picking it up again' },
  { id: 'isa.talk.knife.b3', back: 3, text: 'I hope I didn’t frighten you with all that about cutting the rope.', how: 'gentle' },
]);
Story.add({ who: 'isaude', radio: 1, on: 'tug', once: 1, needs: '!cut', pri: 2, talk: 'mother' }, [
  { id: 'isa.talk.mother.1', text: 'My mother worked this winch before me. She told me never to hold the rope for somebody I’d miss.', how: 'remembering' },
  { id: 'isa.talk.mother.2', text: 'I didn’t listen to her. So here I am, worrying about you all day long.', how: 'wry, fond' },
  { id: 'isa.talk.mother.b2', back: 2, text: 'My mother told me never to hold the rope for somebody I’d miss. I think about that a lot.', how: 'remembering, picking it up again' },
]);
Story.add({ who: 'isaude', radio: 1, on: 'tug', once: 1, needs: '!cut', pri: 2, talk: 'chair' }, [
  { id: 'isa.talk.chair.1', text: 'I’ve been sitting in this chair ever since you woke up. My back ought to be killing me by now.', how: 'comfortable' },
  { id: 'isa.talk.chair.2', text: 'It doesn’t hurt at all. [0.6] When did I last stand up? I honestly can’t remember.', how: 'as if it had just occurred to her' },
  { id: 'isa.talk.chair.b2', back: 2, text: 'I’m still in this chair, Kit, and I’m still waiting for my back to hurt.', how: 'comfortable, picking it up again' },
]);
Story.add({ who: 'isaude', radio: 1, on: 'tug', once: 1, needs: '!cut', pri: 2, talk: 'whistle' }, [
  { id: 'isa.talk.whistle.1', text: 'You used to whistle while you worked. I could hear it all the way up here.', how: 'fond' },
  { id: 'isa.talk.whistle.2', text: 'You haven’t whistled once today. [0.5] It’s as if you’ve forgotten how.', how: 'fond, then losing hold of it' },
  { id: 'isa.talk.whistle.b2', back: 2, text: 'I was thinking about how you used to whistle while you worked.', how: 'fond, picking it up again' },
]);
Story.add({ who: 'isaude', radio: 1, on: 'tug', once: 1, needs: '!cut heard:isa.talk.clerk.3', pri: 2, talk: 'cat' }, [
  { id: 'isa.talk.cat.1', text: 'I’ve just realised that I don’t know when I last fed the cat.', how: 'guilty' },
  { id: 'isa.talk.cat.2', text: 'I can’t remember ever feeding him. [0.6] But he must be eating something, or I’d never hear the end of it.', how: 'troubled, then she talks herself out of it' },
  { id: 'isa.talk.cat.b2', back: 2, text: 'I’m still trying to work out when I last fed the cat.', how: 'guilty, picking it up again' },
]);
// and when she has told you all of that, small things
Story.add({ who: 'isaude', radio: 1, on: 'tug', needs: '!cut', pri: 2 }, [
  { id: 'isa.tug.2', text: 'It’s raining up here. I can hear it on the roof.', how: 'content' },
  { id: 'isa.tug.8', text: 'There’s a gull on my window sill, and he’s staring at me like a judge.', how: 'amused' },
  { id: 'isa.tug.12', text: 'You’re doing well, Kit. I know I don’t say it often enough.', how: 'gruff, meaning it' },
  { id: 'isa.tug.15', once: 1, text: 'I’m knitting you a hat for when you get home. [0.4] I’ve run out of wool, so it only covers one ear.', how: 'rueful' },
  { id: 'isa.tug.17', text: 'If you’re tired, sit down at the next beacon. I’m not going anywhere.', how: 'kind' },
  { id: 'isa.tug.19', needs: '!cut !leads', text: 'I can hear your coat rattling as you walk. [0.5] It sounds almost empty.', how: 'teasing, then not quite' },
]);
// at a beacon. The jokes about the kettle need her to have told you about the cat
Story.add({ who: 'isaude', radio: 1, on: 'rest', needs: '!cut', pri: 2 }, [
  { id: 'isa.tug.3', first: 1, text: 'You have a rest, Kit. I’ll put the kettle on.', how: 'comfortable' },
  {
    id: 'isa.tug.5',
    first: 1,
    needs: '!cut heard:isa.talk.clerk.3',
    text: 'There’s cat hair in my tea. [0.5] I think I’ve put the wrong Kettle on the stove.',
    how: 'perfectly ordinary. She hears nothing odd in it',
  },
  {
    id: 'isa.tug.6',
    first: 1,
    needs: '!cut heard:isa.tug.5',
    text: 'I’ve just put the kettle out for the night, and filled the cat with water. [0.7] No. It was the other way round. I hope it was.',
    how: 'cheerful, then less sure',
  },
  { id: 'isa.rest.1', text: 'You rest, Kit. I’ll keep hold of the rope.', how: 'easy' },
  { id: 'isa.rest.2', text: 'Sit down for a while. I’ll listen out for you.', how: 'easy' },
  { id: 'isa.rest.3', text: 'While you’re sitting there, shake the sand out of your boots.', how: 'practical' },
]);
// a pull when she has told all her news
Story.add({ who: 'isaude', radio: 1, on: 'pull:again', needs: '!cut', pri: 4, rest: 60 }, [
  { id: 'isa.pull.1', text: 'I felt that. I’m still here, Kit.', how: 'warm, at once' },
  { id: 'isa.pull.2', text: 'That’s all my news, I’m afraid. [0.4] But I’m still listening.', how: 'rueful, then kind' },
  { id: 'isa.pull.3', text: 'Did you want something, Kit? [0.5] No? Well, it’s nice to know you’re there.', how: 'bright, waiting, then amused' },
  { id: 'isa.pull.4', text: 'Two pulls. [0.3] If you can pull on the rope, you’re all right, and that’s all I need to know.', how: 'relieved, hiding it' },
]);

// ── the hum. Always the same tune, always broken off at the same note (Toll has the tune)
Story.add({ who: 'isaude', radio: 1, on: 'hum', needs: '!cut', pri: 1 }, [
  {
    id: 'isa.hum.1',
    hum: 1,
    text: '(Hums a tune, and stops.) [0.6] That tune’s been in my head for years, but I can never remember how it ends.',
    how: 'hums the tune, stops where it stops, says this lightly',
  },
  { id: 'isa.hum.2', hum: 1, needs: '!cut heard:isa.hum.1', text: '(Hums the same tune, and stops.) [0.6] I always get stuck on that note.', how: 'hums, stops at the same note' },
  { id: 'isa.hum.3', hum: 1, needs: '!cut heard:isa.hum.2', text: '(Hums, and stops at the same note as before.)', how: 'hums, stops at the same note, says nothing' },
]);

// ── headings: the silt offers, you walk
Story.add({ who: 'isaude', radio: 1, on: 'fork', needs: '!cut', pri: 3 }, [
  {
    id: 'isa.fork.1',
    once: 1,
    first: 1,
    text: 'From here on, the sea floor is loose silt, and it keeps shifting. Choose a way, and your light will turn it solid.',
    how: 'plain, a little uneasy',
  },
  { id: 'isa.fork.2', text: 'Take your time. None of those roads is solid until you choose it.', how: 'easy' },
  { id: 'isa.fork.3', text: 'You choose the way. If it’s a good one, I’ll say it was my idea.', how: 'warm' },
  {
    id: 'isa.fork.4',
    text: 'I can feel all of those roads, Kit, as if each of them was pulling at me. [0.4] But I’ve only got one rope.',
    how: 'listening hard, puzzled',
  },
  { id: 'isa.fork.5', text: 'Choose carefully. Once your light sets one road, the others sink back into the silt.', how: 'a warning' },
  { id: 'isa.fork.6', text: 'I’d be no good at choosing. I’d want to know where all of them went.', how: 'wry' },
]);
Story.add({ who: 'isaude', radio: 1, on: 'chose', needs: '!cut', pri: 2 }, [
  {
    id: 'isa.chose.1',
    once: 1,
    first: 1,
    text: 'There. The silt’s gone hard, so that road will stay where it is. You can always come back this way.',
    how: 'satisfied',
  },
  { id: 'isa.chose.2', text: 'That’s your road settled. The other ones have sunk back into the silt.', how: 'brisk, for both of you' },
  { id: 'isa.chose.3', text: 'I was sure you’d go the other way. [0.5] You always used to.', how: 'sure, then not' },
  { id: 'isa.chose.4', text: 'It’s gone quieter, now that there’s only one road left.', how: 'low' },
]);

// ── ground made certain, and ground come back to
Story.add({ who: 'isaude', radio: 1, needs: '!cut', pri: 1 }, [
  { id: 'isa.lit.1', on: 'lit', text: 'That’s solid ground under your boots now.', how: 'satisfied' },
  { id: 'isa.lit.2', on: 'lit', text: 'I felt the ground go hard just then. [0.5] I don’t see how. It’s down there with you, and I’m up here.', how: 'a small caught breath, then puzzled' },
  { id: 'isa.lit.3', on: 'lit', text: 'Something’s just come up out of the silt. I hope it’s something nice.', how: 'curious, close' },
  { id: 'isa.lit.4', on: 'lit', text: 'Nobody’s ever walked on this road before, Kit. You’re the first.', how: 'a little awed' },
  { id: 'isa.back.1', on: 'back', text: 'I know this part. We’ve been here before.', how: 'surprised by the pleasure of it' },
  { id: 'isa.back.2', on: 'back', text: 'Everything’s still where you left it.', how: 'warm' },
  { id: 'isa.back.3', on: 'back', text: 'Somebody’s been through here in heavy boots. [0.5] Oh. That was you.', how: 'wary, then fond' },
]);

// ── beacons lit. She feels it, and explains it away
Story.add({ who: 'isaude', radio: 1, on: 'kindle', needs: '!cut', pri: 6 }, [
  {
    id: 'isa.kindle.1',
    now: 1,
    once: 1,
    first: 1,
    needs: '!cut heard:isa.begin.4', // not across the first half-minute: what you are here for comes first
    text: 'Ow! [0.4] When you lit that beacon, I felt it burn my hand. [0.4] How odd. It’s nowhere near me.',
    how: 'a small sharp breath, as if she had touched a hot plate. Then puzzled',
  },
  { id: 'isa.kindle.2', needs: '!cut heard:isa.kindle.1', text: 'Ow! It’s burnt me again. [0.4] It must have been a spark from the stove. Never mind, Kit.', how: 'quick to blame the stove' },
  { id: 'isa.kindle.3', text: 'Good. If I lose you, I’ll know to look for you at that beacon.', how: 'warm' },
  {
    id: 'isa.kindle.4',
    needs: '!cut heard:isa.kindle.2',
    text: 'Every time you light a beacon, it stings my hands. [0.4] But I’ve looked, and there isn’t a mark on them.',
    how: 'a surprised confession',
  },
]);

// ── the count. Every ten fathoms a scrap of her life is tied to the rope, so that she can tell the depth in the dark. She says what each
// marker is, because at the Bight you find them again, one by one (text_bight.js)
Story.add({ who: 'isaude', radio: 1, on: 'count', needs: '!cut', once: 1, pri: 3 }, [
  { id: 'isa.count.2', at: 2, text: 'That’s two fathoms, which is twelve feet. I’ll call out the depth as you go down.', how: 'working voice' },
  { id: 'isa.count.4', at: 4, text: 'Four fathoms. You’re doing well, Kit.', how: 'working voice, warm' },
  { id: 'isa.count.8', at: 8, needs: '!cut heard:isa.count.2', text: 'Eight fathoms. If your ears hurt, swallow.', how: 'practical' },
  { id: 'isa.count.8b', at: 8, needs: '!cut !heard:isa.count.2', text: 'You’re eight fathoms down, which is nearly fifty feet. I’ll call out the depth as you go.', how: 'working voice' },
  {
    id: 'isa.count.10',
    at: 10,
    must: 1,
    text: 'Ten fathoms. I tied a marker to the rope every ten, so that I can tell the depth by touch. This one’s leather.',
    how: 'working voice, taking care to explain the markers',
  },
  { id: 'isa.count.14', at: 14, text: 'Fourteen fathoms. Some of my divers never got this far.', how: 'plain' },
  { id: 'isa.count.17', at: 17, text: 'Seventeen fathoms. If I go quiet, don’t worry. It only means that I’m counting.', how: 'companionable' },
  { id: 'isa.count.20', at: 20, must: 1, text: 'Twenty fathoms. This marker’s red flannel. I cut it from my best petticoat.', how: 'fond' },
  { id: 'isa.count.27', at: 27, text: 'Twenty-seven fathoms. When there was still water down there, this was where the daylight stopped.', how: 'low' },
  { id: 'isa.count.30', at: 30, must: 1, text: 'Thirty fathoms. This marker’s a brass button, off my father’s coat.', how: 'fond' },
  { id: 'isa.count.34', at: 34, text: 'Thirty-four fathoms. Are you still with me, Kit? [0.5] Good. I felt you move.', how: 'asking, then relieved' },
  {
    id: 'isa.count.37',
    at: 37,
    must: 1,
    text: 'Thirty-seven fathoms. I’ve worked this winch for twenty-two years, and I’ve never had to cut a diver’s rope.',
    how: 'proud',
  },
  { id: 'isa.count.40', at: 40, must: 1, text: 'Forty fathoms. This marker’s a strip of yellow curtain, from the winch-house window.', how: 'fond, wry' },
  { id: 'isa.count.44', at: 44, text: 'Forty-four fathoms. I wish you were up here with me, Kit.', how: 'low' },
  { id: 'isa.count.47', at: 47, text: 'Forty-seven fathoms. Can you hear a humming? That’s your rope. It hums when it’s pulled tight.', how: 'listening' },
  { id: 'isa.count.50', at: 50, must: 1, text: 'Fifty fathoms. This marker’s a teaspoon. We’ve been one short up here ever since.', how: 'dry, fond' },
  { id: 'isa.count.55', at: 55, text: 'Fifty-five fathoms. Hardly anybody’s been this deep and come back, so be careful.', how: 'practical, then quiet' },
  { id: 'isa.count.60', at: 60, must: 1, text: 'Sixty fathoms. There ought to be a marker here, too. [0.7] What did I use for sixty? I can’t remember.', how: 'reaching for something that is not there' },
]);

// ── arriving
Story.add({ who: 'isaude', radio: 1, once: 1, pri: 8 }, [
  {
    id: 'isa.stair.1',
    on: 'enter:stair',
    seq: 1,
    text: 'You’ve reached the Sounding Stair! The big bell’s here, in the arch on your right. That’s where I’ll pull you up.',
    how: 'glad. This is where you have been going',
  },
  {
    id: 'isa.stair.2',
    on: 'enter:stair',
    seq: 2,
    text: 'First we have to find its two weights, and I know where they are.',
    how: 'practical, warming to it',
  },
  {
    id: 'isa.stair.3',
    on: 'enter:stair',
    seq: 3,
    text: 'One’s in the Drowned Parish, through the arch on your left. The other’s in the Long Kelp, straight ahead. You choose.',
    how: 'clear directions',
  },
  {
    id: 'isa.stair.signals',
    on: 'enter:stair',
    seq: 4,
    wait: 1,
    text: 'Do you remember our rope signals? One pull means more rope. Two means talk to me. Three means pull me up.',
    how: 'the safety talk, given a thousand times, and meant every time',
  },
  {
    id: 'isa.stair.none',
    on: 'enter:stair',
    seq: 5,
    text: 'And if there’s no pull at all, I’ve lost you. [0.5] So don’t forget to pull.',
    how: 'light, and not',
  },
  {
    id: 'isa.enter.parish.1',
    on: 'enter:parish',
    seq: 1,
    needs: '!cut',
    text: 'This is the Drowned Parish. It was a fishing village, before the sea went up.',
    how: 'gentle',
  },
  {
    id: 'isa.enter.parish.2',
    on: 'enter:parish',
    seq: 2,
    needs: '!cut',
    text: 'When a boat came home with nobody in it, the family turned it over and lived under it. That’s why the roofs are boats.',
    how: 'plain, gentle',
  },
  {
    id: 'isa.enter.parish.3',
    on: 'enter:parish',
    seq: 3,
    needs: '!cut !lead.parish',
    text: 'One of our weights is in the church at the far end. They hung it on a wooden saint, to make him sink. Follow the lamps.',
    how: 'practical',
  },
  {
    id: 'isa.enter.kelp.1',
    on: 'enter:kelp',
    seq: 1,
    needs: '!cut',
    text: 'This is the Long Kelp. It’s a forest of seaweed, and it grows all the way up to the sea.',
    how: 'wondering',
  },
  {
    id: 'isa.enter.kelp.2',
    on: 'enter:kelp',
    seq: 2,
    needs: '!cut !lead.kelp',
    text: 'One of our weights is at the far end. It’s with two sisters, who keep the lights there for the boats. Follow the lamps.',
    how: 'practical',
  },
  { id: 'isa.enter.vents.1', on: 'enter:vents', seq: 1, needs: '!cut', text: 'Your rope’s getting hot in my hands. You must have reached the Foundry.', how: 'pleased, then wary' },
  {
    id: 'isa.enter.vents.2',
    on: 'enter:vents',
    seq: 2,
    needs: '!cut',
    text: 'This is where Tamsin makes her bells. They hold the sea up, so be careful what you break.',
    how: 'dry, meaning it',
  },
  {
    id: 'isa.enter.vents.3',
    on: 'enter:vents',
    seq: 3,
    needs: '!cut !lead.vents',
    text: 'She’s got a third weight in there. We don’t need it to bring you home, so you can turn back if you like.',
    how: 'light, listening for what you will do',
  },
]);

// ── The big bell takes the Parish and Kelp weights. The Foundry belongs to the deeper route. All three have pet names at the winch-house:
// say what the thing is before what it is called, and why
Story.add({ who: 'isaude', radio: 1, once: 1, needs: '!cut', pri: 9 }, [
  {
    id: 'isa.lead.parish',
    on: 'pickup:lead.parish',
    text: 'That’s our big weight! Twenty-eight pounds of lead. We call it the Bishop, because it’s fat and it won’t be hurried.',
    how: 'delighted',
  },
  {
    id: 'isa.lead.kelp',
    on: 'pickup:lead.kelp',
    text: 'That’s our small weight! It’s only nine pounds, but the bell won’t ring without it. We call it Little Enough.',
    how: 'delighted',
  },
  {
    id: 'isa.lead.vents',
    on: 'pickup:lead.vents',
    text: 'That’s the third weight. We call it Dumpling. Kit dropped it on his foot once. [0.5] I mean you did, Kit. You dropped it on your foot.',
    how: 'laughing, then a small stumble',
  },
  { id: 'isa.leads.1', on: 'leads:1', text: 'That’s one weight found, Kit. Go back to the Sounding Stair, and then we’ll look for the other.', how: 'warm' },
  { id: 'isa.leads.2', on: 'leads:2', text: 'That’s both of them! Take them back to the big bell at the Sounding Stair and ring it, and I’ll bring you home.', how: 'she can hardly believe it' },
  { id: 'isa.leads.3', on: 'leads:3', text: 'That’s all three weights. With those tied to your rope, you’d sink right down to the bottom.', how: 'trying to sound practical' },
]);

// ── ringing the big bell, with both weights back on it. Two pulls come back down the rope, and she didn’t make them (G.ringHome)
Story.add({ who: 'isaude', radio: 1, needs: '!cut', pri: 9 }, [
  { id: 'isa.home.1', on: 'home', text: 'That’s the bell! I can hear it, Kit! [0.5] Give me three pulls on the rope, and I’ll bring you up.', how: 'overjoyed' },
  { id: 'isa.home.2', on: 'home', text: 'I felt somebody pull twice. [0.7] That wasn’t you, was it? [0.6] And it wasn’t me.', how: 'puzzled, then cold all over' },
  { id: 'isa.home.3', on: 'home', text: 'There’s somebody else on your rope, Kit.', how: 'a whisper' },
  { id: 'isa.home.4', on: 'home:again', text: 'It’s two pulls again. [0.5] They still want us to talk to them.', how: 'quiet, listening' },
]);

// ── creatures, the first time: what it is, what it does, and what to do about it
Story.add({ who: 'isaude', radio: 1, once: 1, needs: '!cut', pri: 7 }, [
  {
    id: 'isa.see.gleaner',
    on: 'see:gleaner',
    text: 'That’s a Gleaner. It’s a fishing net that’s come to life, and it’ll drop on you if you stand still underneath it.',
    how: 'urgent',
  },
  {
    id: 'isa.see.caulker',
    on: 'see:caulker',
    text: 'Did you hear that tapping? That’s a Caulker, and he’s right underneath you. Hit the floor, hard. He’ll feel it.',
    how: 'listening, then quick',
  },
  {
    id: 'isa.see.buoyman',
    on: 'see:buoyman',
    text: 'A red light! That’s a lifesaver, one of ours. He thinks you’re in trouble. [0.4] Don’t let him help you, Kit. Roll when you hear the gun.',
    how: 'glad for a moment, then not',
  },
  {
    id: 'isa.see.vigil',
    on: 'see:vigil',
    text: 'Oh, look at them. Those are the candles we used to put out for the dead. [0.6] They’re all one thing now, Kit. There’s a blue one in the middle. Go for that.',
    how: 'softly, and then to the point',
  },
  {
    id: 'isa.see.topman',
    on: 'see:topman',
    text: 'That’s not a sail. [0.4] Kit, there’s somebody in it! When you hear him whistle, get out from under him.',
    how: 'puzzled, then quick',
  },
  {
    id: 'isa.see.chapel',
    on: 'see:chapel',
    text: 'Is that a chapel? It’s walking. [0.6] Kit, there are people under it. Don’t let them make room for you!',
    how: 'wondering, then frightened for him',
  },
  {
    id: 'isa.hush.chapel',
    on: 'hush:chapel',
    text: 'He’s stopped. [0.5] They’re all waiting. One knock was stop, wasn’t it, and two was walk? [0.6] Try three, Kit. On the door.',
    how: 'thinking aloud, then sure',
  },
  {
    id: 'isa.see.wether',
    on: 'see:wether',
    text: 'I know that bell! That’s the wether, from up on the Down. [0.5] He won’t hurt you, Kit. Let him have a look at you.',
    how: 'delighted, then hushed',
  },
  { id: 'isa.lead.wether', on: 'lead:wether', once: 1, text: 'He wants you to go with him. [0.4] He used to do that when he found somebody lost.', how: 'softly' },
  { id: 'isa.led.wether', on: 'led:wether', once: 1, text: 'There. He’s found you something. [0.5] You could put a hand in his wool, if he lets you. I used to.', how: 'smiling' },
  { id: 'isa.touch.wether', on: 'touch:wether', once: 1, text: 'Is it warm in there? [0.8] It was always so warm.', how: 'very quiet' },
  { id: 'isa.wrong.wether', on: 'wrong:wether', text: 'Oh, Kit. [0.4] His bell.', how: 'dismayed' },
  { id: 'isa.flock.wether', on: 'flock:wether', text: 'That’s all of them, they’re coming! [0.2] Stand still! They go round you if you stand still.', how: 'urgent' },
  {
    id: 'isa.spare.wether',
    on: 'spare:wether',
    text: 'He stopped. [0.6] You both did. [0.5] That’s how it should have gone, the first time.',
    how: 'letting out her breath',
  },
  { id: 'isa.see.mourner', on: 'see:mourner', text: 'That’s a Mourner. It’s up on stilts, out of reach. Throw your anchor at its legs, and you’ll bring it down.', how: 'quick' },
  { id: 'isa.see.widow', on: 'see:widow', text: 'That’s a Lantern Widow. Her lamp drags in anybody who faces it, so turn your back on it!', how: 'sharp whisper' },
  { id: 'isa.see.hound', on: 'see:hound', text: 'I can hear Haul Hounds. They’re dogs made of old rope. If one bites you and won’t let go, roll to shake it off.', how: 'low, quick' },
  { id: 'isa.see.fencer', on: 'see:fencer', text: 'There’s a swordsman there who’s nearly invisible. Watch for a flash of colour. That’s when he strikes.', how: 'listening' },
  {
    id: 'isa.see.penitent',
    on: 'see:penitent',
    text: 'That’s a Slag Penitent. Its shell’s too hard to cut. Wait until it kneels down to pray, and hit it then.',
    how: 'low',
  },
  { id: 'isa.see.flenser', on: 'see:flenser', text: 'That’s a Flenser. He’s got a blade on a long pole, so get in close, where he can’t swing it.', how: 'quick' },
  { id: 'isa.see.hollow', on: 'see:hollow', text: 'Kit, I can hear another diver down there. [0.4] They walk just like you. Be careful.', how: 'frightened' },
  {
    id: 'isa.kill.hollow',
    on: 'kill:hollow',
    once: 1,
    text: 'That was one of my divers, Kit. We sew a name into every collar. [0.5] I’ll have to write to the family.',
    how: 'quiet, looking after the detail',
  },
]);
