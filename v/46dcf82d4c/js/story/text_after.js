// ───────────────────────── the voice on the line, after the cut ─────────────────────────
// The same voice with the furniture taken out. Slower to answer. Curious. It will not ask you for anything.
// needs: cut (you have held the end), collar (Wick has read the name), book (you have read what was in the pocket)

Story.add({ who: 'isaude', radio: 1, on: 'low', needs: 'cut', pri: 7 }, [
  { id: 'isa.x.low.1', text: 'Get up. You’re the last one. I looked.', how: 'plain fear' },
  { id: 'isa.x.low.2', text: 'I could be softer, under you. Would that help? [0.6] Get up.', how: 'means it' },
  { id: 'isa.x.low.3', text: 'She’d shout at you now. I never learned the shouting.', how: 'helpless' },
  { id: 'isa.x.low.4', text: 'Get your back against something. It’s all me. Any of it.', how: 'quick' },
  { id: 'isa.x.low.5', text: 'You’re not to go out. [0.7] I’m not asking. I’m only saying it.', how: 'careful' },
  { id: 'isa.x.low.6', needs: 'cut collar', text: 'Breathe out. [0.6] No. You don’t, do you. Well, do something.', how: 'the old rhythm, tripping' },
]);

Story.add({ who: 'isaude', radio: 1, needs: 'cut' }, [
  { id: 'isa.x.drink.1', on: 'drink', text: 'That tickles.', how: 'delighted' },
  { id: 'isa.x.drink.2', on: 'drink', text: 'Pennies. [0.6] What’s a penny?', how: 'curious' },
  { id: 'isa.x.drink.3', on: 'drink', text: 'There. You’ve got heavier. I like you heavy.', how: 'relief' },
  { id: 'isa.x.drink.4', on: 'drink', text: 'It was one of mine, that jelly. It says it doesn’t mind.', how: 'passing on a message' },
  { id: 'isa.x.empty.1', on: 'empty', text: 'That’s all it’s got. That’s all it had.', how: 'low', pri: 5 },
]);

Story.add({ who: 'isaude', radio: 1, on: 'won', needs: 'cut', pri: 4 }, [
  { id: 'isa.x.won.1', text: 'I could have been a hole. Under it. [0.8] I didn’t know if you’d mind.', how: 'confessing to a kindness' },
  { id: 'isa.x.won.2', text: 'I was holding my breath. I haven’t any. I was holding it.', how: 'puzzled, pleased' },
  { id: 'isa.x.won.3', text: 'She’d have said well done. [0.9] Well done.', how: 'the first half a quotation, the second half not' },
  { id: 'isa.x.won.4', text: 'It wasn’t frightened, at the end. I felt it stop being.', how: 'quiet, offered as comfort' },
]);

Story.add({ who: 'isaude', radio: 1, on: 'again', needs: 'cut', pri: 6 }, [
  { id: 'isa.x.again.1', once: 1, first: 1, text: 'It’s me that puts you back. [1.0] I thought it was the lamp. It’s me.', how: 'discovering it' },
  { id: 'isa.x.again.2', text: 'There you are. I kept your place.', how: 'warm' },
  { id: 'isa.x.again.3', text: 'It was very quiet. I don’t like it as much as I used to.', how: 'plain' },
  { id: 'isa.x.again.4', text: 'I’ve put it all back how it was. Nearly all.', how: 'conscientious' },
  { id: 'isa.x.again.5', text: 'You could stop down there. I’d not think less of you. [1.0] No. Good.', how: 'holding very still, then relief' },
]);

