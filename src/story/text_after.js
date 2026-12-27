// ───────────────────────── the voice on the line, after the cut ─────────────────────────
// The same voice with the furniture taken out. Slower to answer. Curious. It will not ask you for anything.
// needs: cut (you have held the end), collar (Wick has read the name), book (you have read what was in the pocket)

Story.add({ who: 'isaude', radio: 1, on: 'low', needs: 'cut', pri: 7 }, [
  { id: 'isa.x.low.1', text: 'Hold on. You’re the last one left.', how: 'plain fear' },
  { id: 'isa.x.low.2', text: 'I wish I could catch you.', how: 'means it' },
  { id: 'isa.x.low.3', text: 'Isaude would know what to do.', how: 'helpless' },
  { id: 'isa.x.low.4', text: 'Lean on me. I’m right under you.', how: 'quick' },
  { id: 'isa.x.low.5', text: 'Your light’s fading. Stay with me.', how: 'careful' },
  { id: 'isa.x.low.6', needs: 'cut collar', text: 'Breathe! [0.4] Oh. You don’t breathe.', how: 'the old rhythm, tripping' },
]);

Story.add({ who: 'isaude', radio: 1, needs: 'cut' }, [
  { id: 'isa.x.drink.1', on: 'drink', text: 'That sip tickled all the way down.', how: 'delighted' },
  { id: 'isa.x.drink.2', on: 'drink', text: 'It tastes of pennies, she said. What’s a penny?', how: 'curious' },
  { id: 'isa.x.drink.3', on: 'drink', text: 'I can feel your weight again.', how: 'relief' },
  { id: 'isa.x.drink.4', on: 'drink', text: 'The jellyfish in your lamp says it can spare a little.', how: 'passing on a message' },
  { id: 'isa.x.empty.1', on: 'empty', text: 'No light left to drink. Be careful.', how: 'low', pri: 5 },
]);

Story.add({ who: 'isaude', radio: 1, on: 'won', needs: 'cut', pri: 4 }, [
  { id: 'isa.x.won.1', text: 'I nearly opened a hole under your enemy. [0.6] You might have fallen in too.', how: 'confessing to a kindness' },
  { id: 'isa.x.won.2', text: 'I held my breath through that fight. [0.5] Where did I get a breath?', how: 'puzzled, pleased' },
  { id: 'isa.x.won.3', text: 'Isaude would have said, “Well done.” [0.7] Well done.', how: 'the first half a quotation, the second half not' },
  { id: 'isa.x.won.4', text: 'I felt the fear go out of them at the end.', how: 'quiet, offered as comfort' },
]);

Story.add({ who: 'isaude', radio: 1, on: 'again', needs: 'cut', pri: 6 }, [
  { id: 'isa.x.again.1', once: 1, first: 1, text: 'I thought the beacon brought you back. [0.7] It was me.', how: 'discovering it' },
  { id: 'isa.x.again.2', text: 'There you are. I kept your place by the light.', how: 'warm' },
  { id: 'isa.x.again.3', text: 'It’s too quiet here without your footsteps.', how: 'plain' },
  { id: 'isa.x.again.4', text: 'I tried to put everything back where you left it.', how: 'conscientious' },
  { id: 'isa.x.again.5', text: 'I wondered if you’d stay down this time. [0.6] I’m glad you didn’t.', how: 'relief' },
]);

