// ───────────────────────── the voice on the rope, after the cut ─────────────────────────
// It knows now that it isn't Isaude. It is the sea floor, more or less, and it learnt to talk by listening to her. It is slower to answer, curious
// about ordinary things, and honest. It never asks you for anything. Each line says plainly what it has worked out, or what it doesn't understand.
// needs: cut (you have held the end), collar (Wick has read the name), book (you have read what was in the pocket)

Story.add({ who: 'isaude', radio: 1, on: 'low', needs: 'cut', pri: 7 }, [
  { id: 'isa.x.low.1', text: 'Hold on, please! I don’t want to lose you as well.', how: 'plain fear' },
  { id: 'isa.x.low.2', text: 'I wish I had hands, so that I could catch you. Drink something!', how: 'means it' },
  { id: 'isa.x.low.3', text: 'What would Isaude say? [0.4] Drink some light! That’s what she’d say.', how: 'helpless, then sure' },
  { id: 'isa.x.low.4', text: 'Get away from them for a moment! I’ll keep the ground steady for you.', how: 'quick' },
  { id: 'isa.x.low.5', text: 'You’re hurt. Drink some light, quickly!', how: 'careful' },
  { id: 'isa.x.low.6', needs: 'cut collar', text: 'Breathe! [0.4] Oh. You don’t breathe. Then drink something!', how: 'the old rhythm, tripping' },
]);

Story.add({ who: 'isaude', radio: 1, needs: 'cut' }, [
  { id: 'isa.x.drink.1', on: 'drink', text: 'Oh! I could feel that too. It tickled.', how: 'delighted' },
  { id: 'isa.x.drink.2', on: 'drink', needs: 'cut heard:isa.drink.3', text: 'Kit told Isaude that the light tasted like a penny. [0.5] What’s a penny?', how: 'curious' },
  { id: 'isa.x.drink.3', on: 'drink', text: 'That’s better. You’re standing up straight again.', how: 'relief' },
  { id: 'isa.x.drink.4', on: 'drink', text: 'Did you know that there’s a jellyfish in your lantern? That’s where the light comes from.', how: 'pleased to know something' },
  { id: 'isa.x.empty.1', on: 'empty', text: 'There’s no light left to drink, so be careful.', how: 'low', pri: 5 },
]);

Story.add({ who: 'isaude', radio: 1, on: 'won', needs: 'cut', pri: 4 }, [
  { id: 'isa.x.won.1', text: 'I nearly opened a hole in the ground under them. [0.6] But you might have fallen in too, so I didn’t.', how: 'confessing to a kindness' },
  { id: 'isa.x.won.2', text: 'I held my breath until it was over. [0.5] At least, that’s what Isaude used to say. I haven’t got any breath.', how: 'puzzled, pleased' },
  { id: 'isa.x.won.3', text: 'When you won a fight, Isaude would have said “Well done”. [0.7] So, well done.', how: 'the first half a quotation, the second half not' },
  { id: 'isa.x.won.4', text: 'They were frightened, all the time you were fighting. They aren’t now. [0.5] I thought you’d like to know.', how: 'quiet, offered as comfort' },
]);

Story.add({ who: 'isaude', radio: 1, on: 'again', needs: 'cut', pri: 6 }, [
  {
    id: 'isa.x.again.1',
    once: 1,
    first: 1,
    text: 'I used to think that the beacons brought you back. [0.7] It’s me. Every time you fall, I put you back together.',
    how: 'discovering it',
  },
  { id: 'isa.x.again.2', text: 'There you are. I’ve put you back beside the light.', how: 'warm' },
  { id: 'isa.x.again.3', text: 'I don’t like it when you’re gone. I can’t feel your footsteps.', how: 'plain' },
  { id: 'isa.x.again.4', text: 'I’ve tried to put you back together just as you were. Tell me if I’ve got anything wrong.', how: 'conscientious' },
  { id: 'isa.x.again.5', text: 'I was afraid that you’d had enough. [0.6] I’m glad you got up again.', how: 'relief' },
]);

