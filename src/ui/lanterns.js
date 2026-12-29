// ───────────────────────── by the chart to any light he has lit ─────────────────────────
// Every beacon he has lit burns on the chart. A tap on one asks, and then he stands beside it as if he had walked there and rested: whole, his flasks full, and everybody
// back where they belong. From anywhere, but not out of a fight, not out of the air, and not while a beacon's bell is rung. The other regions lie along the top of the sheet.
// By keys and pad: the arrows move the sheet, and Enter or A asks for the light in the middle of it, or, where there is none, opens the list of all places.
Object.assign(G, {
  // what keeps him from it now, or ''
  bound() {
    const p = this.player;
    if (this.mode !== 'play' || this.moving || p.dead || (this.cut && !UI.by)) return 'You can’t go just now.';
    if (Toll.on) return 'Not while the bell calls. See the trial through first.';
    if (this.bossF || this.foes.some(f => this.awake(f) && !f.cold && f.roused && off3(f.pos, p.pos) < 20)) return 'Something is after you. Shake it off, or put it down, and then go.';
    if (p.aloft || p.climb) return 'Not from up here. Stand on firm ground first.';
    return '';
  },
});
Object.assign(UI, {
  // the lights he has lit: [id, light], those of one region or all
  lights: region => Object.entries(G.lit || {}).filter(([, b]) => !region || b.region === region),
  regionName: id => (Regions.defs[id] || {}).name || (Regions.defs[id] || {}).sub || id,
  // asks, and goes. shut: puts away whatever he found it on. way: may show him the way on foot instead
  leap(id, shut, way) {
    const b = G.lit[id];
    if (!b) return;
    const why = G.bound(), far = b.region !== G.region, m = far || !b.p ? 0 : round(off3(b.p, G.player.pos)),
      name = b.name || 'A beacon', where = far ? this.regionName(b.region) + '.' : m + ' metres from here.';
    if (!far && b.p && m < 5) return void Layer.card({ title: name, say: 'You are standing by it.', acts: [{ t: 'Back' }] });
    if (why) return void Layer.card({ title: name, say: `${esc(where)} ${why}`, acts: [{ t: 'Back' }, ...(way ? [{ t: 'Show me the way', f: way }] : [])] });
    Layer.card({
      title: name,
      say: `${esc(where)} You’ll arrive rested, and the ordinary foes will be back on their feet.`,
      acts: [{ t: 'Go there', main: true, f: () => this.leaps(id, shut) }, ...(way ? [{ t: 'Show me the way', f: way }] : []), { t: 'Back' }],
    });
  },
  leaps(id, shut) {
    Snd.play('travel', {});
    shut();
    if (this.by && this.byUp) this.byUp(); // he was sitting by another
    if (this.held) this.held.go(); // …or had laid the game down
    if (Save.note) Save.note('leapt', 1);
    return G.toBeacon(id);
  },
  // the other regions with a light in them, along the top of the chart e, which shows D. shut: puts it away
  waters(e, D, shut) {
    const all = [...new Set(this.lights().filter(([, b]) => !b.unseen && (b.region === G.region || World.realms[b.region])).map(([, b]) => b.region))];
    if (!all.includes(G.region)) all.unshift(G.region);
    if (!all.includes(D.region)) return;
    if (all.length > 1) {
      const n = document.createElement('nav');
      n.className = 'waters';
      n.setAttribute('aria-label', 'Charts');
      n.innerHTML = all.map(r => `<button data-r="${esc(r)}"${r === D.region ? ' class="at" aria-current="true"' : ''}>${esc(this.regionName(r))}</button>`).join('');
      n.addEventListener('click', ev => {
        const q = ev.target.closest('button');
        if (!q || q.dataset.r === D.region) return;
        this.tick();
        shut();
        this.chart(q.dataset.r);
      });
      e.appendChild(n);
      n.querySelector('.at').scrollIntoView?.({ inline: 'center', block: 'nearest' });
      e.classList.add('many');
    }
    // told until he has done it once
    if (this.lights().filter(([, b]) => !b.unseen).length > 1 && !(Save.note && Save.note('leapt'))) {
      const p = document.createElement('p');
      p.className = 'tell';
      p.textContent = Input.dev === 'touch' ? 'Tap a lit beacon to go there.' : 'Choose a lit beacon to go there.';
      e.appendChild(p);
    }
  },
  // the lights on sheet S, drawn over it and always as large on the screen
  lamps(S, D) {
    const L = this.lights(D.region).filter(([, b]) => b.p && !b.unseen).map(([id, b]) => ({ id, name: b.name || 'A beacon', at: S.at(b.p[0], b.p[2]) }));
    const near = (x, y, k, r) => {
      let best = null, d = r;
      for (const l of L) {
        const e = k * hypot(l.at[0] - x, l.at[1] - y);
        if (e < d) (d = e), (best = l);
      }
      return best;
    };
    return {
      L,
      near,
      // mid: the middle of the picture, if that is what chooses; bold: names may be written
      paint(g, k, t, mid, bold) {
        const on = mid && near(mid[0], mid[1], k, 90), boxes = [];
        g.save();
        for (const l of L) {
          const p = 0.5 + 0.5 * sin(t * 0.0021 + l.at[0]), q = l === on ? 1.35 : 1;
          g.setTransform(...l.m);
          g.scale(q, q);
          const h = g.createRadialGradient(0, 0, 6, 0, 0, 30);
          h.addColorStop(0, `rgba(236,132,30,${0.62 + 0.2 * p})`);
          h.addColorStop(0.5, `rgba(240,150,48,${0.2 + 0.1 * p})`);
          h.addColorStop(1, 'rgba(240,150,48,0)');
          g.fillStyle = h;
          g.fillRect(-30, -30, 60, 60);
          g.beginPath();
          g.arc(0, 0, 12, 0, 7);
          g.fillStyle = '#0d2429';
          g.fill();
          g.lineWidth = l === on ? 2.6 : 1.8;
          g.strokeStyle = l === on ? '#fff0bf' : '#e9a94c';
          g.stroke();
          // a flame, and its heart
          g.beginPath();
          g.moveTo(0, -8.5 - 0.8 * p);
          g.bezierCurveTo(5.4, -2.5, 5, 6, 0, 6.4);
          g.bezierCurveTo(-5, 6, -5.4, -1, -1.6, -3.4);
          g.bezierCurveTo(-1.2, -5.2, -0.6, -6.6, 0, -8.5 - 0.8 * p);
          g.fillStyle = '#ffbe55';
          g.fill();
          g.beginPath();
          g.ellipse(0, 2.6, 1.9, 3 + 0.4 * p, 0, 0, 7);
          g.fillStyle = '#fff6d6';
          g.fill();
        }
        if (bold || on) {
          g.textAlign = 'center';
          g.lineJoin = 'round';
          for (const l of on ? [on, ...L.filter(l => l !== on)] : L) {
            if (!bold && l !== on) continue;
            const [a, , , , x, y] = l.m, px = 13.5 * a;
            g.setTransform(1, 0, 0, 1, x, y + 27 * a);
            g.font = `italic 600 ${px}px Georgia, serif`;
            const w = g.measureText(l.name).width / 2 + 4 * a, b = [x - w, y + 14 * a, x + w, y + 32 * a];
            if (boxes.some(q => q[0] < b[2] && b[0] < q[2] && q[1] < b[3] && b[1] < q[3])) continue;
            boxes.push(b);
            g.lineWidth = 4.2 * a;
            g.strokeStyle = 'rgba(238,228,200,.94)';
            g.strokeText(l.name, 0, 0);
            g.fillStyle = '#5a2110';
            g.fillText(l.name, 0, 0);
          }
        }
        // where Enter and A choose
        if (mid && !on) {
          const [a, x, y] = l0;
          g.setTransform(a, 0, 0, a, x, y);
          g.beginPath();
          g.arc(0, 0, 7, 0, 7);
          g.strokeStyle = 'rgba(90,33,16,.8)';
          g.lineWidth = 1.4;
          g.stroke();
        }
        g.restore();
      },
      // where everything stands on the canvas: K drawn points to one of the sheet, from ox, oy; s: how many to one of the screen
      place(K, ox, oy, s, mid) {
        for (const l of L) l.m = [s, 0, 0, s, ox + l.at[0] * K, oy + l.at[1] * K];
        if (mid) l0 = [s, ox + mid[0] * K, oy + mid[1] * K];
      },
    };
  },
});
let l0 = null;