Story.add({ who: 'isaude', radio: 1, on: 'tug', needs: 'cut', pri: 2 }, [
  {
    id: 'isa.x.name',
    on: 'count',
    at: 64,
    once: 1,
    must: 1,
    pri: 5,
    text: 'Sixty-four fathoms. [0.7] Can I keep the name Isaude? I haven’t got another.',
    how: 'shy. Asking to keep something that was lent',
  },
  { id: 'isa.x.tug.1', text: 'Two pulls. [0.5] My favourite sound in the world.', how: 'glowing' },
  {
    id: 'isa.x.tug.2',
    once: 1,
    text: 'I’ve worked it out. She had a kettle for tea and a cat called Kettle.',
    how: 'triumph, small and real',
  },
  { id: 'isa.x.tug.3', text: 'What’s a Tuesday? Isaude was always glad when it was over.', how: 'curious' },
  {
    id: 'isa.x.tug.4',
    needs: 'cut heard:isa.tug.8',
    text: 'That gull on the sill… [0.5] Is a gull a kind of magistrate?',
    how: 'quite serious',
  },
  { id: 'isa.x.tug.5', text: 'Isaude laughed like a drawerful of spoons falling out. I can’t do it.', how: 'fond, defeated' },
  { id: 'isa.x.tug.6', text: 'Isaude taught me six hundred words. Forty of them mean rope.', how: 'dry' },
  {
    id: 'isa.x.tug.7',
    once: 1,
    text: 'Your light fixes me in one shape. [0.6] Sometimes I miss the others.',
    how: 'honest, not a reproach',
  },
  { id: 'isa.x.tug.8', text: 'I nearly grew you a forest back there. Then you chose a different road.', how: 'no hard feelings' },
  {
    id: 'isa.x.tug.11',
    once: 1,
    needs: 'cut corrow.met',
    text: 'I fill Corrow’s basket. [0.5] Every time, he says, “Well, I never.”',
    how: 'pleased with herself',
  },
  {
    id: 'isa.x.tug.12',
    once: 1,
    text: 'When the line went quiet, the Abbess sat with me. Sang for three nights.',
    how: 'grateful. She has found what she could not remember',
  },
  { id: 'isa.x.tug.13', text: 'I know which foot you’ll put down next. I can feel you shift your weight.', how: 'affection' },
  { id: 'isa.x.tug.14', text: 'Isaude never called me by name. [0.5] We were never properly introduced.', how: 'dry, forgiving' },
  { id: 'isa.x.tug.15', once: 1, needs: 'cut book', text: 'She let the cat out and took the kettle off. [0.6] I had them the wrong way round.', how: 'laughing, nearly crying' },
  {
    id: 'isa.x.tug.16',
    on: 'talked:wick',
    once: 1,
    pri: 8,
    wait: 14,
    needs: 'cut collar',
    text: 'I’ve got her voice. You’ve got her coat. [0.7] Between us, we’ve nearly got her back.',
    how: 'the kindest thing she can think of',
  },
  {
    id: 'isa.x.tug.18',
    once: 1,
    text: 'Nine hundred miles away, a part of me has only just felt your first step.',
    how: 'pleased. She has no idea how that sounds',
  },
  {
    id: 'isa.x.tug.19',
    text: 'I don’t sleep. I spread out. [0.6] Two pulls and I’m here with you again.',
    how: 'explaining it as well as she can',
  },
]);

Story.add({ who: 'isaude', radio: 1, on: 'hum', needs: 'cut', pri: 1 }, [
  {
    id: 'isa.x.hum.1',
    hum: 1,
    once: 1,
    text: '(Hums, then stops.) [0.9] That’s the note I heard when the knife cut the rope.',
    how: 'hums the tune, stops at the same note as ever. Now she knows why',
  },
  {
    id: 'isa.x.hum.2',
    hum: 1,
    once: 1,
    needs: 'cut heard:isa.x.hum.1',
    text: '(Hums softly.) [0.7] I thought Isaude sang that tune. It was the rope.',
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
    text: 'I can be any of those paths. Choose one and I’ll hold still.',
    how: 'a hostess',
  },
  {
    id: 'isa.x.fork.2',
    on: 'fork',
    pri: 3,
    text: 'I made these roads for you. I’m rather proud of the one on the left.',
    how: 'an artist, trying to be modest',
  },
  { id: 'isa.x.fork.3', on: 'fork', pri: 3, text: 'Take your time. Once you choose, the path sets hard.', how: 'practical' },
  { id: 'isa.x.chose.1', on: 'chose', pri: 2, text: 'I miss the roads you didn’t take. [0.5] It’s like forgetting a word.', how: 'brave' },
  { id: 'isa.x.chose.2', on: 'chose', pri: 2, text: 'I can feel the stone setting under your feet.', how: 'getting used to it' },
  { id: 'isa.x.lit.1', on: 'lit', pri: 1, text: 'How does the road look? I can only feel the underside.', how: 'wanting to know' },
  { id: 'isa.x.lit.2', on: 'lit', pri: 1, text: 'I had so many shapes to choose from. [0.5] I quite like being a road.', how: 'fair-minded' },
  { id: 'isa.x.lit.3', on: 'lit', pri: 1, text: 'That patch of silt stung as it set.', how: 'quick breath, no cover this time' },
  { id: 'isa.x.back.1', on: 'back', pri: 1, text: 'I’ve kept this place just as you left it. I practise while you’re away.', how: 'a private thing, told' },
  {
    id: 'isa.x.kindle.1',
    on: 'kindle',
    pri: 6,
    once: 1,
    first: 1,
    text: 'Lighting a beacon hurts. [0.5] It’s worth it. I always know where to find you.',
    how: 'plain',
  },
  { id: 'isa.x.kindle.2', on: 'kindle', pri: 6, text: 'Ow! [0.4] I know where you are now.', how: 'sharp, then relieved' },
  { id: 'isa.x.rest.1', on: 'rest', pri: 2, text: 'I haven’t any feet to put up. I’ll keep yours company.', how: 'dry, gentle' },
]);

