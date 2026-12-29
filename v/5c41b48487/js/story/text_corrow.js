// ───────────────────────── Corrow, the Under-Ferryman. Forty metres up, talking ─────────────────────────
// A hook, a basket and a handbell come down out of the sea. You ring: once for yes, twice for no. He never looks.

Story.add({ who: 'corrow' }, [
  // the first time
  {
    id: 'cor.a1',
    text: 'Hello, Below! Don’t look up, it’s only me. Are you buying, or are you weather?',
    how: 'shouted down forty metres, cheerful as a tin tray',
  },
  {
    id: 'cor.a2',
    text: 'Buying! Corrow’s the name, ferry’s the trade. There’s no other side now, but I can take you half way.',
    how: 'delighted with the custom',
  },
  { id: 'cor.a3', text: 'What you don’t want goes up in the basket. What I don’t want comes down in it. That’s commerce.', how: 'patter' },
  { id: 'cor.a4', text: 'Don’t tell me what’s down there. If you tell me, I’ll have heard of it.', how: 'patter, too quick' },
  {
    id: 'cor.a5',
    text: 'There’s always something in it when it comes up. A button. A shell. A potato, once. [1.0] Somebody down there’s been very well brought up.',
    how: 'patter, then a real wondering',
  },
  // the errand he will not call an errand
  {
    id: 'cor.e1',
    text: 'You haven’t seen a whistle, have you? Tin. [1.2] No. Don’t say. Don’t ring. [0.8] Rope! I’ve got rope!',
    how: 'slips out. Then all the shutters come down at once',
  },
  { id: 'cor.e2', text: 'If you did, though. You’d just put it in the basket. You wouldn’t have to say anything.', how: 'low, for him' },
  // the second time
  {
    id: 'cor.b1',
    text: 'Below! I’ve had to take in a fathom of rope. Either you’ve grown or it’s come down.',
    how: 'laughing it off',
    needs: 'bells>0',
  },
  { id: 'cor.b1b', text: 'Below! That’s you, isn’t it. You’ve a very particular way of ringing.', how: 'glad' },
  { id: 'cor.b2', text: 'Lovely up here today. You can see for miles. I don’t. But you can.', how: 'patter' },
  { id: 'cor.b3', text: 'I’d a passenger once wanted to know was it deep. I said, madam, it’s a ferry, I only do across.', how: 'an old favourite' },
  {
    id: 'cor.b4',
    text: 'Licensed for eleven, this boat. Ten fares and a child, half price. [1.0] That’s eleven. That’s what eleven is.',
    how: 'arithmetic he has done too many times',
  },
  // the third
  {
    id: 'cor.c1',
    text: 'I counted them on. That’s the job, you count them on. [1.6] Twine! Beautiful twine!',
    how: 'the gap is the night it happened',
  },
  {
    id: 'cor.c2',
    text: 'She sat up the front. They do, at that age. I said, hold on to something. [1.2] You always say that. You don’t mean anything by it.',
    how: 'not patter. He has forgotten you are there',
  },
  // the whistle goes up
  {
    id: 'cor.w1',
    text: 'Heavy, coming up! What’ve you sent me, the anchor? I’ve got an',
    how: 'full patter, hauling. Stops dead in the middle of the word. Nothing after it at all',
  },
  { id: 'cor.t1', text: 'Below. [2.0] It’s Corrow. [1.6] I looked.', how: 'a different man. Tired, quite calm' },
  { id: 'cor.t2', text: 'There’s a great deal of it, isn’t there. [1.2] I’d always said there would be.', how: 'looking at it now' },
  { id: 'cor.t3', text: 'Did somebody put her somewhere? Ring, if they did.', how: 'careful with each word' },
  { id: 'cor.t4', text: 'Out of the wind?', how: 'she hated the wind. He does not say so yet' },
  {
    id: 'cor.t5',
    text: 'That’s good. She never could abide a wind. [1.6] People are good, you know. You forget, up here.',
    how: 'it helps. It actually helps',
  },
  { id: 'cor.t5b', text: 'No. [1.2] Well. You’d not lie about it. That’s something.', how: 'grateful even for that' },
  { id: 'cor.t4n', text: 'No. All right. [1.4] You’d have rung.', how: 'letting go of the last of it' },
  {
    id: 'cor.t6',
    text: 'I’ll tell you what’s odd. I can steer, now. [1.0] It’s a wonder I never hit anything.',
    how: 'the beginning of a joke, his first in years that is one',
  },
  // after he has looked
  { id: 'cor.u1', text: 'Morning, Below. I can see your light. [1.0] It’s ever so small. It’s doing ever so well.', how: 'warm, looking down' },
  { id: 'cor.u2', text: 'There’s something shining, over past the tall one. I’ve put a mark on it for you.', how: 'pleased to be of use' },
  { id: 'cor.u3', text: 'Loveday, she was called. Is called. [1.2] I say it a lot now. I’d been saving it.', how: 'simple' },
  { id: 'cor.u4', text: 'I’m only charging for ten.', how: 'dry, kind' },
  // if he is never told
  { id: 'cor.l1', text: 'You’d say, wouldn’t you? If there was ever anything. [2.0] No. Don’t.', how: 'the patter gone thin as paper' },
  { id: 'cor.l2', text: 'Good. That’s good, then. [1.4] Rope?', how: 'putting it all back up, plank by plank' },
  // over the counter
  { id: 'cor.s1', on: 'trade', text: 'That’s a good one. One owner. Careful, up to a point.', how: 'patter' },
  { id: 'cor.s2', on: 'trade', text: 'I’ll miss that. [0.6] I won’t. Sold!', how: 'patter' },
  { id: 'cor.s3', on: 'trade', text: 'Nacre! Lovely. What is it? No, don’t.', how: 'patter' },
  { id: 'cor.s4', on: 'trade', text: 'That’s robbery. I don’t say whose.', how: 'patter' },
  { id: 'cor.s5', on: 'trade', text: 'No refunds, owing to gravity.', how: 'patter' },
  { id: 'cor.x1', text: 'Safe down! Or whatever it is you’re doing.', how: 'the basket going up' },
  { id: 'cor.x2', text: 'I’ll be up here, Below. I’m always up here.', how: 'the basket going up' },
  { id: 'cor.x3', text: 'Mind how you go. I’ll keep an eye on you. [0.8] I can do that now.', how: 'the basket going up' },
]);
// said by nobody. Shown as a caption
Story.add({ who: '' }, [
  { id: 'cor.w2', on: 'caption', text: 'The basket does not come down again.' },
  { id: 'cor.t7', on: 'caption', text: 'Something small comes down in the basket, wrapped in a timetable.' },
  { id: 'cor.w3', on: 'caption', text: 'After a while, a long way up, somebody tries one note on a tin whistle, and gets it wrong.' },
]);
Story.add({ who: 'isaude', radio: 1, once: 1, pri: 5 }, [
  {
    id: 'isa.cor.1',
    on: 'talked:corrow',
    needs: '!cut !corrow.told',
    text: 'He only talks so he won’t hear anything. [0.9] I don’t know anybody like that.',
    how: 'dry, at her own expense',
  },
  { id: 'isa.cor.2', text: 'He’s stopped. [2.0] I didn’t know he could.', how: 'hushed' },
  {
    id: 'isa.cor.3',
    on: 'talked:corrow',
    needs: 'tinwhistle !corrow.told',
    text: 'There’s something in your pocket. I can feel you walking round it.',
    how: 'not a reproach',
  },
]);

