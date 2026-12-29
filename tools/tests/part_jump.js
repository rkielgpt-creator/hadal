// does the picture jump when its drawn size changes? The settled picture at 1, then the first picture at k, the settled one, the first one back at 1, and k changing with every picture.
// mean/most of 255, read at half size. Says each as it comes (as "errors", which is what tools/twins.mjs prints at once)
const g = document.createElement('canvas'); g.width = 426; g.height = 197; const x = g.getContext('2d', { willReadFrequently: true });
const grab = () => { x.drawImage(App.cv, 0, 0, 426, 197); return x.getImageData(0, 0, 426, 197).data; };
const diff = (a, b) => { let s = 0, m = 0; for (let i = 0; i < a.length; i += 4) { const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])); s += d; if (d > m) m = d; } return (s / (a.length / 4)).toFixed(2) + '/' + m; };
const draw = n => { for (let i = 0; i < n; i++) R.render(G.player.pos); }, say = (t, a) => console.error('note: ' + t + ' ' + diff(a, grab()));
try {
  draw(10); const a = grab(); draw(1); say('the same again', a);
  for (const k of [0.8, 0.5]) { R.scale(k); draw(1); say(k + ' first', a); draw(8); say(k + ' settled', a); R.scale(1); draw(1); say(k + ' first back', a); draw(8); say(k + ' settled back', a); }
  for (let i = 0; i < 10; i++) { R.scale(i % 2 ? 1 : 0.5); draw(1); } say('1 and 0.5 in turn', a); R.scale(1); draw(8);
  for (let i = 0; i < 10; i++) { R.scale(1 - 0.05 * i); draw(1); } say('sliding to 0.55', a); R.scale(1); draw(8); say('and back', a);
  console.error('note: gl error ' + gl.getError());
} catch (e) { console.error('note: THREW ' + (e.stack || e)); }
