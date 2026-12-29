



Story.add({ who: 'isaude', radio: 1, on: 'notice', once: 1, pri: 3 }, [
  {
    id: 'isa.n.novices',
    needs: '!cut kills.chorister>8',
    text: 'You\u2019ve beaten a lot of Choristers by now. [0.5] They were only singing to help people sleep. I try not to think about that.',
    how: 'level, then a quiet admission',
  },
  {
    id: 'isa.n.hounds',
    needs: '!cut kills.hound>5',
    text: 'I can\u2019t help feeling sorry for those Haul Hounds. They\u2019re good dogs, really. They\u2019ve just got nobody left to go home to.',
    how: 'sorry about the dogs',
  },
  {
    id: 'isa.n.mourners',
    needs: '!cut kills.mourner>3',
    text: 'It was the Mourners\u2019 job to bury the dead. [0.5] I don\u2019t know who\u2019s going to do it, now that so many of them have gone.',
    how: 'a practical question',
  },
  { id: 'isa.n.rolls', needs: '!cut rolls>140', text: 'You roll around so much, Kit, that I spend half the day untwisting your rope.', how: 'dry' },
  {
    id: 'isa.n.noparry',
    needs: '!cut kills>24 !parries',
    text: 'You never use your lantern in a fight, Kit. Raise it just as a blow lands, and it\u2019ll knock the blow aside.',
    how: 'tactful, for her',
  },
  {
    id: 'isa.n.reader',
    needs: '!cut reads>11',
    text: 'You stop to read everything you find. I wish you could read it out to me. I\u2019d love to know what it says.',
    how: 'warm, a little envious',
  },
  {
    id: 'isa.n.fuss',
    needs: '!cut fell.abbess !deaths',
    text: 'You\u2019ve beaten Ondrel, and you haven\u2019t drowned once! [0.5] I\u2019ve told the cat all about it. He\u2019s very impressed.',
    how: 'bursting with pride',
  },
  {
    id: 'isa.n.twenty',
    needs: 'deaths>19',
    text: 'I\u2019ve lost you twenty times now, and you\u2019ve come back twenty times. [0.5] I only count the coming back.',
    how: 'kind',
  },
  {
    id: 'isa.n.rattle',
    needs: '!cut leads>1 heard:isa.tug.19',
    text: 'Your coat\u2019s stopped rattling, Kit. Those lead weights must be holding it down.',
    how: 'content',
  },
  {
    id: 'isa.n.lower',
    needs: '!cut bells>1',
    text: 'That\u2019s two bells that have stopped now, the hermit\u2019s and Tamsin\u2019s. I\u2019m sure the sea\u2019s lower than it was.',
    how: 'uneasy, then certain',
  },
  {
    id: 'isa.n.hours',
    needs: '!cut hours>1',
    text: 'We\u2019ve been at this for hours, Kit. I wanted to oil the winch, and I can\u2019t find the handle. [0.5] It\u2019s always been right here.',
    how: 'comfortable, then puzzled',
  },
  {
    id: 'isa.n.walk',
    needs: '!cut leads>0',
    text: 'I\u2019d know your step anywhere, Kit, even when you\u2019re carrying a great lump of lead.',
    how: 'fond',
  },
  {
    id: 'isa.n.name',
    needs: 'cut reads>16',
    text: 'You\u2019ve read so many pages down here. [0.6] Does anybody mention me?',
    how: 'hopeful, then sensible',
  },
  {
    id: 'isa.n.steer',
    needs: 'corrow.after',
    text: 'That\u2019s Corrow\u2019s ferry going over. He used to wander all over the place. Now that he can look down, he\u2019s steering straight.',
    how: 'pleased for him',
  },
  {
    id: 'isa.n.wick',
    needs: 'cut wick.told',
    text: 'So Wick\u2019s cough really was Ambrose\u2019s. [0.5] I used to hear it from the winch-house, all the way down here.',
    how: 'wondering',
  },
  {
    id: 'isa.n.lamps',
    needs: 'cut lamps>9',
    text: 'You\u2019ve lit more than ten beacons, and I can feel every one of them burning. [0.5] I don\u2019t mind. They show me where you are.',
    how: 'dry, brave',
  },
]);


