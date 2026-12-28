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
  { id: 'isa.low.1', text: 'Kit, you’re bleeding. Fall back!', how: 'dry, to hide it' },
  { id: 'isa.low.2', text: 'Roll clear, quick!', how: 'sharp' },
  { id: 'isa.low.3', text: 'The line’s gone slack. Kit!', how: 'fast, hands working', weight: 2 },
  { id: 'isa.low.4', text: 'Easy. Breathe out, Kit.', how: 'steady, talking somebody down off a roof' },
  { id: 'isa.low.5', text: 'Don’t you go quiet on me.', how: 'low, frightened' },
  { id: 'isa.low.6', text: 'Back up. Give yourself room.', how: 'kind, wry' },
  { id: 'isa.low.7', text: 'I’ve hauled up worse. [0.3] Just.', how: 'dry' },
  { id: 'isa.low.8', text: 'Keep moving, Kit. That’s it.', how: 'steady, slow' },
]);

// ── drinking the light
Story.add({ who: 'isaude', radio: 1, needs: '!cut' }, [
  { id: 'isa.drink.1', on: 'drink', text: 'Sip the light. Slowly, now.', how: 'as to a child with hot milk' },
  { id: 'isa.drink.2', on: 'drink', text: 'There. I can feel the rope warming up.', how: 'relief, quiet' },
  { id: 'isa.drink.3', on: 'drink', text: 'Does it still taste of pennies?', how: 'musing' },
  { id: 'isa.drink.4', on: 'drink', text: 'I bet you’ve got some colour back.', how: 'dry' },
  { id: 'isa.drink.5', on: 'drink', text: 'Easy, Kit. You’ll choke.', how: 'short, fond' },
  { id: 'isa.empty.1', on: 'empty', text: 'Last sip, Kit. Rest at a beacon.', how: 'dry, worried', pri: 5 },
  { id: 'isa.empty.2', on: 'empty', text: 'You’re out of drinks. Go carefully.', how: 'low', pri: 5 },
]);

// ── a hard fight won
Story.add({ who: 'isaude', radio: 1, on: 'won', needs: '!cut', pri: 4 }, [
  { id: 'isa.won.1', text: 'I gripped the rope so hard I split my glove.', how: 'letting out a breath, a small laugh in it' },
  { id: 'isa.won.2', text: 'That was horrible. [0.5] Well done, Kit.', how: 'flat, then warm' },
  { id: 'isa.won.3', text: 'I lost count of the blows. That’s a first.', how: 'surprised at herself' },
  { id: 'isa.won.4', text: 'Knew you’d win. [0.4] Had my eyes shut, mind.', how: 'wry' },
  { id: 'isa.won.5', text: 'Take a minute, Kit. You’ve earned it.', how: 'bossy, then giving in' },
  { id: 'isa.won.6', text: 'There goes another cup of tea. Stone cold.', how: 'dry' },
  { id: 'isa.won.7', text: 'Give me a minute. My hands won’t stop shaking.', how: 'shaky, honest' },
]);

// ── put back at the lamp
Story.add({ who: 'isaude', radio: 1, on: 'again', needs: '!cut', pri: 6 }, [
  { id: 'isa.again.1', text: 'There you are, Kit. I lost you for a minute.', how: 'lightly, and it costs her' },
  { id: 'isa.again.2', text: 'We’ll say that one didn’t count.', how: 'kind, brisk' },
  { id: 'isa.again.3', text: 'Come on, Kit… [0.7] There. I’ve got you again.', how: 'searching for you, then finding you' },
  { id: 'isa.again.4', needs: '!cut same', text: 'Same spot twice. Shall we try a different way?', how: 'dry' },
  { id: 'isa.again.5', text: 'I hate that moment when the rope goes slack.', how: 'low, plain' },
  { id: 'isa.again.6', text: 'I’d know that weight anywhere. Welcome back.', how: 'fond' },
  {
    id: 'isa.again.7',
    needs: '!cut deaths>3',
    once: 1,
    text: 'You’re back at the beacon. [0.6] I never hauled you in.',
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
    text: 'I thought I’d have to send another diver. [0.7] Kit? Thank heavens.',
    how: 'absent-minded, then alarmed by her own words',
  },
]);

