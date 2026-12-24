// The web shell's own cards on the devices they are for, as pictures: the offer to keep the game on the phone, its steps in Safari of
// this year and of an older one, and a browser inside another app. Needs a site made by tools/pwa.py:
//   python3 tools/pwa.py /tmp/site --no-pictures && node tools/pg.mjs index.html 393x700 tools/tests/shell_look.mjs shots/sh_ --root /tmp/site
const safari = v =>
  `Mozilla/5.0 (iPhone; CPU iPhone OS ${v > 18 ? '18_7' : v + '_0'} like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/${v}.0 Mobile/15E148 Safari/604.1`;
export default async ({ p, cx, sleep }) => {
  const url = p.url(),
    b = cx.browser(),
    only = process.env.ONLY;
  await p.close();
  const see = async (name, opt, f) => {
    if (only && !only.split(',').includes(name)) return;
    const c = await b.newContext({ hasTouch: true, isMobile: true, deviceScaleFactor: 2, ...opt }),
      q = await c.newPage();
    q.setDefaultTimeout(900000); // this machine can be very busy
    await q.addInitScript("Object.defineProperty(navigator,'platform',{get:()=>'iPhone'})");
    q.on('pageerror', e => console.log(name, 'pageerror', e.message));
    q.on('console', m => /shell|update/i.test(m.text()) && console.log(name, m.text().slice(0, 200)));
    await q.goto(url, { waitUntil: 'commit' });
    const js = s => q.evaluate(s => (async () => await eval('(async()=>{' + s + '})()'))(), s),
      shot = async n => {
        await q.screenshot({ path: `shots/sh_${name}_${n}.jpg`, type: 'jpeg', quality: 86, timeout: 300000 });
        console.log('shot', name, n);
      };
    for (let i = 0; i < 900; i++) {
      if (await js('return typeof App!=="undefined"&&!!App.ready').catch(() => 0)) break;
      await sleep(400);
    }
    // whatever else the title asks on a first visit is answered first, as a person would
    for (let i = 0; i < 6; i++) {
      await sleep(700);
      const t = await js(`const c=document.querySelector('#layers .veil:not(.out) .card');if(!c)return '';const t=c.getAttribute('aria-label');const x=[...c.querySelectorAll('.acts button')].pop();x&&x.click();return t`);
      if (!t) break;
      console.log(name, 'answered', t);
    }
    await js('App.paused=true');
    for (let i = 0; i < 40 && !(await js('return !!document.querySelector("#keep:not(.off)")')); i++) await sleep(300);
    await sleep(1300);
    console.log(name, await js('return JSON.stringify([Update.kind,Shell.device,Shell.home&&Shell.home.t,(document.querySelector("#kept")||{}).innerText])'));
    await shot('title');
    await js('const k=document.querySelector("#keep .say");k&&k.click()');
    await sleep(1100);
    await shot('card');
    if (f) await f(js, shot);
    await c.close();
  };
  await see('iphone27', { viewport: { width: 393, height: 700 }, userAgent: safari(27) });
  await see('iphone18side', { viewport: { width: 740, height: 340 }, userAgent: safari(18) });
  await see('insta', { viewport: { width: 393, height: 700 }, userAgent: safari(27).replace(/Version.*/, 'Mobile/15E148 Instagram 400.0.0') }, async (js, shot) => {
    await js("document.querySelector('#layers .card .go').click()");
    await sleep(2600);
    await shot('stuck');
  });
};
