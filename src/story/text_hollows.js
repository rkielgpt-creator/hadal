// ───────────────────────── the fourteen: names, and the last page of each sounding book ─────────────────────────
// Keys are the Hollow seat's. n = the order they should be met in (innocent first). at: 'bight' is only ever there, 'late' only after the cut.
const HOLLOW_BOOK = {
  osmund: {
    n: 1,
    name: 'Osmund Tarn',
    last: 'Nineteen fathoms. Saluted a traveller carrying a lamp. No reply.\nForty-one years in this trade and I have never struck a man who was down. I see no reason to lower my standards just because the light is poor.',
  },
  jory: {
    n: 2,
    name: 'Jory Peake',
    last: 'Nine fathoms. They said I could go when the helm fitted. I stuffed two socks in it. Fits now.\nIt’s loud in here! Isaude says I’m doing nicely. I am going to be so good at this.',
  },
  brannock: {
    n: 3,
    name: 'Brannock Hoad',
    last: 'Twenty-two fathoms. Hauled up a church door, two anchors and a cow. Never could resist a good iron ring.\nThere was a hand sticking out of the silt. I pulled. It was holding another hand, and that one held another.\nI lowered them all back down. Gently.',
  },
  aldith: {
    n: 4,
    name: 'Aldith Crane',
    last: 'Thirty fathoms. Poke everything with the pole first. A good rule. Never been bitten.\nTried it on my own boot this morning. The pole went in up to the handle.',
  },
  tobias: {
    n: 5,
    name: 'Tobias Rudd',
    last: 'Twenty-six fathoms. Snapped my sword on a saint. Too long anyway. Best get in close where they can’t swing.\nClose enough and you can hear how hollow they are. I tapped my chest. Same sound.',
  },
  nan: {
    n: 6,
    name: 'Nan Tolliver',
    last: 'Seventeen fathoms. I’ve been saving a little light for my three grandchildren. There’s precious little up there now.\nI stitched their names on my sleeve. Once I’ve saved enough light, I’ll be able to read them.',
  },
  ilse: {
    n: 7,
    name: 'Ilse Varrow',
    last: 'Thirty-four fathoms. All my life people have handed me things on the wrong side.\nI stopped to fasten a strap. Already done. Reached for my glove. Already on. My hands have gone on ahead without me. They must have got tired of waiting.',
  },
  edric: {
    n: 8,
    name: 'Edric Lowe',
    last: 'Thirty-eight fathoms. One swallow of lamplight left in the cup. Saving it for when things get bad.\nA man can hold a cup without being drunk.\nThings have been bad since eleven this morning. Still saving it.',
  },
  maud: {
    n: 9,
    name: 'Maud Pellow',
    last: 'Forty-three fathoms. A knot, a step, a breath. A knot, a step, a breath.\nI seem to have left out the breath. Walked back along the rope to see where I last took one.\nA knot, a step. Quite restful.',
  },
  hester: {
    n: 10,
    name: 'Hester Slade',
    last: 'Forty-one fathoms. Took my helm off to be sick. Wasn’t sick.\nCan’t find my head to put it back on.',
  },
  wilmot: {
    n: 11,
    name: 'Wilmot Ashe',
    last: 'Fifty-two fathoms. Sat down for a minute on Tuesday. A crab has made a home in the crook of my elbow. I’d get up, only she’s got young.',
  },
  perrin: {
    n: 0,
    at: 'bight',
    name: 'Kit Sennen',
    last: 'Sixty-one fathoms. Something took hold of the line above me. It gave two pulls, so I talked to it. Seemed to like that.\nSent a slate up so Isaude won’t worry.\nThe line’s gone slack. She must be reading it now.',
  },
  last: {
    n: 12,
    at: 'late',
    name: 'Name unpicked',
    last: 'Fifty-nine fathoms. She’s stopped answering me. I can hear her further down the road, being kind to somebody else.\nThey turn left where I would turn right. I turn left now, too. Perhaps that was all I did wrong.',
  },
  rafe: {
    n: 13,
    at: 'late',
    name: 'Rafe Ellery',
    last: 'A hundred fathoms. She said there was no more rope. I told her that was all right. Untied myself and bound the end so it wouldn’t fray.\nI’ve walked a long way since. There’s room to keep going. I should have left her the lamp.',
  },
};

// Isaude, when one is laid. She knew them. She says each as if it were the only one
Story.add({ who: 'isaude', radio: 1, once: 1, pri: 8, wait: 4 }, [
  { id: 'isa.laid.osmund', on: 'laid:osmund', text: 'That was Osmund Tarn. He’d have held the door for you.', how: 'fond' },
  { id: 'isa.laid.jory', on: 'laid:jory', text: 'I know that helm. [0.8] Jory swore he was sixteen.', how: 'very level' },
  {
    id: 'isa.laid.brannock',
    on: 'laid:brannock',
    text: 'Brannock once hauled up a whole church door. What was I supposed to do with it?',
    how: 'laughing a little',
  },
  {
    id: 'isa.laid.aldith',
    on: 'laid:aldith',
    text: 'Aldith tested everything with that pole. [0.5] You too, I expect.',
    how: 'dry, fond',
  },
  { id: 'isa.laid.tobias', on: 'laid:tobias', text: 'Tobias. He always said that sword was too long.', how: 'rueful' },
  {
    id: 'isa.laid.nan',
    on: 'laid:nan',
    text: 'Nan had three grandchildren. [0.7] Bess, Tom and the baby.',
    how: 'saying the names carefully, to have them said',
  },
  {
    id: 'isa.laid.ilse',
    on: 'laid:ilse',
    text: 'Ilse was left-handed. I’d coil her rope the other way so it ran free.',
    how: 'tender about the rope',
  },
  { id: 'isa.laid.edric', on: 'laid:edric', text: 'Edric. [0.6] Anything left in his cup? He hated waste.', how: 'sad, practical' },
  { id: 'isa.laid.maud', on: 'laid:maud', text: 'Maud said a little prayer for the rope every morning. [0.5] Never one for me.', how: 'wry' },
  {
    id: 'isa.laid.hester',
    on: 'laid:hester',
    text: 'I don’t think I knew her. [1.0] Wait. Hester. That was Hester.',
    how: 'it takes her a moment, and the moment is the point',
  },
  { id: 'isa.laid.wilmot', on: 'laid:wilmot', text: 'Wilmot. [0.7] Careful. There’s a crab in his sleeve.', how: 'gentle' },
  {
    id: 'isa.laid.last',
    on: 'laid:last',
    text: 'They came down just before you. [1.0] I stopped answering them when I heard you coming.',
    how: 'ashamed. She says it anyway',
  },
  {
    id: 'isa.laid.rafe',
    on: 'laid:rafe',
    text: 'Rafe untied himself. [0.9] I’d have let him go if he’d asked.',
    how: 'she has not spoken since he stood up',
  },
]);
