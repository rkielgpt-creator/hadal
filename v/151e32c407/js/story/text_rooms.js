// ───────────────────────── Isaude, in this room and no other ─────────────────────────
// on: room:<id of the room>. Said once, a little after you come in. She cannot see it. She can feel where things stand.

Story.add({ who: 'isaude', radio: 1, once: 1, needs: '!cut', pri: 4, wait: 1.5, where: 'parish' }, [
  {
    id: 'isa.r.nave',
    on: 'room:parish.nave',
    text: 'Nineteen empty boats came home on one tide. Their hulls are the roof.',
    how: 'hushed, looking up without being able to',
  },
  {
    id: 'isa.r.keelyard',
    on: 'room:parish.keelyard',
    text: 'They never finished that boat. [0.5] She never lost a sailor.',
    how: 'sorry for the boat',
  },
  {
    id: 'isa.r.square',
    on: 'room:parish.square',
    text: 'The bell used to ring when a house floated up. [0.4] Never for a drowned man.',
    how: 'plain',
  },
  { id: 'isa.r.nets', on: 'room:parish.nets', text: 'Keep an eye on those nets. Plenty of room to hide behind them.', how: 'very quiet' },
  {
    id: 'isa.r.oars',
    on: 'room:parish.oars',
    text: 'If they couldn’t find the body, they planted an oar. [0.6] Some took root.',
    how: 'as a gardener might say it',
  },
  { id: 'isa.r.supper', on: 'room:parish.supper', text: 'Nine places set for supper. [0.7] I can still feel the warmth in one seat.', how: 'pleased, then unsettled' },
  { id: 'isa.r.loose', on: 'room:parish.loose', text: 'All those houses tugging at their moorings. I know the strain.', how: 'dry, and she does not hear herself' },
  {
    id: 'isa.r.ropewalk',
    on: 'room:parish.ropewalk',
    text: 'This is where they made me. [0.7] Made the rope, I mean.',
    how: 'quite at home, then a small correction',
  },
  {
    id: 'isa.r.coats',
    on: 'room:parish.saintsrow',
    text: 'Empty coats, all facing the road. [0.6] Let’s keep moving, Kit.',
    how: 'it has upset her and she cannot think why',
  },
  { id: 'isa.r.slip', on: 'room:parish.slip', text: 'Watch the high ground. They’ve got the slope on their side.', how: 'quick, affronted' },
  { id: 'isa.r.chandler', on: 'room:parish.chandler', text: 'The chandler took letters for the lost. Always promised to deliver them.', how: 'gentle' },
  { id: 'isa.r.lodge', on: 'room:parish.lodge', text: 'The bearers kept a record of everyone they buried. Even the ones without names.', how: 'respect' },
]);
Story.add({ who: 'isaude', radio: 1, once: 1, needs: '!cut', pri: 4, wait: 1.5, where: 'kelp' }, [
  {
    id: 'isa.r.wayup',
    on: 'room:kelp.wayup',
    text: 'They tie their dead to the kelp, Kit. The stalks carry them up to sea.',
    how: 'a whisper, out of politeness',
  },
  {
    id: 'isa.r.sleepers',
    on: 'room:kelp.sleepers',
    text: 'A whole family on one stalk. [0.6] There’s an empty sling for the last of them.',
    how: 'touching each one, as it were',
  },
  {
    id: 'isa.r.window',
    on: 'room:kelp.window',
    text: 'Two towers, one light passing between them. A welcome home for the boats.',
    how: 'wistful, brisk about it',
  },
  {
    id: 'isa.r.heldstone',
    on: 'room:kelp.heldstone',
    text: 'One tired root holding up that boulder. I wouldn’t linger underneath.',
    how: 'a warning',
  },
  { id: 'isa.r.boats', on: 'room:kelp.boats', text: 'Someone’s been sleeping under those boats. Look for the little flame.', how: 'neighbourly' },
  { id: 'isa.r.kept', on: 'room:kelp.kept', text: 'They’ve kept a lamp lit by that empty sling. [0.6] Who are they waiting for?', how: 'low' },
  { id: 'isa.r.rackyard', on: 'room:kelp.rackyard', text: 'Listen for footsteps between the drying racks.', how: 'uneasy' },
  { id: 'isa.r.shelf', on: 'room:kelp.shelf', text: 'Mind the drop. You’ll need the slope to get back up.', how: 'dry' },
  { id: 'isa.r.curtains', on: 'room:kelp.curtains', text: 'Blades go straight through those leaves, Kit.', how: 'hardly breathing' },
  { id: 'isa.r.ropes', on: 'room:kelp.ropewalk', text: 'There’s a gap in the ropes by the lamp. You can cross there.', how: 'whispered' },
  {
    id: 'isa.r.barren',
    on: 'room:kelp.barren',
    text: 'The urchins ate the kelp down to the rock. [0.5] I felt every bite.',
    how: 'rubbing an old bruise',
  },
  { id: 'isa.r.stones', on: 'room:kelp.stones', text: 'Those roots have pulled whole boulders out of the ground.', how: 'awed, wary' },
  { id: 'isa.r.falselight', on: 'room:kelp.falselight', text: 'A beacon! [0.5] Wait, Kit. That’s a mourner’s jar.', how: 'relief, then a warning' },
]);
