// A brass needle in play and an erasable course on the chart. Keep the
// engraving pristine so the player can still take a clean copy away.
Object.assign(UI, {
  needle(dt) {
    const e = this.el.needle, tip = Guide.step(dt);
    if (!tip || this.bf || G.combat || G.player.dead || G.player.lock || !this.el.place.classList.contains('off')) {
      if (!e.hidden) e.hidden = true;
      return;
    }
    if (e.hidden) e.hidden = false;
    // the page is only told when the needle has really turned
    const a = wrapA(G.cam.yaw - yawOf(G.player.pos, [tip.x, 0, tip.z])), turn = 'rotate(' + a.toFixed(3) + 'rad)';
    if (e._turn !== turn) e.firstElementChild.style.transform = e._turn = turn;
    if (tip !== e._tip) {
      e._tip = tip;
      e.lastElementChild.textContent = tip.m + ' m';
      e.lastElementChild.className = tip.up > 0 ? 'up' : tip.up < 0 ? 'down' : '';
      e.setAttribute('aria-label', tip.name + ', ' + tip.m + ' metres' + (tip.up ? (tip.up > 0 ? ', above you' : ', below you') : ''));
    }
  },
  places(plan, select, shut) {
    const lit = this.lights().sort(([, a], [, b]) => (b.region === G.region) - (a.region === G.region) || (a.region < b.region ? -1 : 1)),
      groups = [
      ['Your course', ['active']], ['Not explored yet', ['open']], ['Beacons', ['beacon']],
      ['People and things', ['page', 'item', 'npc', 'sign']], ['Landmarks', ['room']], ['No way there yet', ['blocked']],
    ];
    const glyph = { page: 'book', item: 'pearl', beacon: 'flare', open: 'rise', npc: 'ear', sign: 'kept' };
    this.screen({
      title: 'Places',
      say: 'Choose a place, and a brass needle points the way to it as you walk.',
      cls: 'gazette',
      build(main, s) {
        // every light he has lit, here and elsewhere: he may stand beside it at once (lanterns.js)
        if (shut && lit.length) {
          main.insertAdjacentHTML('beforeend', '<h3>Beacons you’ve lit</h3>');
          for (const [id, l] of lit) {
            const b = document.createElement('button'), far = l.region !== G.region;
            b.innerHTML = ico('flare') + '<span>' + esc(l.name || 'A beacon') + '<small>' + esc(UI.regionName(l.region)) + '</small></span><em>' + (far || !l.p ? 'Go there' : Math.ceil(off3(l.p, G.player.pos)) + ' m') + '</em>';
            b.dataset.leap = id;
            b.onclick = () => UI.leap(id, () => { s.close(); shut(); });
            main.appendChild(b);
          }
        }
        const data = plan.places.filter(q => q.kind !== 'beacon' || !lit.some(([, l]) => l.region === G.region && l.p && hypot(l.p[0] - q.x, l.p[2] - q.z) < 3)).sort((a, b) => a.m - b.m);
        for (const [group, kinds] of groups) {
          const items = data.filter(q => kinds.includes(!Number.isFinite(q.m) ? 'blocked' :
            q.key === Guide.pin?.key ? 'active' : q.kind));
          if (!items.length) continue;
          const h = document.createElement('h3');
          h.textContent = group;
          main.appendChild(h);
          for (const q of items) {
            const b = document.createElement('button'), current = q.key === Guide.pin?.key;
            b.disabled = !Number.isFinite(q.m);
            b.innerHTML = ico(current ? 'close' : glyph[q.kind] || 'chart') +
              '<span>' + esc(q.name) + '<small>' + esc(q.detail) + '</small></span><em>' +
              (b.disabled ? 'Closed' : current ? 'Clear' : q.m < 2 ? 'Here' : Math.ceil(q.m) + ' m') + '</em>';
            b.onclick = () => {
              s.close();
              select(current ? null : q);
            };
            main.appendChild(b);
          }
        }
      },
    });
  },
  course(e, S, D, here, go, shut) {
    const plan = Guide.plan(D, S.F), button = e.querySelector('.setcourse'), list = e.querySelector('.places');
    if (Guide.pin?.region === D.region) Guide.restore(plan);
    let path = [], pin = null;
    const draw = () => {
      pin = Guide.field?.q;
      button.hidden = !pin;
      if (!pin) return;
      button.querySelector('span').textContent = pin.name + ' · ' + Math.ceil(pin.m) + ' m';
      path = Guide.field.flood.path(plan.here).map(p => S.at(...p));
    };
    const select = q => {
      if (q && !Number.isFinite(q.m)) {
        Layer.card({ title: q.name, say: 'You can’t walk there from here. Travel from a beacon, or look for a closed passage.', acts: [{ t: 'Back' }] });
        return;
      }
      if (q) {
        if (!Guide.set(plan, q)) return;
        go(S.at(q.x, q.z));
      } else Guide.clear();
      draw();
      this.tick();
      Save.soon('chart');
    };
    draw();
    button.onclick = () => select(null);
    list.onclick = () => { this.tick(); this.places(plan, select, shut); };
    return {
      // on foot to a light he has lit
      to(id) {
        const { p } = G.lit[id];
        select(plan.places.find(q => q.kind === 'beacon' && hypot(q.x - p[0], q.z - p[2]) < 3));
      },
      tap(x, y, k) {
        let best, d = 23;
        for (const q of plan.places) {
          const [u, v] = S.at(q.x, q.z), a = k * hypot(x - u, y - v);
          if (a < d) { best = q; d = a; }
        }
        if (best) select(best);
      },
      paint(g, k) {
        if (!pin || !path.length) return;
        g.save();
        g.lineCap = g.lineJoin = 'round';
        g.beginPath();
        g.moveTo(...here);
        for (const p of path) g.lineTo(...p);
        g.strokeStyle = 'rgba(255,242,191,.9)';
        g.lineWidth = 4.8 / k;
        g.stroke();
        g.strokeStyle = '#004453';
        g.lineWidth = 2.5 / k;
        g.setLineDash([4 / k, 4 / k]);
        g.stroke();
        g.setLineDash([]);
        g.translate(...S.at(pin.x, pin.z));
        g.scale(1 / k, 1 / k);
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(-6.7, -11);
        g.arc(0, -15, 8, 2.6, 6.83);
        g.closePath();
        g.fillStyle = '#003e49';
        g.strokeStyle = '#fff0bf';
        g.lineWidth = 1.6;
        g.fill();
        g.stroke();
        g.beginPath();
        g.arc(0, -15, 3.2, 0, 7);
        g.fillStyle = '#ffce72';
        g.fill();
        g.restore();
      },
    };
  },
});
