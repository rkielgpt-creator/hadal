// ───────────────────────── the Bight, sixty-one fathom: the end of the line ─────────────────────────
// You walk along your own rope, and the marks count down: slate, spoon, curtain, button, flannel, leather, nothing.

Story.add({ who: 'isaude', radio: 1, where: 'bight', once: 1, pri: 9 }, [
  { id: 'isa.bight.1', on: 'enter:bight', seq: 1, text: 'Sixty-one fathom. It’s flat as a plate.', how: 'cheerful. The last time she will be' },
  { id: 'isa.bight.2', on: 'bight:creak', text: 'That’s three pulls. That’s haul away. [1.4] That isn’t you.', how: 'professional, then not' },
  { id: 'isa.bight.3', on: 'see:kit', text: 'That’s Kit. [1.4] That’s Kit. [1.0] Then who have I got?', how: 'glad for half a second' },
  {
    id: 'isa.bight.4',
    on: 'kill:kit',
    wait: 4,
    text: 'I’ve been calling you that all this time. [1.6] I’m sorry. What is it really?',
    how: 'very careful, very polite',
  },
  // along the rope
  {
    id: 'isa.rope.60',
    on: 'read:bight.slate',
    wait: 2.5,
    text: 'What does it say? [1.6] You’ve gone stiff. What does it say?',
    how: 'light, and not',
  },
  { id: 'isa.rope.50', on: 'read:bight.spoon', text: 'That’s the teaspoon. [1.0] I can feel that. Why can I feel that?', how: 'startled' },
  { id: 'isa.rope.40', on: 'read:bight.curtain', text: 'That’s my curtain. That’s only just gone out.', how: 'working it through' },
  { id: 'isa.rope.30', on: 'read:bight.button', text: 'Thirty’s up here. Thirty’s up here with me.', how: 'insisting' },
  { id: 'isa.rope.20', on: 'read:bight.flannel', text: 'Let’s go back. [1.0] I’ve got Kettle on.', how: 'small, bright, begging' },
  { id: 'isa.rope.10', on: 'read:bight.leather', text: 'Ten fathom.', how: 'hardly voiced. She has stopped pretending not to know what comes next' },
  // the end in your hand. Leave five seconds of nothing first
  {
    id: 'isa.cut.1',
    on: 'cut',
    seq: 1,
    wait: 5,
    text: 'Is that the end? [2.4] I didn’t know it had an end.',
    how: 'all the warmth gone, only the voice left',
  },
  { id: 'isa.cut.2', on: 'cut', seq: 2, wait: 1.6, text: 'She cut it. [2.2] I only pulled it twice.', how: 'a child finding out it was sent away' },
  {
    id: 'isa.cut.3',
    on: 'cut',
    seq: 3,
    wait: 2,
    text: 'I haven’t got a window. [1.6] I haven’t got a chair. I don’t know where I’ve been sitting.',
    how: 'going round the room and finding it is not there',
  },
  {
    id: 'isa.cut.4',
    on: 'cut',
    seq: 4,
    wait: 2,
    text: 'They’re only what she said. I learned them. I used to say them over, after, so they’d not get lost.',
    how: 'plain',
  },
  {
    id: 'isa.cut.5',
    on: 'cut',
    seq: 5,
    wait: 1,
    text: 'Then there was somebody on the end again. And I thought, well. Say the things.',
    how: 'plain, a little ashamed',
  },
  { id: 'isa.cut.6', on: 'cut', seq: 6, wait: 1.4, text: 'I’d have told you. [1.0] Nobody told me.', how: 'exactly as sad as it is funny' },
  // silence until you pull twice, here or anywhere
  { id: 'isa.cut.two', on: 'cut:two', seq: 1, text: 'Two. [1.8] That’s talk to me. [1.4] It’s only me, though.', how: 'does not dare believe it' },
  {
    id: 'isa.cut.7',
    on: 'cut:two',
    seq: 2,
    wait: 1.5,
    text: 'I go on a long way, I think. [1.8] I think you’re standing on me.',
    how: 'wonder, coming up slowly',
  },
  { id: 'isa.cut.late', on: 'cut:late', where: '', text: 'Two. [1.2] I wasn’t sure you’d want me to.', how: 'does not dare believe it' },
  {
    id: 'isa.cut.62',
    on: 'count',
    at: 62,
    must: 1,
    where: '',
    needs: 'cut',
    text: 'Sixty-two. [1.6] I’ve never said that one before.',
    how: 'trying the shape of it',
  },
]);

Story.add({ who: '', on: 'read', where: 'bight', fixed: 1 }, [
  { id: 'bight.slate', kind: 'slate', title: 'A slate, tied in at sixty fathom', text: 'IT PULLS TWICE. IT ONLY WANTS TO TALK.\nDON’T CUT.\nKIT' },
  { id: 'bight.spoon', kind: 'thing', title: 'Fifty', text: 'A teaspoon, lashed by the neck.' },
  { id: 'bight.curtain', kind: 'thing', title: 'Forty', text: 'Yellow curtain. It has swallows on it.' },
  { id: 'bight.button', kind: 'thing', title: 'Thirty', text: 'A brass button, sewn on with six stitches.' },
  { id: 'bight.flannel', kind: 'thing', title: 'Twenty', text: 'Red flannel. Somebody has hemmed it.' },
  { id: 'bight.leather', kind: 'thing', title: 'Ten', text: 'A strip of leather with a hole in it.' },
  {
    id: 'bight.end',
    kind: 'thing',
    title: 'The end of the line',
    text: 'Barnacles have closed over it.\nUnder them it is cut, straight across, in one stroke, by somebody who kept a good knife.',
  },
]);
