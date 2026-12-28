// ───────────────────────── a new version: the question on the title, the work, and how it went ─────────────────────────
//   const h = UI.updateCard({ version: '0.4', memo: ['One line each.'], size: 3200000, onYes() {}, onNo() {} });
//   h.progress(0…1)   h.ready(go)   h.done('words')   h.fail('why, in plain words')   h.close()
// It waits for the title and for any other card to be answered. onYes comes again if they press Try again. People may play on while
// it is fetched: then ready and fail wait for the next time the title stands there.
UI.updateCard = ({ version, memo = [], size = 0, onYes, onNo }) => {
  const esc = t => String(t).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]),
    mb = size ? (size < 1e6 ? 'Less than 1 MB' : `${size < 1e7 ? (size / 1e6).toFixed(1).replace('.0', '') : Math.round(size / 1e6)} MB`) + '. ' : '',
    KEPT = '<p class="small">Everything you have lit is kept.</p>';
  let c = null, // the card, when one is standing
    s = 'ask', // ask, work, ready, done, fail
    k = 0,
    words = '',
    go = null,
    asked = false, // already waiting for the title
    closed = false;
  const no = () => {
      if (onNo) onNo();
    },
    yes = () => {
      k = 0;
      s = 'work';
      draw();
      if (onYes) onYes();
    },
    away = () => {
      if (c) c.close();
      c = null;
    };
  const FACE = {
    ask: () => ({
      title: 'A new version',
      say: 'Something has come down the line.',
      body: `<h4>What is new${version ? ` in ${esc(version)}` : ''}</h4><ul class="memo">${memo.map(m => `<li>${esc(m)}</li>`).join('')}</ul><p class="small">${mb}Everything you have lit is kept.</p>`,
      acts: [
        { t: 'Install now', main: 1, stay: 1, f: yes },
        { t: 'Not now', stay: 1, f: () => (away(), no()) },
      ],
      back: () => (away(), no()),
    }),
    work: () => ({
      title: 'Installing',
      say: 'This takes a moment. You may play while it works.',
      body: `<div class="sound" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i><b></b></i><em></em></div>${KEPT}`,
      acts: [{ t: 'Play meanwhile', stay: 1, f: away }],
      back: away,
    }),
    ready: () => ({
      title: 'It is here',
      say: 'Hadal has to close and open once. That takes a few seconds.',
      body: KEPT,
      acts: [
        { t: 'Start it now', main: 1, stay: 1, f: () => ((s = 'done'), draw(), go && go()) },
        { t: 'Next time', stay: 1, f: away },
      ],
      back: away,
    }),
    done: () => ({ title: 'Done', say: words || 'Hadal is starting again.', body: KEPT, acts: [], back: null }),
    fail: () => ({
      title: 'It did not arrive',
      say: esc(words) || 'The new version could not be fetched.',
      body: '<p class="small">Nothing was changed and nothing was lost. You can play as before and try another time.</p>',
      acts: [
        { t: 'Try again', main: 1, stay: 1, f: yes },
        { t: 'Not now', stay: 1, f: () => (away(), no()) },
      ],
      back: () => (away(), no()),
    }),
  };
  const tell = () => {
    const b = c && c.el.querySelector('.sound');
    if (!b) return;
    const p = Math.round(sat(k) * 100);
    b.style.setProperty('--k', p / 100);
    b.setAttribute('aria-valuenow', p);
    b.lastChild.textContent = p + '%';
  };
  const draw = () => {
    if (c) c.turn(FACE[s]());
    else if (!asked && s !== 'work') {
      asked = true;
      Layer.whenQuiet(() => {
        asked = false;
        if (closed) return Layer.quiet();
        c = Layer.card({ ...FACE[s](), cls: 'newer' });
        tell();
      });
    }
    tell();
  };
  const h = {
    progress(v) {
      k = v;
      if (s !== 'work') {
        s = 'work';
        draw();
      } else tell();
    },
    ready(f) {
      s = 'ready';
      go = f;
      draw();
    },
    done(t = '') {
      s = 'done';
      words = t;
      draw();
    },
    fail(t = '') {
      s = 'fail';
      words = t;
      draw();
    },
    get shown() {
      return c && c.el === Layer.top?.el;
    },
    close() {
      closed = true;
      away();
    },
  };
  draw();
  return h;
};
