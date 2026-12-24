// node tools/pg.mjs "dev.html?manual" 390x700 tools/tests/tour.mjs shots/tour_ --touch    the bot plays the prologue; a picture at each of the moments that matter
export default async ({ p, js, sleep, shot }) => {
  await js(`window.MANUAL=1;window.FORCE_Q=1;await App.boot();App.qmode=1;eval(await (await fetch('/tools/bot.js').then(r=>r.ok?r:fetch('tools/bot.js'))).text()+';window.Bot=Bot');Bot.god=true;Snd.play=()=>{};Snd.music=()=>{};document.querySelector('#load')&&document.querySelector('#load').remove();R.render(G.focus||G.player.pos);gl.finish();`); await shot('0title');
  await js(`UI.start(true);Bot.i=0;window.adv=async(ok,max=60*200)=>{for(let i=0;i<max;i++){Bot.tick();G.update(1/60);if(ok())break;}for(const e of document.querySelectorAll('#fade'))e.style.transition='none';R.render(G.focus||G.player.pos);gl.finish();await new Promise(r=>setTimeout(r,350));};`);
  const go = async (n, c, max) => { await js(`await adv(()=>(${c}),${max || 12000})`); await shot(n); };
  await go('1walk', `G.mode==='play'&&!G.cut&&G.player.pos[2]>6`); await go('2fight', `G.player.state==='attack'&&G.foes.some(f=>f.state==='hurt'||f.state==='stagger')`); await go('3death', `G.foes.some(f=>f.dead&&f.dt>.6)||G.foes.filter(f=>f.dead).length>0`, 6000);
  await go('4hermit', `G.foes.some(f=>/Hermit/.test(f.constructor.name)&&f.state==='attack')`, 20000); await go('5boss', `Shoal.fight&&Shoal.ondrel.foe.state==='attack'&&!G.cut`, 20000); await go('6phase', `G.cut&&Shoal.fight`, 20000);
};
