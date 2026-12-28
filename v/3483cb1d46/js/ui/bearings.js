// The inscriptions over the silt have an equivalent menu on touch, keyboard and pad.
UI.bearings = function (f) {
  if (Layer.top || App.paused || G.mode !== 'play' || G.cut) return;
  const hints = { fight: 'A guard', vista: 'A lookout', quiet: 'Quiet ground', treasure: 'A cache', refuge: 'Shelter' },
    bearings = f.options.length === 3 ? ['Left', 'Ahead', 'Right'] : ['Left', 'Right'];
  Input.let();
  App.paused = true;
  const leave = () => {
    App.paused = false;
    App.last = performance.now();
  };
  Layer.card({
    title: 'Choose a bearing',
    say: 'Your lantern will hold one path in place.',
    cls: 'bearings',
    acts: f.options.map((q, k) => ({
      t: `<b>${bearings[k]}</b> ${esc(Story.heading(q))}<small>${hints[q.kind] || 'Passage'}${q.rest ? ' · Beacon' : ''} · ${q.metres} m${abs(q.rise) > 1 ? (q.rise > 0 ? ' uphill' : ' downhill') : ''}</small>`,
      f: () => {
        leave();
        World.takeBearing(f, q.index);
      },
    })).concat({ t: 'Step back', f: leave }),
    back: leave,
  });
};