// ── two pulls on the line: talk to me. Standing still, or a long quiet
Story.add({ who: 'isaude', radio: 1, on: 'tug', needs: '!cut', pri: 2 }, [
  { id: 'isa.tug.1', once: 1, first: 1, text: 'Two pulls if you fancy a chat. [0.4] I’ve got all day, Kit.', how: 'pleased' },
  { id: 'isa.tug.2', text: 'It’s raining here. I can hear it on the winch-house roof.', how: 'content' },
  { id: 'isa.tug.3', on: 'rest', first: 1, text: 'You rest. I’ll put the kettle on.', how: 'comfortable' },
  {
    id: 'isa.tug.4',
    on: 'rest',
    first: 1,
    needs: '!cut heard:isa.tug.3',
    text: 'Kettle’s asleep in my chair. I’ll have to stand.',
    how: 'perfectly ordinary. She hears nothing odd in it',
  },
  {
    id: 'isa.tug.5',
    on: 'rest',
    first: 1,
    needs: '!cut heard:isa.tug.4',
    text: 'There’s fur in my tea again. Kettle’s been at it.',
    how: 'perfectly ordinary',
  },
  {
    id: 'isa.tug.6',
    on: 'rest',
    first: 1,
    needs: '!cut heard:isa.tug.5',
    text: 'I could swear I put the kettle out. [0.6] Took it off, I mean.',
    how: 'mild annoyance',
  },
  { id: 'isa.tug.7', needs: '!cut heard:isa.tug.4', text: 'Did I let Kettle out before I sat down? I could swear I did.', how: 'plain fact' },
  { id: 'isa.tug.8', text: 'There’s a gull on the sill with a face like a magistrate.', how: 'amused' },
  { id: 'isa.tug.9', text: 'A hundred fathoms on this drum. I tied every mark myself.', how: 'proud, quiet' },
  { id: 'isa.tug.10', once: 1, text: 'I keep a knife by the winch. For the bread, I tell people.', how: 'light, then not' },
  {
    id: 'isa.tug.11',
    once: 1,
    needs: '!cut heard:isa.tug.10',
    text: 'If the wrong weight comes up, you cut the rope. [0.5] I’ve never had to.',
    how: 'proud of it',
  },
  { id: 'isa.tug.13', text: 'I can’t leave the winch. Even for tea.', how: 'as if it had just occurred to her' },
  { id: 'isa.tug.14', text: 'The clerk’s here. I’d know that cough anywhere.', how: 'confiding' },
  { id: 'isa.tug.15', text: 'I’m knitting you a hat. How attached are you to both ears?', how: 'rueful' },
  { id: 'isa.tug.16', text: 'You used to whistle on the way down. [0.5] Somebody did.', how: 'fond, then losing hold of it' },
  { id: 'isa.tug.17', text: 'A stove, a chair and a window. That’s the whole winch-house, Kit.', how: 'content, small' },
  { id: 'isa.tug.18', text: 'My mother said, “Never hold the rope for someone you’d miss.”', how: 'plain. She is not asking for anything' },
  { id: 'isa.tug.19', text: 'What’s that rattle in your coat? [0.5] I don’t remember a rattle.', how: 'puzzled, listening' },
  { id: 'isa.tug.20', text: 'Breathe slowly, Kit. I feel every breath through the rope.', how: 'steady' },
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
    text: 'Choose a bearing, Kit. Your lantern will fix that path in place.',
    how: 'plain, a little uneasy',
  },
  { id: 'isa.fork.2', text: 'Take your time. The silt will wait for you to choose.', how: 'dry' },
  { id: 'isa.fork.3', text: 'You pick the road. If it’s a good one, I’ll take the credit.', how: 'warm' },
  { id: 'isa.fork.4', text: 'Funny how I can feel the pull of each road. I’ve only got one rope.', how: 'listening hard' },
  { id: 'isa.fork.5', text: 'Mind which way you choose. The silt won’t give us a second go.', how: 'uneasy, then too brisk' },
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
  { id: 'isa.chose.2', text: 'Only your road’s left. The silt took the rest.', how: 'brisk, for both of you' },
  { id: 'isa.chose.3', text: 'I thought I knew which way you’d go. I used to know.', how: 'sure, then not' },
  { id: 'isa.chose.4', text: 'It’s gone quiet since you picked that road.', how: 'low' },
]);

// ── ground made certain, and ground come back to
Story.add({ who: 'isaude', radio: 1, needs: '!cut', pri: 1 }, [
  { id: 'isa.lit.1', on: 'lit', text: 'There’s solid ground under your boots now.', how: 'satisfied' },
  { id: 'isa.lit.2', on: 'lit', text: 'That patch of ground’s cold. I felt it through my gloves.', how: 'a small caught breath, then light' },
  { id: 'isa.lit.3', on: 'lit', text: 'What’s come up out of the silt this time?', how: 'curious, close' },
  { id: 'isa.lit.4', on: 'lit', text: 'First pair of boots on this road, Kit. Wipe your feet.', how: 'dry, a little awed' },
  { id: 'isa.back.1', on: 'back', text: 'I know this bend in the rope. We’ve been here before.', how: 'surprised by the pleasure of it' },
  { id: 'isa.back.2', on: 'back', text: 'Everything’s stayed where you left it. Even the loose stones.', how: 'warm' },
  { id: 'isa.back.3', on: 'back', text: 'I wondered who’d been through here. [0.4] Same heavy boots as yours.', how: 'fond' },
]);

