import {createRequire} from 'node:module';const {chromium}=createRequire('/tmp/w/')('playwright');
const b=await chromium.launch({args:['--no-sandbox']});const p=await b.newPage();
const r=await p.evaluate(async()=>{
 const test=async(n,turn)=>{const SR=32000,S=60,c=new OfflineAudioContext(2,SR*S,SR);const buf=c.createBuffer(1,SR*5,SR);const d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()-.5;
  for(let k=0;k<n;k++){const s=c.createBufferSource();s.buffer=buf;s.loop=true;const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=9000;const g=c.createGain(),q=c.createStereoPanner();for(const a of [f.frequency,f.Q,f.gain,f.detune,q.pan])a.automationRate='k-rate';s.connect(f);f.connect(g);g.connect(q);q.connect(c.destination);
   if(turn)for(let t=0;t<S;t+=.05)g.gain.setTargetAtTime(Math.random(),t,.02);s.start()}
  const t0=performance.now();await c.startRendering();return performance.now()-t0};
 await test(4,1);const o={};for(const [n,t] of [[0,0],[1,1],[2,1],[5,1],[20,1]]){const l=[];for(let i=0;i<5;i++)l.push(await test(n,t));l.sort((a,b)=>a-b);o[n]=+(l[2]/600).toFixed(3)}return o});
console.log('share of one core, in %:',JSON.stringify(r));await b.close();
