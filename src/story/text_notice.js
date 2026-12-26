// ───────────────────────── Isaude, noticing ─────────────────────────
// Things she says because of what you, in particular, have done. on: notice is tried in quiet moments; the rest follow what you read or killed.

Story.add({ who: 'isaude', radio: 1, on: 'notice', once: 1, pri: 3 }, [
  { id: 'isa.n.novices', needs: '!cut kills.chorister>8', text: 'I wish I could stop counting the choristers you’ve killed.', how: 'level, then a quiet admission' },
  {
    id: 'isa.n.hounds',
    needs: '!cut kills.hound>5',
    text: 'Those rope hounds you fought… [0.6] Do you think they’d fetch a stick?',
    how: 'dry, sorry about the dogs',
  },
  {
    id: 'isa.n.mourners',
    needs: '!cut kills.mourner>3',
    text: 'The mourners used to carry the dead. [0.5] Who’ll carry them now?',
    how: 'a practical question',
  },
  { id: 'isa.n.rolls', needs: '!cut rolls>140', text: 'You roll so often I spend half my day untwisting the line.', how: 'dry' },
  { id: 'isa.n.noparry', needs: '!cut kills>24 !parries', text: 'Try a flare just as a blow lands. Your lantern can turn it aside.', how: 'tactful, for her' },
  { id: 'isa.n.reader', needs: '!cut reads>11', text: 'You stop to read every scrap of paper. I wish you could read to me.', how: 'warm' },
  {
    id: 'isa.n.fuss',
    needs: '!cut fell.abbess !deaths',
    text: 'You beat the Abbess on your first try, Kit! [0.5] I’ve just told the cat.',
    how: 'bursting with pride',
  },
  { id: 'isa.n.twenty', needs: 'deaths>19', text: 'I’ll count the times you come back. I’d sooner remember those.', how: 'kind' },
  { id: 'isa.n.rattle', needs: '!cut leads>1 heard:isa.tug.19', text: 'Your coat hardly rattles at all with those weights on.', how: 'content' },
  { id: 'isa.n.lower', needs: '!cut bells>1', text: 'With both bells quiet, I swear the sea’s dropped a foot.', how: 'uneasy, then certain' },
  {
    id: 'isa.n.hours',
    needs: '!cut hours>1',
    text: 'Two hours already! I’d haul you up for tea if I could find the winch handle.',
    how: 'comfortable. The last part does not trouble her',
  },
  { id: 'isa.n.walk', needs: '!cut leads>0', text: 'I’d know your step in a crowd now, Kit. Even without that weight.', how: 'fond' },
  {
    id: 'isa.n.name',
    needs: 'cut reads>16',
    text: 'All those pages you’ve read… [0.6] Am I in any of them?',
    how: 'hopeful, then sensible',
  },
  {
    id: 'isa.n.steer',
    needs: 'corrow.after',
    text: 'I can feel Corrow steering again. Straight as an arrow.',
    how: 'pleased for him',
  },
  { id: 'isa.n.wick', needs: 'cut wick.told', text: 'So that cough was Wick’s. I thought it was a creak in the rope.', how: 'wondering' },
  { id: 'isa.n.lamps', needs: 'cut lamps>9', text: 'I counted ten beacons burning inside me before I lost track.', how: 'dry, brave' },
]);

