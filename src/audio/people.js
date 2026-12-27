// ───────────────────────── people: he does not speak, and is heard all the same ─────────────────────────
// What he chooses in a conversation he does: he knocks, rings, taps the chart, puts something in the basket (ANSWERS, by the words on the button). Those he talks
// to have their hands full meanwhile (does). What is written down is touched before it is read, and sounds like what it is written on (READS: the kinds of UI.read).
// Recipes: tools/sound/recipes/people.mjs
const ANSWERS = [
    [/^No(,|$)/, 'knockTwice'],
    [/^(Yes|Knock)\b/, 'knockOnce'],
    [/^Tap the chart/, 'tapChart'],
    [/^Tap the floor/, 'heelTap'],
    [/^Give him the .* page/, 'page'],
    [/^(Give him|Turn your collar|Let him look)/, 'sleeve'],
    [/^Pull the rope|^Pull twice/, 'lineTug'],
    [/^Send it up/, 'basketUp'],
    [/basket$/, 'basketIn'],
    [/^(Sit down|Get up)/, 'armor'],
    [/^Put it away/, 'sleeve'],
    [/^Examine/, 'readThing'],
  ],
  READS = { post: 'readWood', stone: 'readStone', chalk: 'readStone', slate: 'readSlate', brass: 'readBrass', thing: 'readThing', bottle: 'readThing' };

Object.assign(Snd, {
  // he does what the button says. False if there is nothing to be heard of it
  answers(text = '') {
    if (!this.on()) return false;
    // Corrow's bell, the one that is rung to call him
    if (/^Ring (once|twice|the bell)/.test(text)) {
      const ring = () => this.play('bell', { p: this.his(), r: 1.7, v: 0.45, keep: true });
      ring();
      if (/twice/.test(text)) this.after(0.62, ring);
      return true;
    }
    const a = ANSWERS.find(a => a[0].test(text));
    if (!a) return false;
    this.play(a[1], { p: this.his(), v: 0.8 });
    return true;
  },
  reads(kind) {
    this.play(READS[kind] || 'page', { v: 0.65 });
  },
  // who has just begun a line. Now and then nothing is heard of him, and never two things at once
  does(who) {
    if (!this.on() || !this.has(who + 'Does') || this.now() < (this.doneT || 0)) return;
    this.doneT = this.now() + 2.4 + Math.random() * 3;
    this.play(who + 'Does', { v: 0.75, pan: Math.random() * 0.5 - 0.25 });
  },
});
