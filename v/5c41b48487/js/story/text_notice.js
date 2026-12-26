// ───────────────────────── Isaude, noticing ─────────────────────────
// Things she says because of what you, in particular, have done. on: notice is tried in quiet moments; the rest follow what you read or killed.

Story.add({ who: 'isaude', radio: 1, on: 'notice', once: 1, pri: 3 }, [
  { id: 'isa.n.novices', needs: '!cut kills.chorister>8', text: 'That’s nine of the novices. [0.8] I only say so because I count.', how: 'level' },
  {
    id: 'isa.n.hounds',
    needs: '!cut kills.hound>5',
    text: 'You could try throwing it a stick. [0.9] I suppose you have.',
    how: 'dry, sorry about the dogs',
  },
  {
    id: 'isa.n.mourners',
    needs: '!cut kills.mourner>3',
    text: 'That’s four pall-bearers. [0.8] Who’s going to carry them?',
    how: 'a practical question',
  },
  { id: 'isa.n.rolls', needs: '!cut rolls>140', text: 'You’ve spent more of today on the floor than on your feet.', how: 'dry' },
  { id: 'isa.n.noparry', needs: '!cut kills>24 !parries', text: 'That lamp goes up, you know. As well as about.', how: 'tactful, for her' },
  { id: 'isa.n.reader', needs: '!cut reads>11', text: 'You do stop and read everything. I like that. I can’t see it, but I like it.', how: 'warm' },
  {
    id: 'isa.n.fuss',
    needs: '!cut fell.abbess !deaths',
    text: 'Nobody’s ever done that in one go. I’m not going to make a fuss. [1.4] I’m making a bit of a fuss.',
    how: 'bursting with it',
  },
  { id: 'isa.n.twenty', needs: 'deaths>19', text: 'We don’t have to count those. [0.8] I could count something else.', how: 'kind' },
  { id: 'isa.n.rattle', needs: '!cut leads>1 heard:isa.tug.19', text: 'You don’t rattle so much, with those on.', how: 'content' },
  { id: 'isa.n.lower', needs: '!cut bells>1', text: 'Is that sea lower? [1.0] It’s not me. I’m up here.', how: 'uneasy, then certain' },
  {
    id: 'isa.n.hours',
    needs: '!cut hours>1',
    text: 'You’ve been down two hours. I’d have you up for your tea, if I could find the handle.',
    how: 'comfortable. The last part does not trouble her',
  },
  { id: 'isa.n.walk', needs: '!cut leads>0', text: 'I know your step now. I’d know it in a crowd. [0.8] There’s never been a crowd.', how: 'fond' },
  {
    id: 'isa.n.name',
    needs: 'cut reads>16',
    text: 'Does it say anything about me? [1.2] No. Well, it wouldn’t know.',
    how: 'hopeful, then sensible',
  },
  {
    id: 'isa.n.steer',
    needs: 'corrow.after',
    text: 'He’s steering. I can feel him go over. [0.8] He never used to go straight.',
    how: 'pleased for him',
  },
  { id: 'isa.n.wick', needs: 'cut wick.told', text: 'I always thought that cough was part of the rope.', how: 'wondering' },
  { id: 'isa.n.lamps', needs: 'cut lamps>9', text: 'That’s ten lamps you’ve lit in me. [1.0] I can nearly see my way about.', how: 'dry, brave' },
]);

