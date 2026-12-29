// ───────────────────────── Isaude, noticing ─────────────────────────
// Things she says because of what you, in particular, have done. on: notice is tried in quiet moments; the rest follow what you read or killed.
// She says what she has noticed first, and then what she makes of it.

Story.add({ who: 'isaude', radio: 1, on: 'notice', once: 1, pri: 3 }, [
  {
    id: 'isa.n.novices',
    needs: '!cut kills.chorister>8',
    text: 'You’ve beaten a lot of Choristers by now. [0.5] They were only singing to help people sleep. I try not to think about that.',
    how: 'level, then a quiet admission',
  },
  {
    id: 'isa.n.hounds',
    needs: '!cut kills.hound>5',
    text: 'I can’t help feeling sorry for those Haul Hounds. They’re good dogs, really. They’ve just got nobody left to go home to.',
    how: 'sorry about the dogs',
  },
  {
    id: 'isa.n.mourners',
    needs: '!cut kills.mourner>3',
    text: 'It was the Mourners’ job to bury the dead. [0.5] I don’t know who’s going to do it, now that so many of them have gone.',
    how: 'a practical question',
  },
  { id: 'isa.n.rolls', needs: '!cut rolls>140', text: 'You roll around so much, Kit, that I spend half the day untwisting your rope.', how: 'dry' },
  {
    id: 'isa.n.noparry',
    needs: '!cut kills>24 !parries',
    text: 'You never use your lantern in a fight, Kit. Raise it just as a blow lands, and it’ll knock the blow aside.',
    how: 'tactful, for her',
  },
  {
    id: 'isa.n.reader',
    needs: '!cut reads>11',
    text: 'You stop to read everything you find. I wish you could read it out to me. I’d love to know what it says.',
    how: 'warm, a little envious',
  },
  {
    id: 'isa.n.fuss',
    needs: '!cut fell.abbess !deaths',
    text: 'You’ve beaten Ondrel, and you haven’t drowned once! [0.5] I’ve told the cat all about it. He’s very impressed.',
    how: 'bursting with pride',
  },
  {
    id: 'isa.n.twenty',
    needs: 'deaths>19',
    text: 'I’ve lost you twenty times now, and you’ve come back twenty times. [0.5] I only count the coming back.',
    how: 'kind',
  },
  {
    id: 'isa.n.rattle',
    needs: '!cut leads>1 heard:isa.tug.19',
    text: 'Your coat’s stopped rattling, Kit. Those lead weights must be holding it down.',
    how: 'content',
  },
  {
    id: 'isa.n.lower',
    needs: '!cut bells>1',
    text: 'That’s two bells that have stopped now, the hermit’s and Tamsin’s. I’m sure the sea’s lower than it was.',
    how: 'uneasy, then certain',
  },
  {
    id: 'isa.n.hours',
    needs: '!cut hours>1',
    text: 'We’ve been at this for hours, Kit. I wanted to oil the winch, and I can’t find the handle. [0.5] It’s always been right here.',
    how: 'comfortable, then puzzled',
  },
  {
    id: 'isa.n.walk',
    needs: '!cut leads>0',
    text: 'I’d know your step anywhere, Kit, even when you’re carrying a great lump of lead.',
    how: 'fond',
  },
  {
    id: 'isa.n.name',
    needs: 'cut reads>16',
    text: 'You’ve read so many pages down here. [0.6] Does anybody mention me?',
    how: 'hopeful, then sensible',
  },
  {
    id: 'isa.n.steer',
    needs: 'corrow.after',
    text: 'That’s Corrow’s ferry going over. He used to wander all over the place. Now that he can look down, he’s steering straight.',
    how: 'pleased for him',
  },
  {
    id: 'isa.n.wick',
    needs: 'cut wick.told',
    text: 'So Wick’s cough really was Ambrose’s. [0.5] I used to hear it from the winch-house, all the way down here.',
    how: 'wondering',
  },
  {
    id: 'isa.n.lamps',
    needs: 'cut lamps>9',
    text: 'You’ve lit more than ten beacons, and I can feel every one of them burning. [0.5] I don’t mind. They show me where you are.',
    how: 'dry, brave',
  },
]);

