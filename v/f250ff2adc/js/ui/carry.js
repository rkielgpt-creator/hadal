// ───────────────────────── carrying a descent out of the browser and in again ─────────────────────────
// A copy is a small .hadal file. The whole game can also be written out again as one page with the descent inside it.
const Carry = {
  page: null, // the one-file page as it arrived, in pieces, so it can be written out again
  // Must run before the game starts eating the page: it lifts its data out of the document as it loads
  hold() {
    const data = [...document.body.querySelectorAll('script[type="text/plain"][id^="file:"]')];
    if (!data.length) return;
    const own = new Set(data);
    this.page = [...document.body.childNodes]
      .filter(n => n.id !== 'hadal-save')
      .map(n => (own.has(n) || n.nodeName === 'SCRIPT' ? n : n.nodeType === 1 ? n.outerHTML : n.textContent));
    this.head = document.head.outerHTML;
  },
  // on the web the single file may lie beside the page: <link id="whole" rel="alternate" href="…/Hadal.html">
  get far() {
    const l = document.getElementById('whole');
    return l && l.href;
  },
  // is there a way to hand out the whole game from here?
  get can() {
    return !!(this.page || this.far);
  },
  name(i, end) {
    const c = (Save.slots[i] && Save.slots[i].card) || {},
      safe = (c.place || 'a descent').replace(/[^\p{L}\p{N} '-]/gu, '').trim();
    return `Hadal - ${safe}.${end}`;
  },
  file(i) {
    const t = Save.text(i);
    return t && new File([t], this.name(i, 'hadal'), { type: 'application/octet-stream' });
  },
  // written in pieces so that a search through the page finds the descent and not this line
  MARK: '<script type="text/plain" id="' + 'hadal-save">',
  tag(i) {
    return this.MARK + Save.text(i) + '</' + 'script>\n';
  },
  // every descent, the one Continue means first
  tags() {
    const b = Save.best(),
      l = [0, 1, 2].filter(i => Save.slots[i]).sort((x, y) => (y === b) - (x === b));
    return l.map(i => this.tag(i)).join('');
  },
  // the whole game with descent i inside, with all of them ('all'), or without any (-1)
  async whole(i) {
    const tag = i === 'all' ? this.tags() : i >= 0 ? this.tag(i) : '',
      out = (parts, nm) => new File(parts, nm, { type: 'text/html' }),
      nm = i >= 0 ? this.name(i, 'html') : 'Hadal.html'; // 'all' >= 0 is false
    if (this.page) {
      const s = ['<!DOCTYPE html>\n<html lang="en">\n', this.head, '\n<body>'];
      let put = !tag;
      for (const n of this.page) {
        if (typeof n === 'string') {
          s.push(n);
          continue;
        }
        if (!put && n.type === 'text/plain') {
          s.push(tag);
          put = true;
        }
        const at = [...n.attributes].map(a => ` ${a.name}="${a.value.replace(/"/g, '&quot;')}"`).join('');
        s.push(`<script${at}>`, n.textContent, '</' + 'script>');
      }
      s.push('</body>\n</html>\n');
      return out(s, nm);
    }
    if (this.far) {
      // fetched only when asked for, and never read as one long text: a phone has better uses for the memory
      const b = await (await fetch(this.far)).blob(),
        t = await b.slice(0, 4e6).text(),
        k = t.indexOf('<script type="text/plain" id="' + 'file:');
      if (k < 0) throw new Error('not the whole game');
      const at = new TextEncoder().encode(t.slice(0, k)).length;
      return out([b.slice(0, at), tag, b.slice(at)], nm);
    }
    return null;
  },
  // Hands a file to the person: the share sheet where there is one under a thumb, a download everywhere else.
  // Must be called straight from a tap. Answers 'shared', 'saved', 'stopped' (they changed their mind) or 'tap' (ask for one more tap)
  async give(f) {
    if (window.HOST && HOST.share && /\.hadal$/.test(f.name)) return (await HOST.share(f.name, await f.text())) === false ? 'stopped' : 'shared';
    const hand = matchMedia('(pointer:coarse)').matches;
    if (hand && navigator.canShare && navigator.canShare({ files: [f] }))
      try {
        await navigator.share({ files: [f] });
        return 'shared';
      } catch (e) {
        if (e.name === 'AbortError') return 'stopped';
        if (e.name === 'NotAllowedError' && navigator.userActivation && !navigator.userActivation.isActive) return 'tap';
      }
    const a = document.createElement('a'),
      u = URL.createObjectURL(f);
    a.href = u;
    a.download = f.name;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 120000);
    return 'saved';
  },
  // Reads a .hadal file, or finds the descent inside a whole game. Answers {body} or {why}
  async read(f) {
    try {
      const head = await f.slice(0, 400).text();
      if (/^\uFEFF?\s*HADAL \d/.test(head)) return Save.unseal(await f.text());
      if (/<!doctype html|<html/i.test(head)) {
        const t = await f.slice(0, 4e6).text(), // the descent lies before the heavy things
          k = t.indexOf(this.MARK);
        return k < 0 ? { why: 'empty' } : Save.unseal(t.slice(k + this.MARK.length));
      }
      return { why: 'strange' };
    } catch (e) {
      return { why: 'damaged' };
    }
  },
  WHY: {
    strange: 'That file is not a copy of a descent. Copies end in .hadal.',
    cut: 'Part of that copy is missing. It was cut off on its way here, so ask for it again.',
    damaged: 'That copy was damaged on its way here. Ask for it again.',
    newer: 'That copy comes from a newer Hadal than this one. Update the game, then open it again.',
    empty: 'That is the whole game, but nobody had begun a descent in it.',
  },
};
document.addEventListener('DOMContentLoaded', () => Carry.hold());
