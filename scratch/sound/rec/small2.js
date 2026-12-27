await setup(async()=>{UI.start(true,0,112);step(510)});
await Snd.need('foe_ebb');await settle();await wait(500);
const L=Object.keys(Snd.buf).filter(n=>SMALL[n.replace(/(\D)\d+$/,'$1')]);let sec=0;const t=performance.now();
for(const n of L){sec+=Snd.buf[n].b.duration;await Snd.overtones(Snd.buf[n].b,1)}
res.takes=L.length;res.seconds=+sec.toFixed(1);res.ms=Math.round(performance.now()-t);res.all=Object.keys(Snd.buf).length;
const t2=performance.now();await Promise.all(L.map(n=>Snd.overtones(Snd.buf[n].b,1)));res.together=Math.round(performance.now()-t2);
return ctx.startRendering();
