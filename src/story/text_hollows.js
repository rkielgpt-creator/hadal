// ───────────────────────── the fourteen: names, and the last page of each sounding book ─────────────────────────
// Keys are the Hollow seat's. n = the order they should be met in (innocent first). at: 'bight' is only ever there, 'late' only after the cut.
const HOLLOW_BOOK = {
  osmund: {
    n: 1,
    name: 'Osmund Tarn',
    last: 'Nineteen fathom. Passed a person on the road with a lamp, and saluted. Nothing back. One keeps the forms up. Forty-one years in the trade and I have never struck anybody who was down, and I do not propose to begin because the light is poor.',
  },
  jory: {
    n: 2,
    name: 'Jory Peake',
    last: 'Nine fathom. They said I could go when the helm fitted, so I put two socks in it and said it fitted. It’s loud in here. She says I’m doing nicely. I am going to be so good at this.',
  },
  brannock: {
    n: 3,
    name: 'Brannock Hoad',
    last: 'Twenty-two fathom. Hauled up today: one church door, two anchors, a cow. I can’t pass a thing with a ring on it. Hauled on a hand that was sticking out of the silt, and it was holding on to another one, and so on. Have let it down again gently.',
  },
  aldith: {
    n: 4,
    name: 'Aldith Crane',
    last: 'Thirty fathom. Everything gets the pole before it gets me. It is a good rule and I have never been bitten. This morning, for thoroughness, I tried it on my own boot. It went down a good deal further than a boot goes.',
  },
  tobias: {
    n: 5,
    name: 'Tobias Rudd',
    last: 'Twenty-six fathom. Broke the sword on a saint. Never liked the length of her. You want to be in close, where they can’t swing. Get in close enough and you can hear there’s nothing in them. I stood there listening rather a long time. It was the same as in here.',
  },
  nan: {
    n: 6,
    name: 'Nan Tolliver',
    last: 'Seventeen fathom. Been putting a bit of light by for the grandchildren, you can’t get it up there now. There’s three of them. I’ve got their names on my sleeve, and as soon as I’ve enough light I’m going to read them.',
  },
  ilse: {
    n: 7,
    name: 'Ilse Varrow',
    last: 'Thirty-four fathom. All my life people have handed me things on the wrong side. Stopped to do up a strap and it was done. Stopped to find my glove and it was on. My hands have started without me. I expect they were tired of waiting.',
  },
  edric: {
    n: 8,
    name: 'Edric Lowe',
    last: 'Thirty-eight fathom. One swallow left in the lamp and I am saving it for when things are bad. Not drunk. A man can hold a cup and not be drunk. Things have been bad since about eleven this morning. I am saving it.',
  },
  maud: {
    n: 9,
    name: 'Maud Pellow',
    last: 'Forty-three fathom. A knot, a step, a breath. A knot, a step, a breath. I find I have been leaving out the breath. Went back along the rope to see where I’d had it last. A knot, a step. It is quite restful.',
  },
  hester: {
    n: 10,
    name: 'Hester Slade',
    last: 'Forty-one fathom. Took my helm off to be sick. Was not sick. Cannot find where it goes back on.',
  },
  wilmot: {
    n: 11,
    name: 'Wilmot Ashe',
    last: 'Fifty-two fathom. Sat down for a minute on Tuesday. There is a crab living in my elbow and I don’t like to get up. She’s got young.',
  },
  perrin: {
    n: 0,
    at: 'bight',
    name: 'Kit Sennen',
    last: 'Sixty-one fathom. Something has got hold of the line above me. No harm in it. It gave two pulls, so I talked to it, and it liked that. Have sent a slate up so she won’t worry. Line’s gone slack. She’ll be reading it now.',
  },
  last: {
    n: 12,
    at: 'late',
    name: 'Name unpicked',
    last: 'Fifty-nine fathom. She’s stopped answering. I can hear her, up ahead, being kind to somebody. They go left where I’d go right. I have been doing it the way they do it, in case that was what was wrong with me.',
  },
  rafe: {
    n: 13,
    at: 'late',
    name: 'Rafe Ellery',
    last: 'A hundred fathom. She says that’s all there is. I said that’s all right, and undid it, and finished the end off so it wouldn’t fray. Walked on a good way. It’s very wide. I believe you could keep going. I ought to have left the lamp.',
  },
};

// Isaude, when one is laid. She knew them. She says each as if it were the only one
Story.add({ who: 'isaude', radio: 1, once: 1, pri: 8, wait: 4 }, [
  { id: 'isa.laid.osmund', on: 'laid:osmund', text: 'That was Osmund. He’d have held a door for you.', how: 'fond' },
  { id: 'isa.laid.jory', on: 'laid:jory', text: 'That’s Jory’s helm. [1.4] He told us he was sixteen.', how: 'very level' },
  {
    id: 'isa.laid.brannock',
    on: 'laid:brannock',
    text: 'Brannock. He brought me up a door once. I said, what do I want with a door?',
    how: 'laughing a little',
  },
  {
    id: 'isa.laid.aldith',
    on: 'laid:aldith',
    text: 'That was Aldith. She tried everything with the pole first. [0.8] She’d have tried you.',
    how: 'dry, fond',
  },
  { id: 'isa.laid.tobias', on: 'laid:tobias', text: 'Tobias. He never did get on with that sword.', how: 'rueful' },
  {
    id: 'isa.laid.nan',
    on: 'laid:nan',
    text: 'That was Nan. She’d three grandchildren. [1.0] Bess, and Tom, and the baby.',
    how: 'saying the names carefully, to have them said',
  },
  {
    id: 'isa.laid.ilse',
    on: 'laid:ilse',
    text: 'That’s Ilse. I always coiled hers the other way, so it’d run for her.',
    how: 'tender about the rope',
  },
  { id: 'isa.laid.edric', on: 'laid:edric', text: 'Edric. [1.0] Is there any left in it? Go on, then. He’d hate it wasted.', how: 'sad, practical' },
  { id: 'isa.laid.maud', on: 'laid:maud', text: 'Maud. She used to say one for the rope. [0.8] Not for me. For the rope.', how: 'wry' },
  {
    id: 'isa.laid.hester',
    on: 'laid:hester',
    text: 'I didn’t know that one. [1.8] I did. That was Hester.',
    how: 'it takes her a moment, and the moment is the point',
  },
  { id: 'isa.laid.wilmot', on: 'laid:wilmot', text: 'Wilmot. [1.2] Mind the crab.', how: 'gentle' },
  {
    id: 'isa.laid.last',
    on: 'laid:last',
    text: 'That’s the one before you. [1.8] I stopped answering them. I’d heard you coming.',
    how: 'ashamed. She says it anyway',
  },
  {
    id: 'isa.laid.rafe',
    on: 'laid:rafe',
    text: 'That was Rafe. He untied. [1.8] I’d have let him. He only had to say.',
    how: 'she has not spoken since he stood up',
  },
]);
