// node platform/web/start.mjs PAGE OUT   photographs the game's own loading screen at the size of every iPhone and iPad (start.json),
// so that the picture iOS shows while the app starts is the very one that follows. PAGE is dist/index.html.
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const HERE = path.dirname(fileURLToPath(import.meta.url)),
  { slot } = await import(path.join(HERE, '../../tools/slot.mjs')),
  { chromium } = createRequire('/opt/npm-tools/node_modules/')('playwright');
const [page, out] = process.argv.slice(2),
  html = fs.readFileSync(page, 'utf8'),
  css = fs.readFileSync(path.join(path.dirname(page), 'css/game.css'), 'utf8'),
  load = /<div id="load"[\s\S]*?<\/svg>/.exec(html)[0];
fs.mkdirSync(out, { recursive: true });
await slot('gpu');
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
for (const [w, h, d] of JSON.parse(fs.readFileSync(path.join(HERE, 'start.json'), 'utf8')))
  for (const [x, y] of [
    [w, h],
    [h, w],
  ]) {
    const cx = await b.newContext({ viewport: { width: x, height: y }, deviceScaleFactor: d }),
      p = await cx.newPage();
    // the words and the bar keep their places, unseen, so that the mark does not jump when the page takes over
    await p.setContent(`<!doctype html><style>${css}</style><style>#load p,#load i{visibility:hidden}</style><body>${load}<p>Lowering the line</p><i><b></b></i></div>`);
    await p.screenshot({ path: `${out}/${x * d}x${y * d}.jpg`, type: 'jpeg', quality: 82 });
    await cx.close();
  }
await b.close();
process.exit(0);