// ── lamps lit. She feels it, and covers
Story.add({ who: 'isaude', radio: 1, on: 'kindle', needs: '!cut', pri: 6 }, [
  {
    id: 'isa.kindle.1',
    now: 1,
    once: 1,
    first: 1,
    text: 'Ow! [0.4] That beacon’s warm enough to feel up here.',
    how: 'a small sharp breath, as if she had touched a hot plate. Then quick',
  },
  { id: 'isa.kindle.2', text: 'Ah! [0.3] Just a spark from the stove. Go on, Kit.', how: 'quick to blame the stove' },
  { id: 'isa.kindle.3', text: 'Good. I can find you by that beacon now.', how: 'warm' },
  { id: 'isa.kindle.4', text: 'Every time you light a beacon, I feel it in my fingertips.', how: 'a surprised confession' },
  { id: 'isa.rest.1', on: 'rest', pri: 2, text: 'Take your time, Kit. I’ve got my feet up.', how: 'easy' },
  { id: 'isa.rest.2', on: 'rest', pri: 2, text: 'Sit by the beacon a while. I’ll mind the line.', how: 'easy' },
  { id: 'isa.rest.3', on: 'rest', pri: 2, text: 'Shake the sand out of your boots while you’re there.', how: 'practical' },
]);

// ── the count. Every ten fathoms a scrap of somebody’s life is tied into the line, and she calls it as it goes over the sill
Story.add({ who: 'isaude', radio: 1, on: 'count', needs: '!cut', once: 1, pri: 3 }, [
  { id: 'isa.count.2', at: 2, text: 'Two fathoms down.', how: 'working voice' },
  { id: 'isa.count.4', at: 4, text: 'Four fathoms. Steady as you go, Kit.', how: 'working voice, warm' },
  { id: 'isa.count.8', at: 8, text: 'Eight fathoms. Swallow if your ears hurt.', how: 'practical' },
  { id: 'isa.count.10', at: 10, must: 1, text: 'Ten fathoms. I mark every ten on the rope. This one’s leather.', how: 'working voice, taking care to explain the marks' },
  { id: 'isa.count.14', at: 14, text: 'Fourteen fathoms. Some of them never got past this mark.', how: 'plain' },
  {
    id: 'isa.count.17',
    at: 17,
    must: 1,
    text: 'Seventeen fathoms. What do you think about down there? [0.6] I think about soup.',
    how: 'companionable',
  },
  { id: 'isa.count.20', at: 20, must: 1, text: 'Twenty fathoms. I cut the red marker from my best petticoat.', how: 'fond' },
  { id: 'isa.count.27', at: 27, text: 'Twenty-seven fathoms. Daylight used to stop here.', how: 'low' },
  { id: 'isa.count.30', at: 30, must: 1, text: 'Thirty fathoms. I know that brass button by touch.', how: 'fond' },
  { id: 'isa.count.34', at: 34, text: 'Thirty-four fathoms. Still with me, Kit? [0.5] Ah, there’s your weight.', how: 'asking, then answering herself' },
  {
    id: 'isa.count.37',
    at: 37,
    must: 1,
    text: 'Thirty-seven fathoms. Twenty-two years at the winch. Never cut a line.',
    how: 'proud. It comes out of nowhere',
  },
  { id: 'isa.count.40', at: 40, must: 1, text: 'Forty fathoms. My yellow curtain’s off to see the world.', how: 'fond, wry' },
  { id: 'isa.count.44', at: 44, text: 'Forty-four fathoms. I’d sooner have you up here, Kit.', how: 'low' },
  { id: 'isa.count.47', at: 47, text: 'Forty-seven fathoms. Hear that? It’s the rope singing.', how: 'listening' },
  { id: 'isa.count.50', at: 50, must: 1, text: 'Fifty fathoms. There goes our missing teaspoon.', how: 'dry, fond' },
  { id: 'isa.count.55', at: 55, text: 'Fifty-five fathoms. Anything left to hold on to, Kit?', how: 'practical, then quiet' },
  { id: 'isa.count.60', at: 60, must: 1, text: 'Sixty fathoms. [0.7] I can’t remember what I tied here.', how: 'reaching for something that is not there' },
]);

