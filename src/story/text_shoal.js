// ───────────────────────── the Shoal of the First Fathom ─────────────────────────

// ── Isaude, walking you through it. z = metres along the pilgrim road. She cannot see any of it: she hears it through the rope, or knows it of old.
// Whatever she names here is named so that you would know it from the words alone
Story.add({ who: 'isaude', radio: 1, on: 'walk', where: 'shoal', once: 1, pri: 5 }, [
  { id: 'isa.shoal.saints', z: 20.5, text: 'See the stone saints? [0.4] Somebody asked them to hold a lamp for a minute, and never came back.', how: 'dry, sorry for them' },
  {
    id: 'isa.shoal.sing',
    z: 6.5,
    near: 'chorister',
    pri: 6,
    now: 1,
    text: 'Hear the singing? That’s a Chorister, lulling the drowned to sleep. It won’t want your lamp near them.',
    how: 'hushed, a warning',
  },
  {
    id: 'isa.shoal.choir', // you ran at the first one before she could say what it was
    on: 'shoal:two',
    needs: '!heard:isa.shoal.sing',
    pri: 6,
    text: 'Those are Choristers, singing the drowned to sleep. [0.3] Back up, and keep them all in front of you.',
    how: 'quick',
  },
  { id: 'isa.shoal.parts', on: 'shoal:two', needs: 'heard:isa.shoal.sing', pri: 6, text: 'More Choristers! Back up, and keep them all in front of you.', how: 'quick' },
  { id: 'isa.shoal.bell', z: 43, needs: '!fell.hermit', text: 'Hear that bell? It’s fallen across the road, and something’s living in it, like a crab in a shell.', how: 'listening, uneasy' },
  { id: 'isa.shoal.gate', z: 68, needs: '!fell.abbess', text: 'That wall of water is Ondrel’s front door. Walk up to it and it’ll part for you.', how: 'matter of fact' },
]);
Story.add({ who: 'isaude', radio: 1, where: 'shoal', once: 1, pri: 8 }, [
  { id: 'isa.shoal.lev', on: 'leviathan', text: 'Kit! [0.4] Something enormous just swam over you. I felt it through the rope.', how: 'breath caught' },
  { id: 'isa.shoal.stopped', on: 'kill:chorister', pri: 5, text: 'The singing’s stopped. [0.5] Let’s hope whoever it was for stays asleep.', how: 'relief, then a cold small thought' },
  {
    id: 'isa.hermit.start',
    on: 'boss:hermit:start',
    text: 'It jumps, Kit! Roll clear as the bell comes down, then hit it before it gets up.',
    how: 'sharp, quick',
  },
  { id: 'isa.hermit.end', on: 'boss:hermit:end', seq: 1, wait: 2, text: 'You did it! [0.4] Sit down a minute. My heart’s going like a hammer.', how: 'gentle, out of breath herself' },
  { id: 'isa.hermit.after', on: 'boss:hermit:end', seq: 2, text: 'Did you feel that? The sea’s dropped a little. [0.5] I think that bell was holding it up.', how: 'uneasy' },
  {
    id: 'isa.ondrel.before',
    on: 'boss:abbess:before',
    text: 'This is Ondrel’s house. She nurses the drowned to sleep. [0.6] She was kind to me once. I can’t think when.',
    how: 'warm, then puzzled',
  },
  {
    id: 'isa.ondrel.start',
    on: 'boss:abbess:start',
    text: 'It’s your lantern she’s after. Don’t let her put it out!',
    how: 'urgent',
  },
  { id: 'isa.ondrel.phase', on: 'boss:abbess:phase', text: 'She’s opened her eyes. [0.4] Kit, she’s frightened of you.', how: 'low' },
  { id: 'isa.ondrel.end', on: 'boss:abbess:end', wait: 9, text: 'All those drowned people, and she sat up with every one. [0.6] Go quietly past them, Kit.', how: 'loyal, sorry' },
]);

// ── Ondrel, the Hadal Abbess. A night nurse the size of a chapel. She never raises her voice
Story.add({ who: 'ondrel', where: 'shoal', pri: 9 }, [
  {
    id: 'ond.before.1',
    on: 'boss:abbess:intro',
    once: 1,
    text: 'Cover your lamp, please. I’ve only just got them to sleep.',
    how: 'calm, courteous, enormous. To a visitor on a ward at night',
  },
  { id: 'ond.again.1', on: 'boss:abbess:again', once: 1, text: 'You’re up again, dear.', how: 'mild, to a child in a doorway' },
  { id: 'ond.again.2', on: 'boss:abbess:again', text: 'Softly, now. You’ll wake the others.', how: 'patient' },
  { id: 'ond.again.3', on: 'boss:abbess:again', text: 'The first few nights are always hard.', how: 'kind' },
  { id: 'ond.again.4', on: 'boss:abbess:again', text: 'Come back to bed. I’ll sit with you.', how: 'kind, tired' },
  { id: 'ond.fight.1', on: 'boss:abbess:talk', text: 'Hush.', how: 'soft, very large' },
  { id: 'ond.fight.2', on: 'boss:abbess:talk', text: 'The dark can’t hurt you.', how: 'explaining it to you, gently' },
  { id: 'ond.fight.3', on: 'boss:abbess:talk', text: 'I count my sleepers every night. Your light is waking them.', how: 'patient, wounded' },
  { id: 'ond.fight.4', on: 'boss:abbess:talk', text: 'Shut your eyes, dear. I’ll shut mine.', how: 'coaxing', needs: '!phase2' },
  { id: 'ond.phase', on: 'boss:abbess:phase', wait: 2.2, text: 'Very well. [0.7] I’ll open my eyes.', how: 'a tremor on the last word' },
  { id: 'ond.kill.1', on: 'boss:abbess:kill', text: 'There. [0.4] Rest now.', how: 'tucking you in' },
  { id: 'ond.kill.2', on: 'boss:abbess:kill', text: 'Sleep. I’ll keep the light away.', how: 'a promise' },
  {
    id: 'ond.die.1',
    on: 'boss:abbess:end',
    seq: 1,
    wait: 1.2,
    once: 1,
    text: 'I had them all asleep.',
    how: 'very quiet, for the first time an old woman',
  },
  {
    id: 'ond.die.2',
    on: 'boss:abbess:end',
    seq: 2,
    once: 1,
    text: 'Then you brought that little lamp in. [0.5] Now I can see their faces.',
    how: 'not angry. She wants you to know what it was',
  },
  { id: 'ond.die.3', on: 'boss:abbess:end', seq: 3, once: 1, text: 'Put it out when you go. [0.8] Please.', how: 'almost nothing' },
]);

