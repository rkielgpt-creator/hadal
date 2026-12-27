await setup(async()=>{UI.start(true,0,112);step(510)});
await Snd.need('foe_ebb');await Snd.need('foe_penitent');await settle();for(const k in Snd.ix.packs)if(/^kit_hull/.test(k))await Snd.need(k);await settle();
const P=b=>{const x=b.getChannelData(0),w=2*Math.PI*420/b.sampleRate,a=1/(1+w);let e=x;for(let p=0;p<3;p++){const y=new Float32Array(e.length);let v=0,s=0;for(let i=0;i<e.length;i++){v=a*(v+e[i]-s);s=e[i];y[i]=v}e=y}let s=0,t=0;for(let i=0;i<x.length;i++){s+=e[i]*e[i];t+=x[i]*x[i]}return [b.sampleRate,b.length,+(10*Math.log10(t/x.length)).toFixed(1),+(10*Math.log10(s/x.length)).toFixed(1)]};
for(const n of ['ebbSlam1','ebbStep1','heart2','fall1','landBig2','bellSlam2','penitentStep1','penitentRoll','kit_hull_d1','deny2','layLow1','stepStone1'])res[n]=Snd.buf[n]?P(Snd.buf[n].b):null;
return ctx.startRendering();
