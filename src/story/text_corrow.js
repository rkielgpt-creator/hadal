// ───────────────────────── Corrow, the Under-Ferryman. Forty metres up, talking ─────────────────────────
// A hook, a basket and a handbell come down out of the sea. You ring: once for yes, twice for no. He never looks.

Story.add({ who: 'corrow' }, [
  // the first time
  {
    id: 'cor.a1',
    text: 'Ahoy down there! Is that a customer on my bell? Give it another ring if you can hear me.',
    how: 'shouted down forty metres, cheerful as a tin tray',
  },
  {
    id: 'cor.a2',
    text: 'Corrow, ferryman. I used to take people across. Now the sea’s up here, I let down a basket and trade.',
    how: 'delighted with the custom',
  },
  { id: 'cor.a3', text: 'I sell sinkers. Lucky weights! Tie one to your rope and you’ll feel the difference. I take nacre, and I buy them too.', how: 'patter' },
  { id: 'cor.a4', text: 'Just don’t tell me what you see down there. I make a point of never looking down.', how: 'patter, too quick' },
  {
    id: 'cor.a5',
    text: 'Someone keeps leaving me things in the basket. Buttons, shells. [0.5] A potato, once.',
    how: 'patter, then a real wondering',
  },
  // the errand he will not call an errand
  {
    id: 'cor.e1',
    text: 'Before you go, I’m looking for a little tin whistle. A girl on my ferry had it.',
    how: 'the patter falters',
  },
  { id: 'cor.e2', text: 'If you find it in the Drowned Parish, send it up in my basket. That’s all I ask.', how: 'low, for him' },
  // The whistle can reach the player before the ferryman does.
  {
    id: 'cor.have',
    needs: 'tinwhistle',
    text: 'A girl on my last ferry had a tin whistle. If you’ve found it, send it up.',
    how: 'his voice drops',
  },
  // the second time
  {
    id: 'cor.b1',
    text: 'I’ve had to shorten the rope a fathom. Either you’ve grown or the sea’s come down.',
    how: 'laughing it off',
    needs: 'bells>0',
  },
  { id: 'cor.b1b', text: 'Ahoy! I’d know that ring anywhere.', how: 'glad' },
  { id: 'cor.b2', text: 'Clear as glass up here. You could see all the way to the bottom. [0.5] If you looked.', how: 'patter' },
  { id: 'cor.b3', text: 'Had a lady ask how deep it was once. “Madam,” I said, “I only do across.”', how: 'an old favourite' },
  {
    id: 'cor.b4',
    text: 'My last crossing, the night the sea rose, I had ten full fares and one half. [0.7] Eleven people. I counted.',
    how: 'arithmetic he has done too many times',
  },
  // the third
  {
    id: 'cor.c1',
    text: 'Eleven people, that last night. I counted every one of them aboard. [0.8] I never counted them off.',
    how: 'the gap is the night it happened',
  },
  {
    id: 'cor.c2',
    text: 'The little girl sat up front. “Hold on tight,” I told her. [0.9] You say that to every child.',
    how: 'not patter. He has forgotten you are there',
  },
  // the whistle goes up
  {
    id: 'cor.w1',
    text: 'Up she comes! Let’s see what you’ve sent me this time… [0.8] Oh.',
    how: 'the patter stops as he recognises the whistle',
  },
  { id: 'cor.t1', text: 'It’s Corrow. [0.9] I looked down.', how: 'a different man. Tired, quite calm' },
  { id: 'cor.t2', text: 'I can see your lamp from here. [0.8] That was Loveday’s whistle you sent up.', how: 'looking at it now' },
  { id: 'cor.t3', text: 'Did anyone bury her? Ring once if you know they did.', how: 'careful with each word' },
  { id: 'cor.t4', text: 'Was she out of the wind?', how: 'she hated the wind. He does not say so yet' },
  {
    id: 'cor.t5',
    text: 'Good. She hated the wind. [0.8] People are kind. You forget that up here.',
    how: 'it helps. It actually helps',
  },
  { id: 'cor.t5b', text: 'Ah. [0.7] Thank you for telling me.', how: 'grateful even for that' },
  { id: 'cor.t4n', text: 'You don’t have to answer. [0.8] I’m glad you sent it up.', how: 'letting go of the last of it' },
  {
    id: 'cor.t6',
    text: 'Funny thing. Now I can look down, I can steer again. [0.7] Wonder I never hit anything.',
    how: 'the beginning of a joke, his first in years that is one',
  },
  // after he has looked
  { id: 'cor.u1', text: 'Morning! There’s your lamp. I could pick it out of a hundred now.', how: 'warm, looking down' },
  { id: 'cor.u2', text: 'There you are. I’ve been following your light from the boat.', how: 'pleased to be of use' },
  { id: 'cor.u3', text: 'Loveday. [0.7] I say her name out loud these days. It’s good to hear it again.', how: 'simple' },
  { id: 'cor.u4', text: 'Loveday always had her fare ready. [0.5] I never did take it.', how: 'dry, kind' },
  // if he is never told
  { id: 'cor.l1', text: 'Did you ever find that little tin whistle?', how: 'the patter gone thin as paper' },
  { id: 'cor.l2', text: 'All right. [0.8] Best see to the basket, then.', how: 'putting it all back up, plank by plank' },
  // over the counter
  { id: 'cor.s1', on: 'trade', text: 'A pleasure doing business with you.', how: 'patter' },
  { id: 'cor.s2', on: 'trade', text: 'Sold! Mind your fingers.', how: 'patter' },
  { id: 'cor.s3', on: 'trade', text: 'Nothing like the rattle of nacre.', how: 'patter' },
  { id: 'cor.s4', on: 'trade', text: 'Daylight robbery. I won’t say who robbed whom.', how: 'patter' },
  { id: 'cor.s5', on: 'trade', text: 'No refunds, owing to gravity.', how: 'patter' },
  { id: 'cor.x1', text: 'Safe travels down there!', how: 'the basket going up' },
  { id: 'cor.x2', text: 'Ring again if you need me. Look for three amber lights at the landing.', how: 'the basket going up' },
  { id: 'cor.x3', text: 'Mind how you go. [0.6] I’ll keep an eye on that lamp of yours.', how: 'the basket going up' },
]);
// said by nobody. Shown as a caption
Story.add({ who: '' }, [
  { id: 'cor.w2', on: 'caption', text: 'The basket stays up. The bell hangs still.' },
  { id: 'cor.t7', on: 'caption', text: 'The basket returns. Inside, wrapped in a timetable, is a child’s unclipped ticket.' },
  { id: 'cor.w3', on: 'caption', text: 'High above you, a tin whistle sounds a single, shaky note.' },
]);
Story.add({ who: 'isaude', radio: 1, once: 1, pri: 5 }, [
  {
    id: 'isa.cor.1',
    on: 'talked:corrow',
    needs: '!cut !corrow.told !tinwhistle',
    text: 'He talks so he won’t have to listen. [0.6] I do that too, don’t I?',
    how: 'dry, at her own expense',
  },
  { id: 'isa.cor.2', text: 'I’ve never heard Corrow go quiet before.', how: 'hushed' },
  {
    id: 'isa.cor.3',
    on: 'talked:corrow',
    needs: 'tinwhistle !corrow.told',
    text: 'I can feel that tin whistle knocking against your coat. [0.5] You never gave it to him.',
    how: 'not a reproach',
  },
]);

