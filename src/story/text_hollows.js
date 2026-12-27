// ───────────────────────── the fourteen: names, and the last page of each notebook ─────────────────────────
// Keys are the Hollow seat's. n = the order they should be met in (innocent first). at: 'bight' is only ever there, 'late' only after the cut.
// Each page says who they were and what they were good at, and then the moment when they noticed that there was nobody left inside the coat
const HOLLOW_BOOK = {
  osmund: {
    n: 1,
    name: 'Osmund Tarn',
    last: 'Nineteen fathoms. I met another diver on the road, and I saluted him. He didn’t salute back.\nIn forty-one years I’ve never hit a man who was down, and I’m not going to start now, however dark it gets.',
  },
  jory: {
    n: 2,
    name: 'Jory Peake',
    last: 'Nine fathoms. They said I could go when the helmet fitted me, so I stuffed two socks in it, and now it fits.\nIsaude says that I’m doing really well. I’m going to be so good at this!',
  },
  brannock: {
    n: 3,
    name: 'Brannock Hoad',
    last: 'Twenty-two fathoms. Today I pulled up a church door, two anchors and a cow.\nThen I saw a hand sticking out of the silt, so I pulled that too. It was holding another hand, and that one was holding another.\nI let them all down again, as gently as I could.',
  },
  aldith: {
    n: 4,
    name: 'Aldith Crane',
    last: 'Thirty fathoms. I always poke things with my pole before I touch them. It’s a good rule. Nothing has ever bitten me.\nThis morning I poked my own boot, for a joke. The pole went straight in, up to the handle. There was no foot in it.',
  },
  tobias: {
    n: 5,
    name: 'Tobias Rudd',
    last: 'Twenty-six fathoms. I broke my sword on a stone saint. It was too long anyway. It’s better to get in close.\nFrom close up, you can hear that some of the divers down here are hollow. I knocked on my own chest, to compare. It made the same sound.',
  },
  nan: {
    n: 6,
    name: 'Nan Tolliver',
    last: 'Seventeen fathoms. I’m saving some of my light for my three grandchildren, because it’s so dark at home now.\nI sewed their names on my sleeve, so that I wouldn’t forget them. I can’t make them out any more. I’ll need a bit more light for that.',
  },
  ilse: {
    n: 7,
    name: 'Ilse Varrow',
    last: 'Thirty-four fathoms. I stopped to do up a strap, and it was done up already. I reached for my glove, and it was already on.\nMy hands have started doing things without me. I don’t think they need me any more.',
  },
  edric: {
    n: 8,
    name: 'Edric Lowe',
    last: 'Thirty-eight fathoms. I’ve got one drink of light left, and I’m saving it for when things get bad.\nThings got bad at eleven o’clock this morning. I’m still saving it.',
  },
  maud: {
    n: 9,
    name: 'Maud Pellow',
    last: 'Forty-three fathoms. I count as I walk, to keep calm. A knot, a step, a breath. A knot, a step, a breath.\nI’ve just noticed that I’ve been leaving out the breath. I walked back along the rope to see where I took the last one. I couldn’t find it.',
  },
  hester: {
    n: 10,
    name: 'Hester Slade',
    last: 'Forty-one fathoms. I felt sick, so I took my helmet off. I wasn’t sick after all.\nNow I want to put it back on, and I can’t find my head.',
  },
  wilmot: {
    n: 11,
    name: 'Wilmot Ashe',
    last: 'Fifty-two fathoms. I sat down for a minute on Tuesday. Since then a crab has moved into my sleeve.\nI’d get up, but she’s got babies in there now, and I don’t want to disturb them.',
  },
  perrin: {
    n: 0,
    at: 'bight',
    name: 'Kit Sennen',
    last: 'Sixty-one fathoms. Something has taken hold of my rope, higher up. It pulled twice, so I talked to it. I think it liked that.\nI’ve sent a slate up to Isaude, so that she won’t worry.\nThe rope’s gone slack. She must be reading it now.',
  },
  last: {
    n: 12,
    at: 'late',
    name: 'No name in the collar',
    last: 'Fifty-nine fathoms. The voice on my rope has stopped answering me. I can hear her further along the road, being kind to somebody else.\nI don’t know what I did wrong. I’d like to ask her.',
  },
  rafe: {
    n: 13,
    at: 'late',
    name: 'Rafe Ellery',
    last: 'A hundred fathoms. She said that there was no more rope. I told her that it was all right, and I untied myself.\nI’ve walked a long way since then, and there’s still plenty of room to go on. I wish I’d left her my lantern.',
  },
};

// Isaude, when one is laid. She knew them, and says who each one was
Story.add({ who: 'isaude', radio: 1, once: 1, pri: 8, wait: 4 }, [
  { id: 'isa.laid.osmund', on: 'laid:osmund', text: 'That was Osmund Tarn, one of my divers. He was the politest man I ever met. He’d have held the door for you.', how: 'fond' },
  { id: 'isa.laid.jory', on: 'laid:jory', text: 'That was Jory. He told me that he was sixteen. [0.8] I knew he wasn’t, and I let him go down anyway.', how: 'very level' },
  {
    id: 'isa.laid.brannock',
    on: 'laid:brannock',
    text: 'That was Brannock. He pulled up everything he found. He once sent me a church door! What was I supposed to do with it?',
    how: 'laughing a little',
  },
  {
    id: 'isa.laid.aldith',
    on: 'laid:aldith',
    text: 'That was Aldith. She never touched anything without poking it first. [0.5] I expect she poked you, too.',
    how: 'dry, fond',
  },
  { id: 'isa.laid.tobias', on: 'laid:tobias', text: 'That was Tobias. He complained about that sword for years. He always said that it was too long.', how: 'rueful' },
  {
    id: 'isa.laid.nan',
    on: 'laid:nan',
    text: 'That was Nan. She was saving some light for her grandchildren. [0.7] Bess, Tom and the baby.',
    how: 'saying the names carefully, to have them said',
  },
  {
    id: 'isa.laid.ilse',
    on: 'laid:ilse',
    text: 'That was Ilse. She was left-handed, so I always coiled her rope the other way round for her.',
    how: 'tender about the rope',
  },
  {
    id: 'isa.laid.edric',
    on: 'laid:edric',
    text: 'That was Edric. He couldn’t bear to waste anything. [0.6] I bet there’s still a drop of light in his cup.',
    how: 'sad, practical',
  },
  {
    id: 'isa.laid.maud',
    on: 'laid:maud',
    text: 'That was Maud. She said a prayer for the rope every morning. [0.5] She never said one for me.',
    how: 'wry',
  },
  {
    id: 'isa.laid.hester',
    on: 'laid:hester',
    text: 'I’m sorry, I can’t remember who that was. [1.0] Wait. Hester. That was Hester. How could I forget her?',
    how: 'it takes her a moment, and the moment is the point',
  },
  {
    id: 'isa.laid.wilmot',
    on: 'laid:wilmot',
    text: 'That was Wilmot. [0.7] Please be careful with his coat. There’s a crab living in the sleeve.',
    how: 'gentle',
  },
  {
    id: 'isa.laid.last',
    on: 'laid:last',
    text: 'That one came down just before you did. [1.0] When I heard you coming, I stopped answering them. I shouldn’t have.',
    how: 'ashamed. She says it anyway',
  },
  {
    id: 'isa.laid.rafe',
    on: 'laid:rafe',
    text: 'That was Rafe. He untied himself from my rope. [0.9] If he’d asked me, I’d have let him go.',
    how: 'she has not spoken since he stood up',
  },
]);
