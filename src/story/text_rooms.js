// ───────────────────────── Isaude, in this room and no other ─────────────────────────
// on: room:<id of the room>. Said once, a little after you come in. She cannot see it. She can feel where things stand.

Story.add({ who: 'isaude', radio: 1, once: 1, needs: '!cut', pri: 4, wait: 1.5, where: 'parish' }, [
  {
    id: 'isa.r.nave',
    on: 'room:parish.nave',
    text: 'Nineteen empty boats came home on one tide. That roof’s made of their hulls.',
    how: 'hushed, looking up without being able to',
  },
  {
    id: 'isa.r.keelyard',
    on: 'room:parish.keelyard',
    text: 'They never finished that boat. [0.5] So she never lost anyone.',
    how: 'sorry for the boat',
  },
  {
    id: 'isa.r.square',
    on: 'room:parish.square',
    text: 'They ring that bell when a house floats off. [0.4] They never rang it for a drowned man.',
    how: 'plain',
  },
  { id: 'isa.r.nets', on: 'room:parish.nets', text: 'Keep an eye on those nets. There’s plenty of room to hide behind them.', how: 'very quiet' },
  {
    id: 'isa.r.oars',
    on: 'room:parish.oars',
    text: 'When they couldn’t find a body, they planted the man’s oar instead. [0.6] Some of them took root.',
    how: 'as a gardener might say it',
  },
  { id: 'isa.r.supper', on: 'room:parish.supper', text: 'Nine places laid for supper, and nobody there. [0.7] One of those chairs is still warm.', how: 'pleased, then unsettled' },
  { id: 'isa.r.loose', on: 'room:parish.loose', text: 'Those houses want to float up to the sea, and the ropes won’t let them. [0.5] I know the feeling.', how: 'dry, and she does not hear herself' },
  {
    id: 'isa.r.ropewalk',
    on: 'room:parish.ropewalk',
    text: 'This is where they made me. [0.7] Made my rope, I mean.',
    how: 'quite at home, then a small correction',
  },
  {
    id: 'isa.r.coats',
    on: 'room:parish.saintsrow',
    text: 'Rows of empty coats, all facing the road. [0.6] Let’s keep moving, Kit.',
    how: 'it has upset her and she cannot think why',
  },
  { id: 'isa.r.slip', on: 'room:parish.slip', text: 'They’ve got the top of the slope, Kit. Don’t fight them from below.', how: 'quick' },
  { id: 'isa.r.chandler', on: 'room:parish.chandler', text: 'The chandler here took in letters for the drowned. He always promised to deliver them.', how: 'gentle' },
  { id: 'isa.r.lodge', on: 'room:parish.lodge', text: 'The bearers wrote down everyone they buried. Even the ones nobody could name.', how: 'respect' },
]);
Story.add({ who: 'isaude', radio: 1, once: 1, needs: '!cut', pri: 4, wait: 1.5, where: 'kelp' }, [
  {
    id: 'isa.r.wayup',
    on: 'room:kelp.wayup',
    text: 'They tie their dead to the kelp here. It grows, and carries them up to the sea.',
    how: 'a whisper, out of politeness',
  },
  {
    id: 'isa.r.sleepers',
    on: 'room:kelp.sleepers',
    text: 'That’s a whole family, tied to one stalk. [0.6] There’s one empty sling, for whoever’s left.',
    how: 'touching each one, as it were',
  },
  {
    id: 'isa.r.window',
    on: 'room:kelp.window',
    text: 'Two towers, and one light passing between them to guide the boats home.',
    how: 'wistful, brisk about it',
  },
  {
    id: 'isa.r.heldstone',
    on: 'room:kelp.heldstone',
    text: 'One old root is holding that boulder up. I wouldn’t stand underneath.',
    how: 'a warning',
  },
  { id: 'isa.r.boats', on: 'room:kelp.boats', text: 'Somebody’s been sleeping under one of those boats. Look for the light.', how: 'neighbourly' },
  { id: 'isa.r.kept', on: 'room:kelp.kept', text: 'They’ve kept a lamp lit by that empty sling. [0.6] Who are they waiting for?', how: 'low' },
  { id: 'isa.r.rackyard', on: 'room:kelp.rackyard', text: 'Listen for footsteps between the drying racks.', how: 'uneasy' },
  { id: 'isa.r.shelf', on: 'room:kelp.shelf', text: 'Mind the drop. You’ll have to go round by the slope to get back up.', how: 'dry' },
  { id: 'isa.r.curtains', on: 'room:kelp.curtains', text: 'Those leaves won’t stop a blade, Kit. Don’t hide behind them.', how: 'hardly breathing' },
  { id: 'isa.r.ropes', on: 'room:kelp.ropewalk', text: 'There’s a gap in the ropes by the lamp. You can cross there.', how: 'whispered' },
  {
    id: 'isa.r.barren',
    on: 'room:kelp.barren',
    text: 'Urchins ate all the kelp here, right down to the rock. [0.5] I felt every bite.',
    how: 'rubbing an old bruise',
  },
  { id: 'isa.r.stones', on: 'room:kelp.stones', text: 'Those roots have pulled whole boulders out of the ground.', how: 'awed, wary' },
  { id: 'isa.r.falselight', on: 'room:kelp.falselight', text: 'There’s a beacon! [0.5] No, wait. That’s the light in a Mourner’s jar.', how: 'relief, then a warning' },
]);