{
  const welcome = ['cor.a2', 'cor.a3', 'cor.a4'];
  Story.tree.corrow = [
    {
      id: 'told',
      open: 1,
      needs: 'corrow.told !corrow.after',
      set: { 'corrow.after': 1 },
      say: ['cor.t1', 'cor.t2', 'cor.t3'],
      ask: [
        { t: 'Ring once for yes', go: 'wind' },
        { t: 'Stay silent', say: ['cor.t4n'], go: 'steer' },
      ],
    },
    {
      id: 'wind',
      say: ['cor.t4'],
      ask: [
        { t: 'Ring once for yes', say: ['cor.t5'], go: 'steer' },
        { t: 'Ring twice for no', say: ['cor.t5b'], go: 'steer' },
      ],
    },
    { id: 'steer', say: ['cor.t6', 'cor.t7'], cue: 'corrowSees', go: 'trade' },
    { id: 'again', open: 1, needs: 'corrow.after', say: [{ any: ['cor.u1', 'cor.u2', 'cor.u3', 'cor.u4'] }], cue: 'corrowSees', go: 'trade' },
    {
      id: 'last',
      open: 1,
      needs: 'region:unsounded corrow.met !corrow.told !corrow.last',
      set: { 'corrow.last': 1 },
      say: ['cor.l1'],
      ask: [
        { t: 'Put the whistle in the basket', needs: 'tinwhistle', go: 'whistle' },
        { t: 'Ring twice for no', say: ['cor.l2'], go: 'trade' },
        { t: 'Stay silent', say: ['cor.l2'], go: 'trade' },
      ],
    },
    {
      id: 'first',
      open: 1,
      needs: '!corrow.met',
      set: { 'corrow.met': 1 },
      say: ['cor.a1'],
      ask: [
        { t: 'Ring the bell', needs: '!tinwhistle', say: welcome, go: 'trade' },
        { t: 'Ring the bell', needs: 'tinwhistle', set: { 'corrow.errand': 1 }, say: [...welcome, 'cor.have'], go: 'trade' },
      ],
    },
    {
      id: 'second',
      open: 1,
      needs: 'corrow.met !corrow.two leads>0',
      set: { 'corrow.two': 1 },
      say: [{ pick: ['cor.b1', 'cor.b1b'] }, 'cor.b3', 'cor.b4'],
      go: 'trade',
    },
    { id: 'third', open: 1, needs: 'corrow.two !corrow.three leads>1', set: { 'corrow.three': 1 }, say: ['cor.c1', 'cor.c2'], go: 'trade' },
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
      say: ['cor.w1', 'cor.w2', { cue: 'whistleWrong' }, 'cor.w3', 'isa.cor.2'],
      go: 'end',
    },
    { id: 'bye', to: 'corrowBye' }, // the whistle question on the way out, once; then goodbye
    { id: 'errand', set: { 'corrow.errand': 1 }, say: ['cor.e1', 'cor.e2'], go: 'end' },
  ];
}
