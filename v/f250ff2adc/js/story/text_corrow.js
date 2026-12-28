// ───────────────────────── Corrow, the Under-Ferryman. Forty metres up, talking ─────────────────────────
// A hook, a basket and a handbell come down out of the sea. You ring: once for yes, twice for no. He never looks down, and he talks so that nobody
// will ask him why. The girl with the whistle was his daughter. He says so when he has looked.

Story.add({ who: 'corrow' }, [
  // the first time
  {
    id: 'cor.a1',
    text: 'Ahoy down there! Was that my bell? I never look down, so ring it again if you’re a customer!',
    how: 'shouted down forty metres, cheerful as a tin tray',
  },
  {
    id: 'cor.a2',
    text: 'My name’s Corrow. I used to run the ferry. Now the sea’s up here, and so am I, so I sell things out of a basket.',
    how: 'delighted with the custom',
  },
  {
    id: 'cor.a3',
    text: 'I sell sinkers, little weights that you tie to your rope. Each one does something different. You pay me in nacre.',
    how: 'patter',
  },
  { id: 'cor.a4', text: 'Just don’t tell me what you can see down there. I don’t want to know. It’s a rule of mine.', how: 'patter, too quick' },
  {
    id: 'cor.a5',
    text: 'It’s a funny thing. When my basket’s empty, somebody keeps putting presents in it. Buttons. Shells. [0.5] Once it was a potato.',
    how: 'patter, then a real wondering',
  },
  // the errand he will not call an errand
  {
    id: 'cor.e1',
    text: 'Before you go, can I ask you something? I’m looking for a tin whistle. A little girl on my ferry had it.',
    how: 'the patter falters',
  },
  {
    id: 'cor.e2',
    text: 'It might be in the Drowned Parish. If you ever find it, would you send it up to me in the basket?',
    how: 'low, for him',
  },
  // The whistle can reach the player before the ferryman does.
  {
    id: 'cor.have',
    needs: 'tinwhistle',
    text: 'Before you go, can I ask you something? A little girl on my ferry had a tin whistle. If you’ve found it, would you send it up?',
    how: 'his voice drops',
  },
  // the second time
  {
    id: 'cor.b1',
    text: 'Ahoy! I’ve had to make this rope six feet shorter. Either you’ve grown, or the sea’s coming down.',
    how: 'laughing it off',
    needs: 'bells>0',
  },
  { id: 'cor.b1b', text: 'Ahoy! It’s you again. I know the way you ring by now.', how: 'glad' },
  { id: 'cor.b2', text: 'The water’s as clear as glass today. You could see right down to the bottom. [0.5] If you looked.', how: 'patter' },
  { id: 'cor.b3', text: 'A lady on my ferry once asked me how deep the sea was. “Madam,” I said, “I only go across it.”', how: 'an old favourite' },
  {
    id: 'cor.b4',
    text: 'I was halfway across on the night the sea went up. [0.7] I had eleven passengers, ten grown-ups and one little girl.',
    how: 'arithmetic he has done too many times',
  },
  // the third
  {
    id: 'cor.c1',
    text: 'I keep thinking about those eleven passengers. I counted every one of them on. [0.8] I never counted them off again.',
    how: 'the gap is the night it happened',
  },
  {
    id: 'cor.c2',
    text: 'The little girl always sat right at the front. That night I told her to hold on tight. [0.9] I always told her that.',
    how: 'not patter. He has forgotten you are there',
  },
  // the whistle goes up
  {
    id: 'cor.w1',
    text: 'Here comes the basket! Let’s see what you’ve sent me… [0.8] Oh.',
    how: 'the patter stops as he recognises the whistle',
  },
  { id: 'cor.t1', text: 'It’s Corrow. [0.9] I looked down.', how: 'a different man. Tired, quite calm' },
  {
    id: 'cor.t2',
    text: 'I can see your lantern from here. [0.8] That was Loveday’s whistle that you sent me. [0.6] She was my daughter.',
    how: 'looking at it now. He has not said that to anybody',
  },
  { id: 'cor.t3', text: 'Did anybody bury her? Ring once if they did.', how: 'careful with each word' },
  { id: 'cor.t4', text: 'Did they find her a place out of the wind? Ring once for yes, and twice for no.', how: 'she hated the wind. He does not say so yet' },
  {
    id: 'cor.t5',
    text: 'Good. She hated the wind. [0.8] People are kind. I’d forgotten that, up here on my own.',
    how: 'it helps. It actually helps',
  },
  { id: 'cor.t5b', text: 'Ah. [0.7] Well, thank you for telling me the truth.', how: 'grateful even for that' },
  { id: 'cor.t4n', text: 'It’s all right. You don’t have to answer. [0.8] I’m glad that you sent it up.', how: 'letting go of the last of it' },
  {
    id: 'cor.t6',
    text: 'Do you know, I can steer again, now that I can look down. [0.7] It’s a wonder that I never hit anything!',
    how: 'the beginning of a joke, his first in years that is one',
  },
  // after he has looked
  { id: 'cor.u1', text: 'Good morning! There’s your lantern. I’d know it anywhere now.', how: 'warm, looking down' },
  { id: 'cor.u2', text: 'There you are! I’ve been watching your light from the boat.', how: 'pleased to be of use' },
  { id: 'cor.u3', text: 'Loveday. [0.7] I say her name out loud these days. It does me good.', how: 'simple' },
  { id: 'cor.u4', text: 'Loveday always held her ticket out to me, like a proper passenger. [0.5] I never clipped it.', how: 'dry, kind' },
  // if he is never told
  { id: 'cor.l1', text: 'Did you ever find that tin whistle?', how: 'the patter gone thin as paper' },
  { id: 'cor.l2', text: 'All right. [0.8] Well, let’s see to the basket, then.', how: 'putting it all back up, plank by plank' },
  // over the counter
  { id: 'cor.s1', on: 'trade', text: 'It’s a pleasure doing business with you.', how: 'patter' },
  { id: 'cor.s2', on: 'trade', text: 'Sold! Mind your fingers in the basket.', how: 'patter' },
  { id: 'cor.s3', on: 'trade', text: 'I do love the sound of nacre in a tin.', how: 'patter' },
  { id: 'cor.s4', on: 'trade', text: 'At that price, one of us is a robber. I won’t say which.', how: 'patter' },
  { id: 'cor.s5', on: 'trade', text: 'I don’t give refunds. It’s a long way down.', how: 'patter' },
  { id: 'cor.x1', text: 'Safe travels down there!', how: 'the basket going up' },
  { id: 'cor.x2', text: 'Ring again if you need me! Look for three amber lights, one above the other.', how: 'the basket going up' },
  { id: 'cor.x3', text: 'Mind how you go! [0.6] I’ll keep an eye on your light from up here.', how: 'the basket going up' },
]);
// said by nobody. Shown as a caption
Story.add({ who: '' }, [
  { id: 'cor.w2', on: 'caption', text: 'The basket stays up. For a long time nobody speaks.' },
  { id: 'cor.t7', on: 'caption', text: 'The basket comes down. In it is a child’s ferry ticket that was never clipped, wrapped in an old timetable.' },
  { id: 'cor.w3', on: 'caption', text: 'High above you, somebody blows one shaky note on a tin whistle.' },
]);
Story.add({ who: 'isaude', radio: 1, once: 1, pri: 5 }, [
  {
    id: 'isa.cor.1',
    on: 'talked:corrow',
    needs: '!cut !corrow.told !tinwhistle',
    text: 'He’s very cheerful, isn’t he? [0.4] But his voice changed when he asked about that whistle. If you find it, take it to him.',
    how: 'amused, then thoughtful',
  },
  { id: 'isa.cor.2', text: 'I’ve never known Corrow go quiet before.', how: 'hushed' },
  {
    id: 'isa.cor.3',
    on: 'talked:corrow',
    needs: 'tinwhistle !corrow.told',
    text: 'You’ve still got his tin whistle in your pocket. [0.5] Why didn’t you give it to him?',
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