Story.add({ who: 'isaude', radio: 1, on: 'tug', needs: 'cut', pri: 2 }, [
  {
    id: 'isa.x.name',
    on: 'count',
    at: 64,
    once: 1,
    must: 1,
    pri: 5,
    text: 'Sixty-four fathoms. [0.7] I’ve been using Isaude’s name. May I keep it? I haven’t got one of my own.',
    how: 'shy. Asking to keep something that was lent',
  },
  { id: 'isa.x.tug.1', text: 'Two pulls! [0.5] I love it when you do that.', how: 'glowing' },
  {
    id: 'isa.x.tug.2',
    once: 1,
    text: 'I’ve worked something out. Isaude had a kettle, for making tea. She also had a cat, and the cat was called Kettle. [0.5] They’re two different things!',
    how: 'triumph, small and real',
  },
  { id: 'isa.x.tug.3', text: 'What’s a Tuesday? [0.4] Isaude was always glad when one was over.', how: 'curious' },
  {
    id: 'isa.x.tug.4',
    needs: 'cut heard:isa.tug.8',
    text: 'Isaude used to say that a gull was staring at her like a judge. [0.5] What’s a gull? Is it a kind of lawyer?',
    how: 'quite serious',
  },
  { id: 'isa.x.tug.5', text: 'When Isaude laughed, it sounded like a drawer full of spoons falling downstairs. I’ve been practising, but I can’t do it.', how: 'fond, defeated' },
  { id: 'isa.x.tug.6', text: 'I learnt six hundred words from Isaude. [0.5] Forty of them are about rope.', how: 'dry' },
  {
    id: 'isa.x.tug.7',
    once: 1,
    text: 'When your light touches me, I have to stay in one shape. [0.6] I don’t mind. But now and then I miss the others.',
    how: 'honest, not a reproach',
  },
  { id: 'isa.x.tug.8', text: 'I’d nearly finished growing a forest for you, back there. [0.4] Then you went the other way.', how: 'no hard feelings' },
  {
    id: 'isa.x.tug.11',
    once: 1,
    needs: 'cut corrow.met',
    text: 'You know the things in Corrow’s basket? I put them there. [0.5] Every time he finds one, he says, “Well, I never!”',
    how: 'pleased with herself',
  },
  {
    id: 'isa.x.tug.12',
    once: 1,
    text: 'After Isaude stopped talking, I was very lonely. The Abbess noticed. She sat with me for three nights, and sang.',
    how: 'grateful. She has found what she could not remember',
  },
  { id: 'isa.x.tug.13', text: 'I always know which foot you’re going to put down next. You lean on me a little first.', how: 'affection' },
  { id: 'isa.x.tug.14', text: 'Isaude never knew that I was listening. [0.5] I wish that somebody had introduced us.', how: 'dry, forgiving' },
  {
    id: 'isa.x.tug.15',
    once: 1,
    needs: 'cut book',
    text: 'It says in her notebook that she let the cat out, and took the kettle off the stove. [0.6] I’d always had them the wrong way round.',
    how: 'laughing, nearly crying',
  },
  {
    id: 'isa.x.tug.16',
    on: 'talked:wick',
    once: 1,
    pri: 8,
    wait: 14,
    needs: 'cut collar',
    text: 'I’ve got her voice, and you’ve got her coat. [0.7] Between the two of us, there’s quite a lot of her left.',
    how: 'the kindest thing she can think of',
  },
  {
    id: 'isa.x.tug.18',
    once: 1,
    text: 'I’m very big, you know. There’s a part of me, nine hundred miles from here, that’s only just felt your first step.',
    how: 'pleased. She has no idea how that sounds',
  },
  {
    id: 'isa.x.tug.19',
    text: 'I don’t sleep. I just stop being anywhere in particular. [0.6] Then you pull twice, and I’m here again.',
    how: 'explaining it as well as she can',
  },
]);