// ── you walked past a lamp, you came back after a night away
Story.add({ who: 'isaude', radio: 1, needs: '!cut', pri: 5 }, [
  { id: 'isa.passed', on: 'passed', once: 1, text: 'You’ve passed an unlit beacon, Kit. We could use that light.', how: 'airy' },
  { id: 'isa.back.a', on: 'resume', pri: 8, text: 'Welcome back, Kit. I’ve kept the line warm.', how: 'gladder than she lets on' },
  { id: 'isa.back.b', on: 'resume', pri: 8, text: 'About time, Kit. I was beginning to count the threads in the rope.', how: 'mock reproach' },
  { id: 'isa.back.c', on: 'resume', pri: 8, text: 'You’re back. Good. The cat’s heard all my stories.', how: 'dry' },
  { id: 'isa.x.back.a', on: 'resume', needs: 'cut', pri: 8, text: 'You came back. [0.7] I kept the ground still for you.', how: 'wonder' },
  {
    id: 'isa.x.back.b',
    on: 'resume',
    needs: 'cut',
    pri: 8,
    text: 'I moved a stone while you were away. [0.5] I put it back.',
    how: 'scrupulous',
  },
]);

// ── kinds of place, what you raise at a beacon, what you tie to the line
Story.add({ who: 'isaude', radio: 1, once: 1, pri: 3 }, [
  { id: 'isa.kind.vista', on: 'kind:vista', needs: '!cut', text: 'How far can you see from there? I’ll bet I’d get dizzy.', how: 'wanting it described' },
  {
    id: 'isa.x.kind.vista',
    on: 'kind:vista',
    needs: 'cut',
    text: 'All that ground you can see is me. [0.5] I had no idea I was so big.',
    how: 'embarrassed, impressed',
  },
  {
    id: 'isa.kind.refuge',
    on: 'kind:refuge',
    needs: '!cut !wick.met',
    text: 'There’s shelter here, Kit. Go on in. I’ll mind the rope.',
    how: 'neighbourly',
  },
  { id: 'isa.kind.treasure', on: 'kind:treasure', needs: '!cut', text: 'Somebody hid something here. I’d have a look.', how: 'dry' },
  { id: 'isa.kind.quiet', on: 'kind:quiet', needs: '!cut', text: 'Listen to the quiet. Even the rope’s stopped humming.', how: 'soft' },
  { id: 'isa.grow.breath', on: 'growth:breath', text: 'You’re stronger. I can feel it in the way you stand.', how: 'pleased' },
  { id: 'isa.grow.line', on: 'growth:line', text: 'You’ll get your breath back quicker now.', how: 'dry' },
  { id: 'isa.grow.weight', on: 'growth:weight', needs: '!cut', text: 'I felt that anchor get heavier. I’ll need better gloves.', how: 'approving' },
  { id: 'isa.grow.wick', on: 'growth:wick', needs: '!cut', text: 'Ow! [0.3] That new wick of yours burns bright.', how: 'covering, again' },
  { id: 'isa.tie.shoe', on: 'pickup:shoe', text: 'Is that a child’s shoe? [0.6] Why’s it so heavy?', how: 'the second sentence comes slowly' },
  { id: 'isa.tie.spoon', on: 'pickup:spoon', needs: '!cut', text: 'A teaspoon? [0.4] We’ve only got five left up here.', how: 'practical, hopeful' },
  { id: 'isa.tie.letter', on: 'pickup:letter', needs: '!cut', text: 'Leave that letter shut, Kit. [0.6] Who’s it for?', how: 'nosy, ashamed of it' },
  {
    id: 'isa.tie.catbell',
    on: 'pickup:catbell',
    needs: 'cut',
    text: 'That bell belongs to Kettle. [0.5] The cat, I mean.',
    how: 'careful, pleased to have it straight',
  },
  { id: 'isa.tie.feather', on: 'pickup:feather', needs: 'cut', text: 'A feather. I can hardly feel it on the line.', how: 'delighted' },
]);