{
  Story.tree.corrow = [
    {
      id: 'told',
      open: 1,
      needs: 'corrow.told !corrow.after',
      set: { 'corrow.after': 1 },
      say: ['cor.t1', 'cor.t2', 'cor.t3'],
      ask: [
        { t: 'Ring once', go: 'wind' },
        { t: 'Leave the bell alone', say: ['cor.t4n'], go: 'steer' },
      ],
    },
    {
      id: 'wind',
      say: ['cor.t4'],
      ask: [
        { t: 'Ring once. Yes', say: ['cor.t5'], go: 'steer' },
        { t: 'Ring twice. No', say: ['cor.t5b'], go: 'steer' },
      ],
    },
    { id: 'steer', say: [1.5, 'cor.t6', 1, 'cor.t7'], cue: 'corrowSees', go: 'trade' },
    { id: 'again', open: 1, needs: 'corrow.after', say: [{ any: ['cor.u1', 'cor.u2', 'cor.u3', 'cor.u4'] }], cue: 'corrowSees', go: 'trade' },
    {
      id: 'last',
      open: 1,
      needs: 'region:unsounded !corrow.told !corrow.last',
      set: { 'corrow.last': 1 },
      say: ['cor.l1'],
      ask: [
        { t: 'Put the whistle in the basket', needs: 'tinwhistle', go: 'whistle' },
        { t: 'Ring twice. No', say: ['cor.l2'], go: 'trade' },
        { t: 'Leave the bell alone', say: ['cor.l2'], go: 'trade' },
      ],
    },
    {
      id: 'first',
      open: 1,
      needs: '!corrow.met',
      set: { 'corrow.met': 1 },
      say: ['cor.a1'],
      ask: [{ t: 'Ring the bell', say: ['cor.a2', 'cor.a3', 'cor.a4'], go: 'trade' }],
    },
    {
      id: 'second',
      open: 1,
      needs: 'corrow.met !corrow.two leads>0',
      set: { 'corrow.two': 1 },
      say: [{ pick: ['cor.b1', 'cor.b1b'] }, 'cor.b3', 'cor.b4'],
      go: 'trade',
    },
    { id: 'third', open: 1, needs: 'corrow.two !corrow.three leads>1', set: { 'corrow.three': 1 }, say: ['cor.c1', 1, 'cor.c2'], go: 'trade' },
    { id: 'some', open: 1, say: [{ any: ['cor.b2', 'cor.b1b', 'cor.a5'] }], go: 'trade' },
    {
      id: 'trade',
      ask: [
        { t: 'Put the whistle in the basket', needs: 'tinwhistle !corrow.told', go: 'whistle' },
        { t: 'See what he has', cue: 'trade', go: 'bye' },
        { t: 'Send it up empty', go: 'bye' },
      ],
    },
    {
      id: 'whistle',
      set: { 'corrow.told': 1, tinwhistle: 0 },
      say: ['cor.w1', 5, 'cor.w2', 4, { cue: 'whistleWrong' }, 'cor.w3', 2, 'isa.cor.2'],
      go: 'end',
    },
    { id: 'bye', to: 'corrowBye' }, // the whistle question on the way out, once; then goodbye
    { id: 'errand', set: { 'corrow.errand': 1 }, say: ['cor.e1', 1, 'cor.e2'], go: 'end' },
  ];
}