Story.add({ who: 'isaude', radio: 1, on: 'hum', needs: 'cut', pri: 1 }, [
  {
    id: 'isa.x.hum.1',
    hum: 1,
    once: 1,
    text: '(Hums, then stops.) [0.9] Now I know why I always stop there. That’s where the knife went through the rope.',
    how: 'hums the tune, stops at the same note as ever. Now she knows why',
  },
  {
    id: 'isa.x.hum.2',
    hum: 1,
    once: 1,
    needs: 'cut heard:isa.x.hum.1',
    text: '(Hums softly.) [0.7] I always thought that it was Isaude, humming. [0.5] It was only the rope.',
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
    text: 'All of these roads are me. Choose the one you like, and I’ll hold it still for you.',
    how: 'a hostess',
  },
  { id: 'isa.x.fork.2', on: 'fork', pri: 3, text: 'I’ve made you some roads to choose from. [0.4] I’m rather proud of the one on the left.', how: 'an artist, trying to be modest' },
  { id: 'isa.x.fork.3', on: 'fork', pri: 3, text: 'Take your time. Once you’ve chosen a road, I can’t change it any more.', how: 'practical' },
  { id: 'isa.x.chose.1', on: 'chose', pri: 2, text: 'The other roads have gone now. [0.5] I always miss them for a while.', how: 'brave' },
  { id: 'isa.x.chose.2', on: 'chose', pri: 2, text: 'I can feel the road going hard under your feet. That’s your lantern doing it.', how: 'getting used to it' },
  { id: 'isa.x.lit.1', on: 'lit', pri: 1, text: 'What does this road look like? I can only feel it from underneath.', how: 'wanting to know' },
  { id: 'isa.x.lit.2', on: 'lit', pri: 1, text: 'This bit of me could have been anything, until you lit it. [0.5] I quite like being a road.', how: 'fair-minded' },
  { id: 'isa.x.lit.3', on: 'lit', pri: 1, text: 'Ow! [0.4] Don’t worry. It always stings a little when your light touches new ground.', how: 'quick breath, no cover this time' },
  { id: 'isa.x.back.1', on: 'back', pri: 1, text: 'I’ve kept this place just as you left it. I was careful not to move.', how: 'a private thing, told' },
  {
    id: 'isa.x.kindle.1',
    on: 'kindle',
    pri: 6,
    once: 1,
    first: 1,
    text: 'When you light a beacon, it burns me. I used to think it was sparks from the stove. [0.5] It’s worth it. I always know where you are.',
    how: 'plain',
  },
  { id: 'isa.x.kindle.2', on: 'kindle', pri: 6, text: 'Ow! [0.4] Never mind me. It’s nice to know where you are.', how: 'sharp, then relieved' },
  { id: 'isa.x.rest.1', on: 'rest', pri: 2, text: 'Put your feet up. I haven’t got any, but I’ll keep you company.', how: 'dry, gentle' },
]);

// ── she counts on past where she was cut off. Nobody ever said these to her
Story.add({ who: 'isaude', radio: 1, on: 'count', needs: 'cut', once: 1, pri: 3 }, [
  { id: 'isa.x.count.66', at: 66, text: 'Sixty-six fathoms. Counting’s easy, once you know that you can just go on.', how: 'pleased with arithmetic' },
  { id: 'isa.x.count.70', at: 70, text: 'Seventy fathoms. Isaude tied something to the rope at every ten. I’d tie a bootlace here.', how: 'remembering for somebody else' },
  {
    id: 'isa.x.count.75',
    at: 75,
    must: 1,
    text: 'Seventy-five fathoms. [0.7] Isaude told Kit about harbours. They’re where boats go to be safe. I’d like to be one.',
    how: 'shy',
  },
  { id: 'isa.x.count.80', at: 80, text: 'Eighty fathoms. I’d tie Kettle’s bell here. [0.4] That’s Kettle the cat.', how: 'getting it right on purpose' },
  { id: 'isa.x.count.85', at: 85, text: 'Eighty-five fathoms. I’ve stopped copying Isaude. Had you noticed? This is just how I talk.', how: 'thoughtful' },
  { id: 'isa.x.count.90', at: 90, text: 'Ninety fathoms. Isaude did tie something here, down at the end of the rope. It’s a ring. She never said whose.', how: 'quiet' },
  {
    id: 'isa.x.count.93',
    at: 93,
    must: 1,
    text: 'Ninety-three fathoms. I’ve been practising being a harbour. [0.5] Do you think a boat would feel safe here?',
    how: 'shy, a little proud',
  },
  {
    id: 'isa.x.count.96',
    at: 96,
    must: 1,
    text: 'Ninety-six fathoms. [1.0] I have to tell you something. It was me who lifted the sea. [1.0] It was so loud that I couldn’t hear Isaude through it.',
    how: 'she has been working up to this since the Bight',
  },
  { id: 'isa.x.count.98', at: 98, text: 'Ninety-eight fathoms. We’re nearly there. You don’t have to hurry.', how: 'frightened, hospitable' },
  { id: 'isa.x.count.99', at: 99, text: 'Ninety-nine fathoms.', how: 'hardly there' },
]);

