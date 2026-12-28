// ───────────────────────── the Shoal of the First Fathom ─────────────────────────

// ── Isaude, walking you through it. z = metres along the pilgrim road. She cannot see any of it: she hears it through the rope, or knows it of old.
// Whatever she names here is named so that you would know it from the words alone
Story.add({ who: 'isaude', radio: 1, on: 'walk', where: 'shoal', once: 1, pri: 5 }, [
  {
    id: 'isa.shoal.saints',
    z: 20.5,
    text: 'There are stone saints along this road, holding lamps. Families put them there, to light the way for people lost at sea.',
    how: 'telling you about somewhere she is fond of',
  },
  {
    id: 'isa.shoal.sing',
    z: 6.5,
    near: 'chorister',
    pri: 6,
    now: 1,
    text: 'Can you hear singing? That’s a Chorister. They sing to keep the drowned asleep, and they’ll attack anyone who brings a light.',
    how: 'hushed, a warning',
  },
  {
    id: 'isa.shoal.choir', // you ran at the first one before she could say what it was
    on: 'shoal:two',
    needs: '!heard:isa.shoal.sing',
    pri: 6,
    text: 'Those are Choristers, and they’ll attack anyone who brings a light. Back up, and keep them all in front of you.',
    how: 'quick',
  },
  { id: 'isa.shoal.parts', on: 'shoal:two', needs: 'heard:isa.shoal.sing', pri: 6, text: 'There’s more than one! Back up, and keep them all in front of you.', how: 'quick' },
  {
    id: 'isa.shoal.bell',
    z: 43,
    needs: '!fell.hermit',
    text: 'There’s a huge bell lying across the road up ahead. A hermit’s moved into it, and he won’t let anybody past.',
    how: 'uneasy',
  },
  {
    id: 'isa.shoal.gate',
    z: 68,
    needs: '!fell.abbess',
    text: 'You’ll come to a wall of water next. It’s a door, believe it or not. Walk up to it, and it’ll open for you.',
    how: 'matter of fact',
  },
]);
Story.add({ who: 'isaude', radio: 1, where: 'shoal', once: 1, pri: 8 }, [
  {
    id: 'isa.shoal.lev',
    on: 'leviathan',
    text: 'Kit! [0.4] Something enormous just swam over your head. I felt the whole rope shake. Let’s hope it was a whale.',
    how: 'breath caught',
  },
  { id: 'isa.shoal.stopped', on: 'kill:chorister', pri: 5, text: 'The singing’s stopped. [0.5] I hope the ones it was singing to stay asleep.', how: 'relief, then a cold small thought' },
  {
    id: 'isa.hermit.start',
    on: 'boss:hermit:start',
    needs: 'heard:isa.shoal.bell',
    text: 'That’s the hermit! When he jumps at you, roll away, and hit him before he gets up.',
    how: 'sharp, quick',
  },
  {
    id: 'isa.hermit.who', // you ran up to the bell before she could say what it was
    on: 'boss:hermit:start',
    needs: '!heard:isa.shoal.bell',
    text: 'A hermit lives in that bell! When he jumps at you, roll away, and hit him before he gets up.',
    how: 'sharp, quick',
  },
  { id: 'isa.hermit.end', on: 'boss:hermit:end', seq: 1, wait: 2, text: 'You did it! [0.4] Sit down for a minute, Kit. My heart’s pounding.', how: 'gentle, out of breath herself' },
  {
    id: 'isa.hermit.after',
    on: 'boss:hermit:end',
    seq: 2,
    text: 'Did you feel that? When the bell stopped, the sea came down a little. [0.5] I think that bell was helping to hold it up.',
    how: 'uneasy',
  },
  {
    id: 'isa.ondrel.before',
    on: 'boss:abbess:before',
    seq: 1,
    text: 'This is Ondrel’s house. She’s a nurse, and she looks after the drowned. She keeps them asleep, so that they don’t suffer.',
    how: 'warm, respectful',
  },
  {
    id: 'isa.ondrel.light',
    on: 'boss:abbess:before',
    seq: 2,
    text: 'Light wakes them up. So she won’t want you in there with a lantern, but the only way on is past her.',
    how: 'sorry about it',
  },
  {
    id: 'isa.ondrel.start',
    on: 'boss:abbess:start',
    text: 'It’s your lantern she’s after, Kit. Don’t let her put it out!',
    how: 'urgent',
  },
  { id: 'isa.ondrel.phase', on: 'boss:abbess:phase', wait: 6, text: 'I can hear it in her voice, Kit. She’s frightened of you.', how: 'low' },
  {
    id: 'isa.ondrel.end',
    on: 'boss:abbess:end',
    wait: 9,
    text: 'She sat up with those people every night for nineteen years. [0.6] Go past them quietly, Kit. Don’t wake them.',
    how: 'loyal, sorry',
  },
]);