Story.add({ who: 'isaude', radio: 1, on: 'tug', needs: 'cut', pri: 2 }, [
  {
    id: 'isa.x.name',
    once: 1,
    first: 1,
    needs: 'cut heard:isa.cut.two',
    text: 'I’ll answer to Isaude, if it’s all the same to you. [1.0] I haven’t got another.',
    how: 'shy. Asking to keep something that was lent',
  },
  { id: 'isa.x.tug.1', text: 'Two pulls. [0.6] I’ll never get tired of that.', how: 'glowing' },
  {
    id: 'isa.x.tug.2',
    once: 1,
    text: 'There were two of them called Kettle. [0.7] One was a cat. I’ve only just got that straight.',
    how: 'triumph, small and real',
  },
  { id: 'isa.x.tug.3', text: 'What’s a Tuesday? She was always glad when it was over.', how: 'curious' },
  {
    id: 'isa.x.tug.4',
    needs: 'cut heard:isa.tug.8',
    text: 'What’s a gull? I’ve been saying it all this time. I think it’s a sort of magistrate.',
    how: 'quite serious',
  },
  { id: 'isa.x.tug.5', text: 'She had a laugh like somebody dropping spoons. I can’t do it. Listen. [1.2] No.', how: 'fond, defeated' },
  { id: 'isa.x.tug.6', text: 'I know about six hundred words, and forty of them are rope.', how: 'dry' },
  {
    id: 'isa.x.tug.7',
    once: 1,
    text: 'When you light a thing it stops, in me. Like a clock. [0.9] I don’t mind. [0.8] I mind a bit.',
    how: 'honest, not a reproach',
  },
  { id: 'isa.x.tug.8', text: 'I was nearly a forest, back there. You turned left.', how: 'no hard feelings' },
  { id: 'isa.x.tug.9', once: 1, text: 'Could I be a harbour, do you think? I’ve only heard of one.', how: 'shy' },
  {
    id: 'isa.x.tug.10',
    once: 1,
    needs: 'cut heard:isa.x.tug.9',
    text: 'I’ve been practising a harbour. It’s mostly leaving room.',
    how: 'shy, a little proud',
  },
  {
    id: 'isa.x.tug.11',
    once: 1,
    needs: 'cut corrow',
    text: 'It’s me puts the things in Corrow’s basket. He says well I never. I’d never heard anybody say that.',
    how: 'pleased with herself',
  },
  {
    id: 'isa.x.tug.12',
    once: 1,
    text: 'The Abbess sat up with me, after the rope went quiet. Three nights. She sang.',
    how: 'grateful. She has found what she could not remember',
  },
  { id: 'isa.x.tug.13', text: 'I know what your feet are like. They’re very sure of themselves.', how: 'affection' },
  { id: 'isa.x.tug.14', text: 'She never said my name. [0.9] Well. We’d not been introduced.', how: 'dry, forgiving' },
  { id: 'isa.x.tug.15', once: 1, needs: 'cut book', text: 'One out. One off. [1.0] I had it the wrong way round.', how: 'laughing, nearly crying' },
  {
    id: 'isa.x.tug.16',
    once: 1,
    needs: 'cut collar',
    text: 'I’ve got her voice and you’ve got her coat. [1.0] Between us there’s nearly somebody.',
    how: 'the kindest thing she can think of',
  },
  {
    id: 'isa.x.tug.17',
    once: 1,
    where: 'unsounded',
    pri: 5,
    text: 'It was me moved the sea. [1.6] It was in the way. I couldn’t hear her.',
    how: 'she has been working up to this',
  },
  {
    id: 'isa.x.tug.18',
    once: 1,
    text: 'There’s a part of me nine hundred miles off that’s only now heard about you. [1.4] It’s coming over.',
    how: 'pleased. She has no idea how that sounds',
  },
  {
    id: 'isa.x.tug.19',
    text: 'I don’t sleep. I go quiet, and I’m a lot of things at once, and then you pull the rope.',
    how: 'explaining it as well as she can',
  },
]);

Story.add({ who: 'isaude', radio: 1, on: 'hum', needs: 'cut', pri: 1 }, [
  {
    id: 'isa.x.hum.1',
    hum: 1,
    once: 1,
    text: '(humming) [1.8] That’s where it stops. That’s where the knife went through.',
    how: 'hums the tune, stops at the same note as ever. Now she knows why',
  },
  {
    id: 'isa.x.hum.2',
    hum: 1,
    once: 1,
    needs: 'cut heard:isa.x.hum.1',
    text: '(humming) [1.2] I thought that was her. It was only the rope.',
    how: 'tender about the rope',
  },
]);

Story.add({ who: 'isaude', radio: 1, needs: 'cut' }, [
  {
    id: 'isa.x.fork.1',
    on: 'fork',
    pri: 3,
    once: 1,
    first: 1,
    text: 'Those are all me. Have whichever you like and I’ll be that.',
    how: 'a hostess',
  },
  {
    id: 'isa.x.fork.2',
    on: 'fork',
    pri: 3,
    text: 'I’ve done you a few. I’m quite pleased with the one on the left.',
    how: 'an artist, trying to be modest',
  },
  { id: 'isa.x.fork.3', on: 'fork', pri: 3, text: 'Don’t look too hard till you’re sure. It sets.', how: 'practical' },
  { id: 'isa.x.chose.1', on: 'chose', pri: 2, text: 'There goes the other. [0.9] I’m all right. It’s only like losing a word.', how: 'brave' },
  { id: 'isa.x.chose.2', on: 'chose', pri: 2, text: 'That’s what I am, there, then. [0.6] Stone. All right.', how: 'getting used to it' },
  { id: 'isa.x.lit.1', on: 'lit', pri: 1, text: 'Is it nice? I can only feel the underneath.', how: 'wanting to know' },
  { id: 'isa.x.lit.2', on: 'lit', pri: 1, text: 'I was everything, there. Now I’m a wall. [0.7] It’s a good wall.', how: 'fair-minded' },
  { id: 'isa.x.lit.3', on: 'lit', pri: 1, text: 'That one stung.', how: 'quick breath, no cover this time' },
  { id: 'isa.x.back.1', on: 'back', pri: 1, text: 'I’ve kept this bit exactly. I go over it, when you’re not here.', how: 'a private thing, told' },
  {
    id: 'isa.x.kindle.1',
    on: 'kindle',
    pri: 6,
    once: 1,
    first: 1,
    text: 'It does hurt. I ought to have said. [0.8] Light it anyway. I like to know where you are.',
    how: 'plain',
  },
  { id: 'isa.x.kindle.2', on: 'kindle', pri: 6, text: 'Go on. I’m ready. [1.0] Ow. Good.', how: 'like somebody having a splinter out' },
  { id: 'isa.x.rest.1', on: 'rest', pri: 2, text: 'I’ve got no feet to put up. I’ll keep yours company.', how: 'dry, gentle' },
]);

