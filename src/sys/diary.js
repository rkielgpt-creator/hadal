// ───────────────────────── what the game writes down about how it runs ─────────────────────────
// Nobody here has the phone it is played on. So every ten seconds of play it notes one line about itself, and beside them what happened: a step of the governor, a page that was
// opened, a new region, a picture that took long. Nothing leaves the device by itself. In the pause: "Runs badly? Copy a report".
const Diary = {
  rows: [], // the last twenty minutes, a line each
  t0: performance.now(),
  n: 0,
  sec: 0,
  gap: 0, // the one before
  uneven: 0,
  most: 0,
  work: 0,
  busy: 0,
  clock() {
    const s = floor((performance.now() - this.t0) / 1000);
    return floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  },
  // a picture came `gap` seconds after the one before it, whose script had taken `work` seconds
  see(gap, work) {
    if (G.mode !== 'play' || G.cut || Layer.top || document.hidden) return void (this.gap = 0);
    if (!this.gap || gap > 1) return void (this.gap = gap > 1 ? 0 : gap);
    this.n++;
    this.sec += gap;
    if (abs(gap - this.gap) > 0.006) this.uneven++;
    this.gap = gap;
    this.most = max(this.most, gap);
    this.work += work;
    this.busy = max(this.busy, work);
    if (gap > 0.12) this.note(`${round(gap * 1000)} ms for one picture (script ${round(work * 1000)})`);
    if (this.sec >= 10) this.row();
  },
  row() {
    const g = Governor,
      f = (x, d = 0) => x.toFixed(d),
      p = G.player.pos;
    this.put(
      `${this.clock()} ${f(this.n / this.sec)}fps uneven ${f((100 * this.uneven) / this.n)}% worst ${f(this.most * 1000)} | script ${f((this.work / this.n) * 1000, 1)}/${f(this.busy * 1000)}${g.over ? ` handed over in ${f(g.over, 1)}` : ''} ${g.x ? 'card' : 'through the card in'} ${f(g.card() || g.last || 0)}${g.known && !g.blind ? ` whole ${g.known.most ? '<' : ''}${f(g.known.ms, 1)}` : ''} | ` +
        `step ${g.at} px ${f(R.scaleMul * (R.scaleK || 1) * 100)} 1/${App.every} of ${f(App.hz || 0)}Hz${g.fight ? ' fight' : ''} | foes ${G.foes.filter(o => !o.far && !o.dormant).length}/${G.foes.length} tris ${f(Mesh.tris / 1000)}k sounds ${Snd.live ? Snd.live.size : '?'} queue ${Work.q.length} | ${G.region || '?'} ${f(p[0])},${f(p[2])}`,
    );
    this.n = this.sec = this.uneven = this.most = this.work = this.busy = 0;
  },
  note(s) {
    const l = this.rows.length ? this.rows[this.rows.length - 1] : '';
    if (this.sec < 0.5 && l.includes(s)) return;
    this.put(`${this.clock()}   ${s}`);
  },
  put(s) {
    this.rows.push(s);
    if (this.rows.length > 260) this.rows.splice(0, 40);
  },
  text() {
    const n = navigator,
      kept = Object.entries(Governor.ways || {}).map(([k, w]) => `${k} ${w[1]} of ${w[0]}`);
    return [
      `Hadal ${(typeof Update !== 'undefined' && (Update.name || Update.version)) || ''} ${LEVEL[App.q]} (${App.qmode === 'auto' ? App.how : 'as he set it'}), hold ${Opt.get('hold')}, rate ${Opt.get('fps')}`,
      `${(n.userAgent.match(/\(([^)]*)\)/) || ['', '?'])[1]}; ${(n.userAgent.match(/(Version\/[\d.]+|CriOS\/[\d.]+|Chrome\/[\d]+|Firefox\/[\d]+)/) || ['?'])[0]}; ${matchMedia('(display-mode: standalone)').matches ? 'on the Home Screen' : 'in the browser'}`,
      `card ${App.card || '?'}; stage ${Stage.w}x${Stage.h} at ${devicePixelRatio}; drawn ${R.main ? R.main.w + 'x' + R.main.h : '?'}, shown ${R.ow}x${R.oh}; cores ${n.hardwareConcurrency || '?'}`,
      kept.length ? 'waking the card helped: ' + kept.join(', ') : '',
      ...this.rows,
    ]
      .filter(Boolean)
      .join('\n');
  },
  // the button in the pause. ok: it is on the clipboard
  async copy() {
    const text = this.text();
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      const a = document.createElement('textarea');
      a.value = text;
      a.style.cssText = 'position:fixed;left:0;top:0;opacity:0.01';
      document.body.appendChild(a);
      a.focus();
      a.setSelectionRange(0, text.length);
      let ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (e) {}
      a.remove();
      return ok;
    }
  },
};
Bus.on('region', () => Diary.note('another region'));
Bus.on('death', () => Diary.note('he died'));