// ── Ondrel, the Hadal Abbess. A night nurse the size of a chapel. She never raises her voice
Story.add({ who: 'ondrel', where: 'shoal', pri: 9 }, [
  {
    id: 'ond.before.1',
    on: 'boss:abbess:intro',
    once: 1,
    text: 'Put your lantern out, please. I’ve only just got them all to sleep.',
    how: 'calm, courteous, enormous. To a visitor on a ward at night',
  },
  { id: 'ond.again.1', on: 'boss:abbess:again', once: 1, text: 'You’re up again, dear. Let’s get you back to bed.', how: 'mild, to a child in a doorway' },
  { id: 'ond.again.2', on: 'boss:abbess:again', text: 'Not so loud, please. You’ll wake the others.', how: 'patient' },
  { id: 'ond.again.3', on: 'boss:abbess:again', text: 'The first few nights are always hard. You’ll soon learn to sleep.', how: 'kind' },
  { id: 'ond.again.4', on: 'boss:abbess:again', text: 'Can’t you sleep? Lie down, and I’ll sit with you.', how: 'kind, tired' },
  { id: 'ond.fight.1', on: 'boss:abbess:talk', text: 'Hush. People are sleeping.', how: 'soft, very large' },
  { id: 'ond.fight.2', on: 'boss:abbess:talk', text: 'They drowned in the dark, and they were terrified. I sing to them, so that they forget.', how: 'explaining it to you, gently' },
  { id: 'ond.fight.3', on: 'boss:abbess:talk', text: 'Every time you lift that lantern, another one of them wakes up.', how: 'patient, wounded' },
  { id: 'ond.fight.4', on: 'boss:abbess:talk', text: 'You look so tired, dear. Lie down here, and I’ll sing to you too.', how: 'coaxing', needs: '!phase2' },
  { id: 'ond.phase', on: 'boss:abbess:phase', wait: 2.2, text: 'I’ve kept my eyes shut for nineteen years. [0.7] Very well. I’ll open them.', how: 'a tremor on the last word' },
  { id: 'ond.kill.1', on: 'boss:abbess:kill', text: 'There. [0.4] Now you can rest.', how: 'tucking you in' },
  { id: 'ond.kill.2', on: 'boss:abbess:kill', text: 'Go to sleep. I’ll keep the light away.', how: 'a promise' },
  {
    id: 'ond.die.1',
    on: 'boss:abbess:end',
    seq: 1,
    wait: 1.2,
    once: 1,
    text: 'I had every one of them asleep.',
    how: 'very quiet, for the first time an old woman',
  },
  {
    id: 'ond.die.2',
    on: 'boss:abbess:end',
    seq: 2,
    once: 1,
    text: 'I’ve looked after them in the dark for so long. [0.5] This is the first time I’ve seen their faces.',
    how: 'not angry. She is looking at them by your light',
  },
  { id: 'ond.die.3', on: 'boss:abbess:end', seq: 3, once: 1, text: 'Please put your lantern out when you go. [0.8] Let them sleep.', how: 'almost nothing' },
]);

