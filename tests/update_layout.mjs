// Run after building dist. CHROME=/path/to/chromium node tests/update_layout.mjs
// Use the real release screens without waiting for 3D. No DOM clicks or
// automated scrolling into view. A phone has to reach each button as drawn.
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const { chromium, webkit } = createRequire(import.meta.url)('playwright');
const apple = process.env.BROWSER === 'webkit';
const browser = await (apple ? webkit : chromium).launch(apple ? {} : {
  executablePath: process.env.CHROME, args: ['--no-sandbox'],
});
const root = new URL('../', import.meta.url);
const {memo,details,version} = JSON.parse(fs.readFileSync(new URL(process.argv[3] || 'version.json', root)));
const old = ['46dcf82d4c', 'd670486359', '5c41b48487'];
const notes = JSON.parse(fs.readFileSync(new URL('v/5c41b48487/index.html', root), 'utf8')
  .match(/id="hadal-version">([^<]+)/)[1]).memo;
const sizes = [
  [393,852,59,34], [375,812,44,34], [320,568,20,0], [430,932,59,34],
  [852,393,0,21,59], [568,320,0,0], [667,375,0,0], [768,1024,24,20], [568,252,0,0],
];
const errors = [];
let checks = 0, taps = 0;
try {
  const page = await browser.newPage({ viewport: {width:393,height:852}, hasTouch:true, isMobile:true });
  page.on('pageerror', e => errors.push(e.message));
  async function open(build) {
    await page.goto(new URL(build + '/index.html?manual', root).href);
    await page.evaluate(async () => {
      await Save.ready;
      Stage.el = $('#stage');
      Stage.fit();
      Input.dev = 'touch';
      UI.build();
      G.mode = 'title';
      UI.el.title.classList.remove('off');
      $('#load').remove();
      UI.el.fade.remove();
      document.body.classList.add('touch');
    });
    await page.addStyleTag({content:'*{transition:none!important;animation:none!important}'});
  }
  async function size([width,height,top,bottom,side=0], scale=1) {
    await page.setViewportSize({width,height});
    await page.evaluate(([top,bottom,side,scale])=>{
      for(const [d,v] of Object.entries({it:top,ib:bottom,il:side,ir:side}))
        document.body.style.setProperty('--'+d,v+'px');
      Opt.v.text = scale;
      Stage.fit();
    },[top,bottom,side,scale]);
  }
  async function show(lines) {
    await page.evaluate(({memo,version}) => {
      window.answer = '';
      window.promptCard = UI.updateCard({
        version, memo, size:692115,
        onYes:()=>window.answer='yes', onNo:()=>window.answer='no',
      });
    },{memo:lines,version});
  }
  async function buttons(count, tap) {
    const list = await page.locator('.veil.in .acts button').evaluateAll(buttons=>buttons.map(b=>{
      const r=b.getBoundingClientRect(), x=r.x+r.width/2, y=r.y+r.height/2;
      const inset=d=>parseFloat(getComputedStyle(document.body).getPropertyValue('--'+d))||0;
      const visible = r.top>=inset('it') && r.bottom<=innerHeight-inset('ib') &&
        r.left>=inset('il') && r.right<=innerWidth-inset('ir') && r.height>=44 && r.width>=44 &&
        b.contains(document.elementFromPoint(x,y));
      return {visible,x,y,w:r.width,h:r.height,label:b.textContent};
    }));
    assert.equal(list.length,count);
    assert(list.every(q=>q.visible),JSON.stringify([page.viewportSize(),list]));
    checks++;
    if(tap!==undefined){
      const {x,y} = list[tap];
      await page.touchscreen.tap(x,y);
      taps++;
    }
  }
  for (const v of old) {
    await open('v/'+v);
    // Fixed legacy dialog sizes require portrait on very small phones
    // with the largest text, even when this release sends no bullets.
    for (const dims of sizes.slice(0,6)) for (const scale of [1,1.35]) {
      if (scale > 1 && (dims[1] === 320 || memo.length)) continue;
      await size(dims,scale);
      for(const choice of [1,0]){
        await show(memo);
        await buttons(2,choice);
        assert.equal(await page.evaluate(()=>window.answer),choice?'no':'yes');
        await page.evaluate(()=>window.promptCard.close());
      }
    }
  }
  await open('v/9e6aa27d13');
  for (const dims of sizes) {
    await size(dims,1.35);
    for (const choice of [1,0]) {
      await show(details);
      await buttons(2,choice);
      assert.equal(await page.evaluate(()=>window.answer),choice?'no':'yes');
      await page.evaluate(()=>window.promptCard.close());
    }
  }
  await open(process.argv[2] || 'dist');
  // Drag the actual text, then rotate with the same card still open.
  // A programmatic scroll alone would miss a canceled touch event.
  if (!apple) {
    await size(sizes[0],1.35);
    await show(notes);
    const session = await page.context().newCDPSession(page);
    const pane = page.locator('.veil.in .wrds'), r = await pane.boundingBox();
    const drag = (type, offset) => session.send('Input.dispatchTouchEvent', {
      type, touchPoints: offset ? [{x:r.x+r.width/2, y:r.y+r.height*offset}] : [],
    });
    await pane.evaluate(p=>p.addEventListener('scrollend',()=>p.dataset.done=1,{once:true}));
    await drag('touchStart',0.85);
    for (const y of [0.7,0.55,0.4,0.25]) await drag('touchMove',y);
    await drag('touchEnd');
    await page.waitForFunction(()=>document.querySelector('.veil.in .wrds[data-done]')?.scrollTop>20, null, {timeout:3000});
    await buttons(2);
    await size(sizes[4],1.35);
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    await buttons(2,1);
    assert.equal(await page.evaluate(()=>window.answer),'no');
    await session.detach();
  }
  for (const dims of sizes) for (const scale of [1,1.35]) {
    await size(dims,scale);
    await show(notes.concat(notes));
    await buttons(2);
    const scroll = await page.evaluate(()=>{
      const pane=document.querySelector('.veil.in .wrds');
      pane.scrollTop=pane.scrollHeight;
      return pane.scrollTop > 0 && pane.scrollHeight-pane.clientHeight-pane.scrollTop<1;
    });
    assert(scroll,'release notes not scrollable');
    await buttons(2,1);
    assert.equal(await page.evaluate(()=>window.answer),'no');
    await show(notes);
    await buttons(2,0);
    assert.equal(await page.evaluate(()=>window.answer),'yes');
    await buttons(1);
    await page.evaluate(()=>window.promptCard.fail('The connection went away. '.repeat(12)));
    await buttons(2,0);
    await page.evaluate(()=>window.promptCard.ready(()=>window.answer='restart'));
    await buttons(2,0);
    assert.equal(await page.evaluate(()=>window.answer),'restart');
    await page.evaluate(()=>window.promptCard.close());
  }
  // Exercise the shorter cards at extreme dimensions. The live rollback
  // and single-file paths are covered by tools/tests/update.mjs.
  for (const dims of [sizes[2],sizes[5],sizes[8]]) {
    await size(dims,1.35);
    for (const file of [true,false]) {
      await page.evaluate(file=>{
        window.answer = '';
        const ok = () => window.answer = 'done';
        Layer.card({
          cls:'newer', title:file?'The new version is ready':'Back on 0.5',
          say:file?'This page cannot replace itself, so the new one is a file.':
            'The last update did not start on this device, so the version before it is back.',
          body:'<p class="small">Your descents are already inside it. Open that one from now on.</p>',
          acts:file?[{t:'Save the file',main:1},{t:'Not now',f:ok}]:[{t:'All right',main:1,f:ok}],
        });
      },file);
      await buttons(file?2:1,file?1:0);
      assert.equal(await page.evaluate(()=>window.answer),'done');
    }
  }
  assert.deepEqual(errors,[]);
  console.log({checks,taps,legacy:old.length,viewports:sizes.length});
} finally {
  await browser.close();
}
