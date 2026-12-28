// ───────────────────────── what of their moves is for whom (kit_wits.js) ─────────────────────────
// Those whose moves were written before there were wits, or by somebody else. catch: for one who always rolls. stop: for one who strings his blows together.
// deny: for one who drinks. edge: near a brink that nothing guards.
for (const [M, L] of [
  [CLK_MOVES, { catch: ['backlap'], stop: ['slap', 'mallet'], deny: ['edge'] }],
  [BUO_MOVES, { catch: ['ring'], stop: ['butt', 'kick', 'torch'], deny: ['shot', 'swoop', 'haul'], edge: ['kick'] }],
  [TOP_MOVES, { catch: ['lash', 'buffet'], stop: ['furl', 'smother'], deny: ['stoop', 'drag'] }],
  [VIG_MOVES, { catch: ['wave'], stop: ['hand', 'noose'], deny: ['rush', 'spout'] }],
])
  for (const t in L) for (const n of L[t]) if (M[n] && M[n].use && !M[n].use.tags.includes(t)) M[n].use.tags = [...M[n].use.tags, t];
if (BUO_MOVES.kick) BUO_MOVES.kick.over = true; // in lead boots
