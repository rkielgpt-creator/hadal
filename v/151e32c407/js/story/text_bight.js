// ───────────────────────── the Bight, sixty-one fathom: the end of the line ─────────────────────────
// You walk along your own rope, and the marks count down: slate, spoon, curtain, button, flannel, leather, nothing.

Story.add({ who: 'isaude', radio: 1, where: 'bight', once: 1, pri: 9 }, [
  { id: 'isa.bight.1', on: 'enter:bight', seq: 1, text: 'Sixty-one fathoms, Kit. Level ground at last.', how: 'cheerful. The last time she will be' },
  { id: 'isa.bight.2', on: 'bight:creak', text: 'Three pulls. I’m hauling you up. [0.9] Wait. That pull wasn’t yours.', how: 'professional, then not' },
  { id: 'isa.bight.3', on: 'see:kit', text: 'Kit! [0.7] That’s Kit Sennen. [0.8] Then who’s on my line?', how: 'glad for half a second' },
  {
    id: 'isa.bight.4',
    on: 'kill:kit',
    wait: 4,
    text: 'I’ve been calling you Kit all this time. [0.8] I’m sorry. What’s your name?',
    how: 'very careful, very polite',
  },
  // along the rope
  {
    id: 'isa.rope.60',
    on: 'read:bight.slate',
    wait: 2.5,
    text: 'What’s written on that slate? [0.8] I felt you stiffen.',
    how: 'light, and not',
  },
  { id: 'isa.rope.50', on: 'read:bight.spoon', text: 'That’s my teaspoon. [0.6] How can I feel you touching it?', how: 'startled' },
  { id: 'isa.rope.40', on: 'read:bight.curtain', text: 'My yellow curtain. But I only just let it slip through my hands.', how: 'working it through' },
  { id: 'isa.rope.30', on: 'read:bight.button', text: 'That brass button marks thirty fathoms. It should be up here with me.', how: 'insisting' },
  { id: 'isa.rope.20', on: 'read:bight.flannel', text: 'Come back up, please. [0.7] I’ve got the kettle on.', how: 'small, bright, begging' },
  { id: 'isa.rope.10', on: 'read:bight.leather', text: 'Leather. [0.8] The ten-fathom mark.', how: 'hardly voiced. She has stopped pretending not to know what comes next' },
  // the end in your hand. Leave five seconds of nothing first
  {
    id: 'isa.cut.1',
    on: 'cut',
    seq: 1,
    wait: 5,
    text: 'Is that the end of the rope? [1.2] I thought I was holding it.',
    how: 'all the warmth gone, only the voice left',
  },
  { id: 'isa.cut.2', on: 'cut', seq: 2, wait: 1.6, text: 'Isaude cut the line. [1.4] I only pulled twice. I wanted to talk.', how: 'trying to understand why she was sent away' },
  {
    id: 'isa.cut.3',
    on: 'cut',
    seq: 3,
    wait: 2,
    text: 'There’s no window here. No chair. [1.2] Where have I been sitting?',
    how: 'going round the room and finding it is not there',
  },
  {
    id: 'isa.cut.4',
    on: 'cut',
    seq: 4,
    wait: 2,
    text: 'The winch-house, the kettle… I know them from her stories.',
    how: 'plain',
  },
  {
    id: 'isa.cut.5',
    on: 'cut',
    seq: 5,
    wait: 1,
    text: 'I kept saying her words so I wouldn’t forget. Then I felt you on the line.',
    how: 'plain, a little ashamed',
  },
  { id: 'isa.cut.6', on: 'cut', seq: 6, wait: 1.4, text: 'I’d have told you I wasn’t her. [1.0] I didn’t know.', how: 'barely able to finish' },
  // silence until you pull twice, here or anywhere
  { id: 'isa.cut.two', on: 'cut:two', seq: 1, text: 'Two pulls. [1.0] You still want to talk? [0.8] To me?', how: 'does not dare believe it' },
  {
    id: 'isa.cut.7',
    on: 'cut:two',
    seq: 2,
    wait: 1.5,
    text: 'I can feel your boots. [1.2] I think I’m the ground beneath you.',
    how: 'wonder, coming up slowly',
  },
  { id: 'isa.cut.late', on: 'cut:late', where: '', text: 'Two pulls. [0.8] I wasn’t sure you’d want to hear me again.', how: 'does not dare believe it' },
  {
    id: 'isa.cut.62',
    on: 'count',
    at: 62,
    must: 1,
    where: '',
    needs: 'cut',
    text: 'Sixty-two fathoms. [0.8] I’ve never counted that far before.',
    how: 'trying the shape of it',
  },
]);

Story.add({ who: '', on: 'read', where: 'bight', fixed: 1 }, [
  { id: 'bight.slate', kind: 'slate', title: 'A slate at sixty fathoms', text: 'IT PULLS TWICE. IT ONLY WANTS TO TALK.\nDON’T CUT THE LINE.\nKIT' },
  { id: 'bight.spoon', kind: 'thing', title: 'Fifty fathoms', text: 'A teaspoon tied to the rope by its narrow neck.' },
  { id: 'bight.curtain', kind: 'thing', title: 'Forty fathoms', text: 'A strip of yellow curtain, printed with swallows.' },
  { id: 'bight.button', kind: 'thing', title: 'Thirty fathoms', text: 'Six tight stitches hold a brass button to the rope.' },
  { id: 'bight.flannel', kind: 'thing', title: 'Twenty fathoms', text: 'A strip of red flannel. Someone took the trouble to hem it.' },
  { id: 'bight.leather', kind: 'thing', title: 'Ten fathoms', text: 'A leather strip, worn through at the knot.' },
  {
    id: 'bight.end',
    kind: 'thing',
    title: 'The end of the line',
    text: 'You scrape off the barnacles.\nOne clean cut, right through the rope.',
  },
]);
