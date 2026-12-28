// ───────────────────────── the Shoal of the First Fathom ─────────────────────────

// ── Isaude, walking you through it. z = metres along the pilgrim road
Story.add({ who: 'isaude', radio: 1, on: 'walk', where: 'shoal', once: 1, pri: 5 }, [
  {
    id: 'isa.shoal.signals',
    z: 4.4,
    pri: 7,
    text: 'You know the signals. One pull, more line. Two, talk to me. Three, haul away. [0.9] None, I cut.',
    how: 'the safety talk, given a thousand times, and meant every time',
  },
  { id: 'isa.shoal.saints', z: 9, text: 'Those are the lamp saints. They were only asked to hold them a minute.', how: 'dry, sorry for them' },
  { id: 'isa.shoal.sing', z: 13, text: 'Stop. [0.8] Somebody’s singing. That’s a lullaby.', how: 'hushed, almost pleased' },
  { id: 'isa.shoal.parts', z: 31, text: 'Two of them. They sing in parts. Don’t stand where the tune goes.', how: 'low, quick' },
  { id: 'isa.shoal.bell', z: 47, text: 'There’s a bell in front of you. There’s somebody living in it.', how: 'as if reading a house number' },
  { id: 'isa.shoal.gate', z: 68, text: 'That’s water, standing up by itself. [0.6] Well. So are you.', how: 'wondering, then wry' },
]);
Story.add({ who: 'isaude', radio: 1, where: 'shoal', once: 1, pri: 8 }, [
  { id: 'isa.shoal.lev', on: 'leviathan', text: 'Don’t look up. [1.4] You looked up. What was it like?', how: 'sharp, then she cannot help asking' },
  { id: 'isa.shoal.stopped', on: 'kill:chorister', text: 'It’s stopped. [1.0] Who was it singing to?', how: 'relief, then a cold small thought' },
  {
    id: 'isa.hermit.start',
    on: 'boss:hermit:start',
    text: 'He took a vow of silence. Then he moved into a bell. Mind the hands.',
    how: 'quick, dry',
  },
  { id: 'isa.hermit.end', on: 'boss:hermit:end', seq: 1, text: 'There. [1.0] That’s the quiet he was after.', how: 'gentle' },
  { id: 'isa.hermit.after', on: 'boss:hermit:end', seq: 2, text: 'Did you feel that? It came down a foot. [0.6] Not you. The sea.', how: 'uneasy' },
  {
    id: 'isa.ondrel.before',
    on: 'boss:abbess:before',
    text: 'This is Ondrel’s house. She was good to me once. [0.8] I can’t think when.',
    how: 'warm, then puzzled',
  },
  {
    id: 'isa.ondrel.start',
    on: 'boss:abbess:start',
    text: 'She isn’t trying to kill you. She’s trying to put you out.',
    how: 'urgent, working it out',
  },
  { id: 'isa.ondrel.phase', on: 'boss:abbess:phase', text: 'That’s not temper. [0.5] That’s fright.', how: 'low' },
  { id: 'isa.ondrel.end', on: 'boss:abbess:end', wait: 9, text: 'Don’t you mind her. [1.0] What did she mean, faces?', how: 'loyal, then unsettled' },
]);

// ── Ondrel, the Hadal Abbess. A night nurse the size of a chapel. She never raises her voice
Story.add({ who: 'ondrel', where: 'shoal', pri: 9 }, [
  {
    id: 'ond.before.1',
    on: 'boss:abbess:intro',
    once: 1,
    text: 'Cover your lamp, please. There are people asleep.',
    how: 'calm, courteous, enormous. To a visitor on a ward at night',
  },
  { id: 'ond.again.1', on: 'boss:abbess:again', once: 1, text: 'Still awake.', how: 'mild, to a child in a doorway' },
  { id: 'ond.again.2', on: 'boss:abbess:again', text: 'You will wake the others.', how: 'patient' },
  { id: 'ond.again.3', on: 'boss:abbess:again', text: 'Everyone has trouble the first few nights.', how: 'kind' },
  { id: 'ond.again.4', on: 'boss:abbess:again', text: 'Lie down. It is easy. I will show you again.', how: 'kind, tired' },
  { id: 'ond.fight.1', on: 'boss:abbess:talk', text: 'Hush.', how: 'soft, very large' },
  { id: 'ond.fight.2', on: 'boss:abbess:talk', text: 'There is nothing there unless you look.', how: 'explaining it to you, gently' },
  { id: 'ond.fight.3', on: 'boss:abbess:talk', text: 'I count them every night. None of them is anything.', how: 'proud of it' },
  { id: 'ond.fight.4', on: 'boss:abbess:talk', text: 'Close your eyes. See, I am closing mine.', how: 'coaxing', needs: '!phase2' },
  { id: 'ond.phase', on: 'boss:abbess:phase', wait: 2.2, text: 'Very well. [0.8] I will look.', how: 'the calm goes out of it on the last word' },
  { id: 'ond.kill.1', on: 'boss:abbess:kill', text: 'There. [0.6] That is better.', how: 'tucking you in' },
  { id: 'ond.kill.2', on: 'boss:abbess:kill', text: 'Sleep. Nobody will look at you.', how: 'a promise' },
  {
    id: 'ond.die.1',
    on: 'boss:abbess:end',
    seq: 1,
    wait: 1.6,
    once: 1,
    text: 'I had them all asleep.',
    how: 'very quiet, for the first time an old woman',
  },
  {
    id: 'ond.die.2',
    on: 'boss:abbess:end',
    seq: 2,
    once: 1,
    text: 'You came in with your little light and now they have faces.',
    how: 'not angry. She wants you to know what it was',
  },
  { id: 'ond.die.3', on: 'boss:abbess:end', seq: 3, once: 1, text: 'Put the lamp out when you go. [1.2] Please.', how: 'almost nothing' },
]);