// ── you walked past a lamp, you came back after a night away
Story.add({ who: 'isaude', radio: 1, needs: '!cut', pri: 5 }, [
  {
    id: 'isa.passed',
    on: 'passed',
    once: 1,
    text: 'You’ve just walked past a beacon, Kit, and it isn’t lit. Go back and light it. If anything happens to you, you’ll wake up there.',
    how: 'airy, not quite hiding that it matters',
  },
  { id: 'isa.back.a', on: 'resume', pri: 8, text: 'Welcome back, Kit. I’ve kept hold of your rope the whole time.', how: 'gladder than she lets on' },
  { id: 'isa.back.b', on: 'resume', pri: 8, text: 'There you are! It’s been so quiet that I’ve been counting the threads in the rope.', how: 'mock reproach' },
  { id: 'isa.back.c', on: 'resume', pri: 8, text: 'You’re back! Good. I’ve told the cat all my stories, and he’s tired of them.', how: 'dry' },
  { id: 'isa.x.back.a', on: 'resume', needs: 'cut', pri: 8, text: 'You came back! [0.7] I’ve kept everything just where you left it.', how: 'wonder' },
  {
    id: 'isa.x.back.b',
    on: 'resume',
    needs: 'cut',
    pri: 8,
    text: 'I moved a stone while you were away. [0.5] Then I thought you might trip on it, so I put it back.',
    how: 'scrupulous',
  },
]);

// ── kinds of place, what you raise at a beacon, what you tie to the line
Story.add({ who: 'isaude', radio: 1, once: 1, pri: 3 }, [
  {
    id: 'isa.kind.vista',
    on: 'kind:vista',
    needs: '!cut',
    text: 'That’s a high place you’ve come to. You must be able to see a long way. [0.4] Don’t tell me how far, or I’ll get dizzy.',
    how: 'wanting it described',
  },
  {
    id: 'isa.x.kind.vista',
    on: 'kind:vista',
    needs: 'cut',
    text: 'All that ground you can see is me. [0.5] I had no idea that I was so big.',
    how: 'embarrassed, impressed',
  },
  {
    id: 'isa.kind.refuge',
    on: 'kind:refuge',
    needs: '!cut !wick.met',
    text: 'There’s a shelter here, and I can hear somebody moving about inside. Go in and say hello, Kit. I’ll wait.',
    how: 'neighbourly',
  },
  {
    id: 'isa.kind.treasure',
    on: 'kind:treasure',
    needs: '!cut',
    text: 'If I wanted to hide something, I’d hide it somewhere like this. Have a good look round.',
    how: 'dry',
  },
  {
    id: 'isa.kind.quiet',
    on: 'kind:quiet',
    needs: '!cut',
    text: 'It’s gone quiet. I don’t think there’s anything here that wants to hurt you, so catch your breath.',
    how: 'soft',
  },
  { id: 'isa.grow.breath', on: 'growth:breath', text: 'You’re sturdier than you were. I can feel it in the way you stand.', how: 'pleased' },
  { id: 'isa.grow.line', on: 'growth:line', text: 'You’ll be able to run and fight for longer now, before you get tired.', how: 'pleased' },
  { id: 'isa.grow.weight', on: 'growth:weight', needs: '!cut', text: 'You’re stronger, Kit. That anchor’s going to hit a lot harder now.', how: 'approving' },
  {
    id: 'isa.grow.wick',
    on: 'growth:wick',
    needs: '!cut',
    text: 'Ow! [0.3] Your lantern’s got so bright that I felt it from up here. [0.4] I didn’t know that was possible.',
    how: 'startled, then puzzled',
  },
  { id: 'isa.tie.shoe', on: 'pickup:shoe', text: 'What have you picked up? It feels like a child’s shoe. [0.6] Why is it so heavy?', how: 'the second sentence comes slowly' },
  {
    id: 'isa.tie.spoon',
    on: 'pickup:spoon',
    needs: '!cut',
    text: 'Is that a teaspoon? [0.4] Bring it home with you. We’re one short up here.',
    how: 'practical, hopeful',
  },
  {
    id: 'isa.tie.letter',
    on: 'pickup:letter',
    needs: '!cut',
    text: 'I can hear paper. If that’s somebody’s letter, don’t open it, Kit. It’s private. [0.6] Who’s it to?',
    how: 'nosy, ashamed of it',
  },
  {
    id: 'isa.tie.catbell',
    on: 'pickup:catbell',
    needs: 'cut',
    text: 'That’s the bell off Kettle’s collar. [0.5] I mean Kettle the cat. I’ve got it straight now.',
    how: 'careful, pleased to have it straight',
  },
  { id: 'isa.tie.feather', on: 'pickup:feather', needs: 'cut', text: 'You’ve picked up a feather. It’s so light that I can hardly feel it.', how: 'delighted' },
]);