Story.add({ who: 'isaude', radio: 1, needs: '!cut', pri: 5 }, [
  {
    id: 'isa.passed',
    on: 'passed',
    once: 1,
    text: 'You\u2019ve just walked past a beacon, Kit, and it isn\u2019t lit. Go back and light it. If anything happens to you, you\u2019ll wake up there.',
    how: 'airy, not quite hiding that it matters',
  },
  { id: 'isa.back.a', on: 'resume', pri: 8, text: 'Welcome back, Kit. I\u2019ve kept hold of your rope the whole time.', how: 'gladder than she lets on' },
  { id: 'isa.back.b', on: 'resume', pri: 8, text: 'There you are! It\u2019s been so quiet that I\u2019ve been counting the threads in the rope.', how: 'mock reproach' },
  { id: 'isa.back.c', on: 'resume', pri: 8, text: 'You\u2019re back! Good. I\u2019ve told the cat all my stories, and he\u2019s tired of them.', how: 'dry' },
  { id: 'isa.x.back.a', on: 'resume', needs: 'cut', pri: 8, text: 'You came back! [0.7] I\u2019ve kept everything just where you left it.', how: 'wonder' },
  {
    id: 'isa.x.back.b',
    on: 'resume',
    needs: 'cut',
    pri: 8,
    text: 'I moved a stone while you were away. [0.5] Then I thought you might trip on it, so I put it back.',
    how: 'scrupulous',
  },
]);


Story.add({ who: 'isaude', radio: 1, once: 1, pri: 3 }, [
  {
    id: 'isa.kind.vista',
    on: 'kind:vista',
    needs: '!cut',
    text: 'That\u2019s a high place you\u2019ve come to. You must be able to see a long way. [0.4] Don\u2019t tell me how far, or I\u2019ll get dizzy.',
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
    text: 'There\u2019s a shelter here, and I can hear somebody moving about inside. Go in and say hello, Kit. I\u2019ll wait.',
    how: 'neighbourly',
  },
  {
    id: 'isa.kind.treasure',
    on: 'kind:treasure',
    needs: '!cut',
    text: 'If I wanted to hide something, I\u2019d hide it somewhere like this. Have a good look round.',
    how: 'dry',
  },
  {
    id: 'isa.kind.quiet',
    on: 'kind:quiet',
    needs: '!cut',
    text: 'It\u2019s gone quiet. I don\u2019t think there\u2019s anything here that wants to hurt you, so catch your breath.',
    how: 'soft',
  },
  { id: 'isa.grow.breath', on: 'growth:breath', text: 'You\u2019re sturdier than you were. I can feel it in the way you stand.', how: 'pleased' },
  { id: 'isa.grow.line', on: 'growth:line', text: 'You\u2019ll be able to run and fight for longer now, before you get tired.', how: 'pleased' },
  { id: 'isa.grow.weight', on: 'growth:weight', needs: '!cut', text: 'You\u2019re stronger, Kit. That anchor\u2019s going to hit a lot harder now.', how: 'approving' },
  {
    id: 'isa.grow.wick',
    on: 'growth:wick',
    needs: '!cut',
    text: 'Ow! [0.3] Your lantern\u2019s got so bright that I felt it from up here. [0.4] I didn\u2019t know that was possible.',
    how: 'startled, then puzzled',
  },
  { id: 'isa.tie.shoe', on: 'pickup:shoe', text: 'What have you picked up? It feels like a child\u2019s shoe. [0.6] Why is it so heavy?', how: 'the second sentence comes slowly' },
  {
    id: 'isa.tie.spoon',
    on: 'pickup:spoon',
    needs: '!cut',
    text: 'Is that a teaspoon? [0.4] Bring it home with you. We\u2019re one short up here.',
    how: 'practical, hopeful',
  },
  {
    id: 'isa.tie.letter',
    on: 'pickup:letter',
    needs: '!cut',
    text: 'I can hear paper. If that\u2019s somebody\u2019s letter, don\u2019t open it, Kit. It\u2019s private. [0.6] Who\u2019s it to?',
    how: 'nosy, ashamed of it',
  },
  {
    id: 'isa.tie.catbell',
    on: 'pickup:catbell',
    needs: 'cut',
    text: 'That\u2019s the bell off Kettle\u2019s collar. [0.5] I mean Kettle the cat. I\u2019ve got it straight now.',
    how: 'careful, pleased to have it straight',
  },
  { id: 'isa.tie.feather', on: 'pickup:feather', needs: 'cut', text: 'You\u2019ve picked up a feather. It\u2019s so light that I can hardly feel it.', how: 'delighted' },
]);


