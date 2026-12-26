// ───────────────────────── Isaude, in this room and no other ─────────────────────────
// on: room:<id of the room>. Said once, a little after you come in. She cannot see it. She can feel where things stand.

Story.add({ who: 'isaude', radio: 1, once: 1, needs: '!cut', pri: 4, wait: 1.5, where: 'parish' }, [
  {
    id: 'isa.r.nave',
    on: 'room:parish.nave',
    text: 'That’s nineteen boats. [1.2] That was all in the one night.',
    how: 'hushed, looking up without being able to',
  },
  {
    id: 'isa.r.keelyard',
    on: 'room:parish.keelyard',
    text: 'That one was never launched. [0.8] So she’s nobody’s house.',
    how: 'sorry for the boat',
  },
  {
    id: 'isa.r.square',
    on: 'room:parish.square',
    text: 'That bell’s for houses, when one goes up. [0.9] There’s no bell for the other thing.',
    how: 'plain',
  },
  { id: 'isa.r.nets', on: 'room:parish.nets', text: 'Count the nets. [1.4] Count them again.', how: 'very quiet' },
  {
    id: 'isa.r.oars',
    on: 'room:parish.oars',
    text: 'If there was nobody to bury they’d plant his oar. [1.0] Some of them took.',
    how: 'as a gardener might say it',
  },
  { id: 'isa.r.supper', on: 'room:parish.supper', text: 'Somebody’s laid nine places. [1.4] One of those chairs is warm.', how: 'pleased, then not' },
  { id: 'isa.r.loose', on: 'room:parish.loose', text: 'They’re all pulling. [0.9] I know how they feel.', how: 'dry, and she does not hear herself' },
  {
    id: 'isa.r.ropewalk',
    on: 'room:parish.ropewalk',
    text: 'This is where I was made. [1.2] Where it was made. The line.',
    how: 'quite at home, then a small correction',
  },
  {
    id: 'isa.r.coats',
    on: 'room:parish.saintsrow',
    text: 'Coats, with nobody in them. [1.4] Don’t stop in here, would you.',
    how: 'it has upset her and she cannot think why',
  },
  { id: 'isa.r.slip', on: 'room:parish.slip', text: 'They’re above you. I don’t like anybody above you. That’s my job.', how: 'quick, affronted' },
  { id: 'isa.r.chandler', on: 'room:parish.chandler', text: 'He took letters for people. [0.9] He’d say, I’ll see he gets it.', how: 'gentle' },
  { id: 'isa.r.lodge', on: 'room:parish.lodge', text: 'That’s the bearers’. They were always very careful with people.', how: 'respect' },
]);
Story.add({ who: 'isaude', radio: 1, once: 1, needs: '!cut', pri: 4, wait: 1.5, where: 'kelp' }, [
  {
    id: 'isa.r.wayup',
    on: 'room:kelp.wayup',
    text: 'There’s a great many people here. [1.4] They’re all going the other way.',
    how: 'a whisper, out of politeness',
  },
  {
    id: 'isa.r.sleepers',
    on: 'room:kelp.sleepers',
    text: 'That’s a family, all on the one stalk. [1.2] There’s a gap.',
    how: 'touching each one, as it were',
  },
  {
    id: 'isa.r.window',
    on: 'room:kelp.window',
    text: 'There’s one light, going over and back. [1.0] It must be nice to be waited for.',
    how: 'wistful, brisk about it',
  },
  {
    id: 'isa.r.heldstone',
    on: 'room:kelp.heldstone',
    text: 'That root’s been holding that up for years. [0.8] Don’t ask it to do anything else.',
    how: 'a warning',
  },
  { id: 'isa.r.boats', on: 'room:kelp.boats', text: 'Somebody lives under one of those. [0.7] Knock.', how: 'neighbourly' },
  { id: 'isa.r.kept', on: 'room:kelp.kept', text: 'Somebody’s kept a place. [1.4] I don’t like that one.', how: 'low' },
  { id: 'isa.r.rackyard', on: 'room:kelp.rackyard', text: 'There’s something running between the rows. [0.7] It’s enjoying itself.', how: 'uneasy' },
  { id: 'isa.r.shelf', on: 'room:kelp.shelf', text: 'You can jump down. You can’t jump up. [0.7] That’s most things.', how: 'dry' },
  { id: 'isa.r.curtains', on: 'room:kelp.curtains', text: 'There’s nobody in. [1.2] They’re being very quiet about it.', how: 'hardly breathing' },
  { id: 'isa.r.ropes', on: 'room:kelp.ropewalk', text: 'Go on your toes. Some of that rope’s asleep.', how: 'whispered' },
  {
    id: 'isa.r.barren',
    on: 'room:kelp.barren',
    text: 'Something’s eaten all of it, here. [1.0] I felt that, when it happened.',
    how: 'rubbing an old bruise',
  },
  { id: 'isa.r.stones', on: 'room:kelp.stones', text: 'There’s stones up there on strings. [0.7] You’ve a hook.', how: 'suggesting it' },
  { id: 'isa.r.falselight', on: 'room:kelp.falselight', text: 'Oh, good, there’s a lamp. Sit down a minute.', how: 'relief. She is quite wrong' },
]);