// ── she counts on past where she was cut off. Nobody ever said these to her
Story.add({ who: 'isaude', radio: 1, on: 'count', needs: 'cut', once: 1, pri: 3 }, [
  { id: 'isa.x.count.66', at: 66, text: 'Sixty-six fathoms. Counting’s easy once you know you can go on.', how: 'pleased with arithmetic' },
  { id: 'isa.x.count.70', at: 70, text: 'Seventy fathoms. I’d tie a bootlace here.', how: 'remembering for somebody else' },
  { id: 'isa.x.count.75', at: 75, must: 1, text: 'Seventy-five fathoms. [0.7] Could I be a harbour? I’ve only heard of them.', how: 'shy' },
  { id: 'isa.x.count.80', at: 80, text: 'Eighty fathoms. I’d mark it with Kettle’s bell. [0.4] The cat’s.', how: 'getting it right on purpose' },
  { id: 'isa.x.count.85', at: 85, text: 'Eighty-five fathoms. I’m not copying Isaude any more. This is how I sound.', how: 'thoughtful' },
  { id: 'isa.x.count.90', at: 90, text: 'Ninety fathoms. Here’s where Isaude tied a ring. She never said whose.', how: 'quiet' },
  {
    id: 'isa.x.count.93',
    at: 93,
    must: 1,
    text: 'Ninety-three fathoms. I’m learning to be a harbour. Would a boat feel safe here?',
    how: 'shy, a little proud',
  },
  {
    id: 'isa.x.count.96',
    at: 96,
    must: 1,
    text: 'Ninety-six fathoms. [1.0] I lifted the sea. [1.0] I couldn’t hear Isaude through it.',
    how: 'she has been working up to this since the Bight',
  },
  { id: 'isa.x.count.98', at: 98, text: 'Ninety-eight fathoms. We can take as long as we like.', how: 'frightened, hospitable' },
  { id: 'isa.x.count.99', at: 99, text: 'Ninety-nine fathoms.', how: 'hardly there' },
]);

// ── places and creatures, after
Story.add({ who: 'isaude', radio: 1, once: 1, needs: 'cut', pri: 8 }, [
  { id: 'isa.enter.ossuary.1', on: 'enter:ossuary', seq: 1, text: 'I know those bones. [0.8] That’s the whale who stayed with me.', how: 'quiet as a graveside' },
  {
    id: 'isa.enter.ossuary.2',
    on: 'enter:ossuary',
    seq: 2,
    wait: 3,
    text: 'I asked her to stay. [0.8] The other whales went up with the sea. She stayed.',
    how: 'the last two words very level',
  },
  { id: 'isa.enter.unsounded', on: 'enter:unsounded', text: 'You’re inside me now. [0.7] Sorry about the mess.', how: 'at the door of her own house' },
  { id: 'isa.see.deacon', on: 'see:deacon', pri: 7, text: 'They’re still listening for the whale’s heart.', how: 'low, sad' },
  {
    id: 'isa.see.unlit',
    on: 'see:unlit',
    pri: 7,
    text: 'It can copy any shape. Keep your lamp on it.',
    how: 'quick, fellow feeling',
  },
  { id: 'isa.see.hollow.x', on: 'see:hollow', pri: 7, text: 'Another Fathomer. [0.5] I wish I knew which one.', how: 'ashamed' },
]);

// ── Wick reads the name in your collar. She hears it when you do
Story.add({ who: 'isaude', radio: 1, once: 1, needs: 'cut', pri: 9 }, [
  { id: 'isa.collar.1', on: 'collar', seq: 1, wait: 2.5, text: 'Would Wick read the name again?', how: 'very small, very polite' },
  {
    id: 'isa.collar.2',
    on: 'collar',
    seq: 2,
    wait: 2,
    text: 'Isaude came down after me. [1.0] All this time you’ve been wearing her coat.',
    how: 'it opens under her as she speaks',
  },
  {
    id: 'isa.collar.3',
    on: 'collar',
    seq: 3,
    wait: 1.5,
    text: 'I’ve been telling Isaude stories about her own kettle.',
    how: 'appalled, and it is nearly a laugh',
  },
  {
    id: 'isa.book.1',
    text: 'Like a child tugging a sleeve. [1.0] She knew what my two pulls meant.',
    how: 'everything is mended and it is too late. Take as long as it needs',
  },
]);

// ── three ways on, and one of them is not her. Once in a descent. If you take it she says nothing until you are out
Story.add({ who: 'isaude', radio: 1, once: 1, needs: 'cut', pri: 6 }, [
  {
    id: 'isa.x.notme.1',
    on: 'notme',
    text: 'Keep off the middle road. [0.6] I didn’t make it.',
    how: 'very quiet, very quick. She has never been frightened of a place before',
  },
  { id: 'isa.x.notme.2', on: 'notme:out', text: 'You’re back. [0.7] I couldn’t feel your footsteps in there.', how: 'counting your fingers' },
  { id: 'isa.x.notme.3', on: 'notme:passed', text: 'That other road is still there. [0.7] It should have disappeared.', how: 'low. Not reassured' },
]);
