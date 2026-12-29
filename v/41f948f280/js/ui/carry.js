

const Carry = {
  page: null,

  hold() {
    const data = [...document.body.querySelectorAll('script[type="text/plain"][id^="file:"]')];
    if (!data.length) return;
    const own = new Set(data);
    this.page = [...document.body.childNodes]
      .filter(n => n.id !== 'hadal-save')
      .map(n => (own.has(n) || n.nodeName === 'SCRIPT' ? n : n.nodeType === 1 ? n.outerHTML : n.textContent));
    this.head = document.head.outerHTML;
  },

  get far() {
    const l = document.getElementById('whole');
    return l && l.href;
  },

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

  MARK: '<script type="text/plain" id="' + 'hadal-save">',
  tag(i) {
    return this.MARK + Save.text(i) + '</' + 'script>\n';
  },

  tags() {
    const b = Save.best(),
      l = [0, 1, 2].filter(i => Save.slots[i]).sort((x, y) => (y === b) - (x === b));
    return l.map(i => this.tag(i)).join('');
  },

  async whole(i) {
    const tag = i === 'all' ? this.tags() : i >= 0 ? this.tag(i) : '',
      out = (parts, nm) => new File(parts, nm, { type: 'text/html' }),
      nm = i >= 0 ? this.name(i, 'html') : 'Hadal.html';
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

      const b = await (await fetch(this.far)).blob(),
        t = await b.slice(0, 4e6).text(),
        k = t.indexOf('<script type="text/plain" id="' + 'file:');
      if (k < 0) throw new Error('not the whole game');
      const at = new TextEncoder().encode(t.slice(0, k)).length;
      return out([b.slice(0, at), tag, b.slice(at)], nm);
    }
    return null;
  },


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

  async read(f) {
    try {
      const head = await f.slice(0, 400).text();
      if (/^\uFEFF?\s*HADAL \d/.test(head)) return Save.unseal(await f.text());
      if (/<!doctype html|<html/i.test(head)) {
        const t = await f.slice(0, 4e6).text(),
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
