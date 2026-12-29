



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

  answers(text = '') {
    if (!this.on()) return false;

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

  does(who) {
    if (!this.on() || !this.has(who + 'Does') || this.now() < (this.doneT || 0)) return;
    this.doneT = this.now() + 2.4 + Math.random() * 3;
    this.play(who + 'Does', { v: 0.75, pan: Math.random() * 0.5 - 0.25 });
  },
});