// ── you walked past a lamp, you came back after a night away
Story.add({ who: 'isaude', radio: 1, needs: '!cut', pri: 5 }, [
  { id: 'isa.passed', on: 'passed', once: 1, text: 'You’ve gone by one. [0.7] I only mention it.', how: 'airy' },
  { id: 'isa.back.a', on: 'resume', pri: 8, text: 'There you are. I’ve kept the line warm.', how: 'gladder than she lets on' },
  { id: 'isa.back.b', on: 'resume', pri: 8, text: 'You were a long time. I counted to a very big number.', how: 'mock reproach' },
  { id: 'isa.back.c', on: 'resume', pri: 8, text: 'Back, are you? Good. I’d started talking to Kettle.', how: 'dry' },
  { id: 'isa.x.back.a', on: 'resume', needs: 'cut', pri: 8, text: 'You came back. [1.0] I told everything to stop where it was.', how: 'wonder' },
  {
    id: 'isa.x.back.b',
    on: 'resume',
    needs: 'cut',
    pri: 8,
    text: 'I didn’t touch anything. [1.2] I touched one thing. I put it back.',
    how: 'scrupulous',
  },
]);

// ── kinds of place, what you raise at a beacon, what you tie to the line
Story.add({ who: 'isaude', radio: 1, once: 1, pri: 3 }, [
  { id: 'isa.kind.vista', on: 'kind:vista', needs: '!cut', text: 'What can you see? [1.8] That much?', how: 'wanting it described' },
  {
    id: 'isa.x.kind.vista',
    on: 'kind:vista',
    needs: 'cut',
    text: 'That’s all me, that is. [1.2] I’d no idea I went on so.',
    how: 'embarrassed, impressed',
  },
  {
    id: 'isa.kind.refuge',
    on: 'kind:refuge',
    needs: '!cut !wick.met',
    text: 'There’s a lamp on in there. Go in. I’ll mind the rope.',
    how: 'neighbourly',
  },
  { id: 'isa.kind.treasure', on: 'kind:treasure', needs: '!cut', text: 'Somebody’s put that there on purpose. [0.8] I’d still have it.', how: 'dry' },
  { id: 'isa.kind.quiet', on: 'kind:quiet', needs: '!cut', text: 'Nothing in here wants anything. Stop a minute.', how: 'soft' },
  { id: 'isa.grow.breath', on: 'growth:breath', text: 'There’s more of you. I can feel it on the rope.', how: 'pleased' },
  { id: 'isa.grow.line', on: 'growth:line', text: 'You’ll last longer. That’s not an instruction.', how: 'dry' },
  { id: 'isa.grow.weight', on: 'growth:weight', needs: '!cut', text: 'That’s heavier. I’ll want better gloves.', how: 'approving' },
  { id: 'isa.grow.wick', on: 'growth:wick', needs: '!cut', text: 'Brighter. [0.5] Ow. No. It’s only bright.', how: 'covering, again' },
  { id: 'isa.tie.shoe', on: 'pickup:shoe', text: 'That’s a shoe. [1.2] That’s a very small shoe.', how: 'the second sentence comes slowly' },
  { id: 'isa.tie.spoon', on: 'pickup:spoon', needs: '!cut', text: 'Is that a spoon? We’re one short.', how: 'practical, hopeful' },
  { id: 'isa.tie.letter', on: 'pickup:letter', needs: '!cut', text: 'Don’t read it out. [1.0] What does it say?', how: 'nosy, ashamed of it' },
  {
    id: 'isa.tie.catbell',
    on: 'pickup:catbell',
    needs: 'cut',
    text: 'That’s off the cat. [0.8] The one that was a cat.',
    how: 'careful, pleased to have it straight',
  },
  { id: 'isa.tie.feather', on: 'pickup:feather', needs: 'cut', text: 'What is that? It doesn’t weigh anything. [1.0] I like it.', how: 'delighted' },
]);

