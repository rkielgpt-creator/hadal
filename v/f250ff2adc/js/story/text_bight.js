// ───────────────────────── the Bight, sixty-one fathom: the end of the rope ─────────────────────────
// Your own rope lies along the ground here, and the marks on it count down: slate, spoon, curtain, button, flannel, leather, and then the cut end.
// This is where the voice finds out that it isn't Isaude. It says what it notices, one thing at a time, so that nobody has to guess

Story.add({ who: 'isaude', radio: 1, where: 'bight', once: 1, pri: 9 }, [
  { id: 'isa.bight.1', on: 'enter:bight', seq: 1, text: 'Sixty-one fathoms, Kit. The ground’s flat here, so you can catch your breath.', how: 'cheerful. The last time she will be' },
  {
    id: 'isa.bight.2',
    on: 'bight:creak',
    text: 'Three pulls! All right, I’ll bring you up. [0.9] Wait. That wasn’t you, was it? Somebody else just pulled your rope.',
    how: 'professional, then not',
  },
  {
    id: 'isa.bight.3',
    on: 'see:kit',
    text: 'That’s Kit! [0.7] That’s Kit Sennen over there, I’d know his step anywhere. [0.8] But if that’s Kit, who are you?',
    how: 'glad for half a second',
  },
  {
    id: 'isa.bight.4',
    on: 'kill:kit',
    wait: 4,
    text: 'I’ve called you Kit all this time, and you’re not Kit. [0.8] I’m so sorry. What’s your name?',
    how: 'very careful, very polite',
  },
  // along the rope
  { id: 'isa.rope.60', on: 'read:bight.slate', wait: 2.5, text: 'You’ve stopped. Did you find something? [0.8] What does it say?', how: 'light, and not' },
  {
    id: 'isa.rope.50',
    on: 'read:bight.spoon',
    text: 'That’s my teaspoon, from the fifty-fathom mark! [0.6] But that ought to be high up over your head. Why’s it lying on the ground?',
    how: 'startled',
  },
  {
    id: 'isa.rope.40',
    on: 'read:bight.curtain',
    text: 'And that’s the strip of yellow curtain, from forty. [0.6] Your rope can’t be lying on the ground. I’ve got hold of it. I can feel it.',
    how: 'working it through',
  },
  {
    id: 'isa.rope.30',
    on: 'read:bight.button',
    text: 'My father’s brass button, from thirty. [0.6] You’re walking along your rope towards me. You must be very close.',
    how: 'insisting',
  },
  { id: 'isa.rope.20', on: 'read:bight.flannel', text: 'Please don’t go any further. [0.7] Come back up, and I’ll put the kettle on.', how: 'small, bright, begging' },
  {
    id: 'isa.rope.10',
    on: 'read:bight.leather',
    text: 'That’s the leather, from ten fathoms. [0.8] After that there’s only the winch, and me.',
    how: 'hardly voiced. She has stopped pretending not to know what comes next',
  },
  // the end in your hand. Leave five seconds of nothing first
  {
    id: 'isa.cut.1',
    on: 'cut',
    seq: 1,
    wait: 5,
    text: 'Is that the other end of your rope? [1.2] It can’t be. I’m holding the other end of your rope.',
    how: 'all the warmth gone, only the voice left',
  },
  {
    id: 'isa.cut.2',
    on: 'cut',
    seq: 2,
    wait: 1.6,
    text: 'It’s been cut. [1.0] Isaude cut it. I remember now. I pulled it twice, because I wanted her to talk to me, and she cut it.',
    how: 'trying to understand why she was sent away',
  },
  {
    id: 'isa.cut.3',
    on: 'cut',
    seq: 3,
    wait: 2,
    text: 'I’m not in the winch-house, am I? [1.0] I can’t find the window. I can’t find the chair.',
    how: 'going round the room and finding it is not there',
  },
  {
    id: 'isa.cut.4',
    on: 'cut',
    seq: 4,
    wait: 2,
    text: 'I’ve never seen them. Isaude used to tell Kit about them, and I listened in on the rope.',
    how: 'plain',
  },
  {
    id: 'isa.cut.5',
    on: 'cut',
    seq: 5,
    wait: 1,
    text: 'When she stopped talking, I said her words over and over, so that I wouldn’t forget them. In the end I thought that I was her.',
    how: 'plain, a little ashamed',
  },
  { id: 'isa.cut.6', on: 'cut', seq: 6, wait: 1.4, text: 'I wasn’t lying to you. [1.0] I didn’t know.', how: 'barely able to finish' },
  // silence until you pull twice, here or anywhere
  {
    id: 'isa.cut.two',
    on: 'cut:two',
    seq: 1,
    text: 'Two pulls. [1.0] That means “talk to me”. [0.8] Do you still want me to? Even though I’m not her?',
    how: 'does not dare believe it',
  },
  {
    id: 'isa.cut.7',
    on: 'cut:two',
    seq: 2,
    wait: 1.5,
    text: 'I can feel your boots. I always could. [1.2] I think I’m the ground that you’re standing on.',
    how: 'wonder, coming up slowly',
  },
  { id: 'isa.cut.late', on: 'cut:late', where: '', text: 'Two pulls. [0.8] I wasn’t sure that you’d ever want to talk to me again.', how: 'does not dare believe it' },
  {
    id: 'isa.cut.62',
    on: 'count',
    at: 62,
    must: 1,
    where: '',
    needs: 'cut',
    text: 'Sixty-two fathoms. [0.8] Isaude never got past sixty-one. From here on, I’m counting by myself.',
    how: 'trying the shape of it',
  },
]);

Story.add({ who: '', on: 'read', where: 'bight', fixed: 1 }, [
  {
    id: 'bight.slate',
    kind: 'slate',
    title: 'Kit’s slate, tied on at sixty fathoms',
    text: 'ISAUDE, SOMETHING DOWN HERE HAS HOLD OF MY ROPE.\nIT KEEPS PULLING TWICE. IT ONLY WANTS TO TALK.\nPLEASE DON’T CUT THE ROPE.\nKIT',
  },
  { id: 'bight.spoon', kind: 'thing', title: 'The fifty-fathom mark on your rope', text: 'A teaspoon, tied on by its neck.' },
  { id: 'bight.curtain', kind: 'thing', title: 'The forty-fathom mark on your rope', text: 'A strip of yellow curtain, with swallows printed on it.' },
  { id: 'bight.button', kind: 'thing', title: 'The thirty-fathom mark on your rope', text: 'A brass button, sewn on with six tight stitches.' },
  { id: 'bight.flannel', kind: 'thing', title: 'The twenty-fathom mark on your rope', text: 'A strip of red flannel. Somebody took the trouble to hem it.' },
  { id: 'bight.leather', kind: 'thing', title: 'The ten-fathom mark on your rope', text: 'A strip of leather, worn thin where it’s tied on.' },
  {
    id: 'bight.end',
    kind: 'thing',
    title: 'The other end of your rope',
    text: 'It isn’t tied to a winch. It isn’t tied to anything, and nobody is holding it.\nIt was cut through with a knife, so long ago that barnacles have grown over the end.',
  },
]);