Story.add({ who: 'isaude', radio: 1, once: 1, pri: 5 }, [
  {
    id: 'isa.kill.gleaner',
    on: 'kill:gleaner',
    text: 'I don\u2019t think that net wanted to hurt you. It thought you were drowning, and it was trying to pull you out.',
    how: 'quiet',
  },
  {
    id: 'isa.kill.caulker',
    on: 'kill:caulker',
    text: 'He only wanted to keep the water out. [0.5] There\u2019s been none to keep out for a very long time, and nobody ever went down there to tell him.',
    how: 'quiet',
  },
  {
    id: 'isa.kill.buoyman',
    on: 'kill:buoyman',
    text: 'He brought forty-one people in on that rope. They\u2019re all written on a board in the boathouse. [0.6] He never lost anyone he had hold of.',
    how: 'quiet, proud of him',
  },
  {
    id: 'isa.kill.vigil',
    on: 'kill:vigil',
    text: 'The blue one, in the jar. [0.8] That\u2019s one of mine. I light one every time you go down. I always wondered where they went.',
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
    text: 'They said they\u2019d hold it up until the water went down. [0.8] And then I suppose nobody ever came back to tell them they could stop.',
    how: 'quiet',
  },
  {
    id: 'isa.kill.wether',
    on: 'kill:wether',
    text: 'They used to say you could never be lost on the Down, as long as you could hear him. [1.2] It\u2019s very quiet now, isn\u2019t it?',
    how: 'flat, listening to nothing',
  },
  {
    id: 'isa.kill.mourner',
    on: 'kill:mourner',
    text: 'Mourners carry the dead, and that one had somebody in his jar. [0.5] I hope they\u2019ll be all right without him.',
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
    text: 'There was a person inside that shell, punishing himself for something. [0.5] I think he\u2019s been punished enough.',
    how: 'firm',
  },
  {
    id: 'isa.kill.flenser',
    on: 'kill:flenser',
    text: 'He cut a strip off that whale every winter, to light people\u2019s lamps. Nobody ever told him that he could stop.',
    how: 'low',
  },
  {
    id: 'isa.kill.deacon',
    on: 'kill:deacon',
    text: 'He spent years listening for that whale\u2019s heart. [0.5] I should have told him that it had stopped.',
    how: 'sorry',
  },
  { id: 'isa.kill.unlit', on: 'kill:unlit', text: 'It was trying to be you. [0.5] It had nearly got your walk right.', how: 'fellow feeling' },
]);


Story.add({ who: 'isaude', radio: 1, once: 1, pri: 6 }, [
  {
    id: 'isa.read.rule',
    on: 'read:shoal.rule',
    needs: '!cut',
    text: 'That\u2019s where we carved the rope signals. They\u2019re the first thing you learn in this job.',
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
    text: 'We\u2019ve got a row of pegs like that up here, too. Ambrose put mine lower down than the others, because I\u2019m short.',
    how: 'chatting. She does not hear it either',
  },
  {
    id: 'isa.read.whistle',
    on: 'read:parish.whistle',
    needs: 'corrow.met !corrow.told',
    text: 'You\u2019ve found a tin whistle! [0.4] That\u2019s what Corrow was asking for. Send it up to him, next time you ring his bell.',
    how: 'quick, pleased',
  },
  {
    id: 'isa.read.girl',
    on: 'read:parish.girl',
    text: 'I remember hearing about that little girl. They buried her out of the wind. [0.5] I\u2019m glad somebody thought of that.',
    how: 'quiet',
  },
  {
    id: 'isa.read.washing',
    on: 'read:kelp.washing',
    needs: '!cut',
    text: 'Your rope\u2019s gone very heavy, Kit. Has somebody been hanging their washing on it?',
    how: 'comfortable',
  },
  {
    id: 'isa.read.needle',
    on: 'read:vents.needle',
    needs: '!cut',
    text: 'I counted the clicks. Seventy-two pounds? [0.5] That\u2019s what the coat weighs with nobody in it, Kit. Those scales must be broken.',
    how: 'answering a silence',
  },
  {
    id: 'isa.read.kettle',
    on: 'read:any.kettle',
    needs: '!cut',
    text: 'You\u2019ve found a kettle! [0.4] Is there any tea left in it?',
    how: 'eager',
  },
  {
    id: 'isa.x.read.kettle',
    on: 'read:any.kettle',
    needs: 'cut',
    text: 'Is that a kettle? [0.6] Has it got a tail? I still get them mixed up.',
    how: 'hardly breathing',
  },
  { id: 'isa.x.read.sign', on: 'read:unsounded.sign', text: 'That\u2019s the first sign I ever made. Did I get it right?', how: 'modest' },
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