// ── arriving
Story.add({ who: 'isaude', radio: 1, once: 1, pri: 8 }, [
  { id: 'isa.stair.1', on: 'enter:stair', seq: 1, text: 'Here we are, Kit. The Sounding Stair.', how: 'low' },
  {
    id: 'isa.stair.2',
    on: 'enter:stair',
    seq: 2,
    text: 'The bell for home needs two weights.',
    how: 'practical, warming to it',
  },
  { id: 'isa.stair.3', on: 'enter:stair', seq: 3, text: 'One’s in the Drowned Parish. One’s in the Long Kelp.', how: 'offering' },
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
    text: 'Look at those roofs, Kit. They’re boats.',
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
  {
    id: 'isa.enter.kelp.1',
    on: 'enter:kelp',
    seq: 1,
    needs: '!cut',
    text: 'Mind the kelp, Kit. It’s tugging the line all the way up here.',
    how: 'wondering',
  },
  {
    id: 'isa.enter.kelp.2',
    on: 'enter:kelp',
    seq: 2,
    needs: '!cut',
    text: 'People used to hide in this forest. I wonder how many are still here.',
    how: 'low',
  },
  { id: 'isa.enter.vents.1', on: 'enter:vents', seq: 1, needs: '!cut', text: 'The rope’s hot in my hands. You’ve reached the Foundry.', how: 'pleased, then wary' },
  {
    id: 'isa.enter.vents.2',
    on: 'enter:vents',
    seq: 2,
    needs: '!cut',
    text: 'Each bell holds up a patch of sea. Best leave them alone.',
    how: 'dry, meaning it',
  },
]);

// ── The home bell takes the Parish and Kelp weights. The Foundry belongs to the deeper route.
Story.add({ who: 'isaude', radio: 1, once: 1, needs: '!cut', pri: 9 }, [
  {
    id: 'isa.lead.parish',
    on: 'pickup:lead.parish',
    text: 'The Bishop! Twenty-eight pounds. Took two choirboys to lift him.',
    how: 'delighted',
  },
  {
    id: 'isa.lead.kelp',
    on: 'pickup:lead.kelp',
    text: 'They call that weight Little Enough. Nine pounds, straight to the bottom.',
    how: 'fond, respectful',
  },
  {
    id: 'isa.lead.vents',
    on: 'pickup:lead.vents',
    text: 'That’s Dumpling. Kit dropped her on his foot once. [0.5] You did, I mean.',
    how: 'laughing, then a small stumble',
  },
  { id: 'isa.leads.1', on: 'leads:1', text: 'One weight, Kit. Back to the Stair for the other.', how: 'warm' },
  { id: 'isa.leads.2', on: 'leads:2', text: 'Both weights! You can ring the bell for home at the Stair.', how: 'glad, then not' },
  { id: 'isa.leads.3', on: 'leads:3', text: 'All three weights. The line will reach the bottom now.', how: 'trying to sound practical' },
]);

// ── creatures, the first time
Story.add({ who: 'isaude', radio: 1, once: 1, needs: '!cut', pri: 7 }, [
  {
    id: 'isa.see.gleaner',
    on: 'see:gleaner',
    text: 'Watch the net overhead! Those are hands.',
    how: 'urgent, then startled',
  },
  { id: 'isa.see.mourner', on: 'see:mourner', text: 'Mind the stilts! They strike down at you.', how: 'quick' },
  { id: 'isa.see.widow', on: 'see:widow', text: 'Stay back. That lamp’s breathing.', how: 'sharp whisper' },
  { id: 'isa.see.hound', on: 'see:hound', text: 'Hounds made of rope. Watch your heels!', how: 'low, quick' },
  { id: 'isa.see.fencer', on: 'see:fencer', text: 'Watch for a flash of colour before he strikes.', how: 'listening' },
  {
    id: 'isa.see.penitent',
    on: 'see:penitent',
    text: 'Strike when it uncurls to pray.',
    how: 'low',
  },
  { id: 'isa.see.flenser', on: 'see:flenser', text: 'Get inside the reach of that pole.', how: 'quick, dry' },
  { id: 'isa.see.hollow', on: 'see:hollow', text: 'Kit? [0.4] Someone down there walks just like you.', how: 'frightened' },
  {
    id: 'isa.kill.hollow',
    on: 'kill:hollow',
    once: 1,
    text: 'We sew a name into every collar. So we know who to write to.',
    how: 'quiet, looking after the detail',
  },
]);