// ── things written down. kind = what it is written on: post stone slate paper tag chalk brass hymn
Story.add({ who: '', on: 'read', where: 'shoal' }, [
  {
    id: 'shoal.rule',
    kind: 'stone',
    fixed: 1,
    title: 'Rope signals, cut into the foot of the beacon',
    text: 'ONE PULL: MORE ROPE.\nTWO PULLS: TALK TO ME.\nTHREE PULLS: PULL ME UP.\nIF IT ISN’T THE DIVER PULLING: CUT THE ROPE.',
  },
  {
    id: 'shoal.notches',
    kind: 'thing',
    fixed: 1,
    title: 'Notches, round the other side',
    text: 'Fourteen neat notches, one for each diver who went down.\nBelow them somebody has cut a fifteenth. The knife slipped twice.',
    then: {
      needs: 'collar',
      text: 'Fourteen neat notches, one for each diver who went down.\nYou kneel by the fifteenth. Your hand fits the cut exactly.',
    },
  },
  { id: 'shoal.tibb', kind: 'stone', title: 'On the plinth of a stone saint', text: 'SAINT TIBB\nA traveller asked him to hold this lamp for a minute.\nHe is still holding it.' },
  { id: 'shoal.face', kind: 'stone', title: 'On the plinth of a saint with no face', text: 'The family could not agree on what he had looked like, so they asked the mason to leave the face blank.' },
  { id: 'shoal.brother', kind: 'tag', title: 'Tag tied to a lamp that has gone out', text: 'For my brother, who says he knows the way home and doesn’t need a lamp.\nI’m leaving it anyway.' },
  { id: 'shoal.oil', kind: 'tag', title: 'Tag tied to a lamp that has gone out', text: 'I have paid for oil until the end of the year.\nAfter that, please ask my sister.' },
  {
    id: 'shoal.breath',
    kind: 'chalk',
    title: 'Painted small, inside a novice’s stall',
    text: 'Take turns to breathe.\nIf the singing stops, even for a moment, they start to wake up.',
  },
  {
    id: 'shoal.veils',
    kind: 'paper',
    title: 'Ondrel’s laundry list, pinned to a rib',
    text: 'Clean veils, 40.\nTorn veils, 6.\nVeils torn from the inside, 2. Please tell Mother Ondrel.',
  },
  {
    id: 'shoal.row3',
    kind: 'paper',
    title: 'A sister’s note, folded into a veil',
    text: 'The sleeper at the end of row three opened his eyes on Thursday.\nPlease sing more quietly to him tonight.',
  },
  {
    id: 'shoal.lamps',
    kind: 'chalk',
    title: 'Written on the wall in three hands',
    text: 'These lamps were put out by order of the Abbess.\nThen I lit them again.\nThen I put them out again. We can do this all year.',
  },
  { id: 'shoal.shoes', kind: 'brass', title: 'Plate beside Ondrel’s door', text: 'PLEASE TAKE YOUR SHOES OFF\nAND CARRY THEM.\nPEOPLE ARE SLEEPING.' },
  { id: 'shoal.ribs', kind: 'chalk', title: 'A shipwright’s notes, high on the bone', text: 'We could build a good roof out of these ribs.\nRib 9 is sound. Rib 10 is sound.\nRib 11 is still warm. We are not touching rib 11.' },
  {
    id: 'shoal.ned',
    kind: 'stone',
    title: 'Scratched with a nail',
    text: 'I walked nine miles today, looking for Ned.\nNed, if you read this, stay here. I’ll come back this way tomorrow.',
  },
  { id: 'shoal.slate', kind: 'slate', title: 'A child’s drawing on a slate', text: 'An arrow points up. THE SEA.\nAnother arrow points down. US.' },
  {
    id: 'shoal.houserule',
    kind: 'stone',
    title: 'First rule of Ondrel’s house',
    text: 'Never ask the sleepers who they were.\nThey have forgotten, and it upsets them to try to remember.',
  },
  { id: 'shoal.occupied', kind: 'tag', title: 'Board on a string, outside a fallen bell', text: 'SOMEBODY LIVES HERE.\nPLEASE DO NOT RING.' },
  {
    id: 'shoal.bellmark',
    kind: 'brass',
    title: 'Cast round the lip of the bell',
    text: 'TAMSIN MADE ME.\nWHILE I RING, I HOLD UP THE SEA ABOVE YOUR HEAD.',
  },
  {
    id: 'shoal.psalm',
    kind: 'hymn',
    title: 'Psalm for low water',
    text: 'Let down a rope, let down a light,\nlet down some bread, let down a chair.\nSay a few words to the dark tonight\nin case there’s someone listening there.',
  },
]);

// where they stand in the fixed first level: id, x, z, reach. when = only then
Story.fixed = {
  shoal: [
    ['shoal.rule', -0.7, 3.1, 1.15],
    ['shoal.notches', 1.9, 4.3, 1.15],
    ['shoal.tibb', -2.2, 11, 1.9],
    ['shoal.brother', 4.2, 12.6, 1.9],
    ['shoal.ned', -1.7, 18.6, 1.7],
    ['shoal.face', -2.3, 26.2, 1.9],
    ['shoal.oil', 2.4, 35.4, 1.9],
    ['shoal.row3', -3.7, 41.4, 1.9],
    ['shoal.occupied', 2.7, 48.6, 1.9],
    ['shoal.bellmark', 0, 55.5, 2.4, 'fell.hermit'],
    ['shoal.lamps', -5.9, 59.6, 2],
    ['shoal.psalm', -5.4, 67, 1.6],
    ['shoal.shoes', -4.3, 70.4, 1.5],
    ['shoal.houserule', 4.3, 70.4, 1.5],
  ],
};
