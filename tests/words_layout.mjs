// CHROME=/path/to/chromium node tests/words_layout.mjs dist
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium, webkit } = createRequire(import.meta.url)('playwright');
const apple = process.env.BROWSER === 'webkit';
const browser = await (apple ? webkit : chromium).launch(apple ? {} : {
  executablePath: process.env.CHROME, args: ['--no-sandbox'],
});
const sizes = [
  // Width, height, safe top, bottom and sides, menu and dialogue scales.
  [852,393,0,21,59,1,1], [393,852,59,34,0,1,1],
  [320,568,20,0,0,1.35,1.6], [568,320,0,0,0,1.35,1.6],
  [568,252,0,0,0,1.35,1.6], [667,375,0,0,0,1,1], [844,390,0,21,47,1.35,1.6],
  [768,1024,24,20,0,1.35,1.6], [1366,768,0,0,0,1,1],
];
const errors = [];
let pages = 0;
try {
  const page = await browser.newPage({ hasTouch:true, isMobile:true });
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(new URL('../' + (process.argv[2] || 'dist') + '/index.html?manual', import.meta.url).href);
  await page.evaluate(async () => {
    await Save.ready;
    Stage.el = $('#stage');
    Stage.fit();
    Input.dev = 'touch';
    Input.touch = true;
    UI.build();
    G.mode = 'play';
    G.player = {};
    $('#load').remove();
    UI.el.fade.remove();
    UI.el.title.remove();
    UI.el.fl.innerHTML = UI.flame.repeat(3);
    UI.hud(true);
    UI.touchLive();
    window.check = (ok, why) => { if (!ok) throw Error(innerWidth+'px '+why); };
  });
  await page.addStyleTag({ content: '*{transition:none!important;animation:none!important}' });
  for (const size of sizes) {
    const [width,height] = size;
    await page.setViewportSize({width,height});
    const count = await page.evaluate(async ([w,h,top,bottom,side,text,subs]) => {
      for (const [d,v] of Object.entries({it:top,ib:bottom,il:side,ir:side}))
        document.body.style.setProperty('--'+d,v+'px');
      const phone = w < 1100;
      document.body.classList.toggle('touch',phone);
      Input.dev = phone ? 'touch' : 'key';
      Input.touch = phone;
      Opt.v.text = text;
      Opt.v.subSize = subs;
      Opt.apply('subSize');
      Stage.fit();
      UI.lay();
      const rect = e => e.getBoundingClientRect();
      const inside = (e, b = {left:side,top,right:w-side,bottom:h-bottom}) => {
        const q = rect(e);
        return q.height > 0 && q.width > 0 && q.top >= b.top-1 && q.bottom <= b.bottom+1 &&
          q.left >= b.left-1 && q.right <= b.right+1;
      };
      const clear = (e, obstacle) => {
        const a = rect(e), b = rect(obstacle);
        check(a.bottom <= b.top || a.top >= b.bottom || a.right <= b.left || a.left >= b.right,
          e.className+' intersects '+(obstacle.id || obstacle.className));
      };
      UI.clearWords();
      UI.use('Read');
      UI.place('The Hanging Sea','Shoal of the First Fathom');
      UI.note({ title:'Your first beacon', text:'Rest here to refill your lantern.' });
      UI.speak(2.8);
      const remaining = UI.notices[0].secs;
      UI.sub(Story.L['isa.teach.lamp']);
      UI.speak(0.5);
      check(UI.el.notes.hidden && UI.notices[0].secs === remaining, 'notice under speech');
      if (w === 852) check(UI.S.pages.length <= 2, 'fragmented caption');
      const p = UI.el.say.firstElementChild;
      const controls = [...document.querySelectorAll('#touch button,#pz,#cz,#use,#me')];
      let count = 0;
      const lines = Story.ids.map(id => Story.L[id]).filter(l => l.on && l.on !== 'read' && l.text);
      for (const l of lines) {
        UI.sub({...l,secs:Story.len(l)});
        const s = UI.S;
        check(s.pages.map(q => q.text).join(' ') === l.text.trim().replace(/\s+/g,' '), 'missing words in '+l.id);
        for (const q of s.pages) {
          s.t = q.at;
          UI.showCaption();
          check(q.at < s.total && q.text && p.textContent.endsWith(q.text), 'timing '+l.id);
          check(inside(p), 'caption outside stage '+l.id);
          const style = getComputedStyle(p);
          const rows = (p.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom)) / parseFloat(style.lineHeight);
          check(rows <= 2.1, 'caption wraps to '+rows+' lines in '+l.id+' '+p.textContent);
          if (phone) for (const e of controls) if (e.offsetWidth) clear(p,e);
          count++;
        }
      }
      UI.sub(null);
      UI.speak(0.1);
      check(!UI.el.notes.hidden && UI.notices[0].secs < remaining, 'notice did not resume');
      UI.use(null);
      UI.clearWords();
      const t = UI.talk('wick');
      const e = t.el, said = e.querySelector('.said');
      let advanced = false;
      const turn = t.say(Story.L['wick.a1'],0.01).then(() => advanced = true);
      check(inside(e.querySelector('.advance')), 'Continue outside safe area');
      check(inside(said,rect(e.firstChild)), 'uncontained speech');
      check(!advanced,'skipped text');
      Layer.top.keep();
      await turn;
      await t.say(Story.L['wick.e3'],1,true);
      const replies = ['Give him the Shoal page','Tap the chart','Examine the candlewick','Pull the rope twice','Tap the floor with your heel','Get up'];
      const answer = t.ask(replies);
      const box = e.querySelector('.answers');
      check(inside(box) && inside(box,rect(e.firstChild)) && inside(said,rect(e.firstChild)), 'answers overflow');
      check(inside(box.firstChild,rect(box)), 'missing first choice');
      check(said.scrollWidth <= said.clientWidth+1 && box.scrollWidth <= box.clientWidth+1, 'horizontal scroll');
      check(Input.read(1/60,0).mag === 0, 'moving during a choice');
      box.firstChild.focus({ preventScroll:true });
      for (let i=1;i<replies.length;i++) Layer.key('ArrowDown');
      check(document.activeElement === box.lastChild && inside(box.lastChild,rect(box)), 'missing last choice');
      Layer.key('Enter');
      check(await answer === 5,'wrong choice');
      t.close();
      const end = UI.read(Story.L['page.kelp']);
      const card = Layer.top.el;
      check(inside(card.querySelector('.face')) && inside(card.querySelector('.alt')), 'reading overflow');
      Layer.back();
      await end;
      const selected = UI.bearings({options:['fight','quiet','treasure'].map((kind,i) => ({metres:40,id:i,kind,region:'kelp'}))});
      const acts = Layer.top.el.querySelector('.acts');
      check(inside(acts),'fork overflow');
      Layer.back();
      await selected;
      return count;
    },size);
    pages += count;
  }
  // The game loop keeps reading input during dialogue. Each A press must
  // advance one line only, even if a menu appears on that same frame.
  await page.evaluate(async () => {
    const frame = () => new Promise(requestAnimationFrame);
    const pad = {connected:true, axes:[0,0,0,0], buttons:Array.from({length:17},() => ({pressed:false}))};
    Object.defineProperty(navigator, 'getGamepads', {value:() => [pad], configurable:true});
    Input.dev = 'pad';
    Input.padPrev = [];
    const t = UI.talk('corrow');
    let stage = 0;
    const scene = async () => {
      await t.say(Story.L['cor.a1'],0.01);
      stage++;
      await t.say(Story.L['cor.a2'],0.01);
      stage++;
      await t.ask(['Ring once','Ring twice']);
      stage++;
    };
    const done = scene();
    for (let i=0;i<4;i++) await frame();
    check(stage === 0, 'manual mode advanced without input');
    const press = async () => {
      pad.buttons[0].pressed = true;
      Input.read(1/60,0);
      await frame();
      await frame();
      pad.buttons[0].pressed = false;
      Input.read(1/60,0);
      await frame();
    };
    await press();
    check(stage === 1, 'one press skipped a line');
    await press();
    check(stage === 2 && t.el.querySelectorAll('.answers button').length === 2, 'one press chose a reply');
    await press();
    check(stage === 3, 'could not confirm a reply');
    await done;
    t.close();
    Opt.v.autoTalk = 1;
    const auto = UI.talk('wick');
    await Promise.race([
      auto.say(Story.L['wick.a1'],0.01),
      new Promise((_, reject) => setTimeout(() => reject(Error('auto mode stalled')),3000)),
    ]);
    auto.close();
  });
  assert.deepEqual(errors,[]);
  console.log({viewports:sizes.length,pages});
} finally {
  await browser.close();
}
