// ───────────────────────── what the first creatures are made of (docs/WOUNDS.md). A creature that says so itself in its own file wins ─────────────────────────
{
  const say = (id, d) => Wounds.defs[id] || Wounds.body(id, d);
  // a drowned singer: cold brine and pale roe under the hide. Its right arm has grown into a bill, and it fights on without it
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
  // six human arms under a cracked bell. The arms bleed as arms do
  say('hermit', {
    blood: 'blood',
    inside: { is: 'meat', own: [0.9, 0.16, 0.05, 0.35], beat: [0.5, 1, 0.012] },
    tough: 1.1,
    where: { bone: { 1: 'bronze' } },
    parts: [0, 1, 2, 3, 4, 5].map(k => ({ id: 'arm' + k, bone: 3 + k * 3, hp: 60 })),
  });
  // the second saint, carved from old keels and caulked with pitch: he splinters, and what he weeps is black
  say('ebb', {
    blood: { is: 'tar', run: 0.7 },
    inside: { is: 'wood', n: 2.2 },
    tough: 0.9,
    bruise: [0.8, 0.74, 0.66],
    where: { layer: { SKIN: 'wood', FLESH: 'wood', IVORY: 'wood', BONE: 'wood', MEMBRANE: 'cloth' } },
  });
  // an abbess of nacre and jelly: what runs in her is light
  say('abbess', { blood: { is: 'light', glow: 2.2 }, inside: 'jelly', tough: 1.2 });
}