// ── places and creatures, after
Story.add({ who: 'isaude', radio: 1, once: 1, needs: 'cut', pri: 8 }, [
  { id: 'isa.enter.ossuary.1', on: 'enter:ossuary', seq: 1, text: 'I know these bones. [0.8] They’re the bones of a whale. She was my friend.', how: 'quiet as a graveside' },
  {
    id: 'isa.enter.ossuary.2',
    on: 'enter:ossuary',
    seq: 2,
    wait: 3,
    text: 'When the sea went up, the other whales went with it. I was lonely, so I asked her to stay. [0.8] She stayed, and she died of it.',
    how: 'the last words very level',
  },
  { id: 'isa.enter.unsounded', on: 'enter:unsounded', text: 'You’re right inside me now. All of this is me. [0.7] I’m sorry about the mess.', how: 'at the door of her own house' },
  { id: 'isa.see.deacon', on: 'see:deacon', pri: 7, text: 'They’re listening for the whale’s heart. [0.5] Nobody has told them that it stopped.', how: 'low, sad' },
  {
    id: 'isa.see.unlit',
    on: 'see:unlit',
    pri: 7,
    text: 'That thing can copy anybody it likes, but only in the dark. Keep your lantern on it!',
    how: 'quick, fellow feeling',
  },
  { id: 'isa.see.hollow.x', on: 'see:hollow', pri: 7, text: 'That’s another of the divers. [0.5] I talked to every one of them, and I called them all Kit.', how: 'ashamed' },
]);

// ── Wick reads the name in your collar. She hears it when you do
Story.add({ who: 'isaude', radio: 1, once: 1, needs: 'cut', pri: 9 }, [
  { id: 'isa.collar.1', on: 'collar', seq: 1, wait: 2.5, text: 'What was that name? [0.8] Would he read it again, please?', how: 'very small, very polite' },
  {
    id: 'isa.collar.2',
    on: 'collar',
    seq: 2,
    wait: 2,
    text: 'Then you’re wearing Isaude’s coat. [1.0] She came down here after all. She came to find me.',
    how: 'it opens under her as she speaks',
  },
  {
    id: 'isa.collar.3',
    on: 'collar',
    seq: 3,
    wait: 1.5,
    text: 'And I’ve been telling you all about her kettle. [0.6] You must have hung on the hook right next to it.',
    how: 'appalled, and it is nearly a laugh',
  },
  {
    id: 'isa.book.1',
    text: '“Like a child tugging at my sleeve.” [1.0] So she knew. She knew that I only wanted to talk.',
    how: 'everything is mended and it is too late. Take as long as it needs',
  },
]);

// ── three ways on, and one of them is not her. Once in a descent. If you take it she says nothing until you are out
Story.add({ who: 'isaude', radio: 1, once: 1, needs: 'cut', pri: 6 }, [
  {
    id: 'isa.x.notme.1',
    on: 'notme',
    text: 'Don’t take the middle road. [0.6] I didn’t make that one, and I don’t know what did.',
    how: 'very quiet, very quick. She has never been frightened of a place before',
  },
  { id: 'isa.x.notme.2', on: 'notme:out', text: 'You’re back! [0.7] I couldn’t feel you at all in there.', how: 'counting your fingers' },
  {
    id: 'isa.x.notme.3',
    on: 'notme:passed',
    text: 'When you pass a road by, it always disappears. [0.7] That middle one’s still there.',
    how: 'low. Not reassured',
  },
]);
