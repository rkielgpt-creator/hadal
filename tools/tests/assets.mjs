// packs: node tools/pg.mjs "dev.html?manual" 640x360 tools/tests/assets.mjs shots/a_        (or, after tools/build.py: "index.html?manual" … --root dist)
// loads the game with some files failing first, with and without the browser's own decompressor, then drops and reloads packs and counts what the graphics card holds
const COUNT = `window.GLN={};for(const k of ['Buffer','VertexArray','Texture','Framebuffer','Program']){GLN[k]=0;const P=WebGL2RenderingContext.prototype,c=P['create'+k],d=P['delete'+k];P['create'+k]=function(...a){GLN[k]++;return c.apply(this,a);};P['delete'+k]=function(o){if(o)GLN[k]--;return d.call(this,o);};}`;
export default async ({ p, js, sleep }) => {
  let hits = {}, fail = 0;
  await p.route(/\/(data|build)\//, async r => { const u = new URL(r.request().url()).pathname; hits[u] = (hits[u] || 0) + 1; if (hits[u] <= fail && !/snd/.test(u)) return hits[u] % 2 ? r.abort() : r.fulfill({ status: 503, body: 'busy' }); return r.continue(); });
  for (const [name, f, noDS] of [['plain', 0, 0], ['two failures a file, own inflate', 2, 1]]) {
    fail = f; hits = {}; await p.reload(); await js(COUNT + (noDS ? `delete window.DecompressionStream;delete Uint8Array.prototype.setFromBase64;` : ''));
    console.log(name, await js(`window.MANUAL=1;window.FORCE_Q=0;const t=performance.now();await App.boot();return 'booted in '+((performance.now()-t)/1000).toFixed(1)+'s err '+(App.err||'none')+' sounds '+Object.keys(Snd.buf).length+' packs '+Object.values(Assets.packs).map(k=>k.name+' '+k.state)+' text '+(document.querySelector('#load p')||{}).textContent`));
  }
  console.log('slices', await js(`const base={...GLN};let worst=0,over=0,n=0;const run=Work.run.bind(Work);Work.run=ms=>{const t=performance.now();run(ms);const d=performance.now()-t;worst=Math.max(worst,d);n++;if(d>9)over++;};const o=[];
    for(let i=0;i<4;i++){Assets.drop('abbess');const gone={...GLN},left=['abbess','tentacle','crozier','abbessBones'].filter(k=>k in Assets.all).length;await Assets.load('abbess');o.push([gone.Buffer-base.Buffer,GLN.Buffer-base.Buffer,GLN.VertexArray-base.VertexArray,left].join('/'));}
    const q=Assets.load('foes');Assets.drop('foes');Assets.load('foes');Assets.drop('foes');await Assets.load('foes');await Assets.idle();
    return 'buffers after drop, after load, arrays, names left: '+o.join('  ')+' | after interrupted loads buffers '+(GLN.Buffer-base.Buffer)+' | '+n+' slices, longest '+worst.toFixed(1)+'ms, over 9ms: '+over`));
  console.log('missing', await js(`return await Assets.load('nothing_here').then(()=>'loaded?!',e=>e.message)`));
};