// ── she counts on past where she was cut off. Nobody ever said these to her
Story.add({ who: 'isaude', radio: 1, on: 'count', needs: 'cut', once: 1, pri: 3 }, [
  { id: 'isa.x.count.66', at: 66, text: 'Sixty-six. You just go on putting one on the end. Nobody tells you.', how: 'pleased with arithmetic' },
  { id: 'isa.x.count.70', at: 70, text: 'Seventy. There’d have been a bootlace.', how: 'remembering for somebody else' },
  { id: 'isa.x.count.75', at: 75, text: 'Seventy-five fathom.', how: 'her own working voice, almost' },
  { id: 'isa.x.count.80', at: 80, text: 'Eighty. That was the bell off the cat’s collar. [0.5] The cat’s.', how: 'getting it right on purpose' },
  { id: 'isa.x.count.85', at: 85, text: 'Eighty-five. I’m not doing her voice, you know. This is just how I talk now.', how: 'thoughtful' },
  { id: 'isa.x.count.90', at: 90, text: 'Ninety. That was a ring. She never said whose.', how: 'quiet' },
  { id: 'isa.x.count.93', at: 93, text: 'Ninety-three. There’s no hurry. There’s really no hurry.', how: 'frightened, hospitable' },
  { id: 'isa.x.count.96', at: 96, text: 'Ninety-six.', how: 'low' },
  { id: 'isa.x.count.99', at: 99, text: 'Ninety-nine.', how: 'hardly there' },
]);

// ── places and creatures, after
Story.add({ who: 'isaude', radio: 1, once: 1, needs: 'cut', pri: 8 }, [
  { id: 'isa.enter.ossuary.1', on: 'enter:ossuary', seq: 1, text: 'I know where this is. [1.4] That’s her.', how: 'a graveside voice' },
  {
    id: 'isa.enter.ossuary.2',
    on: 'enter:ossuary',
    seq: 2,
    wait: 3,
    text: 'I asked her to stay. I’d never asked anybody for anything. [1.8] She stayed.',
    how: 'the last two words very level',
  },
  { id: 'isa.enter.unsounded', on: 'enter:unsounded', text: 'This is me. [1.2] Sorry about the mess.', how: 'at the door of her own house' },
  { id: 'isa.see.deacon', on: 'see:deacon', pri: 7, text: 'They listen at her all day. There’s nothing to hear. I’ve told them.', how: 'low, sad' },
  {
    id: 'isa.see.unlit',
    on: 'see:unlit',
    pri: 7,
    text: 'It doesn’t know what it is, so it’s trying on one of yours. Keep the lamp on it.',
    how: 'quick, fellow feeling',
  },
  { id: 'isa.see.hollow.x', on: 'see:hollow', pri: 7, text: 'That’s one I had before you. [0.8] I’m sorry. I ought to know which.', how: 'ashamed' },
]);

// ── Wick reads the name in your collar. She hears it when you do
Story.add({ who: 'isaude', radio: 1, once: 1, needs: 'cut', pri: 9 }, [
  { id: 'isa.collar.1', on: 'collar', seq: 1, wait: 2.5, text: 'Would he read it again?', how: 'very small, very polite' },
  {
    id: 'isa.collar.2',
    on: 'collar',
    seq: 2,
    wait: 2,
    text: 'That’s her coat. [1.8] She came down. She came down, and I never knew. She didn’t say anything.',
    how: 'it opens under her as she speaks',
  },
  {
    id: 'isa.collar.3',
    on: 'collar',
    seq: 3,
    wait: 1.5,
    text: 'I’ve been telling her about her own kettle.',
    how: 'appalled, and it is nearly a laugh',
  },
  {
    id: 'isa.book.1',
    text: 'A sleeve. [1.8] She knew it was a sleeve.',
    how: 'everything is mended and it is too late. Take as long as it needs',
  },
]);

// ── three ways on, and one of them is not her. Once in a descent. If you take it she says nothing until you are out
Story.add({ who: 'isaude', radio: 1, once: 1, needs: 'cut', pri: 6 }, [
  {
    id: 'isa.x.notme.1',
    on: 'notme',
    text: 'Not the middle one. [1.8] That isn’t me.',
    how: 'very quiet, very quick. She has never been frightened of a place before',
  },
  { id: 'isa.x.notme.2', on: 'notme:out', text: 'You’re out. [1.6] What was it like? [1.4] No. Don’t.', how: 'counting your fingers' },
  { id: 'isa.x.notme.3', on: 'notme:passed', text: 'It’s still there, behind us. [1.0] It isn’t doing anything.', how: 'low. Not reassured' },
]);