// ── the first of each kind to fall. She finds she is sorry
Story.add({ who: 'isaude', radio: 1, once: 1, pri: 5 }, [
  {
    id: 'isa.kill.gleaner',
    on: 'kill:gleaner',
    text: 'I think that net was trying to save you from drowning.',
    how: 'quiet',
  },
  { id: 'isa.kill.mourner', on: 'kill:mourner', text: 'That mourner carried a bit of the tide in a jar.', how: 'quiet' },
  {
    id: 'isa.kill.widow',
    on: 'kill:widow',
    text: 'The widow kept that lamp lit for someone who never came home.',
    how: 'plain',
  },
  { id: 'isa.kill.hound', on: 'kill:hound', text: 'Good dog. [0.5] You only did what they taught you.', how: 'to the dog' },
  { id: 'isa.kill.fencer', on: 'kill:fencer', text: 'I never did see the fencer. He’d have liked that.', how: 'dry, gentle' },
  { id: 'isa.kill.penitent', on: 'kill:penitent', text: 'I reckon that poor soul’s done enough penance.', how: 'firm' },
  { id: 'isa.kill.flenser', on: 'kill:flenser', text: 'The flenser took one strip each winter. Who’ll tell him it’s spring?', how: 'low' },
  { id: 'isa.kill.deacon', on: 'kill:deacon', text: 'That poor deacon spent years listening for a heartbeat.', how: 'sorry' },
  { id: 'isa.kill.unlit', on: 'kill:unlit', text: 'It wanted to be you. [0.5] It nearly had your walk right.', how: 'fellow feeling' },
]);

// ── what you stop to read, or stand beside
Story.add({ who: 'isaude', radio: 1, once: 1, pri: 6 }, [
  { id: 'isa.read.rule', on: 'read:shoal.rule', needs: '!cut', text: 'Those signals on the beacon are the first thing a line-tender learns.', how: 'fond of the job' },
  {
    id: 'isa.read.notches',
    on: 'read:shoal.notches',
    needs: '!cut',
    text: 'I cut fourteen notches in that stone. [0.8] Kit, I’m sure it was fourteen.',
    how: 'sure. Then she has felt you count one more',
  },
  {
    id: 'isa.read.pegs',
    on: 'read:parish.pegs',
    needs: '!cut',
    text: 'The clerk put my peg a little lower, too. I’m not tall.',
    how: 'chatting. She does not hear it either',
  },
  {
    id: 'isa.read.whistle',
    on: 'read:parish.whistle',
    needs: 'corrow.met !corrow.told',
    text: 'Corrow would know that whistle anywhere.',
    how: 'very quick, very low',
  },
  { id: 'isa.read.girl', on: 'read:parish.girl', text: 'Out of the wind. [0.6] I’m glad they thought of that.', how: 'quiet' },
  {
    id: 'isa.read.washing',
    on: 'read:kelp.washing',
    needs: '!cut',
    text: 'Your rope feels heavy, Kit. Has somebody hung washing on it?',
    how: 'comfortable',
  },
  {
    id: 'isa.read.needle',
    on: 'read:vents.needle',
    needs: '!cut',
    text: 'Five stone two? [0.5] Those scales must be wrong.',
    how: 'answering a silence',
  },
  {
    id: 'isa.read.kettle',
    on: 'read:any.kettle',
    needs: '!cut',
    text: 'Is there any tea left in that kettle?',
    how: 'eager',
  },
  { id: 'isa.x.read.kettle', on: 'read:any.kettle', needs: 'cut', text: 'That kettle… [0.6] Has it got a tail?', how: 'hardly breathing' },
  { id: 'isa.x.read.sign', on: 'read:unsounded.sign', text: 'That’s my first sign. Have I got it right?', how: 'modest' },
  { id: 'isa.x.read.harbour', on: 'read:unsounded.harbour', text: 'I thought this might be a good spot for a harbour.', how: 'very offhand' },
  {
    id: 'isa.x.read.whaler',
    on: 'read:ossuary.whaler',
    text: 'I was the one who spoke to the whale. [0.7] She was the first to hear me.',
    how: 'ashamed and proud',
  },
  {
    id: 'isa.x.read.notches',
    on: 'read:shoal.notches',
    needs: 'cut collar',
    text: 'Isaude knelt to lace her boots. She could reach that last notch then.',
    how: 'seeing it',
  },
]);