// ── the first of each kind to fall. She finds she is sorry
Story.add({ who: 'isaude', radio: 1, once: 1, pri: 5 }, [
  {
    id: 'isa.kill.gleaner',
    on: 'kill:gleaner',
    text: 'I think it was trying to get you out of the water. [1.2] There isn’t any water.',
    how: 'quiet',
  },
  { id: 'isa.kill.mourner', on: 'kill:mourner', text: 'It was only looking for the tide.', how: 'quiet' },
  {
    id: 'isa.kill.widow',
    on: 'kill:widow',
    text: 'She was keeping a light on for somebody. [1.0] You weren’t him. That’s all that was.',
    how: 'plain',
  },
  { id: 'isa.kill.hound', on: 'kill:hound', text: 'Good dog. [1.0] Well. He was.', how: 'to the dog' },
  { id: 'isa.kill.fencer', on: 'kill:fencer', text: 'I never did see him. [0.8] I expect he’d be relieved.', how: 'dry, gentle' },
  { id: 'isa.kill.penitent', on: 'kill:penitent', text: 'I’ll say he’d done enough. [1.0] Somebody ought to.', how: 'firm' },
  { id: 'isa.kill.flenser', on: 'kill:flenser', text: 'He only ever took what he was owed. That’s what frightened me.', how: 'low' },
  { id: 'isa.kill.deacon', on: 'kill:deacon', text: 'Such a good ear. [1.0] There was just nothing to hear.', how: 'sorry' },
  { id: 'isa.kill.unlit', on: 'kill:unlit', text: 'It wanted to be you. [1.0] It had the walk nearly right.', how: 'fellow feeling' },
]);

// ── what you stop to read, or stand beside
Story.add({ who: 'isaude', radio: 1, once: 1, pri: 6 }, [
  { id: 'isa.read.rule', on: 'read:shoal.rule', needs: '!cut', text: 'That’s the whole job, that post. The rest is tea.', how: 'fond of the job' },
  {
    id: 'isa.read.notches',
    on: 'read:shoal.notches',
    needs: '!cut',
    text: 'You’re counting my notches. There’s fourteen. [1.6] There’s fourteen.',
    how: 'sure. Then she has felt you count one more',
  },
  {
    id: 'isa.read.pegs',
    on: 'read:parish.pegs',
    needs: '!cut',
    text: 'We’ve pegs like that. One’s lower. [1.2] I’m not tall.',
    how: 'chatting. She does not hear it either',
  },
  {
    id: 'isa.read.whistle',
    on: 'read:parish.whistle',
    needs: 'corrow.met',
    text: 'Is that a whistle? [1.0] Don’t blow it. He’d hear.',
    how: 'very quick, very low',
  },
  { id: 'isa.read.girl', on: 'read:parish.girl', text: 'East wall. [1.4] Somebody thought about that.', how: 'quiet' },
  {
    id: 'isa.read.washing',
    on: 'read:kelp.washing',
    needs: '!cut',
    text: 'You’ve stopped. Is it rope? [1.0] There’s always rope.',
    how: 'comfortable',
  },
  {
    id: 'isa.read.needle',
    on: 'read:vents.needle',
    needs: '!cut',
    text: 'What’s it say? [2.0] Well, that’s wrong. They’re always wrong, those.',
    how: 'answering a silence',
  },
  {
    id: 'isa.read.kettle',
    on: 'read:any.kettle',
    needs: '!cut',
    text: 'What have you found? [1.6] You’ve gone quiet. Is it something good?',
    how: 'eager',
  },
  { id: 'isa.x.read.kettle', on: 'read:any.kettle', needs: 'cut', text: 'Is that one? [1.4] Which sort?', how: 'hardly breathing' },
  { id: 'isa.x.read.sign', on: 'read:unsounded.sign', text: 'I’d heard there were signs.', how: 'modest' },
  { id: 'isa.x.read.harbour', on: 'read:unsounded.harbour', text: 'That’s only an idea I had.', how: 'very offhand' },
  {
    id: 'isa.x.read.whaler',
    on: 'read:ossuary.whaler',
    text: 'That was me. [1.4] That was the first thing I ever said to anybody.',
    how: 'ashamed and proud',
  },
  {
    id: 'isa.x.read.notches',
    on: 'read:shoal.notches',
    needs: 'collar',
    text: 'She did her own. [1.0] She’d have been doing up her boots.',
    how: 'seeing it',
  },
]);
