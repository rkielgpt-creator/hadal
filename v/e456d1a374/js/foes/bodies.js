
{
  const say = (id, d) => Wounds.defs[id] || Wounds.body(id, d);

  say('chorister', {
    blood: 'brine',
    inside: 'drowned',
    parts: [
      { id: 'forearmL', bone: 8, hp: 24 },
      { id: 'armL', bone: 7, hp: 34 },
      { id: 'bill', bone: 12, hp: 44 },
      { id: 'armR', bone: 11, hp: 60, needs: 'heavy' },
      { id: 'legL', bone: 15, only: 'dead' },
      { id: 'legR', bone: 19, only: 'dead' },
      { id: 'head', bone: 4, only: 'dead' },
    ],
    cleave: true,
  });

  say('hermit', {
    blood: 'blood',
    inside: { is: 'meat', own: [0.9, 0.16, 0.05, 0.35], beat: [0.5, 1, 0.012] },
    tough: 1.1,
    where: { bone: { 1: 'bronze' } },
    parts: [0, 1, 2, 3, 4, 5].map(k => ({ id: 'arm' + k, bone: 3 + k * 3, hp: 60 })),
  });

  say('ebb', {
    blood: { is: 'tar', run: 0.7 },
    inside: { is: 'wood', n: 2.2 },
    tough: 0.9,
    bruise: [0.8, 0.74, 0.66],
    where: { layer: { SKIN: 'wood', FLESH: 'wood', IVORY: 'wood', BONE: 'wood', MEMBRANE: 'cloth' } },
  });

  say('abbess', { blood: { is: 'light', glow: 2.2 }, inside: 'jelly', tough: 1.2 });
}