// ── things written down. kind = what it is written on: post stone slate paper tag chalk brass hymn
Story.add({ who: '', on: 'read', where: 'shoal' }, [
  {
    id: 'shoal.rule',
    kind: 'stone',
    fixed: 1,
    title: 'Rope signals, cut into the foot of the beacon',
    text: 'ONE PULL, GIVE ME LINE.\nTWO, TALK TO ME.\nTHREE, HAUL ME UP.\nNO PULL, CUT THE LINE.',
  },
  {
    id: 'shoal.notches',
    kind: 'thing',
    fixed: 1,
    title: 'Notches, round the other side',
    text: 'Fourteen neat notches, one for each diver who went down.\nBelow them somebody has cut a fifteenth. The knife slipped twice.',
    then: {
      needs: 'collar',
      text: 'Fourteen neat notches, one for each diver who went down.\nYou kneel by the fifteenth. Your hand falls exactly on the cut.',
    },
  },
  { id: 'shoal.tibb', kind: 'stone', title: 'On the plinth of a lamp saint', text: 'SAINT TIBB\nAsked to wait here.' },
  { id: 'shoal.face', kind: 'stone', title: 'On the plinth of a saint with no features', text: 'The family could never agree on a likeness.' },
  { id: 'shoal.brother', kind: 'tag', title: 'Tag tied to a cold lamp', text: 'For my brother, who knows the way home perfectly well.' },
  { id: 'shoal.oil', kind: 'tag', title: 'Tag tied to a cold lamp', text: 'Lamp oil paid through Herring Sunday.\nAfter that, ask my sister.' },
  {
    id: 'shoal.breath',
    kind: 'chalk',
    title: 'Painted small, inside a novice’s stall',
    text: 'Take turns breathing.\nIf the song stops, even for a breath, they start to wake.',
  },
  {
    id: 'shoal.veils',
    kind: 'paper',
    title: 'Laundry of the House, pinned to a rib',
    text: 'Veils, 40.\nVeils, torn, 6.\nVeils, torn from the inside, 2.',
  },
  {
    id: 'shoal.row3',
    kind: 'paper',
    title: 'A sister’s note, folded into a veil',
    text: 'The sleeper at the end of row three has been growing a face since Thursday.\nSing a lower note tonight.',
  },
  {
    id: 'shoal.lamps',
    kind: 'chalk',
    title: 'Three hands, one wall',
    text: 'Put out by order of the Abbess.\nLit by order of nobody.\nPut out. We can do this all year.',
  },
  { id: 'shoal.shoes', kind: 'brass', title: 'Plate on a door that is no longer here', text: 'PLEASE CARRY YOUR SHOES.\nTHE WARD IS ASLEEP.' },
  { id: 'shoal.ribs', kind: 'chalk', title: 'Shipwright’s chalk, high on the bone', text: 'Rib 9, sound.\nRib 10, sound.\nRib 11, still warm.' },
  {
    id: 'shoal.ned',
    kind: 'stone',
    title: 'Scratched with a nail',
    text: 'Walked nine miles looking for Ned.\nNed, if you read this, wait here. I’ll walk the other way tomorrow.',
  },
  { id: 'shoal.slate', kind: 'slate', title: 'A child’s slate', text: 'An arrow points up. THE SEA.\nAnother points down. US.' },
  {
    id: 'shoal.houserule',
    kind: 'stone',
    title: 'First rule of the House',
    text: 'We do not ask them who they were.\nIt is unkind to make them guess.',
  },
  { id: 'shoal.occupied', kind: 'tag', title: 'Board on a string, outside a fallen bell', text: 'OCCUPIED.' },
  {
    id: 'shoal.bellmark',
    kind: 'brass',
    title: 'Cast round the lip of the bell',
    text: 'TAMSIN CAST ME.\nI HOLD ELEVEN FATHOMS OF SEA ABOVE YOUR HEAD.',
  },
  {
    id: 'shoal.psalm',
    kind: 'hymn',
    title: 'Psalm for low water',
    text: 'Let down the lead, let down the light,\nlet down a loaf, let down a chair.\nSay two words to the dark tonight\nand say them as if someone’s there.',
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
