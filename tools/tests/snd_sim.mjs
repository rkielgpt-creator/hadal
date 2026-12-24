// Plays a scripted scene through the real sound engine, faster than life, and writes what would be heard.
//   node tools/pg.mjs tools/tests/snd.html 320x200 tools/tests/snd_sim.mjs SCENE[,only=mus|amb|sfx]     -> build/snd/sim/SCENE.wav
// A scene is {len, at:[[seconds, 'js'], ...], each:'js run every step'}. In the js: S = Snd, say(name, x, z, o), t = now.
import fs from 'fs';
const walk = (a, b, v = 0.6) => { const o = []; for (let t = a; t < b; t += 0.46) o.push([t, `say('step',0,0,{v:${v}})`]); return o; };
const foe = (t0, t1, id = 'chorister', d0 = 22, d1 = 2.4) => [[t0, `G.foes=[{kindName:'${id}',state:'hunt',pos:[0,0,${d0}],maxHp:100}];say('${id}Notice',0,${d0})`], ...Array.from({ length: Math.round((t1 - t0) * 2) }, (_, i) => [t0 + i / 2, `G.foes[0]&&(G.foes[0].pos[2]=Math.max(${d1},${d0}-${i}*${(d0 - d1) / 10}))`])];
const fight = (a, b, id = 'chorister', step = 1.35) => { const o = []; let i = 0; for (let t = a; t < b; t += step, i++) o.push([t, `say('${id}${i % 4 === 3 ? 'Wind' : 'Atk'}',0,2.4)`], [t + 0.25, `say('${id}Swing',0,2)`], [t + 0.42, i % 3 === 2 ? `say('parry',0,0)` : i % 3 === 1 ? `say('hurt',0,0)` : `say('roll',0,0)`], [t + 0.7, `say('swing',0,0)`], [t + 0.82, `say('hitFlesh',0,2);say('${id}Hurt',0,2)`], [t + 1.05, `say('swing',0,0,{r:1.1})`], [t + 1.18, `say('hitFlesh',0,2)`]); return o; };
const scenes = (R_, F_, K_) => ({
  shoal: { len: 150, at: [[0, `S.music('title')`], [38, `S.music('explore')`], ...walk(40, 70), ...foe(70, 76), ...walk(70, 76, 0.9), ...fight(76, 104), [104.2, `say('stab',0,2);say('choristerDie',0,2);G.foes=[]`], ...walk(108, 116)] },
  hermit: { len: 95, at: [[0, `S.music('explore')`], [6, `S.music('hermit');say('hermitWake',0,9);G.foes=[{kindName:'hermit',state:'hunt',pos:[0,0,6],maxHp:400}]`], ...fight(10, 52, 'hermit', 1.7), [53, `say('hermitDie',0,3);say('bellBreak',0,3);G.foes=[];S.music('explore')`], [53.4, `say('felled')`]] },
  ondrel: { len: 120, at: [[0, `S.music('silence')`], [1.5, `say('descend')`], [2, `S.music('boss')`], [7.2, `say('abbessCry')`], ...fight(10, 52, 'abbess', 1.8), [54, `S.music('hush');say('abbessCry')`], [56.8, `S.music('boss2');say('crack');say('abbessScream')`], ...fight(61, 100, 'abbess', 1.5), [101, `S.music('silence');say('abbessDie')`], [104, `S.music('end')`], [107, `say('felled')`]] },
  region: { len: 100, at: [[0, `S.region('${R_}');S.music('explore')`], ...walk(3, 40), ...foe(40, 45, F_), ...fight(45, 78, F_), [78.2, `say('${F_}Die',0,2);G.foes=[]`], ...walk(84, 98)] },
  keeper: { len: 100, at: [[0, `S.region('${R_}');S.boss('${K_}','start')`], ...fight(6, 46, 'hermit', 2.1), [48, `S.boss('${K_}','phase')`], ...fight(52, 90, 'hermit', 1.8), [92, `S.boss('${K_}','end');say('felled')`]] },
  still: { len: 180, at: [[0, `S.region('${R_}');S.music('explore')`]] },
});
export default async ({ js, p }) => {
  const [scene, ...opt] = (process.argv[5] || 'shoal').split(','), o = Object.fromEntries(opt.map(x => x.split('='))), sc = scenes(o.region || 'shoal', o.foe || 'chorister', o.boss || 'ebb')[scene], len = +(o.len || sc.len);
  const at = sc.at;
  const out = await js(`const [at,len,only]=a,SR=44100,c=new OfflineAudioContext(2,Math.ceil(len*SR),SR);window.S=Snd;window.LOG=[];Snd.init({ctx:c});await Snd.ready;Math.random=(s=>()=>{s=(s*16807)%2147483647;return s/2147483647})(4242);
    window.say=(n,x,z,q)=>Snd.play(n,x===undefined?{}:{p:[x,1,z],...(q||{})});Snd.listen([0,1.6,-3.8],0);
    const settle=async()=>{for(let k=0;k<400;k++){const l=[...Object.values(Snd.packs),...Object.values(Snd.cells).map(q=>q.p)];await Promise.all(l);await new Promise(r=>setTimeout(r,0));if(l.length===[...Object.values(Snd.packs),...Object.values(Snd.cells)].length)break;}};
    if(only){for(const k of ['mus','amb','sfx'])if(k!==only)Snd[k].disconnect();if(only!=='sfx')Snd.wetOut.disconnect();}
    const DT=1/20,q=at.slice().sort((x,y)=>x[0]-y[0]);let last=0;
    for(let t=0;t<len-DT;t+=DT)c.suspend(t).then(async()=>{const now=c.currentTime;let ran=0;while(q.length&&q[0][0]<=now+1e-6){const e=q.shift();ran=1;try{eval(e[1]);}catch(x){LOG.push(e[1]+' '+x.message);}}Snd.update(now-last||DT);last=now;if(ran||(Math.round(now/DT)%10===0))await settle();const f=Snd.fight;if(Math.round(now/DT)%40===0)LOG.push(now.toFixed(0)+'s hot '+Snd.hot.toFixed(2)+' '+(Snd.track||'')+(f?' fight '+(f.id||'')+' bar '+f.bar+(f.hi?' high':''):'')+' live '+Snd.live+' bands '+Snd.bands.length);await c.resume();});
    const b=await c.startRendering(),L=b.getChannelData(0),R=b.getChannelData(1),n=L.length,u=new Uint8Array(44+n*4),v=new DataView(u.buffer),w=(o,s)=>{for(let i=0;i<s.length;i++)u[o+i]=s.charCodeAt(i);};w(0,'RIFF');v.setUint32(4,36+n*4,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,SR,true);v.setUint32(28,SR*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*4,true);let pk=0;for(let i=0;i<n;i++){pk=Math.max(pk,Math.abs(L[i]),Math.abs(R[i]));v.setInt16(44+i*4,Math.max(-1,Math.min(1,L[i]))*32767,true);v.setInt16(46+i*4,Math.max(-1,Math.min(1,R[i]))*32767,true);}
    window.WAV=u;return JSON.stringify({peak:pk,bytes:u.length,log:LOG})`, [at, len, o.only || '']);
  const r = JSON.parse(out); console.log('peak', r.peak.toFixed(3)); console.log(r.log.join('\n'));
  const parts = []; for (let i = 0; i < r.bytes; i += 3e6) parts.push(Buffer.from(await js(`let s='';const u=WAV.subarray(a,a+3000000);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)`, i), 'base64'));
  fs.mkdirSync('build/snd/sim', { recursive: true }); fs.writeFileSync(`build/snd/sim/${o.out || scene + (o.region && scene !== 'shoal' ? '_' + (o.boss || o.region) : '') + (o.only ? '_' + o.only : '')}.wav`, Buffer.concat(parts));
};