// ── the first of each kind to fall. She says who it was, and finds she is sorry
Story.add({ who: 'isaude', radio: 1, once: 1, pri: 5 }, [
  {
    id: 'isa.kill.gleaner',
    on: 'kill:gleaner',
    text: 'I don’t think that net wanted to hurt you. It thought you were drowning, and it was trying to pull you out.',
    how: 'quiet',
  },
  {
    id: 'isa.kill.caulker',
    on: 'kill:caulker',
    text: 'He only wanted to keep the water out. [0.5] There’s been none to keep out for a very long time, and nobody ever went down there to tell him.',
    how: 'quiet',
  },
  {
    id: 'isa.kill.buoyman',
    on: 'kill:buoyman',
    text: 'He brought forty-one people in on that rope. They’re all written on a board in the boathouse. [0.6] He never lost anyone he had hold of.',
    how: 'quiet, proud of him',
  },
  {
    id: 'isa.kill.vigil',
    on: 'kill:vigil',
    text: 'The blue one, in the jar. [0.8] That’s one of mine. I light one every time you go down. I always wondered where they went.',
    how: 'very quiet',
  },
  {
    id: 'isa.kill.topman',
    on: 'kill:topman',
    text: 'Did you see the light in him? They used to see it on the masts before a storm. They always said it was somebody they knew. [0.7] I hope it gets there.',
    how: 'quiet, looking up',
  },
  {
    id: 'isa.kill.chapel',
    on: 'kill:chapel',
    text: 'They said they’d hold it up until the water went down. [0.8] And then I suppose nobody ever came back to tell them they could stop.',
    how: 'quiet',
  },
  {
    id: 'isa.kill.wether',
    on: 'kill:wether',
    text: 'They used to say you could never be lost on the Down, as long as you could hear him. [1.2] It’s very quiet now, isn’t it?',
    how: 'flat, listening to nothing',
  },
  {
    id: 'isa.kill.mourner',
    on: 'kill:mourner',
    text: 'Mourners carry the dead, and that one had somebody in his jar. [0.5] I hope they’ll be all right without him.',
    how: 'quiet',
  },
  {
    id: 'isa.kill.widow',
    on: 'kill:widow',
    text: 'I feel sorry for her. Her husband was lost at sea, and she only lit that lamp to bring him home.',
    how: 'plain',
  },
  {
    id: 'isa.kill.hound',
    on: 'kill:hound',
    text: 'Those dogs used to be mooring ropes, you know. Holding on tight is all they were ever taught to do.',
    how: 'sorry for them',
  },
  {
    id: 'isa.kill.fencer',
    on: 'kill:fencer',
    text: 'You got him! [0.4] They say those swordsmen never lose a fight, because nobody can see them coming.',
    how: 'impressed',
  },
  {
    id: 'isa.kill.penitent',
    on: 'kill:penitent',
    text: 'There was a person inside that shell, punishing himself for something. [0.5] I think he’s been punished enough.',
    how: 'firm',
  },
  {
    id: 'isa.kill.flenser',
    on: 'kill:flenser',
    text: 'He cut a strip off that whale every winter, to light people’s lamps. Nobody ever told him that he could stop.',
    how: 'low',
  },
  {
    id: 'isa.kill.deacon',
    on: 'kill:deacon',
    text: 'He spent years listening for that whale’s heart. [0.5] I should have told him that it had stopped.',
    how: 'sorry',
  },
  { id: 'isa.kill.unlit', on: 'kill:unlit', text: 'It was trying to be you. [0.5] It had nearly got your walk right.', how: 'fellow feeling' },
]);

