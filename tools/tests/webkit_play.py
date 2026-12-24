for i in range(300):
    if js("return typeof App!=='undefined'&&!!App.ready"):break
    time.sleep(.5)
print('ready %.1fs'%(time.time()-t0),js("return JSON.stringify({left:document.querySelectorAll('script[type=\"text/plain\"]').length,q:App.q,err:App.err||null})"))
print('streamed',ajs("await Assets.idle();return Object.values(Assets.packs).map(k=>k.name+' '+k.state).join()+' sounds '+Object.keys(Snd.buf).length"),'%.1fs'%(time.time()-t0))
js("App.loop=()=>{};window.step=(n,dt=1/60)=>{for(let i=0;i<n;i++)G.update(dt);};window.bot=n=>{for(let i=0;i<n;i++){Bot.tick();G.update(1/60);}};Input.device('touch');");js(open('/home/claude/game/tools/bot.js').read()+";window.Bot=Bot;Bot.god=true;")
r=js("""UI.start();Bot.i=0;const log=[];let last='';const t0=performance.now();let n=0;for(let i=0;i<60*260&&G.mode!=='end';i++){bot(1);n++;const k=[G.mode,G.cut,Shoal.arena,Shoal.fight,(Shoal.ondrel&&Shoal.ondrel.foe||{}).phase2].join();if(k!==last){last=k;log.push((i/60).toFixed(0)+'s '+G.mode+(G.cut?' cut':'')+(Shoal.arena?' arena':'')+((Shoal.ondrel&&Shoal.ondrel.foe||{}).phase2?' p2':''));}}return JSON.stringify({end:G.mode,err:App.err||null,ms:+((performance.now()-t0)/n).toFixed(2),log})""");print(r)