// ── things written down. kind = what it is written on: post stone slate paper tag chalk brass hymn
Story.add({ who: '', on: 'read', where: 'shoal' }, [
  {
    id: 'shoal.rule',
    kind: 'stone',
    fixed: 1,
    title: 'Cut into the foot of the beacon',
    text: 'ONE PULL, MORE LINE.\nTWO PULLS, TALK TO ME.\nTHREE PULLS, HAUL AWAY.\nNO PULL, CUT.',
  },
  {
    id: 'shoal.notches',
    kind: 'thing',
    fixed: 1,
    title: 'Notches, round the other side',
    text: 'Fourteen, evenly spaced, all by the same hand.\nA fifteenth, lower down and less straight, as if whoever cut it was already kneeling.',
    then: {
      needs: 'collar',
      text: 'Fourteen, evenly spaced, all by the same hand.\nThe fifteenth is just where your own hand comes, when you kneel.',
    },
  },
  { id: 'shoal.tibb', kind: 'stone', title: 'On the plinth of a lamp saint', text: 'SAINT TIBB\nAsked to wait here.' },
  { id: 'shoal.face', kind: 'stone', title: 'On the plinth of a saint with no features', text: 'The family could not agree.' },
  { id: 'shoal.brother', kind: 'tag', title: 'Tag tied to a cold lamp', text: 'For my brother, who knows the way home perfectly well.' },
  { id: 'shoal.oil', kind: 'tag', title: 'Tag tied to a cold lamp', text: 'Paid up to Herring Sunday.\nAfter that, use your judgement.' },
  {
    id: 'shoal.breath',
    kind: 'chalk',
    title: 'Painted small, inside a novice’s stall',
    text: 'Breathe in turns.\nIf you all breathe together there is a gap, and they come up through it.',
  },
  {
    id: 'shoal.veils',
    kind: 'paper',
    title: 'Laundry of the House, pinned to a rib',
    text: 'Veils, 40.\nVeils, torn, 6.\nVeils, torn from underneath, 2.',
  },
  {
    id: 'shoal.row3',
    kind: 'paper',
    title: 'A sister’s note, folded into a veil',
    text: 'Row three. The one on the end has been nearly a man since Thursday.\nSing lower.',
  },
  {
    id: 'shoal.lamps',
    kind: 'chalk',
    title: 'Three hands, one wall',
    text: 'Put out by order of the Abbess.\nLit by order of nobody.\nPut out. We can do this all year.',
  },
  { id: 'shoal.shoes', kind: 'brass', title: 'Plate on a door that is no longer here', text: 'PLEASE CARRY YOUR SHOES.\nTHEY ARE ONLY JUST OFF.' },
  { id: 'shoal.ribs', kind: 'chalk', title: 'Shipwright’s chalk, high on the bone', text: 'Rib 9, sound.\nRib 10, sound.\nRib 11, sound, and warm.' },
  {
    id: 'shoal.ned',
    kind: 'stone',
    title: 'Scratched with a nail',
    text: 'Walked out nine miles on the dry floor to look for Ned.\nIt is a very big floor.',
  },
  { id: 'shoal.slate', kind: 'slate', title: 'A child’s slate', text: 'An arrow, pointing up: THE SEA.\nAn arrow, pointing down: US.' },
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
    text: 'TAMSIN MADE ME.\nI HOLD UP ELEVEN FATHOMS AND DO NOT COMPLAIN.',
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