// ── what you stop to read, or stand beside
Story.add({ who: 'isaude', radio: 1, once: 1, pri: 6 }, [
  {
    id: 'isa.read.rule',
    on: 'read:shoal.rule',
    needs: '!cut',
    text: 'That’s where we carved the rope signals. They’re the first thing you learn in this job.',
    how: 'fond of the job',
  },
  {
    id: 'isa.read.notches',
    on: 'read:shoal.notches',
    needs: '!cut',
    text: 'Those are my notches, one for each diver. [0.5] I felt your hand go along them, Kit. That was fifteen. I only ever cut fourteen.',
    how: 'proud of them. Then she has felt you count one more',
  },
  {
    id: 'isa.read.pegs',
    on: 'read:parish.pegs',
    needs: '!cut',
    text: 'We’ve got a row of pegs like that up here, too. Ambrose put mine lower down than the others, because I’m short.',
    how: 'chatting. She does not hear it either',
  },
  {
    id: 'isa.read.whistle',
    on: 'read:parish.whistle',
    needs: 'corrow.met !corrow.told',
    text: 'You’ve found a tin whistle! [0.4] That’s what Corrow was asking for. Send it up to him, next time you ring his bell.',
    how: 'quick, pleased',
  },
  {
    id: 'isa.read.girl',
    on: 'read:parish.girl',
    text: 'I remember hearing about that little girl. They buried her out of the wind. [0.5] I’m glad somebody thought of that.',
    how: 'quiet',
  },
  {
    id: 'isa.read.washing',
    on: 'read:kelp.washing',
    needs: '!cut',
    text: 'Your rope’s gone very heavy, Kit. Has somebody been hanging their washing on it?',
    how: 'comfortable',
  },
  {
    id: 'isa.read.needle',
    on: 'read:vents.needle',
    needs: '!cut',
    text: 'I counted the clicks. Seventy-two pounds? [0.5] That’s what the coat weighs with nobody in it, Kit. Those scales must be broken.',
    how: 'answering a silence',
  },
  {
    id: 'isa.read.kettle',
    on: 'read:any.kettle',
    needs: '!cut',
    text: 'You’ve found a kettle! [0.4] Is there any tea left in it?',
    how: 'eager',
  },
  {
    id: 'isa.x.read.kettle',
    on: 'read:any.kettle',
    needs: 'cut',
    text: 'Is that a kettle? [0.6] Has it got a tail? I still get them mixed up.',
    how: 'hardly breathing',
  },
  { id: 'isa.x.read.sign', on: 'read:unsounded.sign', text: 'That’s the first sign I ever made. Did I get it right?', how: 'modest' },
  { id: 'isa.x.read.harbour', on: 'read:unsounded.harbour', text: 'I thought there could be a harbour here one day. Is it a good place for one?', how: 'very offhand' },
  {
    id: 'isa.x.read.whaler',
    on: 'read:ossuary.whaler',
    text: 'The whale stopped singing because I spoke to her. [0.7] She was the first one who ever heard me.',
    how: 'ashamed and proud',
  },
  {
    id: 'isa.x.read.notches',
    on: 'read:shoal.notches',
    needs: 'cut collar',
    text: 'Isaude cut the last one for herself, just before she came down. [0.6] Her hand must have been shaking.',
    how: 'seeing it',
  },
]);
