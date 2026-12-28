// ───────────────────────── Isaude, in this room and no other ─────────────────────────
// on: room:<id of the room>. Said once, a little after you come in. She cannot see it. She knows it from the divers who went there before you, so
// she tells you what the place is and what it was for, or what to look out for. The words have to make sense to somebody who only hears them.
// warn: 1 marks a warning, which is no use once the fight is over. Everything else waits until there is time to listen

Story.add({ who: 'isaude', radio: 1, once: 1, needs: '!cut', pri: 4, wait: 1.5, where: 'parish' }, [
  {
    id: 'isa.r.nave',
    on: 'room:parish.nave',
    text: 'One morning, nineteen boats came home with nobody in them. The Parish made their church out of the hulls.',
    how: 'hushed, telling you about it',
  },
  {
    id: 'isa.r.keelyard',
    on: 'room:parish.keelyard',
    text: 'This was the boatyard. There’s still a boat here, half built. [0.5] At least nobody ever drowned in her.',
    how: 'sorry for the boat',
  },
  {
    id: 'isa.r.square',
    on: 'room:parish.square',
    text: 'This is the village square. The houses are boats, so now and then one floats away. They ring the bells on that mast when it happens.',
    how: 'plain, a little amused',
  },
  {
    id: 'isa.r.nets',
    warn: 1,
    on: 'room:parish.nets',
    text: 'They hung their fishing nets up to dry here, and never took them down. Be careful. Something could be hiding behind them.',
    how: 'very quiet',
  },
  {
    id: 'isa.r.oars',
    on: 'room:parish.oars',
    text: 'This is the graveyard. If a man was never found, they stood his oar in the ground instead. [0.5] Some of the oars have taken root.',
    how: 'gentle, as a gardener might say it',
  },
  {
    id: 'isa.r.supper',
    on: 'room:parish.supper',
    text: 'There’s a table here, laid for nine. It’s for a crew that never came home. [0.5] Somebody still lays it every night.',
    how: 'touched',
  },
  {
    id: 'isa.r.loose',
    on: 'room:parish.loose',
    text: 'The houses here are boats, so they want to float up to the sea. They have to be tied down, like balloons.',
    how: 'amused by it',
  },
  {
    id: 'isa.r.ropewalk',
    on: 'room:parish.ropewalk',
    text: 'This is the ropewalk, where they made rope. It’s where I was made. [0.6] My rope, I mean! It’s where my rope was made.',
    how: 'quite at home, then a small correction',
  },
  {
    id: 'isa.r.coats',
    on: 'room:parish.saintsrow',
    text: 'These coats belonged to people who never came home. Their families hung them by the road, in case they come back cold.',
    how: 'gentle. It has upset her',
  },
  {
    id: 'isa.r.slip',
    warn: 1,
    on: 'room:parish.slip',
    text: 'There’s a slope here, and they’re at the top of it. Get up there quickly, Kit. Don’t fight them from below.',
    how: 'quick',
  },
  {
    id: 'isa.r.chandler',
    on: 'room:parish.chandler',
    text: 'This was a shop for rope and lamp oil. People left letters here too, for the drowned. The owner promised to deliver them.',
    how: 'gentle',
  },
  {
    id: 'isa.r.lodge',
    on: 'room:parish.lodge',
    text: 'This is where the Mourners lived. They carried the dead to their graves, and wrote down every name in a book.',
    how: 'respect',
  },
]);
Story.add({ who: 'isaude', radio: 1, once: 1, needs: '!cut', pri: 4, wait: 1.5, where: 'kelp' }, [
  {
    id: 'isa.r.wayup',
    on: 'room:kelp.wayup',
    text: 'This is how they bury people here. They tie them to the kelp, and as it grows, it carries them up to the sea.',
    how: 'a whisper, out of politeness',
  },
  {
    id: 'isa.r.sleepers',
    on: 'room:kelp.sleepers',
    text: 'There’s a whole family buried here, all tied to the same stalk. [0.5] They left one sling empty, for the one who’s still alive.',
    how: 'gentle',
  },
  {
    id: 'isa.r.window',
    on: 'room:kelp.window',
    needs: '!cut !lead.kelp',
    text: 'There’s a gap in the kelp here. You should be able to see two towers through it. That’s where the sisters live.',
    how: 'pleased. You are on the right road',
  },
  {
    id: 'isa.r.heldstone',
    on: 'room:kelp.heldstone',
    text: 'There’s something underneath that boulder, but only one old root is holding it up. If you go in for it, be quick.',
    how: 'a warning',
  },
  {
    id: 'isa.r.boats',
    on: 'room:kelp.boats',
    text: 'There are some old boats here, lying upside down. People shelter under them. If you see a light, go and have a look.',
    how: 'neighbourly',
  },
  {
    id: 'isa.r.kept',
    on: 'room:kelp.kept',
    text: 'Somebody keeps a lamp burning here. [0.5] I think they’re waiting for a person who never came back.',
    how: 'low',
  },
  {
    id: 'isa.r.rackyard',
    warn: 1,
    on: 'room:kelp.rackyard',
    text: 'This is where they dry the kelp. You won’t be able to see far between the racks, so listen for footsteps.',
    how: 'uneasy',
  },
  {
    id: 'isa.r.shelf',
    on: 'room:kelp.shelf',
    text: 'Mind the drop, Kit. If you jump down, you’ll have to go round by the slope to get back up.',
    how: 'practical',
  },
  {
    id: 'isa.r.curtains',
    warn: 1,
    on: 'room:kelp.curtains',
    text: 'The kelp hangs down like curtains here. You can hide behind it, but it won’t stop a blade.',
    how: 'hardly breathing',
  },
  {
    id: 'isa.r.ropes',
    on: 'room:kelp.ropewalk',
    text: 'There’s a wall of ropes down the middle here. Look for the lamp. There’s a gap beside it.',
    how: 'whispered',
  },
  {
    id: 'isa.r.barren',
    on: 'room:kelp.barren',
    text: 'Sea urchins have eaten all the kelp here, right down to the rock. [0.5] I felt every bite. [0.6] Now, why did I say that?',
    how: 'telling you, then surprised at herself',
  },
  {
    id: 'isa.r.stones',
    on: 'room:kelp.stones',
    text: 'The kelp has lifted whole boulders off the ground here. They’re hanging over your head. Your anchor could bring one down.',
    how: 'awed, then practical',
  },
  {
    id: 'isa.r.falselight',
    warn: 1,
    on: 'room:kelp.falselight',
    text: 'That light isn’t a beacon, Kit. It’s a Mourner’s lamp. He’s lying across the road. [0.4] Careful. He might get up.',
    how: 'a warning',
  },
]);
Story.add({ who: 'isaude', radio: 1, once: 1, needs: '!cut', pri: 4, wait: 1.5, where: 'vents' }, [
  {
    id: 'isa.r.moulds',
    on: 'room:vents.moulds',
    text: 'Those tall clay shapes are moulds. Tamsin pours hot metal into them, and when it’s cold, she breaks out a bell.',
    how: 'interested',
  },
  {
    id: 'isa.r.tip',
    on: 'room:vents.tip',
    text: 'This is where they dump the slag, the waste that’s left when they melt the metal. Mind the edge.',
    how: 'practical',
  },
  {
    id: 'isa.r.runners',
    on: 'room:vents.runners',
    text: 'That’s melted metal, running across the floor. There are gaps where you can cross. Don’t step in it, whatever you do!',
    how: 'quick, a warning',
  },
  {
    id: 'isa.r.chimneys',
    warn: 1,
    on: 'room:vents.chimneys',
    text: 'These chimneys go down to the hot rock under the sea floor. The smoke’s so thick that anything could be hiding in it.',
    how: 'uneasy',
  },
  {
    id: 'isa.r.hook',
    warn: 1,
    on: 'room:vents.hook',
    text: 'There’s a crane here, for lifting the bells. [0.4] I can hear somebody standing under it, Kit. They’re waiting for you.',
    how: 'telling you, then very quiet',
  },
  {
    id: 'isa.r.weighbridge',
    on: 'room:vents.weighbridge',
    text: 'That’s a big set of scales, for weighing the bells. Step on it, Kit. I’d like to know how much you weigh.',
    how: 'curious. She has been wondering about it',
  },
  {
    id: 'isa.r.names',
    on: 'room:vents.names',
    text: 'This is where Tamsin tunes the bells. If one’s even a little out of tune, it won’t hold up the sea.',
    how: 'respect',
  },
  {
    id: 'isa.r.garden',
    on: 'room:vents.garden',
    text: 'The rock’s so warm here that things grow on it. Divers used to tell me about worms with bright red feathers, as tall as you are.',
    how: 'charmed',
  },
  {
    id: 'isa.r.northface',
    on: 'room:vents.northface',
    text: 'You should be able to see all of Tamsin’s bells from there. There are hundreds, and each one’s holding up its own piece of the sea.',
    how: 'awed',
  },
  {
    id: 'isa.r.ledge',
    on: 'room:vents.ledge',
    text: 'The workers used to come up here to drink their tea. You can look down on the whole Foundry.',
    how: 'easy, a moment’s rest',
  },
  {
    id: 'isa.r.answer',
    on: 'room:vents.answer',
    text: 'There’s a new bell in that mould, and it’s still cooling. [0.5] Is it my ears, or is it humming?',
    how: 'listening',
  },
  {
    id: 'isa.r.scrap',
    on: 'room:vents.scrap',
    text: 'This is the scrap heap. When Tamsin ran out of metal, people gave her their gates and their spoons to make bells with.',
    how: 'moved by it',
  },
]);
